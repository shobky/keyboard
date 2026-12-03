import { useEffect, useRef, useState } from 'react';
import { createState, cursorOf, isFinished, reduce, type EngineState } from '../../engine';
import { looksLikeWrongLayout, toInput } from '../../input/adapter';
import type { Layout } from '../../content/types';
import type { Settings } from '../../settings/store';

export type Typing = {
  readonly state: EngineState;
  /** Set when the OS keyboard types Latin while the lesson expects Arabic. */
  readonly wrongLayout: boolean;
};

/** Listens to window keydown and feeds the pure engine. Remount (via `key`) to restart. */
export const useTyping = (text: string, layout: Layout, settings: Settings): Typing => {
  const [state, setState] = useState(() => createState(text));
  const [wrongLayout, setWrongLayout] = useState(false);
  // The ref is the source of truth for the handler, so fast typing never reads a stale render.
  const ref = useRef(state);
  const { layoutMode, blockOnError, backspace } = settings;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const current = ref.current;
      if (isFinished(current)) return;
      const input = toInput(e, layoutMode, layout, performance.now());
      if (!input) return;
      e.preventDefault();
      const first = current.keystrokes.length === 0;
      if (layoutMode === 'native' && first && looksLikeWrongLayout(input, current.expected[cursorOf(current)])) {
        setWrongLayout(true);
        return;
      }
      setWrongLayout(false);
      const next = reduce(current, input, { blockOnError, backspace });
      ref.current = next;
      setState(next);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [layoutMode, layout, blockOnError, backspace]);

  return { state, wrongLayout };
};
