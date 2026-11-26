/**
 * Geo helpers: urban/rural auto-classification (so users never have to self-identify),
 * and live nearby health facilities from OpenStreetMap's Overpass API.
 */

const UA = 'Vijayaa/1.0 (menstrual-health-companion; open-source)';

// Major Indian cities & towns treated as urban when only a place name is available.
const URBAN_PLACES = new Set(
  [
    'mumbai', 'delhi', 'new delhi', 'bengaluru', 'bangalore', 'hyderabad', 'ahmedabad', 'chennai', 'kolkata', 'surat', 'pune', 'jaipur',
    'lucknow', 'kanpur', 'nagpur', 'indore', 'thane', 'bhopal', 'visakhapatnam', 'patna', 'vadodara', 'ghaziabad', 'ludhiana', 'agra',
    'nashik', 'faridabad', 'meerut', 'rajkot', 'varanasi', 'srinagar', 'aurangabad', 'dhanbad', 'amritsar', 'navi mumbai', 'allahabad',
    'prayagraj', 'ranchi', 'howrah', 'coimbatore', 'jabalpur', 'gwalior', 'vijayawada', 'jodhpur', 'madurai', 'raipur', 'kota',
    'guwahati', 'chandigarh', 'solapur', 'bareilly', 'moradabad', 'mysuru', 'mysore', 'gurugram', 'gurgaon', 'aligarh', 'jalandhar',
    'tiruchirappalli', 'bhubaneswar', 'salem', 'warangal', 'thiruvananthapuram', 'noida', 'kochi', 'dehradun', 'udaipur', 'shimla',
    'gangtok', 'imphal', 'shillong', 'aizawl', 'kohima', 'itanagar', 'agartala', 'panaji', 'puducherry', 'jammu', 'mangaluru', 'nellore',
  ],
);

export type AreaType = 'URBAN' | 'RURAL' | 'UNKNOWN';

export interface GeoResult {
  areaType: AreaType;
  city: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  displayName: string | null;
  source: 'nominatim' | 'heuristic';
}

export function classifyByName(place: string | null | undefined): AreaType {
  if (!place) return 'UNKNOWN';
  const p = place.trim().toLowerCase();
  if (URBAN_PLACES.has(p)) return 'URBAN';
  if (/\b(village|gaon|gram|pur|khurd|kalan|tanda|wadi|palli)\b/.test(p)) return 'RURAL';
  return 'UNKNOWN';
}

interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  hamlet?: string;
  suburb?: string;
  city_district?: string;
  state_district?: string;
  county?: string;
  state?: string;
  postcode?: string;
}

/** Reverse-geocode coordinates and classify the area from OSM place types. */
export async function reverseGeocode(lat: number, lng: number): Promise<GeoResult> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1&accept-language=en`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`nominatim ${res.status}`);
    const data = (await res.json()) as { address?: NominatimAddress; display_name?: string; addresstype?: string };
    const a = data.address ?? {};
    let areaType: AreaType = 'UNKNOWN';
    if (a.city || URBAN_PLACES.has((a.town ?? '').toLowerCase())) areaType = 'URBAN';
    else if (a.village || a.hamlet) areaType = 'RURAL';
    else if (a.town) areaType = 'URBAN'; // census towns are classed urban in India
    return {
      areaType,
      city: a.city ?? a.town ?? a.village ?? a.hamlet ?? null,
      district: a.state_district ?? a.county ?? a.city_district ?? null,
      state: a.state ?? null,
      pincode: a.postcode ?? null,
      displayName: data.display_name ?? null,
      source: 'nominatim',
    };
  } catch {
    return { areaType: 'UNKNOWN', city: null, district: null, state: null, pincode: null, displayName: null, source: 'heuristic' };
  }
}

export interface NearbyPlace {
  id: string;
  name: string;
  kind: 'hospital' | 'clinic' | 'doctors' | 'pharmacy';
  lat: number;
  lng: number;
  phone: string | null;
  address: string | null;
  distanceKm: number;
  source: 'osm';
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)) * 10) / 10;
}

const cache = new Map<string, { at: number; data: NearbyPlace[] }>();
const CACHE_MS = 30 * 60 * 1000;

/** Live nearby hospitals / clinics / pharmacies from OpenStreetMap (cached 30 min per ~1 km cell). */
export async function overpassNearby(lat: number, lng: number, radiusKm = 8): Promise<NearbyPlace[]> {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)},${radiusKm}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

  const r = Math.min(radiusKm, 25) * 1000;
  const q = `[out:json][timeout:15];(nwr["amenity"~"^(hospital|clinic|doctors|pharmacy)$"](around:${r},${lat},${lng});nwr["healthcare"~"^(hospital|clinic|centre)$"](around:${r},${lat},${lng}););out center tags 120;`;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 16000);
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
      body: `data=${encodeURIComponent(q)}`,
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`overpass ${res.status}`);
    const data = (await res.json()) as {
      elements: { id: number; type: string; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[];
    };
    const seen = new Set<string>();
    const places: NearbyPlace[] = [];
    for (const e of data.elements) {
      const pLat = e.lat ?? e.center?.lat;
      const pLng = e.lon ?? e.center?.lon;
      const t = e.tags ?? {};
      if (pLat === undefined || pLng === undefined) continue;
      const name = t.name ?? t['name:en'];
      if (!name) continue;
      const dedupe = `${name.toLowerCase()}|${pLat.toFixed(3)}`;
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);
      const amenity = t.amenity ?? t.healthcare ?? 'clinic';
      const kind: NearbyPlace['kind'] = amenity === 'pharmacy' ? 'pharmacy' : amenity === 'hospital' ? 'hospital' : amenity === 'doctors' ? 'doctors' : 'clinic';
      places.push({
        id: `osm-${e.type}-${e.id}`,
        name,
        kind,
        lat: pLat,
        lng: pLng,
        phone: t.phone ?? t['contact:phone'] ?? null,
        address: [t['addr:street'], t['addr:city'] ?? t['addr:district'], t['addr:postcode']].filter(Boolean).join(', ') || null,
        distanceKm: haversineKm(lat, lng, pLat, pLng),
        source: 'osm',
      });
    }
    places.sort((a, b) => a.distanceKm - b.distanceKm);
    const out = places.slice(0, 80);
    cache.set(key, { at: Date.now(), data: out });
    return out;
  } catch {
    return hit?.data ?? [];
  }
}
