import { site } from "../site-config";

/** Panamá usa UTC−5 todo el año (sin horario de verano). */
const CLINIC_UTC_OFFSET_HOURS = -5;

function toUtcStamp(date: string, time: string, plusMinutes = 0): string {
  const [y = 0, mo = 1, d = 1] = date.split("-").map(Number);
  const [h = 0, mi = 0] = time.split(":").map(Number);
  const utc = new Date(Date.UTC(y, mo - 1, d, h - CLINIC_UTC_OFFSET_HOURS, mi + plusMinutes));
  return utc.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

const escape = (text: string) => text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

export function downloadIcs({ id, title, date, time, durationMinutes, location, description }: {
  id: string; title: string; date: string; time: string; durationMinutes: number; location: string; description: string;
}) {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Consultorio//Reservas//ES",
    "BEGIN:VEVENT",
    `UID:${id}@${new URL(site.url).host}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART:${toUtcStamp(date, time)}`,
    `DTEND:${toUtcStamp(date, time, durationMinutes)}`,
    `SUMMARY:${escape(title)}`,
    `LOCATION:${escape(location)}`,
    `DESCRIPTION:${escape(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "cita-psicologia.ics" });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
