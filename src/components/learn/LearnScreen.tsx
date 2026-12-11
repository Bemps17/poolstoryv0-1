import { useState } from 'react';
import { ChevronRight, Clock, Lightbulb, Target, LayoutGrid, Play } from 'lucide-react';
import { ScreenHeader } from '../ui/ScreenHeader';
import { MiniTable } from '../library/MiniTable';
import { ExerciseSheet } from '../exercises/ExerciseSheet';
import { CueTipDiagram } from './CueTipDiagram';
import { TUTORIALS, type Tutorial } from '../../data/tutorials';
import { EXERCISES, type Exercise } from '../../data/exercises';
import { useNavStore } from '../../stores/useNavStore';
import { usePositionsStore } from '../../stores/usePositionsStore';
import { useBackHandler } from '../../hooks/useBackHandler';

/** First diagram of a lesson, used as its thumbnail. */
const thumbnail = (t: Tutorial) => t.sections.find((s) => s.diagram)?.diagram;

/** Lessons on billiard physics: list, then one lesson at a time. */
export function LearnScreen({ embedded = false }: { embedded?: boolean }) {
  const go = useNavStore((s) => s.go);
  const [openId, setOpenId] = useState<string | null>(null);
  const tutorial = TUTORIALS.find((t) => t.id === openId) ?? null;

  const back = () => go('quick');
  useBackHandler(!embedded, back);

  return (
    <div
      className={
        embedded
          ? 'flex min-h-0 flex-1 flex-col'
          : 'flex h-[100dvh] w-screen flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink'
      }
    >
      {tutorial ? (
        <TutorialView tutorial={tutorial} onBack={() => setOpenId(null)} onOpen={setOpenId} />
      ) : (
        <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col gap-3 px-4 pt-4">
          {!embedded && <ScreenHeader title="Tutoriels" onBack={back} />}
          <p className="text-sm text-muted">Comprendre ce que fait la blanche : le choc, les effets, le rejet et les bandes.</p>
          <ul className="-mx-4 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-8">
            {TUTORIALS.map((t) => {
              const thumb = thumbnail(t);
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(t.id)}
                    className="flex w-full items-center gap-3.5 rounded-2xl bg-surface p-3 text-left transition-transform active:scale-[0.99]"
                  >
                    {thumb && <MiniTable balls={thumb.balls} annotations={thumb.annotations} className="h-[58px] w-[110px] shrink-0" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{t.title}</span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                        <Clock size={12} aria-hidden="true" /> {t.minutes} min · {t.sections.length} parties
                      </span>
                      <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-ink-soft">{t.summary}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-faint" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function TutorialView({ tutorial, onBack, onOpen }: { tutorial: Tutorial; onBack: () => void; onOpen: (id: string) => void }) {
  useBackHandler(true, onBack);
  const openBoard = usePositionsStore((s) => s.openBoard);
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const exercises = tutorial.exerciseIds.map((id) => EXERCISES.find((e) => e.id === id)).filter((e): e is Exercise => !!e);
  const index = TUTORIALS.indexOf(tutorial);
  const next = TUTORIALS[index + 1];

  return (
    <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col px-4 pt-4">
      <ScreenHeader title={tutorial.title} onBack={onBack} backLabel="Retour aux tutoriels" />
      <article key={tutorial.id} className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <p className="mt-1 text-[15px] text-ink-soft">{tutorial.summary}</p>

        {tutorial.sections.map((s, i) => (
          <section key={s.title} className="mt-7 flex flex-col gap-3">
            <h2 className="font-display text-lg font-bold">
              <span className="mr-2 text-brass">{i + 1}.</span>
              {s.title}
            </h2>
            {s.paragraphs.map((p) => (
              <p key={p} className="text-[15px] leading-relaxed text-ink-soft">
                {p}
              </p>
            ))}
            {s.cueTip && <CueTipDiagram points={s.cueTip} />}
            {s.diagram && (
              <figure className="flex flex-col gap-2 rounded-2xl bg-surface p-3">
                <MiniTable balls={s.diagram.balls} annotations={s.diagram.annotations} className="w-full" />
                <figcaption className="text-[13px] leading-snug text-muted">{s.diagram.caption}</figcaption>
                <button
                  type="button"
                  onClick={() => openBoard(s.diagram!, s.diagram!.shots)}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-medium text-ink-soft transition-transform active:scale-95"
                >
                  {s.diagram.shots?.length ? (
                    <>
                      <Play size={16} aria-hidden="true" /> Voir le coup sur la table
                    </>
                  ) : (
                    <>
                      <LayoutGrid size={16} aria-hidden="true" /> Voir sur la table
                    </>
                  )}
                </button>
              </figure>
            )}
            {s.keyPoint && (
              <p className="flex gap-2.5 rounded-xl border border-brass/35 bg-brass/10 p-3 text-sm text-ink">
                <Lightbulb size={18} className="mt-px shrink-0 text-brass" aria-hidden="true" />
                {s.keyPoint}
              </p>
            )}
          </section>
        ))}

        {exercises.length > 0 && (
          <section className="mt-8 flex flex-col gap-2.5">
            <h2 className="font-display text-lg font-bold">S’entraîner</h2>
            {exercises.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setExercise(e)}
                className="flex w-full items-center gap-3 rounded-2xl bg-surface p-3 text-left transition-transform active:scale-[0.99]"
              >
                <Target size={18} className="shrink-0 text-accent" aria-hidden="true" />
                <span className="min-w-0 flex-1 text-[15px] font-medium">{e.title}</span>
                <ChevronRight size={18} className="shrink-0 text-faint" aria-hidden="true" />
              </button>
            ))}
          </section>
        )}

        {next && (
          <button
            type="button"
            onClick={() => onOpen(next.id)}
            className="mt-8 flex w-full items-center gap-3 rounded-2xl border border-line p-4 text-left transition-transform active:scale-[0.99]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold uppercase tracking-wide text-muted">Tutoriel suivant</span>
              <span className="mt-0.5 block font-display text-base font-bold">{next.title}</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-accent" aria-hidden="true" />
          </button>
        )}

        <p className="mt-8 text-xs text-faint">D’après les travaux de Dr Dave Alciatore (Colorado State University) sur la physique du billard.</p>
      </article>

      <ExerciseSheet exercise={exercise} onClose={() => setExercise(null)} />
    </div>
  );
}
