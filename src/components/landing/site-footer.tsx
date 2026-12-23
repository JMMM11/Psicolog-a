import Link from "next/link";
import { Logo } from "../ui";
import { site, socialProfiles, whatsappLink } from "../site-config";

const columns = [
  {
    title: "Consulta",
    links: [
      { href: "/servicios", label: "Servicios y tarifas" },
      { href: "/reservar", label: "Agendar cita" },
      { href: "/servicios#proceso", label: "Cómo funciona" },
      { href: "/preguntas", label: "Preguntas" },
    ],
  },
  {
    title: "Información",
    links: [
      { href: "/sobre-mi", label: "Sobre mí" },
      { href: "/contacto", label: "Contacto y ubicación" },
      { href: "/privacidad", label: "Privacidad y confidencialidad" },
      { href: "/privacidad#cancelacion", label: "Términos de cancelación" },
    ],
  },
];

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="coast pb-[env(safe-area-inset-bottom)] text-navy-100 [&_a]:decoration-aqua/70 [&_a]:underline-offset-4 [&_a:hover]:underline">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2 sm:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <Logo tone="light" />
          <p className="mt-4 text-base text-navy-200">
            Psicoterapia para adultos, parejas y adolescentes, en Ciudad de Panamá y en línea.
          </p>
          {socialProfiles.length > 0 && (
            <nav aria-label="Redes sociales" className="mt-6">
              <ul className="flex flex-wrap gap-4">
                {socialProfiles.map(({ name, url }) => (
                  <li key={name}><a href={url} className="text-navy-200 underline-offset-4 hover:text-white hover:underline">{name}</a></li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-sans text-sm font-semibold text-white">{column.title}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-navy-200 transition-colors hover:text-white">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="text-sm">
          <h2 className="font-sans text-sm font-semibold text-white">Contacto</h2>
          <address className="mt-4 space-y-2 not-italic text-navy-200">
            <p><a className="transition-colors hover:text-white" href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp {site.phoneDisplay}</a></p>
            <p><a className="transition-colors hover:text-white" href={`mailto:${site.email}`}>{site.email}</a></p>
            <p>{site.address.street}<br />{site.address.city}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-navy-200 md:flex-row md:items-center md:justify-between md:gap-12">
          <p>Este consultorio no atiende emergencias. Si tu vida o la de otra persona corre peligro, llama al 911.</p>
          <p>© {year} {site.title}. {site.license}.</p>
        </div>
      </div>
    </footer>
  );
}
