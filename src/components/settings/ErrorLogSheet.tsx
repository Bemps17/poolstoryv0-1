import { useState } from 'react';
import { Share2, Trash2 } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Sheet } from '../ui/Sheet';
import { useErrorLogStore, formatErrorReport } from '../../stores/useErrorLogStore';
import { getAppVersion } from '../../services/appInfo';

const SOURCE_LABEL = { error: 'Erreur', promise: 'Erreur async', react: 'Plantage', console: 'Console' } as const;

/** On-device error journal: read, share as text, clear. */
export function ErrorLogSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { entries, clear } = useErrorLogStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const v = await getAppVersion();
    const text = formatErrorReport(entries, `Journal d'erreurs PoolStory ${v.version} (build ${v.build}) · ${navigator.userAgent}`);
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title: "Journal d'erreurs PoolStory", text, dialogTitle: 'Partager le journal' });
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    }
  };

  return (
    <Sheet open={open} title="Journal d’erreurs" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {entries.length === 0 ? (
          <p className="py-6 text-center text-[15px] text-muted">Aucune erreur enregistrée. Tout va bien.</p>
        ) : (
          <>
            <p className="text-sm text-muted">
              {entries.length} erreur{entries.length > 1 ? 's' : ''}, la plus récente en haut. Le journal reste sur ce téléphone, sauf si tu le partages.
            </p>
            <ul className="flex flex-col gap-2">
              {entries.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                    aria-expanded={expanded === e.id}
                    className="flex w-full flex-col gap-1 rounded-xl bg-surface-2 p-3 text-left"
                  >
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <span className="font-semibold text-danger">{SOURCE_LABEL[e.source]}</span>
                      {new Date(e.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                      {e.count > 1 && <span className="rounded-full bg-line px-1.5 text-ink-soft">×{e.count}</span>}
                    </span>
                    <span className={`font-mono text-xs break-words text-ink ${expanded === e.id ? '' : 'line-clamp-2'}`}>{e.message}</span>
                    {expanded === e.id && (
                      <span className="font-mono text-[11px] break-words whitespace-pre-wrap text-faint">
                        v{e.version} · écran {e.screen}
                        {e.stack ? `\n${e.stack}` : ''}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={clear} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 font-semibold text-danger">
                <Trash2 size={18} aria-hidden="true" /> Effacer
              </button>
              <button
                type="button"
                onClick={() => void share()}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-ink"
              >
                <Share2 size={18} aria-hidden="true" /> {copied ? 'Copié' : 'Partager'}
              </button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
