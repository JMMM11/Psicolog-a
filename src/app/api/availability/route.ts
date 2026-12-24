import type { NextRequest } from "next/server";
import { getAvailability, listAvailableSlots, replaceAvailability } from "../../../lib/agenda";
import { adminDenied } from "../../../lib/admin-access";
import { availabilityQuerySchema, availabilitySchema } from "../../../lib/validators";
import { handleErrors, json, validationError, withBody } from "../_http";

export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("calendar") === "1") {
    return handleErrors(async () => {
      const { rules, blockedDates } = await getAvailability();
      // El público ve qué días están cerrados, pero no el motivo.
      return json({ rules, blockedDates: blockedDates.map(({ date }) => ({ date })) });
    });
  }
  if (!searchParams.has("date") && !searchParams.has("serviceId")) {
    return adminDenied(request) ?? handleErrors(async () => json(await getAvailability()));
  }

  const result = availabilityQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!result.success) return validationError(result.error);
  const { date, serviceId } = result.data;
  return handleErrors(async () => json({ date, serviceId, slots: await listAvailableSlots(date, serviceId) }));
}

export async function PUT(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? withBody(request, availabilitySchema, async (data) => json(await replaceAvailability(data)));
}
