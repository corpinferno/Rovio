export interface MajorMapCity {
  name: string;
  lat: number;
  lon: number;
}

/**
 * Curated major metropolitan hubs shown subtly on the map when the camera
 * zooms closely along a moving vehicle's corridor.
 */
export const MAJOR_MAP_CITIES: MajorMapCity[] = [
  // Türkiye & Balkan / Doğu Akdeniz
  { name: 'İstanbul', lat: 41.0082, lon: 28.9784 },
  { name: 'Ankara', lat: 39.9334, lon: 32.8597 },
  { name: 'İzmir', lat: 38.4237, lon: 27.1428 },
  { name: 'Bursa', lat: 40.1885, lon: 29.061 },
  { name: 'Antalya', lat: 36.8969, lon: 30.7133 },
  { name: 'Adana', lat: 37.0, lon: 35.3213 },
  { name: 'Konya', lat: 37.8746, lon: 32.4932 },
  { name: 'Trabzon', lat: 41.0027, lon: 39.7168 },
  { name: 'Samsun', lat: 41.2867, lon: 36.33 },
  { name: 'Sofya', lat: 42.6977, lon: 23.3219 },
  { name: 'Selanik', lat: 40.6401, lon: 22.9444 },
  { name: 'Atina', lat: 37.9838, lon: 23.7275 },
  { name: 'Belgrad', lat: 44.7866, lon: 20.4489 },
  { name: 'Bükreş', lat: 44.4268, lon: 26.1025 },
  { name: 'Üsküp', lat: 41.9981, lon: 21.4254 },
  { name: 'Tiran', lat: 41.3275, lon: 19.8187 },

  // Avrupa
  { name: 'Roma', lat: 41.9028, lon: 12.4964 },
  { name: 'Napoli', lat: 40.8518, lon: 14.2681 },
  { name: 'Floransa', lat: 43.7696, lon: 11.2558 },
  { name: 'Milano', lat: 45.4642, lon: 9.19 },
  { name: 'Venedik', lat: 45.4408, lon: 12.3155 },
  { name: 'Torino', lat: 45.0703, lon: 7.6869 },
  { name: 'Marsilya', lat: 43.2965, lon: 5.3698 },
  { name: 'Lyon', lat: 45.764, lon: 4.8357 },
  { name: 'Nice', lat: 43.7102, lon: 7.262 },
  { name: 'Paris', lat: 48.8566, lon: 2.3522 },
  { name: 'Brüksel', lat: 50.8503, lon: 4.3517 },
  { name: 'Amsterdam', lat: 52.3676, lon: 4.9041 },
  { name: 'Rotterdam', lat: 51.9244, lon: 4.4777 },
  { name: 'Londra', lat: 51.5074, lon: -0.1278 },
  { name: 'Köln', lat: 50.9375, lon: 6.9603 },
  { name: 'Frankfurt', lat: 50.1109, lon: 8.6821 },
  { name: 'Münih', lat: 48.1351, lon: 11.582 },
  { name: 'Hamburg', lat: 53.5511, lon: 9.9937 },
  { name: 'Berlin', lat: 52.52, lon: 13.405 },
  { name: 'Zürih', lat: 47.3769, lon: 8.5417 },
  { name: 'Cenevre', lat: 46.2044, lon: 6.1432 },
  { name: 'Viyana', lat: 48.2082, lon: 16.3738 },
  { name: 'Prag', lat: 50.0755, lon: 14.4378 },
  { name: 'Budapeşte', lat: 47.4979, lon: 19.0402 },
  { name: 'Varşova', lat: 52.2297, lon: 21.0122 },
  { name: 'Zagreb', lat: 45.815, lon: 15.9819 },
  { name: 'Barselona', lat: 41.3874, lon: 2.1686 },
  { name: 'Madrid', lat: 40.4168, lon: -3.7038 },
  { name: 'Lizbon', lat: 38.7223, lon: -9.1393 },
  { name: 'Stockholm', lat: 59.3293, lon: 18.0686 },
  { name: 'Kopenhag', lat: 55.6761, lon: 12.5683 },

  // Asya & Dünya
  { name: 'Bakü', lat: 40.4093, lon: 49.8671 },
  { name: 'Tahran', lat: 35.6892, lon: 51.389 },
  { name: 'Dubai', lat: 25.2048, lon: 55.2708 },
  { name: 'Kahire', lat: 30.0444, lon: 31.2357 },
  { name: 'Moskova', lat: 55.7558, lon: 37.6173 },
  { name: 'Almatı', lat: 43.222, lon: 76.8512 },
  { name: 'Pekin', lat: 39.9042, lon: 116.4074 },
  { name: 'Şanghay', lat: 31.2304, lon: 121.4737 },
  { name: 'Seul', lat: 37.5665, lon: 126.978 },
  { name: 'Busan', lat: 35.1796, lon: 129.0756 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'Nagoya', lat: 35.1815, lon: 136.9066 },
  { name: 'Osaka', lat: 34.6937, lon: 135.5023 },
  { name: 'Fukuoka', lat: 33.5902, lon: 130.4017 },
  { name: 'Bangkok', lat: 13.7563, lon: 100.5018 },
  { name: 'New York', lat: 40.7128, lon: -74.006 },
  { name: 'Chicago', lat: 41.8781, lon: -87.6298 },
  { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
];
