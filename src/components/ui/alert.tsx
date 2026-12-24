import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

const tones = {
  info: "border-navy-100 bg-navy-50 text-navy-700",
  warning: "border-warning-border bg-warning-surface text-warning",
  error: "border-danger-border bg-danger-surface text-danger",
  success: "border-success-border bg-success-surface text-success",
};

export function Alert({ tone = "info", title, children, action, className }: {
  tone?: keyof typeof tones;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const Icon = { info: Info, warning: TriangleAlert, error: CircleAlert, success: CircleCheck }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex flex-wrap items-start gap-3 rounded-xl border px-4 py-3 text-sm animate-fade", tones[tone], className)}>
      <Icon className="size-5" aria-hidden />
      <div className="min-w-0 flex-[1_1_10rem]">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn("leading-relaxed", title && "mt-1")}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
