import type { AnimationSpeed, Language, Trip } from '../types/travel';
import { computeSceneState, computeTripVideoDurationSec } from '../engine/sceneEngine';
import { preloadTripImages, renderSceneToCanvas } from '../engine/canvasRenderer';

export interface ExportResult {
  blob: Blob;
  url: string;
  ext: string;
}

function createSupportedRecorder(stream: MediaStream): {
  recorder: MediaRecorder;
  mimeType: string;
  ext: string;
} {
  const mimeCandidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4;codecs=avc1.4D401F',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];

  for (const mime of mimeCandidates) {
    if (!MediaRecorder.isTypeSupported(mime)) continue;
    try {
      const rec = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 4_200_000,
      });
      return {
        recorder: rec,
        mimeType: mime,
        ext: mime.includes('mp4') ? 'mp4' : 'webm',
      };
    } catch {
      // Try next supported MIME profile if Android WebView rejects this one
    }
  }

  const fallback = new MediaRecorder(stream);
  const actualMime = fallback.mimeType || 'video/webm';
  return {
    recorder: fallback,
    mimeType: actualMime,
    ext: actualMime.includes('mp4') ? 'mp4' : 'webm',
  };
}

export async function exportTripVideo9x16(params: {
  trip: Trip;
  durationSec?: number;
  speed: AnimationSpeed;
  theme: 'light' | 'dark';
  lang: Language;
  onProgress?: (pct: number) => void;
  shouldCancel?: () => boolean;
}): Promise<ExportResult | null> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder unsupported');
  }

  await preloadTripImages(params.trip);

  // Fixed 9:16 vertical resolution
  const width = 720;
  const height = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const stream = canvas.captureStream(30);
  const { recorder, mimeType, ext } = createSupportedRecorder(stream);
  const chunks: Blob[] = [];

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };

  const finished = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  const effectiveDurationSec = params.durationSec ?? computeTripVideoDurationSec(params.trip);
  const totalMs = Math.max(4000, (effectiveDurationSec / params.speed) * 1000);
  const startTime = performance.now();
  // Use 250ms timeslice so chunks flush smoothly on Android WebView
  recorder.start(250);

  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      if (params.shouldCancel?.()) {
        if (recorder.state !== 'inactive') recorder.stop();
        resolve();
        return;
      }
      const p = Math.min(1, (now - startTime) / totalMs);
      const scene = computeSceneState(params.trip, p);
      renderSceneToCanvas(ctx, width, height, params.trip, scene, params.theme, params.lang);
      params.onProgress?.(Math.round(p * 100));

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
          resolve();
        }, 180);
      }
    };
    requestAnimationFrame(tick);
  });

  const blob = await finished;
  stream.getTracks().forEach((track) => track.stop());

  if (params.shouldCancel?.() || blob.size === 0) return null;
  return { blob, url: URL.createObjectURL(blob), ext };
}
