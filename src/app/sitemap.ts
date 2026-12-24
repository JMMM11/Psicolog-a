import type { MetadataRoute } from "next";
import { specialties } from "@/components/landing/content";
import { guides } from "@/components/landing/guides";
import { site } from "@/components/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/reservar`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/servicios`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ...specialties.map(({ slug }) => ({ url: `${site.url}/servicios/${slug}`, priority: 0.8 })),
    { url: `${site.url}/recursos`, changeFrequency: "monthly", priority: 0.8 },
    ...guides.map(({ slug }) => ({ url: `${site.url}/recursos/${slug}`, priority: 0.7 })),
    { url: `${site.url}/sobre-mi`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/preguntas`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/privacidad`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
