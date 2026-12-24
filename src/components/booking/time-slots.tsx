"use client";

import { Sun, Sunset } from "lucide-react";
import { Alert, Button, EmptyState, Skeleton, cn } from "../ui";
import { navigateChoices } from "../ui/choice-navigation";
import { formatTime } from "../lib/format";

export function TimeSlots({ slots, value, onChange, loading, error, onRetry, emptyAction }: {
  slots: string[];
  value: string | null;
  onChange: (time: string) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  emptyAction?: React.ReactNode;
}) {
  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-label="Cargando horarios">
        {["am", "pm"].map((part) => (
          <div key={part}>
            <Skeleton className="h-5 w-24" />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-11 rounded-lg" />)}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return <Alert tone="error" title="No pudimos cargar los horarios" action={<Button size="sm" variant="secondary" onClick={onRetry}>Reintentar</Button>}>{error}</Alert>;
  }
  if (!slots.length) {
    return <EmptyState art="calendar" title="No quedan horarios este día" description="Prueba con otro día del calendario o escríbeme y buscamos un hueco." action={emptyAction} className="py-6" />;
  }

  const groups = [
    { label: "Mañana", icon: Sun, items: slots.filter((s) => s < "12:00") },
    { label: "Tarde", icon: Sunset, items: slots.filter((s) => s >= "12:00") },
  ].filter((g) => g.items.length);

  return (
    <div className="space-y-6" role="radiogroup" onKeyDown={navigateChoices} aria-label="Horarios disponibles">
      {groups.map(({ label, icon: Icon, items }) => (
        <div key={label}>
          <p className="flex items-center gap-2 text-sm font-medium text-muted"><Icon className="size-4" aria-hidden />{label}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {items.map((time, index) => {
              const selected = value === time;
              return (
                <button
                  key={time}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={(value && slots.includes(value) ? selected : time === slots[0]) ? 0 : -1}
                  onClick={() => onChange(time)}
                  style={{ animationDelay: `${Math.min(index, 4) * 25}ms` }}
                  className={cn(
                    "h-11 cursor-pointer rounded-lg text-sm font-medium tabular-nums transition-[box-shadow,translate] duration-200 motion-safe:animate-fade",
                    selected ? "bg-navy text-white shadow-action" : "bg-white text-ink ring-1 ring-stone motion-safe:hover:-translate-y-px hover:bg-navy-50 hover:ring-navy-200",
                  )}
                >
                  {formatTime(time)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
