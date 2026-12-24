"use client";

import type { Appointment, AppointmentStatus } from "@/types";
import { appointmentStatuses } from "@/types";
import { Alert, Button, cn } from "../ui";
import { statusMeta } from "../lib/format";
import { useAdminData } from "./admin-data";

const selectTone: Record<AppointmentStatus, string> = {
  pending: "bg-warning-surface text-warning ring-warning-border",
  confirmed: "bg-navy-50 text-navy-700 ring-navy-100",
  completed: "bg-success-surface text-success ring-success-border",
  cancelled: "bg-sand text-muted ring-linen",
};

/** Selector de estado con apariencia de etiqueta. */
export function StatusSelect({ appointment, className }: { appointment: Appointment; className?: string }) {
  const { updateStatus } = useAdminData();
  return (
    <div className={cn("relative inline-flex", className)}>
      <select
        value={appointment.status}
        onChange={(event) => void updateStatus(appointment.id, event.target.value as AppointmentStatus)}
        onClick={(event) => event.stopPropagation()}
        aria-label={`Estado de la cita de ${appointment.patient.name}`}
        className={cn(
          "min-h-11 cursor-pointer appearance-none rounded-lg py-0 pl-3 pr-8 text-xs font-medium ring-1 ring-inset transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-navy",
          selectTone[appointment.status],
        )}
      >
        {appointmentStatuses.map((s) => <option key={s} value={s}>{statusMeta[s].label}</option>)}
      </select>
      <svg className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 opacity-70" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function LoadError() {
  const { error, reload } = useAdminData();
  if (!error) return null;
  return (
    <Alert tone="error" title="No se pudieron cargar los datos" className="mb-6" action={<Button size="sm" variant="secondary" onClick={() => void reload()}>Reintentar</Button>}>
      {error}
    </Alert>
  );
}
