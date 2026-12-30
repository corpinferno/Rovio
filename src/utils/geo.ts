import type { RouteLeg, Stop, TransportType, Trip } from '../types/travel';
import { DEFAULT_VEHICLE_COLOR } from '../types/travel';

export const createId = (prefix: string): string => {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
};

export const haversineKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(1, Math.round(R * c));
};

export const syncRouteLegsWithStops = (
  stops: Stop[],
  existingRoutes: RouteLeg[],
  fallbackTransport?: TransportType,
  fallbackColor?: string
): RouteLeg[] => {
  const sorted = [...stops].sort((a, b) => a.order - b.order);
  const legs: RouteLeg[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const from = sorted[i];
    const to = sorted[i + 1];
    const existing = existingRoutes.find(
      (r) => r.fromStopId === from.id && r.toStopId === to.id
    );
    if (existing) {
      legs.push(existing);
    } else {
      const dist = haversineKm(from.lat, from.lon, to.lat, to.lon);
      legs.push({
        id: createId('leg'),
        fromStopId: from.id,
        toStopId: to.id,
        transport: fallbackTransport ?? (dist > 900 ? 'plane' : dist > 180 ? 'train' : 'car'),
        vehicleColor: fallbackColor ?? DEFAULT_VEHICLE_COLOR,
        distanceKm: dist,
      });
    }
  }
  return legs;
};

export const getTripStats = (trip: Trip) => {
  const uniqueCountries = new Set(
    trip.stops.map((s) => s.country.trim().toLowerCase()).filter(Boolean)
  );
  const totalKm = trip.routes.reduce(
    (sum, r) => sum + (Number.isFinite(r.distanceKm) ? r.distanceKm : 0),
    0
  );
  const totalPhotos = trip.stops.reduce((sum, s) => sum + s.photos.length, 0);
  return {
    cityCount: trip.stops.length,
    countryCount: uniqueCountries.size,
    totalKm,
    totalPhotos,
  };
};

export const getGlobalStats = (trips: Trip[]) => {
  const cities = new Set<string>();
  const countries = new Set<string>();
  let totalKm = 0;
  for (const trip of trips) {
    for (const stop of trip.stops) {
      if (stop.city.trim()) {
        cities.add(`${stop.city.trim().toLowerCase()}-${stop.country.trim().toLowerCase()}`);
      }
      if (stop.country.trim()) countries.add(stop.country.trim().toLowerCase());
    }
    for (const leg of trip.routes) {
      totalKm += Number.isFinite(leg.distanceKm) ? leg.distanceKm : 0;
    }
  }
  return {
    totalCities: cities.size,
    totalCountries: countries.size,
    totalKm,
    tripCount: trips.length,
  };
};

export const formatKm = (km: number): string => {
  return `${Math.round(km).toLocaleString('tr-TR')} km`;
};

export const sampleQuadraticCurve = (
  p0: [number, number],
  p2: [number, number],
  curveFactor: number,
  t: number
): { x: number; y: number; angleDeg: number } => {
  const dx = p2[0] - p0[0];
  const dy = p2[1] - p0[1];
  const dist = Math.hypot(dx, dy) || 1;
  const mx = (p0[0] + p2[0]) / 2;
  const my = (p0[1] + p2[1]) / 2;
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0.25) {
    nx = -nx;
    ny = -ny;
  }
  const offset = dist * curveFactor;
  const cx = mx + nx * offset;
  const cy = my + ny * offset;

  const inv = 1 - t;
  const x = inv * inv * p0[0] + 2 * inv * t * cx + t * t * p2[0];
  const y = inv * inv * p0[1] + 2 * inv * t * cy + t * t * p2[1];

  const tx = 2 * inv * (cx - p0[0]) + 2 * t * (p2[0] - cx);
  const ty = 2 * inv * (cy - p0[1]) + 2 * t * (p2[1] - cy);
  const angleDeg = (Math.atan2(ty, tx) * 180) / Math.PI;

  return { x, y, angleDeg };
};
