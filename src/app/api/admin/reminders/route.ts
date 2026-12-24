import type { NextRequest } from "next/server";
import { adminDenied } from "../../../../lib/admin-access";
import { runReminderSweep } from "../../../../lib/notifications";
import { handleErrors, json } from "../../_http";

export const maxDuration = 60;

/** Ejecuta el barrido de avisos a mano desde el panel (útil para probar o si el reloj falló). */
export async function POST(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? handleErrors(async () => json(await runReminderSweep()));
}
