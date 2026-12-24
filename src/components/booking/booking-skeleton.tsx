import { Skeleton } from "../ui";
import styles from "./calendar.module.css";
import { Stepper } from "./stepper";

export const bookingSteps = ["Servicio", "Fecha y hora", "Tus datos", "Confirmar"] as const;

export function ServiceSkeleton() {
  return (
    <div role="status" aria-label="Cargando servicios" className="grid gap-4">
      {[0, 1, 2].map((item) => (
        <div key={item} className="grid grid-cols-[auto_1fr] gap-4 rounded-xl border border-linen p-6 sm:grid-cols-[auto_1fr_auto]">
          <Skeleton className="size-5 rounded-full" />
          <div className="space-y-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton />
            <Skeleton className="w-2/3" />
          </div>
          <Skeleton className="col-start-2 h-6 w-16 sm:col-start-3" />
        </div>
      ))}
      <Skeleton className="mt-6 h-6 w-2/3" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
    </div>
  );
}

export function BookingSkeleton() {
  return (
    <>
      <Stepper steps={bookingSteps} current={0} />
      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="mt-4 mb-8 w-3/4" />
          <ServiceSkeleton />
        </div>
        <Skeleton className="hidden h-56 rounded-xl lg:block" />
      </div>
    </>
  );
}

export function CalendarSkeleton() {
  return (
    <div className={styles.calendar} role="status" aria-label="Cargando calendario">
      <div className="mb-4 flex h-11 items-center justify-between gap-2">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-9 w-20" />
      </div>
      <div className="mb-2 grid h-[1.21875rem] grid-cols-7 items-center gap-2">
        {Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="mx-auto h-4 w-5" />)}
      </div>
      <div className={styles.week}>
        {Array.from({ length: 42 }, (_, i) => (
          <div key={i} className={styles.placeholder}><Skeleton className="aspect-square h-auto w-4/5 max-w-9 rounded-full" /></div>
        ))}
      </div>
      <div className="mt-4 flex h-[2.3125rem] items-end justify-between">
        <Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-20" />
      </div>
      <Skeleton className="mt-4 h-5 w-36" />
    </div>
  );
}
