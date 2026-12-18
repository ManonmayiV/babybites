// Server-only helpers for the API routes.
export const UA = 'BabyBites/0.1 (+https://github.com/ManonmayiV/babybites)';

export function geoapifyKey(): string | null {
  const k = process.env.GEOAPIFY_KEY;
  return k && k.trim() ? k.trim() : null;
}

const hits = new Map<string, number[]>();
/** Best-effort per-IP limiter. On serverless it is per instance, so it only blunts casual abuse.
 *  The Geoapify free plan's daily cap is the hard limit, and it never bills. */
export function limited(req: Request, bucket: string, max: number, windowMs = 60_000): boolean {
  const ip = (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

export function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad, dLon = (bLon - aLon) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export class UpstreamError extends Error {
  constructor(public status: number) { super(`Upstream ${status}`); }
}

/** fetch JSON with a timeout and one retry on 429/5xx. Never logs the URL (it contains the key). */
export async function fetchJson(url: string, init: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 15000, ...rest } = init;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { ...rest, headers: { 'User-Agent': UA, ...(rest.headers ?? {}) }, signal: AbortSignal.timeout(timeoutMs) });
    if (res.ok) return res.json();
    if (attempt === 0 && (res.status === 429 || res.status >= 500)) { await new Promise(r => setTimeout(r, 800)); continue; }
    throw new UpstreamError(res.status);
  }
}
