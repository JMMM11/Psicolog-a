"use client";

import Link from "next/link";
import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="contenido" className="paper-grain flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-[clamp(2rem,1.5rem+2vw,3rem)] font-light leading-tight">Algo no cargó bien</h1>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">Es un error de nuestro lado, no tuyo. Vuelve a intentarlo; si persiste, escríbenos por WhatsApp.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset}>Reintentar</Button>
        <Link href="/" className="inline-flex h-11 items-center justify-center rounded-full border border-linen bg-white px-5 text-[0.95rem] font-medium">Volver al inicio</Link>
      </div>
    </main>
  );
}
