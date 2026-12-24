"use client";

// Month Calendar de transitions.dev, con fechas en la zona horaria del consultorio.
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, formatDateLong, formatDateShort, formatMonth, startOfWeek, toDateString } from "../lib/format";
import styles from "./calendar.module.css";

const weekdays = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const monthStart = (date: string) => date.slice(0, 7) + "-01";

function addMonths(date: string, months: number) {
  const [year = 0, month = 1] = date.split("-").map(Number);
  return toDateString(year, month - 1 + months, 1);
}

/** La etiqueta anterior queda fuera del árbol accesible mientras se cruzan los textos. */
function SoftText({ text, end }: { text: string; end?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [labels, setLabels] = useState({ current: text, previous: "" });
  if (labels.current !== text) setLabels({ current: text, previous: labels.current });

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !labels.previous || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const before = box.firstElementChild?.getBoundingClientRect().width;
    const after = box.lastElementChild?.getBoundingClientRect().width;
    if (!before || !after) return;
    const resize = box.animate([{ width: before + "px" }, { width: after + "px" }], {
      duration: 240, easing: "cubic-bezier(0.22,1,0.36,1)",
    });
    return () => resize.cancel();
  }, [labels]);

  return (
    <span ref={ref} className={styles.swap} data-end={end} aria-live="polite" aria-atomic="true">
      {labels.previous && <span key={"old-" + text} aria-hidden data-label={labels.previous} />}
      <span key={text} data-enter={!!labels.previous}>{text}</span>
    </span>
  );
}

interface CalendarProps {
  value: string | null;
  onChange: (date: string) => void;
  min: string;
  max: string;
  today: string;
  isDisabled: (date: string) => boolean;
}

export function Calendar({ value, onChange, min, max, today, isDisabled }: CalendarProps) {
  const [{ month, previous }, setPage] = useState({ month: monthStart(value ?? min), previous: "" });
  const [focused, setFocused] = useState(value ?? min);
  const grid = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);

  useLayoutEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused, month]);

  function move(next: string, focusDay: boolean) {
    const target = next < min ? min : next > max ? max : next;
    const targetMonth = monthStart(target);
    shouldFocus.current = focusDay && target !== focused;
    setFocused(target);
    if (targetMonth !== month) {
      setPage({ month: targetMonth, previous: matchMedia("(prefers-reduced-motion: reduce)").matches ? "" : month });
    }
  }

  function turnMonth(direction: number, focusDay = false) {
    const first = addMonths(month, direction);
    const last = addDays(addMonths(first, 1), -1);
    if (first > max || last < min) return;
    const sameDay = first.slice(0, 8) + focused.slice(8);
    move(sameDay > last ? last : sameDay, focusDay);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const days = delta[event.key];
    if (days !== undefined) move(addDays(date, days), true);
    else if (event.key === "Home") move(startOfWeek(date), true);
    else if (event.key === "End") move(addDays(startOfWeek(date), 6), true);
    else if (event.key === "PageUp" || event.key === "PageDown") turnMonth(event.key === "PageUp" ? -1 : 1, true);
    else return;
    event.preventDefault();
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button = (event.target as Element).closest("button:enabled:not([aria-disabled=true])");
    if (!button) return;
    button.animate([{ transform: "scale(1)" }, { transform: "scale(.95)" }], {
      duration: 150, easing: "cubic-bezier(0.22,1,0.36,1)",
    });
  }

  function renderMonth(page: string, exiting: boolean) {
    const start = startOfWeek(page);
    return (
      <div key={page} className={styles.days} role="rowgroup" aria-hidden={exiting || undefined}
        data-motion={exiting ? "out" : previous ? "in" : undefined}
        onAnimationEnd={exiting ? () => setPage((state) => state.previous === page ? { ...state, previous: "" } : state) : undefined}>
        {Array.from({ length: 6 }, (_, row) => (
          <div role="row" key={row} className={styles.week}>
            {Array.from({ length: 7 }, (_, col) => {
              const date = addDays(start, row * 7 + col);
              if (monthStart(date) !== page) return <span key={date} role="gridcell" />;
              const disabled = date < min || date > max || isDisabled(date);
              const selected = date === value;
              const day = Number(date.slice(8));
              const state = {
                className: styles.day,
                "aria-disabled": disabled || undefined,
                "aria-pressed": selected,
                "aria-current": date === today ? "date" as const : undefined,
              };
              return (
                <div key={date} role="gridcell" aria-selected={selected}>
                  {exiting ? <span {...state}>{day}</span> : (
                    <button type="button" {...state} data-date={date} tabIndex={focused === date ? 0 : -1}
                      aria-label={`${formatDateLong(date)} de ${date.slice(0, 4)}${disabled ? ", no disponible" : ""}`}
                      onFocus={() => setFocused(date)}
                      onClick={() => { if (!disabled && !selected) onChange(date); }}
                      onKeyDown={(event) => onKeyDown(event, date)}>
                      {day}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  const title = formatMonth(month).replace(" de ", " ");
  return (
    <div className={styles.calendar} onPointerDown={press}>
      <div className={styles.head}>
        <h3><SoftText text={title} /></h3>
        <div className={styles.nav}>
          <button type="button" aria-label="Mes anterior" disabled={month <= monthStart(min)} onClick={() => turnMonth(-1)}>
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button type="button" aria-label="Mes siguiente" disabled={addMonths(month, 1) > max} onClick={() => turnMonth(1)}>
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <div ref={grid} role="grid" aria-label={`Días de ${title}`}>
        <div role="row" className={styles.week}>
          {weekdays.map((name) => <span role="columnheader" key={name} aria-label={name}>{name.slice(0, 2)}</span>)}
        </div>
        <div role="presentation" className={styles.pages} data-back={month < previous}>
          {previous && renderMonth(previous, true)}
          {renderMonth(month, false)}
        </div>
      </div>
      <div className={styles.foot}>
        <span>Fecha elegida</span>
        <strong><SoftText text={value ? formatDateShort(value) : "Sin elegir"} end /></strong>
      </div>
    </div>
  );
}
