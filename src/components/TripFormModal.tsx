import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_VEHICLE_COLOR,
  TRANSPORT_TYPES,
  VEHICLE_COLORS,
  type Language,
  type TransportType,
  type Trip,
} from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';
import { createId } from '../utils/geo';
import { resizeImageFileToDataUrl } from '../utils/imageResize';
import type { PlaceOption } from '../utils/search';
import { PlaceSearchInput } from './PlaceSearchInput';
import {
  ColorPickerModal,
  StopControlsRow,
  VehiclePickerModal,
} from './StopPickerPopups';

interface PickedLocation {
  city: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
  photoDataUrl?: string;
}

interface StopEntryState {
  id: string;
  place: PlaceOption | null;
  vehicle: TransportType;
  vehicleLocked: boolean;
  color: string;
  colorLocked: boolean;
  photo?: string;
}

interface TripFormModalProps {
  initialTrip?: Trip | null;
  lang: Language;
  onCreate: (data: {
    name: string;
    coverImage?: string;
    startStop: PickedLocation;
    endStop: PickedLocation;
    extraStops?: (PickedLocation & { transport?: TransportType; vehicleColor?: string })[];
    transport: TransportType;
    vehicleColor: string;
    endTransport?: TransportType;
    endVehicleColor?: string;
  }) => void;
  onUpdate: (tripId: string, patch: Partial<Omit<Trip, 'id'>>) => void;
  onClose: () => void;
}

type ActivePicker = {
  target: 'start' | 'end' | string;
  kind: 'vehicle' | 'color';
};

export function TripFormModal({
  initialTrip,
  lang,
  onCreate,
  onUpdate,
  onClose,
}: TripFormModalProps) {
  const t = TRANSLATIONS[lang];
  const isEditing = Boolean(initialTrip);

  const [name, setName] = useState(initialTrip?.name ?? '');
  const [coverImage, setCoverImage] = useState<string | undefined>(initialTrip?.coverImage);

  // Start location + cycling vehicle/color + optional stop photo
  const [startPlace, setStartPlace] = useState<PlaceOption | null>(
    initialTrip?.stops[0]
      ? {
          name: initialTrip.stops[0].city,
          region: initialTrip.stops[0].region ?? '',
          country: initialTrip.stops[0].country,
          lat: initialTrip.stops[0].lat,
          lon: initialTrip.stops[0].lon,
        }
      : { name: 'İstanbul', region: 'Marmara', country: 'Türkiye', lat: 41.0082, lon: 28.9784 }
  );
  const [startVehicle, setStartVehicle] = useState<TransportType>(
    initialTrip?.defaultTransport ?? 'car'
  );
  const [startVehicleLocked, setStartVehicleLocked] = useState(isEditing);
  const [startColor, setStartColor] = useState<string>(
    initialTrip?.defaultVehicleColor ?? DEFAULT_VEHICLE_COLOR
  );
  const [startColorLocked, setStartColorLocked] = useState(isEditing);
  const [startPhoto, setStartPhoto] = useState<string | undefined>(undefined);

  // End location + cycling vehicle/color + optional stop photo
  const [endPlace, setEndPlace] = useState<PlaceOption | null>(
    initialTrip && initialTrip.stops.length > 1
      ? {
          name: initialTrip.stops[initialTrip.stops.length - 1].city,
          region: initialTrip.stops[initialTrip.stops.length - 1].region ?? '',
          country: initialTrip.stops[initialTrip.stops.length - 1].country,
          lat: initialTrip.stops[initialTrip.stops.length - 1].lat,
          lon: initialTrip.stops[initialTrip.stops.length - 1].lon,
        }
      : null
  );
  const [endVehicle, setEndVehicle] = useState<TransportType>('plane');
  const [endVehicleLocked, setEndVehicleLocked] = useState(false);
  const [endColor, setEndColor] = useState<string>(VEHICLE_COLORS[5].hex);
  const [endColorLocked, setEndColorLocked] = useState(false);
  const [endPhoto, setEndPhoto] = useState<string | undefined>(undefined);

  // Intermediate reorderable stops ("Durak")
  const [extraStops, setExtraStops] = useState<StopEntryState[]>([]);

  // Animated cycle tick for unlocked vehicle & color buttons
  const [cycleTick, setCycleTick] = useState(0);
  const [activePicker, setActivePicker] = useState<ActivePicker | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCycleTick((n) => n + 1);
    }, 950);
    return () => window.clearInterval(timer);
  }, []);

  const getShownVehicle = (locked: boolean, value: TransportType, offset = 0): TransportType => {
    if (locked) return value;
    return TRANSPORT_TYPES[(cycleTick + offset) % TRANSPORT_TYPES.length].id;
  };

  const getShownColor = (locked: boolean, value: string, offset = 0): string => {
    if (locked) return value;
    return VEHICLE_COLORS[(cycleTick + offset) % VEHICLE_COLORS.length].hex;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 'balanced');
      setCoverImage(dataUrl);
    } catch {
      setError('Fotoğraf yüklenemedi.');
    }
    e.target.value = '';
  };

  const handleAddExtraStop = () => {
    if (endPlace) {
      setExtraStops((prev) => [
        ...prev,
        {
          id: createId('draft_stop'),
          place: endPlace,
          vehicle: endVehicle,
          vehicleLocked: endVehicleLocked,
          color: endColor,
          colorLocked: endColorLocked,
          photo: endPhoto,
        },
      ]);
      setEndPlace(null);
      setEndVehicle(TRANSPORT_TYPES[(extraStops.length + 1) % TRANSPORT_TYPES.length].id);
      setEndVehicleLocked(false);
      setEndColor(VEHICLE_COLORS[(extraStops.length + 3) % VEHICLE_COLORS.length].hex);
      setEndColorLocked(false);
      setEndPhoto(undefined);
      return;
    }

    setExtraStops((prev) => [
      ...prev,
      {
        id: createId('draft_stop'),
        place: null,
        vehicle: TRANSPORT_TYPES[prev.length % TRANSPORT_TYPES.length].id,
        vehicleLocked: false,
        color: VEHICLE_COLORS[(prev.length + 2) % VEHICLE_COLORS.length].hex,
        colorLocked: false,
      },
    ]);
  };

  const moveExtraStop = (index: number, direction: 'up' | 'down') => {
    setExtraStops((prev) => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const updateExtraStop = (id: string, patch: Partial<StopEntryState>) => {
    setExtraStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeExtraStop = (id: string) => {
    setExtraStops((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSelectVehicle = (type: TransportType) => {
    if (!activePicker) return;
    if (activePicker.target === 'start') {
      setStartVehicle(type);
      setStartVehicleLocked(true);
    } else if (activePicker.target === 'end') {
      setEndVehicle(type);
      setEndVehicleLocked(true);
    } else {
      updateExtraStop(activePicker.target, { vehicle: type, vehicleLocked: true });
    }
    setActivePicker(null);
  };

  const handleSelectColor = (hex: string) => {
    if (!activePicker) return;
    if (activePicker.target === 'start') {
      setStartColor(hex);
      setStartColorLocked(true);
    } else if (activePicker.target === 'end') {
      setEndColor(hex);
      setEndColorLocked(true);
    } else {
      updateExtraStop(activePicker.target, { color: hex, colorLocked: true });
    }
  };

  const getPickerCurrentState = () => {
    if (!activePicker) return { vehicle: startVehicle, color: startColor };
    if (activePicker.target === 'start') return { vehicle: startVehicle, color: startColor };
    if (activePicker.target === 'end') return { vehicle: endVehicle, color: endColor };
    const found = extraStops.find((s) => s.id === activePicker.target);
    return {
      vehicle: found?.vehicle ?? startVehicle,
      color: found?.color ?? startColor,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.tripModal.errorName);
      return;
    }
    if (isEditing && initialTrip) {
      onUpdate(initialTrip.id, {
        name: name.trim(),
        coverImage,
        defaultTransport: startVehicle,
        defaultVehicleColor: startColor,
      });
      return;
    }
    if (!startPlace || !endPlace) {
      setError(t.tripModal.errorLocations);
      return;
    }

    const validExtras = extraStops
      .filter((s) => s.place !== null)
      .map((s) => ({
        city: s.place!.name,
        region: s.place!.region || undefined,
        country: s.place!.country,
        lat: s.place!.lat,
        lon: s.place!.lon,
        photoDataUrl: s.photo,
        transport: s.vehicle,
        vehicleColor: s.color,
      }));

    onCreate({
      name: name.trim(),
      coverImage,
      startStop: {
        city: startPlace.name,
        region: startPlace.region || undefined,
        country: startPlace.country,
        lat: startPlace.lat,
        lon: startPlace.lon,
        photoDataUrl: startPhoto,
      },
      endStop: {
        city: endPlace.name,
        region: endPlace.region || undefined,
        country: endPlace.country,
        lat: endPlace.lat,
        lon: endPlace.lon,
        photoDataUrl: endPhoto,
      },
      extraStops: validExtras,
      transport: startVehicle,
      vehicleColor: startColor,
      endTransport: endVehicle,
      endVehicleColor: endColor,
    });
  };

  const pickerState = getPickerCurrentState();
  const stopHeading = t.common.stop.charAt(0).toUpperCase() + t.common.stop.slice(1);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:bg-[#0D1E38]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0B1D3A] dark:text-[#F0F5FC]">
            {isEditing ? t.tripModal.editTitle : t.tripModal.newTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#4D607D] hover:bg-slate-100 dark:text-[#A3B8D6] dark:hover:bg-[#16325C]"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Trip Name */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
              {t.tripModal.nameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder={t.tripModal.namePlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm text-[#0B1D3A] outline-none focus:border-[#0B1D3A] dark:border-[#1B3358] dark:text-[#F0F5FC] dark:focus:border-[#FF6B3D]"
            />
          </div>

          {/* Cover Photo Add / Change / Remove */}
          <div>
            <span className="mb-1.5 block text-sm font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
              {t.tripModal.coverLabel}
            </span>
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 p-3 dark:border-[#1B3358]">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt={name || 'Cover'}
                  referrerPolicy="no-referrer"
                  className="h-16 w-24 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-16 w-24 items-center justify-center rounded-xl bg-[#EDF2F8] text-[#4D607D] dark:bg-[#102442] dark:text-[#A3B8D6]">
                  <ImagePlus className="h-5 w-5" />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#EDF2F8] px-3.5 py-2 text-xs font-semibold text-[#0B1D3A] hover:bg-slate-200 dark:bg-[#132B4F] dark:text-[#F0F5FC]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {coverImage ? t.tripModal.changeCover : t.tripModal.pickCover}
                  <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                </label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage(undefined)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.tripModal.removeCover}
                  </button>
                )}
              </div>
            </div>
          </div>

          {!isEditing ? (
            <div className="space-y-3">
              {/* Start Location + centered Vehicle / Color / Photo row */}
              <div className="rounded-2xl border border-slate-200/90 bg-[#F6F9FC] p-3.5 dark:border-[#1B3358] dark:bg-[#09182E]">
                <PlaceSearchInput
                  label={t.tripModal.startLocation}
                  value={startPlace}
                  lang={lang}
                  placeholder="Kdz. Ereğli, Zonguldak, Türkiye"
                  onChange={(place) => {
                    setStartPlace(place);
                    setError('');
                  }}
                />
                <StopControlsRow
                  lang={lang}
                  vehicle={getShownVehicle(startVehicleLocked, startVehicle, 0)}
                  vehicleLocked={startVehicleLocked}
                  color={getShownColor(startColorLocked, startColor, 0)}
                  photoUrl={startPhoto}
                  onOpenVehiclePicker={() => setActivePicker({ target: 'start', kind: 'vehicle' })}
                  onOpenColorPicker={() => setActivePicker({ target: 'start', kind: 'color' })}
                  onPhotoChange={setStartPhoto}
                  onPhotoError={setError}
                />
              </div>

              {/* Intermediate Reorderable Stops ("Durak") */}
              {extraStops.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="rounded-2xl border border-slate-200/90 bg-[#F6F9FC] p-3.5 dark:border-[#1B3358] dark:bg-[#09182E]"
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B1D3A] dark:text-[#F0F5FC]">
                      {stopHeading}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveExtraStop(idx, 'up')}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4D607D] hover:bg-white disabled:opacity-30 dark:text-[#A3B8D6] dark:hover:bg-[#132B4F]"
                        aria-label="Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === extraStops.length - 1}
                        onClick={() => moveExtraStop(idx, 'down')}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4D607D] hover:bg-white disabled:opacity-30 dark:text-[#A3B8D6] dark:hover:bg-[#132B4F]"
                        aria-label="Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExtraStop(stop.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400"
                        aria-label={t.common.remove}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <PlaceSearchInput
                    label=""
                    value={stop.place}
                    lang={lang}
                    placeholder="Kdz. Ereğli, Zonguldak, Türkiye"
                    onChange={(place) => updateExtraStop(stop.id, { place })}
                  />
                  <StopControlsRow
                    lang={lang}
                    vehicle={getShownVehicle(stop.vehicleLocked, stop.vehicle, idx + 4)}
                    vehicleLocked={stop.vehicleLocked}
                    color={getShownColor(stop.colorLocked, stop.color, idx + 4)}
                    photoUrl={stop.photo}
                    onOpenVehiclePicker={() => setActivePicker({ target: stop.id, kind: 'vehicle' })}
                    onOpenColorPicker={() => setActivePicker({ target: stop.id, kind: 'color' })}
                    onPhotoChange={(photo) => updateExtraStop(stop.id, { photo })}
                    onPhotoError={setError}
                  />
                </div>
              ))}

              {/* End Location (always last) + centered Vehicle / Color / Photo row */}
              <div className="rounded-2xl border border-slate-200/90 bg-[#F6F9FC] p-3.5 dark:border-[#1B3358] dark:bg-[#09182E]">
                <PlaceSearchInput
                  label={t.tripModal.endLocation}
                  value={endPlace}
                  lang={lang}
                  placeholder="Kdz. Ereğli, Zonguldak, Türkiye"
                  onChange={(place) => {
                    setEndPlace(place);
                    setError('');
                  }}
                />
                <StopControlsRow
                  lang={lang}
                  vehicle={getShownVehicle(endVehicleLocked, endVehicle, 2)}
                  vehicleLocked={endVehicleLocked}
                  color={getShownColor(endColorLocked, endColor, 2)}
                  photoUrl={endPhoto}
                  onOpenVehiclePicker={() => setActivePicker({ target: 'end', kind: 'vehicle' })}
                  onOpenColorPicker={() => setActivePicker({ target: 'end', kind: 'color' })}
                  onPhotoChange={setEndPhoto}
                  onPhotoError={setError}
                />
              </div>

              {/* Add Stop Button */}
              <button
                type="button"
                onClick={handleAddExtraStop}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0B1D3A]/20 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#0B1D3A] transition-colors hover:border-[#F2542D] hover:text-[#F2542D] dark:border-[#294978] dark:text-[#F0F5FC] dark:hover:border-[#FF6B3D] dark:hover:text-[#FF7E52]"
              >
                <Plus className="h-4 w-4" />
                {t.trips.addStop}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/90 bg-[#F6F9FC] p-3.5 dark:border-[#1B3358] dark:bg-[#09182E]">
              <span className="block text-center text-xs font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
                {t.tripModal.stepVehicle}
              </span>
              <StopControlsRow
                lang={lang}
                vehicle={getShownVehicle(startVehicleLocked, startVehicle, 0)}
                vehicleLocked={startVehicleLocked}
                color={getShownColor(startColorLocked, startColor, 0)}
                onOpenVehiclePicker={() => setActivePicker({ target: 'start', kind: 'vehicle' })}
                onOpenColorPicker={() => setActivePicker({ target: 'start', kind: 'color' })}
                onPhotoChange={() => {}}
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#4D607D] hover:bg-slate-100 dark:text-[#A3B8D6] dark:hover:bg-[#16325C]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#0B1D3A] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#142F59] dark:bg-[#F2542D] dark:hover:bg-[#DC4824]"
            >
              {isEditing ? t.common.save : t.common.create}
            </button>
          </div>
        </form>
      </div>

      {activePicker?.kind === 'vehicle' && (
        <VehiclePickerModal
          lang={lang}
          selectedVehicle={pickerState.vehicle}
          onSelect={handleSelectVehicle}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker?.kind === 'color' && (
        <ColorPickerModal
          lang={lang}
          vehicle={pickerState.vehicle}
          selectedColor={pickerState.color}
          onSelect={handleSelectColor}
          onClose={() => setActivePicker(null)}
        />
      )}
    </div>
  );
}
