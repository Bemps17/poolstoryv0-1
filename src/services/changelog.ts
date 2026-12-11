import changelogSource from '../../CHANGELOG.md?raw';

export interface ChangelogEntry {
  version: string;
  date: string;
  items: string[];
}

/** Parses CHANGELOG.md: "## version — date" headings followed by "- item" lines. */
export function parseChangelog(md: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  for (const line of md.split('\n')) {
    const heading = /^##\s+(\S+)\s*(?:—|-)?\s*(.*)$/.exec(line);
    if (heading) {
      entries.push({ version: heading[1], date: heading[2].trim(), items: [] });
      continue;
    }
    const item = /^\s*[-*]\s+(.*)$/.exec(line);
    if (item && entries.length > 0) entries[entries.length - 1].items.push(item[1].trim());
  }
  return entries;
}

export const CHANGELOG = parseChangelog(changelogSource);
