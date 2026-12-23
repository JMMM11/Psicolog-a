import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/booking-flow";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Agendar cita de psicología presencial o en línea",
  description: "Reserva tu sesión de psicología en dos minutos: elige el tipo de terapia, modalidad presencial u online, día y hora. Confirmación en menos de 24 horas.",
  alternates: { canonical: "/reservar" },
  openGraph: { url: "/reservar", title: "Agendar cita de psicología | Andrea Valdés" },
};

export default function ReservarPage() {
  return (
    <SiteShell>
      <PageHeader crumb="Agendar cita" path="/reservar" title="Agenda tu cita" intro="Cuatro pasos, unos dos minutos. No pagas nada hasta el día de la sesión." />
      <div className="container-page py-12 sm:py-16">
        <Suspense fallback={<div className="space-y-4" role="status" aria-label="Cargando"><Skeleton className="h-8 w-2/3" /><Skeleton className="h-64 rounded-2xl" /></div>}>
          <BookingFlow />
        </Suspense>
      </div>
    </SiteShell>
  );
}
