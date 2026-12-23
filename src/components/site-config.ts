/**
 * Datos del consultorio en un solo lugar.
 * PLACEHOLDER: reemplazar con los datos reales antes de publicar
 * (nombre, registro profesional, teléfono, dirección, dominio y redes).
 */
export const site = {
  name: "Andrea Valdés",
  title: "Andrea Valdés, psicóloga clínica",
  shortName: "A. Valdés Psicología",
  role: "Psicóloga clínica",
  license: "Idoneidad profesional N.º 0000", // PLACEHOLDER
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  description:
    "Psicoterapia para adultos, parejas y adolescentes en Ciudad de Panamá y en línea. Ansiedad, estrés, duelo y relaciones. Agenda tu cita en minutos.",
  phoneDisplay: "+507 6000-0000",
  phoneE164: "+50760000000",
  whatsapp: "50760000000",
  email: "hola@tu-dominio.com",
  address: {
    street: "Calle 50, Torre Ejemplo, piso 8, consultorio 804",
    city: "Ciudad de Panamá",
    region: "Panamá",
    country: "PA",
    mapQuery: "Calle 50, Ciudad de Panamá",
  },
  hours: [
    { days: "Lunes a viernes", time: "9:00 a 12:30 y 14:00 a 18:00" },
    { days: "Sábado y domingo", time: "Cerrado" },
  ],
  responseTime: "Respondo mensajes en menos de 24 horas hábiles.",
  locale: "es_PA",
} as const;

export const whatsappLink = (text = "Hola, quisiera información sobre una cita.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(site.address.mapQuery)}&output=embed`;

export const socialProfiles = [
  { name: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM_URL, host: "instagram.com" },
  { name: "Facebook", url: process.env.NEXT_PUBLIC_FACEBOOK_URL, host: "facebook.com" },
].flatMap(({ name, url, host }) => {
  if (!url || !URL.canParse(url)) return [];
  const profile = new URL(url);
  const isOfficialHost = profile.hostname === host || profile.hostname === `www.${host}`;
  return profile.protocol === "https:" && isOfficialHost ? [{ name, url: profile.href }] : [];
});
