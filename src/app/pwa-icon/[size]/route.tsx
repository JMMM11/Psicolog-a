import { ImageResponse } from "next/og";
import { OgMark } from "../../_og/mark";

const allowed = new Set([192, 512]);

export function generateStaticParams() {
  return [...allowed].map((size) => ({ size: String(size) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size);
  if (!allowed.has(size)) return new Response("Not found", { status: 404 });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#2b5fd9" }}>
        <OgMark size={Math.round(size * 0.8)} />
      </div>
    ),
    { width: size, height: size },
  );
}
