import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import detail from "../../../public/images/detalle-consulta.webp";
import { PracticeIcon } from "./practice-icon";
import { BookingLink } from "./booking-link";
import { site } from "../site-config";
import { Sunrise, Waves } from "./illustrations";

const benefits = [
  { icon: "room", title: "Presencial o en línea", text: "En el consultorio de Ciudad de Panamá o por videollamada." },
  { icon: "schedule", title: "Horarios a la vista", text: "Consulta la disponibilidad y elige el momento que te convenga." },
  { icon: "conversation", title: "Primera consulta", text: "Hablamos de lo que te trae y decidimos cómo seguir." },
] as const;

export function Benefits() {
  return (
    <section aria-labelledby="benefits-title" className="bg-navy-50 pb-12 pt-6 md:pt-8">
      <div className="container-page">
        <h2 id="benefits-title" className="sr-only">Qué puedes esperar</h2>
        <ul role="list" className="grid divide-y divide-navy-200/70 md:grid-cols-3 md:divide-x md:divide-y-0">
          {benefits.map(({ icon, title, text }) => (
            <li data-landing-reveal key={title} className="group flex gap-4 py-6 first:pt-0 last:pb-0 md:flex-col md:px-6 md:py-0 md:first:pl-0 md:last:pr-0 lg:flex-row xl:px-8">
              <PracticeIcon name={icon} />
              <div>
                <h3 className="text-[1.375rem] leading-tight tracking-tight text-navy-900">{title}</h3>
                <p className="mt-2 text-base leading-normal text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PracticeInfo() {
  return (
    <section aria-labelledby="practice-title" className="container-page landing-section grid items-center gap-8 border-b border-linen md:grid-cols-[1fr_1.05fr] md:gap-16 lg:gap-24">
      <div data-landing-reveal className="relative isolate mb-4 mr-4">
        <div aria-hidden className="absolute -inset-4 -z-10 translate-4 rounded-[48%_52%_34%_66%/55%_54%_46%_45%] bg-aqua-50" />
        <div className="overflow-hidden rounded-[8px_38%_8px_8px] shadow-lift">
          <Image
            src={detail} placeholder="blur"
            alt=""
            width={940}
            height={705}
            sizes="(min-width: 1200px) 496px, (min-width: 768px) 43vw, calc(100vw - 48px)"
            className="aspect-[1.5] w-full object-cover object-[center_62%] transition-transform duration-400 motion-safe:hover:scale-[1.035]"
          />
        </div>
        <Waves className="pointer-events-none absolute -bottom-8 -left-12 h-16 w-[85%] text-navy/30" />
      </div>
      <div data-landing-reveal>
        <p className="eyebrow">{site.name} · {site.role}</p>
        <h2 id="practice-title" className="landing-title mt-4 font-normal text-navy-900">Así trabajo <em className="text-navy">contigo</em></h2>
        <p className="landing-copy mt-6 text-muted">En la primera sesión podemos empezar por un momento de tu semana. Me cuentas qué pasó, cómo lo viviste y qué te gustaría que fuera distinto. A partir de ahí acordamos un objetivo y cómo sabremos si avanzamos.</p>
        <ul className="mt-6 max-w-md divide-y divide-linen border-y border-linen">
          <li><Link className="row-link" href="/sobre-mi">Mi formación y enfoque <ArrowUpRight aria-hidden /></Link></li>
          <li><Link className="row-link" href="/recursos">Guías gratuitas para tus sesiones <ArrowUpRight aria-hidden /></Link></li>
          <li><Link className="row-link" href="/privacidad">Privacidad y confidencialidad <ArrowUpRight aria-hidden /></Link></li>
        </ul>
      </div>
    </section>
  );
}

export function BookingCta() {
  return (
    <section aria-labelledby="booking-cta-title" className="coast relative isolate overflow-clip py-16 md:py-20">
      <Waves className="pointer-events-none absolute -bottom-20 -right-12 -z-10 h-44 w-[76%] text-aqua-200/20" />
      <div data-landing-reveal className="container-page grid gap-8 md:grid-cols-[1fr_auto] md:items-center lg:grid-cols-[auto_1fr_auto]">
        <Sunrise className="hidden w-24 text-aqua-200 lg:block" />
        <div>
          <h2 id="booking-cta-title" className="landing-title font-normal text-white">Agenda tu <em>primera sesión</em></h2>
          <p className="landing-copy mt-4 text-navy-100">Elige el tipo de sesión, la modalidad y un horario que te convenga.</p>
        </div>
        <BookingLink light />
      </div>
    </section>
  );
}
