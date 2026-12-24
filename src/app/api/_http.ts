import type { z } from "zod";
import { AppError } from "../../lib/errors";
import { clientIp, rateLimit } from "../../lib/rate-limit";

const MAX_JSON_BYTES = 32 * 1024;

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function validationError(error: z.ZodError): Response {
  const issues = error.issues.map(({ path, message }) => ({ path, message }));
  return json({ error: "Datos inválidos.", issues }, 400);
}

/** Convierte los errores de negocio en respuestas; cualquier otro se registra sin datos personales. */
export async function handleErrors(action: () => Response | Promise<Response>): Promise<Response> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof AppError) return json({ error: error.message }, error.status);
    console.error("[api]", error instanceof Error ? error.message : "error desconocido");
    return json({ error: "Algo salió mal en el servidor. Inténtalo de nuevo en unos minutos." }, 500);
  }
}

/** 429 si la IP superó `limit` peticiones en la ventana; `null` si puede seguir. */
export function tooManyRequests(request: Request, scope: string, limit: number, windowMs: number): Response | null {
  const wait = rateLimit(`${scope}:${clientIp(request)}`, limit, windowMs);
  if (wait === null) return null;
  return json(
    { error: "Recibimos demasiados intentos seguidos. Espera unos minutos o escríbeme por WhatsApp." },
    429,
    { "Retry-After": String(wait) },
  );
}

export async function withBody<Output>(
  request: Request,
  schema: z.ZodType<Output>,
  handle: (data: Output) => Response | Promise<Response>,
): Promise<Response> {
  if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    return json({ error: "Usa el tipo de contenido application/json." }, 415);
  }
  if (Number(request.headers.get("content-length")) > MAX_JSON_BYTES) {
    return json({ error: "El cuerpo excede el tamaño permitido." }, 413);
  }
  const reader = request.body?.getReader();
  if (!reader) return json({ error: "El cuerpo debe contener JSON válido." }, 400);

  let body: unknown;
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let bytes = 0;
    let data = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_JSON_BYTES) {
        await reader.cancel();
        return json({ error: "El cuerpo excede el tamaño permitido." }, 413);
      }
      data += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(data + decoder.decode());
  } catch {
    return json({ error: "El cuerpo debe contener JSON válido." }, 400);
  } finally {
    reader.releaseLock();
  }
  const result = schema.safeParse(body);
  if (!result.success) return validationError(result.error);
  return handleErrors(() => handle(result.data));
}
