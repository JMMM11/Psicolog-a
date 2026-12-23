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
  notes?: string | undefined;
  createdAt: string;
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
