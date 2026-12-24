import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "@/components/landing/guides";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { Logo } from "@/components/ui";
import { PrintButton } from "./print-button";
import styles from "./guide.module.css";

type Props = { params: Promise<{ guia: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ guia: slug }));
}

async function getGuide({ params }: Props) {
  const { guia } = await params;
  return guides.find(({ slug }) => slug === guia) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, intro: description, slug } = await getGuide(props);
  const url = `/recursos/${slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: ["/opengraph-image"] } };
}

export default async function GuidePage(props: Props) {
  const guide = await getGuide(props);
  const checklist = guide.slug === "sesion-en-linea";
  return (
    <SiteShell>
      <div className={styles.guide}>
        <div className="print:hidden">
          <PageHeader path={`/recursos/${guide.slug}`} crumb={guide.title} title={guide.title} intro={guide.intro} parent={{ label: "Recursos", path: "/recursos" }} />
        </div>
        <div className="container-page grid items-start gap-12 py-16 lg:grid-cols-[1fr_20rem] lg:gap-24 print:block print:p-0">
          <article className="max-w-[66ch] lg:col-start-1 lg:row-start-1 print:max-w-none">
            <div className="hidden print:block">
              <Logo />
              <p className="mt-4 font-display text-3xl text-navy-900">{guide.title}</p>
              <p>{guide.intro}</p>
            </div>
            <ol className="space-y-12 print:mt-6 print:space-y-6">
              {guide.sections.map(({ title, text, prompt }, i) => (
                <li key={title} data-landing-reveal>
                  <h2 className="flex items-baseline gap-4 text-[1.75rem] leading-tight tracking-tight text-navy-900 print:text-xl">
                    <span className="font-display text-xl italic text-navy" aria-hidden>0{i+1}</span>{title}
                  </h2>
                  <p className="mt-4 text-lg text-muted print:mt-1 print:text-[10.5pt] print:leading-snug">{text}</p>
                  <p className="mt-6 flex items-center gap-4 border-l-2 border-aqua pl-4 font-display text-xl italic text-navy-700 print:mt-2 print:border-0 print:pl-0 print:text-base">
                    {checklist && <span aria-hidden className="size-5 shrink-0 rounded-sm border border-navy-700" />}
                    {prompt}
                  </p>
                  {!checklist && <div className={styles.lines} aria-hidden />}
                </li>
              ))}
            </ol>
            <p className="mt-12 border-t border-linen pt-6 text-muted print:mt-6 print:border-0 print:pt-0">{guide.note}</p>
            <p className="mt-4 text-sm text-muted print:hidden">
              Lectura complementaria · <a href={guide.source.url} rel="noreferrer" className="text-navy-700 underline underline-offset-4">{guide.source.title}</a>
            </p>
          </article>
          <div className="flex max-w-sm flex-col items-start gap-4 lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 print:hidden">
            <PrintButton />
            <p className="max-w-[46ch] text-sm text-muted">Para una copia digital, elige «Guardar como PDF» en el menú de impresión. {checklist ? "En papel podrás marcar cada casilla." : "La hoja incluye espacio para tus notas."}</p>
            <Link className="row-link" href="/recursos">Ver todas las guías</Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
