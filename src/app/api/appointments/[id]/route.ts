import type { NextRequest } from "next/server";
import { deleteAppointment, updateAppointment } from "../../../../lib/agenda";
import { adminDenied } from "../../../../lib/admin-access";
import { appointmentUpdateSchema } from "../../../../lib/validators";
import { handleErrors, json, withBody } from "../../_http";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context): Promise<Response> {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { id } = await params;
  return withBody(request, appointmentUpdateSchema, async (data) => json(await updateAppointment(id, data)));
}

export async function DELETE(request: NextRequest, { params }: Context): Promise<Response> {
  const denied = adminDenied(request);
  if (denied) return denied;
  const { id } = await params;
  return handleErrors(async () => {
    await deleteAppointment(id);
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  });
}
