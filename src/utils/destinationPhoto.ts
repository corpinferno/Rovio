const BAD_FILENAME_TOKENS = [
  'flag',
  'coat_of_arms',
  'arma',
  'bayrak',
  'logo',
  'icon',
  'map',
  'harita',
  'location',
  'locator',
  'seal',
  'emblem',
  'svg',
  'diagram',
  'chart',
  'stub',
  'signature',
  'stamp',
];

function isGoodScenicImage(url: string, title = ''): boolean {
  const lower = `${url} ${title}`.toLowerCase();
  if (!/\.(jpe?g|png|webp)(\?|$)/i.test(lower)) return false;
  return !BAD_FILENAME_TOKENS.some((bad) => lower.includes(bad));
}

async function tryWikipediaSummary(host: string, title: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      type?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    if (data.type === 'disambiguation') return null;
    const candidate = data.originalimage?.source || data.thumbnail?.source;
    if (candidate && isGoodScenicImage(candidate, title)) {
      return data.thumbnail?.source || candidate;
    }
    return null;
  } catch {
    return null;
  }
}

async function tryWikimediaCommonsSearch(query: string): Promise<string | null> {
  try {
    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
      `&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(query)}` +
      `&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=960&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: { url?: string; thumburl?: string; mime?: string; width?: number; height?: number }[];
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages ?? {});
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (info.mime && !/^image\/(jpeg|png|webp)$/i.test(info.mime)) continue;
      // Prefer landscape/wide scenic shots for cover cards
      if (info.width && info.height && info.width < info.height * 0.85) continue;
      const src = info.thumburl || info.url;
      if (src && isGoodScenicImage(src, page.title ?? '')) {
        return src;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fetches a free real-world landscape/landmark photo for a destination
 * (castle, sea, skyline, popular place) via Wikipedia / Wikimedia Commons.
 * Zero API key required.
 */
export async function fetchDestinationCoverImage(params: {
  city: string;
  region?: string;
  country: string;
}): Promise<string | undefined> {
  const { city, region, country } = params;
  const normalizedCity = city.trim();
  const isEregli = /ere[gğ]li/i.test(normalizedCity) && /zonguldak|kdz/i.test(`${normalizedCity} ${region ?? ''}`);

  const wikiCandidates = isEregli
    ? ['Karadeniz Ereğli', 'Ereğli, Zonguldak']
    : [
        region ? `${normalizedCity}, ${region}` : normalizedCity,
        normalizedCity,
      ];

  for (const title of wikiCandidates) {
    const trHit = await tryWikipediaSummary('tr', title);
    if (trHit) return trHit;
    const enHit = await tryWikipediaSummary('en', title);
    if (enHit) return enHit;
  }

  // Fallback: Wikimedia Commons landmark/scenic search
  const searchQueries = isEregli
    ? ['Karadeniz Eregli coast sea', 'Karadeniz Eregli castle', 'Eregli Zonguldak']
    : [
        `${normalizedCity} ${region ?? ''} landscape`,
        `${normalizedCity} ${country} landmark`,
        `${normalizedCity} view`,
      ];

  for (const q of searchQueries) {
    const hit = await tryWikimediaCommonsSearch(q.trim());
    if (hit) return hit;
  }

  return undefined;
}
