/**
 * Límite simple de peticiones por IP, en memoria de cada instancia del servidor.
 * Frena el abuso básico (reservas o correos en masa). Para tráfico grande,
 * súmale el firewall de Vercel o Cloudflare delante.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

/** Devuelve los segundos de espera si se pasó del límite, o `null` si puede seguir. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): number | null {
  if (buckets.size > 5_000) {
    for (const [k, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  bucket.count += 1;
  return bucket.count > limit ? Math.ceil((bucket.resetAt - now) / 1000) : null;
}
