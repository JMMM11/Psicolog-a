"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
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
  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <AdminDataProvider>
      <div className="min-h-dvh bg-[#f7f4ef] lg:grid lg:grid-cols-[16.5rem_1fr]">
        <a href="#admin-contenido" className="fixed left-4 top-3 z-[70] -translate-y-20 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0">Saltar al contenido</a>

        {/* Barra lateral (escritorio) */}
        <aside className="sticky top-0 hidden h-dvh flex-col border-r border-linen bg-paper px-4 py-6 lg:flex">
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
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.94rem] transition-colors",
                      isActive(href) ? "bg-navy text-white shadow-soft" : "text-ink/75 hover:bg-sand hover:text-ink",
                    )}
                  >
                    <Icon className="size-[1.1rem]" aria-hidden />{label}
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
        <header className="sticky top-0 z-30 border-b border-linen bg-paper/90 backdrop-blur-md lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/admin" className="flex items-center gap-2.5"><LogoMark className="size-7" /><span className="font-display">Panel</span></Link>
            <Link href="/" className="text-sm text-muted">Ver sitio</Link>
          </div>
          <nav aria-label="Panel" className="-mb-px overflow-x-auto px-2 [scrollbar-width:none]">
            <ul className="flex min-w-max gap-1">
              {nav.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} aria-current={isActive(href) ? "page" : undefined}
                    className={cn("block border-b-2 px-3 py-2.5 text-sm transition-colors", isActive(href) ? "border-navy font-medium text-navy" : "border-transparent text-muted hover:text-ink")}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <main id="admin-contenido" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </AdminDataProvider>
  );
}

export function AdminPageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[clamp(1.8rem,1.5rem+1vw,2.4rem)] font-light leading-tight tracking-[-0.015em]">{title}</h1>
        {description && <p className="mt-1.5 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
