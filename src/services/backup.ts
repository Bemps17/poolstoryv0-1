import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { SavedPosition } from '../types';
import { usePositionsStore } from '../stores/usePositionsStore';
import { usePracticeStore } from '../stores/usePracticeStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { BUNDLED_VERSION } from './appInfo';

/**
 * Backup of the player's data in one JSON file, to move it to another phone or
 * keep it across a reinstall. Each store is saved as its raw persisted value
 * (`{ state, version }`), so restoring goes through the store's own `migrate`:
 * an old backup still loads in a newer app.
 */
export const BACKUP_APP = 'poolstory';
export const BACKUP_FORMAT = 1;

/** The stores worth saving. Error journal and update state stay on the phone. */
const STORES = {
  'poolstory-positions': usePositionsStore,
  'poolstory-practice': usePracticeStore,
  'poolstory-settings': useSettingsStore,
  'poolstory-balls': useBallsStore,
} as const;
type StoreKey = keyof typeof STORES;
const STORE_KEYS = Object.keys(STORES) as StoreKey[];

interface Persisted {
  state: Record<string, unknown>;
  version?: number;
}

export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: number;
  appVersion: string;
  stores: Partial<Record<StoreKey, Persisted>>;
}

export class BackupError extends Error {}

export function buildBackup(now = Date.now()): BackupFile {
  const stores: BackupFile['stores'] = {};
  for (const key of STORE_KEYS) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      stores[key] = JSON.parse(raw) as Persisted;
    } catch {
      // A corrupt entry is skipped rather than blocking the whole backup.
    }
  }
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now, appVersion: BUNDLED_VERSION.version, stores };
}

const isPersisted = (v: unknown): v is Persisted =>
  typeof v === 'object' && v !== null && typeof (v as Persisted).state === 'object' && (v as Persisted).state !== null;

/** Reads a backup file, with an error message meant for the player. */
export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError("Ce fichier n'est pas une sauvegarde PoolStory.");
  }
  const file = data as Partial<BackupFile>;
  if (typeof data !== 'object' || data === null || file.app !== BACKUP_APP || typeof file.stores !== 'object' || file.stores === null) {
    throw new BackupError("Ce fichier n'est pas une sauvegarde PoolStory.");
  }
  if (typeof file.format !== 'number' || file.format > BACKUP_FORMAT) {
    throw new BackupError("Cette sauvegarde vient d'une version plus récente de l'app : mets d'abord l'app à jour.");
  }
  const stores: BackupFile['stores'] = {};
  for (const key of STORE_KEYS) {
    const value = (file.stores as Record<string, unknown>)[key];
    if (isPersisted(value)) stores[key] = value;
  }
  return {
    app: BACKUP_APP,
    format: file.format,
    exportedAt: typeof file.exportedAt === 'number' ? file.exportedAt : 0,
    appVersion: typeof file.appVersion === 'string' ? file.appVersion : '?',
    stores,
  };
}

export function backupSummary(file: BackupFile): { positions: number; drills: number } {
  const positions = file.stores['poolstory-positions']?.state.positions;
  const results = file.stores['poolstory-practice']?.state.results;
  return {
    positions: Array.isArray(positions) ? positions.length : 0,
    drills: results && typeof results === 'object' ? Object.keys(results).length : 0,
  };
}

/** Positions from both sides, by id; when both have one, the most recently edited wins. */
export function mergePositions(current: SavedPosition[], restored: SavedPosition[]): SavedPosition[] {
  const byId = new Map<string, SavedPosition>();
  for (const p of current) byId.set(p.id, p);
  for (const p of restored) {
    const mine = byId.get(p.id);
    if (!mine || (p.updatedAt ?? 0) >= (mine.updatedAt ?? 0)) byId.set(p.id, p);
  }
  return [...byId.values()].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}

/**
 * Restores a backup. Positions are merged with the ones already on the phone
 * (nothing is lost); exercise results, settings and the table are replaced.
 */
export async function restoreBackup(file: BackupFile): Promise<void> {
  const before = usePositionsStore.getState().positions;
  for (const key of STORE_KEYS) {
    const value = file.stores[key];
    if (!value) continue;
    localStorage.setItem(key, JSON.stringify(value));
    await STORES[key].persist.rehydrate();
  }
  const restored = usePositionsStore.getState().positions;
  usePositionsStore.setState({ positions: mergePositions(before, restored) });
}

const fileName = (at: number) => `poolstory-sauvegarde-${new Date(at).toISOString().slice(0, 10)}.json`;

/** Writes the backup and lets the player send it somewhere (Drive, mail…), or downloads it in a browser. */
export async function exportBackup(): Promise<void> {
  const file = buildBackup();
  const text = JSON.stringify(file);
  const name = fileName(file.exportedAt);
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({ path: `backups/${name}`, data: text, directory: Directory.Cache, encoding: Encoding.UTF8, recursive: true });
    await Share.share({ title: 'Sauvegarde PoolStory', files: [uri], dialogTitle: 'Enregistrer la sauvegarde' });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
