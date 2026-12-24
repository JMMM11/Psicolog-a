"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Field, Input, Textarea } from "../ui";

/** Reglas alineadas con `bookingSchema.patient` (src/lib/validators.ts), con mensajes en español. */
export const patientFormSchema = z.object({
  name: z.string().trim().min(3, "Escribe tu nombre y apellido.").max(120, "Usa como máximo 120 caracteres."),
  phone: z.string().trim().min(1, "Escribe tu teléfono o WhatsApp.")
    .regex(/^\+?[\d ().-]+$/, "Usa solo números, espacios y el signo +.")
    .refine((v) => { const n = v.replace(/\D/g, "").length; return n >= 7 && n <= 15; }, "Escribe un teléfono válido, por ejemplo +507 6123-4567."),
  email: z.string().trim().max(254, "Usa como máximo 254 caracteres.").email("Escribe un correo completo, como nombre@ejemplo.com."),
  reason: z.string().trim().max(800, "Resúmelo en 800 caracteres como máximo.").optional(),
  consent: z.literal(true, { error: "Necesito tu autorización para guardar tus datos de contacto." }),
  /** Opcional y desmarcada: los recordatorios por WhatsApp requieren permiso expreso. */
  reminders: z.boolean().optional(),
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;

export function PatientForm({ defaultValues, onSubmit, onBack }: {
  defaultValues: Partial<PatientFormValues>;
  onSubmit: (values: PatientFormValues) => void;
  onBack: () => void;
}) {
  const { register, handleSubmit, watch, formState: { touchedFields, errors } } = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues,
    mode: "onTouched",
  });
  const reasonLength = watch("reason")?.length ?? 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Field label="Nombre completo" complete={!!touchedFields.name} error={errors.name?.message}>
        {(p) => <Input {...p} {...register("name")} maxLength={120} autoComplete="name" placeholder="Ej. Laura Gómez" />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Teléfono o WhatsApp" complete={!!touchedFields.phone} error={errors.phone?.message} hint="Te escribiré aquí para confirmar.">
          {(p) => <Input {...p} {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+507 6123-4567" />}
        </Field>
        <Field label="Correo electrónico" complete={!!touchedFields.email} error={errors.email?.message}>
          {(p) => <Input {...p} {...register("email")} type="email" maxLength={254} autoComplete="email" placeholder="tu@correo.com" />}
        </Field>
      </div>
      <Field label="¿Qué te gustaría trabajar?" optional complete={!!touchedFields.reason && reasonLength > 0} error={errors.reason?.message} hint={`Unas líneas bastan. Solo lo leo yo. ${reasonLength}/800`}>
        {(p) => <Textarea {...p} {...register("reason")} rows={4} maxLength={800} placeholder="Por ejemplo: últimamente me cuesta dormir y estoy muy ansiosa por el trabajo." />}
      </Field>

      <div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-linen bg-white p-4 text-sm leading-relaxed transition-colors hover:border-stone has-[:checked]:border-navy-200 has-[:checked]:bg-navy-50">
          <input type="checkbox" {...register("consent")} aria-describedby={errors.consent ? "consent-error" : undefined} aria-invalid={errors.consent ? true : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-navy" />
          <span className="text-ink/85">
            Acepto que mis datos se usen solo para gestionar esta cita, según la{" "}
            <Link href="/privacidad" target="_blank" className="font-medium text-navy underline underline-offset-4">política de privacidad</Link>.
          </span>
        </label>
        {errors.consent && <p id="consent-error" role="alert" className="mt-1.5 text-xs font-medium text-danger">{errors.consent.message}</p>}
      </div>

      <label className="-mt-2 flex cursor-pointer items-start gap-3 rounded-xl border border-linen bg-white p-4 text-sm leading-relaxed transition-colors hover:border-stone has-[:checked]:border-navy-200 has-[:checked]:bg-navy-50">
        <input type="checkbox" {...register("reminders")} aria-describedby="reminders-hint" className="mt-0.5 size-5 shrink-0 cursor-pointer accent-navy" />
        <span>
          <span className="block font-medium text-ink">Quiero recordatorios por WhatsApp</span>
          <span id="reminders-hint" className="mt-0.5 block text-ink/75">
            Un mensaje 24 horas antes y otro 2 horas antes de la cita. Solo con la fecha y la hora, nunca el motivo. La confirmación te llega igual por correo.
          </span>
        </span>
      </label>

      <div className="flex flex-col-reverse gap-3 border-t border-linen pt-6 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={onBack}>Atrás</Button>
        <Button type="submit" size="lg">Revisar la reserva</Button>
      </div>
    </form>
  );
}
