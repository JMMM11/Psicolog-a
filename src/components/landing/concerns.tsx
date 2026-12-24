import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { specialties } from "./content";

export function CoastArt({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 440 225" className={className} fill="none">
      <path d="M13 163C36 65 108 13 214 8s185 53 204 155Z" fill="#eef3fd" />
      <circle cx="260" cy="101" r="51" fill="#a9def4" />
      <circle cx="260" cy="101" r="61" stroke="#6cc4ea" />
      <path d="M8 158Q69 140 109 126T223 135T330 126T428 158Z" fill="#b9cdf6"/>
      <path d="M1 158Q62 96 122 131T251 143Q348 87 398 132L437 158Z" fill="#2b5fd9" opacity=".74" />
      <path d="M7 159H432L350 185Q260 216 179 206Z" fill="#d3effa" />
      <g stroke="#234fb8" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2 158H438M22 166H147M186 167H217M318 166H416M102 175H193M269 177H361M142 184H177M211 188H307M253 195H284M197 202H241" />
        <path data-draw pathLength={1} d="M107 74q11-2 19 6 4-12 16-14M157 45q6-1 12 4 4-7 10-7M72 50q7-1 10 3 3-6 9-6"/>
      </g>
      <path d="M195 160H319L247 164L296 168L222 173L266 177L214 179L265 173L210 169L255 165Z" fill="white" />
    </svg>
  );
}

export function Concerns() {
  return (
    <section aria-labelledby="areas-title" className="container-page landing-section grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
      <div data-landing-reveal className="lg:sticky lg:top-28 lg:pt-8">
        <p className="eyebrow">Motivos de consulta</p>
        <h2 id="areas-title" className="landing-title mt-4 text-navy-900">¿Qué te <em className="text-navy">preocupa?</em></h2>
        <p className="landing-copy mt-6 text-muted">Elige la pregunta que más se parezca a lo que te pasa. Encontrarás un ejemplo y una forma de abordarlo en consulta.</p>
        <CoastArt className="mt-8 hidden w-4/5 lg:block" />
      </div>
      <ul className="divide-y divide-linen border-y border-linen">
        {specialties.map(({ title, problem, slug }) => (
          <li key={slug} data-landing-reveal>
            <Link href={`/servicios/${slug}`} className="group flex items-center justify-between gap-4 py-6">
              <div>
                <p className="mb-2 text-sm font-medium text-muted">{title}</p>
                <h3 className="text-[1.375rem] leading-tight tracking-tight text-navy-900 transition-colors duration-200 group-hover:text-navy sm:text-2xl">{problem}</h3>
              </div>
              <ArrowUpRight aria-hidden className="size-5 shrink-0 text-navy transition-transform duration-200 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
