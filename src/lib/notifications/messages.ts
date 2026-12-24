import { site, whatsappLink } from "../../components/site-config";
import type { Appointment, NotificationKind, Service } from "../../types";
import { bookingCode } from "../utils";

/*
 * Textos de los avisos. Por privacidad nunca incluyen el motivo de consulta
 * ni palabras sobre salud mental: solo la cita, la hora y cómo cambiarla.
 * Las plantillas de WhatsApp deben aprobarse en Twilio con estas variables:
 * {{1}} nombre · {{2}} fecha · {{3}} hora · {{4}} modalidad o dirección.
 */

const dateFmt = new Intl.DateTimeFormat("es-PA", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });

export function describeAppointment(appointment: Appointment) {
  const [h = 0, m = 0] = appointment.time.split(":").map(Number);
  const time = `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "p. m." : "a. m."}`;
  const date = dateFmt.format(new Date(`${appointment.date}T12:00:00Z`));
  const place = appointment.modality === "online"
    ? "en línea (te enviaré el enlace de la videollamada)"
    : `en ${site.address.street}, ${site.address.city}`;
  const firstName = appointment.patient.name.trim().split(/\s+/)[0] ?? appointment.patient.name;
  return { firstName, date, time, place, code: bookingCode(appointment.id) };
}

/** Variables de la plantilla de WhatsApp, en el orden {{1}}..{{4}}. */
export function templateVariables(appointment: Appointment): Record<string, string> {
  const { firstName, date, time, place } = describeAppointment(appointment);
  return { 1: firstName, 2: date, 3: time, 4: place };
}

/** Texto libre equivalente a cada plantilla (sandbox de Twilio y vista previa del panel). */
export function whatsappText(kind: NotificationKind, appointment: Appointment): string {
  const { firstName, date, time, place } = describeAppointment(appointment);
  switch (kind) {
    case "confirmation":
      return `Hola ${firstName}, recibí tu solicitud de cita para el ${date} a las ${time}, ${place}. Te escribo pronto para confirmarla. Si necesitas cambiarla, responde a este mensaje.`;
    case "reminder-24h":
      return `Hola ${firstName}, te recuerdo tu cita de mañana, ${date}, a las ${time}, ${place}. Si no puedes asistir, avísame respondiendo a este mensaje.`;
    case "reminder-2h":
      return `Hola ${firstName}, nos vemos hoy a las ${time}, ${place}. Si surge algo, respóndeme por aquí.`;
  }
}

const subjects: Record<NotificationKind, (d: ReturnType<typeof describeAppointment>) => string> = {
  confirmation: (d) => `Recibí tu solicitud de cita del ${d.date}`,
  "reminder-24h": (d) => `Mañana es tu cita, a las ${d.time}`,
  "reminder-2h": (d) => `Tu cita es hoy a las ${d.time}`,
};

const intros: Record<NotificationKind, string> = {
  confirmation: "Recibí tu solicitud de cita. Te escribiré pronto para confirmarla.",
  "reminder-24h": "Te recuerdo que mañana tenemos cita.",
  "reminder-2h": "Te recuerdo que hoy tenemos cita.",
};

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function patientEmail(kind: NotificationKind, appointment: Appointment, service: Service | undefined) {
  const d = describeAppointment(appointment);
  const rows: [string, string][] = [
    ["Cuándo", `${d.date}, ${d.time}`],
    ["Sesión", service ? `${service.name}, ${appointment.durationMinutes} min` : `${appointment.durationMinutes} min`],
    ["Dónde", appointment.modality === "online" ? "En línea, por videollamada" : `${site.address.street}, ${site.address.city}`],
    ["Reserva", d.code],
  ];
  const change = whatsappLink(`Hola, necesito cambiar mi cita ${d.code}.`);
  const text = [
    `Hola ${d.firstName}:`,
    "",
    intros[kind],
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    `Para cambiarla o cancelarla, escríbeme por WhatsApp: ${change}`,
    "Te pido avisar con al menos 24 horas de antelación.",
    "",
    site.name,
  ].join("\n");

  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f2f6fc;font-family:Arial,Helvetica,sans-serif;color:#0f1d33">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:32px">
<tr><td style="font-size:20px;color:#1c3f94;padding-bottom:24px">${escape(site.name)}</td></tr>
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:8px">Hola ${escape(d.firstName)}:</td></tr>
<tr><td style="font-size:16px;line-height:1.6;padding-bottom:24px">${escape(intros[kind])}</td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3fd;border-radius:12px;padding:16px 20px">
${rows.map(([label, value]) => `<tr><td style="font-size:14px;color:#51617a;padding:6px 0;width:96px;vertical-align:top">${escape(label)}</td><td style="font-size:15px;padding:6px 0">${escape(value)}</td></tr>`).join("")}
</table></td></tr>
<tr><td style="padding:28px 0 8px"><a href="${escape(change)}" style="display:inline-block;background:#2b5fd9;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-size:15px">Cambiar o cancelar por WhatsApp</a></td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#51617a;padding-top:16px">Te pido avisar con al menos 24 horas de antelación. Este correo es solo para ti; si no hiciste esta reserva, ignóralo.</td></tr>
</table></td></tr></table></body></html>`;

  return { subject: subjects[kind](d), text, html };
}

/** Aviso a la psicóloga de una reserva nueva. Sin el motivo: se lee en el panel. */
export function adminEmail(appointment: Appointment, service: Service | undefined) {
  const d = describeAppointment(appointment);
  const panel = `${site.url}/admin/citas`;
  const lines = [
    `Nueva solicitud de cita (${d.code})`,
    "",
    `Paciente: ${appointment.patient.name}`,
    `Cuándo: ${d.date}, ${d.time}`,
    `Sesión: ${service?.name ?? "Servicio"}, ${appointment.modality === "online" ? "en línea" : "presencial"}`,
    `Recordatorios por WhatsApp: ${appointment.reminderConsent ? "sí" : "no"}`,
    "",
    `Revísala y confírmala en el panel: ${panel}`,
  ];
  return {
    subject: `Nueva cita: ${appointment.patient.name}, ${d.date} ${d.time}`,
    text: lines.join("\n"),
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0f1d33">${lines.map((l) => (l ? escape(l) : "<br>")).join("<br>")}</div>`,
  };
}
