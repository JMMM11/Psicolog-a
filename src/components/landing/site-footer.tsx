import Link from "next/link";
import { ArrowUp, MessageCircle } from "lucide-react";
import { RadialRevealButton } from "../ui/radial-reveal-button";
import { Logo } from "../ui";
import { site, socialProfiles, whatsappLink } from "../site-config";
import { Waves } from "./illustrations";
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
    <footer className={`coast ${styles.footer}`}>
      <Waves className={styles.waves} />
      <span className={styles.branch} aria-hidden />

      <div className="container-page">
        <section aria-labelledby="footer-cta" className={styles.cta}>
          <div>
            <h2 id="footer-cta" className={styles.ctaTitle}>¿Empezamos a hablar?</h2>
            <p className={styles.ctaText}>La primera sesión sirve para conocernos y ver si este espacio es para ti. Sin compromiso de seguir.</p>
          </div>
          <div className={styles.ctaActions}>
            <RadialRevealButton href="/reservar" label="Agendar cita" arrow="right" tone="aqua" size="lg" className="min-h-14 gap-4 px-8" />
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-paper link-underline">
              <MessageCircle className="size-5 text-aqua" aria-hidden /> Escribir por WhatsApp
            </a>
          </div>
        </section>

        <a href="#contenido" className="mb-4 inline-flex min-h-11 items-center gap-2 font-medium text-navy-100 hover:text-white">
          <ArrowUp className="size-4" aria-hidden /> Volver arriba
        </a>
        <div className={styles.columns}>
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-4 text-base text-navy-200">
              Psicoterapia para adultos, parejas y adolescentes, en Ciudad de Panamá y en línea.
            </p>
            {socialProfiles.length > 0 && (
              <nav aria-label="Redes sociales" className={styles.links}>
                <ul className="flex flex-wrap gap-4">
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
          <div>
            <h2 className={styles.colTitle}>Contacto</h2>
            <address className={styles.address}>
              <p><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp {site.phoneDisplay}</a></p>
              <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
              <p className="mt-2">{site.address.street}<br />{site.address.city}</p>
            </address>
          </div>
        </div>
      </div>

      <div className={styles.signature} aria-hidden>
        <span className="wordmark">
          {site.name}
          <span className="wordmark-fill">{site.name}</span>
          <span className="wordmark-edge" />
        </span>
      </div>

      <div className="container-page">
        <div className={styles.legal}>
          <p>Este consultorio no atiende emergencias. Si tu vida o la de otra persona corre peligro, llama al 911.</p>
          <p>© {year} {site.title}. {site.license}.</p>
        </div>
      </div>
      {/* Hueco para que el nav inferior del teléfono no tape el pie. */}
      <div aria-hidden className="h-[calc(5.75rem+env(safe-area-inset-bottom))] lg:hidden" />
    </footer>
  );
}
