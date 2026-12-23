"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarOff, Copy, Plus, Trash2 } from "lucide-react";
import type { Availability, AvailabilityRule, BlockedDate } from "@/types";
import { timeToMinutes } from "@/lib/utils";
import { Alert, Button, Card, CardBody, CardHeader, CardTitle, EmptyState, Input, Skeleton, Switch, cn, useToast } from "../ui";
import { ApiError, api, errorMessage } from "../lib/api";
import { formatDateLong, getClinicDate } from "../lib/format";
import { AdminPageHeader } from "./admin-shell";

// Orden visual lunes → domingo; `dayOfWeek` usa domingo = 0.
const DAYS = [
  { dow: 1, label: "Lunes" }, { dow: 2, label: "Martes" }, { dow: 3, label: "Miércoles" },
  { dow: 4, label: "Jueves" }, { dow: 5, label: "Viernes" }, { dow: 6, label: "Sábado" }, { dow: 0, label: "Domingo" },
];

type Range = { startTime: string; endTime: string };
type Week = Record<number, Range[]>;

function toWeek(rules: AvailabilityRule[]): Week {
  const week: Week = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const r of rules) week[r.dayOfWeek]?.push({ startTime: r.startTime, endTime: r.endTime });
  for (const day of Object.values(week)) day.sort((a, b) => a.startTime.localeCompare(b.startTime));
  return week;
}

function toRules(week: Week): AvailabilityRule[] {
  return Object.entries(week).flatMap(([dow, ranges]) => ranges.map((r) => ({ dayOfWeek: Number(dow), ...r })));
}

function rangeError(ranges: Range[], index: number): string | null {
  const r = ranges[index];
  if (!r) return null;
  if (!r.startTime || !r.endTime) return "Completa ambas horas.";
  if (r.startTime >= r.endTime) return "La hora final debe ser posterior a la inicial.";
  if (ranges.some((o, i) => i !== index && r.startTime < o.endTime && o.startTime < r.endTime)) return "Se superpone con otra franja.";
  return null;
}

export function AvailabilityEditor() {
  const toast = useToast();
  const today = getClinicDate();
  const [saved, setSaved] = useState<Availability | null>(null);
  const [week, setWeek] = useState<Week | null>(null);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [newBlock, setNewBlock] = useState({ date: "", reason: "" });

  const reset = useCallback((data: Availability) => {
    setSaved(data);
    setWeek(toWeek(data.rules));
    setBlocked([...data.blockedDates].sort((a, b) => a.date.localeCompare(b.date)));
  }, []);

  const load = useCallback(async () => {
    setLoadError(null);
    try { reset(await api.availability.get()); } catch (e) { setLoadError(errorMessage(e)); }
  }, [reset]);

  useEffect(() => { void load(); }, [load]);

  const current: Availability | null = useMemo(() => (week ? { rules: toRules(week), blockedDates: blocked } : null), [week, blocked]);
  const dirty = useMemo(() => {
    if (!saved || !current) return false;
    const norm = (a: Availability) => JSON.stringify({
      rules: [...a.rules].sort((x, y) => x.dayOfWeek - y.dayOfWeek || x.startTime.localeCompare(y.startTime)),
      blockedDates: [...a.blockedDates].sort((x, y) => x.date.localeCompare(y.date)).map((b) => ({ date: b.date, reason: b.reason || undefined })),
    });
    return norm(saved) !== norm(current);
  }, [saved, current]);

  const hasErrors = !!week && DAYS.some(({ dow }) => (week[dow] ?? []).some((_, i) => rangeError(week[dow] ?? [], i)));
  const weeklyHours = week ? Object.values(week).flat().reduce((sum, r) => sum + Math.max(0, timeToMinutes(r.endTime) - timeToMinutes(r.startTime)), 0) / 60 : 0;

  // Aviso al salir con cambios sin guardar
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const setDay = (dow: number, update: (ranges: Range[]) => Range[]) =>
    setWeek((w) => (w ? { ...w, [dow]: update(w[dow] ?? []) } : w));

  function copyToWeekdays(dow: number) {
    setWeek((w) => {
      if (!w) return w;
      const source = w[dow] ?? [];
      return { ...w, ...Object.fromEntries([1, 2, 3, 4, 5].map((d) => [d, source.map((r) => ({ ...r }))])) };
    });
    toast("Horario copiado de lunes a viernes. Recuerda guardar.");
  }

  function addBlocked() {
    if (!newBlock.date || blocked.some((b) => b.date === newBlock.date)) return;
    setBlocked((all) => [...all, { date: newBlock.date, ...(newBlock.reason.trim() ? { reason: newBlock.reason.trim() } : {}) }].sort((a, b) => a.date.localeCompare(b.date)));
    setNewBlock({ date: "", reason: "" });
  }

  async function save() {
    if (!current || hasErrors) return;
    setSaving(true);
    setSaveError(null);
    try {
      reset(await api.availability.save(current));
      toast("Disponibilidad guardada. La agenda pública ya muestra los cambios.");
    } catch (e) {
      setSaveError(e instanceof ApiError && e.issues.length ? e.issues.map((i) => i.message).join(" ") : errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const duplicateDate = !!newBlock.date && blocked.some((b) => b.date === newBlock.date);

  return (
    <>
      <AdminPageHeader title="Disponibilidad" description="Define tus días y horas de atención y bloquea fechas concretas. Los pacientes solo ven los huecos libres." />
      {loadError && <Alert tone="error" title="No se pudo cargar la disponibilidad" className="mb-6" action={<Button size="sm" variant="secondary" onClick={() => void load()}>Reintentar</Button>}>{loadError}</Alert>}

      <div className="grid gap-6 pb-28 2xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Horario semanal</CardTitle>
              <p className="mt-0.5 text-sm text-muted">{week ? `${weeklyHours.toLocaleString("es-PA")} horas de atención por semana` : "Cargando…"}</p>
            </div>
          </CardHeader>
          <div className="divide-y divide-linen">
            {!week ? (
              <div className="space-y-3 p-6">{DAYS.map((d) => <Skeleton key={d.dow} className="h-12 rounded-xl" />)}</div>
            ) : DAYS.map(({ dow, label }) => {
              const ranges = week[dow] ?? [];
              const enabled = ranges.length > 0;
              return (
                <div key={dow} className="grid gap-4 px-5 py-4 sm:grid-cols-[10rem_1fr] sm:px-6">
                  <div className="flex items-center gap-3 sm:h-10">
                    <Switch checked={enabled} label={`Atender el ${label.toLowerCase()}`}
                      onChange={(on) => setDay(dow, () => (on ? [{ startTime: "09:00", endTime: "13:00" }] : []))} />
                    <span className={cn("font-medium", !enabled && "text-muted")}>{label}</span>
                  </div>
                  {enabled ? (
                    <div className="space-y-2">
                      {ranges.map((r, i) => {
                        const error = rangeError(ranges, i);
                        return (
                          <div key={i} className="animate-fade">
                            <div className="flex items-center gap-2">
                              <Input type="time" step={1800} value={r.startTime} aria-label={`${label}, franja ${i + 1}, desde`} aria-invalid={error ? true : undefined}
                                onChange={(e) => setDay(dow, (all) => all.map((x, j) => (j === i ? { ...x, startTime: e.target.value } : x)))} className="h-10 w-[7.5rem] px-3" />
                              <span className="text-sm text-muted">a</span>
                              <Input type="time" step={1800} value={r.endTime} aria-label={`${label}, franja ${i + 1}, hasta`} aria-invalid={error ? true : undefined}
                                onChange={(e) => setDay(dow, (all) => all.map((x, j) => (j === i ? { ...x, endTime: e.target.value } : x)))} className="h-10 w-[7.5rem] px-3" />
                              <Button variant="ghost" size="icon" aria-label={`Quitar franja ${i + 1} del ${label.toLowerCase()}`} onClick={() => setDay(dow, (all) => all.filter((_, j) => j !== i))}>
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                            {error && <p role="alert" className="mt-1 text-xs font-medium text-danger">{error}</p>}
                          </div>
                        );
                      })}
                      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                        <button type="button" className="inline-flex items-center gap-1.5 text-sm text-navy hover:underline"
                          onClick={() => setDay(dow, (all) => [...all, { startTime: all.at(-1)?.endTime ?? "14:00", endTime: "18:00" }])}>
                          <Plus className="size-3.5" aria-hidden />Añadir franja
                        </button>
                        {dow >= 1 && dow <= 5 && (
                          <button type="button" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink" onClick={() => copyToWeekdays(dow)}>
                            <Copy className="size-3.5" aria-hidden />Copiar a lunes–viernes
                          </button>
                        )}
                      </div>
                    </div>
                  ) : <p className="text-sm text-muted sm:pt-2.5">No atiendes este día.</p>}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <div>
              <CardTitle>Fechas bloqueadas</CardTitle>
              <p className="mt-0.5 text-sm text-muted">Vacaciones, feriados o formaciones.</p>
            </div>
          </CardHeader>
          <CardBody>
            <form className="grid gap-2 sm:grid-cols-[11rem_1fr_auto]" onSubmit={(e) => { e.preventDefault(); addBlocked(); }}>
              <Input type="date" min={today} value={newBlock.date} onChange={(e) => setNewBlock((b) => ({ ...b, date: e.target.value }))} aria-label="Fecha a bloquear" className="h-10" />
              <Input value={newBlock.reason} maxLength={250} onChange={(e) => setNewBlock((b) => ({ ...b, reason: e.target.value }))} placeholder="Motivo (opcional)" aria-label="Motivo" className="h-10" />
              <Button type="submit" size="sm" className="h-10" disabled={!newBlock.date || duplicateDate}>Bloquear</Button>
            </form>
            {duplicateDate && <p className="mt-2 text-xs text-warning">Esa fecha ya está bloqueada.</p>}

            {!week ? <Skeleton className="mt-5 h-24 rounded-xl" /> : blocked.length ? (
              <ul className="mt-5 divide-y divide-linen rounded-xl border border-linen">
                {blocked.map((b) => {
                  const past = b.date < today;
                  return (
                    <li key={b.date} className={cn("flex items-center justify-between gap-3 px-4 py-3 animate-fade", past && "opacity-55")}>
                      <div className="flex min-w-0 items-center gap-3">
                        <CalendarOff className="size-4 shrink-0 text-aqua-700" aria-hidden />
                        <div className="min-w-0">
                          <p className="text-sm font-medium first-letter:uppercase">{formatDateLong(b.date)}{past && <span className="font-normal text-muted"> (pasada)</span>}</p>
                          {b.reason && <p className="truncate text-xs text-muted">{b.reason}</p>}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" aria-label={`Desbloquear ${formatDateLong(b.date)}`} onClick={() => setBlocked((all) => all.filter((x) => x.date !== b.date))}>
                        <Trash2 className="size-4" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState art="calendar" title="Sin fechas bloqueadas" description="Añade aquí los días en que no atenderás aunque sean laborables." className="py-8" />
            )}
          </CardBody>
        </Card>
      </div>

      {/* Barra de guardado */}
      <div className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-linen bg-paper/95 backdrop-blur-md transition-transform duration-300 ease-[var(--ease-out-soft)] lg:left-[16.5rem]",
        dirty || saveError ? "translate-y-0" : "translate-y-full",
      )} inert={!(dirty || saveError)}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8 lg:px-10">
          <p className="text-sm" role="status">
            {saveError ? <span className="font-medium text-danger">{saveError}</span> : hasErrors ? <span className="font-medium text-danger">Corrige las franjas marcadas para guardar.</span> : "Tienes cambios sin guardar."}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => { if (saved) reset(saved); setSaveError(null); }} disabled={saving}>Descartar</Button>
            <Button onClick={() => void save()} loading={saving} disabled={hasErrors}>Guardar cambios</Button>
          </div>
        </div>
      </div>
    </>
  );
}
