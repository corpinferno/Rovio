import type { Stop, StopPhoto, TransportType, Trip } from '../types/travel';
import { DEFAULT_VEHICLE_COLOR } from '../types/travel';

export interface ScenePhotoRef {
  photo: StopPhoto;
  city: string;
  country: string;
}

export interface SceneState {
  phase: 'intro' | 'travel' | 'dwell' | 'closing_list' | 'closing_stats';
  elapsedSec: number;
  totalDurationSec: number;
  cameraLon: number;
  cameraLat: number;
  cameraZoom: number;
  activeLegIndex: number;
  activeLegProgress: number;
  visitedStopIds: string[];
  focusedStop: Stop | null;
  activeTransport: TransportType | null;
  activeVehicleColor: string;
  /** Dynamic scale multiplier so vehicles visibly grow & shrink during motion */
  vehicleScale: number;
  motionPhase: number;
  activePhoto: (ScenePhotoRef & { alpha: number }) | null;
  /** Closing Part 1: progressive scrolling destination list */
  closingListAlpha: number;
  visibleDestinationCount: number;
  listScrollProgress: number;
  /** Closing Part 2: stats summary + fanned photo deck */
  closingStatsAlpha: number;
  deckProgress: number;
  completedKm: number;
}

const easeInOutCubic = (t: number): number => {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

const easeOutCubic = (t: number): number => {
  return 1 - (1 - t) ** 3;
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

interface TimelineSegment {
  kind: 'intro' | 'travel' | 'dwell' | 'closing_list' | 'closing_stats';
  startSec: number;
  endSec: number;
  legIndex?: number;
  stop?: Stop;
  photoIndex?: number;
}

const INTRO_SEC = 1.6;
const PHOTO_DWELL_SEC = 3.0;
const LIST_STEP_SEC = 0.55;
const LIST_HOLD_SEC = 3.0;
const CLOSING_STATS_SEC = 4.2;

function getLegTravelSec(distanceKm: number): number {
  const scaled = 2.8 + Math.min(1.6, Math.max(0, distanceKm / 4000));
  return Math.round(scaled * 10) / 10;
}

function buildTimeline(trip: Trip): { segments: TimelineSegment[]; totalSec: number } {
  const stops = [...trip.stops].sort((a, b) => a.order - b.order);
  const legs = trip.routes;
  const segments: TimelineSegment[] = [];
  let cursor = 0;

  const push = (kind: TimelineSegment['kind'], duration: number, extra?: Partial<TimelineSegment>) => {
    segments.push({ kind, startSec: cursor, endSec: cursor + duration, ...extra });
    cursor += duration;
  };

  push('intro', INTRO_SEC);

  if (stops.length === 1 && stops[0].photos.length > 0) {
    stops[0].photos.forEach((_, idx) => {
      push('dwell', PHOTO_DWELL_SEC, { stop: stops[0], photoIndex: idx });
    });
  } else {
    legs.forEach((leg, legIndex) => {
      const toStop = stops.find((s) => s.id === leg.toStopId) ?? stops[legIndex + 1];
      push('travel', getLegTravelSec(leg.distanceKm), { legIndex });
      if (toStop && toStop.photos.length > 0) {
        toStop.photos.forEach((_, photoIndex) => {
          push('dwell', PHOTO_DWELL_SEC, { legIndex, stop: toStop, photoIndex });
        });
      }
    });
  }

  // Closing Part 1: Reveal destinations one by one + 3.0s hold at the complete list
  const revealSec = Math.max(1.2, stops.length * LIST_STEP_SEC);
  push('closing_list', revealSec + LIST_HOLD_SEC);

  // Closing Part 2: Bold stats + fanned photo deck
  push('closing_stats', CLOSING_STATS_SEC);

  return { segments, totalSec: Math.max(8, cursor) };
}

/** Computes exact real-second video duration honoring 3s photo dwells and 3s list hold. */
export function computeTripVideoDurationSec(trip: Trip): number {
  return Math.round(buildTimeline(trip).totalSec * 10) / 10;
}

/** Collects all photos across a trip (stop photos first, then cover fallback). */
export function collectTripPhotos(trip: Trip): ScenePhotoRef[] {
  const stops = [...trip.stops].sort((a, b) => a.order - b.order);
  const refs: ScenePhotoRef[] = [];
  stops.forEach((stop) => {
    stop.photos.forEach((photo) => {
      refs.push({ photo, city: stop.city, country: stop.country });
    });
  });
  if (refs.length === 0 && trip.coverImage) {
    refs.push({
      photo: { id: 'cover_ref', dataUrl: trip.coverImage, caption: trip.name },
      city: stops[stops.length - 1]?.city ?? trip.name,
      country: stops[stops.length - 1]?.country ?? '',
    });
  }
  return refs;
}

export function computeTripBounds(stops: Stop[]) {
  if (stops.length === 0) {
    return { centerLon: 20, centerLat: 35, fitZoom: 1.4 };
  }
  const lons = stops.map((s) => s.lon);
  const lats = stops.map((s) => s.lat);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const centerLon = (minLon + maxLon) / 2;
  const centerLat = (minLat + maxLat) / 2;
  const span = Math.max(maxLon - minLon, (maxLat - minLat) * 1.45, 7);
  const fitZoom = Math.min(5.2, Math.max(1.35, 195 / span));
  return { centerLon, centerLat, fitZoom };
}

/**
 * Pure deterministic 9:16 animation scene calculator.
 * - Centers & zooms tightly on the moving vehicle during each leg
 * - Holds every stop photo for a full 3.0 seconds on arrival
 * - Ends with a scrolling destination list (held 3.0s) followed by stats + fanned photo deck
 */
export function computeSceneState(trip: Trip, progress: number): SceneState {
  const clamped = Math.max(0, Math.min(1, progress));
  const stops = [...trip.stops].sort((a, b) => a.order - b.order);
  const legs = trip.routes;
  const bounds = computeTripBounds(stops);
  const { segments, totalSec } = buildTimeline(trip);
  const elapsedSec = clamped * totalSec;
  const totalKm = legs.reduce((s, l) => s + l.distanceKm, 0);

  if (stops.length === 0) {
    return {
      phase: 'intro',
      elapsedSec,
      totalDurationSec: totalSec,
      cameraLon: 20,
      cameraLat: 30,
      cameraZoom: 1.2,
      activeLegIndex: -1,
      activeLegProgress: 0,
      visitedStopIds: [],
      focusedStop: null,
      activeTransport: null,
      activeVehicleColor: trip.defaultVehicleColor || DEFAULT_VEHICLE_COLOR,
      vehicleScale: 1,
      motionPhase: elapsedSec * 2.5,
      activePhoto: null,
      closingListAlpha: 0,
      visibleDestinationCount: 0,
      listScrollProgress: 0,
      closingStatsAlpha: 0,
      deckProgress: 0,
      completedKm: 0,
    };
  }

  const segment =
    segments.find((s) => elapsedSec >= s.startSec && elapsedSec < s.endSec) ??
    segments[segments.length - 1];
  const segDur = Math.max(0.001, segment.endSec - segment.startSec);
  const segT = Math.max(0, Math.min(1, (elapsedSec - segment.startSec) / segDur));

  // Intro: sweep from overview right into start stop A
  if (segment.kind === 'intro') {
    const t = easeInOutCubic(segT);
    const first = stops[0];
    const startZoom = Math.min(6.0, Math.max(2.6, bounds.fitZoom * 1.45));
    return {
      phase: 'intro',
      elapsedSec,
      totalDurationSec: totalSec,
      cameraLon: lerp(bounds.centerLon, first.lon, t),
      cameraLat: lerp(bounds.centerLat, first.lat, t),
      cameraZoom: lerp(Math.max(1.15, bounds.fitZoom * 0.78), startZoom, t),
      activeLegIndex: -1,
      activeLegProgress: 0,
      visitedStopIds: [first.id],
      focusedStop: first,
      activeTransport: legs[0]?.transport ?? trip.defaultTransport,
      activeVehicleColor: legs[0]?.vehicleColor ?? trip.defaultVehicleColor,
      vehicleScale: 0.95,
      motionPhase: elapsedSec * 3.0,
      activePhoto: null,
      closingListAlpha: 0,
      visibleDestinationCount: 0,
      listScrollProgress: 0,
      closingStatsAlpha: 0,
      deckProgress: 0,
      completedKm: 0,
    };
  }

  // Travel: tight centered zoom tracking the moving vehicle
  if (segment.kind === 'travel') {
    const legIndex = segment.legIndex ?? 0;
    const leg = legs[legIndex];
    const fromStop = stops.find((s) => s.id === leg.fromStopId) ?? stops[legIndex];
    const toStop = stops.find((s) => s.id === leg.toStopId) ?? stops[legIndex + 1] ?? fromStop;

    const easedTravel = easeInOutCubic(segT);
    const legSpan = Math.max(Math.abs(toStop.lon - fromStop.lon), Math.abs(toStop.lat - fromStop.lat), 2);
    // Zoom closely on the active moving vehicle so nearby major cities read clearly
    const followZoom = Math.min(6.8, Math.max(2.15, 190 / Math.max(legSpan * 0.9, 14)));
    const arcLift = Math.sin(segT * Math.PI);
    const pulse = Math.sin(segT * Math.PI * 8) * 0.08;
    const isPlane = leg.transport === 'plane';
    const vehicleScale = (isPlane ? 1.0 + arcLift * 0.85 : 1.05 + arcLift * 0.48) + pulse;

    const visitedIds = stops.slice(0, legIndex + 1).map((s) => s.id);
    const priorKm = legs.slice(0, legIndex).reduce((sum, item) => sum + item.distanceKm, 0);

    return {
      phase: 'travel',
      elapsedSec,
      totalDurationSec: totalSec,
      cameraLon: lerp(fromStop.lon, toStop.lon, easedTravel),
      cameraLat: lerp(fromStop.lat, toStop.lat, easedTravel),
      cameraZoom: lerp(Math.min(5.8, followZoom * 0.88), followZoom, Math.min(1, arcLift * 1.15)),
      activeLegIndex: legIndex,
      activeLegProgress: easedTravel,
      visitedStopIds: visitedIds,
      focusedStop: segT > 0.72 ? toStop : fromStop,
      activeTransport: leg.transport,
      activeVehicleColor: leg.vehicleColor || DEFAULT_VEHICLE_COLOR,
      vehicleScale,
      motionPhase: elapsedSec * 3.8,
      activePhoto: null,
      closingListAlpha: 0,
      visibleDestinationCount: 0,
      listScrollProgress: 0,
      closingStatsAlpha: 0,
      deckProgress: 0,
      completedKm: Math.round(priorKm + leg.distanceKm * easedTravel),
    };
  }

  // Dwell: full 3.0s photo card display on arrival at stop B, C, etc.
  if (segment.kind === 'dwell') {
    const legIndex = segment.legIndex ?? -1;
    const stop = segment.stop ?? stops[0];
    const photoIdx = segment.photoIndex ?? 0;
    const photo = stop.photos[photoIdx];
    const stopOrderIdx = stops.findIndex((s) => s.id === stop.id);
    const visitedIds = stops.slice(0, Math.max(1, stopOrderIdx + 1)).map((s) => s.id);
    const completedKm =
      legIndex >= 0
        ? legs.slice(0, legIndex + 1).reduce((sum, item) => sum + item.distanceKm, 0)
        : 0;

    // Crisp fast fade-in / fade-out so the photo is fully clear across nearly the entire 3s dwell
    const fadeSec = 0.25;
    const localElapsed = elapsedSec - segment.startSec;
    const localRemaining = segment.endSec - elapsedSec;
    const alpha = Math.min(1, localElapsed / fadeSec, localRemaining / fadeSec);

    return {
      phase: 'dwell',
      elapsedSec,
      totalDurationSec: totalSec,
      cameraLon: stop.lon,
      cameraLat: stop.lat,
      cameraZoom: Math.min(6.4, Math.max(3.6, bounds.fitZoom * 1.4)),
      activeLegIndex: legIndex,
      activeLegProgress: 1,
      visitedStopIds: visitedIds,
      focusedStop: stop,
      activeTransport: legIndex >= 0 ? legs[legIndex].transport : null,
      activeVehicleColor: legIndex >= 0 ? legs[legIndex].vehicleColor : trip.defaultVehicleColor,
      vehicleScale: 0.96,
      motionPhase: elapsedSec * 2.5,
      activePhoto: photo ? { photo, city: stop.city, country: stop.country, alpha } : null,
      closingListAlpha: 0,
      visibleDestinationCount: 0,
      listScrollProgress: 0,
      closingStatsAlpha: 0,
      deckProgress: 0,
      completedKm: Math.round(completedKm),
    };
  }

  // Closing Part 1: Scrolling vertical list of visited destinations + 3.0s hold at the end
  if (segment.kind === 'closing_list') {
    const localElapsed = elapsedSec - segment.startSec;
    const revealDuration = Math.max(1.2, stops.length * LIST_STEP_SEC);
    const revealRatio = Math.min(1, localElapsed / revealDuration);
    const visibleDestinationCount = Math.min(
      stops.length,
      Math.max(1, Math.ceil(revealRatio * stops.length))
    );
    const listFadeIn = Math.min(1, localElapsed / 0.35);
    const listFadeOut = Math.min(1, (segment.endSec - elapsedSec) / 0.35);
    const last = stops[stops.length - 1];
    const camT = easeInOutCubic(Math.min(1, localElapsed / Math.max(1.4, segDur * 0.55)));

    return {
      phase: 'closing_list',
      elapsedSec,
      totalDurationSec: totalSec,
      cameraLon: lerp(last.lon, bounds.centerLon, camT),
      cameraLat: lerp(last.lat, bounds.centerLat, camT),
      cameraZoom: lerp(Math.min(4.8, bounds.fitZoom * 1.25), bounds.fitZoom * 0.95, camT),
      activeLegIndex: legs.length - 1,
      activeLegProgress: 1,
      visitedStopIds: stops.map((s) => s.id),
      focusedStop: null,
      activeTransport: null,
      activeVehicleColor: trip.defaultVehicleColor,
      vehicleScale: 0.85,
      motionPhase: elapsedSec * 2,
      activePhoto: null,
      closingListAlpha: Math.min(listFadeIn, listFadeOut),
      visibleDestinationCount,
      listScrollProgress: easeOutCubic(revealRatio),
      closingStatsAlpha: 0,
      deckProgress: 0,
      completedKm: totalKm,
    };
  }

  // Closing Part 2: Bold stats (km, cities, countries) + fanned postcard photo deck underneath
  const statsFadeIn = Math.min(1, (elapsedSec - segment.startSec) / 0.45);
  const deckProgress = easeOutCubic(Math.min(1, Math.max(0, (elapsedSec - segment.startSec - 0.15) / 1.1)));

  return {
    phase: 'closing_stats',
    elapsedSec,
    totalDurationSec: totalSec,
    cameraLon: bounds.centerLon,
    cameraLat: bounds.centerLat,
    cameraZoom: bounds.fitZoom * 0.95,
    activeLegIndex: legs.length - 1,
    activeLegProgress: 1,
    visitedStopIds: stops.map((s) => s.id),
    focusedStop: null,
    activeTransport: null,
    activeVehicleColor: trip.defaultVehicleColor,
    vehicleScale: 0.85,
    motionPhase: elapsedSec * 2,
    activePhoto: null,
    closingListAlpha: 0,
    visibleDestinationCount: stops.length,
    listScrollProgress: 1,
    closingStatsAlpha: statsFadeIn,
    deckProgress,
    completedKm: totalKm,
  };
}
