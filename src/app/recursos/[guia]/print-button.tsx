"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui";

export function PrintButton() {
  return (
    <Button onClick={() => window.print()} size="lg" className="w-full px-4">
      <Printer aria-hidden className="size-4" /> Imprimir o guardar PDF
    </Button>
  );
}
