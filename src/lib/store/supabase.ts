import { createClient, type PostgrestError, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Appointment,
  AppointmentStatus,
  Availability,
  ContactMessage,
  Modality,
  NotificationChannel,
  NotificationKind,
  NotificationLogEntry,
  NotificationOutcome,
  Service,
} from "../../types";
import { AppError } from "../errors";
import type { AppointmentChanges, NewAppointment, Store } from "./types";

/* Filas tal como las devuelve PostgREST (ver supabase/migrations). */
interface ServiceRow { id: string; name: string; description: string; duration_minutes: number; price: number | string; active: boolean }
interface RuleRow { day_of_week: number; start_time: string; end_time: string }
interface BlockedRow { date: string; reason: string | null }
interface AppointmentRow {
  id: string; service_id: string;
  patient_id: string; patient_name: string; patient_email: string; patient_phone: string;
  date: string; time: string; duration_minutes: number;
  status: AppointmentStatus; modality: Modality; reminder_consent: boolean; notes: string | null;
  confirmation_sent_at: string | null; reminder_24h_sent_at: string | null; reminder_2h_sent_at: string | null;
  created_at: string;
}
interface ContactRow { id: string; name: string; email: string; subject: string; message: string; created_at: string }
interface LogRow {
  id: number; appointment_id: string; kind: NotificationKind; channel: NotificationChannel;
  status: NotificationOutcome; detail: string | null; created_at: string;
}

const notificationColumn = {
  confirmation: "confirmation_sent_at",
  "reminder-24h": "reminder_24h_sent_at",
  "reminder-2h": "reminder_2h_sent_at",
} as const satisfies Record<NotificationKind, keyof AppointmentRow>;

const hhmm = (time: string) => time.slice(0, 5);

const toService = (row: ServiceRow): Service => ({
  id: row.id,
  name: row.name,
  description: row.description,
  durationMinutes: row.duration_minutes,
  price: Number(row.price),
  active: row.active,
});

const toAppointment = (row: AppointmentRow): Appointment => ({
  id: row.id,
  serviceId: row.service_id,
  patient: { id: row.patient_id, name: row.patient_name, email: row.patient_email, phone: row.patient_phone },
  date: row.date,
  time: hhmm(row.time),
  durationMinutes: row.duration_minutes,
  status: row.status,
  modality: row.modality,
  reminderConsent: row.reminder_consent,
  notes: row.notes ?? undefined,
  notifications: {
    confirmation: row.confirmation_sent_at,
    "reminder-24h": row.reminder_24h_sent_at,
    "reminder-2h": row.reminder_2h_sent_at,
  },
  createdAt: row.created_at,
});

const toContact = (row: ContactRow): ContactMessage => ({
  id: row.id, name: row.name, email: row.email, subject: row.subject, message: row.message, createdAt: row.created_at,
});

function appointmentColumns(changes: AppointmentChanges): Partial<AppointmentRow> {
  const row: Partial<AppointmentRow> = {};
  if (changes.serviceId !== undefined) row.service_id = changes.serviceId;
  if (changes.date !== undefined) row.date = changes.date;
  if (changes.time !== undefined) row.time = changes.time;
  if (changes.durationMinutes !== undefined) row.duration_minutes = changes.durationMinutes;
  if (changes.status !== undefined) row.status = changes.status;
  if (changes.modality !== undefined) row.modality = changes.modality;
  if (changes.reminderConsent !== undefined) row.reminder_consent = changes.reminderConsent;
  if (changes.notes !== undefined) row.notes = changes.notes;
  if (changes.patient?.name !== undefined) row.patient_name = changes.patient.name;
  if (changes.patient?.email !== undefined) row.patient_email = changes.patient.email;
  if (changes.patient?.phone !== undefined) row.patient_phone = changes.patient.phone;
  return row;
}

/** Traduce los errores de Postgres a mensajes para el visitante; el resto se registra sin datos personales. */
function fail(error: PostgrestError, notFound = "No encontrado."): never {
  if (error.code === "23P01") throw new AppError("La hora seleccionada no está disponible.", 409);
  if (error.code === "PGRST116") throw new AppError(notFound, 404);
  if (error.code === "23503") throw new AppError("Servicio no disponible.", 404);
  console.error("[supabase]", error.code, error.message);
  throw new AppError("No pudimos acceder a la agenda. Inténtalo de nuevo en unos minutos.", 503);
}

export function createSupabaseStore(url: string, serviceRoleKey: string): Store {
  // Clave de servicio: solo existe en el servidor y salta RLS. Nunca debe llegar al navegador.
  const client: SupabaseClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });

  const store: Store = {
    kind: "supabase",

    async listServices() {
      const { data, error } = await client.from("services").select("*").order("sort_order").order("name");
      if (error) fail(error);
      return (data as ServiceRow[]).map(toService);
    },

    async createService(input) {
      const { data, error } = await client.from("services").insert({
        name: input.name,
        description: input.description,
        duration_minutes: input.durationMinutes,
        price: input.price,
        active: input.active ?? true,
      }).select().single();
      if (error) fail(error);
      return toService(data as ServiceRow);
    },

    async updateService(id, changes) {
      const row: Partial<ServiceRow> = {};
      if (changes.name !== undefined) row.name = changes.name;
      if (changes.description !== undefined) row.description = changes.description;
      if (changes.durationMinutes !== undefined) row.duration_minutes = changes.durationMinutes;
      if (changes.price !== undefined) row.price = changes.price;
      if (changes.active !== undefined) row.active = changes.active;
      const { data, error } = await client.from("services").update(row).eq("id", id).select().single();
      if (error) fail(error, "Servicio no encontrado.");
      return toService(data as ServiceRow);
    },

    async getAvailability() {
      const [rules, blocked] = await Promise.all([
        client.from("availability_rules").select("day_of_week, start_time, end_time").order("day_of_week").order("start_time"),
        client.from("blocked_dates").select("date, reason").order("date"),
      ]);
      if (rules.error) fail(rules.error);
      if (blocked.error) fail(blocked.error);
      return {
        rules: (rules.data as RuleRow[]).map((r) => ({ dayOfWeek: r.day_of_week, startTime: hhmm(r.start_time), endTime: hhmm(r.end_time) })),
        blockedDates: (blocked.data as BlockedRow[]).map((b) => (b.reason ? { date: b.date, reason: b.reason } : { date: b.date })),
      };
    },

    async replaceAvailability(availability: Availability) {
      // Una sola transacción en Postgres: nunca queda la agenda a medio guardar.
      const { error } = await client.rpc("replace_availability", {
        p_rules: availability.rules.map((r) => ({ day_of_week: r.dayOfWeek, start_time: r.startTime, end_time: r.endTime })),
        p_blocked: availability.blockedDates.map((b) => ({ date: b.date, reason: b.reason ?? null })),
      });
      if (error) fail(error);
      return store.getAvailability();
    },

    async listAppointments(filters = {}, order = "asc") {
      let query = client.from("appointments").select("*");
      if (filters.from) query = query.gte("date", filters.from);
      if (filters.to) query = query.lte("date", filters.to);
      if (filters.status) query = query.eq("status", filters.status);
      if (filters.serviceId) query = query.eq("service_id", filters.serviceId);
      const ascending = order === "asc";
      const { data, error } = await query.order("date", { ascending }).order("time", { ascending }).limit(5000);
      if (error) fail(error);
      return (data as AppointmentRow[]).map(toAppointment);
    },

    async getAppointment(id) {
      const { data, error } = await client.from("appointments").select("*").eq("id", id).single();
      if (error) fail(error, "Cita no encontrada.");
      return toAppointment(data as AppointmentRow);
    },

    async insertAppointment({ patient, ...input }: NewAppointment) {
      const { data, error } = await client.from("appointments").insert({
        ...appointmentColumns(input),
        patient_name: patient.name,
        patient_email: patient.email,
        patient_phone: patient.phone,
        status: "pending",
      }).select().single();
      if (error) fail(error);
      return toAppointment(data as AppointmentRow);
    },

    async updateAppointment(id, changes) {
      const { data, error } = await client.from("appointments").update(appointmentColumns(changes)).eq("id", id).select().single();
      if (error) fail(error, "Cita no encontrada.");
      return toAppointment(data as AppointmentRow);
    },

    async deleteAppointment(id) {
      const { data, error } = await client.from("appointments").delete().eq("id", id).select("id");
      if (error) fail(error);
      if (!data?.length) throw new AppError("Cita no encontrada.", 404);
    },

    async createContactMessage(input) {
      const { data, error } = await client.from("contact_messages").insert(input).select().single();
      if (error) fail(error);
      return toContact(data as ContactRow);
    },

    async listContactMessages() {
      const { data, error } = await client.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) fail(error);
      return (data as ContactRow[]).map(toContact);
    },

    async claimNotification(appointmentId, kind, at) {
      const column = notificationColumn[kind];
      // El filtro "todavía vacío" hace que solo una de dos ejecuciones simultáneas gane.
      const { data, error } = await client.from("appointments").update({ [column]: at })
        .eq("id", appointmentId).is(column, null).select("id");
      if (error) fail(error);
      return (data?.length ?? 0) > 0;
    },

    async releaseNotification(appointmentId, kind) {
      const { error } = await client.from("appointments").update({ [notificationColumn[kind]]: null }).eq("id", appointmentId);
      if (error) fail(error);
    },

    async logNotifications(entries) {
      if (!entries.length) return;
      const { error } = await client.from("notification_log").insert(entries.map((entry) => ({
        appointment_id: entry.appointmentId,
        kind: entry.kind,
        channel: entry.channel,
        status: entry.status,
        detail: entry.detail ?? null,
      })));
      if (error) fail(error);
    },

    async listNotificationLog(appointmentId) {
      const { data, error } = await client.from("notification_log").select("*")
        .eq("appointment_id", appointmentId).order("created_at");
      if (error) fail(error);
      return (data as LogRow[]).map((row): NotificationLogEntry => ({
        id: String(row.id),
        appointmentId: row.appointment_id,
        kind: row.kind,
        channel: row.channel,
        status: row.status,
        detail: row.detail ?? undefined,
        createdAt: row.created_at,
      }));
    },
  };
  return store;
}
