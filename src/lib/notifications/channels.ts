import type { NotificationKind } from "../../types";
import { emailConfig, twilioConfig } from "../config";

/** Resultado de un envío. `detail` nunca contiene datos del paciente. */
export type Delivery =
  | { status: "sent" }
  | { status: "skipped"; detail: string }
  | { status: "failed"; detail: string };

const TIMEOUT_MS = 10_000;

/**
 * Convierte el teléfono que escribió el paciente al formato internacional de WhatsApp.
 * Un número de 8 dígitos sin prefijo se toma como de Panamá (+507).
 */
export function toWhatsAppNumber(phone: string, defaultCountry = "507"): string | null {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, "");
  let international: string;
  if (trimmed.startsWith("+")) international = digits;
  else if (digits.startsWith("00")) international = digits.slice(2);
  else if (digits.length === 8) international = `${defaultCountry}${digits}`;
  else if (digits.startsWith(defaultCountry) && digits.length === defaultCountry.length + 8) international = digits;
  else return null;
  return international.length >= 8 && international.length <= 15 ? `+${international}` : null;
}

async function post(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
}

/** Mensaje de WhatsApp por Twilio: plantilla aprobada si existe; si no, texto libre (sandbox). */
export async function sendWhatsApp(
  phone: string,
  kind: NotificationKind,
  variables: Record<string, string>,
  fallbackText: string,
): Promise<Delivery> {
  const config = twilioConfig();
  if (!config) return { status: "skipped", detail: "WhatsApp sin configurar" };
  const to = toWhatsAppNumber(phone);
  if (!to) return { status: "failed", detail: "Teléfono sin formato internacional válido" };

  const body = new URLSearchParams({ From: config.from, To: `whatsapp:${to}` });
  const template = config.templates[kind];
  if (template) {
    body.set("ContentSid", template);
    body.set("ContentVariables", JSON.stringify(variables));
  } else {
    body.set("Body", fallbackText);
  }

  try {
    const response = await post(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(config.accountSid)}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.accountSid}:${config.authToken}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    if (response.ok) return { status: "sent" };
    const error = (await response.json().catch(() => null)) as { code?: number } | null;
    return { status: "failed", detail: `Twilio respondió ${response.status}${error?.code ? ` (código ${error.code})` : ""}` };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error && error.name === "TimeoutError" ? "Twilio no respondió a tiempo" : "No se pudo conectar con Twilio" };
  }
}

/** Correo por Resend. */
export async function sendEmail(to: string, message: { subject: string; text: string; html: string }): Promise<Delivery> {
  const config = emailConfig();
  if (!config) return { status: "skipped", detail: "Correo sin configurar" };
  try {
    const response = await post("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.from,
        to: [to],
        subject: message.subject,
        text: message.text,
        html: message.html,
        ...(config.replyTo ? { reply_to: config.replyTo } : {}),
      }),
    });
    if (response.ok) return { status: "sent" };
    const error = (await response.json().catch(() => null)) as { name?: string } | null;
    return { status: "failed", detail: `Resend respondió ${response.status}${error?.name ? ` (${error.name})` : ""}` };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error && error.name === "TimeoutError" ? "Resend no respondió a tiempo" : "No se pudo conectar con Resend" };
  }
}
