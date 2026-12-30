import { useEffect, useRef, useState } from 'react';
import { Download, Film, Pause, Play, RotateCcw, Trash2, X } from 'lucide-react';
import type { AnimationSpeed, Language, SavedVideo, Trip } from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';
import { formatKm } from '../utils/geo';
import { computeSceneState, computeTripVideoDurationSec } from '../engine/sceneEngine';
import { preloadTripImages, renderSceneToCanvas } from '../engine/canvasRenderer';
import { exportTripVideo9x16 } from '../utils/videoExporter';
import { saveAndShareVideo } from '../utils/downloadVideo';

interface VideosScreenProps {
  videos: SavedVideo[];
  trips: Trip[];
  theme: 'light' | 'dark';
  lang: Language;
  onUpdateSpeed: (videoId: string, speed: AnimationSpeed) => void;
  onAttachBlob: (videoId: string, blobUrl: string, ext: string) => void;
  onDeleteVideo: (videoId: string) => void;
  onGoToTrips: () => void;
}

const SPEEDS: AnimationSpeed[] = [0.5, 0.75, 1, 1.5, 2];

export function VideosScreen({
  videos,
  trips,
  theme,
  lang,
  onUpdateSpeed,
  onAttachBlob,
  onDeleteVideo,
  onGoToTrips,
}: VideosScreenProps) {
  const t = TRANSLATIONS[lang];
  const [watching, setWatching] = useState<SavedVideo | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadPct, setDownloadPct] = useState(0);
  const [downloadErrorId, setDownloadErrorId] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const [imagesTick, setImagesTick] = useState(0);

  const activeWatchVideo = watching
    ? videos.find((v) => v.id === watching.id) ?? watching
    : null;
  const activeWatchTrip = activeWatchVideo
    ? trips.find((tr) => tr.id === activeWatchVideo.tripId) ?? null
    : null;

  useEffect(() => {
    if (!activeWatchTrip) return;
    preloadTripImages(activeWatchTrip).then(() => setImagesTick((n) => n + 1));
  }, [activeWatchTrip]);

  // Draw live 9:16 playback frame inside modal
  useEffect(() => {
    if (!activeWatchTrip || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const scene = computeSceneState(activeWatchTrip, progress);
    renderSceneToCanvas(
      ctx,
      canvasRef.current.width,
      canvasRef.current.height,
      activeWatchTrip,
      scene,
      theme,
      lang
    );
  }, [activeWatchTrip, progress, theme, lang, imagesTick]);

  // Playback loop honoring chosen speed
  useEffect(() => {
    if (!activeWatchVideo || !activeWatchTrip || !isPlaying) {
      lastFrameRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      const effectiveDur = computeTripVideoDurationSec(activeWatchTrip);
      const dur = Math.max(4, effectiveDur / activeWatchVideo.speed);
      setProgress((prev) => {
        const next = prev + dt / dur;
        return next >= 1 ? 0 : next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [activeWatchVideo, activeWatchTrip, isPlaying]);

  const handleDownload = async (video: SavedVideo) => {
    setDownloadErrorId(null);
    if (video.blobUrl) {
      try {
        const res = await fetch(video.blobUrl);
        const blob = await res.blob();
        if (blob.size > 0) {
          await saveAndShareVideo(blob, video.tripName, video.ext ?? 'mp4');
          return;
        }
      } catch {
        // Blob expired or inaccessible — fall through and re-export cleanly
      }
    }
    const trip = trips.find((tr) => tr.id === video.tripId);
    if (!trip) {
      setDownloadErrorId(video.id);
      return;
    }
    setDownloadingId(video.id);
    setDownloadPct(0);
    try {
      const result = await exportTripVideo9x16({
        trip,
        durationSec: computeTripVideoDurationSec(trip),
        speed: video.speed,
        theme,
        lang,
        onProgress: setDownloadPct,
      });
      if (result) {
        onAttachBlob(video.id, result.url, result.ext);
        await saveAndShareVideo(result.blob, video.tripName, result.ext);
      } else {
        setDownloadErrorId(video.id);
      }
    } catch {
      setDownloadErrorId(video.id);
    } finally {
      setDownloadingId(null);
      setDownloadPct(0);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
          {t.videos.title}
        </h1>
        <p className="text-sm text-[#4D607D] dark:text-[#A3B8D6]">
          {t.videos.countLabel(videos.length)}
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#0D1E38]">
          <Film className="h-8 w-8 text-[#4D607D] dark:text-[#A3B8D6]" />
          <p className="text-base font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
            {t.videos.emptyTitle}
          </p>
          <p className="max-w-sm text-sm text-[#4D607D] dark:text-[#A3B8D6]">
            {t.videos.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onGoToTrips}
            className="mt-2 min-h-[44px] rounded-2xl bg-[#0B1D3A] dark:bg-[#F2542D] px-5 py-2.5 text-sm font-semibold text-white shadow-md"
          >
            {t.videos.goToTrips}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => {
            const isExportingThis = downloadingId === video.id;
            return (
              <div
                key={video.id}
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-[#1B3358] dark:bg-[#0D1E38]"
              >
                {/* Compact 1:1 Video Cover — clicking opens playback directly */}
                <button
                  type="button"
                  onClick={() => {
                    setWatching(video);
                    setProgress(0);
                    setIsPlaying(true);
                  }}
                  className="group relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[#09182E]"
                >
                  {video.coverImage ? (
                    <img
                      src={video.coverImage}
                      alt={video.tripName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <Film className="h-10 w-10 text-white/40" />
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B1D3A]/85 via-[#0B1D3A]/35 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3.5 text-left text-white">
                    <h3 className="text-base font-semibold leading-tight">{video.tripName}</h3>
                    <p className="mt-0.5 text-xs text-white/85 tabular-nums">
                      {video.cityCount} {t.common.cities} · {formatKm(video.totalKm)}
                    </p>
                  </div>
                </button>

                {/* ONLY requested controls: Watch, Speed, Download, Delete */}
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#4D607D] dark:text-[#A3B8D6]">
                      {t.common.speed}
                    </span>
                    <select
                      value={video.speed}
                      onChange={(e) =>
                        onUpdateSpeed(video.id, Number(e.target.value) as AnimationSpeed)
                      }
                      aria-label={t.common.speed}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1D3A] outline-none dark:border-slate-700 dark:bg-[#102442] dark:text-[#F0F5FC]"
                    >
                      {SPEEDS.map((sp) => (
                        <option key={sp} value={sp}>
                          {sp}x
                        </option>
                      ))}
                    </select>
                  </div>

                  {isExportingThis && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#4D607D] dark:text-[#A3B8D6]">
                        <span>{t.videos.exporting}</span>
                        <span className="font-mono tabular-nums">%{downloadPct}</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#071324]">
                        <div
                          className="h-full bg-[#F2542D]"
                          style={{ width: `${downloadPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {downloadErrorId === video.id && !isExportingThis && (
                    <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                      Video indirilemedi. Tekrar deneyin.
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWatching(video);
                        setProgress(0);
                        setIsPlaying(true);
                      }}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-[#0B1D3A] dark:bg-[#F2542D] px-2 text-xs font-semibold text-white shadow-sm"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {t.common.watch}
                    </button>
                    <button
                      type="button"
                      disabled={isExportingThis}
                      onClick={() => handleDownload(video)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-200 px-2 text-xs font-medium text-[#0B1D3A] hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-[#F0F5FC]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {t.common.download}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVideo(video.id)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-red-200 px-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t.common.delete}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fixed 9:16 Playback Modal */}
      {activeWatchVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className="flex w-full items-center justify-between text-white">
              <span className="truncate text-sm font-semibold">
                {activeWatchVideo.tripName} · {activeWatchVideo.speed}x
              </span>
              <button
                type="button"
                onClick={() => setWatching(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[9/16] w-full max-h-[70vh] overflow-hidden rounded-3xl bg-[#09182E] shadow-2xl">
              <canvas
                ref={canvasRef}
                width={540}
                height={960}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex w-full items-center justify-between gap-2 rounded-2xl bg-[#0D1E38] px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F2542D] px-4 text-xs font-semibold text-white"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? t.common.pause : t.common.play}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProgress(0);
                    setIsPlaying(true);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 hover:bg-white/20"
                  aria-label={t.common.replay}
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
              <select
                value={activeWatchVideo.speed}
                onChange={(e) =>
                  onUpdateSpeed(activeWatchVideo.id, Number(e.target.value) as AnimationSpeed)
                }
                aria-label={t.common.speed}
                className="rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white outline-none"
              >
                {SPEEDS.map((sp) => (
                  <option key={sp} value={sp} className="bg-[#0D1E38]">
                    {sp}x
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
