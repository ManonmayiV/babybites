import { NextRequest } from 'next/server';
import { fetchJson, geoapifyKey, haversineKm, limited, UpstreamError } from '../../lib/server';
import type { AllergyKey, Stop, StopsResponse, VenueType } from '../../lib/types';

export const maxDuration = 30;

const MAX_ROUTE_KM = 1300;   // about 800 miles
const PER_TYPE_LIMIT = 40;
const TTL = 60 * 60 * 1000;

const CATEGORIES: Record<VenueType, string[]> = {
  restaurant: ['catering.restaurant', 'catering.cafe', 'catering.fast_food', 'catering.food_court'],
  fuel_station: ['service.vehicle.fuel'],
  hotel: ['accommodation.hotel', 'accommodation.motel'],
  rest_stop: ['amenity.toilet'],
  grocery: ['commercial.supermarket', 'commercial.baby_goods'],
  pharmacy: ['healthcare.pharmacy', 'commercial.health_and_beauty.pharmacy'],
};
const TYPES = Object.keys(CATEGORIES) as VenueType[];

interface PlaceFeature {
  properties: {
    place_id: string; name?: string; lat: number; lon: number;
    address_line1?: string; address_line2?: string; categories?: string[];
    opening_hours?: string; website?: string;
    contact?: { phone?: string };
    facilities?: Record<string, unknown>;
    catering?: { diet?: Record<string, unknown> };
    datasource?: { raw?: Record<string, unknown> };
  };
}

const cache = new Map<string, { at: number; body: StopsResponse }>();

const num = (v: string | null, lo: number, hi: number) => {
  const n = Number(v);
  return v !== null && v !== '' && Number.isFinite(n) && n >= lo && n <= hi ? n : null;
};
const truthy = (v: unknown) => v === true || (typeof v === 'string' && v !== 'no' && v !== '');

function readPlace(f: PlaceFeature) {
  const p = f.properties;
  const raw = (p.datasource?.raw ?? {}) as Record<string, unknown>;
  const cats = new Set(p.categories ?? []);
  const diet = (p.catering?.diet ?? {}) as Record<string, unknown>;
  const has = (cond: string, rawKey: string) => cats.has(cond) || [...cats].some(c => c.startsWith(cond + '.')) || truthy(diet[cond]) || truthy(raw[rawKey]);
  const vegan = has('vegan', 'diet:vegan');
  const dietOptions: AllergyKey[] = [];
  if (has('gluten_free', 'diet:gluten_free')) dietOptions.push('wheat');
  if (has('egg_free', 'diet:egg_free') || vegan) dietOptions.push('egg');
  if (has('soy_free', 'diet:soy_free')) dietOptions.push('soy');
  if (truthy(raw['diet:lactose_free']) || truthy(raw['diet:dairy_free']) || vegan) dietOptions.push('dairy');
  const fac = (p.facilities ?? {}) as Record<string, unknown>;
  return {
    dietOptions: [...new Set(dietOptions)],
    diet: { vegan, vegetarian: has('vegetarian', 'diet:vegetarian'), organic: has('organic', 'organic') },
    facilities: {
      changingTable: cats.has('amenity.toilet.changing_table') || truthy(raw.changing_table) || truthy(raw.diaper),
      highChair: truthy(raw.highchair),
      wheelchair: cats.has('wheelchair.yes') || truthy(fac.wheelchair) || raw.wheelchair === 'yes',
    },
    phone: p.contact?.phone ?? (typeof raw.phone === 'string' ? raw.phone : undefined),
    website: p.website && /^https?:\/\//.test(p.website) ? p.website : undefined,
    openingHours: p.opening_hours,
  };
}

export async function GET(req: NextRequest) {
  const key = geoapifyKey();
  if (!key) return Response.json({ error: 'Trip search is not configured yet.' }, { status: 503 });
  if (limited(req, 'stops', 10)) return Response.json({ error: 'Too many searches. Please wait a minute.' }, { status: 429 });

  const sp = req.nextUrl.searchParams;
  const olat = num(sp.get('olat'), -90, 90), olon = num(sp.get('olon'), -180, 180);
  const dlat = num(sp.get('dlat'), -90, 90), dlon = num(sp.get('dlon'), -180, 180);
  const detour = num(sp.get('detour'), 0, 30) ?? 10;
  const types = [...new Set((sp.get('types') ?? '').split(','))].filter((t): t is VenueType => (TYPES as string[]).includes(t));
  if (olat === null || olon === null || dlat === null || dlon === null || types.length === 0) {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const ck = [olat, olon, dlat, dlon].map(n => n.toFixed(3)).join(',') + `|${detour}|${[...types].sort().join(',')}`;
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.at < TTL) return Response.json(hit.body);

  const k = encodeURIComponent(key);
  try {
    const routeRes = await fetchJson(
      `https://api.geoapify.com/v1/routing?waypoints=${olat},${olon}|${dlat},${dlon}&mode=drive&type=balanced&units=metric&details=polyline6&apiKey=${k}`,
      { timeoutMs: 12000 },
    );
    const feat = routeRes.features?.[0];
    if (!feat) return Response.json({ error: 'No driving route found between those places.' }, { status: 422 });
    const km = feat.properties.distance / 1000;
    const durationSec: number = feat.properties.time;
    if (km > MAX_ROUTE_KM) {
      return Response.json({ error: `That trip is about ${Math.round(km * 0.621)} miles. For now BabyBites plans trips up to ${Math.round(MAX_ROUTE_KM * 0.621)} miles.` }, { status: 422 });
    }
    const polyline6: string | undefined = feat.properties.polyline6;

    // Route points with distance along the route, thinned to ~500.
    const coords: [number, number][] = feat.geometry.type === 'MultiLineString' ? feat.geometry.coordinates.flat() : feat.geometry.coordinates;
    const step = Math.max(1, Math.floor(coords.length / 500));
    const pts = coords.filter((_, i) => i % step === 0 || i === coords.length - 1);
    const cum: number[] = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + haversineKm(pts[i - 1][1], pts[i - 1][0], pts[i][1], pts[i][0]));
    const total = cum[cum.length - 1] || 1;

    // Corridor width from the detour budget: ~40 km/h off the highway, there and back.
    const bufferM = Math.round(Math.min(8000, Math.max(300, (detour / 60) * 40000 / 2)));
    const filter = polyline6
      ? { type: 'polyline', geometry: polyline6, encoding: 'polyline6', buffer: bufferM }
      : { type: 'polyline', geometry: { type: 'LineString', coordinates: pts }, buffer: bufferM };

    const settled = await Promise.allSettled(types.map(async t => {
      const d = await fetchJson(`https://api.geoapify.com/v2/places?apiKey=${k}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: CATEGORIES[t], conditions: ['named'], filter, limit: PER_TYPE_LIMIT, offset: 0 }),
        timeoutMs: 15000,
      });
      return { t, feats: (d.features ?? []) as PlaceFeature[] };
    }));

    const seen = new Set<string>();
    const stops: Stop[] = [];
    let failed = 0;
    for (const s of settled) {
      if (s.status === 'rejected') { failed++; continue; }
      for (const f of s.value.feats) {
        const p = f.properties;
        if (!p.name || seen.has(p.place_id)) continue;
        seen.add(p.place_id);
        let best = Infinity, bi = 0;
        for (let i = 0; i < pts.length; i++) {
          const d = haversineKm(p.lat, p.lon, pts[i][1], pts[i][0]);
          if (d < best) { best = d; bi = i; }
        }
        const frac = cum[bi] / total;
        const detourMin = best < 0.2 ? 0 : Math.max(1, Math.round((2 * best) / 40 * 60));
        if (detourMin > Math.max(detour, 1)) continue;
        stops.push({
          id: p.place_id, name: p.name, type: s.value.t, lat: p.lat, lon: p.lon,
          address: p.address_line2 ?? p.address_line1 ?? '',
          mile: Math.round(km * 0.621 * frac),
          offRouteMi: Math.round(best * 0.621 * 10) / 10,
          detourMin,
          etaMin: Math.round((durationSec / 60) * frac),
          ...readPlace(f),
        });
      }
    }
    if (failed === settled.length) throw new UpstreamError(502);
    stops.sort((a, b) => a.mile - b.mile || a.detourMin - b.detourMin);
    const body: StopsResponse = { distanceMi: Math.round(km * 0.621), durationMin: Math.round(durationSec / 60), stops, partial: failed > 0 };
    if (!body.partial) {
      if (cache.size > 200) cache.clear();
      cache.set(ck, { at: Date.now(), body });
    }
    return Response.json(body);
  } catch (e) {
    const status = e instanceof UpstreamError ? e.status : 0;
    const msg = status === 429 ? 'BabyBites has hit today\'s free map limit. Please try again tomorrow.'
      : status === 401 || status === 403 ? 'Trip search is not set up correctly. Please try again later.'
      : 'The map service is busy right now. Please try again in a moment.';
    return Response.json({ error: msg }, { status: 502 });
  }
}
