import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

export interface AppVersion {
  /** e.g. "0.6.0" */
  version: string;
  /** Build number (Android versionCode = CI run number). 0 when unknown (dev). */
  build: number;
}

const webVersion: AppVersion = {
  version: import.meta.env.VITE_APP_VERSION ?? 'dev',
  build: Number(import.meta.env.VITE_BUILD_NUMBER ?? 0),
};

let cached: Promise<AppVersion> | null = null;

/** Version of the installed app (from Android on the phone, from the build in a browser). */
export function getAppVersion(): Promise<AppVersion> {
  cached ??= (async () => {
    if (!Capacitor.isNativePlatform()) return webVersion;
    try {
      const info = await App.getInfo();
      return { version: info.version, build: Number(info.build) || webVersion.build };
    } catch {
      return webVersion;
    }
  })();
  return cached;
}

/** Synchronous best guess, for error reports written before getAppVersion() resolves. */
export const BUNDLED_VERSION = webVersion;
