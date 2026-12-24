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
  const weeklyHours = week && !hasErrors ? Object.values(week).flat().reduce((sum, r) => sum + Math.max(0, timeToMinutes(r.endTime) - timeToMinutes(r.startTime)), 0) / 60 : 0;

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
    if (!week || !newBlock.date || pastDate || duplicateDate) return;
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

  const pastDate = !!newBlock.date && newBlock.date < today;
  const duplicateDate = !!newBlock.date && blocked.some((b) => b.date === newBlock.date);

  return (
    <>
      <AdminPageHeader title="Disponibilidad" description="Define tus días y horas de atención y bloquea fechas concretas. Los pacientes solo ven los huecos libres." />
      {loadError && <Alert tone="error" title="No se pudo cargar la disponibilidad" className="mb-6" action={<Button size="sm" variant="secondary" onClick={() => void load()}>Reintentar</Button>}>{loadError}</Alert>}

      <fieldset hidden={!!loadError} disabled={saving || !week} className="grid min-w-0 gap-6 pb-40 2xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Horario semanal</CardTitle>
              <p className="mt-0.5 text-sm text-muted">{hasErrors ? "Revisa las horas marcadas." : week ? `${weeklyHours.toLocaleString("es-PA")} horas de atención por semana` : "Cargando…"}</p>
            </div>
          </CardHeader>
          <div className="divide-y divide-linen">
            {!week ? (
              <div role="status" aria-label="Cargando horario semanal" className="divide-y divide-linen">
                {DAYS.map((d) => (
                  <div key={d.dow} className="grid gap-4 p-4 sm:grid-cols-[9rem_1fr]">
                    <Skeleton className="h-6 w-32" />
                    <div className="grid grid-cols-2 gap-4 sm:max-w-xs">
                      <Skeleton className="h-12" /><Skeleton className="h-12" />
                    </div>
                  </div>
                ))}
              </div>
            ) : DAYS.map(({ dow, label }) => {
              const ranges = week[dow] ?? [];
              const enabled = ranges.length > 0;
              return (
                <div key={dow} className="grid min-w-0 gap-4 p-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:px-6">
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
                            <div className="flex flex-wrap items-end gap-2">
                              <label className="grid min-w-[7.5rem] flex-1 gap-2 text-sm text-muted sm:max-w-36">Desde
                                <Input type="time" step={1800} value={r.startTime} aria-label={`${label}, franja ${i + 1}, desde`} aria-invalid={error ? true : undefined} aria-describedby={error ? `range-error-${dow}-${i}` : undefined}
                                  onChange={(e) => setDay(dow, (all) => all.map((x, j) => (j === i ? { ...x, startTime: e.target.value } : x)))} className="min-w-0 px-2" />
                              </label>
                              <label className="grid min-w-[7.5rem] flex-1 gap-2 text-sm text-muted sm:max-w-36">Hasta
                                <Input type="time" step={1800} value={r.endTime} aria-label={`${label}, franja ${i + 1}, hasta`} aria-invalid={error ? true : undefined} aria-describedby={error ? `range-error-${dow}-${i}` : undefined}
                                  onChange={(e) => setDay(dow, (all) => all.map((x, j) => (j === i ? { ...x, endTime: e.target.value } : x)))} className="min-w-0 px-2" />
                              </label>
                              <Button variant="ghost" size="icon" className="ml-auto min-[390px]:ml-0" data-tip="Quitar franja" aria-label={`Quitar franja ${i + 1} del ${label.toLowerCase()}`} onClick={() => setDay(dow, (all) => all.filter((_, j) => j !== i))}>
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                            {error && <p id={`range-error-${dow}-${i}`} role="alert" className="mt-1 text-xs font-medium text-danger">{error}</p>}
                          </div>
                        );
                      })}
                      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                        <button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm text-navy hover:underline"
                          onClick={() => setDay(dow, (all) => [...all, { startTime: all.at(-1)?.endTime ?? "14:00", endTime: "18:00" }])}>
                          <Plus className="size-4" aria-hidden />Añadir franja
                        </button>
                        {dow >= 1 && dow <= 5 && (
                          <button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink" onClick={() => copyToWeekdays(dow)}>
                            <Copy className="size-4" aria-hidden />Copiar a lunes–viernes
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
            <form noValidate className="flex flex-wrap items-end gap-4" onSubmit={(e) => { e.preventDefault(); addBlocked(); }}>
              <label className="grid min-w-40 flex-1 gap-2 text-sm">Fecha a bloquear
                <Input type="date" aria-invalid={pastDate || duplicateDate} aria-describedby={pastDate || duplicateDate ? "blocked-hint" : undefined} min={today} value={newBlock.date} onChange={(e) => setNewBlock((b) => ({ ...b, date: e.target.value }))} className="min-w-0" />
              </label>
              <label className="grid min-w-40 flex-1 gap-2 text-sm">Motivo (opcional)
                <Input value={newBlock.reason} maxLength={250} onChange={(e) => setNewBlock((b) => ({ ...b, reason: e.target.value }))} placeholder="Ej. Vacaciones" />
              </label>
              <Button type="submit" size="sm" className="min-h-12" disabled={!newBlock.date || pastDate || duplicateDate}>Bloquear</Button>
            </form>
            {(pastDate || duplicateDate) && <p id="blocked-hint" role="alert" className="mt-2 text-sm text-danger">
              {pastDate ? "Elige hoy o una fecha futura." : "Esa fecha ya está bloqueada."}
            </p>}

            {!week ? <Skeleton className="mt-5 h-24 rounded-xl" /> : blocked.length ? (
              <ul className="mt-5 divide-y divide-linen rounded-xl border border-linen">
                {blocked.map((b) => {
                  const past = b.date < today;
                  return (
                    <li key={b.date} className={cn("flex items-center justify-between gap-3 px-4 py-3 animate-fade", past && "bg-surface-subtle")}>
                      <div className="flex min-w-0 items-center gap-3">
                        <CalendarOff className="size-4 shrink-0 text-aqua-700" aria-hidden />
                        <div className="min-w-0">
                          <p className="text-sm font-medium first-letter:uppercase">{formatDateLong(b.date)}{past && <span className="font-normal text-muted"> (pasada)</span>}</p>
                          {b.reason && <p className="truncate text-xs text-muted">{b.reason}</p>}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" data-tip="Desbloquear fecha" aria-label={`Desbloquear ${formatDateLong(b.date)}`} onClick={() => setBlocked((all) => all.filter((x) => x.date !== b.date))}>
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
      </fieldset>

      {/* Barra de guardado */}
      <div className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-linen bg-paper pb-[env(safe-area-inset-bottom)] shadow-lift transition-transform duration-300 ease-[var(--ease-out-soft)] lg:left-[16.5rem]",
        dirty || saveError ? "translate-y-0" : "translate-y-full",
      )} inert={!(dirty || saveError)}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-8 sm:py-4 lg:px-10">
          <p className="text-sm" role="status">
            {saveError ? <span className="font-medium text-danger">{saveError}</span> : hasErrors ? <span className="font-medium text-danger">Corrige las franjas marcadas para guardar.</span> : "Tienes cambios sin guardar."}
          </p>
          <div className="flex gap-2 max-sm:[&_button]:px-3 max-sm:[&_button]:text-sm">
            <Button variant="ghost" onClick={() => { if (saved) reset(saved); setSaveError(null); }} disabled={saving}>Descartar</Button>
            <Button onClick={() => void save()} loading={saving} disabled={hasErrors}>Guardar cambios</Button>
          </div>
        </div>
      </div>
    </>
  );
}
