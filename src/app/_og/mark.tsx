/** Marca para ImageResponse (Satori no admite clases, solo estilos en línea). */
export function OgMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <rect width="40" height="40" rx="12" fill="#2b5fd9" />
      <circle cx="23.6" cy="20" r="7.4" fill="#6cc4ea" />
      <circle cx="16.4" cy="20" r="7.4" fill="none" stroke="#ffffff" strokeWidth="2.2" />
    </svg>
  );
}
