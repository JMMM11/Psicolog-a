import { Check } from "lucide-react";
import { cn } from "../ui";

export function Stepper({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <nav aria-label="Progreso de la reserva">
      <p className="text-sm text-muted sm:hidden">
        Paso {Math.min(current + 1, steps.length)} de {steps.length}: <span className="font-medium text-ink">{steps[current]}</span>
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-linen sm:hidden" aria-hidden>
        <div className="h-full rounded-full bg-navy transition-[width] duration-300 ease-[var(--ease-out-soft)]" style={{ width: `${((current + 1) / steps.length) * 100}%` }} />
      </div>
      <ol className="hidden items-center gap-3 sm:flex">
        {steps.map((label, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={label} className="flex flex-1 items-center gap-3 last:flex-none" aria-current={active ? "step" : undefined}>
              <span className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-sm font-medium transition-colors duration-300",
                done && "bg-navy text-white",
                active && "bg-navy text-white shadow-action ring-4 ring-navy-50",
                !done && !active && "bg-sand text-muted",
              )}>
                {done ? <Check className="size-4" aria-hidden /> : index + 1}
                <span className="sr-only">{done ? " (completado)" : ""}</span>
              </span>
              <span className={cn("whitespace-nowrap text-sm", active ? "font-medium text-ink" : "text-muted")}>{label}</span>
              {index < steps.length - 1 && (
                <span aria-hidden className="h-px flex-1 bg-linen">
                  <span className={cn("block h-full bg-navy transition-[width] duration-300", done ? "w-full" : "w-0")} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
