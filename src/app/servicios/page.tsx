import type { Metadata } from "next";
import { listServices } from "@/lib/agenda";
import { ContactStrip } from "@/components/landing/contact-strip";
import { JsonLd } from "@/components/landing/json-ld";
import { PageHeader } from "@/components/landing/page-header";
import { Process } from "@/components/landing/process";
import { Services } from "@/components/landing/services";
import { SiteShell } from "@/components/landing/site-shell";
import { site } from "@/components/site-config";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Precios de las sesiones de psicología en Panamá",
  description: "Consulta cuánto cuesta la primera cita, cuánto duran las sesiones individuales y de pareja, y cómo reservar en Ciudad de Panamá o en línea.",
  alternates: { canonical: "/servicios" },
  openGraph: { url: "/servicios", images: ["/opengraph-image"], title: "Servicios y tarifas | Andrea Valdés, psicóloga" },
};

export default async function ServiciosPage() {
  const services = (await listServices().catch(() => [])).filter((s) => s.active);
  // Los precios viven aquí, donde se muestran; el @id los une al consultorio descrito en la portada.
  const offers = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    "@id": `${site.url}/#consultorio`,
    name: site.title,
    makesOffer: services.map((service) => ({
      "@type": "Offer",
      price: service.price,
      priceCurrency: "USD",
      itemOffered: { "@type": "Service", name: service.name, description: service.description },
    })),
  };
  return (
    <SiteShell>
      <JsonLd data={offers} />
      <PageHeader visual="servicios" crumb="Servicios" path="/servicios" title="Servicios y tarifas" intro="Terapia individual, de pareja y para adolescentes en Ciudad de Panamá y en línea." />
      <Services services={services} standalone />
      <Process />
      <ContactStrip />
    </SiteShell>
  );
}
