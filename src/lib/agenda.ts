import type { Appointment, AppointmentFilters, Availability, Service } from "../types";
import { AppError } from "./errors";
import { getStore } from "./store";
import { addDaysToDate, bookingWindow, generateAvailableSlots, getClinicDate } from "./utils";
import type { AppointmentUpdateInput, BookingInput, ContactInput, ServiceInput, ServiceUpdateInput } from "./validators";

/*
 * Reglas de la agenda, comunes a la base en memoria y a Supabase.
 * Las rutas de src/app/api y las páginas solo llaman a estas funciones.
 */

async function activeService(id: string): Promise<Service> {
  const service = (await getStore().listServices()).find((s) => s.id === id && s.active);
  if (!service) throw new AppError("Servicio no disponible.", 404);
  return service;
}

async function slotsFor(date: string, durationMinutes: number, ignoreId?: string): Promise<string[]> {
  const store = getStore();
  const [availability, appointments] = await Promise.all([
    store.getAvailability(),
    store.listAppointments({ from: date, to: date }),
  ]);
  const others = ignoreId ? appointments.filter((a) => a.id !== ignoreId) : appointments;
  return generateAvailableSlots(date, durationMinutes, availability, others);
}

/* ---------- Servicios ---------- */

export const listServices = () => getStore().listServices();
export const createService = (input: ServiceInput) => getStore().createService(input);
export const updateService = (id: string, changes: ServiceUpdateInput) => getStore().updateService(id, changes);

/* ---------- Disponibilidad ---------- */

export const getAvailability = () => getStore().getAvailability();
export const replaceAvailability = (availability: Availability) => getStore().replaceAvailability(availability);

/** Horas libres de un día para un servicio. Fuera de la ventana de reservas no hay horas. */
export async function listAvailableSlots(date: string, serviceId: string, now = new Date()): Promise<string[]> {
  const service = await activeService(serviceId);
  const { first, last } = bookingWindow(now);
  if (date < first || date > last) return [];
  return slotsFor(date, service.durationMinutes);
}

/** Próximos huecos libres (para la portada), con una sola lectura de la agenda. */
export async function findNextOpenings(serviceId: string, count = 3, days = 21, now = new Date()) {
  const store = getStore();
  const service = (await store.listServices()).find((s) => s.id === serviceId && s.active);
  if (!service) return [];
  const { first } = bookingWindow(now);
  const last = addDaysToDate(first, days - 1);
  const [availability, appointments] = await Promise.all([
    store.getAvailability(),
    store.listAppointments({ from: first, to: last }),
  ]);
  const openings: { date: string; time: string }[] = [];
  for (let date = first; date <= last && openings.length < count; date = addDaysToDate(date, 1)) {
    const slots = generateAvailableSlots(date, service.durationMinutes, availability, appointments);
    // Como mucho dos horarios por día, para que se vean días distintos.
    for (const time of slots.slice(0, 2)) if (openings.length < count) openings.push({ date, time });
  }
  return openings;
}

/* ---------- Citas ---------- */

export const listAppointments = (filters?: AppointmentFilters, order?: "asc" | "desc") =>
  getStore().listAppointments(filters, order);

export const getAppointment = (id: string) => getStore().getAppointment(id);
export const listNotificationLog = (id: string) => getStore().listNotificationLog(id);

/**
 * Reserva pública: valida la ventana, el servicio y el horario contra la agenda actual.
 * La base vuelve a comprobar el solape al guardar, así dos reservas simultáneas no se pisan.
 */
export async function createBooking({ patient, ...input }: BookingInput, now = new Date()): Promise<Appointment> {
  const { first, last } = bookingWindow(now);
  if (input.date < first || input.date > last) {
    throw new AppError("Elige una fecha entre mañana y los próximos 60 días.", 400);
  }
  const service = await activeService(input.serviceId);
  if (!(await slotsFor(input.date, service.durationMinutes)).includes(input.time)) {
    throw new AppError("La hora seleccionada no está disponible.", 409);
  }
  return getStore().insertAppointment({
    serviceId: service.id,
    date: input.date,
    time: input.time,
    durationMinutes: service.durationMinutes,
    modality: input.modality,
    reminderConsent: input.reminderConsent,
    notes: input.notes || undefined,
    patient,
  });
}

/** Cambios desde el panel. Reprogramar o reactivar una cita vuelve a validar el horario. */
export async function updateAppointment(id: string, input: AppointmentUpdateInput): Promise<Appointment> {
  const store = getStore();
  const current = await store.getAppointment(id);
  const serviceId = input.serviceId ?? current.serviceId;
  const durationMinutes = serviceId === current.serviceId ? current.durationMinutes : (await activeService(serviceId)).durationMinutes;
  const date = input.date ?? current.date;
  const time = input.time ?? current.time;
  const status = input.status ?? current.status;

  const rescheduled = serviceId !== current.serviceId || date !== current.date || time !== current.time;
  const reactivated = current.status === "cancelled" && status !== "cancelled";
  if (status !== "cancelled" && (rescheduled || reactivated)) {
    if (date < getClinicDate()) throw new AppError("No se puede mover una cita a un día pasado.", 400);
    if (!(await slotsFor(date, durationMinutes, id)).includes(time)) {
      throw new AppError("La hora seleccionada no está disponible.", 409);
    }
  }

  const updated = await store.updateAppointment(id, {
    serviceId, date, time, durationMinutes, status,
    modality: input.modality,
    reminderConsent: input.reminderConsent,
    notes: input.notes,
    patient: input.patient,
  });
  // Al reprogramar, los recordatorios vuelven a enviarse para el horario nuevo.
  if (rescheduled) {
    await Promise.all([store.releaseNotification(id, "reminder-24h"), store.releaseNotification(id, "reminder-2h")]);
    return store.getAppointment(id);
  }
  return updated;
}

export const deleteAppointment = (id: string) => getStore().deleteAppointment(id);

/* ---------- Mensajes de contacto ---------- */

export const createContactMessage = (input: ContactInput) => getStore().createContactMessage(input);
export const listContactMessages = () => getStore().listContactMessages();
