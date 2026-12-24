import type { NextRequest } from "next/server";
import { adminDenied } from "../../../../lib/admin-access";
import { systemStatus } from "../../../../lib/config";
import { json } from "../../_http";

/** Qué integraciones están activas. Solo booleanos: nunca devuelve claves. */
export function GET(request: NextRequest): Response {
  return adminDenied(request) ?? json(systemStatus());
}
