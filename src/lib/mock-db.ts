import type {
  Appointment,
  AppointmentFilters,
  AppointmentStatus,
  Availability,
  ContactMessage,
  Service,
} from "../types";
import { filterAppointments, generateAvailableSlots, getClinicDate, sortAppointments } from "./utils";
import type {
  AppointmentUpdateInput,
  BookingInput,
  ContactInput,
  ServiceInput,
  ServiceUpdateInput,
} from "./validators";

export class DatabaseError extends Error {
  constructor(message: string, readonly status: 404 | 409) {
    super(message);
  }
}

interface Database {
  services: Service[];
  appointments: Appointment[];
  availability: Availability;
  contactMessages: ContactMessage[];
}

function createDatabase(): Database {
  const services: Service[] = [
    {
      id: "terapia-individual",
      name: "Terapia individual",
      description: "Sesión individual para trabajar el bienestar emocional y objetivos personales.",
      durationMinutes: 50,
      price: 55,
      active: true,
    },
    {
      id: "terapia-de-pareja",
      name: "Terapia de pareja",
      description: "Sesión para abordar la comunicación y los acuerdos en pareja.",
      durationMinutes: 75,
      price: 80,
      active: true,
    },
    {
      id: "primera-consulta",
      name: "Primera consulta",
      description: "Entrevista inicial para conocer tus necesidades y acordar los próximos pasos.",
      durationMinutes: 60,
      price: 60,
      active: true,
    },
  ];

  const today = new Date(`${getClinicDate()}T00:00:00Z`);
  const monday = today.getUTCDate() - ((today.getUTCDay() + 6) % 7);

  function dateFromMonday(offset: number): string {
    const date = new Date(today);
    date.setUTCDate(monday + offset);
    return date.toISOString().slice(0, 10);
  }

  const entries: [number, string, Service, string, AppointmentStatus][] = [
    [-14, "09:00", services[0]!, "Valeria Méndez", "completed"],
    [-13, "15:00", services[1]!, "Gabriel Ríos", "completed"],
    [-11, "10:30", services[2]!, "Camila Torres", "completed"],
    [-7, "09:30", services[2]!, "Mateo Herrera", "completed"],
    [-5, "14:00", services[0]!, "Isabel Navarro", "cancelled"],
    [-3, "11:00", services[0]!, "Lucía Salazar", "completed"],
    [7, "09:00", services[0]!, "Diego Moreno", "confirmed"],
    [7, "10:00", services[2]!, "Paola Jiménez", "pending"],
    [8, "14:30", services[1]!, "Andrés Castillo", "confirmed"],
    [10, "11:00", services[0]!, "Elena Vargas", "pending"],
    [15, "15:00", services[2]!, "Mariana Ortiz", "confirmed"],
    [17, "10:30", services[1]!, "Nicolás Vega", "cancelled"],
  ];

  return {
    services,
    appointments: entries.map(([offset, time, service, name, status], index) => ({
      id: `cita-demo-${index + 1}`,
      serviceId: service.id,
      patient: {
        id: `paciente-demo-${index + 1}`,
        name,
        email: `paciente${index + 1}@example.com`,
        phone: `+1 202 555 ${String(100 + index).padStart(4, "0")}`,
      },
      date: dateFromMonday(offset),
      time,
      durationMinutes: service.durationMinutes,
      status,
      createdAt: `${dateFromMonday(offset - 4)}T15:00:00.000Z`,
    })),
    availability: {
      rules: [1, 2, 3, 4, 5].flatMap((dayOfWeek) => [
        { dayOfWeek, startTime: "09:00", endTime: "12:30" },
        { dayOfWeek, startTime: "14:00", endTime: "18:00" },
      ]),
      blockedDates: [
        { date: dateFromMonday(11), reason: "Jornada de formación" },
        { date: dateFromMonday(23), reason: "Consultorio cerrado" },
      ],
    },
    contactMessages: [],
  };
}

// Las rutas de Next.js pueden cargar este módulo en bundles separados.
const server = globalThis as typeof globalThis & { psychologyMockDatabase?: Database };
const db = (server.psychologyMockDatabase ??= createDatabase());

function findById<T extends { id: string }>(items: T[], id: string, message: string): T {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new DatabaseError(message, 404);
  return item;
}

function getActiveService(id: string): Service {
  return findById(db.services.filter(({ active }) => active), id, "Servicio no disponible.");
}

function assertSlotAvailable(appointment: Appointment): void {
  const otherAppointments = db.appointments.filter(({ id }) => id !== appointment.id);
  const slots = generateAvailableSlots(
    appointment.date, appointment.durationMinutes, db.availability, otherAppointments,
  );
  if (!slots.includes(appointment.time)) {
    throw new DatabaseError("La hora seleccionada no está disponible.", 409);
  }
}

export function listAppointments(
  filters: AppointmentFilters = {},
  order: "asc" | "desc" = "asc",
): Appointment[] {
  return structuredClone(sortAppointments(filterAppointments(db.appointments, filters), order));
}

export function createAppointment({ patient, ...input }: BookingInput): Appointment {
  const service = getActiveService(input.serviceId);
  const appointment: Appointment = {
    ...input,
    id: crypto.randomUUID(),
    patient: { ...patient, id: crypto.randomUUID() },
    durationMinutes: service.durationMinutes,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  assertSlotAvailable(appointment);
  db.appointments.push(appointment);
  return structuredClone(appointment);
}

export function updateAppointment(id: string, input: AppointmentUpdateInput): Appointment {
  const appointment = findById(db.appointments, id, "Cita no encontrada.");
  const serviceId = input.serviceId ?? appointment.serviceId;
  const serviceChanged = serviceId !== appointment.serviceId;
  const updated: Appointment = {
    ...appointment,
    serviceId,
    patient: { ...appointment.patient, ...input.patient },
    date: input.date ?? appointment.date,
    time: input.time ?? appointment.time,
    notes: input.notes ?? appointment.notes,
    status: input.status ?? appointment.status,
    durationMinutes: serviceChanged
      ? getActiveService(serviceId).durationMinutes
      : appointment.durationMinutes,
  };
  const rescheduled = serviceChanged || updated.date !== appointment.date || updated.time !== appointment.time;
  if (updated.status !== "cancelled" && (rescheduled || appointment.status === "cancelled")) {
    assertSlotAvailable(updated);
  }
  Object.assign(appointment, updated);
  return structuredClone(appointment);
}

export function deleteAppointment(id: string): void {
  const appointment = findById(db.appointments, id, "Cita no encontrada.");
  db.appointments.splice(db.appointments.indexOf(appointment), 1);
}

export function getAvailability(): Availability {
  return structuredClone(db.availability);
}

export function updateAvailability(availability: Availability): Availability {
  db.availability = structuredClone(availability);
  return getAvailability();
}

export function listAvailableSlots(date: string, serviceId: string): string[] {
  const service = getActiveService(serviceId);
  return generateAvailableSlots(date, service.durationMinutes, db.availability, db.appointments);
}

export function listServices(): Service[] {
  return structuredClone(db.services);
}

export function createService(input: ServiceInput): Service {
  const service: Service = { ...input, id: crypto.randomUUID(), active: input.active ?? true };
  db.services.push(service);
  return { ...service };
}

export function updateService(id: string, input: ServiceUpdateInput): Service {
  const service = findById(db.services, id, "Servicio no encontrado.");
  service.name = input.name ?? service.name;
  service.description = input.description ?? service.description;
  service.durationMinutes = input.durationMinutes ?? service.durationMinutes;
  service.price = input.price ?? service.price;
  service.active = input.active ?? service.active;
  return { ...service };
}

export function createContactMessage(input: ContactInput): ContactMessage {
  const message: ContactMessage = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  db.contactMessages.push(message);
  return { ...message };
}
