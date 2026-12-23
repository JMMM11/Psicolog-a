import { cn } from "./cn";
import { site } from "../site-config";

/** Monograma: dos círculos que se encuentran, dos personas en conversación. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <rect width="40" height="40" rx="12" className="fill-navy" />
      <circle cx="23.6" cy="20" r="7.4" fill="#6cc4ea" />
      <circle cx="16.4" cy="20" r="7.4" fill="none" stroke="#ffffff" strokeWidth="2.2" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="leading-none">
        <span className={cn("block font-display text-xl font-medium tracking-tight", tone === "dark" ? "text-navy-900" : "text-white")}>{site.name}</span>
        <span className={cn("mt-1 block text-xs tracking-[0.035em]", tone === "dark" ? "text-muted" : "text-navy-200")}>{site.role}</span>
      </span>
    </span>
  );
}
