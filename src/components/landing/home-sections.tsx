import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import detail from "../../../public/images/detalle-consulta.webp";
import { PracticeIcon } from "./practice-icon";
import { BookingLink } from "./booking-link";
import { Waves } from "./illustrations";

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

const guide = [
  { href: "/servicios", title: "Servicios y tarifas", text: "Terapia individual, de pareja y para adolescentes: duración y precio." },
  { href: "/sobre-mi", title: "Sobre mí", text: "Mi formación, mi enfoque y cómo es trabajar conmigo." },
  { href: "/recursos", title: "Recursos", text: "Guías gratuitas para preparar y aprovechar tus sesiones." },
  { href: "/preguntas", title: "Preguntas frecuentes", text: "Confidencialidad, pagos, cancelaciones y sesiones en línea." },
  { href: "/contacto", title: "Contacto", text: "Consultorio en Ciudad de Panamá, WhatsApp y correo." },
];

/** Índice de la web en la portada: una línea por página, sin repetir su contenido. */
export function PracticeInfo() {
  return (
    <section aria-labelledby="practice-title" className="container-page landing-section grid items-center gap-8 md:grid-cols-[1fr_1.05fr] md:gap-16 lg:gap-24">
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
        <h2 id="practice-title" className="landing-title font-normal text-navy-900">Conoce la <em className="text-navy">consulta</em></h2>
        <p className="landing-copy mt-6 text-muted">Aquí tienes lo esencial. Cada tema tiene su propia página, para que vayas directo a lo que buscas.</p>
        <ul className="mt-6 divide-y divide-linen border-y border-linen">
          {guide.map(({ href, title, text }) => (
            <li key={href}>
              <Link className="row-link py-3" href={href}>
                <span>
                  <span className="block text-lg text-navy-900">{title}</span>
                  <span className="mt-0.5 block text-sm font-normal text-muted">{text}</span>
                </span>
                <ArrowUpRight aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
