import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'fr.astreval.terresmaudites',
  appName: 'Les Terres Maudites',
  webDir: 'www',
  bundledWebRuntime: false,
  backgroundColor: '#100d10',
  android: {
    allowMixedContent: false
  }
};

export default config;
