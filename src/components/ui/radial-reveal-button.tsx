"use client";

// Radial Reveal Button de Originkit, adaptado a los enlaces y acciones de la consulta.
import { useEffect, useRef, type ComponentProps, type PointerEvent } from "react";
import { animate, type AnimationPlaybackControls } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button, ButtonLink } from "./button";
import { cn } from "./cn";

type Props = {
  label: string;
  tone?: "blue" | "paper" | "outline" | "aqua";
  arrow?: "right" | "up-right";
  magnetic?: boolean;
} & (Omit<ComponentProps<typeof ButtonLink>, "children"> | (Omit<ComponentProps<typeof Button>, "children"> & { href?: never }));

const tones = {
  blue: ["bg-action text-paper hover:bg-action", "bg-aqua-200 text-navy-950"],
  paper: ["bg-paper text-navy-700 hover:bg-paper", "bg-aqua-200 text-navy-950"],
  outline: ["border border-navy/45 bg-transparent text-navy-700 shadow-none hover:border-action hover:bg-transparent hover:shadow-none", "bg-action text-paper"],
  aqua: ["bg-aqua-100 text-aqua-900 hover:bg-aqua-100", "bg-navy-700 text-paper"],
};

export function RadialRevealButton({ label, tone = "blue", arrow, magnetic, className, ...props }: Props) {
  const overlay = useRef<HTMLSpanElement>(null);
  const animation = useRef<AnimationPlaybackControls | null>(null);
  const clip = useRef({ x: 50, y: 50, radius: 0, max: 100 });
  const Icon = arrow === "up-right" ? ArrowUpRight : ArrowRight;
  const [face, reveal] = tones[tone];
  const busy = props.loading || ("disabled" in props && props.disabled);
  useEffect(() => () => animation.current?.stop(), []);

  function paint(radius: number) {
    const c = clip.current;
    c.radius = radius;
    if (overlay.current) overlay.current.style.clipPath = `circle(${radius}% at ${c.x}% ${c.y}%)`;
  }

  useEffect(() => {
    if (busy) {
      animation.current?.stop();
      paint(0);
    }
  }, [busy]);

  function show(active: boolean, event?: PointerEvent<HTMLElement>) {
    const layer = overlay.current;
    if (!layer || busy) return;
    animation.current?.stop();
    const c = clip.current;
    // Al salir antes de tiempo, conservar el centro para no cortar el círculo.
    if (active || c.radius >= c.max - .5) {
      const box = layer.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = event ? Math.max(0, Math.min(box.width, event.clientX - box.left)) : box.width / 2;
      const y = event ? Math.max(0, Math.min(box.height, event.clientY - box.top)) : box.height / 2;
      const far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
      c.x = x / box.width * 100;
      c.y = y / box.height * 100;
      c.max = far * Math.SQRT2 / Math.hypot(box.width, box.height) * 100 + 2;
      paint(active ? c.radius : c.max);
    }
    const target = active ? c.max : 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return paint(target);
    animation.current = animate(c.radius, target, { duration: .36, ease: "easeInOut", onUpdate: paint });
  }

  const interaction = {
    className: cn("overflow-hidden", face, magnetic && "booking-action", className),
    onPointerEnter: (e: PointerEvent<HTMLElement>) => { if (e.pointerType === "mouse") show(true, e); },
    onPointerDown: (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== "mouse") show(true, e); },
    onPointerUp: (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== "mouse") show(false, e); },
    onPointerCancel: () => show(false),
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (!magnetic || e.pointerType !== "mouse" || !matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
      const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
      const offset = (f: number) => Math.max(-.5, Math.min(.5, f - .5));
      e.currentTarget.style.setProperty("--offset", `${offset((e.clientX-left)/width)*6}px, ${offset((e.clientY-top)/height)*4}px`);
    },
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.style.removeProperty("--offset");
      if (e.pointerType === "mouse") show(false, e);
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => { if (e.currentTarget.matches(":focus-visible")) show(true); },
    onBlur: () => show(false),
  };

  const arrowIcon = arrow && <Icon aria-hidden className={arrow === "up-right" ? "size-4" : "size-5"} />;
  const faces = (
    <>
      <span>{label}</span>
      {arrowIcon}
      <span ref={overlay} aria-hidden className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center gap-[inherit] rounded-[inherit] px-[inherit] [clip-path:circle(0%_at_50%_50%)] group-disabled/btn:hidden",
        reveal,
      )}>
        <span className="before:content-[attr(data-label)]" data-label={label} />
        {arrowIcon}
      </span>
    </>
  );
  if (props.href !== undefined) return <ButtonLink {...props} {...interaction}>{faces}</ButtonLink>;
  return <Button {...props} {...interaction}>{faces}</Button>;
}
