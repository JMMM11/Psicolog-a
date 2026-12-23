import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { JsonLd } from "./json-ld";
import { site } from "../site-config";
import styles from "./page-header.module.css";

/** Cada página interna tiene su propia imagen, recorte y luz; las páginas de trámite van sin imagen. */
const visuals = {
  servicios: { src: "/images/detalle-consulta.webp", w: 940, h: 705, pos: "center 55%", shape: styles.arch, tone: styles.toneDawn },
  "sobre-mi": { src: "/images/retrato-placeholder.svg", w: 480, h: 600, pos: "center", shape: styles.portrait, tone: styles.toneSand },
  preguntas: { src: "/images/monstera-1875.webp", w: 1000, h: 694, pos: "center", shape: styles.engraving, tone: styles.toneMist },
  contacto: { src: "/images/consultorio-editorial.webp", w: 1120, h: 1400, pos: "92% 30%", shape: styles.window, tone: styles.toneCoast },
} as const;

type Visual = keyof typeof visuals;

/** Cabecera de páginas internas con migas de pan visibles + BreadcrumbList. */
export function PageHeader({ title, intro, crumb, path, visual }: {
  title: string;
  intro?: ReactNode;
  crumb: string;
  path: string;
  visual?: Visual;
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
          { "@type": "ListItem", position: 2, name: crumb, item: `${site.url}${path}` },
        ],
      }} />

      <div className={`container-page ${styles.grid}`}>
        <div className={`${styles.copy} motion-safe:animate-rise`}>
          <nav aria-label="Migas de pan" className="text-sm text-muted">
            <ol className="flex gap-2">
              <li><Link href="/" className="link-underline transition-colors hover:text-ink">Inicio</Link></li>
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
              <Image
                src={v.src}
                alt=""
                width={v.w}
                height={v.h}
                priority
                sizes="(min-width: 1024px) 34vw, 70vw"
                style={{ objectPosition: v.pos }}
              />
            </div>
            {visual === "contacto" && (
              <span className={styles.pin}><MapPin className="size-4" aria-hidden />{site.address.city}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
