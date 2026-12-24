/** Ilustraciones lineales de la consulta, en tinta azul sobre papel. */
export function Sunrise({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 60" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" className={className}>
      <path d="M23 36a17 17 0 0 1 34 0" />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={i % 2 ? "M40 13v4" : "M40 5v11"} transform={`rotate(${i * 15 - 90} 40 37)`} />
      ))}
      <path d="M4 40q9-3 18 0t18 0 18 0 18 0M12 47q7-3 14 0t14 0 14 0 14 0M23 54q4-2 9 0t9 0 9 0 8 0" />
    </svg>
  );
}

export function Seal({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <svg viewBox="0 0 120 120" fill="currentColor">
        <defs>
          <path id="seal-top" d="M17 60a43 43 0 1 1 86 0" />
          <path id="seal-bottom" d="M9 60a51 51 0 0 0 102 0" />
        </defs>
        <g textAnchor="middle" fontSize="10" letterSpacing="2.7" fontWeight="600">
          <text><textPath href="#seal-top" startOffset="50%">SIN PRISA</textPath></text>
          <text><textPath href="#seal-bottom" startOffset="50%">SIN JUICIOS</textPath></text>
        </g>
        <circle cx="13" cy="60" r="1.8" /><circle cx="107" cy="60" r="1.8" />
      </svg>
      <Sunrise className="absolute inset-0 m-auto w-1/2" />
    </div>
  );
}

/** Curvas de la costa para las transiciones y las cabeceras interiores. */
export function Waves({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 900 240" preserveAspectRatio="none" className={className} fill="none" stroke="currentColor">
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M-10 ${64 + i * 15} C280 ${-52 + i * 34} 490 ${342 - i * 24} 910 ${42 + i * 21}`} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/** Retrato ilustrado de la psicóloga (sustituir por su foto real). Busto, mirada tranquila, en la paleta del sitio. */
/** Dos globos de conversación con una pregunta: para la página de preguntas frecuentes. */
export function QuestionsArt({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 480 360" className={className}>
      <path d="M58 64h232a34 34 0 0 1 34 34v104a34 34 0 0 1-34 34H140l-52 44 8-44H58a34 34 0 0 1-34-34V98a34 34 0 0 1 34-34Z" fill="var(--color-paper)" stroke="var(--color-navy-600)" strokeWidth="1.5" />
      <text x="174" y="198" textAnchor="middle" fontFamily="var(--font-display)" fontSize="132" fill="var(--color-navy)">?</text>
      <path d="M248 168h170a30 30 0 0 1 30 30v74a30 30 0 0 1-30 30h-24l6 40-44-40h-108a30 30 0 0 1-30-30v-74a30 30 0 0 1 30-30Z" fill="var(--color-navy-100)" />
      <g fill="var(--color-navy-700)">
        <circle cx="296" cy="236" r="9" /><circle cx="333" cy="236" r="9" opacity=".7" /><circle cx="370" cy="236" r="9" opacity=".45" />
      </g>
      <g fill="var(--color-aqua)">
        <path d="M402 70l6 18 18 6-18 6-6 18-6-18-18-6 18-6Z" />
        <path d="M440 132l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
        <path d="M30 300l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" />
      </g>
    </svg>
  );
}
