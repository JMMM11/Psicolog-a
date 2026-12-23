import type { ReactNode } from "react";
import { cn } from "./cn";

const tones = {
  info: "border-navy-100 bg-navy-50 text-navy-700",
  warning: "border-[#f1dfb6] bg-[#fbf1dc] text-[#6f4c0d]",
  error: "border-[#f0cdc9] bg-[#f9e7e5] text-[#8a2a21]",
  success: "border-[#cfe6d8] bg-[#e8f3ec] text-[#1f5a3d]",
};

export function Alert({ tone = "info", title, children, action, className }: {
  tone?: keyof typeof tones;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex flex-wrap items-start gap-3 rounded-xl border px-4 py-3 text-sm animate-fade", tones[tone], className)}>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn("leading-relaxed", title && "mt-0.5 opacity-90")}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
