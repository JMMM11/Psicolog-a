"use client";

import { useEffect, useId, useRef } from "react";
import portrait from "./portrait-art.module.css";

/**
 * Escribe --look-x y --look-y (de -1 a 1) en el SVG según dónde esté el puntero, con un
 * seguimiento suavizado. Solo escucha mientras el retrato está en pantalla.
 */
function useLookAtPointer() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let tx = 0, ty = 0, x = 0, y = 0, frame = 0, last = 0, visible = false;

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 64) : 16.7;
      last = now;
      const k = 1 - Math.pow(1 - 0.14, dt / 16.7); // misma velocidad a 60 y a 120 Hz
      x += (tx - x) * k;
      y += (ty - y) * k;
      svg.style.setProperty("--look-x", x.toFixed(3));
      svg.style.setProperty("--look-y", y.toFixed(3));
      if (Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002) frame = requestAnimationFrame(tick);
      else { frame = 0; last = 0; }
    };
    const aim = (nx: number, ny: number) => {
      tx = nx; ty = ny;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const r = svg.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width * 0.5);
      const dy = e.clientY - (r.top + r.height * 0.41); // altura de los ojos
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / (r.width * 0.9));
      aim((dx / d) * reach, (dy / d) * reach);
    };
    const onLeave = () => aim(0, 0);

    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (!visible) aim(0, 0);
    });
    io.observe(svg);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}

/** Retrato ilustrado: abre los ojos al entrar, parpadea y respira despacio. La mirada sigue al puntero. Se reemplaza por la foto real. */
export function PortraitArt({ className }: { className?: string }) {
  const ref = useLookAtPointer();
  const eyesId = `ojos-${useId().replace(/:/g, "")}`;
  return (
    <svg ref={ref} aria-hidden viewBox="0 0 400 500" className={className}>
      <rect width="400" height="500" fill="var(--color-aqua-100)" />
      <circle className={portrait.float} cx="300" cy="120" r="70" fill="var(--color-aqua-200)" opacity=".6" />
      <path d="M0 410Q120 380 200 400T400 390V500H0Z" fill="var(--color-navy-100)" />
      {/* pelo de atrás */}
      <path className={portrait.head} d="M118 210C96 120 150 70 205 70s114 44 92 150c-6 34 4 70 22 104-38 16-80 14-110 2-34 14-78 12-112-4 22-36 28-74 21-112Z" fill="#1b2438" />
      {/* cuello y hombros */}
      <g className={portrait.body}>
        <path d="M178 270h44v52h-44z" fill="#d9a988" />
        <path d="M58 500c4-92 52-150 142-158 90 8 138 66 142 158Z" fill="var(--color-navy)" />
        <path d="M150 352l50 58 50-58c-16-8-32-11-50-11s-34 3-50 11Z" fill="var(--color-paper)" />
        <path d="M176 344l24 30 24-30" fill="none" stroke="#d9a988" strokeWidth="18" strokeLinejoin="round" />
        <path d="M96 420q26 30 30 80M304 420q-26 30-30 80" fill="none" stroke="var(--color-navy-700)" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      </g>
      <g className={portrait.head}>
        {/* cara */}
        <ellipse cx="200" cy="200" rx="64" ry="78" fill="#e8bd9d" />
        <ellipse cx="137" cy="205" rx="10" ry="16" fill="#e0b090" />
        <ellipse cx="263" cy="205" rx="10" ry="16" fill="#e0b090" />
        <circle cx="137" cy="228" r="5" fill="var(--color-aqua)" />
        <circle cx="263" cy="228" r="5" fill="var(--color-aqua)" />
        {/* flequillo */}
        <path d="M134 196c-4-62 30-98 74-96 44 2 70 36 62 92-24-10-46-30-58-58-12 34-44 56-78 62Z" fill="#1b2438" />
        {/* ojos: cerrados al llegar, luego abiertos con parpadeo */}
        <path className={portrait.closed} d="M168 206q10 7 20 0M212 206q10 7 20 0" fill="none" stroke="#3a2a26" strokeWidth="3" strokeLinecap="round" />
        <g className={portrait.open}>
          <clipPath id={eyesId}>
            <ellipse cx="178" cy="206" rx="10.5" ry="8.5" />
            <ellipse cx="222" cy="206" rx="10.5" ry="8.5" />
          </clipPath>
          <ellipse cx="178" cy="206" rx="10.5" ry="8.5" fill="#fff" />
          <ellipse cx="222" cy="206" rx="10.5" ry="8.5" fill="#fff" />
          {/* la pupila se mueve dentro del ojo sin salirse */}
          <g clipPath={`url(#${eyesId})`}>
            <g className={portrait.pupils}>
              <ellipse cx="178" cy="206.5" rx="5.6" ry="6.4" fill="#2b2220" />
              <ellipse cx="222" cy="206.5" rx="5.6" ry="6.4" fill="#2b2220" />
              <circle cx="180" cy="204" r="1.8" fill="#fff" />
              <circle cx="224" cy="204" r="1.8" fill="#fff" />
            </g>
          </g>
          <path d="M167 203q11-8.5 22 0M211 203q11-8.5 22 0" fill="none" stroke="#3a2a26" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <g fill="none" stroke="#3a2a26" strokeLinecap="round">
          <path className={portrait.brows} d="M166 190q12-7 24-1M210 189q12-6 24 1" strokeWidth="2.6" opacity=".75" />
          <path d="M186 244q14 10 28 0" strokeWidth="3" />
          <path d="M200 214q-4 14 2 18" strokeWidth="2" opacity=".5" />
        </g>
        <circle cx="166" cy="230" r="11" fill="#e79c8c" opacity=".35" />
        <circle cx="234" cy="230" r="11" fill="#e79c8c" opacity=".35" />
      </g>
    </svg>
  );
}
