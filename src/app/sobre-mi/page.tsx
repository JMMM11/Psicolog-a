import type { Metadata } from "next";
import { About } from "@/components/landing/about";
import { ContactStrip } from "@/components/landing/contact-strip";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";

export const metadata: Metadata = {
  title: "Sobre mí: formación y enfoque terapéutico",
  description: "Psicóloga clínica en Ciudad de Panamá. Terapia cognitivo-conductual integrativa, ACT y mindfulness, con más de 8 años de experiencia en consulta.",
  alternates: { canonical: "/sobre-mi" },
  openGraph: { url: "/sobre-mi", images: ["/opengraph-image"], title: "Sobre mí | Andrea Valdés, psicóloga" },
};

export default function SobreMiPage() {
  return (
    <SiteShell>
      <PageHeader visual="sobre-mi" crumb="Sobre mí" path="/sobre-mi" title="Sobre mí" intro="Mi formación, cómo trabajo y qué puedes esperar de la terapia conmigo." />
      <About />
      <ContactStrip />
    </SiteShell>
  );
}
