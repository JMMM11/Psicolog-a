"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, HeartHandshake, House, MapPin, MessageCircle, MessageCircleQuestion, UserRound } from "lucide-react";
import { RadialRevealButton } from "../ui/radial-reveal-button";
import { Logo, LogoMark, cn } from "../ui";
import { LiquidTabBar } from "../ui/liquid-tab-bar";
import { NavBar, navTransition, useActiveUrl, type NavItem } from "../ui/tubelight-navbar";
import { whatsappLink } from "../site-config";

const items = [
  { name: "Inicio", url: "/" },
  { name: "Servicios", url: "/servicios" },
  { name: "Sobre mí", url: "/sobre-mi" },
  { name: "Recursos", url: "/recursos" },
  { name: "Preguntas", url: "/preguntas" },
  { name: "Contacto", url: "/contacto" },
] satisfies NavItem[];

const icons: Record<string, ReactNode> = {
  "/": <House />,
  "/servicios": <HeartHandshake />,
  "/sobre-mi": <UserRound />,
  "/recursos": <BookOpen />,
  "/preguntas": <MessageCircleQuestion />,
  "/contacto": <MapPin />,
};

const tabItems = items.map(({ name, url }) => ({ label: name, href: url, icon: icons[url] }));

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

  return (
    <>
      <PublicHeader onBooking={pathname === "/reservar"} onNavigate={navigateFromHeader} />
      {/* Vive en el layout: persiste entre páginas para que la burbuja viaje de una a otra. */}
      <MobileTabBar onNavigate={navigateFromHeader} />
    </>
  );
}

/** Único nav del teléfono y la tableta: barra inferior líquida. En escritorio manda el nav superior. */
function MobileTabBar({ onNavigate }: { onNavigate: (url: string) => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const activeUrl = useActiveUrl(items);
  const activeIndex = items.findIndex(({ url }) => url === activeUrl);
  // La burbuja sale al tocar, sin esperar a que cargue la página nueva.
  const [pending, setPending] = useState<{ index: number; from: string | null } | null>(null);
  const current = pending && pending.from === pathname ? pending.index : activeIndex;
  const [typing, setTyping] = useState(false);

  // Con el teclado abierto el nav se aparta para no tapar el campo.
  useEffect(() => {
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.matches("input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, [contenteditable=true]");
    const onIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  return (
    <div
      data-tabbar
      className={cn(
        "fixed inset-x-0 z-40 flex justify-center px-3 transition-[translate] duration-300 ease-out motion-reduce:transition-none lg:hidden",
        typing && "translate-y-[calc(100%+2rem)]",
      )}
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 0.625rem)", viewTransitionName: "tab-bar" }}
    >
      <LiquidTabBar
        items={tabItems}
        current={current}
        className="max-w-[30rem]"
        onSelect={(index, via) => {
          const url = items[index]?.url;
          if (!url) return;
          setPending({ index, from: pathname });
          onNavigate(url);
          if (via === "drag") router.push(url, { scroll: false, ...navTransition(items, activeUrl, url) });
        }}
      />
    </div>
  );
}

function PublicHeader({ onBooking, onNavigate }: { onBooking: boolean; onNavigate: (url: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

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

  const navigateFromMenu = onNavigate;

  return (
    <>
      <a href="#contenido" className="fixed left-4 top-2 z-[70] -translate-y-20 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0 motion-reduce:transition-none">
        Saltar al contenido
      </a>
      <header
        onFocusCapture={() => setHidden(false)}
        style={{ viewTransitionName: "site-header" }}
        className={cn(
          "site-navigation absolute inset-x-2 top-2 lg:fixed z-50 mx-auto max-w-[1200px] rounded-xl transition-[translate,box-shadow,background-color] duration-300 ease-out motion-reduce:transition-none md:inset-x-4",
          scrolled && "lg:bg-paper/95 lg:shadow-lift lg:ring-1 lg:ring-navy-900/5 lg:backdrop-blur-md",
          hidden && "lg:-translate-y-[calc(100%+1rem)]",
        )}
      >
        <div className="flex h-14 items-center justify-between gap-2 px-2 md:px-4 lg:h-[4.5rem] xl:px-8">
          <Link href="/" scroll={false} onNavigate={() => navigateFromMenu("/")} aria-label="Inicio, Andrea Valdés" className="flex shrink-0 rounded-xl">
            {/* En el teléfono solo la marca: el nombre completo no cabe junto al botón. */}
            <LogoMark className="sm:hidden" />
            <Logo className="max-sm:hidden" />
          </Link>

          <NavBar items={items} className="hidden lg:block" onNavigate={onNavigate} />

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir por WhatsApp, abre otra pestaña"
              data-tip="WhatsApp ↗"
              className="hidden size-11 place-items-center rounded-full text-navy-700 transition-colors duration-200 hover:bg-navy-50 xl:grid"
            >
              <MessageCircle className="size-5" aria-hidden />
            </a>
            <RadialRevealButton
              label="Agendar cita" arrow="up-right" tone="outline"
              href="/reservar"
              className="max-sm:gap-1.5 max-sm:px-3.5 max-sm:text-sm"
              scroll={false}
              onNavigate={() => navigateFromMenu("/reservar")}
              aria-current={onBooking ? "page" : undefined}
            />
          </div>
        </div>

      </header>
    </>
  );
}
