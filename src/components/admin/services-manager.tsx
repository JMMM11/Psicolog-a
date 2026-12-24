"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Clock, Pencil, Plus } from "lucide-react";
import type { Service } from "@/types";
import { Alert, Badge, Button, Card, Dialog, EmptyState, Field, Input, Skeleton, Switch, Textarea, cn, useToast } from "../ui";
import { api, errorMessage } from "../lib/api";
import { formatCurrency } from "../lib/format";
import { useAdminData } from "./admin-data";
import { AdminPageHeader } from "./admin-shell";
import { LoadError } from "./shared";

/** Mismas reglas que `serviceSchema` (src/lib/validators.ts), con mensajes en español. */
const schema = z.object({
  name: z.string().trim().min(2, "Escribe un nombre.").max(120, "Usa como máximo 120 caracteres."),
  description: z.string().trim().min(10, "Describe el servicio en una o dos frases.").max(1000, "Usa como máximo 1000 caracteres."),
  durationMinutes: z.number({ error: "Indica la duración en minutos." }).int("Usa minutos enteros.").min(15, "Mínimo 15 minutos.").max(720, "Máximo 720 minutos."),
  price: z.number({ error: "Indica el precio." }).min(0, "El precio no puede ser negativo.").max(10000, "El máximo es de 10 000 USD."),
  active: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function ServicesManager() {
  const { services, appointments, error } = useAdminData();
  const [editing, setEditing] = useState<Service | "new" | null>(null);

  const bookings = (id: string) => appointments?.filter((a) => a.serviceId === id && a.status !== "cancelled").length ?? 0;

  return (
    <>
      <AdminPageHeader
        title="Servicios y precios"
        description="Lo que configures aquí es lo que ven los pacientes en la web y al reservar."
        actions={<Button onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden />Nuevo servicio</Button>}
      />
      <LoadError />

      {error && !services ? null : !services ? <ServiceCardsSkeleton /> : !services.length ? (
        <Card><EmptyState title="Aún no hay servicios" description="Crea el primero para que los pacientes puedan reservar." action={<Button onClick={() => setEditing("new")}>Crear servicio</Button>} /></Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {services.map((s) => <ServiceCard key={s.id} service={s} bookings={bookings(s.id)} onEdit={() => setEditing(s)} />)}
        </ul>
      )}

      <ServiceDialog editing={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function ServiceCardsSkeleton() {
  return (
    <div role="status" aria-label="Cargando servicios" className="grid gap-4 md:grid-cols-2">
      {[0, 1, 2].map((item) => (
        <Card key={item} className="space-y-4 p-6">
          <div className="flex justify-between"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-6 w-14" /></div>
          <Skeleton /><Skeleton className="w-3/4" />
          <div className="flex items-center justify-between border-t border-linen pt-4">
            <Skeleton className="w-1/3" /><Skeleton className="h-11 w-1/3" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function ServiceCard({ service, bookings, onEdit }: { service: Service; bookings: number; onEdit: () => void }) {
  const { upsertService } = useAdminData();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function toggle(active: boolean) {
    setBusy(true);
    upsertService({ ...service, active });
    try {
      upsertService(await api.services.update(service.id, { active }));
      toast(active ? `“${service.name}” vuelve a estar disponible.` : `“${service.name}” está en pausa y no se muestra en la web.`);
    } catch (e) {
      upsertService(service);
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li>
      <Card className={cn("flex h-full flex-col p-4 [overflow-wrap:anywhere] sm:p-6 transition-[opacity,box-shadow] hover:shadow-lift", !service.active && "bg-sand/40 shadow-none")}>
        <div className="flex flex-wrap items-start justify-between gap-4 min-[420px]:flex-nowrap">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl">{service.name}</h2>
              {!service.active && <Badge tone="neutral">En pausa</Badge>}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
          </div>
          <p className="shrink-0 font-display text-2xl font-light tabular-nums">{formatCurrency(service.price)}</p>
        </div>
        <div aria-hidden className="min-h-5 flex-1" />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-linen pt-4">
          <div className="flex items-center gap-4 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{service.durationMinutes} min</span>
            <span>{bookings} {bookings === 1 ? "cita activa" : "citas activas"}</span>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={service.active} onChange={(v) => void toggle(v)} disabled={busy} label={`${service.active ? "Pausar" : "Activar"} ${service.name}`} />
              <span className="text-muted">{service.active ? "Visible" : "Oculto"}</span>
            </label>
            <Button variant="secondary" size="sm" onClick={onEdit}><Pencil className="size-4" aria-hidden />Editar</Button>
          </div>
        </div>
      </Card>
    </li>
  );
}

function ServiceDialog({ editing, onClose }: { editing: Service | "new" | null; onClose: () => void }) {
  const { upsertService } = useAdminData();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const isNew = editing === "new";
  const { register, handleSubmit, reset, formState: { touchedFields, errors, isSubmitting, isDirty } } = useForm<Values>({ resolver: zodResolver(schema), mode: "onTouched" });

  useEffect(() => {
    if (!editing) return;
    setError(null);
    reset(editing === "new"
      ? { name: "", description: "", durationMinutes: 50, price: 50, active: true }
      : { name: editing.name, description: editing.description, durationMinutes: editing.durationMinutes, price: editing.price, active: editing.active });
  }, [editing, reset]);

  async function onSubmit(values: Values) {
    setError(null);
    try {
      const service = isNew ? await api.services.create(values) : await api.services.update((editing as Service).id, values);
      upsertService(service);
      toast(isNew ? `Servicio “${service.name}” creado.` : "Cambios guardados.");
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <Dialog
      open={!!editing}
      onClose={onClose}
      title={isNew ? "Nuevo servicio" : "Editar servicio"}
      description="El precio se muestra en dólares (USD)."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="service-form" loading={isSubmitting} disabled={!isNew && !isDirty}>{isNew ? "Crear servicio" : "Guardar cambios"}</Button>
        </>
      }
    >
      <form id="service-form" onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting}>
        <fieldset disabled={isSubmitting} className="min-w-0 space-y-6">
          <Field label="Nombre" complete={!!touchedFields.name} error={errors.name?.message}>
            {(p) => <Input {...p} {...register("name")} maxLength={120} placeholder="Ej. Terapia para adolescentes" />}
          </Field>
          <Field label="Descripción" complete={!!touchedFields.description} error={errors.description?.message} hint="Una o dos frases claras. Se muestra en la web.">
            {(p) => <Textarea {...p} {...register("description")} rows={3} maxLength={1000} />}
          </Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Duración (minutos)" complete={!!touchedFields.durationMinutes} error={errors.durationMinutes?.message}>
              {(p) => <Input {...p} {...register("durationMinutes", { valueAsNumber: true })} type="number" inputMode="numeric" min={15} step={5} />}
            </Field>
            <Field label="Precio (USD)" complete={!!touchedFields.price} error={errors.price?.message}>
              {(p) => <Input {...p} {...register("price", { valueAsNumber: true })} type="number" inputMode="decimal" min={0} step={1} />}
            </Field>
          </div>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-linen bg-white p-4 text-sm">
            <input type="checkbox" {...register("active")} className="size-4 accent-navy" />
            <span>Visible en la web y disponible para reservar</span>
          </label>
        </fieldset>
        {error && <Alert className="mt-4" tone="error">{error}</Alert>}
      </form>
    </Dialog>
  );
}
