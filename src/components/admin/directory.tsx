"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Mail, MessageCircle, Phone, Search } from "lucide-react";
import type { Appointment, ContactMessage } from "@/types";
import { Alert, Badge, Button, Card, EmptyState, Input, Skeleton, SkeletonRows, cn } from "../ui";
import { api, errorMessage } from "../lib/api";
import { formatCurrency, formatDateLong, formatDateShort, formatTime, getClinicDate, initials, statusMeta } from "../lib/format";
import { navigateChoices } from "../ui/choice-navigation";
import { useAdminData } from "./admin-data";
import { AdminPageHeader } from "./admin-shell";
import { LoadError } from "./shared";

interface PatientSummary {
  key: string;
  name: string;
  email: string;
  phone: string;
  appointments: Appointment[];
  next: Appointment | undefined;
  last: Appointment | undefined;
  completed: number;
  cancelled: number;
  billed: number;
}

/**
 * TODO(CODEX): no existe un recurso "pacientes"; el directorio se deriva de las citas
 * agrupando por correo. Un endpoint `GET /api/patients` (con historial) evitaría traer todas las citas.
 */
function buildDirectory(appointments: Appointment[], price: (serviceId: string) => number, today: string): PatientSummary[] {
  const groups = new Map<string, Appointment[]>();
  for (const a of appointments) {
    const key = a.patient.email.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }
  return [...groups.entries()].map(([key, list]) => {
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    const latest = sorted.at(-1)!;
    const active = sorted.filter((a) => a.status !== "cancelled");
    return {
      key,
      name: latest.patient.name,
      email: latest.patient.email,
      phone: latest.patient.phone,
      appointments: sorted,
      next: active.find((a) => a.date >= today),
      last: [...active].reverse().find((a) => a.date < today),
      completed: sorted.filter((a) => a.status === "completed").length,
      cancelled: sorted.filter((a) => a.status === "cancelled").length,
      billed: sorted.filter((a) => a.status === "completed").reduce((sum, a) => sum + price(a.serviceId), 0),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function Directory() {
  const [tab, setTab] = useState<"patients" | "messages">("patients");
  return (
    <>
      <AdminPageHeader title="Pacientes y mensajes" description="Historial de citas por persona y mensajes recibidos desde el formulario de contacto." />
      <LoadError />
      <div role="tablist" onKeyDown={navigateChoices} aria-label="Directorio" className="mb-6 inline-flex rounded-xl bg-linen p-1">
        {([["patients", "Pacientes"], ["messages", "Mensajes"]] as const).map(([value, label]) => (
          <button key={value} role="tab" type="button" id={`tab-${value}`} aria-selected={tab === value} tabIndex={tab === value ? 0 : -1} aria-controls="directory-panel" onClick={() => setTab(value)}
            className={cn("min-h-11 rounded-lg px-5 py-2 text-sm font-medium transition-[background-color,color,box-shadow]", tab === value ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink")}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="directory-panel" tabIndex={0} aria-labelledby={`tab-${tab}`} key={tab} className="animate-fade">
        {tab === "patients" ? <Patients /> : <Messages />}
      </div>
    </>
  );
}

function Patients() {
  const { appointments, serviceById, error } = useAdminData();
  const today = getClinicDate();
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const directory = useMemo(
    () => (appointments ? buildDirectory(appointments, (id) => serviceById(id)?.price ?? 0, today) : null),
    [appointments, serviceById, today],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return directory?.filter((p) => !q || [p.name, p.email, p.phone].some((f) => f.toLowerCase().includes(q))) ?? null;
  }, [directory, query]);

  const selected = directory?.find((p) => p.key === selectedKey) ?? null;

  if (error && !filtered) return null;
  if (!filtered) return <SkeletonRows rows={5} />;
  if (!directory?.length) return <Card><EmptyState art="inbox" title="Todavía no hay pacientes" description="Cuando alguien reserve una cita aparecerá aquí con su historial." /></Card>;

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <Card className={cn("overflow-hidden", selected && "hidden lg:block")}>
        <div className="border-b border-linen p-4">
          <label htmlFor="directory-search" className="mb-2 block text-sm font-medium">Buscar paciente</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input id="directory-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nombre, correo o teléfono" className="pl-10" />
          </div>
        </div>
        {filtered.length ? (
          <ul className="max-h-[36rem] divide-y divide-linen overflow-y-auto">
            {filtered.map((p) => (
              <li key={p.key}>
                <button type="button" onClick={() => setSelectedKey(p.key)} aria-current={p.key === selectedKey || undefined}
                  className={cn("flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-paper", p.key === selectedKey && "bg-navy-50 hover:bg-navy-50")}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-aqua-100 text-sm font-semibold text-aqua-700">{initials(p.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {p.next ? `Próxima: ${formatDateShort(p.next.date)}` : p.last ? `Última: ${formatDateShort(p.last.date)}` : "Sin citas activas"}
                    </span>
                  </span>
                  <span className="text-xs tabular-nums text-muted">{p.appointments.length}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <EmptyState art="search" title="Sin resultados" description={`Nadie coincide con “${query}”.`} className="py-10" />}
      </Card>

      {selected ? <PatientDetail patient={selected} onBack={() => setSelectedKey(null)} /> : (
        <Card className="hidden lg:block"><EmptyState art="leaf" title="Elige una persona" description="Verás sus datos de contacto y el historial completo de citas." className="py-20" /></Card>
      )}
    </div>
  );
}

function PatientDetail({ patient: p, onBack }: { patient: PatientSummary; onBack: () => void }) {
  const { serviceById } = useAdminData();
  const digits = p.phone.replace(/\D/g, "");
  return (
    <Card className="overflow-hidden animate-fade">
      <div className="border-b border-linen p-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3 mb-3 lg:hidden"><ArrowLeft className="size-4" aria-hidden />Volver a la lista</Button>
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-14 place-items-center rounded-full bg-aqua-100 font-display text-xl text-aqua-700">{initials(p.name)}</span>
          <div className="min-w-0">
            <h2 className="text-2xl font-light">{p.name}</h2>
            <p className="text-sm text-muted">{p.email}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-linen bg-white px-4 py-2 text-sm [overflow-wrap:anywhere] hover:border-navy-200"><MessageCircle className="size-4 text-navy" aria-hidden />WhatsApp</a>
          <a href={`tel:${p.phone}`} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-linen bg-white px-4 py-2 text-sm [overflow-wrap:anywhere] hover:border-navy-200"><Phone className="size-4 text-navy" aria-hidden />{p.phone}</a>
          <a href={`mailto:${p.email}`} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-linen bg-white px-4 py-2 text-sm [overflow-wrap:anywhere] hover:border-navy-200"><Mail className="size-4 text-navy" aria-hidden />Correo</a>
        </div>
      </div>
      <dl className="grid grid-cols-2 divide-x divide-y divide-linen border-b border-linen sm:grid-cols-4 sm:divide-y-0">
        {[
          { label: "Citas", value: p.appointments.length },
          { label: "Completadas", value: p.completed },
          { label: "Canceladas", value: p.cancelled },
          { label: "Facturado", value: formatCurrency(p.billed) },
        ].map((s) => (
          <div key={s.label} className="p-5">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className="mt-1 font-display text-2xl font-light tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="p-6">
        <h3 className="font-sans text-sm font-semibold">Historial de citas</h3>
        <ol className="mt-4 space-y-0">
          {[...p.appointments].reverse().map((a, i, all) => (
            <li key={a.id} className="relative flex gap-4 pb-5 last:pb-0">
              {i < all.length - 1 && <span aria-hidden className="absolute left-[0.4rem] top-4 h-full w-px bg-linen" />}
              <span aria-hidden className={cn("relative mt-1.5 size-3.5 shrink-0 rounded-full ring-4 ring-white", a.status === "cancelled" ? "bg-stone" : a.status === "completed" ? "bg-success" : "bg-navy")} />
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium first-letter:uppercase">{formatDateLong(a.date)}, {formatTime(a.time)}</p>
                  <p className="text-sm text-muted">{serviceById(a.serviceId)?.name ?? "Servicio eliminado"}</p>
                </div>
                <Badge tone={statusMeta[a.status].tone}>{statusMeta[a.status].label}</Badge>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}

function Messages() {
  const [messages, setMessages] = useState<ContactMessage[] | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = () => {
    setError(null);
    setMessages(undefined);
    api.contact.list().then(setMessages).catch((e: unknown) => setError(errorMessage(e)));
  };
  useEffect(load, []);

  if (error) return <Alert tone="error" title="No se pudieron cargar los mensajes" action={<Button size="sm" variant="secondary" onClick={load}>Reintentar</Button>}>{error}</Alert>;
  if (messages === undefined) return <div className="space-y-3" role="status" aria-label="Cargando">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>;
  if (messages === null) {
    return (
      <Card>
        <EmptyState art="inbox" title="La bandeja aún no está conectada"
          description="Los mensajes se guardan al enviar el formulario de contacto. La consulta desde el panel aún no está disponible." />
      </Card>
    );
  }
  if (!messages.length) return <Card><EmptyState art="inbox" title="Sin mensajes por ahora" description="Lo que te escriban desde la página de contacto aparecerá aquí." /></Card>;

  const sorted = [...messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <ul className="space-y-3">
      {sorted.map((m) => {
        const open = openId === m.id;
        return (
          <li key={m.id}>
            <Card className="overflow-hidden">
              <button type="button" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open} className="flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-paper">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-50 text-sm font-semibold text-navy">{initials(m.name)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-xs text-muted">{formatDateShort(m.createdAt.slice(0, 10))}</span>
                  </span>
                  <span className="block text-sm text-ink/80">{m.subject}</span>
                  {!open && <span className="mt-1 block truncate text-sm text-muted">{m.message}</span>}
                </span>
              </button>
              <div data-open={open} className="collapse-grid" inert={!open}>
                <div>
                  <div className="border-t border-linen px-5 pb-5 pt-4 sm:pl-[4.75rem]">
                    <p className="whitespace-pre-line text-sm leading-relaxed">{m.message}</p>
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-navy underline underline-offset-4">
                      <Mail className="size-4" aria-hidden />Responder a {m.email}
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
