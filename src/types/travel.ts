export type TransportType =
  | 'car'
  | 'suv'
  | 'pickup'
  | 'plane'
  | 'train'
  | 'tram'
  | 'bus'
  | 'motorcycle'
  | 'bicycle'
  | 'ship'
  | 'walk';

export interface VehicleColorOption {
  id: string;
  hex: string;
  accentHex: string;
  tr: string;
  en: string;
}

export const VEHICLE_COLORS: VehicleColorOption[] = [
  { id: 'terracotta', hex: '#C85A32', accentHex: '#F09A73', tr: 'Terakota', en: 'Terracotta' },
  { id: 'crimson', hex: '#C9363E', accentHex: '#F0757C', tr: 'Kırmızı', en: 'Crimson' },
  { id: 'amber', hex: '#D98218', accentHex: '#F5B864', tr: 'Kehribar', en: 'Amber' },
  { id: 'sun', hex: '#D4A81E', accentHex: '#F4D86B', tr: 'Güneş Sarısı', en: 'Sun Yellow' },
  { id: 'emerald', hex: '#1E8A5E', accentHex: '#63C99D', tr: 'Zümrüt', en: 'Emerald' },
  { id: 'teal', hex: '#0B6B72', accentHex: '#59C4CC', tr: 'Turkuaz', en: 'Teal' },
  { id: 'cobalt', hex: '#2262B3', accentHex: '#6DA4EA', tr: 'Kobalt Mavi', en: 'Cobalt Blue' },
  { id: 'indigo', hex: '#4348A8', accentHex: '#8E93E6', tr: 'İndigo', en: 'Indigo' },
  { id: 'violet', hex: '#7A42A6', accentHex: '#B887DF', tr: 'Mor', en: 'Violet' },
  { id: 'rose', hex: '#B84072', accentHex: '#EA84AD', tr: 'Gül', en: 'Rose' },
  { id: 'graphite', hex: '#344047', accentHex: '#7A8D96', tr: 'Grafit', en: 'Graphite' },
  { id: 'pearl', hex: '#EAECEF', accentHex: '#94A3AD', tr: 'İnci Beyazı', en: 'Pearl White' },
];

export const DEFAULT_VEHICLE_COLOR = VEHICLE_COLORS[0].hex;

export interface TransportMeta {
  id: TransportType;
  labelTr: string;
  labelEn: string;
  dashed: boolean;
  curveFactor: number;
  category: 'ground' | 'air' | 'rail' | 'water';
}

export const TRANSPORT_TYPES: TransportMeta[] = [
  { id: 'car', labelTr: 'Otomobil', labelEn: 'Car', dashed: false, curveFactor: 0.05, category: 'ground' },
  { id: 'suv', labelTr: 'SUV', labelEn: 'SUV', dashed: false, curveFactor: 0.06, category: 'ground' },
  { id: 'pickup', labelTr: 'Pickup', labelEn: 'Pickup', dashed: false, curveFactor: 0.05, category: 'ground' },
  { id: 'plane', labelTr: 'Uçak', labelEn: 'Plane', dashed: true, curveFactor: 0.26, category: 'air' },
  { id: 'train', labelTr: 'Tren', labelEn: 'Train', dashed: false, curveFactor: 0.08, category: 'rail' },
  { id: 'tram', labelTr: 'Tramvay', labelEn: 'Tram', dashed: false, curveFactor: 0.06, category: 'rail' },
  { id: 'bus', labelTr: 'Otobüs', labelEn: 'Bus', dashed: false, curveFactor: 0.05, category: 'ground' },
  { id: 'motorcycle', labelTr: 'Motosiklet', labelEn: 'Motorcycle', dashed: false, curveFactor: 0.06, category: 'ground' },
  { id: 'bicycle', labelTr: 'Bisiklet', labelEn: 'Bicycle', dashed: false, curveFactor: 0.04, category: 'ground' },
  { id: 'ship', labelTr: 'Gemi / Feribot', labelEn: 'Ship / Ferry', dashed: true, curveFactor: 0.16, category: 'water' },
  { id: 'walk', labelTr: 'Yürüyüş', labelEn: 'Walk', dashed: true, curveFactor: 0.03, category: 'ground' },
];

export const getTransportMeta = (type: TransportType): TransportMeta => {
  return TRANSPORT_TYPES.find((item) => item.id === type) ?? TRANSPORT_TYPES[0];
};

export interface StopPhoto {
  id: string;
  dataUrl: string;
  caption?: string;
}

export interface Stop {
  id: string;
  city: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
  order: number;
  note?: string;
  photos: StopPhoto[];
}

export interface RouteLeg {
  id: string;
  fromStopId: string;
  toStopId: string;
  transport: TransportType;
  vehicleColor: string;
  distanceKm: number;
}

export interface Trip {
  id: string;
  name: string;
  coverImage?: string;
  defaultTransport: TransportType;
  defaultVehicleColor: string;
  stops: Stop[];
  routes: RouteLeg[];
  updatedAt: string;
}

export type AnimationSpeed = 0.5 | 0.75 | 1 | 1.5 | 2;
export type ThemeMode = 'system' | 'light' | 'dark';
export type Language = 'tr' | 'en' | 'ja' | 'ko' | 'de' | 'fr' | 'es';

export interface LanguageOption {
  id: Language;
  nativeLabel: string;
  shortCode: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'tr', nativeLabel: 'Türkçe', shortCode: 'TR' },
  { id: 'en', nativeLabel: 'English', shortCode: 'EN' },
  { id: 'ja', nativeLabel: '日本語', shortCode: 'JA' },
  { id: 'ko', nativeLabel: '한국어', shortCode: 'KO' },
  { id: 'de', nativeLabel: 'Deutsch', shortCode: 'DE' },
  { id: 'fr', nativeLabel: 'Français', shortCode: 'FR' },
  { id: 'es', nativeLabel: 'Español', shortCode: 'ES' },
];

export interface SavedVideo {
  id: string;
  tripId: string;
  tripName: string;
  coverImage?: string;
  speed: AnimationSpeed;
  durationSec: number;
  cityCount: number;
  countryCount: number;
  totalKm: number;
  createdAt: string;
  /** Session-only blob URL when freshly exported in browser */
  blobUrl?: string;
  ext?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  language: Language;
}

export type TabId = 'home' | 'trips' | 'videos' | 'settings';
