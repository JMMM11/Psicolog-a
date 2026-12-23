import type { NextRequest } from "next/server";
import { adminDenied } from "../../../lib/admin-access";
import { getAvailability, listAvailableSlots, updateAvailability } from "../../../lib/mock-db";
import { availabilityQuerySchema, availabilitySchema } from "../../../lib/validators";
import { handleDatabaseError, json, validationError, withBody } from "../_http";

export function GET(request: NextRequest): Response {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("calendar") === "1") {
    const { rules, blockedDates } = getAvailability();
    return json({ rules, blockedDates: blockedDates.map(({ date }) => ({ date })) });
  }
  if (!searchParams.has("date") && !searchParams.has("serviceId")) {
    return adminDenied(request) ?? json(getAvailability());
  }

  const result = availabilityQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!result.success) return validationError(result.error);
  const { date, serviceId } = result.data;
  return handleDatabaseError(() => json({ date, serviceId, slots: listAvailableSlots(date, serviceId) }));
}

export async function PUT(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? withBody(request, availabilitySchema, (data) => json(updateAvailability(data)));
}
