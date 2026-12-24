import { z } from "zod";
import { appointmentStatuses, modalities } from "../types";
import { isCalendarDate } from "./utils";

const text = (max: number) => z.string().trim().min(1).max(max);
const email = z.string().trim().max(254).email().transform((value) => value.toLowerCase());
const identifier = text(100);

export const dateSchema = z.string().refine(isCalendarDate, "Usa una fecha válida en formato AAAA-MM-DD.");
export const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Usa la hora en formato HH:mm.");

const patientSchema = z.object({
  name: text(120),
  email,
  phone: z.string().trim().max(25).regex(/^\+?[\d ().-]+$/)
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Ingresa un teléfono válido."),
});

const appointmentFields = z.object({
  serviceId: identifier,
  patient: patientSchema,
  date: dateSchema,
  time: timeSchema,
  modality: z.enum(modalities),
  reminderConsent: z.boolean(),
  notes: z.string().trim().max(1000).optional(),
});

/** Sin casilla marcada no hay WhatsApp: el consentimiento nunca se presume. */
export const bookingSchema = appointmentFields.extend({ reminderConsent: z.boolean().default(false) });

// Se parte de los campos sin valor por defecto: un cambio de estado no debe tocar el consentimiento.
export const appointmentUpdateSchema = appointmentFields.partial()
  .extend({ status: z.enum(appointmentStatuses).optional() })
  .refine((value) => Object.keys(value).length > 0, "Incluye al menos un cambio.");

export const appointmentQuerySchema = z.object({
  from: dateSchema.optional(),
  to: dateSchema.optional(),
  status: z.enum(appointmentStatuses).optional(),
  serviceId: identifier.optional(),
  order: z.enum(["asc", "desc"]).optional(),
}).refine(({ from, to }) => !from || !to || from <= to, {
  path: ["to"],
  message: "La fecha final debe ser igual o posterior a la inicial.",
});

export const serviceSchema = z.object({
  name: text(120),
  description: text(1000),
  durationMinutes: z.number().int().min(1).max(720),
  price: z.number().min(0).max(10000),
  active: z.boolean().optional(),
});

export const serviceUpdateSchema = serviceSchema.partial().extend({ id: identifier })
  .refine(({ id, ...changes }) => Object.keys(changes).length > 0, "Incluye al menos un cambio.");

const availabilityRuleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: timeSchema,
  endTime: timeSchema,
}).refine(({ startTime, endTime }) => startTime < endTime, {
  path: ["endTime"],
  message: "La hora de cierre debe ser posterior a la de apertura.",
});

export const availabilitySchema = z.object({
  rules: z.array(availabilityRuleSchema),
  blockedDates: z.array(z.object({ date: dateSchema, reason: text(250).optional() })),
}).superRefine(({ rules, blockedDates }, context) => {
  rules.forEach((rule, index) => {
    if (rules.slice(0, index).some((other) =>
      other.dayOfWeek === rule.dayOfWeek &&
      rule.startTime < other.endTime && other.startTime < rule.endTime
    )) {
      context.addIssue({ code: "custom", path: ["rules", index], message: "Los horarios se superponen." });
    }
  });
  if (new Set(blockedDates.map(({ date }) => date)).size !== blockedDates.length) {
    context.addIssue({ code: "custom", path: ["blockedDates"], message: "Hay fechas bloqueadas duplicadas." });
  }
});

export const availabilityQuerySchema = z.object({
  date: dateSchema,
  serviceId: identifier,
});

export const contactSchema = z.object({
  name: text(120),
  email,
  subject: text(150),
  message: text(3000),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type ServiceUpdateInput = Omit<z.infer<typeof serviceUpdateSchema>, "id">;
export type ContactInput = z.infer<typeof contactSchema>;
