import type { AppointmentStatus } from "@/types";
import type { BadgeTone } from "../ui/badge";

export { getClinicDate } from "@/lib/utils";

const priceFmt = new Intl.NumberFormat("es-PA", { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 2, minimumFractionDigits: 0 });
/** "$55" o "$55.50": más legible que "USD 55.00" para precios de sesión. */
export const formatCurrency = (amount: number) => priceFmt.format(amount);

// Todas las fechas son "AAAA-MM-DD" en hora del consultorio; se manipulan en UTC para no desplazarse.
const utc = (date: string) => new Date(`${date}T12:00:00Z`);

export function addDays(date: string, days: number): string {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return utc(date).getUTCDay();
}

/** Lunes de la semana de `date`. */
export function startOfWeek(date: string): string {
  return addDays(date, -((weekday(date) + 6) % 7));
}

export function toDateString(year: number, monthIndex: number, day: number): string {
  return new Date(Date.UTC(year, monthIndex, day, 12)).toISOString().slice(0, 10);
}

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-PA", { timeZone: "UTC", ...options });
const longFmt = fmt({ weekday: "long", day: "numeric", month: "long" });
const shortFmt = fmt({ weekday: "short", day: "numeric", month: "short" });
const monthFmt = fmt({ month: "long", year: "numeric" });

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "lunes, 28 de diciembre" (en minúscula para usar dentro de una frase). */
export const formatDateLong = (date: string) => longFmt.format(utc(date));
/** "Lun, 28 dic" */
export const formatDateShort = (date: string) => upperFirst(shortFmt.format(utc(date)).replace(/\./g, ""));
/** "Diciembre de 2026" */
export const formatMonth = (date: string) => upperFirst(monthFmt.format(utc(date)));

export function formatTime(time: string): string {
  const [h = 0, m = 0] = time.split(":").map(Number);
  const suffix = h >= 12 ? "p. m." : "a. m.";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function addMinutes(time: string, minutes: number): string {
  const [h = 0, m = 0] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function relativeDay(date: string, today: string): string | null {
  if (date === today) return "Hoy";
  if (date === addDays(today, 1)) return "Mañana";
  if (date === addDays(today, -1)) return "Ayer";
  return null;
}

export const statusMeta: Record<AppointmentStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Pendiente", tone: "warning" },
  confirmed: { label: "Confirmada", tone: "navy" },
  completed: { label: "Completada", tone: "success" },
  cancelled: { label: "Cancelada", tone: "neutral" },
};

/** Código legible a partir del id de la cita. */
export function bookingCode(id: string): string {
  const clean = id.replace(/[^a-z0-9]/gi, "").toUpperCase();
  return `AV-${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}

/* ---------- Modalidad ----------
 * TODO(CODEX): el esquema de reserva no tiene `modality` ("presencial" | "online").
 * Propuesta: añadir `modality` a `Appointment` (types/index.ts) y a `bookingSchema`.
 * Fallback temporal: la guardamos como primera línea de `notes` y la leemos aquí.
 */
export type Modality = "presencial" | "online";
export const modalityLabel: Record<Modality, string> = { presencial: "Presencial", online: "En línea" };
const MODALITY_PREFIX = "Modalidad: ";

export function encodeNotes(modality: Modality, reason?: string): string {
  const text = reason?.trim();
  return `${MODALITY_PREFIX}${modalityLabel[modality]}${text ? `\n${text}` : ""}`;
}

export function parseNotes(notes?: string): { modality: Modality | null; reason: string } {
  if (!notes?.startsWith(MODALITY_PREFIX)) return { modality: null, reason: notes ?? "" };
  const [first = "", ...rest] = notes.split("\n");
  const label = first.slice(MODALITY_PREFIX.length);
  const modality = (Object.keys(modalityLabel) as Modality[]).find((key) => modalityLabel[key] === label) ?? null;
  return { modality, reason: rest.join("\n").trim() };
}
