import type { Metadata } from "next";
import { ContactStrip } from "@/components/landing/contact-strip";
import { Faq } from "@/components/landing/faq";
import { JsonLd } from "@/components/landing/json-ld";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { faqs } from "@/components/landing/content";

export const metadata: Metadata = {
  title: "Preguntas frecuentes sobre la terapia",
  description: "Cuánto dura una sesión, cómo funciona la terapia en línea, confidencialidad, cancelaciones y formas de pago. Respuestas claras antes de reservar.",
  alternates: { canonical: "/preguntas" },
  openGraph: { url: "/preguntas", images: ["/opengraph-image"], title: "Preguntas frecuentes | Andrea Valdés, psicóloga" },
};

export default function PreguntasPage() {
  return (
    <SiteShell>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.plain } })),
      }} />
      <PageHeader visual="preguntas" crumb="Preguntas" path="/preguntas" title="Preguntas frecuentes" intro="Lo que más me preguntan antes de la primera sesión." />
      <Faq standalone />
      <ContactStrip />
    </SiteShell>
  );
}
