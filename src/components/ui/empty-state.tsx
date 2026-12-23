import type { ReactNode } from "react";
import { cn } from "./cn";

type Art = "calendar" | "inbox" | "search" | "leaf";

function Illustration({ art }: { art: Art }) {
  const stroke = { stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <svg viewBox="0 0 96 96" className="size-24" aria-hidden>
      <circle cx="48" cy="50" r="38" className="fill-sand" />
      <g className="text-navy" {...stroke}>
        {art === "calendar" && (<>
          <rect x="26" y="30" width="44" height="40" rx="7" className="fill-white" />
          <path d="M26 41h44M37 25v10M59 25v10" />
          <circle cx="56" cy="56" r="4" className="fill-aqua-200 text-aqua-700" />
        </>)}
        {art === "inbox" && (<>
          <path d="M24 52 32 32h32l8 20v14a5 5 0 0 1-5 5H29a5 5 0 0 1-5-5z" className="fill-white" />
          <path d="M24 52h13l4 6h14l4-6h13" />
        </>)}
        {art === "search" && (<>
          <circle cx="44" cy="45" r="15" className="fill-white" />
          <path d="m55 56 13 13" />
        </>)}
        {art === "leaf" && (<>
          <path d="M30 66c0-22 14-36 38-36 0 24-14 38-36 38" className="fill-navy-50" />
          <path d="M30 68c8-12 18-22 30-28" />
        </>)}
      </g>
    </svg>
  );
}

export function EmptyState({ title, description, action, art = "leaf", className }: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  art?: Art;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center animate-fade", className)}>
      <Illustration art={art} />
      <h3 className="mt-4 text-lg font-medium">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
