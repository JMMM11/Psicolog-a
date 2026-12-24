import { createHash, timingSafeEqual } from "node:crypto";
import { cronSecret } from "../../../../lib/config";
import { runReminderSweep } from "../../../../lib/notifications";
import { handleErrors, json } from "../../_http";

export const maxDuration = 60;

function authorized(request: Request, secret: string): boolean {
  const given = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(given), digest(secret));
}

/**
 * Barrido de confirmaciones y recordatorios (24 h y 2 h antes).
 * Lo llama Supabase con pg_cron cada 10 minutos (ver supabase/migrations) o Vercel Cron,
 * siempre con la cabecera `Authorization: Bearer <CRON_SECRET>`.
 */
async function handle(request: Request): Promise<Response> {
  const secret = cronSecret();
  if (!secret) return json({ error: "Falta configurar CRON_SECRET." }, 503);
  if (!authorized(request, secret)) return json({ error: "No autorizado." }, 401);
  return handleErrors(async () => json(await runReminderSweep()));
}

export const GET = handle;
export const POST = handle;
