import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { HomeMotion } from "./home-motion";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <main id="contenido" className="min-h-[70dvh] overflow-x-clip">{children}</main>
      <SiteFooter />
      <HomeMotion />
    </>
  );
}
