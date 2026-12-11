import { Sheet } from '../ui/Sheet';
import { CHANGELOG } from '../../services/changelog';

export function NotesList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-[14px] leading-snug text-ink-soft">
          <span className="text-brass" aria-hidden="true">
            •
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** « Nouveautés »: the bundled CHANGELOG.md. `onlyLatest` after an update. */
export function ChangelogSheet({ open, onClose, onlyLatest = false }: { open: boolean; onClose: () => void; onlyLatest?: boolean }) {
  const entries = onlyLatest ? CHANGELOG.slice(0, 1) : CHANGELOG;
  return (
    <Sheet open={open} title={onlyLatest ? 'Quoi de neuf ?' : 'Nouveautés'} onClose={onClose}>
      <div className="flex flex-col gap-5">
        {entries.map((e) => (
          <section key={e.version} className="flex flex-col gap-2">
            <h3 className="flex items-baseline gap-2">
              <span className="font-display text-base font-semibold text-ink">Version {e.version}</span>
              <span className="text-xs text-muted">{e.date}</span>
            </h3>
            <NotesList items={e.items} />
          </section>
        ))}
      </div>
    </Sheet>
  );
}
