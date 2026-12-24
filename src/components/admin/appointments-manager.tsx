"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowDownUp, Mail, MessageCircle, Phone, Search, Video, X } from "lucide-react";
import type { Appointment, AppointmentStatus } from "@/types";
import { appointmentStatuses } from "@/types";
import { filterAppointments, sortAppointments } from "@/lib/utils";
import { Badge, Button, Card, Dialog, EmptyState, Input, Select, SkeletonRows, cn } from "../ui";
import {
  addDays, addMinutes, bookingCode, formatDateLong, formatDateShort, formatTime, getClinicDate,
  initials, modalityLabel, relativeDay, startOfWeek, statusMeta,
} from "../lib/format";
import { navigateChoices } from "../ui/choice-navigation";
import { useAdminData } from "./admin-data";
import { AdminPageHeader } from "./admin-shell";
import { LoadError, StatusSelect } from "./shared";

type Range = "upcoming" | "today" | "week" | "month" | "past" | "all" | "custom";
const ranges: { value: Range; label: string }[] = [
  { value: "upcoming", label: "Próximas" },
  { value: "today", label: "Hoy" },
  { value: "week", label: "Esta semana" },
  { value: "month", label: "Este mes" },
  { value: "past", label: "Pasadas" },
  { value: "all", label: "Todas" },
  { value: "custom", label: "Fechas" },
];

function rangeBounds(range: Range, today: string, custom: { from: string; to: string }) {
  switch (range) {
    case "upcoming": return { from: today };
    case "today": return { from: today, to: today };
    case "week": { const from = startOfWeek(today); return { from, to: addDays(from, 6) }; }
    case "month": { const from = `${today.slice(0, 7)}-01`; return { from, to: addDays(addDays(from, 32).slice(0, 8) + "01", -1) }; }
    case "past": return { to: addDays(today, -1) };
    case "custom": return { from: custom.from || undefined, to: custom.to || undefined };
    default: return {};
  }
}

export function AppointmentsManager() {
  const { appointments, services, serviceById, error } = useAdminData();
  const params = useSearchParams();
  const router = useRouter();
  const today = getClinicDate();

  const initialStatus = params.get("estado");
  const [range, setRange] = useState<Range>("upcoming");
  const [custom, setCustom] = useState({ from: today, to: addDays(today, 30) });
  const [status, setStatus] = useState<AppointmentStatus | "">(appointmentStatuses.includes(initialStatus as AppointmentStatus) ? (initialStatus as AppointmentStatus) : "");
  const [serviceId, setServiceId] = useState("");
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const inRange = useMemo(() => {
    if (!appointments) return null;
    return filterAppointments(appointments, { ...rangeBounds(range, today, custom), serviceId: serviceId || undefined });
  }, [appointments, range, today, custom, serviceId]);

  const filtered = useMemo(() => {
    if (!inRange) return null;
    const q = query.trim().toLowerCase();
    const matches = inRange.filter((a) =>
      (!status || a.status === status) &&
      (!q || [a.patient.name, a.patient.email, a.patient.phone].some((f) => f.toLowerCase().includes(q))));
    return sortAppointments(matches, order);
  }, [inRange, status, query, order, range]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { "": inRange?.length ?? 0 };
    for (const a of inRange ?? []) result[a.status] = (result[a.status] ?? 0) + 1;
    return result;
  }, [inRange]);

  const hasFilters = range !== "upcoming" || !!status || !!serviceId || !!query;
  const clear = () => { setRange("upcoming"); setStatus(""); setServiceId(""); setQuery(""); setOrder("asc"); router.replace("/admin/citas"); };
  const selected = appointments?.find((a) => a.id === selectedId) ?? null;

  if (error && !appointments) return <><AdminPageHeader title="Citas" /><LoadError /></>;

  return (
    <>
      <AdminPageHeader title="Citas" description="Filtra por fechas, busca por nombre y cambia el estado de cada cita." />
      <LoadError />

      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div role="radiogroup" onKeyDown={navigateChoices} aria-label="Rango de fechas" className="-mx-1 flex flex-wrap gap-1 px-1">
            {ranges.map((r) => (
              <button key={r.value} type="button" role="radio" aria-checked={range === r.value} tabIndex={range === r.value ? 0 : -1} onClick={() => { setRange(r.value); setOrder(r.value === "past" ? "desc" : "asc"); }}
                className={cn("min-h-11 shrink-0 rounded-lg px-3 py-2 text-sm transition-colors", range === r.value ? "bg-ink text-white" : "text-muted hover:bg-sand hover:text-ink")}>
                {r.label}
              </button>
            ))}
          </div>
          <div className="xl:w-72">
            <label htmlFor="appointment-search" className="mb-2 block text-sm font-medium">Buscar paciente</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <Input id="appointment-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nombre, correo o teléfono" className="pl-10 pr-11" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Borrar búsqueda" className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-sand"><X className="size-4" /></button>}
            </div>
          </div>
        </div>

        {range === "custom" && (
          <div className="mt-4 flex flex-wrap items-end gap-3 animate-fade">
            <label className="text-sm">
              <span className="mb-1 block text-muted">Desde</span>
              <Input type="date" value={custom.from} max={custom.to || undefined} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} className="h-11 w-44" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-muted">Hasta</span>
              <Input type="date" value={custom.to} min={custom.from || undefined} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} className="h-11 w-44" />
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 border-t border-linen pt-4 xl:flex-row xl:items-end xl:justify-between">
          <div role="radiogroup" onKeyDown={navigateChoices} aria-label="Estado" className="flex flex-wrap gap-1.5">
            {(["", ...appointmentStatuses] as const).map((s) => (
              <button key={s || "all"} type="button" role="radio" aria-checked={status === s} tabIndex={status === s ? 0 : -1} onClick={() => setStatus(s)}
                className={cn("inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ring-1 ring-inset transition-colors",
                  status === s ? "bg-navy text-white ring-navy" : "bg-white text-muted ring-linen hover:text-ink")}>
                {s ? statusMeta[s].label : "Todos"}
                <span className={cn("tabular-nums", status === s ? "text-navy-50" : "text-muted")}>{counts[s] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 max-w-full">
              <label htmlFor="appointment-service" className="mb-2 block text-sm font-medium">Servicio</label>
              <Select id="appointment-service" value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="h-11 w-52 max-w-full text-sm">
                <option value="">Todos los servicios</option>
                {services?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setOrder((o) => (o === "asc" ? "desc" : "asc"))} aria-label={`Orden: ${order === "asc" ? "más antiguas primero" : "más recientes primero"}`}>
              <ArrowDownUp className="size-4" aria-hidden />{order === "asc" ? "Antiguas primero" : "Recientes primero"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="mt-5 flex items-center justify-between text-sm text-muted" aria-live="polite">
        <span>{filtered ? `${filtered.length} ${filtered.length === 1 ? "cita" : "citas"}` : "Cargando…"}</span>
        {hasFilters && <button type="button" onClick={clear} className="text-navy underline underline-offset-4">Limpiar filtros</button>}
      </div>

      <div className="mt-3">
        {!filtered ? <SkeletonRows rows={5} /> : !filtered.length ? (
          <Card>
            <EmptyState art="search" title="Ninguna cita coincide" description="Prueba con otro rango de fechas o quita algún filtro." action={hasFilters ? <Button variant="secondary" size="sm" onClick={clear}>Limpiar filtros</Button> : undefined} />
          </Card>
        ) : (
          <>
            {/* Tabla (escritorio) */}
            <Card className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-linen bg-sand/50 text-xs text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Fecha y hora</th>
                    <th scope="col" className="px-5 py-3 font-medium">Paciente</th>
                    <th scope="col" className="px-5 py-3 font-medium">Servicio</th>
                    <th scope="col" className="px-5 py-3 font-medium">Estado</th>
                    <th scope="col" className="px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linen">
                  {filtered.map((a) => {
                    const { modality } = a;
                    const rel = relativeDay(a.date, today);
                    return (
                      <tr key={a.id} className={cn("group transition-colors hover:bg-paper", a.status === "cancelled" && "text-muted")}>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <p className={cn("font-medium", a.status === "cancelled" && "line-through decoration-stone")}>{rel ?? formatDateShort(a.date)}</p>
                          <p className="text-xs tabular-nums text-muted">{a.time} a {addMinutes(a.time, a.durationMinutes)}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-aqua-100 text-xs font-semibold text-aqua-700">{initials(a.patient.name)}</span>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-ink">{a.patient.name}</p>
                              <p className="truncate text-xs text-muted">{a.patient.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <p>{serviceById(a.serviceId)?.name ?? "Servicio eliminado"}</p>
                          {modality && <p className="flex items-center gap-1 text-xs text-muted">{modality === "online" && <Video className="size-4" aria-hidden />}{modalityLabel[modality]}</p>}
                        </td>
                        <td className="px-5 py-3.5"><StatusSelect appointment={a} /></td>
                        <td className="px-5 py-3.5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedId(a.id)} aria-label={`Ver detalle de ${a.patient.name}`}>Detalle</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>

            {/* Tarjetas (móvil) */}
            <ul className="space-y-3 md:hidden">
              {filtered.map((a) => (
                <li key={a.id}>
                  <Card className="p-4">
                    <button type="button" onClick={() => setSelectedId(a.id)} className="flex w-full items-start justify-between gap-3 text-left">
                      <div className="min-w-0">
                        <p className="font-medium">{a.patient.name}</p>
                        <p className="mt-0.5 text-sm text-muted">{relativeDay(a.date, today) ?? formatDateShort(a.date)}, {formatTime(a.time)}</p>
                        <p className="text-sm text-muted">{serviceById(a.serviceId)?.name}</p>
                      </div>
                      <span className="text-xs text-navy underline underline-offset-4">Detalle</span>
                    </button>
                    <StatusSelect appointment={a} className="mt-3" />
                  </Card>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <AppointmentDialog appointment={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}

function AppointmentDialog({ appointment: a, onClose }: { appointment: Appointment | null; onClose: () => void }) {
  const { serviceById, updateStatus } = useAdminData();
  const service = a ? serviceById(a.serviceId) : undefined;
  const phoneDigits = a?.patient.phone.replace(/\D/g, "") ?? "";

  return (
    <Dialog
      open={!!a}
      onClose={onClose}
      title={a?.patient.name ?? ""}
      description={a ? <>Reserva <span className="font-medium tabular-nums text-ink">{bookingCode(a.id)}</span></> : undefined}
      footer={a && (
        <>
          {a.status === "pending" && <Button onClick={() => void updateStatus(a.id, "confirmed")}>Confirmar cita</Button>}
          {a.status === "confirmed" && <Button onClick={() => void updateStatus(a.id, "completed")}>Marcar como completada</Button>}
          {a.status !== "cancelled" && a.status !== "completed" && <Button variant="ghost" onClick={() => void updateStatus(a.id, "cancelled")}>Cancelar cita</Button>}
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        </>
      )}
    >
      {a && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusMeta[a.status].tone} dot>{statusMeta[a.status].label}</Badge>
            <Badge tone="aqua">{modalityLabel[a.modality]}</Badge>
          </div>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-muted">Fecha</dt><dd className="mt-0.5 font-medium first-letter:uppercase">{formatDateLong(a.date)}</dd></div>
            <div><dt className="text-muted">Hora</dt><dd className="mt-0.5 font-medium">{formatTime(a.time)} a {formatTime(addMinutes(a.time, a.durationMinutes))}</dd></div>
            <div><dt className="text-muted">Servicio</dt><dd className="mt-0.5 font-medium">{service?.name ?? "Servicio eliminado"}</dd></div>
            <div><dt className="text-muted">Reservada el</dt><dd className="mt-0.5 font-medium">{formatDateShort(a.createdAt.slice(0, 10))}</dd></div>
          </dl>
          <div>
            <p className="text-sm text-muted">Motivo de consulta</p>
            <p className="mt-1 whitespace-pre-line rounded-xl bg-sand/60 p-4 text-sm leading-relaxed">{a.notes || "No indicó motivo."}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-linen bg-white px-4 py-2 text-sm [overflow-wrap:anywhere] hover:border-navy-200"><MessageCircle className="size-4 text-navy" aria-hidden />WhatsApp</a>
            <a href={`tel:${a.patient.phone}`} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-linen bg-white px-4 py-2 text-sm [overflow-wrap:anywhere] hover:border-navy-200"><Phone className="size-4 text-navy" aria-hidden />{a.patient.phone}</a>
            <a href={`mailto:${a.patient.email}`} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-linen bg-white px-4 py-2 text-sm [overflow-wrap:anywhere] hover:border-navy-200"><Mail className="size-4 text-navy" aria-hidden />{a.patient.email}</a>
          </div>
        </div>
      )}
    </Dialog>
  );
}
