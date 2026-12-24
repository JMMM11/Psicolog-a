import Image from "next/image";
import detail from "../../../public/images/detalle-consulta.webp";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { credentials } from "./content";
import { site } from "../site-config";

export function About() {
  return (
    <section id="sobre-mi" aria-labelledby="sobre-mi-title" className="landing-section">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-20">
        <div data-landing-reveal>
          <h2 id="sobre-mi-title" className="landing-title font-normal text-navy-900">
            Hola, soy <em className="text-navy">{site.name.split(" ")[0]}.</em>
          </h2>
          <div className="landing-copy mt-6 space-y-6 text-muted">
            <p>
              Me formé como psicóloga clínica porque creo que casi todo lo que nos pesa se vuelve más llevadero cuando encontramos las palabras para nombrarlo y a alguien que escuche sin juzgar.
            </p>
            <p>
              En consulta buscamos entender qué está pasando, por qué se repite y qué puedes hacer distinto. Uso técnicas con respaldo científico y las adapto a tu historia, a tu ritmo y a lo que es importante para ti.
            </p>
          </div>
          <blockquote className="mt-8 max-w-lg border-l-2 border-aqua pl-6">
            <p className="font-display text-2xl italic leading-snug text-navy-700">
              Mi trabajo no es decirte qué hacer, sino ayudarte a ver con más claridad lo que ya sabes de ti.
            </p>
          </blockquote>
        </div>

        <div data-landing-reveal>
          <div className="relative mx-auto w-[92%]">
            <Image
              src={detail} placeholder="blur"
              alt=""
              width={940}
              height={705}
              sizes="(min-width: 1200px) 496px, (min-width: 1024px) 42vw, 92vw"
              className="aspect-[1.85] w-full rounded-[40%_8px_8px_8px] object-cover object-[center_60%]"
            />
            <span aria-hidden className="absolute -right-[8%] -top-8 aspect-[3/5] w-1/5 rotate-12 bg-[url('/images/rama.svg')] bg-contain" />
          </div>
          <dl className="relative -mt-6 divide-y divide-linen rounded-xl bg-paper px-4 shadow-lift ring-1 ring-linen sm:px-8">
            {credentials.map((item) => (
              <div key={item.term} className="grid gap-2 py-4 sm:grid-cols-[6rem_1fr] sm:gap-6">
                <dt className="font-medium text-navy-700">{item.term}</dt>
                <dd className="text-muted">{item.detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 px-2 text-sm text-muted">{site.license}</p>
        </div>
      </div>
      <div className="container-page mt-16">
        <div data-landing-reveal className="grid gap-8 border-t border-linen pt-12 lg:grid-cols-[0.75fr_1fr] lg:gap-16">
          <h2 className="landing-title text-navy-900">Mi forma de <em className="text-navy">trabajar</em></h2>
          <div className="landing-copy space-y-4 text-muted">
            <p>Mi enfoque es cognitivo-conductual. Si, por ejemplo, te cuesta decir que no en el trabajo, podemos revisar la última vez que aceptaste una tarea cuando ya tenías demasiado que hacer.</p>
            <p>¿Qué temías que pasara si decías que no? ¿Qué notaste en el cuerpo? También podemos practicar cómo responder y revisar en la siguiente sesión qué te resultó útil.</p>
            <p>Cuando tiene sentido para ti, incorporo ejercicios de atención plena y de terapia de aceptación y compromiso para explorar qué te importa y qué decisiones quieres tomar.</p>
            <Link className="row-link border-y border-linen" href="/recursos/primera-sesion">Guía para tu primera sesión <ArrowUpRight aria-hidden /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
