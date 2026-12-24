export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  active: boolean;
}

export const appointmentStatuses = ["pending", "confirmed", "completed", "cancelled"] as const;
export type AppointmentStatus = (typeof appointmentStatuses)[number];

export const modalities = ["presencial", "online"] as const;
export type Modality = (typeof modalities)[number];

/** Avisos automáticos de una cita. */
export const notificationKinds = ["confirmation", "reminder-24h", "reminder-2h"] as const;
export type NotificationKind = (typeof notificationKinds)[number];

/** Momento (ISO) en que se procesó cada aviso; `null` si todavía no toca o falló y se reintentará. */
export type AppointmentNotifications = Record<NotificationKind, string | null>;

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Appointment {
  id: string;
  serviceId: string;
  patient: Patient;
  date: string;
  time: string;
  durationMinutes: number;
  status: AppointmentStatus;
  modality: Modality;
  /** El paciente aceptó recibir confirmación y recordatorios por WhatsApp. */
  reminderConsent: boolean;
  /** Motivo de consulta escrito por el paciente. Nunca se envía por WhatsApp ni por correo. */
  notes?: string | undefined;
  notifications: AppointmentNotifications;
  createdAt: string;
}

export type NotificationChannel = "whatsapp" | "email";
export type NotificationOutcome = "sent" | "failed" | "skipped";

export interface NotificationLogEntry {
  id: string;
  appointmentId: string;
  kind: NotificationKind;
  channel: NotificationChannel;
  status: NotificationOutcome;
  /** Motivo de un fallo u omisión, sin datos del paciente. */
  detail?: string | undefined;
  createdAt: string;
}

/** Qué integraciones están configuradas. Nunca incluye valores secretos. */
export interface SystemStatus {
  database: "supabase" | "memory";
  whatsapp: boolean;
  email: boolean;
  adminEmail: boolean;
  realtime: boolean;
  cron: boolean;
}

export interface AvailabilityRule {
  /** Comienza en domingo (0) y termina en sábado (6). */
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface BlockedDate {
  date: string;
  reason?: string | undefined;
}

export interface Availability {
  rules: AvailabilityRule[];
  blockedDates: BlockedDate[];
}

export interface AppointmentFilters {
  from?: string | undefined;
  to?: string | undefined;
  status?: AppointmentStatus | undefined;
  serviceId?: string | undefined;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
