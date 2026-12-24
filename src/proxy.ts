import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, adminDenied, adminSession, hasAdminAccess } from "./lib/admin-access";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  const method = request.method;
  const readOnly = method === "GET" || method === "HEAD";
  if (path === "/api/appointments" && method === "POST") return NextResponse.next();
  if (path === "/api/contact" && method === "POST") return NextResponse.next();
  if (readOnly && path === "/api/services") return NextResponse.next();
  if (readOnly && path === "/api/availability"
    && (request.nextUrl.searchParams.get("calendar") === "1"
      || request.nextUrl.searchParams.has("date") || request.nextUrl.searchParams.has("serviceId"))) {
    return NextResponse.next();
  }

  const denied = adminDenied(request);
  if (denied) return denied;

  const response = NextResponse.next();
  if (path.startsWith("/admin") && !hasAdminAccess(null, request.cookies.get(adminCookie)?.value)) {
    const session = adminSession();
    if (session) response.cookies.set(session);
  }
  return response;
}

export const config = {
  // /api/cron se protege con CRON_SECRET en su propia ruta.
  matcher: ["/admin/:path*", "/api/appointments/:path*", "/api/services", "/api/availability", "/api/contact", "/api/admin/:path*"],
};
