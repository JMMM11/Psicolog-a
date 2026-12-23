import type { z } from "zod";
import { DatabaseError } from "../../lib/mock-db";

const MAX_JSON_BYTES = 32 * 1024;

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function validationError(error: z.ZodError): Response {
  const issues = error.issues.map(({ path, message }) => ({ path, message }));
  return json({ error: "Datos inválidos.", issues }, 400);
}

export function handleDatabaseError(action: () => Response): Response {
  try {
    return action();
  } catch (error) {
    if (error instanceof DatabaseError) return json({ error: error.message }, error.status);
    throw error;
  }
}

export async function withBody<Output>(
  request: Request,
  schema: z.ZodType<Output>,
  handle: (data: Output) => Response,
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
  return handleDatabaseError(() => handle(result.data));
}
