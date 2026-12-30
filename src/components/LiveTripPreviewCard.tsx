import { useEffect, useRef, useState } from 'react';
import { Expand, Pause, Play } from 'lucide-react';
import type { Language, Trip } from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';
import { computeSceneState, computeTripVideoDurationSec } from '../engine/sceneEngine';
import { preloadTripImages, renderSceneToCanvas } from '../engine/canvasRenderer';

interface LiveTripPreviewCardProps {
  trip: Trip;
  theme: 'light' | 'dark';
  lang: Language;
  onExpand: () => void;
}

/**
 * Compact live animated 9:16 preview card rendered inside the Trip Editor.
 * Automatically restarts/updates whenever stops, order, vehicles, or colors change.
 */
export function LiveTripPreviewCard({
  trip,
  theme,
  lang,
  onExpand,
}: LiveTripPreviewCardProps) {
  const t = TRANSLATIONS[lang];
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [imagesTick, setImagesTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const durationSec = computeTripVideoDurationSec(trip);

  useEffect(() => {
    preloadTripImages(trip).then(() => setImagesTick((n) => n + 1));
  }, [trip]);

  // Draw immediately whenever any trip edit happens (stop 2 changed, color updated, etc.)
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
    <div className="space-y-2.5 rounded-3xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-[#1B3358] dark:bg-[#0D1E38]">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
          {t.common.preview}
        </span>
        <button
          type="button"
          onClick={onExpand}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F2542D] hover:underline dark:text-[#FF7E52]"
        >
          <Expand className="h-3.5 w-3.5" />
          {t.common.watch}
        </button>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="relative aspect-[9/16] w-full max-w-[230px] overflow-hidden rounded-2xl bg-[#102027] shadow-md">
          <canvas
            ref={canvasRef}
            width={360}
            height={640}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/75"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
          </button>
        </div>

        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(progress * 1000)}
          onChange={(e) => {
            setIsPlaying(false);
            setProgress(Number(e.target.value) / 1000);
          }}
          aria-label="Preview scrubber"
          className="w-full max-w-[230px] accent-[#F2542D]"
        />
      </div>
    </div>
  );
}
