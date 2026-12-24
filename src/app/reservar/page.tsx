import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/booking-flow";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { BookingSkeleton } from "@/components/booking/booking-skeleton";

export const metadata: Metadata = {
  title: "Agendar cita presencial o en línea",
  description: "Reserva tu sesión de psicología en dos minutos: elige el tipo de terapia, modalidad presencial u online, día y hora. Confirmación en menos de 24 horas.",
  alternates: { canonical: "/reservar" },
  openGraph: { url: "/reservar", images: ["/opengraph-image"], title: "Agendar cita de psicología | Andrea Valdés" },
};

export default function ReservarPage() {
  return (
    <SiteShell>
      <PageHeader crumb="Agendar cita" path="/reservar" title="Agenda tu cita" intro="Cuatro pasos, unos dos minutos. No pagas nada hasta el día de la sesión." />
      <div className="container-page py-12 sm:py-16">
        <Suspense fallback={<BookingSkeleton />}>
          <BookingFlow />
        </Suspense>
      </div>
    </SiteShell>
  );
}
