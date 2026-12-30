import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { WORLD_PLACES } from '../data/cities';
import type { Language } from '../types/travel';
import {
  matchPlacesOffline,
  normalizeSearchText,
  searchPlacesOnline,
  type PlaceOption,
} from '../utils/search';

interface PlaceSearchInputProps {
  label: string;
  value: PlaceOption | null;
  lang: Language;
  placeholder?: string;
  accentColor?: string;
  onChange: (place: PlaceOption | null) => void;
}

export function PlaceSearchInput({
  label,
  value,
  lang,
  placeholder,
  accentColor,
  onChange,
}: PlaceSearchInputProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [onlineResults, setOnlineResults] = useState<PlaceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const offlineMatches = matchPlacesOffline(WORLD_PLACES, query, 6);

  // Merge offline matches + live global Nominatim matches without duplicates
  const combined: PlaceOption[] = [];
  const seen = new Set<string>();
  for (const item of [...offlineMatches, ...onlineResults]) {
    const key = `${normalizeSearchText(item.name)}|${normalizeSearchText(item.region)}|${normalizeSearchText(item.country)}`;
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }

  useEffect(() => {
    const q = query.trim();
    if (!open || q.length < 2) {
      setOnlineResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchPlacesOnline(q, lang, controller.signal);
        setOnlineResults(res);
      } catch {
        // Offline or aborted — offlineMatches stay displayed cleanly
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, lang, open]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const formatMeta = (place: PlaceOption) => {
    return [place.region, place.country].filter(Boolean).join(' · ');
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      {label && (
        <span
          className="block text-xs font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]"
          style={accentColor ? { color: accentColor } : undefined}
        >
          {label}
        </span>
      )}

      {value && !open ? (
        <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-[#102442]">
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(true);
            }}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <MapPin className="h-4 w-4 shrink-0 text-[#0B1D3A] dark:text-[#FF6B3D]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
                {value.name}
              </p>
              <p className="truncate text-[11px] text-[#4D607D] dark:text-[#A3B8D6]">
                {formatMeta(value)}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setQuery('');
              setOpen(true);
            }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#4D607D] hover:bg-slate-200 dark:text-[#A3B8D6] dark:hover:bg-[#243740]"
            aria-label={lang === 'en' ? 'Clear' : 'Temizle'}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4D607D]" />
          <input
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder={
              placeholder ??
              (lang === 'en'
                ? 'e.g. Kdz. Ereğli, Zonguldak, Türkiye'
                : 'Örn: Kdz. Ereğli, Zonguldak, Türkiye')
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-9 text-sm text-[#0B1D3A] outline-none focus:border-[#0B1D3A] dark:border-slate-700 dark:bg-[#102442] dark:text-[#F0F5FC] dark:focus:border-[#FF6B3D]"
          />
          {loading && (
            <Loader2 className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-[#0B1D3A] dark:text-[#FF6B3D]" />
          )}
        </div>
      )}

      {open && query.trim().length > 0 && (
        <div className="absolute z-40 mt-1 max-h-60 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#17242A]">
          {combined.length === 0 ? (
            <p className="px-4 py-3 text-xs text-[#4D607D] dark:text-[#A3B8D6]">
              {loading
                ? lang === 'en'
                  ? 'Searching...'
                  : 'Aranıyor...'
                : lang === 'en'
                ? 'No matching place found.'
                : 'Eşleşen konum bulunamadı.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {combined.slice(0, 10).map((place) => (
                <button
                  key={`${place.name}-${place.region}-${place.country}-${place.lat}`}
                  type="button"
                  onClick={() => {
                    onChange(place);
                    setQuery('');
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#21333B]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0B1D3A] dark:text-[#F0F5FC]">
                      {place.name}
                    </p>
                    <p className="truncate text-xs text-[#4D607D] dark:text-[#A3B8D6]">
                      {formatMeta(place)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
