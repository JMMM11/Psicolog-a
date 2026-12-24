import type { NextRequest } from "next/server";
import { createContactMessage, listContactMessages } from "../../../lib/agenda";
import { adminDenied } from "../../../lib/admin-access";
import { contactSchema } from "../../../lib/validators";
import { handleErrors, json, tooManyRequests, withBody } from "../_http";

/** Mensajes recibidos, para el directorio del panel. */
export async function GET(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? handleErrors(async () => json(await listContactMessages()));
}

export async function POST(request: Request): Promise<Response> {
  const limited = tooManyRequests(request, "contacto", 5, 15 * 60 * 1000);
  if (limited) return limited;
  return withBody(request, contactSchema, async (data) => json({ id: (await createContactMessage(data)).id }, 201));
}
