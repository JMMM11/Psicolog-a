import Image from "next/image";
import { MapPin, Video } from "lucide-react";
import { BookingLink } from "./booking-link";
import office from "../../../public/images/consultorio-editorial.webp";
import { site } from "../site-config";
import { Seal } from "./illustrations";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <div className="paper-grain absolute inset-0 -z-10" aria-hidden />
      <div className={`container-page ${styles.layout}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            Un espacio para{" "}
            <em className="block text-navy">
              sentirte mejor.
            </em>
          </h1>
          <p className="landing-copy [max-inline-size:27rem] text-muted">
            Soy <strong className="font-semibold text-navy-900">{site.name}</strong>. Acompaño a adultos, parejas y adolescentes a entender lo que sienten y a cuidar su bienestar emocional.
          </p>
          <BookingLink />
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-muted">
            <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-navy" aria-hidden />{site.address.city}</span>
            <span className="h-4 w-px bg-stone" aria-hidden />
            <span className="inline-flex items-center gap-2"><Video className="size-4 text-navy" aria-hidden />En línea</span>
          </div>
        </div>

        <div className={styles.scene} aria-hidden>
          <div className={styles.frame}>
            <Image
              src={office}
              placeholder="blur"
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1200px) 494px, (min-width: 768px) 41vw, (min-width: 520px) 400px, 78vw"
              className="object-cover object-[center_64%]"
            />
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
