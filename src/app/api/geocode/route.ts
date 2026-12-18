import { NextRequest } from 'next/server';
import { fetchJson, geoapifyKey, limited } from '../../lib/server';
import type { Place } from '../../lib/types';

interface GeoResult { formatted?: string; address_line1?: string; address_line2?: string; city?: string; state_code?: string; state?: string; name?: string; lat: number; lon: number; result_type?: string }

export async function GET(req: NextRequest) {
  const key = geoapifyKey();
  if (!key) return Response.json({ error: 'Place search is not configured' }, { status: 503 });
  if (limited(req, 'geo', 60)) return Response.json({ error: 'Too many requests' }, { status: 429 });
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 100);
  if (q.length < 3) return Response.json({ places: [] });
  try {
    const data = await fetchJson(
      `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(q)}&filter=countrycode:us&limit=6&lang=en&format=json&apiKey=${encodeURIComponent(key)}`,
      { timeoutMs: 6000, next: { revalidate: 86400 } },
    );
    const seen = new Set<string>();
    const places: Place[] = [];
    for (const r of (data.results ?? []) as GeoResult[]) {
      const label = r.result_type === 'city' || r.result_type === 'postcode'
        ? [r.city ?? r.name ?? r.address_line1, r.state_code ?? r.state].filter(Boolean).join(', ')
        : (r.formatted ?? [r.address_line1, r.address_line2].filter(Boolean).join(', ')).replace(/, United States of America$/, '');
      if (!label || seen.has(label) || !Number.isFinite(r.lat) || !Number.isFinite(r.lon)) continue;
      seen.add(label);
      places.push({ label, lat: r.lat, lon: r.lon });
    }
    return Response.json({ places });
  } catch {
    return Response.json({ error: 'Place search is unavailable right now' }, { status: 502 });
  }
}
