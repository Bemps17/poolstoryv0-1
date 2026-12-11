import { describe, it, expect, beforeEach } from 'vitest';
import { CHANGELOG, parseChangelog } from '../services/changelog';
import { parseRelease } from '../services/updater';
import { useErrorLogStore } from '../stores/useErrorLogStore';
import pkg from '../../package.json';

describe('changelog', () => {
  it('parses headings and items', () => {
    const entries = parseChangelog('# T\n\n## 1.2.0 — 3 mars\n- a\n- b\n\n## 1.1.0 — 1 mars\n- c\n');
    expect(entries).toEqual([
      { version: '1.2.0', date: '3 mars', items: ['a', 'b'] },
      { version: '1.1.0', date: '1 mars', items: ['c'] },
    ]);
  });

  it('starts with the version in package.json', () => {
    expect(CHANGELOG[0].version).toBe(pkg.version);
    expect(CHANGELOG[0].items.length).toBeGreaterThan(0);
  });
});

describe('releases', () => {
  const release = {
    tag_name: 'build-42',
    name: 'PoolStory 0.6.0 (build 42)',
    body: '- a',
    published_at: '2026-12-11T10:00:00Z',
    assets: [{ name: 'poolstory.apk', browser_download_url: 'https://example.test/poolstory.apk' }],
  };

  it('reads build number, version and APK', () => {
    expect(parseRelease(release)).toMatchObject({ build: 42, version: '0.6.0', apkUrl: 'https://example.test/poolstory.apk' });
  });

  it('ignores releases without an APK or a build tag', () => {
    expect(parseRelease({ ...release, assets: [] })).toBeNull();
    expect(parseRelease({ ...release, tag_name: 'v1' })).toBeNull();
  });
});

describe('error log', () => {
  beforeEach(() => useErrorLogStore.setState({ entries: [] }));

  it('groups identical consecutive errors', () => {
    const add = useErrorLogStore.getState().add;
    const e = { source: 'error' as const, message: 'boom', version: '1', screen: 'quick' };
    add(e);
    add(e);
    add({ ...e, message: 'other' });
    const entries = useErrorLogStore.getState().entries;
    expect(entries.map((x) => [x.message, x.count])).toEqual([
      ['other', 1],
      ['boom', 2],
    ]);
  });
});
