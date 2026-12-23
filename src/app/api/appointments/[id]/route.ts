import type { NextRequest } from "next/server";
import { adminDenied } from "../../../../lib/admin-access";
import { deleteAppointment, updateAppointment } from "../../../../lib/mock-db";
import { appointmentUpdateSchema } from "../../../../lib/validators";
import { handleDatabaseError, json, withBody } from "../../_http";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context): Promise<Response> {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { id } = await params;
  return withBody(request, appointmentUpdateSchema, (data) => json(updateAppointment(id, data)));
}

export async function DELETE(request: NextRequest, { params }: Context): Promise<Response> {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { id } = await params;
  return handleDatabaseError(() => {
    deleteAppointment(id);
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  });
}
