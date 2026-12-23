import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { adminCookie, hasAdminAccess } from "@/lib/admin-access";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s | Panel de consulta" },
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const [requestHeaders, requestCookies] = await Promise.all([headers(), cookies()]);
  if (!hasAdminAccess(requestHeaders.get("authorization"), requestCookies.get(adminCookie)?.value)) notFound();
  return <AdminShell>{children}</AdminShell>;
}
