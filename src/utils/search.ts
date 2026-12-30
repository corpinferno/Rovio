import type { Language } from '../types/travel';

export interface PlaceOption {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}

/**
 * Normalizes Turkish & accented Latin characters so queries like
 * "istanbul", "İstanbul", "izmir", "kdz eregli", "kdz. ereğli" always match.
 */
export function normalizeSearchText(input: string): string {
  return input
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,\-_/()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function matchPlacesOffline(places: PlaceOption[], query: string, limit = 8): PlaceOption[] {
  const norm = normalizeSearchText(query);
  if (!norm) return [];

  const tokens = norm.split(' ').filter(Boolean);
  const scored: { place: PlaceOption; score: number }[] = [];

  for (const place of places) {
    const nameN = normalizeSearchText(place.name);
    const regionN = normalizeSearchText(place.region);
    const countryN = normalizeSearchText(place.country);
    const full = `${nameN} ${regionN} ${countryN}`;

    if (!tokens.every((tok) => full.includes(tok))) continue;

    let score = 0;
    if (nameN === norm) score += 100;
    else if (nameN.startsWith(norm)) score += 60;
    else if (nameN.includes(norm)) score += 35;
    if (regionN.startsWith(norm)) score += 25;
    else if (regionN.includes(norm)) score += 10;
    if (countryN.startsWith(norm)) score += 8;

    scored.push({ place, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.place);
}

interface NominatimItem {
  name?: string;
  display_name?: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    suburb?: string;
    city_district?: string;
    county?: string;
    state_district?: string;
    province?: string;
    state?: string;
    region?: string;
    country?: string;
  };
}

/**
 * Free OpenStreetMap Nominatim lookup (no API key, no device GPS).
 * Extracts hierarchical Place -> Province/State/Prefecture -> Country globally.
 */
export async function searchPlacesOnline(
  query: string,
  lang: Language,
  signal?: AbortSignal
): Promise<PlaceOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const acceptLang = lang === 'en' ? 'en' : `${lang},en`;
  const url =
    `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8` +
    `&accept-language=${encodeURIComponent(acceptLang)}` +
    `&q=${encodeURIComponent(trimmed)}`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as NominatimItem[];
  if (!Array.isArray(data)) return [];

  const seen = new Set<string>();
  const results: PlaceOption[] = [];

  for (const item of data) {
    const addr = item.address ?? {};
    const name = (
      item.name ||
      addr.town ||
      addr.city_district ||
      addr.suburb ||
      addr.village ||
      addr.city ||
      addr.municipality ||
      addr.county ||
      addr.state ||
      ''
    ).trim();

    const country = (addr.country || '').trim();

    // Pick the clearest higher administrative level (il / eyalet / prefektörlük)
    const candidateRegions = [
      addr.province,
      addr.state,
      addr.city,
      addr.county,
      addr.state_district,
      addr.region,
    ]
      .map((v) => (v || '').trim())
      .filter(Boolean);

    const region =
      candidateRegions.find(
        (r) =>
          normalizeSearchText(r) !== normalizeSearchText(name) &&
          normalizeSearchText(r) !== normalizeSearchText(country)
      ) || '';

    if (!name || !country) continue;

    const lat = Math.round(Number(item.lat) * 10000) / 10000;
    const lon = Math.round(Number(item.lon) * 10000) / 10000;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const dedupeKey = `${normalizeSearchText(name)}|${normalizeSearchText(region)}|${normalizeSearchText(country)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    results.push({ name, region, country, lat, lon });
  }

  return results;
}
