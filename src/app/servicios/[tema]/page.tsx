import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { specialties } from "@/components/landing/content";
import { guides } from "@/components/landing/guides";
import { CoastArt } from "@/components/landing/concerns";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { ButtonLink } from "@/components/ui";

type Props = { params: Promise<{ tema: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return specialties.map(({ slug }) => ({ tema: slug }));
}

async function getTopic({ params }: Props) {
  const { tema } = await params;
  return specialties.find(({ slug }) => slug === tema) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { problem: title, answer: description, slug } = await getTopic(props);
  const url = `/servicios/${slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: ["/opengraph-image"] } };
}

export default async function TopicPage(props: Props) {
  const topic = await getTopic(props);
  const guide = guides.find(({ slug }) => slug === topic.guide);
  return (
    <SiteShell>
      <PageHeader path={`/servicios/${topic.slug}`} crumb={topic.title} title={topic.title} intro={topic.text} parent={{ label: "Servicios", path: "/servicios" }} />
      <div className="container-page grid items-start gap-12 py-16 lg:grid-cols-[1.35fr_1fr] lg:gap-24 lg:py-20">
        <article className="landing-copy text-muted">
          <h2 className="mb-4 text-3xl tracking-tight text-navy-900">{topic.problem}</h2>
          <p>{topic.answer}</p>
          <p className="mt-6 border-l-2 border-aqua pl-4 text-navy-800">{topic.example}</p>
          <h2 className="mb-4 mt-10 text-3xl tracking-tight text-navy-900">Cómo lo trabajamos en consulta</h2>
          <p>{topic.focus}</p>
          <p className="mt-4">{topic.goal}</p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <ButtonLink href="/reservar" size="lg">Agendar una cita <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            <Link className="link-underline text-base font-medium text-navy-700" href="/servicios#servicios">Ver sesiones y tarifas</Link>
          </div>
          <p className="mt-8 text-sm text-muted">
            Lectura complementaria · <a href={topic.source.url} rel="noreferrer" className="text-navy-700 underline underline-offset-4">{topic.source.title}</a>
          </p>
        </article>
        <aside aria-labelledby="start" className="border-t border-linen pt-8 lg:border-t-0 lg:pt-0">
          <CoastArt className="mb-6 w-2/3 max-w-72" />
          <h2 id="start" className="eyebrow">Una pregunta para empezar</h2>
          <p className="mt-4 max-w-md font-display text-3xl italic leading-tight text-navy-900">{topic.reflection}</p>
          {guide && <Link className="row-link mt-6 border-y border-linen" href={`/recursos/${guide.slug}`}>Guía · {guide.title} <ArrowUpRight aria-hidden /></Link>}
          <Link className="row-link border-b border-linen" href="/contacto">Preguntar antes de reservar <ArrowUpRight aria-hidden /></Link>
        </aside>
      </div>
    </SiteShell>
  );
}
