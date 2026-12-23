import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { ButtonLink } from "../ui";
import { site, whatsappLink } from "../site-config";

export function ContactStrip() {
  const items = [
    { icon: MessageCircle, title: "WhatsApp", body: site.phoneDisplay, href: whatsappLink(), external: true },
    { icon: Mail, title: "Correo", body: site.email, href: `mailto:${site.email}` },
    { icon: MapPin, title: "Consultorio", body: `${site.address.street}, ${site.address.city}`, href: "/contacto#mapa" },
    { icon: Clock, title: "Horario", body: site.hours.map((h) => `${h.days}: ${h.time}`).join(". ") },
  ];
  return (
    <section id="contacto" aria-labelledby="contacto-title" className="landing-section bg-linear-to-br from-sand via-navy-50 to-aqua-50">
      <div className="container-page">
        <div data-landing-reveal>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <h2 id="contacto-title" className="landing-title font-normal text-navy-900">¿Hablamos?</h2>
              <p className="landing-copy mt-4 text-muted">Puedes reservar directamente o escribirme si prefieres resolver dudas antes. {site.responseTime}</p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <ButtonLink href="/reservar" size="lg">Agendar una cita</ButtonLink>
              <ButtonLink href="/contacto" size="lg" variant="secondary" className="border-navy-200 text-navy-700">Enviar un mensaje</ButtonLink>
            </div>
          </div>
          <ul className="mt-8 grid gap-6 border-t border-stone pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ icon: Icon, title, body, href, external }) => {
              const content = (
                <>
                  <p className="flex items-center gap-2 font-semibold text-navy-900"><Icon className="size-5 text-navy" strokeWidth={1.75} aria-hidden /> {title}</p>
                  <p className="mt-2 text-muted">{body}</p>
                </>
              );
              return (
                <li key={title}>
                  {href ? (
                    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="block h-full decoration-navy-200 underline-offset-4 hover:underline">{content}</a>
                  ) : (
                    <div className="h-full">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
