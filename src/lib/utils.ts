import type { Appointment, AppointmentFilters, Availability } from "../types";

export const CLINIC_TIME_ZONE = "America/Panama";
/** Panamá usa UTC-5 todo el año (sin horario de verano), así que el desfase es fijo. */
export const CLINIC_UTC_OFFSET = "-05:00";

/** Las reservas en línea se aceptan desde mañana y hasta 60 días adelante. */
export const BOOKING_MIN_DAYS_AHEAD = 1;
export const BOOKING_WINDOW_DAYS = 60;

export function getClinicDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: CLINIC_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((type) => parts.find((part) => part.type === type)?.value)
    .join("-");
}

/** Suma días a una fecha "AAAA-MM-DD" sin desplazarla por la zona horaria. */
export function addDaysToDate(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** Instante real en que empieza una cita (fecha y hora del consultorio). */
export function clinicInstant(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${CLINIC_UTC_OFFSET}`);
}

/** Primer y último día que se pueden reservar en línea hoy. */
export function bookingWindow(now = new Date()): { first: string; last: string } {
  const today = getClinicDate(now);
  return {
    first: addDaysToDate(today, BOOKING_MIN_DAYS_AHEAD),
    last: addDaysToDate(today, BOOKING_WINDOW_DAYS),
  };
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function timeToMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function minutesToTime(minutes: number): string {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const remainder = String(minutes % 60).padStart(2, "0");
  return `${hours}:${remainder}`;
}

export function generateAvailableSlots(
  date: string,
  durationMinutes: number,
  { rules, blockedDates }: Availability,
  appointments: readonly Appointment[],
): string[] {
  if (!isCalendarDate(date) || !Number.isInteger(durationMinutes) || durationMinutes <= 0
    || blockedDates.some((blocked) => blocked.date === date)) {
    return [];
  }

  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const busy = appointments
    .filter((appointment) => appointment.date === date && appointment.status !== "cancelled")
    .map((appointment) => {
      const start = timeToMinutes(appointment.time);
      return { start, end: start + appointment.durationMinutes };
    });
  const slots = new Set<string>();

  for (const rule of rules.filter((rule) => rule.dayOfWeek === weekday)) {
    const end = timeToMinutes(rule.endTime);
    for (let start = timeToMinutes(rule.startTime); start + durationMinutes <= end; start += 30) {
      if (!busy.some((taken) => start < taken.end && taken.start < start + durationMinutes)) {
        slots.add(minutesToTime(start));
      }
    }
  }

  return [...slots].sort();
}

export function sortAppointments(
  appointments: readonly Appointment[],
  order: "asc" | "desc" = "asc",
): Appointment[] {
  const direction = order === "asc" ? 1 : -1;
  return [...appointments].sort((a, b) =>
    direction * (a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
  );
}

export function filterAppointments(
  appointments: readonly Appointment[],
  { from, to, status, serviceId }: AppointmentFilters = {},
): Appointment[] {
  return appointments.filter((appointment) =>
    (!from || appointment.date >= from) &&
    (!to || appointment.date <= to) &&
    (!status || appointment.status === status) &&
    (!serviceId || appointment.serviceId === serviceId),
  );
}

/** Código legible de reserva a partir del id de la cita: "AV-1A2B-3C4D". */
export function bookingCode(id: string): string {
  const clean = id.replace(/[^a-z0-9]/gi, "").toUpperCase();
  return `AV-${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("es-PA", { style: "currency", currency }).format(amount);
}
