import type { Appointment, NotificationKind, NotificationLogEntry } from "../../types";
import { adminNotifyEmail } from "../config";
import { getStore } from "../store";
import type { NewNotificationLog } from "../store/types";
import { addDaysToDate, BOOKING_WINDOW_DAYS, clinicInstant, getClinicDate } from "../utils";
import { sendEmail, sendWhatsApp, type Delivery } from "./channels";
import { adminEmail, patientEmail, templateVariables, whatsappText } from "./messages";

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
/** Intentos por aviso antes de rendirse (cada barrido es un intento). */
const MAX_ATTEMPTS = 3;

export type NotifyOutcome = "sent" | "failed" | "skipped" | "busy";

/**
 * Envía un aviso por correo y, si el paciente aceptó, por WhatsApp.
 * Primero lo "reclama" en la base: si otra ejecución ya lo tomó, no se repite.
 * Si todos los canales fallan, lo libera para que el próximo barrido lo reintente.
 */
export async function notify(kind: NotificationKind, appointment: Appointment, now = new Date()): Promise<NotifyOutcome> {
  const store = getStore();
  if (!(await store.claimNotification(appointment.id, kind, now.toISOString()))) return "busy";

  const service = (await store.listServices()).find((s) => s.id === appointment.serviceId);
  const jobs: [NewNotificationLog["channel"], Promise<Delivery>][] = [
    ["email", sendEmail(appointment.patient.email, patientEmail(kind, appointment, service))],
  ];
  if (appointment.reminderConsent) {
    jobs.push(["whatsapp", sendWhatsApp(appointment.patient.phone, kind, templateVariables(appointment), whatsappText(kind, appointment))]);
  }

  const results = await Promise.all(jobs.map(async ([channel, job]) => ({ channel, delivery: await job })));
  await store.logNotifications(results.map(({ channel, delivery }) => ({
    appointmentId: appointment.id,
    kind,
    channel,
    status: delivery.status,
    ...(delivery.status === "sent" ? {} : { detail: delivery.detail }),
  })));

  const sent = results.some(({ delivery }) => delivery.status === "sent");
  const failed = results.some(({ delivery }) => delivery.status === "failed");
  if (sent) return "sent";
  if (!failed) return "skipped";

  const log = await store.listNotificationLog(appointment.id);
  const attempts = new Set(log.filter((e) => e.kind === kind && e.status === "failed").map((e) => e.createdAt)).size;
  if (attempts < MAX_ATTEMPTS) await store.releaseNotification(appointment.id, kind);
  return "failed";
}

/** Aviso a la psicóloga de cada reserva nueva. Es opcional y no se reintenta. */
export async function notifyAdminOfBooking(appointment: Appointment): Promise<void> {
  const to = adminNotifyEmail();
  if (!to) return;
  const service = (await getStore().listServices()).find((s) => s.id === appointment.serviceId);
  const result = await sendEmail(to, adminEmail(appointment, service));
  if (result.status === "failed") console.warn("[avisos] aviso a la consulta no enviado:", result.detail);
}

/** Qué aviso le toca ahora a una cita, si alguno. */
export function dueNotification(appointment: Appointment, now = new Date()): NotificationKind | null {
  if (appointment.status !== "pending" && appointment.status !== "confirmed") return null;
  const start = clinicInstant(appointment.date, appointment.time).getTime();
  const untilStart = start - now.getTime();
  const created = new Date(appointment.createdAt).getTime();
  const sent = appointment.notifications;
  if (untilStart <= 0) return null;

  // Reintento de una confirmación que no salió al reservar.
  if (!sent.confirmation && now.getTime() - created < 48 * HOUR) return "confirmation";
  // Solo si la cita se reservó antes de que se abriera la ventana; si no, la confirmación ya hizo ese papel.
  if (!sent["reminder-2h"] && untilStart <= 2 * HOUR && untilStart > 10 * MINUTE && created <= start - 2 * HOUR) return "reminder-2h";
  if (!sent["reminder-24h"] && untilStart <= 24 * HOUR && untilStart > 3 * HOUR && created <= start - 24 * HOUR) return "reminder-24h";
  return null;
}

export interface SweepResult {
  checkedAt: string;
  checked: number;
  sent: number;
  failed: number;
  skipped: number;
  byKind: Record<NotificationKind, number>;
}

/**
 * Barrido de avisos pendientes. Lo dispara Supabase (pg_cron) cada 10 minutos
 * llamando a /api/cron/reminders, o el botón del panel.
 */
export async function runReminderSweep(now = new Date()): Promise<SweepResult> {
  const today = getClinicDate(now);
  const appointments = await getStore().listAppointments({
    from: addDaysToDate(today, -1),
    to: addDaysToDate(today, BOOKING_WINDOW_DAYS + 1),
  });
  const result: SweepResult = {
    checkedAt: now.toISOString(),
    checked: appointments.length,
    sent: 0,
    failed: 0,
    skipped: 0,
    byKind: { confirmation: 0, "reminder-24h": 0, "reminder-2h": 0 },
  };

  for (const appointment of appointments) {
    const kind = dueNotification(appointment, now);
    if (!kind) continue;
    try {
      const outcome = await notify(kind, appointment, now);
      if (outcome === "busy") continue;
      result[outcome] += 1;
      if (outcome === "sent") result.byKind[kind] += 1;
    } catch (error) {
      result.failed += 1;
      console.error("[avisos] error en el barrido:", error instanceof Error ? error.message : "desconocido");
    }
  }
  return result;
}

export type { NotificationLogEntry };
