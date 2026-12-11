import { useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { Sheet, primaryButtonClass } from '../ui/Sheet';
import { useUpdateStore } from '../../stores/useUpdateStore';
import { canInstallUpdates, downloadAndInstall, ensureInstallAllowed } from '../../services/updater';
import { getAppVersion, type AppVersion } from '../../services/appInfo';
import { reportError } from '../../services/errorReporting';
import { NotesList } from './ChangelogSheet';

/** Checks GitHub for a newer signed APK, then downloads it and opens Android's installer. */
export function UpdateSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { status, update, error, check } = useUpdateStore();
  const [current, setCurrent] = useState<AppVersion | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [installError, setInstallError] = useState<string | null>(null);

  useEffect(() => {
    void getAppVersion().then(setCurrent);
  }, []);

  useEffect(() => {
    if (open && status !== 'checking' && status !== 'available') void check();
    // Check each time the sheet opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const install = async () => {
    if (!update) return;
    setInstallError(null);
    try {
      if (!(await ensureInstallAllowed())) {
        setInstallError('Autorise PoolStory à installer des applications dans l’écran qui vient de s’ouvrir, puis touche à nouveau « Installer ».');
        return;
      }
      setProgress(0);
      await downloadAndInstall(update, setProgress);
    } catch (e) {
      reportError('promise', e);
      setInstallError(`Le téléchargement a échoué : ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setProgress(null);
    }
  };

  return (
    <Sheet open={open} title="Mise à jour" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Version installée : <span className="font-semibold text-ink">{current ? `${current.version} (build ${current.build})` : '…'}</span>
        </p>

        {status === 'checking' && <p className="text-[15px] text-ink-soft">Recherche d’une nouvelle version…</p>}
        {status === 'up-to-date' && <p className="text-[15px] text-ink-soft">Tu as la dernière version.</p>}
        {status === 'error' && (
          <p className="text-[15px] text-danger">Impossible de vérifier ({error}). Il faut une connexion internet.</p>
        )}

        {status === 'available' && update && (
          <>
            <div className="rounded-2xl bg-surface-2 p-4">
              <p className="font-display text-lg font-semibold">
                Version {update.version} <span className="text-sm font-normal text-muted">(build {update.build})</span>
              </p>
              <p className="mb-3 text-xs text-muted">Publiée le {new Date(update.publishedAt).toLocaleDateString('fr-FR')}</p>
              <NotesList items={update.notes.split('\n').map((l) => l.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean)} />
            </div>
            {canInstallUpdates() ? (
              <button type="button" onClick={() => void install()} disabled={progress !== null} className={primaryButtonClass}>
                <Download size={18} aria-hidden="true" />
                {progress === null ? 'Télécharger et installer' : `Téléchargement… ${Math.round(progress * 100)} %`}
              </button>
            ) : (
              <p className="text-sm text-muted">La mise à jour s’installe depuis l’app Android.</p>
            )}
            {progress !== null && (
              <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div className="h-full bg-accent transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
            )}
            <p className="text-xs text-faint">Tes positions et tes résultats sont conservés : l’app est mise à jour, pas réinstallée.</p>
          </>
        )}

        {installError && <p className="text-sm text-danger">{installError}</p>}

        {status !== 'available' && (
          <button
            type="button"
            onClick={() => void check()}
            disabled={status === 'checking'}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 font-semibold disabled:opacity-50"
          >
            <RefreshCw size={18} aria-hidden="true" className={status === 'checking' ? 'animate-spin' : ''} /> Vérifier à nouveau
          </button>
        )}
      </div>
    </Sheet>
  );
}
