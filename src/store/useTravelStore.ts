import { useEffect, useState } from 'react';
import { DEFAULT_APP_SETTINGS, SEED_TRIPS, SEED_VIDEOS } from '../data/seedTrips';
import type {
  AnimationSpeed,
  AppSettings,
  RouteLeg,
  SavedVideo,
  Stop,
  TransportType,
  Trip,
} from '../types/travel';
import { createId, haversineKm, syncRouteLegsWithStops } from '../utils/geo';
import { fetchDestinationCoverImage } from '../utils/destinationPhoto';

const STORAGE_TRIPS_KEY = 'seyahat_rota_trips_v2';
const STORAGE_VIDEOS_KEY = 'seyahat_rota_videos_v2';
const LEGACY_STORAGE_SETTINGS_KEY = 'seyahat_rota_settings_v2';
const STORAGE_SETTINGS_KEY = 'seyahat_rota_settings_v3';

const loadTrips = (): Trip[] => {
  try {
    const raw = localStorage.getItem(STORAGE_TRIPS_KEY);
    if (!raw) return SEED_TRIPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_TRIPS;
  } catch {
    return SEED_TRIPS;
  }
};

const loadVideos = (): SavedVideo[] => {
  try {
    const raw = localStorage.getItem(STORAGE_VIDEOS_KEY);
    if (!raw) return SEED_VIDEOS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_VIDEOS;
  } catch {
    return SEED_VIDEOS;
  }
};

const SUPPORTED_LANGS = ['tr', 'en', 'ja', 'ko', 'de', 'fr', 'es'];

const loadSettings = (): AppSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_SETTINGS_KEY);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw);
        return {
          theme: 'system',
          language: SUPPORTED_LANGS.includes(legacyParsed?.language)
            ? legacyParsed.language
            : DEFAULT_APP_SETTINGS.language,
        };
      }
      return DEFAULT_APP_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme === 'light' || parsed?.theme === 'dark' || parsed?.theme === 'system'
        ? parsed.theme
        : 'system',
      language: SUPPORTED_LANGS.includes(parsed?.language) ? parsed.language : 'tr',
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
};

export function useTravelStore() {
  const [trips, setTrips] = useState<Trip[]>(loadTrips);
  const [videos, setVideos] = useState<SavedVideo[]>(loadVideos);
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [selectedTripId, setSelectedTripId] = useState<string>(() => {
    const initial = loadTrips();
    return initial[0]?.id ?? '';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(trips));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [trips]);

  useEffect(() => {
    try {
      // Do not persist temporary session blob URLs
      const serializable = videos.map(({ blobUrl: _blob, ...rest }) => rest);
      localStorage.setItem(STORAGE_VIDEOS_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage errors
    }
  }, [videos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };
    applyTheme();
    if (settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [settings.theme]);

  const selectedTrip = trips.find((t) => t.id === selectedTripId) ?? trips[0] ?? null;

  const createTrip = (payload: {
    name: string;
    coverImage?: string;
    startStop: Omit<Stop, 'id' | 'order' | 'photos'> & { photoDataUrl?: string };
    endStop: Omit<Stop, 'id' | 'order' | 'photos'> & { photoDataUrl?: string };
    extraStops?: (Omit<Stop, 'id' | 'order' | 'photos'> & {
      transport?: TransportType;
      vehicleColor?: string;
      photoDataUrl?: string;
    })[];
    transport: TransportType;
    vehicleColor: string;
    endTransport?: TransportType;
    endVehicleColor?: string;
  }) => {
    const rawStops = [
      { ...payload.startStop, legTransport: payload.transport, legColor: payload.vehicleColor },
      ...(payload.extraStops ?? []).map((st) => ({
        city: st.city,
        region: st.region,
        country: st.country,
        lat: st.lat,
        lon: st.lon,
        note: st.note,
        photoDataUrl: st.photoDataUrl,
        legTransport: st.transport ?? payload.transport,
        legColor: st.vehicleColor ?? payload.vehicleColor,
      })),
      {
        ...payload.endStop,
        legTransport: payload.endTransport ?? payload.transport,
        legColor: payload.endVehicleColor ?? payload.vehicleColor,
      },
    ];

    const builtStops: Stop[] = rawStops.map((st, idx) => ({
      id: createId('stop'),
      city: st.city,
      region: st.region,
      country: st.country,
      lat: st.lat,
      lon: st.lon,
      note: st.note,
      order: idx,
      photos: st.photoDataUrl
        ? [{ id: createId('photo'), dataUrl: st.photoDataUrl, caption: st.city }]
        : [],
    }));

    const builtLegs: RouteLeg[] = [];
    for (let i = 0; i < builtStops.length - 1; i++) {
      const from = builtStops[i];
      const to = builtStops[i + 1];
      const isLast = i === builtStops.length - 2;
      const chosenTransport = isLast && payload.endTransport ? payload.endTransport : rawStops[i].legTransport;
      const chosenColor = isLast && payload.endVehicleColor ? payload.endVehicleColor : rawStops[i].legColor;
      builtLegs.push({
        id: createId('leg'),
        fromStopId: from.id,
        toStopId: to.id,
        transport: chosenTransport,
        vehicleColor: chosenColor,
        distanceKm: haversineKm(from.lat, from.lon, to.lat, to.lon),
      });
    }

    const newTrip: Trip = {
      id: createId('trip'),
      name: payload.name.trim(),
      coverImage: payload.coverImage,
      defaultTransport: payload.transport,
      defaultVehicleColor: payload.vehicleColor,
      stops: builtStops,
      routes: builtLegs,
      updatedAt: new Date().toISOString(),
    };
    setTrips((prev) => [newTrip, ...prev]);
    setSelectedTripId(newTrip.id);

    // If no cover photo was provided, auto-fetch a real scenic/landmark image for the destination
    if (!payload.coverImage) {
      fetchDestinationCoverImage({
        city: payload.endStop.city,
        region: payload.endStop.region,
        country: payload.endStop.country,
      }).then((fetchedUrl) => {
        if (!fetchedUrl) return;
        setTrips((prev) =>
          prev.map((trip) =>
            trip.id === newTrip.id && !trip.coverImage
              ? { ...trip, coverImage: fetchedUrl, updatedAt: new Date().toISOString() }
              : trip
          )
        );
      });
    }

    return newTrip;
  };

  const updateTrip = (tripId: string, patch: Partial<Omit<Trip, 'id'>>) => {
    setTrips((prev) =>
      prev.map((trip) =>
        trip.id === tripId
          ? { ...trip, ...patch, updatedAt: new Date().toISOString() }
          : trip
      )
    );
  };

  const deleteTrip = (tripId: string) => {
    setTrips((prev) => {
      const next = prev.filter((t) => t.id !== tripId);
      if (selectedTripId === tripId) {
        setSelectedTripId(next[0]?.id ?? '');
      }
      return next;
    });
  };

  const addStop = (
    tripId: string,
    stopData: Omit<Stop, 'id' | 'order' | 'photos'> & { photos?: Stop['photos'] }
  ) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const newStop: Stop = {
          ...stopData,
          id: createId('stop'),
          order: trip.stops.length,
          photos: stopData.photos ?? [],
        };
        const nextStops = [...trip.stops, newStop];
        const nextRoutes = syncRouteLegsWithStops(
          nextStops,
          trip.routes,
          trip.defaultTransport,
          trip.defaultVehicleColor
        );
        return {
          ...trip,
          stops: nextStops,
          routes: nextRoutes,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const updateStop = (tripId: string, stopId: string, patch: Partial<Omit<Stop, 'id'>>) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const nextStops = trip.stops.map((s) => (s.id === stopId ? { ...s, ...patch } : s));
        const coordsChanged = patch.lat !== undefined || patch.lon !== undefined;
        const nextRoutes = coordsChanged
          ? syncRouteLegsWithStops(
              nextStops,
              trip.routes,
              trip.defaultTransport,
              trip.defaultVehicleColor
            )
          : trip.routes;
        return {
          ...trip,
          stops: nextStops,
          routes: nextRoutes,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const deleteStop = (tripId: string, stopId: string) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const nextStops = trip.stops
          .filter((s) => s.id !== stopId)
          .sort((a, b) => a.order - b.order)
          .map((s, idx) => ({ ...s, order: idx }));
        const nextRoutes = syncRouteLegsWithStops(
          nextStops,
          trip.routes,
          trip.defaultTransport,
          trip.defaultVehicleColor
        );
        return {
          ...trip,
          stops: nextStops,
          routes: nextRoutes,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const moveStop = (tripId: string, stopId: string, direction: 'up' | 'down') => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const sorted = [...trip.stops].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex((s) => s.id === stopId);
        if (idx === -1) return trip;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= sorted.length) return trip;
        const temp = sorted[idx];
        sorted[idx] = sorted[targetIdx];
        sorted[targetIdx] = temp;
        const reordered = sorted.map((s, i) => ({ ...s, order: i }));
        const nextRoutes = syncRouteLegsWithStops(
          reordered,
          trip.routes,
          trip.defaultTransport,
          trip.defaultVehicleColor
        );
        return {
          ...trip,
          stops: reordered,
          routes: nextRoutes,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const updateRouteLeg = (
    tripId: string,
    legId: string,
    patch: Partial<Omit<RouteLeg, 'id' | 'fromStopId' | 'toStopId'>>
  ) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        return {
          ...trip,
          routes: trip.routes.map((leg) => (leg.id === legId ? { ...leg, ...patch } : leg)),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const addSavedVideo = (video: Omit<SavedVideo, 'id' | 'createdAt'>) => {
    const newVideo: SavedVideo = {
      ...video,
      id: createId('vid'),
      createdAt: new Date().toISOString(),
    };
    setVideos((prev) => [newVideo, ...prev]);
    return newVideo;
  };

  const updateVideoSpeed = (videoId: string, speed: AnimationSpeed) => {
    setVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, speed } : v)));
  };

  const attachVideoBlob = (videoId: string, blobUrl: string, ext: string) => {
    setVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, blobUrl, ext } : v)));
  };

  const deleteVideo = (videoId: string) => {
    setVideos((prev) => {
      const target = prev.find((v) => v.id === videoId);
      if (target?.blobUrl) URL.revokeObjectURL(target.blobUrl);
      return prev.filter((v) => v.id !== videoId);
    });
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return {
    trips,
    videos,
    selectedTrip,
    selectedTripId,
    setSelectedTripId,
    settings,
    createTrip,
    updateTrip,
    deleteTrip,
    addStop,
    updateStop,
    deleteStop,
    moveStop,
    updateRouteLeg,
    addSavedVideo,
    updateVideoSpeed,
    attachVideoBlob,
    deleteVideo,
    updateSettings,
  };
}
