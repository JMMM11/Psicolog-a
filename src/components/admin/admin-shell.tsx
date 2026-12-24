"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { CalendarClock, CalendarRange, ExternalLink, LayoutDashboard, Tag, Users } from "lucide-react";
import { Badge, LogoMark, cn } from "../ui";
import { site } from "../site-config";
import { AdminDataProvider } from "./admin-data";

const nav = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/citas", label: "Citas", icon: CalendarClock },
  { href: "/admin/disponibilidad", label: "Disponibilidad", icon: CalendarRange },
  { href: "/admin/servicios", label: "Servicios y precios", icon: Tag },
  { href: "/admin/contactos", label: "Pacientes y mensajes", icon: Users },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mobileNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = mobileNav.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && active && nav.clientWidth) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);
  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <AdminDataProvider>
      <div className="min-h-dvh bg-surface-subtle text-body lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <a href="#admin-contenido" className="fixed left-4 top-3 z-[70] -translate-y-20 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0">Saltar al contenido</a>

        {/* Barra lateral (escritorio) */}
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-linen bg-paper px-4 py-6 lg:flex">
          <Link href="/admin" className="flex items-center gap-3 rounded-xl px-2">
            <LogoMark className="size-8" />
            <span className="leading-tight">
              <span className="block font-display text-base">{site.name}</span>
              <span className="block text-xs text-muted">Panel de consulta</span>
            </span>
          </Link>
          <nav aria-label="Panel" className="mt-10 flex-1">
            <ul className="space-y-1">
              {nav.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 text-[0.94rem] transition-colors",
                      isActive(href) ? "bg-navy text-white shadow-soft" : "text-muted hover:bg-sand hover:text-ink",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-3 border-t border-linen px-2 pt-5 text-sm">
            <Link href="/" target="_blank" className="flex items-center gap-2 text-muted transition-colors hover:text-ink">
              <ExternalLink className="size-4" aria-hidden />Ver sitio público
            </Link>
            <Badge tone="aqua">Datos de demostración</Badge>
          </div>
        </aside>

        {/* Barra superior (móvil y tablet) */}
        <header className="top-0 z-30 border-b border-linen bg-paper pt-[env(safe-area-inset-top)] shadow-sm [@media(min-height:34rem)]:sticky lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/admin" className="flex items-center gap-2.5"><LogoMark className="size-8" /><span className="font-display">Panel</span></Link>
            <Badge tone="aqua">Demo</Badge>
            <Link href="/" className="flex min-h-11 items-center text-sm text-muted hover:text-action">Ver sitio</Link>
          </div>
          <nav ref={mobileNav} aria-label="Panel" className="relative -mb-px snap-x overflow-x-auto px-2 [scrollbar-width:thin]">
            <ul className="flex min-w-max gap-1">
              {nav.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} aria-current={isActive(href) ? "page" : undefined}
                    className={cn("flex min-h-12 snap-center items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors focus-visible:-outline-offset-4", isActive(href) ? "border-navy font-medium text-navy" : "border-transparent text-muted hover:text-ink")}>
                    <Icon className="size-4" aria-hidden />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <main id="admin-contenido" tabIndex={-1} className="min-w-0 scroll-mt-8 px-4 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] outline-none sm:px-8 lg:p-10">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>
    </AdminDataProvider>
  );
}

export function AdminPageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[clamp(1.8rem,1.5rem+1vw,2.4rem)] font-normal leading-tight tracking-[-0.015em] text-heading">{title}</h1>
        {description && <p className="mt-2 max-w-[65ch] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
