/// <reference types="@capacitor/splash-screen" />
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'it.alwe.apps.sensorify',
  appName: 'Sensorify',
  webDir: '.output/public',
  plugins: {
    SystemBars: {
      initialViewportFitValueHint: 'cover',
    },
    SplashScreen: {
      launchAutoHide: false,
      launchFadeOutDuration: 300,
      backgroundColor: '#00E678',
      showSpinner: false,
    },
  },
}

export default config
