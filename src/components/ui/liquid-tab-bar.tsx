"use client";

/**
 * Barra de navegación inferior "líquida" para el teléfono.
 * Adaptada de "Meniscus — Liquid Bottom Navigation Bar" de Code and Chill (21st.dev, componente 47873):
 * https://codeandchill.store/components/meniscus
 *
 * La página activa es una burbuja que hunde el borde superior de la barra. Al cambiar de página,
 * un resorte críticamente amortiguado (sin rebote) la lleva por encima de las páginas intermedias,
 * cuyos iconos suben a su paso. La hendidura se inclina y se estira con la velocidad.
 * Cambios frente al original: enlaces de Next.js en lugar de pestañas, colores de la marca,
 * estado "ninguna página activa" (barra plana) y un solo color de burbuja.
 */

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "./cn";

export type LiquidTabItem = {
  label: string;
  href: string;
  /** Icono de trazo 24×24 (por ejemplo, de lucide-react). */
  icon: ReactNode;
};

type Geo = { W: number; H: number; R: number; D: number; RB: number; S: number; slots: number[]; span: number };

const COLORS = {
  plateHi: "#ffffff",
  plateLo: "#f2f6fc",
  iconOff: "#51617a",
  iconOn: "#234fb8", // azul de la marca sobre el vidrio claro
  label: "#1c3f94",
  shadow: "rgba(14,34,87,.14)",
  cast: "rgba(14,34,87,.24)",
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => t * t * (3 - 2 * t);
// Media anchura de la hendidura: un hombro de radio s tangente al borde y un cuenco de radio rb.
const reach = (s: number, rb: number, by: number) => Math.sqrt(Math.max((s + rb) ** 2 - (s - by) ** 2, 1));

/** Un solo trazado cerrado: borde plano interrumpido por hombro convexo, cuenco cóncavo y hombro. */
function socketPath(g: Geo, bx: number, rb: number, sL: number, sR: number) {
  const { W, H, R } = g;
  const n = (v: number) => v.toFixed(2);
  const frame =
    `L${n(W - R)} 0A${n(R)} ${n(R)} 0 0 1 ${n(W)} ${n(R)}` +
    `L${n(W)} ${n(H - R)}A${n(R)} ${n(R)} 0 0 1 ${n(W - R)} ${n(H)}` +
    `L${n(R)} ${n(H)}A${n(R)} ${n(R)} 0 0 1 0 ${n(H - R)}Z`;
  if (rb < 0.5) return `M0 ${n(R)}A${n(R)} ${n(R)} 0 0 1 ${n(R)} 0${frame}`;

  const wing = (s: number, side: number) => {
    const L = s + rb;
    const sx = bx + side * reach(s, rb, 0);
    return { sx, tx: sx + ((bx - sx) / L) * s, ty: s - (s / L) * s };
  };
  const A = wing(sL, -1);
  const B = wing(sR, 1);
  const a0 = Math.atan2(A.ty, A.tx - bx);
  const a1 = Math.atan2(B.ty, B.tx - bx);
  let sweep = ((a0 - a1) * 180) / Math.PI;
  while (sweep < 0) sweep += 360;
  const large = sweep > 180 ? 1 : 0;
  return (
    `M0 ${n(R)}A${n(R)} ${n(R)} 0 0 1 ${n(R)} 0` +
    `L${n(clamp(A.sx, R, W - R))} 0` +
    `A${n(sL)} ${n(sL)} 0 0 1 ${n(A.tx)} ${n(A.ty)}` +
    `A${n(rb)} ${n(rb)} 0 ${large} 0 ${n(B.tx)} ${n(B.ty)}` +
    `A${n(sR)} ${n(sR)} 0 0 1 ${n(clamp(B.sx, R, W - R))} 0` +
    frame
  );
}

export function LiquidTabBar({
  items,
  current,
  onSelect,
  stiffness = 140,
  liquid = 1,
  height = 68,
  ariaLabel = "Principal",
  className,
}: {
  items: readonly LiquidTabItem[];
  /** Índice de la página activa; -1 si ninguna (la barra queda plana). */
  current: number;
  /** Se llama al tocar o soltar la burbuja sobre una página. Debe navegar si hace falta. */
  onSelect: (index: number, via: "click" | "drag") => void;
  stiffness?: number;
  liquid?: number;
  height?: number;
  ariaLabel?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [ready, setReady] = useState(false);

  const dockRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const beadRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // El estado de la animación vive en refs: el resorte corre fuera de React.
  const geo = useRef<Geo>({ W: 0, H: 0, R: 17, D: 56, RB: 34, S: 12, slots: [], span: 80 });
  const sim = useRef({ x: 0, v: 0, target: 0, depth: 0, depthTarget: 0, dragging: false, raf: 0, last: 0 });
  const drag = useRef({ pid: -1, startX: 0, suppress: false });
  const opts = useRef({ stiffness, liquid });
  opts.current = { stiffness, liquid };

  const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const paint = useCallback(() => {
    const g = geo.current;
    const s = sim.current;
    const path = pathRef.current;
    const bead = beadRef.current;
    if (!path || !bead || !g.slots.length) return;

    // q = velocidad con signo (−1…1): el hombro de atrás se estira y el de delante se cierra.
    const q = clamp(s.v / 1100, -1, 1) * (s.dragging ? 0.5 : 1) * opts.current.liquid;
    const mag = Math.abs(q);
    const sL = clamp(g.S * (1 + 0.06 * mag + 0.4 * q), g.S * 0.55, g.S * 2.1) * Math.max(s.depth, 0.01);
    const sR = clamp(g.S * (1 + 0.06 * mag - 0.4 * q), g.S * 0.55, g.S * 2.1) * Math.max(s.depth, 0.01);
    path.setAttribute("d", socketPath(g, s.x, g.RB * s.depth, sL, sR));

    // Aplastamiento que conserva el volumen a lo largo del recorrido.
    const sx = 1 + 0.06 * Math.min(mag, 1);
    const grow = 0.6 + 0.4 * s.depth;
    bead.style.transform = `translate3d(${s.x.toFixed(2)}px,0,0) scale(${(sx * grow).toFixed(3)},${(grow / sx).toFixed(3)})`;
    bead.style.opacity = s.depth.toFixed(3);

    // Los iconos suben hacia la burbuja cuando pasa por encima.
    g.slots.forEach((slot, i) => {
      const dx = Math.abs(s.x - slot);
      const t = smooth(clamp(1 - dx / (g.span * 0.55), 0, 1)) * s.depth;
      tabRefs.current[i]?.style.setProperty("--mn-t", t.toFixed(3));
    });
  }, []);

  const loop = useCallback((now: number) => {
    const s = sim.current;
    s.raf = 0;
    const dt = Math.min((now - s.last) / 1000, 1 / 30);
    s.last = now;
    // Críticamente amortiguado (ζ = 1): llega sin pasarse ni temblar.
    const K = s.dragging ? 900 : opts.current.stiffness;
    const C = 2 * Math.sqrt(K);
    let step = dt;
    while (step > 0) {
      const h = Math.min(step, 1 / 240);
      s.v += (-K * (s.x - s.target) - C * s.v) * h;
      s.x += s.v * h;
      step -= h;
    }
    s.depth += (s.depthTarget - s.depth) * (1 - Math.exp(-dt * 14));
    const moving = Math.abs(s.x - s.target) > 0.05 || Math.abs(s.v) > 0.6 || Math.abs(s.depth - s.depthTarget) > 0.005;
    if (moving || s.dragging) {
      paint();
      s.raf = requestAnimationFrame(loop);
    } else {
      s.x = s.target;
      s.v = 0;
      s.depth = s.depthTarget;
      paint();
    }
  }, [paint]);

  const run = useCallback(() => {
    const s = sim.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(loop);
  }, [loop]);

  // Todas las medidas salen de la barra medida.
  const measure = useCallback(() => {
    const dock = dockRef.current;
    if (!dock) return false;
    const r = dock.getBoundingClientRect();
    const W = Math.round(r.width);
    const H = Math.round(r.height);
    if (W < 40 || H < 30) return false;
    const g = geo.current;
    g.slots = tabRefs.current.map((t) => {
      if (!t) return 0;
      const b = t.getBoundingClientRect();
      return b.left - r.left + b.width / 2;
    });
    g.span = g.slots.length > 1 ? g.slots[1]! - g.slots[0]! : W;
    g.W = W;
    g.H = H;
    g.R = clamp(H * 0.2, 13, 20);
    let D = Math.min(H * 0.68, g.span * 0.78);
    const room = (g.slots[0] ?? 0) - g.R - 6;
    for (let i = 0; i < 3; i++) {
      const hw = reach(D * 0.22, D / 2 + 6, 0);
      if (hw <= room) break;
      D *= room / hw;
    }
    g.D = Math.max(Math.round(D), 30);
    g.S = g.D * 0.22;
    g.RB = g.D / 2 + 6;
    svgRef.current?.setAttribute("viewBox", `0 0 ${W} ${H}`);
    dock.style.setProperty("--mn-bead", `${g.D}px`);
    dock.style.setProperty("--mn-rise", `${(H / 2).toFixed(1)}px`);
    return true;
  }, []);

  const currentRef = useRef(current);
  currentRef.current = current;

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const layout = () => {
      if (!measure()) return;
      const s = sim.current;
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
      const index = currentRef.current;
      const slot = geo.current.slots[index];
      if (slot !== undefined) s.x = s.target = slot;
      s.v = 0;
      s.depth = s.depthTarget = index >= 0 ? 1 : 0;
      paint();
      setReady(true);
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(dock);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(sim.current.raf);
      sim.current.raf = 0;
    };
  }, [measure, paint, items.length]);

  // Sigue a la página activa con el resorte.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const s = sim.current;
    const slot = geo.current.slots[current];
    if (slot === undefined) {
      s.depthTarget = 0;
    } else {
      // Si venía de "ninguna página", la burbuja aparece en su sitio en vez de viajar.
      if (s.depth < 0.05) { s.x = slot; s.v = 0; }
      s.target = slot;
      s.depthTarget = 1;
    }
    if (reduced() && !s.dragging) {
      if (slot !== undefined) { s.x = slot; s.v = 0; }
      s.depth = s.depthTarget;
      paint();
      return;
    }
    run();
  }, [current, paint, run]);

  const nearest = (x: number) => {
    let near = 0;
    let nd = Infinity;
    geo.current.slots.forEach((slot, i) => {
      const dist = Math.abs(x - slot);
      if (dist < nd) { nd = dist; near = i; }
    });
    return near;
  };

  // Arrastrar la burbuja: la superficie sigue al dedo y se asienta al soltar.
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    drag.current = { pid: e.pointerId, startX: e.clientX, suppress: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    const s = sim.current;
    const dock = dockRef.current;
    if (e.pointerId !== d.pid || !dock || currentRef.current < 0) return;
    if (!s.dragging && Math.abs(e.clientX - d.startX) < 8) return;
    if (!s.dragging) {
      s.dragging = true;
      d.suppress = true;
      dock.dataset.dragging = "";
      dock.setPointerCapture(d.pid);
    }
    e.preventDefault();
    const g = geo.current;
    s.target = clamp(e.clientX - dock.getBoundingClientRect().left, g.slots[0] ?? 0, g.slots[g.slots.length - 1] ?? 0);
    run();
  };
  const release = (e: ReactPointerEvent) => {
    const d = drag.current;
    const s = sim.current;
    if (e.pointerId !== d.pid) return;
    d.pid = -1;
    if (!s.dragging) return;
    s.dragging = false;
    delete dockRef.current?.dataset.dragging;
    const near = nearest(s.target);
    s.target = geo.current.slots[near] ?? s.target;
    run();
    if (near !== currentRef.current) onSelect(near, "drag");
    setTimeout(() => { drag.current.suppress = false; }, 0);
  };

  const onLinkClick = (index: number) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (drag.current.suppress) {
      e.preventDefault();
      return;
    }
    // Clic con modificador: el navegador abre otra pestaña y la burbuja no se mueve.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    onSelect(index, "click");
  };

  return (
    <div
      ref={dockRef}
      className={cn("mn-dock relative w-full select-none", className)}
      style={{ height, touchAction: "pan-y", WebkitTapHighlightColor: "transparent" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <style>{`
        .mn-dock { --mn-bead: 48px; --mn-rise: 34px; }
        .mn-tab { --mn-t: 0; }
        .mn-icon { transform: translate(-50%,-50%) translateY(calc(var(--mn-t) * var(--mn-rise) * -1)); will-change: transform; }
        .mn-label { opacity: 0; transform: translateY(calc((1 - var(--mn-t)) * 7px)); }
        .mn-tab[aria-current="page"] .mn-label, .mn-dock[data-dragging] .mn-label { opacity: var(--mn-t); }
        /* Bolita de vidrio translúcido: deja ver la página detrás, con brillo arriba y un reflejo cálido abajo. */
        .mn-bead {
          background:
            radial-gradient(70% 45% at 34% 18%, rgb(255 255 255 / .9), rgb(255 255 255 / 0) 70%),
            radial-gradient(85% 55% at 62% 100%, rgb(240 135 101 / .42), rgb(240 135 101 / 0) 72%),
            linear-gradient(160deg, rgb(255 255 255 / .45), rgb(185 205 246 / .5) 55%, rgb(108 196 234 / .45));
          -webkit-backdrop-filter: blur(7px) saturate(1.8);
          backdrop-filter: blur(7px) saturate(1.8);
          box-shadow:
            inset 0 0 0 1px rgb(255 255 255 / .7),
            inset 0 0 0 2px rgb(43 95 217 / .16),
            inset 0 1.5px 1px rgb(255 255 255 / .95),
            inset 0 -8px 12px -8px rgb(43 95 217 / .4),
            0 0 0 1px rgb(43 95 217 / .24),
            0 0 18px rgb(108 196 234 / .35),
            0 10px 22px -8px rgb(14 34 87 / .34),
            0 2px 5px rgb(14 34 87 / .08);
        }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .mn-bead { background-color: rgb(238 243 253 / .92); }
        }
        @media (prefers-reduced-motion: reduce) { .mn-label { transform: none; } }
      `}</style>

      {/* Sombra de suelo, bajo la mitad inferior para que la hendidura nunca la muestre. */}
      <span
        aria-hidden
        className="absolute rounded-full"
        style={{ inset: "46% 7% 6% 7%", background: COLORS.plateLo, boxShadow: `0 10px 22px -8px ${COLORS.cast}, 0 28px 48px -20px ${COLORS.cast}` }}
      />

      <svg
        ref={svgRef}
        aria-hidden
        focusable="false"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ filter: `drop-shadow(0 6px 14px ${COLORS.shadow})` }}
      >
        <defs>
          <linearGradient id={`mn-plate-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={COLORS.plateHi} />
            <stop offset="1" stopColor={COLORS.plateLo} />
          </linearGradient>
        </defs>
        <path ref={pathRef} fill={`url(#mn-plate-${uid})`} stroke="rgb(14 34 87 / .07)" strokeWidth={1} />
      </svg>

      <span
        ref={beadRef}
        aria-hidden
        className="mn-bead pointer-events-none absolute left-0 top-0 rounded-full"
        style={{
          width: "var(--mn-bead)",
          height: "var(--mn-bead)",
          margin: "calc(var(--mn-bead) / -2) 0 0 calc(var(--mn-bead) / -2)",
          visibility: ready ? "visible" : "hidden",
          willChange: "transform, opacity",
        }}
      />

      <nav aria-label={ariaLabel} className="absolute inset-0">
        <ul className="flex h-full" style={{ paddingInline: "clamp(26px, 10.5%, 54px)" }}>
          {items.map((item, i) => (
            <li key={item.href} className="h-full flex-1">
              <Link
                ref={(el) => { tabRefs.current[i] = el; }}
                href={item.href}
                scroll={false}
                draggable={false}
                aria-current={i === current ? "page" : undefined}
                {...(current >= 0 && i !== current ? { transitionTypes: [i > current ? "nav-forward" : "nav-back"] } : {})}
                onClick={onLinkClick(i)}
                className="mn-tab relative block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy"
              >
                <span
                  aria-hidden
                  className="mn-icon absolute left-1/2 top-1/2 grid size-6 place-items-center [&>svg]:size-6 [&>svg]:stroke-[1.8]"
                  style={{ color: `color-mix(in srgb, ${COLORS.iconOff} calc((1 - var(--mn-t)) * 100%), ${COLORS.iconOn})` }}
                >
                  {item.icon}
                </span>
                <span
                  className="mn-label pointer-events-none absolute inset-x-[-8px] bottom-[13%] whitespace-nowrap text-center text-[11px] font-semibold tracking-[.01em]"
                  style={{ color: COLORS.label }}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
