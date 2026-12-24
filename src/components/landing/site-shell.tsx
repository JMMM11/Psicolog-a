import { ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { HomeMotion } from "./home-motion";

/**
 * Al cambiar de página desde el menú, el contenido se desliza hacia el lado al que viaja
 * el indicador ("nav-forward" o "nav-back"); el resto de navegaciones hace un fundido corto.
 * El header y el nav inferior quedan quietos (ver ::view-transition en globals.css).
 */
const pageMotion = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" };

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <ViewTransition enter={pageMotion} exit={pageMotion} default="none">
        <div>
          <main id="contenido" tabIndex={-1} className="min-h-[70dvh] overflow-x-clip outline-none">{children}</main>
          <SiteFooter />
        </div>
      </ViewTransition>
      <HomeMotion />
    </>
  );
}
