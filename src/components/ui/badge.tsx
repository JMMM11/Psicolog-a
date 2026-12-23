import type { ComponentProps } from "react";
import { cn } from "./cn";

export type BadgeTone = "neutral" | "navy" | "aqua" | "success" | "warning" | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-sand text-muted ring-linen",
  navy: "bg-navy-50 text-navy-700 ring-navy-100",
  aqua: "bg-aqua-50 text-aqua-700 ring-aqua-100",
  success: "bg-[#e8f3ec] text-success ring-[#cfe6d8]",
  warning: "bg-[#fbf1dc] text-warning ring-[#f1dfb6]",
  danger: "bg-[#f9e7e5] text-danger ring-[#f0cdc9]",
};

export function Badge({ tone = "neutral", dot, className, children, ...props }: ComponentProps<"span"> & { tone?: BadgeTone; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", tones[tone], className)} {...props}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}
