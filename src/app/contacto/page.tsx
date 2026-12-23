import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/landing/page-header";
import { Waves } from "@/components/landing/illustrations";
import { SiteShell } from "@/components/landing/site-shell";
import { ButtonLink } from "@/components/ui";
import { mapEmbedUrl, site, whatsappLink } from "@/components/site-config";

export const metadata: Metadata = {
  title: "Contacto y ubicación del consultorio en Ciudad de Panamá",
  description: "Escríbeme por WhatsApp, correo o el formulario. Consultorio en Calle 50, Ciudad de Panamá, de lunes a viernes. Respuesta en menos de 24 horas hábiles.",
  alternates: { canonical: "/contacto" },
  openGraph: { url: "/contacto", title: "Contacto | Andrea Valdés, psicóloga" },
};

export default function ContactoPage() {
  return (
    <SiteShell>
      <PageHeader visual="contacto" crumb="Contacto" path="/contacto" title="Hablemos" intro={`¿Tienes dudas antes de reservar? Escríbeme. ${site.responseTime}`} />
      <div className="container-page grid items-start gap-12 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
        <section aria-labelledby="form-title">
          <h2 id="form-title" className="text-3xl font-normal tracking-tight text-navy-900">Enviar un mensaje</h2>
          <p className="mb-8 mt-2 text-muted">Para reservar directamente, usa la <Link href="/reservar" className="text-navy underline underline-offset-4">agenda en línea</Link>.</p>
          <ContactForm />
        </section>

        <aside data-landing-reveal className="coast relative isolate overflow-hidden rounded-xl px-6 pb-16 pt-8 text-white shadow-lift sm:px-8" aria-label="Datos de contacto">
          <Waves className="pointer-events-none absolute -bottom-8 left-0 -z-10 h-28 w-full text-aqua-200/25" />
          <ul className="divide-y divide-navy-200/25">
            <Info icon={MessageCircle} title="WhatsApp" body={site.phoneDisplay} href={whatsappLink()} external />
            <Info icon={Mail} title="Correo" body={site.email} href={`mailto:${site.email}`} />
            <Info icon={MapPin} title="Consultorio" body={`${site.address.street}, ${site.address.city}`} />
            <li className="flex gap-4 py-6">
              <Clock className="mt-0.5 size-5 shrink-0 text-aqua-200" aria-hidden />
              <div>
                <p className="font-semibold">Horario de atención</p>
                {site.hours.map((h) => <p key={h.days} className="mt-2 text-navy-100">{h.days} · {h.time}</p>)}
              </div>
            </li>
          </ul>
          <ButtonLink href={whatsappLink()} target="_blank" rel="noopener noreferrer" variant="secondary" className="mt-2 w-full bg-paper text-navy-700 hover:bg-aqua-100">Escribir por WhatsApp</ButtonLink>
        </aside>
      </div>

      <section id="mapa" aria-labelledby="mapa-title" className="container-page scroll-mt-24 pb-20 sm:pb-28">
        <h2 id="mapa-title" className="mb-6 text-3xl tracking-tight text-navy-900">Mapa del consultorio</h2>
        <div className="overflow-hidden rounded-xl border border-linen bg-sand shadow-lift">
          <iframe
            title={`Mapa: ${site.address.street}, ${site.address.city}`}
            src={mapEmbedUrl}
            className="h-[22rem] w-full grayscale-[0.35] sm:h-[28rem]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </SiteShell>
  );
}

function Info({ icon: Icon, title, body, href, external }: { icon: typeof Clock; title: string; body: string; href?: string; external?: boolean }) {
  const inner = (
    <>
      <Icon className="mt-0.5 size-5 shrink-0 text-aqua-200" aria-hidden />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="mt-1 break-words text-navy-100">{body}</p>
      </div>
    </>
  );
  return (
    <li>
      {href ? (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex gap-4 py-6 decoration-aqua underline-offset-4 hover:underline">{inner}</a>
      ) : <div className="flex gap-4 py-6">{inner}</div>}
    </li>
  );
}
