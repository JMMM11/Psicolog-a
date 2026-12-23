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
  email: z.string().trim().max(254).email("Revisa el correo: parece incompleto."),
  reason: z.string().trim().max(800, "Resúmelo en 800 caracteres como máximo.").optional(),
  consent: z.literal(true, { error: "Necesito tu autorización para guardar tus datos de contacto." }),
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;

export function PatientForm({ defaultValues, onSubmit, onBack }: {
  defaultValues: Partial<PatientFormValues>;
  onSubmit: (values: PatientFormValues) => void;
  onBack: () => void;
}) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues,
    mode: "onTouched",
  });
  const reasonLength = watch("reason")?.length ?? 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label="Nombre completo" error={errors.name?.message}>
        {(p) => <Input {...p} {...register("name")} autoComplete="name" placeholder="Ej. Laura Gómez" />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Teléfono o WhatsApp" error={errors.phone?.message} hint="Te escribiré aquí para confirmar.">
          {(p) => <Input {...p} {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+507 6123-4567" />}
        </Field>
        <Field label="Correo electrónico" error={errors.email?.message}>
          {(p) => <Input {...p} {...register("email")} type="email" autoComplete="email" placeholder="tu@correo.com" />}
        </Field>
      </div>
      <Field label="¿Qué te gustaría trabajar?" optional error={errors.reason?.message} hint={`Unas líneas bastan. Solo lo leo yo. ${reasonLength}/800`}>
        {(p) => <Textarea {...p} {...register("reason")} rows={4} placeholder="Por ejemplo: últimamente me cuesta dormir y estoy muy ansiosa por el trabajo." />}
      </Field>

      <div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-linen bg-white p-4 text-sm leading-relaxed transition-colors hover:border-stone has-[:checked]:border-navy-200 has-[:checked]:bg-navy-50">
          <input type="checkbox" {...register("consent")} aria-invalid={errors.consent ? true : undefined}
            className="mt-0.5 size-4.5 shrink-0 cursor-pointer accent-navy" />
          <span className="text-ink/85">
            Acepto que mis datos se usen solo para gestionar esta cita, según la{" "}
            <Link href="/privacidad" target="_blank" className="font-medium text-navy underline underline-offset-4">política de privacidad</Link>.
          </span>
        </label>
        {errors.consent && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{errors.consent.message}</p>}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-linen pt-6 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={onBack}>Atrás</Button>
        <Button type="submit" size="lg">Revisar la reserva</Button>
      </div>
    </form>
  );
}
