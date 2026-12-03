import { useEffect, useRef } from 'react';
import { playTones } from '../../audio/player';
import { completeTones } from '../../audio/recipes';
import { computeStars, type Stats, type Targets } from '../../engine';
import { resultKeyAction } from '../../input/lessonKeys';
import { ConfettiBurst } from './ConfettiBurst';

type Props = {
  readonly stats: Stats;
  readonly targets: Targets | null;
  readonly errors: Readonly<Record<string, number>>;
  readonly lang: string;
  readonly volume: number;
  readonly onNext: () => void;
  readonly onRetry: () => void;
  readonly onMap: () => void;
};

const Stars = ({ n }: { n: number }) => (
  <div className="text-4xl tracking-widest">
    <span className="sr-only">{`${n} of 5 stars`}</span>
    {[1, 2, 3, 4, 5].map((i) => (
      <span
        key={i}
        aria-hidden="true"
        className={i <= n ? 'star-pop text-main' : 'text-sub-alt'}
        style={i <= n ? { animationDelay: `${(i - 1) * 90}ms` } : undefined}
      >
        ★
      </span>
    ))}
  </div>
);

const Metric = ({ label, value, need }: { label: string; value: string; need?: string }) => (
  <div>
    <div className="text-sm text-sub">{label}</div>
    <div className="text-4xl text-main">{value}</div>
    {need && <div className="text-xs text-sub">need {need}</div>}
  </div>
);

const useResultKeys = ({ onNext, onRetry, onMap }: Pick<Props, 'onNext' | 'onRetry' | 'onMap'>) =>
  useEffect(() => {
    const actions = { next: onNext, retry: onRetry, map: onMap };
    const onKeyDown = (e: KeyboardEvent) => {
      const name = resultKeyAction(e);
      if (!name) return;
      const action = actions[name];
      e.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onNext, onRetry, onMap]);

const useChime = (stars: number, passed: boolean, volume: number) => {
  // StrictMode mounts effects twice in development; the ref keeps it to one chime.
  const played = useRef(false);
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    playTones(completeTones(stars, passed), volume);
  }, [stars, passed, volume]);
};

export const Results = ({ stats, targets, errors, lang, volume, onNext, onRetry, onMap }: Props) => {
  useResultKeys({ onNext, onRetry, onMap });
  const grade = targets ? computeStars(stats, targets) : null;
  useChime(grade?.stars ?? 1, grade?.passed ?? true, volume);
  const missed = Object.entries(errors).sort((a, b) => b[1] - a[1]);
  return (
    <section className="fade-in relative flex flex-col items-center gap-6 text-center">
      {grade?.stars === 5 && <ConfettiBurst rng={Math.random} />}
      {grade ? <Stars n={grade.stars} /> : <div className="text-4xl text-main">✓ done</div>}
      {grade && !grade.passed && <p className="text-error">Not passed yet. Try again (Tab).</p>}
      {grade?.platinum && <p className="text-main">Platinum: perfect accuracy!</p>}
      <div className="flex gap-12">
        <Metric
          label="wpm"
          value={stats.wpm.toFixed(0)}
          need={targets ? `${targets.minWpm}, goal ${targets.goalWpm}` : undefined}
        />
        <Metric
          label="accuracy"
          value={`${stats.accuracy.toFixed(0)}%`}
          need={targets ? `${targets.minAcc}%` : undefined}
        />
        <Metric label="time" value={`${(stats.elapsedMs / 1000).toFixed(0)}s`} />
      </div>
      {missed.length > 0 && (
        <p className="text-sm text-sub">
          missed:{' '}
          {missed.map(([ch, n]) => (
            <span key={ch} lang={lang} className="mx-1 text-error">
              {ch === ' ' ? '␣' : ch}×{n}
            </span>
          ))}
        </p>
      )}
      <div className="flex gap-3 text-sm">
        <button
          type="button"
          onClick={onNext}
          className="rounded bg-main px-4 py-2 text-bg focus-visible:outline-2 focus-visible:outline-main focus-visible:outline-offset-2"
        >
          next ⏎
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="rounded bg-sub-alt px-4 py-2 focus-visible:outline-2 focus-visible:outline-main focus-visible:outline-offset-2"
        >
          retry ⇥
        </button>
        <button
          type="button"
          onClick={onMap}
          className="rounded bg-sub-alt px-4 py-2 focus-visible:outline-2 focus-visible:outline-main focus-visible:outline-offset-2"
        >
          course map esc
        </button>
      </div>
    </section>
  );
};
