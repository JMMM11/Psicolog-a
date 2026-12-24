import Image from "next/image";
import office from "../../../public/images/consultorio-editorial.webp";
import detail from "../../../public/images/detalle-consulta.webp";
import Link from "next/link";
import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { JsonLd } from "./json-ld";
import { site } from "../site-config";
import { QuestionsArt, Seal } from "./illustrations";
import { PortraitArt } from "./portrait-art";
import styles from "./page-header.module.css";

/** Cada página interna tiene su propia imagen, recorte y luz; las páginas de trámite van sin imagen. */
const visuals = {
  servicios: { src: detail, pos: "center 55%", shape: styles.arch, tone: styles.toneDawn, ink: true },
  // TODO: cambiar PortraitArt por la foto real de la psicóloga (mismo marco de arco).
  "sobre-mi": { art: PortraitArt, shape: styles.portrait, tone: styles.toneSand, ink: true },
  preguntas: { art: QuestionsArt, shape: styles.questions, tone: styles.toneMist, ink: false },
  contacto: { src: office, pos: "92% 30%", shape: styles.window, tone: styles.toneCoast, ink: false },
} as const;

type Visual = keyof typeof visuals;

/** Cabecera de páginas internas con migas de pan visibles + BreadcrumbList. */
export function PageHeader({ title, intro, crumb, path, visual, parent }: {
  title: string;
  intro?: ReactNode;
  crumb: string;
  path: string;
  visual?: Visual;
  parent?: { label: string; path: string };
}) {
  const v = visual ? visuals[visual] : undefined;

  return (
    <div className={`${styles.header} ${v ? v.tone : styles.tonePlain}`} data-visual={visual}>
      <div className="paper-grain absolute inset-0 -z-10" aria-hidden />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${site.url}/` },
          ...(parent ? [{ "@type": "ListItem", position: 2, name: parent.label, item: `${site.url}${parent.path}` }] : []),
          { "@type": "ListItem", position: parent ? 3 : 2, name: crumb, item: `${site.url}${path}` },
        ],
      }} />

      <div className={`container-page ${styles.grid}`}>
        <div className={`${styles.copy} motion-safe:animate-rise`}>
          <nav aria-label="Migas de pan" className="text-sm text-muted">
            <ol className="flex flex-wrap gap-2">
              <li><Link href="/" className="link-underline transition-colors hover:text-ink">Inicio</Link></li>
              {parent && <>
                <li aria-hidden>/</li>
                <li><Link href={parent.path} className="link-underline transition-colors hover:text-ink">{parent.label}</Link></li>
              </>}
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">{crumb}</li>
            </ol>
          </nav>
          <h1 className={styles.title}>{title}</h1>
          {intro && <p className={styles.intro}>{intro}</p>}
        </div>

        {v && (
          <div className={`${styles.visual} ${v.shape}`} aria-hidden>
            <div className={styles.media}>
              {"art" in v ? <v.art className="h-full w-full" /> : (
                <Image
                  src={v.src}
                  alt=""
                  placeholder="blur"
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 34vw, 70vw"
                  style={{ objectPosition: v.pos }}
                />
              )}
            </div>
            {v.ink && <>
              {/* los mismos trazos del hero: rayos de tinta, rama y sello */}
              <svg className={styles.rays} viewBox="0 0 84 76" fill="currentColor">
                <path d="M4 40Q8 17 18 4Q23 0 22 7L7 41Q2 45 4 40M25 52Q50 18 62 17Q68 18 61 24L28 54Q23 57 25 52M41 69Q68 55 80 58Q84 61 76 63L43 73Q37 74 41 69" />
              </svg>
              <span className={styles.branch} />
              {visual === "sobre-mi" && <Seal className={styles.seal} />}
            </>}
            {visual === "contacto" && (
              <span className={styles.pin}><MapPin className="size-4" aria-hidden />{site.address.city}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
