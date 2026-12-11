import { useRef, useState, type ChangeEvent } from 'react';
import { FileDown, FileUp } from 'lucide-react';
import { Sheet } from '../ui/Sheet';
import { BackupError, backupSummary, exportBackup, parseBackup, restoreBackup, type BackupFile } from '../../services/backup';
import { reportError } from '../../services/errorReporting';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** Save all the player's data to a file, or restore it from one. */
export function BackupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    setPending(null);
    setMessage(null);
    onClose();
  };

  const save = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await exportBackup();
      setMessage({ text: 'Sauvegarde prête. Garde le fichier dans un endroit sûr (Drive, mail…).' });
    } catch (e) {
      // Closing the share menu without choosing is not an error.
      if (!/cancel/i.test(String((e as Error)?.message ?? e))) {
        reportError('error', e);
        setMessage({ text: "La sauvegarde n'a pas pu être créée.", error: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMessage(null);
    try {
      setPending(parseBackup(await file.text()));
    } catch (err) {
      setMessage({ text: err instanceof BackupError ? err.message : 'Impossible de lire ce fichier.', error: true });
    }
  };

  const restore = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await restoreBackup(pending);
      setPending(null);
      setMessage({ text: 'Sauvegarde restaurée.' });
    } catch (e) {
      reportError('error', e);
      setMessage({ text: "La restauration a échoué. Tes données actuelles n'ont pas été effacées.", error: true });
    } finally {
      setBusy(false);
    }
  };

  const summary = pending ? backupSummary(pending) : null;

  return (
    <Sheet open={open} title={pending ? 'Restaurer cette sauvegarde ?' : 'Sauvegarde'} onClose={close}>
      <div className="flex flex-col gap-3">
        {pending && summary ? (
          <>
            <p className="text-[15px] text-ink-soft">
              Sauvegarde du {new Date(pending.exportedAt).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })} (version {pending.appVersion}) :{' '}
              {plural(summary.positions, 'position')}
              {summary.drills > 0 ? `, résultats de ${plural(summary.drills, 'exercice')}` : ''}.
            </p>
            <p className="text-sm text-muted">
              Les positions s'ajoutent à celles du téléphone. Les résultats d'exercices, les réglages et la table en cours sont remplacés.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void restore()}
              className="flex h-12 items-center justify-center rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-60"
            >
              Restaurer
            </button>
            <button type="button" onClick={() => setPending(null)} className="flex h-12 items-center justify-center rounded-xl bg-surface-2 font-semibold">
              Annuler
            </button>
          </>
        ) : (
          <>
            <p className="text-[15px] text-ink-soft">
              Un seul fichier avec tes positions, tes résultats d'exercices et tes réglages. Utile avant de désinstaller l'app ou pour passer à un autre téléphone.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void save()}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-60"
            >
              <FileDown size={18} aria-hidden="true" /> Sauvegarder dans un fichier
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 font-semibold disabled:opacity-60"
            >
              <FileUp size={18} aria-hidden="true" /> Restaurer une sauvegarde
            </button>
          </>
        )}
        {message && (
          <p role="status" className={`text-center text-sm ${message.error ? 'text-danger' : 'text-accent'}`}>
            {message.text}
          </p>
        )}
        <input ref={inputRef} type="file" className="hidden" onChange={(e) => void pick(e)} data-testid="backup-input" />
      </div>
    </Sheet>
  );
}
