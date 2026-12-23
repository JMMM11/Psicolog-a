"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert, Button, Field, Input, Select, Textarea } from "../ui";
import { api, errorMessage } from "../lib/api";

/** Mismas reglas que `contactSchema` (src/lib/validators.ts), con mensajes en español. */
const schema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  email: z.string().trim().max(254).email("Revisa el correo: parece incompleto."),
  subject: z.string().trim().min(1, "Elige un motivo.").max(150),
  message: z.string().trim().min(10, "Cuéntame un poco más (al menos 10 caracteres).").max(3000, "Usa como máximo 3000 caracteres."),
  website: z.string().max(0).optional(), // honeypot anti-spam
});
type Values = z.infer<typeof schema>;

const subjects = ["Quiero información antes de reservar", "Cambiar o cancelar una cita", "Terapia para adolescentes", "Facturación o recibos", "Otro motivo"];

export function ContactForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { subject: "" },
    mode: "onTouched",
  });

  async function onSubmit({ website, ...values }: Values) {
    setError(null);
    if (website) return; // bot
    try {
      await api.contact.send(values);
      setSent(values.name.split(" ")[0] ?? values.name);
      reset({ subject: "" });
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-navy-100 bg-navy-50 p-8 text-center animate-pop" role="status">
        <svg viewBox="0 0 48 48" className="mx-auto size-12 text-navy" aria-hidden>
          <path d="m14 25 7 7 13-15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} className="animate-draw" />
        </svg>
        <h2 className="mt-4 text-2xl font-light">Gracias, {sent}. Mensaje enviado.</h2>
        <p className="mt-2 text-muted">Te responderé por correo en menos de 24 horas hábiles.</p>
        <Button variant="secondary" className="mt-6" onClick={() => setSent(null)}>Enviar otro mensaje</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nombre" error={errors.name?.message}>
          {(p) => <Input {...p} {...register("name")} autoComplete="name" />}
        </Field>
        <Field label="Correo electrónico" error={errors.email?.message}>
          {(p) => <Input {...p} {...register("email")} type="email" autoComplete="email" />}
        </Field>
      </div>
      <Field label="Motivo" error={errors.subject?.message}>
        {(p) => (
          <Select {...p} {...register("subject")}>
            <option value="" disabled>Elige una opción</option>
            {subjects.map((s) => <option key={s}>{s}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Mensaje" error={errors.message?.message} hint="No incluyas información clínica detallada; lo hablaremos en sesión.">
        {(p) => <Textarea {...p} {...register("message")} rows={6} />}
      </Field>
      <div className="hidden" aria-hidden>
        <label>No llenar <input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>
      {error && <Alert tone="error" title="No se pudo enviar el mensaje">{error}</Alert>}
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">Enviar mensaje</Button>
    </form>
  );
}
