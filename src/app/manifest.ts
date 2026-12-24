import type { MetadataRoute } from "next";
import { site } from "@/components/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: site.shortName,
    description: site.description,
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#eef3fd",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/pwa-icon/192", type: "image/png", sizes: "192x192" },
      { src: "/pwa-icon/512", type: "image/png", sizes: "512x512" },
      { src: "/pwa-icon/512", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
