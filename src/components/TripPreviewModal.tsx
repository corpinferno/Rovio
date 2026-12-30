import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import type { Language, Trip } from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';
import { computeSceneState, computeTripVideoDurationSec } from '../engine/sceneEngine';
import { preloadTripImages, renderSceneToCanvas } from '../engine/canvasRenderer';

interface TripPreviewModalProps {
  trip: Trip;
  theme: 'light' | 'dark';
  lang: Language;
  onClose: () => void;
}

export function TripPreviewModal({ trip, theme, lang, onClose }: TripPreviewModalProps) {
  const t = TRANSLATIONS[lang];
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [imagesTick, setImagesTick] = useState(0);
  const durationSec = computeTripVideoDurationSec(trip);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    preloadTripImages(trip).then(() => setImagesTick((n) => n + 1));
  }, [trip]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scene = computeSceneState(trip, progress);
    renderSceneToCanvas(ctx, canvas.width, canvas.height, trip, scene, theme, lang);
  }, [trip, progress, theme, lang, imagesTick]);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      setProgress((prev) => {
        const next = prev + dt / durationSec;
        return next >= 1 ? 0 : next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying, durationSec]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="flex w-full items-center justify-between text-white">
          <span className="truncate text-sm font-semibold">{trip.name}</span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-[9/16] w-full max-h-[70vh] overflow-hidden rounded-3xl bg-[#102027] shadow-2xl">
          <canvas
            ref={canvasRef}
            width={540}
            height={960}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="w-full space-y-2.5 rounded-2xl bg-[#0D1E38] px-4 py-3 text-white">
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(e) => {
              setIsPlaying(false);
              setProgress(Number(e.target.value) / 1000);
            }}
            aria-label="Preview timeline"
            className="w-full accent-[#F2542D]"
          />
          <div className="flex items-center justify-between">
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
            <span className="font-mono text-xs tabular-nums text-white/75">
              %{Math.round(progress * 100)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
