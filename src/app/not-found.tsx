import type { Metadata } from "next";
import { DoorOpen } from "lucide-react";
import { SiteShell } from "@/components/landing/site-shell";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <section aria-labelledby="not-found-title" className="container-page flex min-h-[76dvh] flex-col items-center justify-center gap-6 pb-16 pt-28 text-center sm:gap-8">
        <span className="grid size-16 place-items-center rounded-full bg-navy-50 text-navy-700">
          <DoorOpen className="size-8" aria-hidden />
        </span>
        <div>
          <h1 id="not-found-title" className="landing-title font-normal text-navy-900">No encontramos esta página</h1>
          <p className="landing-copy mt-4 text-muted">La dirección pudo cambiar. Vuelve al inicio para encontrar lo que buscas.</p>
        </div>
        <ButtonLink href="/" size="lg" className="h-12 px-6">Volver al inicio</ButtonLink>
      </section>
    </SiteShell>
  );
}
