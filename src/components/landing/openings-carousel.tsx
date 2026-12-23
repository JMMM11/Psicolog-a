"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateShort, formatTime, relativeDay } from "../lib/format";

export interface Opening { date: string; time: string }

interface Props {
  openings: Opening[];
  serviceId: string | null;
  serviceName: string | null;
  today: string;
}

/** Próximos horarios libres reales, uno a la vez, con flechas para recorrerlos. */
export function OpeningsCarousel({ openings, serviceId, serviceName, today }: Props) {
  const [index, setIndex] = useState(0);
  const current = openings[index];
  const step = (delta: number) => setIndex((i) => (i + delta + openings.length) % openings.length);

  return (
    <div className="flex h-full items-center gap-4">
      <div className="relative aspect-square h-full max-h-28 shrink-0 overflow-hidden rounded-[1.1rem] bg-sand">
        <Image src="/images/detalle-consulta.webp" alt="" fill sizes="112px" className="object-cover object-[60%_50%]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted">{serviceName ?? "Próximo horario libre"}</p>
        {current && serviceId ? (
          <>
            <p aria-live="polite" className="mt-1 font-display text-[1.35rem] leading-tight text-ink">
              {relativeDay(current.date, today) ?? formatDateShort(current.date)},{" "}
              <span className="whitespace-nowrap tabular-nums text-navy">{formatTime(current.time)}</span>
            </p>
            <Link
              href={`/reservar?servicio=${serviceId}&fecha=${current.date}&hora=${current.time}`}
              className="group mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-full bg-navy pl-4 pr-3 text-xs font-semibold text-white transition-[background-color,scale] duration-200 hover:bg-navy-700 active:scale-[0.96]"
            >
              Reservar este horario <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:rotate-45" aria-hidden />
            </Link>
          </>
        ) : (
          <p className="mt-1 text-sm text-ink">
            No hay horarios libres esta semana. <Link href="/contacto" className="font-semibold text-navy underline underline-offset-4">Escríbeme</Link> y buscamos uno.
          </p>
        )}
      </div>
      {openings.length > 1 && (
        <div className="flex shrink-0 flex-col gap-1.5">
          <button type="button" onClick={() => step(-1)} aria-label="Horario anterior" className="grid size-10 place-items-center rounded-full bg-sand text-ink transition-[background-color,scale] duration-200 hover:bg-navy-50 active:scale-[0.94]">
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Horario siguiente" className="grid size-10 place-items-center rounded-full bg-navy text-white transition-[background-color,scale] duration-200 hover:bg-navy-700 active:scale-[0.94]">
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
