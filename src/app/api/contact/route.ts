import { createContactMessage } from "../../../lib/mock-db";
import { contactSchema } from "../../../lib/validators";
import { json, withBody } from "../_http";

export function POST(request: Request): Promise<Response> {
  return withBody(request, contactSchema, (data) => json({ id: createContactMessage(data).id }, 201));
}
