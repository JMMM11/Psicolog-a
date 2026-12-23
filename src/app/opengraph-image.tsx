import { ImageResponse } from "next/og";
import { OgMark } from "./_og/mark";
import { site } from "@/components/site-config";

export const alt = "Andrea Valdés, psicóloga clínica en Ciudad de Panamá y en línea";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#ffffff", color: "#0f1d33", fontFamily: "Georgia, serif" }}>
        <div style={{ position: "absolute", right: -120, top: -120, width: 460, height: 460, borderRadius: 999, background: "#dce6fb", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <OgMark size={72} />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 30 }}>
            <span>{site.name}</span>
            <span style={{ fontSize: 22, color: "#51617a", fontFamily: "sans-serif" }}>{site.role}</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
          Un lugar tranquilo para ordenar lo que sientes.
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, fontFamily: "sans-serif", color: "#2b5fd9" }}>
          <span>Ciudad de Panamá y en línea</span>
          <span style={{ background: "#2b5fd9", color: "#fff", padding: "14px 30px", borderRadius: 999 }}>Agenda tu cita</span>
        </div>
      </div>
    ),
    size,
  );
}
