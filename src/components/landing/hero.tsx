import Image from "next/image";
import { ArrowRight, MapPin, Video } from "lucide-react";
import { ButtonLink } from "../ui";
import { site } from "../site-config";
import { Seal } from "./illustrations";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <div className="paper-grain absolute inset-0 -z-10" aria-hidden />
      <div className={`container-page ${styles.layout}`}>
        <div className={styles.copy}>
          <p className="eyebrow">Psicoterapia en Panamá</p>
          <h1 id="hero-title" className={styles.title}>
            Un espacio para{" "}
            <em className="block text-navy">
              sentirte <span className="relative">mejor.
                <svg aria-hidden viewBox="0 0 190 18" fill="none" className={styles.underline}>
                  <path d="M3 13Q72-4 187 8Q86 4 3 16Z" fill="currentColor" />
                  <path d="M8 16Q80 1 173 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
            </em>
          </h1>
          <p className="landing-copy [max-inline-size:27rem] text-muted">
            Soy <strong className="font-semibold text-navy-900">{site.name}</strong>. Acompaño a adultos, parejas y adolescentes a entender lo que sienten y a cuidar su bienestar emocional.
          </p>
          <ButtonLink href="/reservar" size="lg" className="mt-8 h-14 gap-4 px-8">
            Agendar una cita <ArrowRight aria-hidden className="size-5 transition-transform duration-300 motion-safe:group-hover/btn:translate-x-1" />
          </ButtonLink>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-muted">
            <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-navy" aria-hidden />{site.address.city}</span>
            <span className="h-4 w-px bg-stone" aria-hidden />
            <span className="inline-flex items-center gap-2"><Video className="size-4 text-navy" aria-hidden />En línea</span>
          </div>
        </div>

        <div className={styles.scene} aria-hidden>
          <div className={styles.frame}>
            <Image
              src="/images/consultorio-editorial.webp"
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1200px) 494px, (min-width: 768px) 41vw, (min-width: 520px) 400px, 78vw"
              className="object-cover object-[center_64%]"
            />
          </div>
          <svg className={styles.orbit} viewBox="0 0 200 200" fill="none">
            <ellipse cx="100" cy="100" rx="96" ry="96" stroke="currentColor" strokeDasharray="2 6" />
            <circle className={styles.orbitDot} cx="100" cy="4" r="4" fill="var(--color-aqua)" />
          </svg>
          <div className={styles.detail}>
            <Image src="/images/detalle-consulta.webp" alt="" fill sizes="10rem" className="object-cover object-[center_60%]" />
          </div>
          <div className={styles.breath}>
            <span className={styles.breathRing} />
            <span>
              <span className="block font-display text-base leading-tight text-navy-900">Respira</span>
              <span className="block text-xs text-muted">4 s dentro, 4 s fuera</span>
            </span>
          </div>
          <svg className={styles.rays} viewBox="0 0 84 76" fill="currentColor">
            <path d="M4 40Q8 17 18 4Q23 0 22 7L7 41Q2 45 4 40M25 52Q50 18 62 17Q68 18 61 24L28 54Q23 57 25 52M41 69Q68 55 80 58Q84 61 76 63L43 73Q37 74 41 69"/>
          </svg>
          <span className={styles.branch} />
          <Seal className={styles.seal} />
        </div>
      </div>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden className={styles.tide}>
        <path d="M0 43C340 106 506 62 855 34S1260 6 1440 40V80H0Z" fill="currentColor" />
      </svg>
    </section>
  );
}
