import { useState, type ComponentType } from 'react';
import { MoveUpRight, Minus, CircleDashed, Crosshair, Type, Eraser, Trash2 } from 'lucide-react';
import { ANNOTATION_COLORS, useEditorStore, type DrawTool } from '../../stores/useEditorStore';
import { useBallsStore, generateId } from '../../stores/useBallsStore';
import { Sheet, fieldClass, primaryButtonClass } from '../ui/Sheet';

const TOOLS: { id: DrawTool; label: string; short: string; Icon: ComponentType<{ size?: number }> }[] = [
  { id: 'arrow', label: 'Flèche', short: 'Flèche', Icon: MoveUpRight },
  { id: 'line', label: 'Ligne pointillée', short: 'Ligne', Icon: Minus },
  { id: 'zone', label: 'Zone (cercle)', short: 'Zone', Icon: CircleDashed },
  { id: 'ghost', label: 'Bille fantôme', short: 'Fantôme', Icon: Crosshair },
  { id: 'text', label: 'Texte', short: 'Texte', Icon: Type },
  { id: 'eraser', label: 'Gomme', short: 'Gomme', Icon: Eraser },
];

const HINTS: Record<DrawTool, string> = {
  arrow: 'Glisser pour tracer une flèche',
  line: 'Glisser pour tracer une ligne pointillée',
  zone: 'Toucher pour une zone, glisser pour régler sa taille',
  ghost: 'Toucher pour poser une bille fantôme',
  text: 'Toucher la table pour placer un texte',
  eraser: 'Toucher un dessin pour l’effacer',
};

/** Tools and colours of the Dessin mode (replaces the ball tray). */
export function DrawTools() {
  const { tool, color, setTool, setColor } = useEditorStore();
  const hasAnnotations = useBallsStore((s) => s.annotations.length > 0);
  const clearAnnotations = useBallsStore((s) => s.clearAnnotations);

  return (
    <div className="flex flex-col gap-2">
      <div role="toolbar" aria-label="Outils de dessin" className="grid grid-cols-6 gap-1.5 landscape:grid-cols-3">
        {TOOLS.map(({ id, label, short, Icon }) => {
          const active = tool === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTool(id)}
              aria-label={label}
              aria-pressed={active}
              className={`flex h-13 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition-transform active:scale-95 landscape:h-11 ${
                active ? 'bg-[#2A4B5C] text-ink' : 'border border-line bg-surface text-ink-soft'
              }`}
            >
              <Icon size={19} />
              <span className="landscape:hidden">{short}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1">
        {ANNOTATION_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => setColor(c.value)}
            aria-label={`Couleur ${c.label}`}
            aria-pressed={color === c.value}
            className={`flex size-11 items-center justify-center rounded-full landscape:size-9 ${
              color === c.value ? 'ring-2 ring-accent' : ''
            }`}
          >
            <span className="size-6 rounded-full landscape:size-5" style={{ background: c.value }} />
          </button>
        ))}
        <div className="flex-1" />
        <button
          type="button"
          onClick={clearAnnotations}
          disabled={!hasAnnotations}
          aria-label="Effacer tous les dessins"
          className="flex size-11 items-center justify-center rounded-xl bg-surface text-ink disabled:text-faint landscape:size-9"
        >
          <Trash2 size={18} />
        </button>
      </div>
      <p className="text-center text-xs text-muted landscape:hidden" aria-live="polite">
        {HINTS[tool]}
      </p>
    </div>
  );
}

/** Asks for the text of a text annotation placed on the table. */
export function TextAnnotationSheet() {
  const pendingText = useEditorStore((s) => s.pendingText);
  const setPendingText = useEditorStore((s) => s.setPendingText);
  const color = useEditorStore((s) => s.color);
  const addAnnotation = useBallsStore((s) => s.addAnnotation);
  const [text, setText] = useState('');

  const close = () => {
    setPendingText(null);
    setText('');
  };

  const submit = () => {
    const value = text.trim();
    if (!pendingText || !value) return;
    addAnnotation({ id: generateId(), kind: 'text', at: pendingText, text: value, color });
    close();
  };

  return (
    <Sheet open={pendingText !== null} title="Ajouter un texte" onClose={close}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="sr-only" htmlFor="annotation-text">
          Texte
        </label>
        <input
          id="annotation-text"
          autoFocus
          maxLength={40}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ex. : zone pour la jaune"
          className={fieldClass}
        />
        <button type="submit" disabled={!text.trim()} className={primaryButtonClass}>
          Ajouter
        </button>
      </form>
    </Sheet>
  );
}
