import type {
  Appointment,
  AppointmentFilters,
  AppointmentNotifications,
  AppointmentStatus,
  Availability,
  ContactMessage,
  Modality,
  NotificationKind,
  NotificationLogEntry,
  Service,
} from "../../types";
import { AppError } from "../errors";
import { addDaysToDate, filterAppointments, getClinicDate, sortAppointments, timeToMinutes } from "../utils";
import type { AppointmentChanges, NewAppointment, NewNotificationLog, Store } from "./types";

interface Database {
  services: Service[];
  appointments: Appointment[];
  availability: Availability;
  contactMessages: ContactMessage[];
  notificationLog: NotificationLogEntry[];
}

const noNotifications = (): AppointmentNotifications => ({ confirmation: null, "reminder-24h": null, "reminder-2h": null });

function seed(): Database {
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

  const today = getClinicDate();
  const monday = addDaysToDate(today, -((new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7));
  const day = (offset: number) => addDaysToDate(monday, offset);

  const entries: [number, string, Service, string, AppointmentStatus, Modality][] = [
    [-14, "09:00", services[0]!, "Valeria Méndez", "completed", "presencial"],
    [-13, "15:00", services[1]!, "Gabriel Ríos", "completed", "presencial"],
    [-11, "10:30", services[2]!, "Camila Torres", "completed", "online"],
    [-7, "09:30", services[2]!, "Mateo Herrera", "completed", "presencial"],
    [-5, "14:00", services[0]!, "Isabel Navarro", "cancelled", "online"],
    [-3, "11:00", services[0]!, "Lucía Salazar", "completed", "presencial"],
    [7, "09:00", services[0]!, "Diego Moreno", "confirmed", "presencial"],
    [7, "10:00", services[2]!, "Paola Jiménez", "pending", "online"],
    [8, "14:30", services[1]!, "Andrés Castillo", "confirmed", "presencial"],
    [10, "11:00", services[0]!, "Elena Vargas", "pending", "online"],
    [15, "15:00", services[2]!, "Mariana Ortiz", "confirmed", "presencial"],
    [17, "10:30", services[1]!, "Nicolás Vega", "cancelled", "presencial"],
  ];

  return {
    services,
    appointments: entries.map(([offset, time, service, name, status, modality], index) => {
      const past = offset < 0;
      const createdAt = `${day(offset - 4)}T15:00:00.000Z`;
      return {
        id: `cita-demo-${index + 1}`,
        serviceId: service.id,
        patient: {
          id: `paciente-demo-${index + 1}`,
          name,
          email: `paciente${index + 1}@example.com`,
          phone: `+1 202 555 ${String(100 + index).padStart(4, "0")}`,
        },
        date: day(offset),
        time,
        durationMinutes: service.durationMinutes,
        status,
        modality,
        reminderConsent: index % 3 !== 2,
        notifications: past
          ? { confirmation: createdAt, "reminder-24h": `${day(offset - 1)}T14:00:00.000Z`, "reminder-2h": `${day(offset)}T12:00:00.000Z` }
          : { ...noNotifications(), confirmation: createdAt },
        createdAt,
      };
    }),
    availability: {
      rules: [1, 2, 3, 4, 5].flatMap((dayOfWeek) => [
        { dayOfWeek, startTime: "09:00", endTime: "12:30" },
        { dayOfWeek, startTime: "14:00", endTime: "18:00" },
      ]),
      blockedDates: [
        { date: day(11), reason: "Jornada de formación" },
        { date: day(23), reason: "Consultorio cerrado" },
      ],
    },
    contactMessages: [],
    notificationLog: [],
  };
}

// Las rutas de Next.js pueden cargar este módulo en bundles separados: se comparte por globalThis.
const server = globalThis as typeof globalThis & { psychologyMemoryDatabase?: Database };
const db = (server.psychologyMemoryDatabase ??= seed());

function find<T extends { id: string }>(items: T[], id: string, message: string): T {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new AppError(message, 404);
  return item;
}

/** Igual que la restricción de exclusión de Postgres: dos citas vivas no pueden solaparse. */
function assertNoOverlap(candidate: Pick<Appointment, "id" | "date" | "time" | "durationMinutes" | "status">): void {
  if (candidate.status === "cancelled") return;
  const start = timeToMinutes(candidate.time);
  const end = start + candidate.durationMinutes;
  const clash = db.appointments.some((other) => {
    if (other.id === candidate.id || other.date !== candidate.date || other.status === "cancelled") return false;
    const otherStart = timeToMinutes(other.time);
    return start < otherStart + other.durationMinutes && otherStart < end;
  });
  if (clash) throw new AppError("La hora seleccionada no está disponible.", 409);
}

const copy = <T>(value: T): T => structuredClone(value);

export const memoryStore: Store = {
  kind: "memory",

  async listServices() {
    return copy(db.services);
  },

  async createService(input) {
    const service: Service = { ...input, id: crypto.randomUUID(), active: input.active ?? true };
    db.services.push(service);
    return copy(service);
  },

  async updateService(id, changes) {
    const service = find(db.services, id, "Servicio no encontrado.");
    Object.assign(service, Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined)));
    return copy(service);
  },

  async getAvailability() {
    return copy(db.availability);
  },

  async replaceAvailability(availability) {
    db.availability = copy(availability);
    return copy(db.availability);
  },

  async listAppointments(filters: AppointmentFilters = {}, order = "asc") {
    return copy(sortAppointments(filterAppointments(db.appointments, filters), order));
  },

  async getAppointment(id) {
    return copy(find(db.appointments, id, "Cita no encontrada."));
  },

  async insertAppointment({ patient, ...input }: NewAppointment) {
    const appointment: Appointment = {
      ...input,
      id: crypto.randomUUID(),
      patient: { ...patient, id: crypto.randomUUID() },
      status: "pending",
      notifications: noNotifications(),
      createdAt: new Date().toISOString(),
    };
    assertNoOverlap(appointment);
    db.appointments.push(appointment);
    return copy(appointment);
  },

  async updateAppointment(id, { patient, ...changes }: AppointmentChanges) {
    const appointment = find(db.appointments, id, "Cita no encontrada.");
    const defined = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined));
    const updated: Appointment = { ...appointment, ...defined, patient: { ...appointment.patient, ...patient } };
    assertNoOverlap(updated);
    Object.assign(appointment, updated);
    return copy(appointment);
  },

  async deleteAppointment(id) {
    const appointment = find(db.appointments, id, "Cita no encontrada.");
    db.appointments.splice(db.appointments.indexOf(appointment), 1);
    db.notificationLog = db.notificationLog.filter((entry) => entry.appointmentId !== id);
  },

  async createContactMessage(input) {
    const message: ContactMessage = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    db.contactMessages.push(message);
    return copy(message);
  },

  async listContactMessages() {
    return copy([...db.contactMessages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  },

  async claimNotification(appointmentId: string, kind: NotificationKind, at: string) {
    const appointment = db.appointments.find(({ id }) => id === appointmentId);
    if (!appointment || appointment.notifications[kind]) return false;
    appointment.notifications[kind] = at;
    return true;
  },

  async releaseNotification(appointmentId, kind) {
    const appointment = db.appointments.find(({ id }) => id === appointmentId);
    if (appointment) appointment.notifications[kind] = null;
  },

  async logNotifications(entries: NewNotificationLog[]) {
    const createdAt = new Date().toISOString();
    db.notificationLog.push(...entries.map((entry) => ({ ...entry, id: crypto.randomUUID(), createdAt })));
  },

  async listNotificationLog(appointmentId) {
    return copy(db.notificationLog.filter((entry) => entry.appointmentId === appointmentId));
  },
};
