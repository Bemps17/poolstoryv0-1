import { beforeEach, describe, expect, it } from 'vitest';
import type { SavedPosition } from '../types';
import { BackupError, buildBackup, mergePositions, parseBackup, restoreBackup } from '../services/backup';
import { usePositionsStore } from '../stores/usePositionsStore';
import { usePracticeStore } from '../stores/usePracticeStore';

const pos = (id: string, updatedAt: number, name = id): SavedPosition => ({
  id,
  name,
  note: '',
  discipline: 'ultimatePool',
  balls: [],
  annotations: [],
  createdAt: 0,
  updatedAt,
});

describe('backup', () => {
  beforeEach(() => {
    localStorage.clear();
    usePositionsStore.setState({ positions: [], currentId: null });
    usePracticeStore.setState({ results: {} });
  });

  it('round-trips positions and results through a file', async () => {
    usePositionsStore.setState({ positions: [pos('a', 1)] });
    usePracticeStore.setState({ results: { 'stop-milieu': { success: 3, fail: 1, last: 5 } } });
    const text = JSON.stringify(buildBackup());

    usePositionsStore.setState({ positions: [pos('b', 2)] });
    usePracticeStore.setState({ results: {} });
    await restoreBackup(parseBackup(text));

    expect(usePositionsStore.getState().positions.map((p) => p.id).sort()).toEqual(['a', 'b']);
    expect(usePracticeStore.getState().results['stop-milieu']?.success).toBe(3);
  });

  it('keeps the most recently edited copy of a position', () => {
    const merged = mergePositions([pos('a', 5, 'phone')], [pos('a', 3, 'backup'), pos('c', 1)]);
    expect(merged.find((p) => p.id === 'a')?.name).toBe('phone');
    expect(merged).toHaveLength(2);
  });

  it('rejects files that are not backups', () => {
    expect(() => parseBackup('pas du json')).toThrow(BackupError);
    expect(() => parseBackup('{"app":"autre","stores":{}}')).toThrow(BackupError);
    expect(() => parseBackup('{"app":"poolstory","format":99,"stores":{}}')).toThrow(/plus récente/);
  });
});
