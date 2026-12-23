import { ArrowRight, Armchair, CalendarDays, MessageCircle } from "lucide-react";
import { ButtonLink } from "../ui";
import { steps } from "./content";
import { Waves } from "./illustrations";

const icons = [CalendarDays, MessageCircle, Armchair] as const;

export function Process() {
  return (
    <section id="proceso" aria-labelledby="proceso-title" className="landing-section coast relative isolate overflow-clip">
      <Waves className="pointer-events-none absolute -bottom-20 -left-12 -z-10 h-48 w-[64%] text-aqua-200/20" />
      <div className="container-page grid gap-8 lg:grid-cols-[0.82fr_1fr] lg:gap-24">
        <div data-landing-reveal>
          <h2 id="proceso-title" className="landing-title font-normal text-paper">
            Tu primera <em className="text-aqua-200">consulta</em>
          </h2>
          <p className="landing-copy mt-6 text-navy-100">
            La primera sesión dura 60 minutos y sirve para conocernos. Si decides no continuar, te oriento hacia lo que mejor te encaje.
          </p>
        </div>
        <ol className="space-y-8 lg:row-span-2">
          {steps.map((step, index) => {
            const Icon = icons[index] ?? CalendarDays;
            return (
              <li key={step.title} data-landing-reveal className="relative flex gap-6 after:absolute after:left-6 after:top-12 after:-bottom-8 after:border-l after:border-dashed after:border-aqua-200/50 last:after:hidden">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-aqua-100 text-navy-900">
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="text-2xl leading-tight text-paper">{step.title}</h3>
                  <p className="mt-2 max-w-[52ch] text-navy-100">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <ButtonLink href="/reservar" size="lg" className="w-fit bg-aqua-100 text-navy-900 hover:bg-paper lg:self-start">
          Elegir un horario <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </div>
    </section>
  );
}
