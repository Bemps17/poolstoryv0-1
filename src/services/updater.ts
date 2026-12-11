import { Capacitor, registerPlugin } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { getAppVersion } from './appInfo';

/** GitHub repository whose releases carry the signed APKs (see .github/workflows/android-apk.yml). */
const REPO = 'Bemps17/poolstoryv0-1';

export interface AvailableUpdate {
  version: string;
  build: number;
  notes: string;
  apkUrl: string;
  publishedAt: string;
}

interface ApkInstallerPlugin {
  canInstall(): Promise<{ allowed: boolean }>;
  openInstallSettings(): Promise<void>;
  install(options: { path: string }): Promise<void>;
}

const ApkInstaller = registerPlugin<ApkInstallerPlugin>('ApkInstaller');

interface GitHubRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  published_at: string;
  assets: { name: string; browser_download_url: string }[];
}

/** Release tags are "build-<versionCode>"; titles "PoolStory <version> (build <n>)". */
export function parseRelease(r: GitHubRelease): AvailableUpdate | null {
  const build = Number(/^build-(\d+)$/.exec(r.tag_name)?.[1]);
  const apk = r.assets.find((a) => a.name.endsWith('.apk'));
  if (!build || !apk) return null;
  const version = /PoolStory\s+(\S+)/.exec(r.name ?? '')?.[1] ?? String(build);
  return { version, build, notes: r.body ?? '', apkUrl: apk.browser_download_url, publishedAt: r.published_at };
}

/** The latest published release, if it is newer than the installed app. */
export async function checkForUpdate(): Promise<{ current: number; update: AvailableUpdate | null }> {
  const { build: current } = await getAppVersion();
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (res.status === 404) return { current, update: null }; // no release yet
  if (!res.ok) throw new Error(`GitHub a répondu ${res.status}`);
  const latest = parseRelease((await res.json()) as GitHubRelease);
  return { current, update: latest && latest.build > current ? latest : null };
}

export const canInstallUpdates = () => Capacitor.isNativePlatform();

/** Whether Android lets PoolStory install apps; if not, opens the setting. */
export async function ensureInstallAllowed(): Promise<boolean> {
  const { allowed } = await ApkInstaller.canInstall();
  if (!allowed) await ApkInstaller.openInstallSettings();
  return allowed;
}

/** Downloads the APK into the app cache, then opens Android's installer. */
export async function downloadAndInstall(update: AvailableUpdate, onProgress: (fraction: number) => void): Promise<void> {
  // Straight in the cache root: since Filesystem 9, downloadFile ignores `recursive` and never creates
  // missing folders ("open failed: ENOENT" on cache/updates/...).
  const path = `poolstory-${update.build}.apk`;
  const listener = await Filesystem.addListener('progress', (p) => {
    if (p.contentLength > 0) onProgress(p.bytes / p.contentLength);
  });
  try {
    await Filesystem.downloadFile({ url: update.apkUrl, path, directory: Directory.Cache, progress: true });
  } finally {
    await listener.remove();
  }
  const { uri } = await Filesystem.getUri({ path, directory: Directory.Cache });
  await ApkInstaller.install({ path: uri });
}
