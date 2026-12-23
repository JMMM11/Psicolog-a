"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../ui";
import { addDays, formatDateLong, formatMonth, toDateString, weekday } from "../lib/format";

const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const WEEKDAY_NAMES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

function addMonths(date: string, months: number): string {
  const [y = 0, m = 1] = date.split("-").map(Number);
  return toDateString(y, m - 1 + months, 1);
}

/**
 * Calendario mensual accesible (patrón grid de WAI-ARIA):
 * flechas mueven el foco, Inicio/Fin la semana, RePág/AvPág el mes, Enter selecciona.
 */
export function Calendar({ value, onChange, min, max, isDisabled }: {
  value: string | null;
  onChange: (date: string) => void;
  min: string;
  max: string;
  isDisabled: (date: string) => boolean;
}) {
  const [month, setMonth] = useState(() => (value ?? min).slice(0, 7) + "-01");
  const [focused, setFocused] = useState(value ?? min);
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);

  const days = useMemo(() => {
    const lead = (weekday(month) + 6) % 7;
    const start = addDays(month, -lead);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);

  // Recorta la última fila si queda vacía
  const visible = days.slice(35).every((d) => d.slice(0, 7) !== month.slice(0, 7)) ? days.slice(0, 35) : days;

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused, month]);

  const canPrev = month > min.slice(0, 7) + "-01";
  const canNext = addMonths(month, 1) <= max;

  function moveFocus(next: string) {
    if (next < min || next > max) return;
    shouldFocus.current = true;
    setFocused(next);
    if (next.slice(0, 7) !== month.slice(0, 7)) setMonth(next.slice(0, 7) + "-01");
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const dow = (weekday(date) + 6) % 7;
    const map: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -dow),
      End: () => addDays(date, 6 - dow),
      PageUp: () => addDays(date, -28),
      PageDown: () => addDays(date, 28),
    };
    const action = map[event.key];
    if (action) {
      event.preventDefault();
      moveFocus(action());
    }
  }

  return (
    <div className="select-none">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-normal" aria-live="polite">{formatMonth(month)}</h3>
        <div className="flex gap-1">
          <button type="button" onClick={() => setMonth(addMonths(month, -1))} disabled={!canPrev} aria-label="Mes anterior"
            className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:opacity-30">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => setMonth(addMonths(month, 1))} disabled={!canNext} aria-label="Mes siguiente"
            className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:opacity-30">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div ref={gridRef} role="grid" aria-label={`Días de ${formatMonth(month)}`} className="mt-5">
        <div role="row" className="grid grid-cols-7 pb-2">
          {WEEKDAYS.map((d, i) => (
            <span key={d} role="columnheader" aria-label={WEEKDAY_NAMES[i]} className="text-center text-xs font-medium text-muted">{d}</span>
          ))}
        </div>
        {Array.from({ length: visible.length / 7 }, (_, row) => (
          <div role="row" key={row} className="grid grid-cols-7 gap-1">
            {visible.slice(row * 7, row * 7 + 7).map((date) => {
              const outside = date.slice(0, 7) !== month.slice(0, 7);
              const disabled = outside || date < min || date > max || isDisabled(date);
              const selected = date === value;
              const tabbable = date === (focused.slice(0, 7) === month.slice(0, 7) ? focused : visible.find((d) => d.slice(0, 7) === month.slice(0, 7)));
              return (
                <div role="gridcell" key={date} aria-selected={selected || undefined} className="aspect-square p-0.5">
                  {outside ? <span aria-hidden className="block size-full" /> : (
                    <button
                      type="button"
                      data-date={date}
                      tabIndex={tabbable ? 0 : -1}
                      aria-disabled={disabled || undefined}
                      aria-label={`${formatDateLong(date)}${disabled ? ", no disponible" : ""}`}
                      onClick={() => { setFocused(date); if (!disabled) onChange(date); }}
                      onKeyDown={(event) => {
                        if ((event.key === "Enter" || event.key === " ") && disabled) event.preventDefault();
                        onKeyDown(event, date);
                      }}
                      className={cn(
                        "relative grid size-full cursor-pointer place-items-center rounded-lg text-[0.95rem] tabular-nums transition-[background-color,color,translate,box-shadow] duration-200",
                        disabled && "cursor-not-allowed text-muted line-through",
                        !disabled && !selected && "bg-white font-medium text-ink ring-1 ring-linen motion-safe:hover:-translate-y-px hover:bg-navy-50 hover:ring-navy-200",
                        selected && "bg-navy font-semibold text-white shadow-soft",
                      )}
                    >
                      {Number(date.slice(8))}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
