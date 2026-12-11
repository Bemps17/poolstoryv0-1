import { useState, type ReactNode } from 'react';
import { BookOpen, ChevronRight, Box, Vibrate, Ruler, Trash2, Check, Download, Sparkles, Bug, Archive } from 'lucide-react';
import { ScreenHeader } from '../ui/ScreenHeader';
import { Sheet } from '../ui/Sheet';
import { THEMES, type ThemeKey } from '../../config/constants';
import { RULESETS, type RuleSet } from '../../data/rules';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useNavStore } from '../../stores/useNavStore';
import { usePositionsStore } from '../../stores/usePositionsStore';
import { usePracticeStore } from '../../stores/usePracticeStore';
import { useBackHandler } from '../../hooks/useBackHandler';
import { useUpdateStore } from '../../stores/useUpdateStore';
import { useErrorLogStore } from '../../stores/useErrorLogStore';
import { UpdateSheet } from './UpdateSheet';
import { ChangelogSheet } from './ChangelogSheet';
import { ErrorLogSheet } from './ErrorLogSheet';
import { BackupSheet } from './BackupSheet';
import { CHANGELOG } from '../../services/changelog';

const CLOTHS: ThemeKey[] = ['standard', 'tournament', 'classic'];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-semibold tracking-[0.08em] text-muted uppercase">{title}</h2>
      <div className="flex flex-col overflow-hidden rounded-2xl bg-surface">{children}</div>
    </section>
  );
}

function ToggleRow({ icon, label, hint, checked, onChange }: { icon: ReactNode; label: string; hint?: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex min-h-14 items-center gap-3.5 border-b border-line/60 px-4 py-3 text-left last:border-b-0"
    >
      <span className="text-ink-soft" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-line'}`}>
        <span
          className={`absolute top-1 size-5 rounded-full bg-ink shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`}
        />
      </span>
    </button>
  );
}

function LinkRow({ icon, label, hint, onClick, danger, badge }: { icon: ReactNode; label: string; hint?: string; onClick: () => void; danger?: boolean; badge?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-14 items-center gap-3.5 border-b border-line/60 px-4 py-3 text-left last:border-b-0 ${danger ? 'text-danger' : ''}`}
    >
      <span className={danger ? '' : 'text-ink-soft'} aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      {badge && <span className="size-2.5 rounded-full bg-brass" aria-hidden="true" />}
      {!danger && <ChevronRight size={18} className="text-faint" aria-hidden="true" />}
    </button>
  );
}

/** Rule text: blank lines separate paragraphs, • starts a list item, **x** is a small heading. */
function RuleBody({ body }: { body: string }) {
  return (
    <div className="flex flex-col gap-2 text-[14px] leading-relaxed text-ink-soft">
      {body.split('\n').map((line, i) => {
        const l = line.trim();
        if (!l) return null;
        if (/^\*\*.*\*\*$/.test(l)) return <p key={i} className="pt-1 font-semibold text-ink">{l.replace(/\*\*/g, '')}</p>;
        if (l.startsWith('•') || l.startsWith('-'))
          return (
            <p key={i} className="flex gap-2 pl-1">
              <span className="text-brass">•</span>
              <span>{l.replace(/^[•-]\s*/, '')}</span>
            </p>
          );
        return <p key={i}>{l}</p>;
      })}
    </div>
  );
}

/** Settings, rules and data, in the app's style (replaces the old side menu). */
export function SettingsScreen() {
  const { theme, setTheme, is3D, toggle3D, showGuides, toggleGuides, hapticEnabled, toggleHaptic } = useSettingsStore();
  const { go, previous } = useNavStore();
  const positionsCount = usePositionsStore((s) => s.positions.length);
  // The last opened rule set stays in the sheet while it slides out.
  const [rulesId, setRulesId] = useState<RuleSet['id']>('ultimate');
  const [rulesOpen, setRulesOpen] = useState(false);
  const rules = RULESETS.find((r) => r.id === rulesId) ?? RULESETS[0];
  const [confirm, setConfirm] = useState<'positions' | 'practice' | null>(null);
  const [sheet, setSheet] = useState<'update' | 'changelog' | 'errors' | 'backup' | null>(null);
  const updateAvailable = useUpdateStore((s) => s.status === 'available');
  const errorCount = useErrorLogStore((s) => s.entries.length);

  const back = () => go(previous === 'settings' ? 'quick' : previous);
  useBackHandler(true, back);

  const eraseAll = () => {
    if (confirm === 'positions') usePositionsStore.setState({ positions: [], currentId: null });
    if (confirm === 'practice') usePracticeStore.setState({ results: {} });
    setConfirm(null);
  };

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink">
      <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col gap-3 px-4 pt-4">
        <ScreenHeader title="Réglages" onBack={back} backLabel="Retour" />

        <div className="-mx-4 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-10">
          <section className="flex flex-col gap-2">
            <h2 className="px-1 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Tapis</h2>
            <div role="radiogroup" aria-label="Couleur du tapis" className="grid grid-cols-3 gap-2.5">
              {CLOTHS.map((key) => {
                const t = THEMES[key];
                const selected = theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTheme(key)}
                    className={`flex flex-col gap-2 rounded-2xl bg-surface p-2.5 text-left transition-transform active:scale-95 ${
                      selected ? 'ring-2 ring-accent' : ''
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="relative block aspect-[2/1] w-full rounded-lg p-[5px]"
                      style={{ background: `linear-gradient(180deg, ${t.railStops[0]}, ${t.railStops[3]})` }}
                    >
                      <span className="block h-full w-full rounded-[3px]" style={{ background: t.cloth }} />
                      {selected && (
                        <span className="absolute top-1/2 left-1/2 flex size-6 -translate-1/2 items-center justify-center rounded-full bg-accent text-accent-ink">
                          <Check size={14} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="px-0.5 text-[13px] font-semibold">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <Section title="Table">
            <ToggleRow icon={<Box size={20} />} label="Vue 3D" hint="Aussi accessible depuis le bouton 3D de la table" checked={is3D} onChange={toggle3D} />
            <ToggleRow icon={<Ruler size={20} />} label="Ligne de départ et D" hint="Tracés sur le tapis en vue 2D" checked={showGuides} onChange={toggleGuides} />
            <ToggleRow icon={<Vibrate size={20} />} label="Vibrations" hint="Petit retour quand on pose une bille" checked={hapticEnabled} onChange={toggleHaptic} />
          </Section>

          <Section title="Jeu">
            {RULESETS.map((r) => (
              <LinkRow key={r.id} icon={<BookOpen size={20} />} label={r.title} hint={r.subtitle} onClick={() => {
                  setRulesId(r.id);
                  setRulesOpen(true);
                }} />
            ))}
          </Section>

          <Section title="Application">
            <LinkRow
              icon={<Download size={20} />}
              label={updateAvailable ? 'Mise à jour disponible' : 'Rechercher une mise à jour'}
              hint={`Version ${CHANGELOG[0]?.version ?? ''}`}
              onClick={() => setSheet('update')}
              badge={updateAvailable}
            />
            <LinkRow icon={<Sparkles size={20} />} label="Nouveautés" hint="Ce qui a changé à chaque version" onClick={() => setSheet('changelog')} />
            <LinkRow
              icon={<Bug size={20} />}
              label="Journal d’erreurs"
              hint={errorCount === 0 ? 'Aucune erreur' : `${errorCount} erreur${errorCount > 1 ? 's' : ''} enregistrée${errorCount > 1 ? 's' : ''}`}
              onClick={() => setSheet('errors')}
            />
          </Section>

          <Section title="Données">
            <LinkRow
              icon={<Archive size={20} />}
              label="Sauvegarder et restaurer"
              hint="Positions, résultats et réglages dans un fichier"
              onClick={() => setSheet('backup')}
            />
            <LinkRow
              icon={<Trash2 size={20} />}
              label="Effacer mes positions"
              hint={`${positionsCount} position${positionsCount > 1 ? 's' : ''} enregistrée${positionsCount > 1 ? 's' : ''} sur ce téléphone`}
              onClick={() => setConfirm('positions')}
              danger
            />
            <LinkRow icon={<Trash2 size={20} />} label="Effacer mes résultats d’exercices" onClick={() => setConfirm('practice')} danger />
          </Section>

          <p className="px-1 text-center text-xs text-faint">PoolStory · fonctionne hors ligne, rien ne quitte ton téléphone sans toi</p>
        </div>
      </div>

      <UpdateSheet open={sheet === 'update'} onClose={() => setSheet(null)} />
      <ChangelogSheet open={sheet === 'changelog'} onClose={() => setSheet(null)} />
      <ErrorLogSheet open={sheet === 'errors'} onClose={() => setSheet(null)} />
      <BackupSheet open={sheet === 'backup'} onClose={() => setSheet(null)} />

      <Sheet open={rulesOpen} title={rules.title} onClose={() => setRulesOpen(false)}>
        <div className="flex flex-col gap-5">
          <p className="text-sm text-muted">{rules.source}</p>
          {rules.sections.map((s) => (
            <section key={s.title} className="flex flex-col gap-2">
              <h3 className="font-display text-base font-semibold text-ink">{s.title}</h3>
              <RuleBody body={s.body} />
            </section>
          ))}
        </div>
      </Sheet>

      <Sheet open={confirm !== null} title={confirm === 'positions' ? 'Effacer toutes les positions ?' : 'Effacer les résultats ?'} onClose={() => setConfirm(null)}>
        <div className="flex flex-col gap-3">
          <p className="text-[15px] text-ink-soft">
            {confirm === 'positions'
              ? 'Toutes les positions enregistrées seront supprimées. La table actuelle reste en place.'
              : 'Les compteurs de réussite de tous les exercices repartent à zéro.'}
          </p>
          <button type="button" onClick={eraseAll} className="flex h-12 items-center justify-center rounded-xl bg-danger/15 font-semibold text-danger">
            Effacer
          </button>
          <button type="button" onClick={() => setConfirm(null)} className="flex h-12 items-center justify-center rounded-xl bg-surface-2 font-semibold">
            Annuler
          </button>
        </div>
      </Sheet>
    </div>
  );
}
