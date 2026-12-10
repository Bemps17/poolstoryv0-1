import { useState } from 'react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { Sheet, fieldClass, primaryButtonClass } from '../ui/Sheet';
import { usePositionsStore } from '../../stores/usePositionsStore';
import type { SavedPosition } from '../../types';

function defaultPositionName(): string {
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return `Position du ${date}`;
}

interface DetailsFormProps {
  initialName: string;
  initialNote: string;
  submitLabel: string;
  onSubmit: (name: string, note: string) => void;
}

function DetailsForm({ initialName, initialNote, submitLabel, onSubmit }: DetailsFormProps) {
  const [name, setName] = useState(initialName);
  const [note, setNote] = useState(initialNote);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(name, note);
      }}
    >
      <label className="flex flex-col gap-1.5 text-sm font-medium text-muted">
        Nom
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="Ex. : Finale, coup 12"
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-muted">
        Note
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="Ce qui s'est passé, ce qu'il fallait jouer…"
          className={`${fieldClass} resize-none`}
        />
      </label>
      <button type="submit" disabled={!name.trim()} className={primaryButtonClass}>
        {submitLabel}
      </button>
    </form>
  );
}

/** Name + note of the position on the table: creates it if it isn't saved yet. */
export function PositionDetailsSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved?: () => void }) {
  const current = usePositionsStore((s) => s.positions.find((p) => p.id === s.currentId));
  const { createFromBoard, update, saveCurrent } = usePositionsStore();

  return (
    <Sheet open={open} title={current ? 'Détails de la position' : 'Enregistrer la position'} onClose={onClose}>
      <DetailsForm
        key={current?.id ?? 'new'}
        initialName={current?.name ?? defaultPositionName()}
        initialNote={current?.note ?? ''}
        submitLabel={current ? 'Enregistrer' : 'Enregistrer dans la bibliothèque'}
        onSubmit={(name, note) => {
          if (current) {
            update(current.id, { name, note });
            saveCurrent();
          } else {
            createFromBoard(name, note);
          }
          onSaved?.();
          onClose();
        }}
      />
    </Sheet>
  );
}

type ActionView = 'menu' | 'rename' | 'confirm-delete';

/** Rename / duplicate / delete a saved position from the library. */
export function PositionActionsSheet({ position, onClose }: { position: SavedPosition | null; onClose: () => void }) {
  const [view, setView] = useState<ActionView>('menu');
  const { update, duplicate, remove } = usePositionsStore();
  const close = () => {
    setView('menu');
    onClose();
  };

  const row =
    'flex h-14 w-full items-center gap-3 rounded-xl bg-surface-2 px-4 text-left text-[15px] font-medium transition-transform active:scale-[0.98]';

  return (
    <Sheet open={position !== null} title={position?.name ?? ''} onClose={close}>
      {position && view === 'menu' && (
        <div className="flex flex-col gap-2">
          <button type="button" className={row} onClick={() => setView('rename')}>
            <Pencil size={18} aria-hidden="true" /> Renommer et modifier la note
          </button>
          <button
            type="button"
            className={row}
            onClick={() => {
              duplicate(position.id);
              close();
            }}
          >
            <Copy size={18} aria-hidden="true" /> Dupliquer
          </button>
          <button type="button" className={`${row} text-[#FF9C94]`} onClick={() => setView('confirm-delete')}>
            <Trash2 size={18} aria-hidden="true" /> Supprimer
          </button>
        </div>
      )}
      {position && view === 'rename' && (
        <DetailsForm
          initialName={position.name}
          initialNote={position.note}
          submitLabel="Enregistrer"
          onSubmit={(name, note) => {
            update(position.id, { name, note });
            close();
          }}
        />
      )}
      {position && view === 'confirm-delete' && (
        <div className="flex flex-col gap-3">
          <p className="text-[15px] text-ink-soft">Cette position et ses dessins seront supprimés définitivement.</p>
          <button
            type="button"
            className="flex h-12 items-center justify-center rounded-xl bg-[#3A1D1C] font-semibold text-[#FF9C94]"
            onClick={() => {
              remove(position.id);
              close();
            }}
          >
            Supprimer
          </button>
          <button type="button" className="flex h-12 items-center justify-center rounded-xl bg-surface-2 font-semibold" onClick={() => setView('menu')}>
            Annuler
          </button>
        </div>
      )}
    </Sheet>
  );
}
