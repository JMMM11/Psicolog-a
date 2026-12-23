"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "../ui";

/**
 * Texto que se escribe letra a letra. El servidor pinta el texto completo
 * (sin JS se lee normal); el lector de pantalla siempre recibe la frase entera.
 */
export function Typewriter({ text, className, speed = 38 }: { text: string; className?: string; speed?: number }) {
  const [shown, setShown] = useState(text.length);
  const [done, setDone] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const intro = document.documentElement.classList.contains("intro-seen") ? 200 : 1150;
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    setShown(0);
    setDone(false);
    const tick = () => {
      i += 1;
      setShown(i);
      if (i < text.length) timer = setTimeout(tick, speed + (text[i - 1] === " " ? 40 : 0));
      else setDone(true);
    };
    timer = setTimeout(tick, intro);
    return () => clearTimeout(timer);
  }, [text, speed]);

  return (
    <span className={cn("relative block", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible">{text}</span>
      <span aria-hidden className="absolute inset-0">
        {text.slice(0, shown)}
        <span className="caret" data-done={done} />
      </span>
    </span>
  );
}

/** Divide un titular en palabras que suben una tras otra al entrar en pantalla. */
export function RevealWords({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="rw" style={{ "--i": i } as CSSProperties}>{word}</span>{" "}
        </span>
      ))}
    </>
  );
}

/** Persianas que se abren sobre una imagen (el contenedor debe llevar data-reveal). */
export function Shutter({ slats = 6 }: { slats?: number }) {
  return (
    <span aria-hidden className="shutter">
      {Array.from({ length: slats }, (_, i) => <span key={i} style={{ "--i": i } as CSSProperties} />)}
    </span>
  );
}

/** Un único observador para todos los [data-reveal] de la página. */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    let queued = 0;
    const scan = () => {
      queued = 0;
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    };
    scan();
    // Contenido que llega después (datos del cliente, acordeones) también se revela
    const mo = new MutationObserver(() => { if (!queued) queued = requestAnimationFrame(scan); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(queued);
    };
  }, [pathname]);
  return null;
}
