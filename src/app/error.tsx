"use client";

import { useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui";
import { CoastArt } from "@/components/landing/concerns";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <main id="contenido" className="paper-grain flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <CoastArt className="mb-8 w-full max-w-xs" />
      <h1 className="landing-title text-heading">No pudimos cargar esta página</h1>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">Inténtalo de nuevo. Si el problema continúa, puedes volver al inicio.</p>
      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <Button loading={pending} onClick={() => startTransition(retry)}>Reintentar</Button>
        <ButtonLink href="/" variant="secondary">Volver al inicio</ButtonLink>
      </div>
    </main>
  );
}
