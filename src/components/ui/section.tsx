import type { ReactNode } from "react";
import { cn } from "./cn";

export function SectionHeading({ title, intro, className, align = "left", tone = "dark", id }: {
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  id?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <h2 id={id} className={cn("landing-title font-normal", tone === "light" ? "text-white" : "text-navy-900")}>
        {title}
      </h2>
      {intro && <p className={cn("landing-copy mt-4", tone === "dark" ? "text-muted" : "text-navy-100")}>{intro}</p>}
    </div>
  );
}
