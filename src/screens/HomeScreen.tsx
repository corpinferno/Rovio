import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, MapPin, Play } from 'lucide-react';
import type { Language, Trip } from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';
import { computeSceneState, computeTripVideoDurationSec } from '../engine/sceneEngine';
import { preloadTripImages, renderSceneToCanvas } from '../engine/canvasRenderer';

interface HomeScreenProps {
  latestVideoTrip: Trip | null;
  theme: 'light' | 'dark';
  lang: Language;
  onCreateTrip: () => void;
  onViewTrips: () => void;
  onViewVideos: () => void;
}

const SLIDE_IMAGES = [
  '/src/assets/images/slide_pick_route_1798627951206.jpg',
  '/src/assets/images/slide_upload_photos_1798627951215.jpg',
  '/src/assets/images/slide_create_video_1798627952139.jpg',
];

const SLIDE_ICONS = [MapPin, ImageIcon, Film];

const SLIDE_GRADIENTS = [
  'from-[#0B1D3A]/88 via-[#0B1D3A]/52 to-transparent',
  'from-[#8F2810]/85 via-[#0B1D3A]/48 to-transparent',
  'from-[#0B1D3A]/88 via-[#F2542D]/35 to-transparent',
];

/** Dedicated 1:1 East Asia showcase sample trip (distinct from Europe saved video). */
const HOME_SQUARE_SHOWCASE: Trip = {
  id: 'showcase_asia_1x1',
  name: 'Doğu Asya Rotası',
  coverImage: '/src/assets/images/trip_japan_cover_1798615965295.jpg',
  defaultTransport: 'plane',
  defaultVehicleColor: '#F2542D',
  updatedAt: '2026-12-28T10:00:00Z',
  stops: [
    {
      id: 'as_1',
      city: 'İstanbul',
      region: 'Marmara',
      country: 'Türkiye',
      lat: 41.0082,
      lon: 28.9784,
      order: 0,
      photos: [],
    },
    {
      id: 'as_2',
      city: 'Seul',
      region: 'Seoul',
      country: 'Güney Kore',
      lat: 37.5665,
      lon: 126.978,
      order: 1,
      photos: [
        {
          id: 'as_p1',
          dataUrl: '/src/assets/images/trip_korea_cover_1798615966539.jpg',
          caption: 'Han Nehri & Namsan',
        },
      ],
    },
    {
      id: 'as_3',
      city: 'Kyoto',
      region: 'Kyoto',
      country: 'Japonya',
      lat: 35.0116,
      lon: 135.7681,
      order: 2,
      photos: [
        {
          id: 'as_p2',
          dataUrl: '/src/assets/images/trip_japan_cover_1798615965295.jpg',
          caption: 'Gün batımında tapınak sokağı',
        },
      ],
    },
    {
      id: 'as_4',
      city: 'Tokyo',
      region: 'Kanto',
      country: 'Japonya',
      lat: 35.6762,
      lon: 139.6503,
      order: 3,
      photos: [],
    },
  ],
  routes: [
    { id: 'as_r1', fromStopId: 'as_1', toStopId: 'as_2', transport: 'plane', vehicleColor: '#F2542D', distanceKm: 7960 },
    { id: 'as_r2', fromStopId: 'as_2', toStopId: 'as_3', transport: 'ship', vehicleColor: '#0B1D3A', distanceKm: 760 },
    { id: 'as_r3', fromStopId: 'as_3', toStopId: 'as_4', transport: 'train', vehicleColor: '#F2542D', distanceKm: 365 },
  ],
};

export function HomeScreen({
  latestVideoTrip,
  theme,
  lang,
  onCreateTrip,
  onViewTrips,
  onViewVideos,
}: HomeScreenProps) {
  const t = TRANSLATIONS[lang];
  const [slideIndex, setSlideIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imagesTick, setImagesTick] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeShowcaseTrip = latestVideoTrip ?? HOME_SQUARE_SHOWCASE;
  const durationSec = computeTripVideoDurationSec(activeShowcaseTrip);

  useEffect(() => {
    preloadTripImages(activeShowcaseTrip).then(() => setImagesTick((n) => n + 1));
  }, [activeShowcaseTrip]);

  // Auto-advance the 3-slide intro carousel
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 3);
    }, 4800);
    return () => window.clearInterval(timer);
  }, []);

  // Continuous 1:1 square showcase video animation
  useEffect(() => {
    if (!canvasRef.current || isPaused) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const durationMs = Math.max(12000, durationSec * 1000);

    const frame = (now: number) => {
      const p = ((now - start) % durationMs) / durationMs;
      const scene = computeSceneState(activeShowcaseTrip, p);
      renderSceneToCanvas(ctx, canvas.width, canvas.height, activeShowcaseTrip, scene, theme, lang);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [activeShowcaseTrip, durationSec, theme, lang, imagesTick, isPaused]);

  const goSlide = (next: number) => {
    setSlideIndex(((next % 3) + 3) % 3);
  };

  const handleSlideAction = (idx: number) => {
    if (idx === 0) onCreateTrip();
    else if (idx === 1) onViewTrips();
    else onViewVideos();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    if (Math.abs(dx) > 44) {
      goSlide(dx < 0 ? slideIndex + 1 : slideIndex - 1);
    }
    pointerStartX.current = null;
  };

  const activeSlide = t.home.slides[slideIndex];
  const SlideIcon = SLIDE_ICONS[slideIndex];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 sm:gap-4">
      {/* 1. Intro Carousel at the very top */}
      <section
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative h-[42%] min-h-[190px] max-h-[270px] w-full shrink-0 overflow-hidden rounded-[26px] shadow-lg select-none"
      >
        {SLIDE_IMAGES.map((src, idx) => (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-500 ${
              idx === slideIndex ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <img
              src={src}
              alt={t.home.slides[idx].title}
              referrerPolicy="no-referrer"
              draggable={false}
              className="h-full w-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${SLIDE_GRADIENTS[idx]}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1D3A]/80 via-transparent to-black/10" />
          </div>
        ))}

        <div className="relative z-10 flex h-full flex-col justify-between p-4 text-white sm:p-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/18 backdrop-blur-md">
              <SlideIcon className="h-4 w-4 text-white" />
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goSlide(slideIndex - 1)}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-colors hover:bg-black/50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goSlide(slideIndex + 1)}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition-colors hover:bg-black/50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-w-lg space-y-1.5 sm:space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow sm:text-3xl">
              {activeSlide.title}
            </h1>
            <p className="line-clamp-2 text-xs leading-relaxed text-white/90 sm:text-sm">
              {activeSlide.subtitle}
            </p>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => handleSlideAction(slideIndex)}
                className="inline-flex min-h-[36px] items-center rounded-xl bg-[#F2542D] px-4 py-1.5 text-xs font-semibold text-white shadow-md transition-transform hover:scale-[1.02] hover:bg-[#DF4924] active:scale-[0.98]"
              >
                {activeSlide.cta}
              </button>

              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((dot) => (
                  <button
                    key={dot}
                    type="button"
                    onClick={() => goSlide(dot)}
                    aria-label={`Slide ${dot + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      dot === slideIndex
                        ? 'w-6 bg-[#FF6B3D]'
                        : 'w-2 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Clean 1:1 Square Sample Video filling remaining single-window space */}
      <section className="flex min-h-0 flex-1 items-center justify-center">
        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={activeShowcaseTrip.name}
          className="group relative aspect-square h-full max-h-[420px] max-w-full overflow-hidden rounded-[28px] border-2 border-[#0B1D3A]/12 bg-[#09182E] shadow-xl transition-transform hover:scale-[1.01] dark:border-[#FF6B3D]/25"
        >
          <canvas
            ref={canvasRef}
            width={640}
            height={640}
            className="h-full w-full object-cover"
          />
          {isPaused && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px]">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F2542D] text-white shadow-lg">
                <Play className="h-6 w-6 fill-current" />
              </span>
            </span>
          )}
        </button>
      </section>
    </div>
  );
}
