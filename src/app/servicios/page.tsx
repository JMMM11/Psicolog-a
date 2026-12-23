import type { Metadata } from "next";
import { listServices } from "@/lib/mock-db";
import { ContactStrip } from "@/components/landing/contact-strip";
import { PageHeader } from "@/components/landing/page-header";
import { Process } from "@/components/landing/process";
import { Services } from "@/components/landing/services";
import { SiteShell } from "@/components/landing/site-shell";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Servicios y tarifas de psicoterapia en Panamá",
  description: "Terapia individual, de pareja y primera consulta, presencial en Ciudad de Panamá o en línea. Precios y duración de cada sesión, sin letra pequeña.",
  alternates: { canonical: "/servicios" },
  openGraph: { url: "/servicios", title: "Servicios y tarifas | Andrea Valdés, psicóloga" },
};

export default function ServiciosPage() {
  const services = listServices().filter((s) => s.active);
  return (
    <SiteShell>
      <PageHeader visual="servicios" crumb="Servicios" path="/servicios" title="Servicios y tarifas" intro="Terapia individual, de pareja y para adolescentes en Ciudad de Panamá y en línea." />
      <Services services={services} standalone />
      <Process />
      <ContactStrip />
    </SiteShell>
  );
}
