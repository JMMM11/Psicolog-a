import { after, type NextRequest } from "next/server";
import { createBooking, listAppointments } from "../../../lib/agenda";
import { adminDenied } from "../../../lib/admin-access";
import { notify, notifyAdminOfBooking } from "../../../lib/notifications";
import { appointmentQuerySchema, bookingSchema } from "../../../lib/validators";
import { handleErrors, json, tooManyRequests, validationError, withBody } from "../_http";

export async function GET(request: NextRequest): Promise<Response> {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { searchParams } = new URL(request.url);
  const result = appointmentQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!result.success) return validationError(result.error);
  const { order, ...filters } = result.data;
  return handleErrors(async () => json(await listAppointments(filters, order)));
}

export async function POST(request: Request): Promise<Response> {
  const limited = tooManyRequests(request, "reserva", 6, 15 * 60 * 1000);
  if (limited) return limited;
  return withBody(request, bookingSchema, async (data) => {
    const appointment = await createBooking(data);
    // Los avisos salen después de responder; si fallan, el barrido de recordatorios los reintenta.
    after(async () => {
      await Promise.allSettled([notify("confirmation", appointment), notifyAdminOfBooking(appointment)]);
    });
    return json(appointment, 201);
  });
}
