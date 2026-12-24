import type { NextRequest } from "next/server";
import { listNotificationLog } from "../../../../../lib/agenda";
import { adminDenied } from "../../../../../lib/admin-access";
import { handleErrors, json } from "../../../_http";

type Context = { params: Promise<{ id: string }> };

/** Historial de avisos de una cita (canal, resultado y motivo de fallo). */
export async function GET(request: NextRequest, { params }: Context): Promise<Response> {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { id } = await params;
  return handleErrors(async () => json(await listNotificationLog(id)));
}
