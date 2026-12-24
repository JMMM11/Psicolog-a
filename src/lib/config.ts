import type { SystemStatus } from "../types";

/**
 * Variables de entorno del servidor, leídas en un solo lugar.
 * Cada integración se activa sola al definir sus variables (ver .env.example y docs/agenda.md).
 */
const env = (name: string) => process.env[name]?.trim() || undefined;

export function supabaseConfig() {
  const url = env("SUPABASE_URL") ?? env("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = env("SUPABASE_SERVICE_ROLE_KEY");
  return url && serviceRoleKey ? { url, serviceRoleKey } : null;
}

export function twilioConfig() {
  const accountSid = env("TWILIO_ACCOUNT_SID");
  const authToken = env("TWILIO_AUTH_TOKEN");
  const from = env("TWILIO_WHATSAPP_FROM");
  if (!accountSid || !authToken || !from) return null;
  return {
    accountSid,
    authToken,
    from: from.startsWith("whatsapp:") ? from : `whatsapp:${from}`,
    // Plantillas aprobadas por Meta (Content SID "HX..."). Sin plantilla, WhatsApp solo entrega
    // mensajes dentro de las 24 h siguientes a que el paciente escriba (útil en el sandbox de Twilio).
    templates: {
      confirmation: env("TWILIO_TEMPLATE_CONFIRMATION"),
      "reminder-24h": env("TWILIO_TEMPLATE_REMINDER_24H"),
      "reminder-2h": env("TWILIO_TEMPLATE_REMINDER_2H"),
    },
  };
}

export function emailConfig() {
  const apiKey = env("RESEND_API_KEY");
  const from = env("EMAIL_FROM");
  return apiKey && from ? { apiKey, from, replyTo: env("EMAIL_REPLY_TO") } : null;
}

/** Correo de la psicóloga para avisarle de cada reserva nueva (opcional). */
export const adminNotifyEmail = () => env("ADMIN_NOTIFY_EMAIL");

export const cronSecret = () => env("CRON_SECRET");

export function systemStatus(): SystemStatus {
  return {
    database: supabaseConfig() ? "supabase" : "memory",
    whatsapp: !!twilioConfig(),
    email: !!emailConfig(),
    adminEmail: !!emailConfig() && !!adminNotifyEmail(),
    realtime: !!env("NEXT_PUBLIC_SUPABASE_URL") && !!env("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    cron: !!cronSecret(),
  };
}
