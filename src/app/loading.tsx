"use client";

import { usePathname } from "next/navigation";
import { BookingSkeleton } from "@/components/booking/booking-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

function Lines() {
  return (
    <div className="grid w-full max-w-prose gap-3">
      <Skeleton className="mb-2 h-7 w-2/3" />
      <Skeleton />
      <Skeleton className="w-5/6" />
    </div>
  );
}

function RouteContent({ path }: { path: string }) {
  switch (path) {
    case "/reservar":
      return <BookingSkeleton />;
    case "/contacto":
      return (
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2"><Lines /></div>
            {["name", "email", "subject", "message"].map((field) => (
              <div key={field} className={field === "subject" || field === "message" ? "sm:col-span-2" : ""}>
                <Skeleton className="mb-2 w-28" />
                <Skeleton className={field === "message" ? "h-40" : "h-12"} />
              </div>
            ))}
            <Skeleton className="h-12 w-44" />
          </div>
          <div className="space-y-10 rounded-xl border border-linen p-8">
            {[0, 1, 2, 3].map((index) => <Lines key={index} />)}
          </div>
        </div>
      );
    case "/recursos":
      return (
        <div className="grid gap-16 md:grid-cols-3 md:gap-8">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <Skeleton className="mx-auto mb-8 aspect-[3/4] h-auto w-36 rounded-l-sm md:w-44" />
              <Lines />
            </div>
          ))}
        </div>
      );
    case "/preguntas":
    case "/servicios":
      return (
        <div className="divide-y divide-linen">
          {Array.from({ length: path === "/preguntas" ? 6 : 3 }, (_, i) => (
            <div key={i} className="flex items-center justify-between gap-6 py-6">
              {path === "/preguntas" ? <Skeleton className="h-6 w-2/3" /> : <Lines />}
              <Skeleton className="size-10 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      );
    default:
      return (
        <div className="grid gap-12 md:grid-cols-[1fr_0.6fr]">
          <div className="space-y-10"><Lines /><Lines /><Lines /></div>
          <Skeleton className="h-56" />
        </div>
      );
  }
}

/** Solo se monta mientras Next espera el contenido de la ruta. */
export default function Loading() {
  const path = usePathname();
  const home = path === "/";
  const visual = home || ["/contacto", "/servicios", "/preguntas", "/sobre-mi"].includes(path);
  return (
    <main id="contenido" role="status" aria-label="Cargando página" className="min-h-dvh">
      <div className="border-b border-linen bg-sand pt-20 pb-16 lg:pt-32">
        <div className="container-page grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div className="grid max-w-xl gap-6">
            <Skeleton className="w-36" />
            <Skeleton className={home ? "h-28 w-5/6" : "h-14 w-4/5"} />
            <div className="grid gap-3"><Skeleton /><Skeleton className="w-2/3" /></div>
            {home && <Skeleton className="h-14 w-56" />}
          </div>
          {visual && <Skeleton className={home
            ? "mx-auto aspect-[4/5] h-auto w-[min(76vw,28rem)] rounded-t-full md:w-[36vw] md:max-w-md"
            : "mx-auto aspect-square h-auto w-56 rounded-t-full md:w-[28vw] md:max-w-xs"} />}
        </div>
      </div>
      <div className="container-page py-16">
        <RouteContent path={path} />
      </div>
    </main>
  );
}
