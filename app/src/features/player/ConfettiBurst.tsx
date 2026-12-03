import { useEffect, useState, type CSSProperties } from 'react';
import { confettiPieces } from './confetti';

const PIECES = 40;
const LIFETIME_MS = 1300;

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A one-off burst over the stars. `rng` is injected so the pieces are generated once, from a known source. */
export const ConfettiBurst = ({ rng }: { rng: () => number }) => {
  const [pieces] = useState(() => (reducedMotion() ? [] : confettiPieces(rng, PIECES)));
  const [alive, setAlive] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setAlive(false), LIFETIME_MS);
    return () => clearTimeout(timer);
  }, []);
  if (!alive || pieces.length === 0) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-6 h-0">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
              animationDelay: `${p.delay}ms`,
              width: p.size,
              height: p.size,
              background: p.color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
};
