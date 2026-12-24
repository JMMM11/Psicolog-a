import type {
  Appointment,
  AppointmentFilters,
  Availability,
  ContactMessage,
  NotificationKind,
  NotificationLogEntry,
  Service,
} from "../../types";
import type { ContactInput, ServiceInput, ServiceUpdateInput } from "../validators";

/** Cita lista para guardar: la capa de agenda ya validó el horario y el servicio. */
export type NewAppointment = Omit<Appointment, "id" | "patient" | "createdAt" | "notifications" | "status"> & {
  patient: Omit<Appointment["patient"], "id">;
};

export type AppointmentChanges = Partial<Pick<Appointment,
  "serviceId" | "date" | "time" | "durationMinutes" | "status" | "modality" | "reminderConsent" | "notes"
>> & { patient?: Partial<Omit<Appointment["patient"], "id">> | undefined };

export type NewNotificationLog = Omit<NotificationLogEntry, "id" | "createdAt">;

/**
 * Persistencia de la agenda. Hay dos motores:
 * - memoria (desarrollo y demo, se borra al reiniciar);
 * - Supabase (producción), que se activa al definir sus variables de entorno.
 *
 * Ambos rechazan con un error 409 una cita que se solape con otra no cancelada,
 * aunque dos reservas lleguen a la vez.
 */
export interface Store {
  readonly kind: "memory" | "supabase";

  listServices(): Promise<Service[]>;
  createService(input: ServiceInput): Promise<Service>;
  updateService(id: string, changes: ServiceUpdateInput): Promise<Service>;

  getAvailability(): Promise<Availability>;
  replaceAvailability(availability: Availability): Promise<Availability>;

  listAppointments(filters?: AppointmentFilters, order?: "asc" | "desc"): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment>;
  insertAppointment(appointment: NewAppointment): Promise<Appointment>;
  updateAppointment(id: string, changes: AppointmentChanges): Promise<Appointment>;
  deleteAppointment(id: string): Promise<void>;

  createContactMessage(input: ContactInput): Promise<ContactMessage>;
  listContactMessages(): Promise<ContactMessage[]>;

  /** Marca el aviso como en curso solo si nadie lo hizo antes. Devuelve si lo consiguió. */
  claimNotification(appointmentId: string, kind: NotificationKind, at: string): Promise<boolean>;
  /** Deja el aviso libre para que el próximo barrido lo reintente. */
  releaseNotification(appointmentId: string, kind: NotificationKind): Promise<void>;
  logNotifications(entries: NewNotificationLog[]): Promise<void>;
  listNotificationLog(appointmentId: string): Promise<NotificationLogEntry[]>;
}
