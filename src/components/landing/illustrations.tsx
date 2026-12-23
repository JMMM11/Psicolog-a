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
