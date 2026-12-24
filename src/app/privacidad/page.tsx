import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/landing/page-header";
import { SiteShell } from "@/components/landing/site-shell";
import { site } from "@/components/site-config";

export const metadata: Metadata = {
  title: "Privacidad, confidencialidad y cancelaciones",
  description: "Cómo protejo tus datos y lo que compartes en terapia, cuáles son tus derechos y las condiciones para cancelar o reprogramar una cita sin costo.",
  alternates: { canonical: "/privacidad" },
  openGraph: { url: "/privacidad", images: ["/opengraph-image"], title: "Privacidad y cancelaciones | Andrea Valdés, psicóloga" },
};

// PLACEHOLDER legal: revisar con un abogado antes de publicar (Ley 81 de 2019 de Panamá y su reglamento).
const UPDATED = "23 de diciembre de 2026";

const sections: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "responsable",
    title: "Quién es responsable de tus datos",
    body: <p>{site.title} ({site.license}), con consultorio en {site.address.street}, {site.address.city}. Puedes escribirme sobre cualquier tema de privacidad a <a href={`mailto:${site.email}`}>{site.email}</a>.</p>,
  },
  {
    id: "datos",
    title: "Qué datos recojo y para qué",
    body: (
      <>
        <p>Al reservar o escribirme recojo tu nombre, teléfono, correo y, si decides contarlo, un resumen breve del motivo de consulta. Los uso únicamente para:</p>
        <ul>
          <li>gestionar, confirmar y recordarte tus citas;</li>
          <li>responder tus mensajes;</li>
          <li>llevar el registro clínico que exige la práctica profesional, si inicias un proceso terapéutico.</li>
        </ul>
        <p>No uso tus datos para publicidad ni los vendo a nadie.</p>
      </>
    ),
  },
  {
    id: "base-legal",
    title: "Base legal y consentimiento",
    body: <p>Trato tus datos con tu consentimiento, que das al marcar la casilla del formulario de reserva, y en cumplimiento de la Ley 81 de 2019 sobre protección de datos personales de la República de Panamá. Puedes retirar tu consentimiento cuando quieras, aunque eso puede impedir gestionar nuevas citas.</p>,
  },
  {
    id: "confidencialidad",
    title: "Confidencialidad y secreto profesional",
    body: (
      <>
        <p>Todo lo que compartes en sesión está protegido por el secreto profesional y el código de ética de la psicología. No comparto información sobre ti, ni siquiera el hecho de que asistes a terapia, sin tu autorización por escrito.</p>
        <p>Las únicas excepciones son las que establece la ley: un riesgo grave e inminente para tu vida o la de otras personas, la sospecha de abuso a una persona menor de edad o una orden judicial. Si ocurriera, te lo explicaría antes siempre que sea posible.</p>
      </>
    ),
  },
  {
    id: "conservacion",
    title: "Cuánto tiempo conservo tus datos",
    body: <p>Los datos de contacto de solicitudes que no se convierten en cita se eliminan a los 12 meses. Los registros clínicos se conservan durante el plazo que exige la normativa sanitaria y luego se destruyen de forma segura.</p>,
  },
  {
    id: "terceros",
    title: "Con quién se comparten",
    body: <p>Solo con proveedores técnicos imprescindibles (alojamiento del sitio, correo y videollamada), que actúan bajo acuerdos de confidencialidad y no pueden usar tus datos para otros fines. Las sesiones en línea no se graban.</p>,
  },
  {
    id: "derechos",
    title: "Tus derechos",
    body: <p>Puedes pedir acceso, rectificación, cancelación u oposición al uso de tus datos, y su portabilidad. Escríbeme a <a href={`mailto:${site.email}`}>{site.email}</a> y respondo en un máximo de 10 días hábiles. Si no quedas conforme, puedes acudir a la Autoridad Nacional de Transparencia y Acceso a la Información (ANTAI).</p>,
  },
  {
    id: "cookies",
    title: "Cookies y analítica",
    body: <p>Este sitio no usa cookies de publicidad ni de seguimiento. Solo puede usar almacenamiento técnico imprescindible para que la reserva funcione. Si en el futuro se añade analítica, se anunciará aquí y se pedirá tu consentimiento cuando corresponda.</p>,
  },
  {
    id: "menores",
    title: "Adolescentes",
    body: <p>Para atender a menores de 18 años se requiere el consentimiento de madre, padre o tutor legal. La confidencialidad de lo que el adolescente comparte en sesión se respeta, con las excepciones de seguridad que se explican al inicio del proceso.</p>,
  },
];

const cancellation: { title: string; text: string }[] = [
  { title: "Cancelar o reprogramar sin costo", text: "Avísame con al menos 24 horas de anticipación por WhatsApp o correo y buscamos otra fecha sin ningún cargo." },
  { title: "Con menos de 24 horas", text: "La sesión se cobra completa, porque ese espacio ya no puede ofrecerse a otra persona. Las emergencias justificadas se valoran caso a caso." },
  { title: "Llegadas tarde", text: "Si llegas tarde, la sesión termina a la hora prevista para no afectar a la siguiente persona. En línea, espero 15 minutos antes de considerarla una ausencia." },
  { title: "Ausencias sin aviso", text: "Se cobran completas. Después de dos ausencias sin aviso, puedo pedir el pago por adelantado para reservar nuevas citas." },
  { title: "Si la cancelo yo", text: "Te aviso lo antes posible y te ofrezco una fecha alternativa con prioridad. Nunca se te cobra una sesión que cancelo yo." },
  { title: "Pagos", text: "Las sesiones presenciales se pagan al finalizar. Las sesiones en línea se pagan antes de la videollamada por transferencia o Yappy. Recibes recibo de cada pago." },
];

export default function PrivacidadPage() {
  return (
    <SiteShell>
      <PageHeader crumb="Privacidad y cancelaciones" path="/privacidad" title="Privacidad, confidencialidad y cancelaciones" intro={`Última actualización: ${UPDATED}.`} />
      <div className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-[15rem_1fr] lg:gap-20">
        <nav aria-label="En esta página" className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-semibold">En esta página</p>
          <ol className="mt-4 space-y-2 border-l border-linen text-sm">
            {[...sections, { id: "cancelacion", title: "Términos de cancelación" }].map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-1 pl-4 text-muted transition-colors duration-200 hover:border-navy hover:text-navy-700">{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-[68ch] [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-1.5 [&_p+p]:mt-4 [&_p]:leading-[1.75] [&_p]:text-ink/85 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ul]:text-ink/85 [&_ul+p]:mt-4">
          <h2 className="text-[clamp(1.7rem,1.3rem+1.4vw,2.3rem)] font-light">Política de privacidad y confidencialidad</h2>
          {sections.map((s) => (
            <section key={s.id} id={s.id} data-landing-reveal className="mt-10 scroll-mt-28">
              <h3 className="mb-4 text-2xl font-normal tracking-tight text-navy-900">{s.title}</h3>
              {s.body}
            </section>
          ))}

          <section id="cancelacion" className="mt-20 scroll-mt-28 border-t border-linen pt-14">
            <h2 className="text-[clamp(1.7rem,1.3rem+1.4vw,2.3rem)] font-light">Términos de cancelación</h2>
            <p className="mt-4">Estas condiciones protegen tu proceso y el de las demás personas que esperan un espacio.</p>
            <dl className="mt-8 divide-y divide-linen border-y border-linen">
              {cancellation.map((c) => (
                <div key={c.title} data-landing-reveal className="grid gap-2 py-6 sm:grid-cols-[1fr_2fr] sm:gap-6">
                  <dt className="font-medium text-navy-900">{c.title}</dt>
                  <dd className="text-muted">{c.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-10">¿Necesitas cambiar una cita? <Link href="/contacto">Escríbeme</Link> o usa WhatsApp al {site.phoneDisplay}.</p>
          </section>
        </article>
      </div>
    </SiteShell>
  );
}
