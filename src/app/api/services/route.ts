import type { NextRequest } from "next/server";
import { createService, listServices, updateService } from "../../../lib/agenda";
import { adminDenied } from "../../../lib/admin-access";
import { serviceSchema, serviceUpdateSchema } from "../../../lib/validators";
import { handleErrors, json, withBody } from "../_http";

export async function GET(): Promise<Response> {
  return handleErrors(async () => json(await listServices()));
}

export async function POST(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? withBody(request, serviceSchema, async (data) => json(await createService(data), 201));
}

export async function PATCH(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? withBody(request, serviceUpdateSchema, async ({ id, ...changes }) => json(await updateService(id, changes)));
}
