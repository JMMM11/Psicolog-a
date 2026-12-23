/**
 * Cliente tipado para los endpoints de src/app/api (Codex).
 * Los componentes nunca llaman fetch directamente: pasan por aquí.
 */
import type {
  Appointment,
  AppointmentFilters,
  AppointmentStatus,
  Availability,
  ContactMessage,
  Service,
} from "@/types";
import type { BookingInput, ContactInput, ServiceInput, ServiceUpdateInput } from "@/lib/validators";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly issues: { path: (string | number)[]; message: string }[] = [],
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.", 0);
  }
  if (response.status === 204) return undefined as T;
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const data = (body ?? {}) as { error?: string; issues?: ApiError["issues"] };
    throw new ApiError(data.error ?? `Error inesperado (${response.status}).`, response.status, data.issues);
  }
  return body as T;
}

const send = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

function query(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : "";
}

export const api = {
  services: {
    list: () => request<Service[]>("/api/services"),
    create: (data: ServiceInput) => request<Service>("/api/services", send("POST", data)),
    update: (id: string, changes: ServiceUpdateInput) => request<Service>("/api/services", send("PATCH", { id, ...changes })),
  },
  availability: {
    get: () => request<Availability>("/api/availability"),
    calendar: () => request<Availability>("/api/availability?calendar=1"),
    save: (data: Availability) => request<Availability>("/api/availability", send("PUT", data)),
    slots: (date: string, serviceId: string) =>
      request<{ date: string; serviceId: string; slots: string[] }>(`/api/availability${query({ date, serviceId })}`).then((r) => r.slots),
  },
  appointments: {
    list: (filters: AppointmentFilters & { order?: "asc" | "desc" } = {}) =>
      request<Appointment[]>(`/api/appointments${query({ ...filters })}`),
    create: (data: BookingInput) => request<Appointment>("/api/appointments", send("POST", data)),
    setStatus: (id: string, status: AppointmentStatus) =>
      request<Appointment>(`/api/appointments/${encodeURIComponent(id)}`, send("PATCH", { status })),
  },
  contact: {
    send: (data: ContactInput) => request<{ id: string }>("/api/contact", send("POST", data)),
    /**
     * TODO(CODEX): falta `GET /api/contact` (listar mensajes para el panel) en
     * src/app/api/contact/route.ts + `listContactMessages()` en mock-db.ts.
     * Mientras tanto devolvemos `null` para que la UI muestre su estado "pendiente".
     */
    list: async (): Promise<ContactMessage[] | null> => {
      try {
        return await request<ContactMessage[]>("/api/contact");
      } catch (error) {
        if (error instanceof ApiError && (error.status === 405 || error.status === 404)) return null;
        throw error;
      }
    },
  },
};

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Algo salió mal. Inténtalo de nuevo.";
}
