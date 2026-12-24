import Link from "next/link";
import { ArrowUp, MessageCircle } from "lucide-react";
import { RadialRevealButton } from "../ui/radial-reveal-button";
import { Logo } from "../ui";
import { site, socialProfiles, whatsappLink } from "../site-config";
import styles from "./site-footer.module.css";

const columns = [
  {
    title: "Consulta",
    links: [
      { href: "/servicios", label: "Servicios y tarifas" },
      { href: "/servicios#motivos", label: "Motivos de consulta" },
      { href: "/reservar", label: "Agendar cita" },
      { href: "/servicios#proceso", label: "Cómo funciona" },
      { href: "/preguntas", label: "Preguntas" },
    ],
  },
  {
    title: "Información",
    links: [
      { href: "/sobre-mi", label: "Sobre mí" },
      { href: "/recursos", label: "Guías gratuitas" },
      { href: "/contacto", label: "Contacto y ubicación" },
      { href: "/privacidad", label: "Privacidad y confidencialidad" },
      { href: "/privacidad#cancelacion", label: "Términos de cancelación" },
    ],
  },
];

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      {/* Franja previa: la llamada a reservar sobre curvas de nivel. */}
      <section aria-labelledby="footer-cta" className={styles.lead}>
        <div className={styles.topo} aria-hidden />
        <div className={`container-page ${styles.cta}`}>
          <div>
            <h2 id="footer-cta" className={styles.ctaTitle}>¿Empezamos a hablar?</h2>
            <p className={styles.ctaText}>La primera sesión sirve para conocernos y ver si este espacio es para ti. Sin compromiso de seguir.</p>
          </div>
          <div className={styles.ctaActions}>
            <RadialRevealButton href="/reservar" label="Agendar cita" arrow="right" size="lg" className="min-h-14 gap-4 px-8" />
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-navy-700 link-underline">
              <MessageCircle className="size-5 text-navy" aria-hidden /> Escribir por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Superficie de papel: columnas, aviso legal y la firma grabada. */}
      <div className={styles.paper}>
        <div className="paper-grain absolute inset-0 -z-10" aria-hidden />
        <div className="container-page">
          <div className={styles.columns}>
            <div className={styles.brand}>
              <Logo />
              <p className={styles.blurb}>Psicoterapia para adultos, parejas y adolescentes, en Ciudad de Panamá y en línea.</p>
              {socialProfiles.length > 0 && (
                <nav aria-label="Redes sociales">
                  <ul className={`${styles.links} flex flex-wrap gap-x-4`}>
                    {socialProfiles.map(({ name, url }) => <li key={name}><a href={url}>{name}</a></li>)}
                  </ul>
                </nav>
              )}
            </div>
            {columns.map((column) => (
              <nav key={column.title} aria-labelledby={`footer-${column.title}`}>
                <h2 id={`footer-${column.title}`} className={styles.colTitle}>{column.title}</h2>
                <ul className={styles.links}>
                  {column.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
                </ul>
              </nav>
            ))}
            <div className={styles.contact}>
              <h2 className={styles.colTitle}>Contacto</h2>
              <address className={styles.links}>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap">WhatsApp {site.phoneDisplay}</a>
                <a href={`mailto:${site.email}`}>{site.email}</a>
                <p className={styles.street}>{site.address.street}<br />{site.address.city}</p>
              </address>
            </div>
          </div>

          <div className={styles.legal}>
            <p>Este consultorio no atiende emergencias. Si tu vida o la de otra persona corre peligro, llama al 911.</p>
            <p className={styles.copy}>© {year} {site.title}. {site.license}.</p>
            <a href="#contenido" className={styles.top}><ArrowUp className="size-4" aria-hidden /> Volver arriba</a>
          </div>
        </div>

        <Signature />
        {/* Hueco para que el nav inferior del teléfono no tape el pie. */}
        <div aria-hidden className="h-[calc(5.75rem+env(safe-area-inset-bottom))] lg:hidden" />
      </div>
    </footer>
  );
}

/* Medidas del grabado en unidades del viewBox (medidas con Fraunces a 200 de cuerpo). */
const MARK = 150;
const BASELINE = 182;
const TEXT_X = MARK + 44;
const VIEWBOX = "-6 12 1244 184";

/** Logo y nombre a gran tamaño, grabados en el papel: la luz llega desde arriba a la izquierda. */
function Signature() {
  const s = MARK / 40; // el logo original mide 40 × 40
  const top = BASELINE - MARK;
  return (
    <svg className={styles.signature} viewBox={VIEWBOX} aria-hidden focusable="false">
      <defs>
        <DebossFilter id="footer-deboss" k={1} />
        {/* en pantallas chicas el grabado se dibuja a un tercio del tamaño: sombras más hondas para que se siga leyendo */}
        <DebossFilter id="footer-deboss-sm" k={2.6} />
        {/* el logo: cuadrado redondeado con los dos círculos sin tallar */}
        <mask id="footer-mark-holes" maskUnits="userSpaceOnUse" x={-10} y={top - 10} width={MARK + 20} height={MARK + 20}>
          <rect x={0} y={top} width={MARK} height={MARK} rx={12 * s} fill="#fff" />
          <circle cx={23.6 * s} cy={top + 20 * s} r={7.4 * s} fill="#000" />
          <circle cx={16.4 * s} cy={top + 20 * s} r={7.4 * s} fill="none" stroke="#000" strokeWidth={2.2 * s} />
        </mask>
      </defs>
      <g filter="url(#footer-deboss)" className={styles.carve}>
        <rect x={0} y={top} width={MARK} height={MARK} rx={12 * s} mask="url(#footer-mark-holes)" />
        <text x={TEXT_X} y={BASELINE} fontSize="200" letterSpacing="-4" style={{ fontFamily: "var(--font-display)" }}>{site.name}</text>
      </g>
    </svg>
  );
}

/** Grabado hundido: cara casi del color del papel, pared superior en sombra, pared inferior y labio con luz. k escala las medidas. */
function DebossFilter({ id, k }: { id: string; k: number }) {
  return (
    <filter id={id} x="-4%" y="-20%" width="108%" height="145%" colorInterpolationFilters="sRGB">
      <feFlood floodColor="#e1e8f3" result="faceColor" />
      <feComposite in="faceColor" in2="SourceAlpha" operator="in" result="face" />
      <feComponentTransfer in="SourceAlpha" result="outside"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer>
      <feGaussianBlur in="outside" stdDeviation={3.2 * k} result="outsideSoft" />
      <feOffset in="outsideSoft" dx={3 * k} dy={4.5 * k} result="shadowShift" />
      <feFlood floodColor="#0e2257" floodOpacity=".42" />
      <feComposite in2="shadowShift" operator="in" />
      <feComposite in2="SourceAlpha" operator="in" result="innerShadow" />
      <feOffset in="outsideSoft" dx={-2 * k} dy={-3 * k} result="lightShift" />
      <feFlood floodColor="#ffffff" floodOpacity=".75" />
      <feComposite in2="lightShift" operator="in" />
      <feComposite in2="SourceAlpha" operator="in" result="innerLight" />
      <feOffset in="SourceAlpha" dx={1.2 * k} dy={2.2 * k} result="lipShift" />
      <feComposite in="lipShift" in2="SourceAlpha" operator="out" result="lip" />
      <feGaussianBlur in="lip" stdDeviation={0.6 * k} result="lipSoft" />
      <feFlood floodColor="#ffffff" floodOpacity=".95" />
      <feComposite in2="lipSoft" operator="in" result="lipLight" />
      <feTurbulence type="fractalNoise" baseFrequency={0.9 / k} numOctaves="2" seed="7" result="noise" />
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 .06  0 0 0 0 .13  0 0 0 0 .34  0 0 0 .1 0" />
      <feComposite in2="SourceAlpha" operator="in" result="grain" />
      <feMerge>
        <feMergeNode in="lipLight" />
        <feMergeNode in="face" />
        <feMergeNode in="grain" />
        <feMergeNode in="innerShadow" />
        <feMergeNode in="innerLight" />
      </feMerge>
    </filter>
  );
}
