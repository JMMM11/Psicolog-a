"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, MessageCircle, X } from "lucide-react";
import { Logo, buttonClasses, cn } from "../ui";
import { NavBar, useActiveUrl, type NavItem } from "../ui/tubelight-navbar";
import { whatsappLink } from "../site-config";

const items = [
  { name: "Inicio", url: "/" },
  { name: "Servicios", url: "/servicios" },
  { name: "Sobre mí", url: "/sobre-mi" },
  { name: "Preguntas", url: "/preguntas" },
  { name: "Contacto", url: "/contacto" },
] satisfies NavItem[];

export function SiteHeader() {
  const pathname = usePathname();
  const topOnArrival = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!pathname || topOnArrival.current !== pathname) return;
    topOnArrival.current = null;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  function navigateFromHeader(url: string) {
    if (url === pathname) {
      topOnArrival.current = null;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } else {
      topOnArrival.current = url;
    }
  }

  return <PublicHeader key={pathname} onBooking={pathname === "/reservar"} onNavigate={navigateFromHeader} />;
}

function PublicHeader({ onBooking, onNavigate }: { onBooking: boolean; onNavigate: (url: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const activeUrl = useActiveUrl(items);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y >= 24);
      if (y <= 160) setHidden(false);
      else if (Math.abs(y - lastY) > 6) setHidden(y > lastY);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function navigateFromMenu(url: string) {
    setOpen(false);
    onNavigate(url);
  }

  return (
    <>
      <a href="#contenido" className="fixed left-4 top-2 z-[70] -translate-y-20 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0 motion-reduce:transition-none">
        Saltar al contenido
      </a>
      <header
        onFocusCapture={() => setHidden(false)}
        className={cn(
          "fixed inset-x-2 top-2 z-50 mx-auto max-w-[1200px] rounded-xl transition-[translate,box-shadow,background-color] duration-300 ease-out motion-reduce:transition-none md:inset-x-4",
          (scrolled || open) && "bg-paper/95 shadow-lift ring-1 ring-navy-900/5 backdrop-blur-md",
          hidden && !open && "-translate-y-[calc(100%+1rem)]",
        )}
      >
        <div className="flex h-[4.5rem] items-center justify-between gap-2 px-2 md:px-4 xl:px-8">
          <Link href="/" scroll={false} onNavigate={() => navigateFromMenu("/")} aria-label="Inicio, Andrea Valdés" className="flex shrink-0 rounded-xl">
            <Logo />
          </Link>

          <NavBar items={items} className="hidden lg:block" onNavigate={onNavigate} />

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir por WhatsApp"
              className="hidden size-11 place-items-center rounded-full text-navy-700 transition-colors duration-200 hover:bg-navy-50 xl:grid"
            >
              <MessageCircle className="size-5" aria-hidden />
            </a>
            <Link
              href="/reservar"
              scroll={false}
              onNavigate={() => navigateFromMenu("/reservar")}
              aria-current={onBooking ? "page" : undefined}
              className={buttonClasses({ variant: "secondary", className: "hidden border-navy/45 bg-transparent text-navy-700 hover:border-navy hover:bg-navy hover:text-white sm:inline-flex" })}
            >
              Agendar cita <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setOpen((v) => !v)}
              className="relative grid size-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:bg-sand lg:hidden"
            >
              <Menu aria-hidden className={cn("absolute size-5 transition-[opacity,scale] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)]", open ? "scale-25 opacity-0" : "opacity-100")} />
              <X aria-hidden className={cn("absolute size-5 transition-[opacity,scale] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)]", open ? "opacity-100" : "scale-25 opacity-0")} />
            </button>
          </div>
        </div>

        <nav id={menuId} aria-label="Principal" hidden={!open} className="max-h-[calc(100dvh-6rem)] overflow-auto overscroll-contain border-t border-linen px-2 py-2 sm:px-4 lg:hidden">
          <ul className="grid gap-1">
            {items.map(({ name, url }) => {
              const active = activeUrl === url;
              return (
                <li key={url}>
                  <Link
                    href={url}
                    scroll={false}
                    onNavigate={() => navigateFromMenu(url)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-medium transition-colors duration-200",
                      active ? "bg-navy-50 text-navy-700" : "text-ink hover:bg-sand",
                    )}
                  >
                    {name}
                    {active && <span className="text-sm font-normal text-navy">Estás aquí</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/reservar" scroll={false} onNavigate={() => navigateFromMenu("/reservar")} className={buttonClasses({ className: "w-full" })}>Agendar cita</Link>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "secondary", className: "w-full" })}>
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}
