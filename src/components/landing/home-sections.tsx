import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, MessagesSquare, Video } from "lucide-react";
import { ButtonLink } from "../ui";
import { Sunrise, Waves } from "./illustrations";

const benefits = [
  { Icon: Video, title: "Presencial o en línea", text: "En el consultorio de Ciudad de Panamá o por videollamada." },
  { Icon: CalendarDays, title: "Horarios a la vista", text: "Consulta la disponibilidad y elige el momento que te convenga." },
  { Icon: MessagesSquare, title: "Primera consulta", text: "Hablamos de lo que te trae y decidimos cómo seguir." },
];

export function Benefits() {
  return (
    <section aria-labelledby="benefits-title" className="bg-navy-50 pb-12 pt-6 md:pt-8">
      <div className="container-page">
        <h2 id="benefits-title" className="sr-only">Qué puedes esperar</h2>
        <ul role="list" className="grid divide-y divide-navy-200/70 md:grid-cols-3 md:divide-x md:divide-y-0">
          {benefits.map(({ Icon, title, text }) => (
            <li data-landing-reveal key={title} className="group flex gap-4 py-6 first:pt-0 last:pb-0 md:flex-col md:px-6 md:py-0 md:first:pl-0 md:last:pr-0 lg:flex-row xl:px-8">
              <span className="relative isolate grid size-12 shrink-0 place-items-center text-navy-700 before:absolute before:inset-0 before:-z-10 before:rotate-12 before:rounded-[60%_40%_56%_44%] before:bg-white/90 before:shadow-soft before:transition-transform before:duration-300 motion-safe:group-hover:before:-rotate-12">
                <Icon aria-hidden className="size-6" strokeWidth={1.6} />
              </span>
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
    <section aria-labelledby="practice-title" className="container-page landing-section grid items-center gap-8 md:grid-cols-[1fr_1.05fr] md:gap-16 lg:gap-24">
      <div data-landing-reveal className="relative isolate mb-4 mr-4">
        <div aria-hidden className="absolute -inset-4 -z-10 translate-4 rounded-[48%_52%_34%_66%/55%_54%_46%_45%] bg-aqua-50" />
        <div className="overflow-hidden rounded-[8px_38%_8px_8px] shadow-lift">
          <Image
            src="/images/detalle-consulta.webp"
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
        <h2 id="practice-title" className="landing-title font-normal text-navy-900">Conoce <em className="text-navy">la consulta</em></h2>
        <p className="landing-copy mt-6 text-muted">Cada proceso empieza con una conversación. Antes de reservar, puedes conocer mi forma de trabajar y cómo cuido la privacidad de lo que compartes.</p>
        <ul className="mt-6 max-w-md divide-y divide-linen border-y border-linen">
          <li><Link className="row-link" href="/sobre-mi">Enfoque de atención <ArrowUpRight aria-hidden /></Link></li>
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
        <ButtonLink href="/reservar" size="lg" className="h-14 w-fit gap-4 bg-paper px-8 text-navy-700 hover:bg-aqua-100">
          Agendar una cita <ArrowRight aria-hidden className="size-5 transition-transform duration-300 motion-safe:group-hover/btn:translate-x-1" />
        </ButtonLink>
      </div>
    </section>
  );
}
