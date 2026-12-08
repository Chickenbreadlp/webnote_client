import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'de.chickenbread.webnote',
  appName: 'Webnote',
  webDir: '.output/public',
  appendUserAgent: 'wnApp/1.0',
  android: {
    backgroundColor: '#000000',
    allowMixedContent: true,
  },
  plugins: {
    SystemBars: {
      // Replaces the v7 `android.adjustMarginsForEdgeToEdge: 'auto'` (removed in v8).
      // 'css' is the v8 default: Capacitor handles insets natively and additionally
      // injects --safe-area-inset-* CSS variables into the webview.
      insetsHandling: 'native',
      style: 'DEFAULT'
    },
  },
};

export default config;
