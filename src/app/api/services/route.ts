import type { NextRequest } from "next/server";
import { adminDenied } from "../../../lib/admin-access";
import { createService, listServices, updateService } from "../../../lib/mock-db";
import { serviceSchema, serviceUpdateSchema } from "../../../lib/validators";
import { json, withBody } from "../_http";

export function GET(): Response {
  return json(listServices());
}

export async function POST(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? withBody(request, serviceSchema, (data) => json(createService(data), 201));
}

export async function PATCH(request: NextRequest): Promise<Response> {
  return adminDenied(request) ?? withBody(request, serviceUpdateSchema, ({ id, ...changes }) => json(updateService(id, changes)));
}
