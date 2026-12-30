import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Clapperboard,
  Edit3,
  Eye,
  ImagePlus,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  type Language,
  type RouteLeg,
  type SavedVideo,
  type Stop,
  type StopPhoto,
  type TransportType,
  type Trip,
} from '../types/travel';
import { getVehicleLabel, TRANSLATIONS } from '../i18n/translations';
import { createId, formatKm, getTripStats } from '../utils/geo';
import { resizeImageFileToDataUrl } from '../utils/imageResize';
import { computeTripVideoDurationSec } from '../engine/sceneEngine';
import { exportTripVideo9x16 } from '../utils/videoExporter';
import { TransportIcon } from '../components/TransportIcon';
import { PlaceSearchInput } from '../components/PlaceSearchInput';
import {
  ColorPickerModal,
  StopControlsRow,
  VehiclePickerModal,
} from '../components/StopPickerPopups';
import { TripFormModal } from '../components/TripFormModal';
import { StopModal } from '../components/StopModal';
import { TripPreviewModal } from '../components/TripPreviewModal';
import { LiveTripPreviewCard } from '../components/LiveTripPreviewCard';

interface TripsScreenProps {
  trips: Trip[];
  selectedTrip: Trip | null;
  theme: 'light' | 'dark';
  lang: Language;
  startInDetail?: boolean;
  onDetailShown?: () => void;
  onSelectTrip: (tripId: string) => void;
  onCreateTrip: (data: {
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
  }) => Trip;
  onUpdateTrip: (tripId: string, patch: Partial<Omit<Trip, 'id'>>) => void;
  onDeleteTrip: (tripId: string) => void;
  onAddStop: (
    tripId: string,
    data: {
      city: string;
      region?: string;
      country: string;
      lat: number;
      lon: number;
      note?: string;
      photos: StopPhoto[];
    }
  ) => void;
  onUpdateStop: (tripId: string, stopId: string, patch: Partial<Omit<Stop, 'id'>>) => void;
  onDeleteStop: (tripId: string, stopId: string) => void;
  onMoveStop: (tripId: string, stopId: string, direction: 'up' | 'down') => void;
  onUpdateRouteLeg: (
    tripId: string,
    legId: string,
    patch: Partial<Omit<RouteLeg, 'id' | 'fromStopId' | 'toStopId'>>
  ) => void;
  onSaveVideo: (video: Omit<SavedVideo, 'id' | 'createdAt'>) => SavedVideo;
  onGoToVideos: () => void;
}

export function TripsScreen({
  trips,
  selectedTrip,
  theme,
  lang,
  startInDetail = false,
  onDetailShown,
  onSelectTrip,
  onCreateTrip,
  onUpdateTrip,
  onDeleteTrip,
  onAddStop,
  onUpdateStop,
  onDeleteStop,
  onMoveStop,
  onUpdateRouteLeg,
  onSaveVideo,
  onGoToVideos,
}: TripsScreenProps) {
  const t = TRANSLATIONS[lang];
  const [viewingDetail, setViewingDetail] = useState(startInDetail);
  const [showTripModal, setShowTripModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [showStopModal, setShowStopModal] = useState(false);
  const [editingStop, setEditingStop] = useState<Stop | null>(null);
  const [previewTrip, setPreviewTrip] = useState<Trip | null>(null);
  const [activeLegPicker, setActiveLegPicker] = useState<{
    legId: string;
    kind: 'vehicle' | 'color';
  } | null>(null);

  const [isRendering, setIsRendering] = useState(false);
  const [renderPct, setRenderPct] = useState(0);
  const [renderDone, setRenderDone] = useState(false);
  const cancelRef = useRef(false);

  useEffect(() => {
    if (startInDetail) {
      setViewingDetail(true);
      onDetailShown?.();
    }
  }, [startInDetail, onDetailShown]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [viewingDetail, selectedTrip?.id]);

  const handleQuickCoverChange = async (
    tripId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 'balanced');
      onUpdateTrip(tripId, { coverImage: dataUrl });
    } catch {
      // Ignore invalid image silently
    }
    e.target.value = '';
  };

  const handleGenerateVideo = async (trip: Trip) => {
    cancelRef.current = false;
    setRenderDone(false);
    setRenderPct(0);
    setIsRendering(true);

    const stats = getTripStats(trip);
    const dynamicDuration = computeTripVideoDurationSec(trip);
    try {
      const exported = await exportTripVideo9x16({
        trip,
        durationSec: dynamicDuration,
        speed: 1,
        theme,
        lang,
        onProgress: (pct) => setRenderPct(pct),
        shouldCancel: () => cancelRef.current,
      });

      if (!cancelRef.current && exported) {
        onSaveVideo({
          tripId: trip.id,
          tripName: trip.name,
          coverImage: trip.coverImage,
          speed: 1,
          durationSec: dynamicDuration,
          cityCount: stats.cityCount,
          countryCount: stats.countryCount,
          totalKm: stats.totalKm,
          blobUrl: exported.url,
          ext: exported.ext,
        });
        setRenderDone(true);
      }
    } catch {
      // Fallback: save metadata entry so user can still watch live animation in Videolarım
      if (!cancelRef.current) {
        onSaveVideo({
          tripId: trip.id,
          tripName: trip.name,
          coverImage: trip.coverImage,
          speed: 1,
          durationSec: dynamicDuration,
          cityCount: stats.cityCount,
          countryCount: stats.countryCount,
          totalKm: stats.totalKm,
        });
        setRenderDone(true);
      }
    } finally {
      setIsRendering(false);
    }
  };

  // Detail & Editor View
  if (viewingDetail && selectedTrip) {
    const stops = [...selectedTrip.stops].sort((a, b) => a.order - b.order);
    const tStats = getTripStats(selectedTrip);

    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setViewingDetail(false);
              setRenderDone(false);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#4D607D] hover:text-[#0B1D3A] dark:text-[#A3B8D6] dark:hover:text-[#F0F5FC]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.trips.backToAll}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewTrip(selectedTrip)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1D3A] hover:bg-[#EAF4F5] dark:border-[#1E3B68] dark:bg-[#0D1E38] dark:text-[#FF6B3D]"
            >
              <Eye className="h-4 w-4" />
              {t.common.preview}
            </button>
            <button
              type="button"
              disabled={isRendering || stops.length < 2}
              onClick={() => handleGenerateVideo(selectedTrip)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#F2542D] hover:bg-[#DC4824] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.01] disabled:opacity-50"
            >
              <Clapperboard className="h-4 w-4" />
              {t.trips.createVideo}
            </button>
          </div>
        </div>

        {/* Rendering Progress Banner */}
        {isRendering && (
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1E38]">
            <div className="flex items-center justify-between text-xs font-medium text-[#0B1D3A] dark:text-[#F0F5FC]">
              <span>{t.trips.renderingVideo}</span>
              <span className="font-mono tabular-nums">%{renderPct}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#071324]">
              <div
                className="h-full bg-[#F2542D] transition-all duration-150"
                style={{ width: `${renderPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                cancelRef.current = true;
                setIsRendering(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4D607D] hover:text-[#0B1D3A] dark:text-[#A3B8D6]"
            >
              <Square className="h-3 w-3" />
              {t.common.cancel}
            </button>
          </div>
        )}

        {/* Render Success Notice */}
        {renderDone && !isRendering && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#E8EFF8] p-4 dark:bg-[#12294B]">
            <div>
              <p className="text-sm font-semibold text-[#0B1D3A] dark:text-[#FF6B3D]">
                {t.trips.videoReadyTitle}
              </p>
              <p className="text-xs text-[#31555A] dark:text-[#9FC6CC]">
                {t.trips.videoReadyDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToVideos}
              className="min-h-[40px] rounded-xl bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white dark:bg-[#FF6B3D] dark:text-white"
            >
              {t.trips.goToVideos}
            </button>
          </div>
        )}

        {/* Cover Card with Direct Add / Change / Remove Controls */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1E38]">
          <div className="relative h-48 w-full bg-[#E8EFF8] sm:h-56 dark:bg-[#1B2B32]">
            {selectedTrip.coverImage ? (
              <img
                src={selectedTrip.coverImage}
                alt={selectedTrip.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-[#4D607D] dark:text-[#A3B8D6]">
                {selectedTrip.name}
              </div>
            )}
            <div className="absolute right-3 bottom-3 flex gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-black/65 px-3 py-2 text-xs font-medium text-white backdrop-blur hover:bg-black/80">
                <ImagePlus className="h-3.5 w-3.5" />
                {selectedTrip.coverImage ? t.common.change : t.common.add}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleQuickCoverChange(selectedTrip.id, e)}
                />
              </label>
              {selectedTrip.coverImage && (
                <button
                  type="button"
                  onClick={() => onUpdateTrip(selectedTrip.id, { coverImage: undefined })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-black/65 px-3 py-2 text-xs font-medium text-white backdrop-blur hover:bg-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.common.remove}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h1 className="text-2xl font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
                {selectedTrip.name}
              </h1>
              <p className="mt-1 text-sm text-[#4D607D] tabular-nums dark:text-[#A3B8D6]">
                {tStats.cityCount} {t.common.cities} · {tStats.countryCount}{' '}
                {t.common.countries} · {formatKm(tStats.totalKm)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingTrip(selectedTrip);
                  setShowTripModal(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-[#0B1D3A] hover:bg-slate-50 dark:border-slate-700 dark:text-[#F0F5FC]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {t.common.edit}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteTrip(selectedTrip.id);
                  setViewingDetail(false);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>

        {/* Responsive 2-column Editor: Stops & Routes on left, Live Auto-Updating 9:16 Preview on right */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <h2 className="text-lg font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
              {t.trips.stopsAndRoutes}
            </h2>

            {stops.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#0D1E38]">
                <p className="text-sm font-medium text-[#0B1D3A] dark:text-[#F0F5FC]">
                  {t.trips.emptyStops}
                </p>
                <p className="mt-1 text-xs text-[#4D607D] dark:text-[#A3B8D6]">
                  {t.trips.emptyStopsDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {stops.map((stop, idx) => {
                  const isFirst = idx === 0;
                  const isLast = idx === stops.length - 1 && stops.length > 1;
                  const stopHeading = t.common.stop.charAt(0).toUpperCase() + t.common.stop.slice(1);
                  const cardTitle = isFirst
                    ? t.tripModal.startLocation
                    : isLast
                      ? t.tripModal.endLocation
                      : stopHeading;

                  const linkedLeg = isLast
                    ? selectedTrip.routes.find((r) => r.toStopId === stop.id)
                    : selectedTrip.routes.find((r) => r.fromStopId === stop.id);

                  const legVehicle = linkedLeg?.transport ?? selectedTrip.defaultTransport;
                  const legColor = linkedLeg?.vehicleColor ?? selectedTrip.defaultVehicleColor;
                  const primaryPhoto = stop.photos[0]?.dataUrl;

                  return (
                    <div
                      key={stop.id}
                      className="rounded-2xl border border-slate-200/90 bg-[#F6F9FC] p-3.5 dark:border-[#1B3358] dark:bg-[#09182E]"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0B1D3A] dark:text-[#F0F5FC]">
                          {cardTitle}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveStop(selectedTrip.id, stop.id, 'up')}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4D607D] hover:bg-white disabled:opacity-30 dark:text-[#A3B8D6] dark:hover:bg-[#132B4F]"
                            aria-label="Up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === stops.length - 1}
                            onClick={() => onMoveStop(selectedTrip.id, stop.id, 'down')}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4D607D] hover:bg-white disabled:opacity-30 dark:text-[#A3B8D6] dark:hover:bg-[#132B4F]"
                            aria-label="Down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStop(selectedTrip.id, stop.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400"
                            aria-label={t.common.delete}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <PlaceSearchInput
                        label=""
                        value={{
                          name: stop.city,
                          region: stop.region ?? '',
                          country: stop.country,
                          lat: stop.lat,
                          lon: stop.lon,
                        }}
                        lang={lang}
                        placeholder="Kdz. Ereğli, Zonguldak, Türkiye"
                        onChange={(place) => {
                          if (!place) return;
                          onUpdateStop(selectedTrip.id, stop.id, {
                            city: place.name,
                            region: place.region || undefined,
                            country: place.country,
                            lat: place.lat,
                            lon: place.lon,
                          });
                        }}
                      />

                      <StopControlsRow
                        lang={lang}
                        vehicle={legVehicle}
                        vehicleLocked
                        color={legColor}
                        photoUrl={primaryPhoto}
                        onOpenVehiclePicker={() => {
                          if (linkedLeg) {
                            setActiveLegPicker({ legId: linkedLeg.id, kind: 'vehicle' });
                          }
                        }}
                        onOpenColorPicker={() => {
                          if (linkedLeg) {
                            setActiveLegPicker({ legId: linkedLeg.id, kind: 'color' });
                          }
                        }}
                        onPhotoChange={(dataUrl) => {
                          const remaining = stop.photos.slice(1);
                          const nextPhotos = dataUrl
                            ? [{ id: createId('photo'), dataUrl, caption: stop.city }, ...remaining]
                            : remaining;
                          onUpdateStop(selectedTrip.id, stop.id, { photos: nextPhotos });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingStop(null);
                setShowStopModal(true);
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0B1D3A]/20 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#0B1D3A] transition-colors hover:border-[#F2542D] hover:text-[#F2542D] dark:border-[#294978] dark:text-[#F0F5FC] dark:hover:border-[#FF6B3D] dark:hover:text-[#FF7E52]"
            >
              <Plus className="h-4 w-4" />
              {t.trips.addStop}
            </button>
          </div>

          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-6">
              <LiveTripPreviewCard
                trip={selectedTrip}
                theme={theme}
                lang={lang}
                onExpand={() => setPreviewTrip(selectedTrip)}
              />
            </div>
          </div>
        </div>

        {previewTrip && (
          <TripPreviewModal
            trip={previewTrip}
            theme={theme}
            lang={lang}
            onClose={() => setPreviewTrip(null)}
          />
        )}

        {showTripModal && (
          <TripFormModal
            initialTrip={editingTrip}
            lang={lang}
            onCreate={(data) => {
              onCreateTrip(data);
              setShowTripModal(false);
            }}
            onUpdate={(id, patch) => {
              onUpdateTrip(id, patch);
              setShowTripModal(false);
              setEditingTrip(null);
            }}
            onClose={() => {
              setShowTripModal(false);
              setEditingTrip(null);
            }}
          />
        )}

        {showStopModal && (
          <StopModal
            initialStop={editingStop}
            lang={lang}
            onSave={(data) => {
              if (editingStop) {
                onUpdateStop(selectedTrip.id, editingStop.id, data);
              } else {
                onAddStop(selectedTrip.id, data);
              }
              setShowStopModal(false);
              setEditingStop(null);
            }}
            onClose={() => {
              setShowStopModal(false);
              setEditingStop(null);
            }}
          />
        )}

        {activeLegPicker && (() => {
          const targetLeg = selectedTrip.routes.find((r) => r.id === activeLegPicker.legId);
          if (!targetLeg) return null;
          return activeLegPicker.kind === 'vehicle' ? (
            <VehiclePickerModal
              lang={lang}
              selectedVehicle={targetLeg.transport}
              onSelect={(transport) => {
                onUpdateRouteLeg(selectedTrip.id, targetLeg.id, { transport });
                setActiveLegPicker(null);
              }}
              onClose={() => setActiveLegPicker(null)}
            />
          ) : (
            <ColorPickerModal
              lang={lang}
              vehicle={targetLeg.transport}
              selectedColor={targetLeg.vehicleColor}
              onSelect={(vehicleColor) => {
                onUpdateRouteLeg(selectedTrip.id, targetLeg.id, { vehicleColor });
              }}
              onClose={() => setActiveLegPicker(null)}
            />
          );
        })()}
      </div>
    );
  }

  // Trips Grid View
  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
            {t.trips.title}
          </h1>
          <p className="text-sm text-[#4D607D] dark:text-[#A3B8D6]">
            {t.trips.countLabel(trips.length)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTrip(null);
            setShowTripModal(true);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#0B1D3A] dark:bg-[#F2542D] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.01]"
        >
          <Plus className="h-4 w-4" />
          {t.trips.newTrip}
        </button>
      </div>

      {trips.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0D1E38]">
          <p className="text-sm text-[#4D607D] dark:text-[#A3B8D6]">{t.trips.emptyTrips}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => {
            const tStats = getTripStats(trip);
            const firstLeg = trip.routes[0];
            return (
              <button
                key={trip.id}
                type="button"
                onClick={() => {
                  onSelectTrip(trip.id);
                  setViewingDetail(true);
                }}
                className="group overflow-hidden rounded-3xl bg-white text-left shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md dark:bg-[#0D1E38]"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#E8EFF8] dark:bg-[#1B2B32]">
                  {trip.coverImage ? (
                    <img
                      src={trip.coverImage}
                      alt={trip.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-[#4D607D]">
                      {trip.name}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3.5 text-white">
                    <h3 className="text-base font-semibold leading-tight">{trip.name}</h3>
                    <p className="mt-0.5 text-xs text-white/80 tabular-nums">
                      {tStats.cityCount} {t.common.cities} · {tStats.countryCount}{' '}
                      {t.common.countries} · {formatKm(tStats.totalKm)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs text-[#4D607D] dark:text-[#A3B8D6]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: firstLeg?.vehicleColor ?? trip.defaultVehicleColor,
                      }}
                    />
                    <TransportIcon
                      type={firstLeg?.transport ?? trip.defaultTransport}
                      className="h-3.5 w-3.5"
                    />
                    {getVehicleLabel(firstLeg?.transport ?? trip.defaultTransport, lang)}
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewTrip(trip);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.stopPropagation();
                          setPreviewTrip(trip);
                        }
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-[#F2542D] hover:underline dark:text-[#FF7E52]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t.common.preview}
                    </span>
                    <span className="font-semibold text-[#0B1D3A] dark:text-[#FF6B3D]">
                      {t.common.edit}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {previewTrip && (
        <TripPreviewModal
          trip={previewTrip}
          theme={theme}
          lang={lang}
          onClose={() => setPreviewTrip(null)}
        />
      )}

      {showTripModal && (
        <TripFormModal
          initialTrip={editingTrip}
          lang={lang}
          onCreate={(data) => {
            const created = onCreateTrip(data);
            onSelectTrip(created.id);
            setShowTripModal(false);
            setViewingDetail(true);
          }}
          onUpdate={(id, patch) => {
            onUpdateTrip(id, patch);
            setShowTripModal(false);
            setEditingTrip(null);
          }}
          onClose={() => {
            setShowTripModal(false);
            setEditingTrip(null);
          }}
        />
      )}
    </div>
  );
}
