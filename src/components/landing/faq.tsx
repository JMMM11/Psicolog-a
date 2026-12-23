import { MessageCircle } from "lucide-react";
import { Accordion, ButtonLink, SectionHeading } from "../ui";
import { whatsappLink } from "../site-config";
import { faqs } from "./content";

export function Faq({ standalone = false }: { standalone?: boolean }) {
  return (
    <section id="preguntas" aria-labelledby="preguntas-title" className="landing-section">
      <div className="container-page grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <div data-landing-reveal className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="preguntas-title" title={standalone ? "¿Tienes otra duda?" : <>Preguntas <em className="text-navy">frecuentes</em></>} intro="Puedes escribirme por WhatsApp. Respondo en menos de 24 horas hábiles." />
          <ButtonLink href={whatsappLink("Hola, tengo una pregunta sobre la terapia.")} variant="secondary" className="mt-6 h-12 border-navy-200 px-6 text-navy-700 hover:bg-navy-50" target="_blank" rel="noopener noreferrer">
            <MessageCircle className="size-4" aria-hidden />
            Preguntar por WhatsApp
          </ButtonLink>
        </div>
        <Accordion items={faqs.map(({ question, answer }) => ({ question, answer }))} />
      </div>
    </section>
  );
}
