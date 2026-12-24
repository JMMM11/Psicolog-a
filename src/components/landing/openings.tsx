import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/types";
import { formatDateShort, formatTime, relativeDay } from "../lib/format";

export interface Opening { date: string; time: string }

export function Openings({ openings, service, today }: {
  openings: Opening[];
  service: Service;
  today: string;
}) {
  if (!openings.length) return null;

  return (
    <section aria-labelledby="openings-title" className="container-page pb-20 md:pb-28">
    <div data-landing-reveal className="grid gap-4 rounded-xl border border-linen bg-sand p-4 sm:p-6 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-8">
      <div>
        <h2 id="openings-title" className="font-display text-2xl leading-tight text-navy-900">Próximas citas</h2>
        <p className="mt-2 text-sm text-muted">{service.name} · {service.durationMinutes} min</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-3">
        {openings.map(({ date, time }) => (
          <li key={`${date}-${time}`}>
            <Link
              href={`/reservar?servicio=${encodeURIComponent(service.id)}&fecha=${date}&hora=${time}`}
              className="flex h-full min-h-14 items-center justify-between gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-navy-700 shadow-soft ring-1 ring-linen transition-[box-shadow,translate] duration-200 hover:shadow-lift hover:ring-navy-200 motion-safe:hover:-translate-y-0.5"
            >
              <span className="flex flex-wrap gap-x-2">
                <span className="capitalize">{relativeDay(date, today) ?? formatDateShort(date)}</span>
                <span className="whitespace-nowrap tabular-nums">{formatTime(time)}</span>
              </span>
              <ArrowUpRight aria-hidden className="size-4 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
    </section>
  );
}
