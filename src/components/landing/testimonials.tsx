import { SectionHeading } from "../ui";
import { testimonials } from "./content";

export function Testimonials() {
  if (!testimonials.length) return null;
  return (
    <section aria-labelledby="testimonios-title" className="relative overflow-hidden bg-navy py-24 text-white sm:py-32">
      <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -right-24 -top-24 size-[28rem] text-navy-600">
        <path d="M60 380c0-180 90-300 300-320 0 200-110 320-300 320Z" fill="currentColor" />
      </svg>
      <div className="container-page relative">
        <SectionHeading
          id="testimonios-title"
          tone="light"
          title="Lo que cuentan quienes ya pasaron por aquí"
          intro="Compartido con autorización. Se omiten los nombres para proteger la confidencialidad."
        />
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <li key={item.who}>
              <figure className="flex h-full flex-col rounded-2xl bg-navy-700/60 p-7 ring-1 ring-white/10">
                <svg aria-hidden viewBox="0 0 32 24" className="h-6 w-8 text-aqua"><path fill="currentColor" d="M0 24V14C0 6 4 1 12 0l1 4c-4 1-6 4-6 8h6v12H0Zm19 0V14c0-8 4-13 12-14l1 4c-4 1-6 4-6 8h6v12H19Z" /></svg>
                <blockquote className="mt-5 flex-1">
                  <p className="text-[1.05rem] leading-relaxed text-navy-50">{item.quote}</p>
                </blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-4 text-sm">
                  <span className="font-medium text-white">{item.who}</span>
                  <span className="block text-navy-200">{item.context}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
