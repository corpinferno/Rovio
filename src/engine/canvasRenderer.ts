import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import type { Language, Stop, Trip } from '../types/travel';
import { getTransportMeta } from '../types/travel';
import { getVehicleLabel, TRANSLATIONS } from '../i18n/translations';
import { MAJOR_MAP_CITIES } from '../data/majorCities';
import { formatKm, getTripStats, sampleQuadraticCurve } from '../utils/geo';
import { normalizeSearchText } from '../utils/search';
import { MAP_PALETTES, WORLD_COUNTRIES } from '../utils/worldMap';
import { drawCanvasVehicle } from '../components/TransportIcon';
import { collectTripPhotos, type SceneState } from './sceneEngine';

const imageCache = new Map<string, HTMLImageElement>();

export function preloadTripImages(trip: Trip): Promise<void> {
  const urls = new Set<string>();
  if (trip.coverImage) urls.add(trip.coverImage);
  trip.stops.forEach((s) => s.photos.forEach((p) => urls.add(p.dataUrl)));

  return Promise.all(
    Array.from(urls).map(
      (url) =>
        new Promise<void>((resolve) => {
          if (imageCache.has(url)) return resolve();
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            imageCache.set(url, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  ).then(() => undefined);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgAspect = img.naturalWidth / (img.naturalHeight || 1);
  const boxAspect = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgAspect > boxAspect) {
    sw = img.naturalHeight * boxAspect;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxAspect;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Renders any SceneState onto a fixed 9:16 HTML5 Canvas.
 * Used identically for Home showcase reel, live trip preview, My Videos player, and export.
 */
export function renderSceneToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  trip: Trip,
  scene: SceneState,
  theme: 'light' | 'dark',
  lang: Language
) {
  const t = TRANSLATIONS[lang];
  const palette = MAP_PALETTES[theme];
  const uiScale = Math.min(width, height) / 720;

  // 1. Luminous radial ocean canvas
  const oceanGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.4,
    width * 0.08,
    width * 0.5,
    height * 0.5,
    height * 0.72
  );
  oceanGrad.addColorStop(0, palette.ocean);
  oceanGrad.addColorStop(1, palette.oceanDeep);
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Natural Earth projection centered on animated camera
  const baseScale = Math.max(width / 5.1, height / 3.5);
  const projection = geoNaturalEarth1()
    .scale(baseScale * scene.cameraZoom)
    .center([scene.cameraLon, scene.cameraLat])
    .translate([width / 2, height / 2]);

  const pathGenerator = geoPath(projection, ctx);

  // Subtle graticule
  ctx.beginPath();
  pathGenerator(geoGraticule10());
  ctx.strokeStyle = palette.graticule;
  ctx.lineWidth = Math.max(0.8, 1 * uiScale);
  ctx.stroke();

  // Countries
  ctx.beginPath();
  pathGenerator(WORLD_COUNTRIES);
  ctx.fillStyle = palette.land;
  ctx.fill();
  ctx.strokeStyle = palette.landStroke;
  ctx.lineWidth = Math.max(0.8, 1.3 * uiScale);
  ctx.stroke();

  const stops = [...trip.stops].sort((a, b) => a.order - b.order);
  const projectPoint = (lon: number, lat: number): [number, number] | null => {
    const pt = projection([lon, lat]);
    return pt ? [pt[0], pt[1]] : null;
  };
  const projectStop = (stop: Stop): [number, number] | null => projectPoint(stop.lon, stop.lat);

  // Track stop screen positions so major city labels avoid colliding with trip stop chips
  const stopNamesNormalized = new Set(stops.map((s) => normalizeSearchText(s.city)));
  const occupiedBoxes: { x: number; y: number; w: number; h: number }[] = [];
  stops.forEach((s) => {
    const pt = projectStop(s);
    if (pt) {
      occupiedBoxes.push({
        x: pt[0] - 80 * uiScale,
        y: pt[1] - 68 * uiScale,
        w: 160 * uiScale,
        h: 92 * uiScale,
      });
    }
  });

  // 3. Nearby Major Cities along the route corridor during movement zoom
  const showMajorCities =
    scene.phase === 'travel' || scene.phase === 'dwell' || scene.phase === 'intro';
  if (showMajorCities) {
    ctx.save();
    ctx.font = `600 ${Math.round(14 * uiScale)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxLabels = scene.phase === 'travel' ? 14 : 8;
    let drawn = 0;

    for (const city of MAJOR_MAP_CITIES) {
      if (drawn >= maxLabels) break;
      if (stopNamesNormalized.has(normalizeSearchText(city.name))) continue;
      const pt = projectPoint(city.lon, city.lat);
      if (!pt) continue;
      const [cx, cy] = pt;
      if (cx < 28 * uiScale || cx > width - 105 * uiScale) continue;
      if (cy < 126 * uiScale || cy > height - 60 * uiScale) continue;

      const labelW = ctx.measureText(city.name).width;
      const box = {
        x: cx - 6 * uiScale,
        y: cy - 12 * uiScale,
        w: labelW + 22 * uiScale,
        h: 24 * uiScale,
      };
      const overlaps = occupiedBoxes.some(
        (b) =>
          box.x < b.x + b.w &&
          box.x + box.w > b.x &&
          box.y < b.y + b.h &&
          box.y + box.h > b.y
      );
      if (overlaps) continue;
      occupiedBoxes.push(box);

      ctx.beginPath();
      ctx.arc(cx, cy, 3.2 * uiScale, 0, Math.PI * 2);
      ctx.fillStyle = palette.majorCityDot;
      ctx.fill();

      // Subtle halo behind text for clean contrast over country borders
      ctx.lineWidth = 3 * uiScale;
      ctx.strokeStyle = palette.land;
      ctx.strokeText(city.name, cx + 8 * uiScale, cy + 0.5 * uiScale);
      ctx.fillStyle = palette.majorCityText;
      ctx.fillText(city.name, cx + 8 * uiScale, cy + 0.5 * uiScale);
      drawn++;
    }
    ctx.restore();
  }

  // 4. Faint upcoming tracks
  trip.routes.forEach((leg) => {
    const from = stops.find((s) => s.id === leg.fromStopId);
    const to = stops.find((s) => s.id === leg.toStopId);
    if (!from || !to) return;
    const p0 = projectStop(from);
    const p2 = projectStop(to);
    if (!p0 || !p2) return;
    const meta = getTransportMeta(leg.transport);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const pt = sampleQuadraticCurve(p0, p2, meta.curveFactor, i / 40);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = palette.routeBase;
    ctx.lineWidth = 4 * uiScale;
    ctx.setLineDash([9 * uiScale, 9 * uiScale]);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // 5. Active & completed route paths in each leg's chosen vehicle color
  let activeVehicleInfo: {
    x: number;
    y: number;
    angleDeg: number;
    transport: typeof trip.routes[number]['transport'];
    color: string;
  } | null = null;

  trip.routes.forEach((leg, index) => {
    if (index > scene.activeLegIndex) return;
    const from = stops.find((s) => s.id === leg.fromStopId);
    const to = stops.find((s) => s.id === leg.toStopId);
    if (!from || !to) return;
    const p0 = projectStop(from);
    const p2 = projectStop(to);
    if (!p0 || !p2) return;

    const meta = getTransportMeta(leg.transport);
    const maxT = index < scene.activeLegIndex ? 1 : scene.activeLegProgress;
    const steps = 48;

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const tt = (i / steps) * maxT;
      const pt = sampleQuadraticCurve(p0, p2, meta.curveFactor, tt);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }

    ctx.strokeStyle = leg.vehicleColor || palette.routeActive;
    ctx.lineWidth = 7 * uiScale;
    ctx.lineCap = 'round';
    ctx.setLineDash(meta.dashed ? [14 * uiScale, 10 * uiScale] : []);
    ctx.stroke();
    ctx.setLineDash([]);

    if (index === scene.activeLegIndex && scene.phase === 'travel') {
      const head = sampleQuadraticCurve(p0, p2, meta.curveFactor, maxT);
      activeVehicleInfo = {
        x: head.x,
        y: head.y,
        angleDeg: head.angleDeg,
        transport: leg.transport,
        color: leg.vehicleColor || palette.vehicleFill,
      };
    }
  });

  // 6. Numbered stop markers & city labels
  stops.forEach((stop, index) => {
    const pt = projectStop(stop);
    if (!pt) return;
    if (pt[0] < -90 || pt[0] > width + 90 || pt[1] < -90 || pt[1] > height + 90) return;

    const isVisited = scene.visitedStopIds.includes(stop.id);
    const isFocused = scene.focusedStop?.id === stop.id;
    const radius = (isFocused ? 17 : 13) * uiScale;

    if (isFocused) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], radius + 12 * uiScale, 0, Math.PI * 2);
      ctx.fillStyle = theme === 'dark' ? 'rgba(79, 209, 220, 0.28)' : 'rgba(224, 90, 58, 0.24)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(pt[0], pt[1], radius, 0, Math.PI * 2);
    ctx.fillStyle = isFocused ? palette.routeActive : isVisited ? palette.pinVisited : palette.pinFill;
    ctx.fill();
    ctx.lineWidth = 3 * uiScale;
    ctx.strokeStyle = isVisited || isFocused ? '#FFFFFF' : palette.pinVisited;
    ctx.stroke();

    ctx.fillStyle = isVisited || isFocused ? '#FFFFFF' : palette.pinText;
    ctx.font = `700 ${Math.round(14 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), pt[0], pt[1] + 0.5 * uiScale);

    // City label chip
    ctx.font = `700 ${Math.round(18 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
    const labelText = stop.city;
    const textW = ctx.measureText(labelText).width;
    const padX = 12 * uiScale;
    const boxW = textW + padX * 2;
    const boxH = 31 * uiScale;
    const bx = pt[0] - boxW / 2;
    const by = pt[1] - radius - boxH - 10 * uiScale;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.16)';
    ctx.shadowBlur = 10 * uiScale;
    roundRectPath(ctx, bx, by, boxW, boxH, 10 * uiScale);
    ctx.fillStyle = palette.labelBg;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = palette.labelText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, pt[0], by + boxH / 2 + 0.5 * uiScale);
  });

  // 7. Big animated scaling vehicle with shadow & wake/contrail
  if (activeVehicleInfo) {
    const v = activeVehicleInfo as {
      x: number;
      y: number;
      angleDeg: number;
      transport: typeof trip.routes[number]['transport'];
      color: string;
    };
    drawCanvasVehicle(
      ctx,
      v.transport,
      v.x,
      v.y,
      v.angleDeg,
      scene.vehicleScale * uiScale * 1.18,
      v.color,
      scene.motionPhase,
      true
    );
  }

  // 8. Top trip HUD card (visible during intro, travel, and photo dwell)
  const closingAlpha = Math.max(scene.closingListAlpha, scene.closingStatsAlpha);
  if (closingAlpha < 0.96) {
    ctx.save();
    ctx.globalAlpha = 1 - closingAlpha;
    const pad = 28 * uiScale;
    const hudH = 82 * uiScale;
    const hudW = width - pad * 2;

    ctx.shadowColor = 'rgba(0,0,0,0.18)';
    ctx.shadowBlur = 20 * uiScale;
    roundRectPath(ctx, pad, pad, hudW, hudH, 22 * uiScale);
    ctx.fillStyle = palette.labelBg;
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // ROVIO navy-orange accent bar on the left of the HUD
    const barGrad = ctx.createLinearGradient(pad, pad + 14 * uiScale, pad, pad + hudH - 14 * uiScale);
    barGrad.addColorStop(0, '#F2542D');
    barGrad.addColorStop(1, '#0B1D3A');
    roundRectPath(ctx, pad + 12 * uiScale, pad + 16 * uiScale, 6 * uiScale, hudH - 32 * uiScale, 4 * uiScale);
    ctx.fillStyle = barGrad;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.labelText;
    ctx.font = `700 ${Math.round(25 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(trip.name, pad + 30 * uiScale, pad + 15 * uiScale, hudW - 110 * uiScale);

    const transportText = scene.activeTransport
      ? `${getVehicleLabel(scene.activeTransport, lang)}  ·  `
      : '';
    ctx.fillStyle = palette.labelSub;
    ctx.font = `600 ${Math.round(16 * uiScale)}px "DM Sans", sans-serif`;
    ctx.fillText(
      `${transportText}${formatKm(scene.completedKm)}`,
      pad + 30 * uiScale,
      pad + 49 * uiScale,
      hudW - 110 * uiScale
    );

    // Subtle right progress ring showing elapsed ratio
    const rx = pad + hudW - 38 * uiScale;
    const ry = pad + hudH / 2;
    const rr = 19 * uiScale;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(13,96,112,0.14)';
    ctx.lineWidth = 4 * uiScale;
    ctx.stroke();

    const ratio = scene.totalDurationSec > 0 ? Math.min(1, scene.elapsedSec / scene.totalDurationSec) : 0;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
    ctx.strokeStyle = palette.routeActive;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 9. Destination Photo Reveal Card (full 3.0s dwell — fits cleanly in 9:16 & 1:1)
  if (scene.activePhoto && scene.activePhoto.alpha > 0.02) {
    const img = imageCache.get(scene.activePhoto.photo.dataUrl);
    if (img) {
      ctx.save();
      ctx.globalAlpha = scene.activePhoto.alpha;
      const isCompactSquare = height / width < 1.25;
      const cardW = isCompactSquare ? width * 0.72 : width * 0.86;
      const cardH = Math.min(cardW * 0.68, height * (isCompactSquare ? 0.5 : 0.6));
      const scalePop = 0.94 + scene.activePhoto.alpha * 0.06;
      const drawW = cardW * scalePop;
      const drawH = cardH * scalePop;
      const cardX = (width - drawW) / 2;
      const cardY = height * (isCompactSquare ? 0.54 : 0.56) - drawH / 2;

      // White postcard frame with soft shadow
      const framePad = 12 * uiScale;
      ctx.shadowColor = 'rgba(0,0,0,0.38)';
      ctx.shadowBlur = 36 * uiScale;
      ctx.shadowOffsetY = 14 * uiScale;
      roundRectPath(
        ctx,
        cardX - framePad,
        cardY - framePad,
        drawW + framePad * 2,
        drawH + framePad + 64 * uiScale,
        24 * uiScale
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.save();
      roundRectPath(ctx, cardX, cardY, drawW, drawH, 16 * uiScale);
      ctx.clip();
      drawImageCover(ctx, img, cardX, cardY, drawW, drawH);
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#0B1D3A';
      ctx.font = `700 ${Math.round(25 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(scene.activePhoto.city, cardX + 4 * uiScale, cardY + drawH + 12 * uiScale, drawW - 8 * uiScale);

      ctx.fillStyle = '#4D607D';
      ctx.font = `500 ${Math.round(15 * uiScale)}px "DM Sans", sans-serif`;
      ctx.fillText(
        scene.activePhoto.photo.caption || scene.activePhoto.country,
        cardX + 4 * uiScale,
        cardY + drawH + 40 * uiScale,
        drawW - 8 * uiScale
      );
      ctx.restore();
    }
  }

  // 10. Closing Part 1: Scrolling vertical list of visited destinations (held 3.0s)
  if (scene.closingListAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = scene.closingListAlpha;

    const isCompactSquare = height / width < 1.25;
    // Navy atmospheric backdrop so scrolling destination names pop cleanly
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, 'rgba(7, 19, 36, 0.84)');
    bgGrad.addColorStop(1, 'rgba(13, 32, 62, 0.96)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const rowH = (isCompactSquare ? 62 : 68) * uiScale;
    const headerH = 114 * uiScale;
    const bottomPad = 24 * uiScale;
    const maxCardH = height * (isCompactSquare ? 0.84 : 0.74);
    const neededCardH = headerH + stops.length * rowH + bottomPad;
    const cardW = width * 0.86;
    const cardX = (width - cardW) / 2;
    const cardH = Math.min(maxCardH, Math.max(headerH + rowH + bottomPad, neededCardH));
    const cardY = (height - cardH) / 2;

    roundRectPath(ctx, cardX, cardY, cardW, cardH, 30 * uiScale);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2 * uiScale;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FF6B3D';
    ctx.font = `700 ${Math.round(18 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(t.videos.destinationsTitle.toUpperCase(), width / 2, cardY + 26 * uiScale, cardW - 48 * uiScale);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(32 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(trip.name, width / 2, cardY + 56 * uiScale, cardW - 48 * uiScale);

    // Clip list area for smooth vertical scrolling only when stops exceed available height
    const listTop = cardY + headerH;
    const listH = cardH - headerH - bottomPad;
    const visibleStops = stops.slice(0, scene.visibleDestinationCount);
    const totalListH = stops.length * rowH;
    const maxScroll = Math.max(0, totalListH - listH);
    const scrollOffset = maxScroll * scene.listScrollProgress;

    ctx.save();
    roundRectPath(ctx, cardX + 16 * uiScale, listTop, cardW - 32 * uiScale, listH, 16 * uiScale);
    ctx.clip();

    visibleStops.forEach((stop, idx) => {
      const y = listTop + idx * rowH - scrollOffset;
      const isLatest = idx === visibleStops.length - 1;

      if (idx > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.2 * uiScale;
        ctx.beginPath();
        ctx.moveTo(cardX + 42 * uiScale, y);
        ctx.lineTo(cardX + cardW - 42 * uiScale, y);
        ctx.stroke();
      }

      // Number badge
      const bx = cardX + 58 * uiScale;
      const by = y + rowH / 2;
      ctx.beginPath();
      ctx.arc(bx, by, 17 * uiScale, 0, Math.PI * 2);
      ctx.fillStyle = isLatest ? '#F2542D' : '#1E3F73';
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(16 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(String(idx + 1), bx, by + 0.5 * uiScale);

      // City & Country
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(24 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(stop.city, bx + 30 * uiScale, by - 9 * uiScale, cardW - 150 * uiScale);

      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = `500 ${Math.round(15 * uiScale)}px "DM Sans", sans-serif`;
      ctx.fillText(
        [stop.region, stop.country].filter(Boolean).join(' · '),
        bx + 30 * uiScale,
        by + 16 * uiScale,
        cardW - 150 * uiScale
      );
    });

    ctx.restore();
    ctx.restore();
  }

  // 11. Closing Part 2: Bold stats (km, cities, countries) + fanned postcard photo deck
  if (scene.closingStatsAlpha > 0.02) {
    const stats = getTripStats(trip);
    const photos = collectTripPhotos(trip).slice(0, 5);
    const isCompactSquare = height / width < 1.25;

    ctx.save();
    ctx.globalAlpha = scene.closingStatsAlpha;

    // ROVIO navy + orange closing gradient
    const endGrad = ctx.createLinearGradient(0, 0, width, height);
    endGrad.addColorStop(0, 'rgba(6, 17, 34, 0.9)');
    endGrad.addColorStop(0.62, 'rgba(11, 29, 58, 0.92)');
    endGrad.addColorStop(1, 'rgba(92, 34, 20, 0.9)');
    ctx.fillStyle = endGrad;
    ctx.fillRect(0, 0, width, height);

    // Title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FF7E52';
    ctx.font = `700 ${Math.round(18 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(trip.name.toUpperCase(), width / 2, height * (isCompactSquare ? 0.08 : 0.12), width * 0.84);

    // Stats Box (cleanly centered counters only — no vehicle names row)
    const boxW = width * 0.88;
    const boxH = (isCompactSquare ? 142 : 160) * uiScale;
    const boxX = (width - boxW) / 2;
    const boxY = height * (isCompactSquare ? 0.14 : 0.18);

    roundRectPath(ctx, boxX, boxY, boxW, boxH, 30 * uiScale);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2 * uiScale;
    ctx.stroke();

    const metrics = [
      { value: stats.totalKm.toLocaleString('tr-TR'), label: t.common.km, accent: '#FF6B3D' },
      { value: String(stats.cityCount), label: t.common.city, accent: '#FFFFFF' },
      { value: String(stats.countryCount), label: t.common.country, accent: '#9CC2F0' },
    ];

    metrics.forEach((m, i) => {
      const mx = boxX + (boxW / 3) * (i + 0.5);
      const maxColW = boxW / 3 - 20 * uiScale;
      const numSize = m.value.length >= 6 ? 28 : m.value.length >= 5 ? 34 : 40;
      ctx.fillStyle = m.accent;
      ctx.font = `800 ${Math.round(numSize * uiScale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(m.value, mx, boxY + (isCompactSquare ? 34 : 42) * uiScale, maxColW);

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = `600 ${Math.round(16 * uiScale)}px "DM Sans", sans-serif`;
      ctx.fillText(m.label, mx, boxY + (isCompactSquare ? 88 : 98) * uiScale, maxColW);
    });

    // Fanned Postcard / Polaroid Photo Deck underneath the stats
    if (photos.length > 0) {
      const deckCenterX = width / 2;
      const deckCenterY = height * (isCompactSquare ? 0.67 : 0.64);
      const cardW = isCompactSquare ? width * 0.34 : width * 0.44;
      const cardH = cardW * 0.78;
      const mid = (photos.length - 1) / 2;
      const fan = scene.deckProgress;

      photos.forEach((ref, idx) => {
        const img = imageCache.get(ref.photo.dataUrl);
        if (!img) return;
        const offset = idx - mid;
        const angle = offset * 0.21 * fan;
        const shiftX = offset * (isCompactSquare ? 86 : 68) * uiScale * fan;
        const shiftY = Math.abs(offset) * 18 * uiScale * fan + (1 - fan) * 60 * uiScale;

        ctx.save();
        ctx.translate(deckCenterX + shiftX, deckCenterY + shiftY);
        ctx.rotate(angle);

        const pad = 10 * uiScale;
        ctx.shadowColor = 'rgba(0,0,0,0.42)';
        ctx.shadowBlur = 24 * uiScale;
        ctx.shadowOffsetY = 10 * uiScale;
        roundRectPath(
          ctx,
          -cardW / 2 - pad,
          -cardH / 2 - pad,
          cardW + pad * 2,
          cardH + pad + 40 * uiScale,
          16 * uiScale
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.shadowColor = 'transparent';

        ctx.save();
        roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 10 * uiScale);
        ctx.clip();
        drawImageCover(ctx, img, -cardW / 2, -cardH / 2, cardW, cardH);
        ctx.restore();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0B1D3A';
        ctx.font = `700 ${Math.round(16 * uiScale)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(ref.city, 0, cardH / 2 + 20 * uiScale, cardW - 8 * uiScale);

        ctx.restore();
      });
    }

    ctx.restore();
  }
}
