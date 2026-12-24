"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { CalendarClock, CircleDollarSign, Hourglass, Users, Video } from "lucide-react";
import type { Appointment } from "@/types";
import { Badge, Button, ButtonLink, Card, CardBody, CardHeader, CardTitle, EmptyState, Skeleton, cn } from "../ui";
import {
  addDays, addMinutes, formatCurrency, formatDateLong, formatDateShort, formatTime,
  getClinicDate, relativeDay, startOfWeek, statusMeta,
} from "../lib/format";
import { site } from "../site-config";
import { useAdminData } from "./admin-data";
import { AdminPageHeader } from "./admin-shell";
import { LoadError, StatusSelect } from "./shared";

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("en", { hour: "numeric", hourCycle: "h23", timeZone: "America/Panama" }).format(new Date()));
  return hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";
}

export function Overview() {
  const { appointments, serviceById, updateStatus, error } = useAdminData();
  const today = getClinicDate();
  const weekStart = startOfWeek(today);
  const weekEnd = addDays(weekStart, 6);

  const stats = useMemo(() => {
    if (!appointments) return null;
    const active = appointments.filter((a) => a.status !== "cancelled");
    const todays = active.filter((a) => a.date === today);
    const pending = appointments.filter((a) => a.status === "pending" && a.date >= today);
    const week = active.filter((a) => a.date >= weekStart && a.date <= weekEnd);
    const revenue = week.reduce((sum, a) => sum + (serviceById(a.serviceId)?.price ?? 0), 0);
    const upcoming = active.filter((a) => a.date > today && a.date <= addDays(today, 7));
    const patients = new Set(active.filter((a) => a.date >= addDays(today, -60)).map((a) => a.patient.email)).size;
    const next = active.find((a) => a.date > today && a.status !== "completed");
    return { todays, pending, week, revenue, upcoming, patients, next };
  }, [appointments, serviceById, today, weekStart, weekEnd]);

  if (error && !appointments) return <><AdminPageHeader title="Resumen" /><LoadError /></>;

  return (
    <>
      <AdminPageHeader
        title={`${greeting()}, ${site.name.split(" ")[0]}`}
        description={<span className="first-letter:uppercase">{formatDateLong(today)}</span>}
        actions={<ButtonLink href="/admin/citas" variant="secondary" size="sm">Ver todas las citas</ButtonLink>}
      />
      <LoadError />

      <section aria-label="Indicadores" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={CalendarClock} label="Citas hoy" value={stats?.todays.length}
          note={stats ? (stats.todays[0] ? `Primera a las ${formatTime(stats.todays[0].time)}` : "Día libre") : null} />
        <Kpi icon={Hourglass} label="Pendientes de confirmar" value={stats?.pending.length} highlight={!!stats?.pending.length}
          note={stats ? (stats.pending.length ? "Confírmalas en menos de 24 h" : "Todo al día") : null} />
        <Kpi icon={CircleDollarSign} label="Ingresos estimados de la semana" value={stats ? formatCurrency(stats.revenue) : undefined}
          note={stats ? `${stats.week.length} ${stats.week.length === 1 ? "sesión" : "sesiones"} del ${formatDateShort(weekStart).toLowerCase()} al ${formatDateShort(weekEnd).toLowerCase()}` : null} />
        <Kpi icon={Users} label="Pacientes activos" value={stats?.patients} note={stats ? "Con citas en los últimos 60 días o futuras" : null} />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Agenda de hoy</CardTitle>
            <Badge tone="neutral">{stats?.todays.length ?? "–"} citas</Badge>
          </CardHeader>
          <CardBody>
            {!stats ? <ListSkeleton /> : stats.todays.length ? (
              <ol className="relative space-y-3 before:absolute before:bottom-2 before:left-[3.4rem] before:top-2 before:w-px before:bg-linen">
                {stats.todays.map((a) => <TimelineRow key={a.id} appointment={a} />)}
              </ol>
            ) : (
              <EmptyState
                art="leaf"
                title="Hoy no tienes citas"
                description={stats.next ? <>La próxima es <span className="font-medium text-ink">{relativeDay(stats.next.date, today)?.toLowerCase() ?? formatDateLong(stats.next.date)}</span> a las {formatTime(stats.next.time)} con {stats.next.patient.name}.</> : "Tampoco hay citas próximas en la agenda."}
                className="py-8"
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Por confirmar</CardTitle>
            {!!stats?.pending.length && <Badge tone="warning" dot>{stats.pending.length}</Badge>}
          </CardHeader>
          <CardBody>
            {!stats ? <ListSkeleton /> : stats.pending.length ? (
              <ul className="space-y-3">
                {stats.pending.slice(0, 5).map((a) => (
                  <li key={a.id} className="rounded-xl border border-linen p-4 animate-fade">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{a.patient.name}</p>
                        <p className="mt-0.5 text-sm text-muted">{formatDateShort(a.date)}, {formatTime(a.time)}<br />{serviceById(a.serviceId)?.name}</p>
                      </div>
                      <a href={`https://wa.me/${a.patient.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm text-navy underline underline-offset-4">WhatsApp</a>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={() => void updateStatus(a.id, "confirmed")}>Confirmar</Button>
                      <Button size="sm" variant="ghost" onClick={() => void updateStatus(a.id, "cancelled")}>Cancelar</Button>
                    </div>
                  </li>
                ))}
                {stats.pending.length > 5 && (
                  <li><Link href="/admin/citas?estado=pending" className="text-sm text-navy underline underline-offset-4">Ver las {stats.pending.length} pendientes</Link></li>
                )}
              </ul>
            ) : (
              <EmptyState art="inbox" title="Nada pendiente" description="Las nuevas reservas aparecerán aquí para que las confirmes." className="py-8" />
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Próximos 7 días</CardTitle>
          <Link href="/admin/citas" className="text-sm text-navy underline underline-offset-4">Abrir agenda</Link>
        </CardHeader>
        <CardBody>
          {!stats ? <ListSkeleton /> : stats.upcoming.length ? <UpcomingByDay appointments={stats.upcoming} today={today} /> : (
            <EmptyState art="calendar" title="Semana despejada" description="No hay citas en los próximos 7 días. Revisa tu disponibilidad si esperabas reservas." action={<ButtonLink href="/admin/disponibilidad" size="sm" variant="secondary">Revisar disponibilidad</ButtonLink>} className="py-8" />
          )}
        </CardBody>
      </Card>
    </>
  );
}

function Kpi({ icon: Icon, label, value, note, highlight }: { icon: typeof Users; label: string; value: ReactNode | undefined; note: ReactNode | null; highlight?: boolean }) {
  return (
    <Card className={cn("min-w-0 p-5", highlight && "border-warning-border bg-warning-surface")}>
      <div className="flex items-center gap-2 text-sm text-muted">
        <Icon className={cn("size-4", highlight ? "text-warning" : "text-navy")} aria-hidden />{label}
      </div>
      {value === undefined ? <Skeleton className="mt-4 h-9 w-24" /> : (
        <p className="mt-3 font-display text-[2.2rem] font-light leading-none tabular-nums animate-fade">{value}</p>
      )}
      {note === null ? <Skeleton className="mt-3 h-3 w-3/4" /> : <p className="mt-2.5 text-xs text-muted">{note}</p>}
    </Card>
  );
}

function TimelineRow({ appointment: a }: { appointment: Appointment }) {
  const { serviceById } = useAdminData();
  const { modality } = a;
  return (
    <li className="relative grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-6">
      <span className="pt-3 text-right text-sm font-medium tabular-nums text-ink">{a.time}</span>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-linen bg-paper p-4">
        <span aria-hidden className="absolute left-[3.15rem] top-4 size-2.5 rounded-full bg-navy ring-4 ring-white" />
        <div className="min-w-0">
          <p className="font-medium">{a.patient.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
            {serviceById(a.serviceId)?.name}, hasta {addMinutes(a.time, a.durationMinutes)}
            {modality === "online" && <Video className="size-4" aria-label="En línea" />}
          </p>
        </div>
        <StatusSelect appointment={a} />
      </div>
    </li>
  );
}

function UpcomingByDay({ appointments, today }: { appointments: Appointment[]; today: string }) {
  const { serviceById } = useAdminData();
  const byDay = appointments.reduce<Record<string, Appointment[]>>((acc, a) => ((acc[a.date] ??= []).push(a), acc), {});
  return (
    <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
      {Object.entries(byDay).map(([date, items]) => (
        <div key={date} className="min-w-0">
          <p className="text-sm font-semibold first-letter:uppercase">{relativeDay(date, today) ?? formatDateLong(date)}</p>
          <ul className="mt-2 divide-y divide-linen">
            {items.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="w-12 shrink-0 font-medium tabular-nums">{a.time}</span>
                <span className="min-w-0 flex-1 truncate">{a.patient.name}<span className="text-muted">, {serviceById(a.serviceId)?.name}</span></span>
                <Badge tone={statusMeta[a.status].tone}>{statusMeta[a.status].label}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ListSkeleton() {
  return <div className="space-y-3" role="status" aria-label="Cargando">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>;
}
