import type { NextRequest } from "next/server";
import { adminDenied } from "../../../lib/admin-access";
import { createAppointment, listAppointments } from "../../../lib/mock-db";
import { appointmentQuerySchema, bookingSchema } from "../../../lib/validators";
import { json, validationError, withBody } from "../_http";

export function GET(request: NextRequest): Response {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { searchParams } = new URL(request.url);
  const result = appointmentQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!result.success) return validationError(result.error);
  const { order, ...filters } = result.data;
  return json(listAppointments(filters, order));
}

export function POST(request: Request): Promise<Response> {
  return withBody(request, bookingSchema, (data) => json(createAppointment(data), 201));
}
