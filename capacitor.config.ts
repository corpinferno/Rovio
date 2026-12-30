import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rovio.travel',
  appName: 'ROVIO',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
  android: {
    backgroundColor: '#0B1D3A',
    allowMixedContent: true,
  },
};

export default config;
