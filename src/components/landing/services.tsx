import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Service } from "@/types";
import { formatCurrency } from "../lib/format";
import { specialties } from "./content";

function priceSummary(services: Service[]) {
  const prices = services.map(({ price }) => price);
  if (!prices.length) return "Escríbeme para consultar las tarifas y los horarios.";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? `La sesión cuesta ${formatCurrency(min)}, tanto en el consultorio como por videollamada.`
    : `Las sesiones cuestan entre ${formatCurrency(min)} y ${formatCurrency(max)}, según el tipo de cita. La tarifa es la misma en el consultorio y por videollamada.`;
}

export function Services({ services, children, standalone = false }: { services: Service[]; children?: ReactNode; standalone?: boolean }) {
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="landing-section container-page">
      <div data-landing-reveal className="grid items-center gap-4 md:grid-cols-[1fr_0.85fr] md:gap-8">
        <h2 id="servicios-title" className="landing-title font-normal text-navy-900">
          {standalone ? "¿Cuánto cuesta una sesión de psicología en Panamá?" : <>Sesiones <em className="text-navy">y tarifas</em></>}
        </h2>
        <p className="landing-copy text-muted">
          {standalone ? priceSummary(services) : "La duración y el precio son los mismos en el consultorio y por videollamada."}
        </p>
      </div>

      {services.length > 0 ? (
        <ul role="list" className="mt-8 divide-y divide-linen border-y border-linen md:mt-12">
          {services.map((service, index) => (
            <li key={service.id} data-landing-reveal className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 py-6 transition-colors duration-300 hover:bg-sand/65 focus-within:bg-sand/65 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-8 md:py-8 xl:gap-16">
              <div className="col-span-full grid gap-2 md:col-auto lg:grid-cols-[2rem_1fr] lg:gap-4">
                <span aria-hidden className="hidden pt-1 font-display text-xl italic text-navy lg:block">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-2xl font-normal leading-tight tracking-tight text-navy-900 [text-wrap:initial] md:text-[1.75rem]">
                    {service.name}
                  </h3>
                  <p className="mt-2 max-w-[58ch] text-base text-muted">{service.description}</p>
                </div>
              </div>
              <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums md:flex-col md:items-end lg:flex-row lg:items-center lg:gap-x-8">
                <span className="text-sm text-muted">{service.durationMinutes} min</span>
                <span className="font-display text-2xl text-navy-900 md:text-[1.75rem]">{formatCurrency(service.price)}</span>
              </p>
              <Link href={`/reservar?servicio=${service.id}`} aria-label={`Reservar ${service.name}`} className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-navy-700 after:absolute after:inset-0">
                Reservar
                <span className="grid size-10 place-items-center rounded-full border border-navy-200 transition-[color,background-color,box-shadow] duration-300 group-hover:bg-navy group-hover:text-white group-hover:shadow-action">
                  <ArrowUpRight className="size-5 transition-transform duration-300 motion-safe:group-hover:rotate-45" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="landing-copy mt-8 text-muted">Consulta por los servicios disponibles en <Link href="/contacto" className="font-semibold text-navy-700 underline">contacto</Link>.</p>
      )}
      {children}
      <details id="motivos" open={standalone} className="group mt-6 border-b border-linen">
        <summary className="row-link cursor-pointer list-none pr-2 [&::-webkit-details-marker]:hidden">
          Motivos de consulta
          <Plus className="group-open:rotate-45" aria-hidden />
        </summary>
        <ul className="grid gap-x-8 gap-y-6 py-6 sm:grid-cols-2 lg:grid-cols-3">
          {specialties.map(({ title, text, slug }) => (
            <li key={title}>
              <h3 className="font-sans font-semibold text-navy-700">
                <Link className="link-underline inline-flex items-center gap-2" href={`/servicios/${slug}`}>{title}<ArrowUpRight className="size-4 shrink-0" aria-hidden /></Link>
              </h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
