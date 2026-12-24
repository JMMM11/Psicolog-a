"use client";

import { useState } from "react";
import { mapEmbedUrl, site } from "../site-config";
import { Skeleton } from "../ui/skeleton";

export function OfficeMap() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative h-[22rem] overflow-hidden rounded-xl border border-linen bg-sand shadow-lift sm:h-[28rem]">
      {!loaded && (
        <div role="status" aria-label="Cargando mapa" className="absolute inset-0 grid grid-cols-3 gap-4 p-4">
          {Array.from({ length: 9 }, (_, index) => <Skeleton key={index} className="h-full" />)}
        </div>
      )}
      <iframe
        title={`Mapa de ${site.address.street}, ${site.address.city}`}
        src={mapEmbedUrl}
        onLoad={() => setLoaded(true)}
        className="relative size-full grayscale-[0.35]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
