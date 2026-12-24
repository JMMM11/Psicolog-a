"use client";

import { useId } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "./cn";

export interface NavItem {
  name: string;
  url: string;
}

/** Ruta del menú que corresponde a la página actual (la coincidencia más larga). */
export function useActiveUrl(items: readonly NavItem[]) {
  const pathname = usePathname();
  return items.reduce<string | undefined>((best, { url }) => {
    const isMatch = pathname === url || (url !== "/" && pathname?.startsWith(`${url}/`));
    return isMatch && url.length > (best?.length ?? 0) ? url : best;
  }, undefined);
}

/**
 * Tipo de transición de una navegación entre páginas del menú: "adelante" si la página
 * destino está más a la derecha que la actual. Lo usan los estilos de ::view-transition.
 */
export function navTransition(items: readonly NavItem[], fromUrl: string | undefined, toUrl: string): { transitionTypes: string[] } | Record<string, never> {
  const from = items.findIndex(({ url }) => url === fromUrl);
  const to = items.findIndex(({ url }) => url === toUrl);
  if (from < 0 || to < 0 || from === to) return {};
  return { transitionTypes: [to > from ? "nav-forward" : "nav-back"] };
}

// Tubelight Navbar de @ayushmxxn (21st.dev), sin contenedor propio: vive dentro de la barra del header.
export function NavBar({ items, className, onNavigate }: {
  items: readonly NavItem[];
  className?: string;
  onNavigate?: (url: string) => void;
}) {
  const pathname = usePathname();
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const activeUrl = useActiveUrl(items);

  return (
    <nav aria-label="Principal" className={className}>
      <LayoutGroup id={groupId}>
        <ul className="flex items-center gap-1">
          {items.map(({ name, url }) => {
            const active = activeUrl === url;
            return (
              <li key={url}>
                <Link
                  href={url}
                  scroll={onNavigate ? false : undefined}
                  onNavigate={onNavigate ? () => onNavigate(url) : undefined}
                  {...navTransition(items, activeUrl, url)}
                  aria-current={active ? (pathname === url ? "page" : "location") : undefined}
                  className={cn(
                    "relative isolate flex h-11 items-center rounded-full px-3 text-[0.95rem] font-medium whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none xl:px-4",
                    active ? "text-navy-700" : "text-muted hover:text-ink",
                  )}
                >
                  {name}
                  {active && (
                    <motion.span
                      aria-hidden
                      layoutId={reducedMotion ? undefined : "lamp"}
                      initial={false}
                      transition={{ duration: 0.28, ease: "easeOut" }}
                      className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-navy-50"
                    >
                      <span className="absolute -top-[0.9rem] left-1/2 h-1 w-8 -translate-x-1/2 rounded-b-full bg-coral">
                        <span className="absolute -inset-x-2 top-0 h-5 rounded-full bg-coral-300/55 blur-md" />
                      </span>
                    </motion.span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
