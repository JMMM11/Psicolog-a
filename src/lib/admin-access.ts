import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const SESSION_SECONDS = 2 * 60 * 60;
export const secureAdminCookie = process.env.NODE_ENV === "production";
export const adminCookie = secureAdminCookie ? "__Host-consultorio-admin" : "consultorio-admin";

function sameValue(a: string, b: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

function settings() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  return username && password ? { username, password } : null;
}

function signSession(expires: string, username: string, password: string): string {
  return createHmac("sha256", password).update(`consultorio-admin:${username}:${expires}`).digest("base64url");
}

export function hasAdminAccess(authorization: string | null, session?: string): boolean {
  const config = settings();
  if (!config) return false;
  const { username, password } = config;
  const basic = authorization?.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i)?.[1];
  if (basic && sameValue(basic, Buffer.from(`${username}:${password}`).toString("base64"))) return true;
  const match = session?.match(/^(\d+)\.([A-Za-z0-9_-]+)$/);
  const [, expires, signature] = match ?? [];
  return Boolean(expires && signature && Number(expires) > Date.now()
    && sameValue(signature, signSession(expires, username, password)));
}

export function adminSession() {
  const config = settings();
  if (!config) return null;
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return {
    name: adminCookie,
    value: `${expires}.${signSession(expires, config.username, config.password)}`,
    maxAge: SESSION_SECONDS,
    httpOnly: true,
    sameSite: "strict" as const,
    secure: secureAdminCookie,
    path: "/",
  };
}

export function adminDenied(request: NextRequest): Response | null {
  const headers = { "Cache-Control": "private, no-store" };
  if (!settings()) {
    return Response.json({ error: "El acceso administrativo no está configurado." }, { status: 503, headers });
  }
  const authorization = request.headers.get("authorization");
  if (!hasAdminAccess(authorization, request.cookies.get(adminCookie)?.value)) {
    return Response.json({ error: "Se requiere acceso administrativo." }, {
      status: 401,
      headers: { ...headers, "WWW-Authenticate": 'Basic realm="Consultorio", charset="UTF-8"' },
    });
  }
  const origin = request.headers.get("origin");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const allowedOrigin = siteUrl ? new URL(siteUrl).origin : request.nextUrl.origin;
  if (request.method !== "GET" && request.method !== "HEAD"
    && ((origin && origin !== allowedOrigin) || request.headers.get("sec-fetch-site") === "cross-site")) {
    return Response.json({ error: "Origen no permitido." }, { status: 403, headers });
  }
  return null;
}
