import type { ComponentProps } from "react";
import { cn } from "./cn";

export type BadgeTone = "neutral" | "navy" | "aqua" | "success" | "warning" | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-sand text-muted ring-linen",
  navy: "bg-navy-50 text-navy-700 ring-navy-100",
  aqua: "bg-aqua-50 text-aqua-700 ring-aqua-100",
  success: "bg-success-surface text-success ring-success-border",
  warning: "bg-warning-surface text-warning ring-warning-border",
  danger: "bg-danger-surface text-danger ring-danger-border",
};

export function Badge({ tone = "neutral", dot, className, children, ...props }: ComponentProps<"span"> & { tone?: BadgeTone; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset", tones[tone], className)} {...props}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}
