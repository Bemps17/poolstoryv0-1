import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.poolstory.app',
  appName: 'PoolStory',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
