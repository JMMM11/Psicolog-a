import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { guides, type Guide } from "@/components/landing/guides";
import { Sunrise, Waves } from "@/components/landing/illustrations";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { cn } from "@/components/ui";

export const metadata: Metadata = {
  title: "Guías gratuitas para la consulta",
  description: "Prepara tu primera sesión, registra un momento del día o revisa la conexión para tu videollamada. Guías gratuitas para leer e imprimir sin registro.",
  alternates: { canonical: "/recursos" },
  openGraph: { title: "Guías para la consulta", url: "/recursos", images: ["/opengraph-image"] },
};

const covers = {
  "primera-sesion": "bg-navy-700 text-white -rotate-6",
  "registro-emociones": "bg-aqua-100 text-navy-900 rotate-3",
  "sesion-en-linea": "bg-navy-100 text-navy-900 -rotate-3",
} satisfies Record<Guide["slug"], string>;

function Cover({ guide }: { guide: Guide }) {
  return (
    <div aria-hidden className={cn(
      "paper-grain relative isolate mx-auto flex aspect-[3/4] w-36 flex-col justify-between overflow-hidden rounded-r-md border-l-4 border-navy-900/10 p-4 shadow-[2px_2px_0_white,3px_4px_0_#c6d3e6,6px_20px_28px_-10px_rgb(14_34_87/30%)] transition-transform duration-300 motion-safe:group-hover:rotate-0 motion-safe:group-hover:-translate-y-1 md:w-44",
      covers[guide.slug],
    )}>
      <span className="absolute inset-y-0 left-1 border-l border-white/30" />
      <span className="font-display text-xl leading-tight md:text-2xl">{guide.title}</span>
      {guide.slug === "registro-emociones" ? (
        <span className="absolute -bottom-4 right-0 aspect-[3/5] w-2/5 bg-[url('/images/rama.svg')] bg-contain" />
      ) : (
        <Sunrise className="mb-3 w-1/2" />
      )}
      <Waves className="absolute -bottom-3 left-0 -z-10 h-16 w-full opacity-40" />
    </div>
  );
}

export default function GuidesPage() {
  return (
    <SiteShell>
      <PageHeader path="/recursos" crumb="Recursos" title="Guías para la consulta" intro="Puedes leerlas aquí, imprimirlas o guardarlas como PDF. Son gratuitas y no necesitas dejar tu correo." />
      <section className="container-page py-16 md:py-20" aria-label="Guías disponibles">
        <ul className="grid gap-16 md:grid-cols-3 md:gap-8">
          {guides.map((guide) => (
            <li key={guide.slug} data-landing-reveal>
              <Link className="group block" href={`/recursos/${guide.slug}`}>
                <Cover guide={guide} />
                <div className="mt-12 border-t border-stone pt-6">
                  <p className="text-sm font-medium text-navy-700">{guide.kind}</p>
                  <h2 className="mt-2 text-[1.75rem] leading-tight tracking-tight text-navy-900">{guide.title}</h2>
                  <p className="mt-4 text-muted">{guide.intro}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold text-navy-700">Abrir guía <ArrowUpRight aria-hidden className="size-5 transition-transform duration-200 motion-safe:group-hover:rotate-45" /></span>
                </div>
              </Link>
              <details className="mt-4 border-t border-linen">
                <summary className="cursor-pointer py-4 font-medium text-navy-700">Vista previa</summary>
                <p className="text-muted">{guide.sections[0].text}</p>
                <p className="mt-4 border-l-2 border-aqua pl-4 font-display text-xl italic text-navy-900">{guide.sections[0].prompt}</p>
              </details>
            </li>
          ))}
        </ul>
        <p className="mt-16 max-w-[65ch] text-muted">Estas guías son opcionales. Puedes traer tus notas a la sesión o usarlas solo para ti. Si tienes una duda sobre tu cita, <Link href="/contacto" className="text-navy-700 underline underline-offset-4">escríbeme</Link>.</p>
      </section>
    </SiteShell>
  );
}
