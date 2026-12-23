"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./drift-band.module.css";

const ROWS = ["Sin prisa", "Sin juicios"] as const;
const COPIES = 8;

/** Bandas con inercia. Solo se animan al arrastrar, usar las flechas o desplazarse. */
export function DriftBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced || !("IntersectionObserver" in window)) return;

    let frame = 0, velocity = 0, lastX = 0, lastY = window.scrollY;
    let inView = false, dragging = false;

    function move(dx: number) {
      trackRefs.current.forEach((track, i) => {
        if (!track || !track.offsetWidth) return;
        // Cada frase ocupa 1/COPIES de la cinta. Conservamos la posición al pausar.
        const period = 100 / COPIES;
        const change = dx * (i ? -110 : 100) / track.offsetWidth;
        const shift = ((Number(track.dataset.shift ?? 0) + change) % period + period) % period;
        track.dataset.shift = String(shift);
        track.style.transform = `translate3d(${shift - period * 2}%,0,0)`;
      });
    }

    function tick() {
      frame = 0;
      if (!inView || dragging || Math.abs(velocity) < .1) return;
      move(velocity);
      velocity *= .86;
      frame = requestAnimationFrame(tick);
    }
    function push(speed: number) {
      velocity = Math.max(-18, Math.min(18, speed));
      if (!frame) frame = requestAnimationFrame(tick);
    }

    const onScroll = () => {
      if (inView && !dragging) push((lastY - window.scrollY) * .22);
      lastY = window.scrollY;
    };
    const onWheel = (event: WheelEvent) => {
      if (event.deltaX) push(-event.deltaX * .3);
    };
    const onDown = (event: PointerEvent) => {
      if (!event.isPrimary || (event.target as HTMLElement).closest("button")) return;
      section.setPointerCapture(event.pointerId);
      lastX = event.clientX;
      dragging = true;
      velocity = 0;
      section.dataset.dragging = "";
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging || !event.isPrimary) return;
      velocity = event.clientX - lastX;
      lastX = event.clientX;
      move(velocity);
    };
    const onUp = () => {
      dragging = false;
      delete section.dataset.dragging;
      push(velocity);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        push(event.key === "ArrowRight" ? 14 : -14);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting;
      lastY = window.scrollY;
      if (inView) window.addEventListener("scroll", onScroll, { passive: true });
      else window.removeEventListener("scroll", onScroll);
    });
    observer.observe(section);
    section.addEventListener("pointerdown", onDown);
    section.addEventListener("pointermove", onMove);
    section.addEventListener("lostpointercapture", onUp);
    section.addEventListener("wheel", onWheel, { passive: true });
    section.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("lostpointercapture", onUp);
      section.removeEventListener("wheel", onWheel);
      section.removeEventListener("keydown", onKey);
      delete section.dataset.dragging;
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      tabIndex={reduced ? undefined : 0}
      aria-labelledby="drift-title"
      aria-describedby={reduced ? undefined : "drift-hint"}
      className={styles.section}
    >
      <div className={styles.heading}>
        <h2 id="drift-title" className={styles.title}>Respira</h2>
        <p className="sr-only">{ROWS.join(". ")}.</p>
        <p id="drift-hint" className="sr-only">Arrastra las bandas o usa las flechas izquierda y derecha para moverlas.</p>
      </div>
      <div className={styles.bands} aria-hidden>
        {ROWS.map((phrase, i) => (
          <div key={phrase} ref={(el) => { trackRefs.current[i] = el; }} className={styles.track}>
            {Array.from({ length: COPIES }, (_, n) => <span key={n}>{phrase}</span>)}
          </div>
        ))}
      </div>
    </section>
  );
}
