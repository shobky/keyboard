import { useEffect, useRef, useState } from 'react';
import { keySoundFor } from '../../audio/events';
import { unlockAudio, playTones } from '../../audio/player';
import { clickTones, errorTones, VOLUME } from '../../audio/recipes';
import { createState, cursorOf, isFinished, reduce, type EngineState } from '../../engine';
import { isRepeatedTypingKey, looksLikeWrongLayout, toInput } from '../../input/adapter';
import { lessonKeyAction } from '../../input/lessonKeys';
import { applyShiftRule } from '../../input/shiftRule';
import type { Layout, Lesson } from '../../content/types';
import type { Settings } from '../../settings/store';
import { useFocus } from '../../ui/focus';
import { keyForText, type ShiftSide } from './keyGuide';
import { useHeldShift } from './useHeldShift';

export type Typing = {
  readonly state: EngineState;
  /** Set when the OS keyboard types Latin while the lesson expects Arabic. */
  readonly wrongLayout: boolean;
  /** The Shift side the learner should have used, after a strict-Shift miss. */
  readonly shiftHint: ShiftSide | null;
};

type Unlocked = Pick<Lesson, 'allowedKeys' | 'allowedShift'>;

/** Listens to window keydown and feeds the pure engine. Remount (via `key`) to restart. */
export const useTyping = (
  text: string,
  layout: Layout,
  settings: Settings,
  onRestart: () => void,
  unlocked: Unlocked,
): Typing => {
  const [state, setState] = useState(() => createState(text));
  const [wrongLayout, setWrongLayout] = useState(false);
  const [shiftHint, setShiftHint] = useState<ShiftSide | null>(null);
  // The ref is the source of truth for the handler, so fast typing never reads a stale render.
  const ref = useRef(state);
  const held = useHeldShift();
  const { layoutMode, blockOnError, backspace, strictShift, sound } = settings;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const current = ref.current;
      // Once finished, Results owns Tab and Enter; checking lesson keys first would fire them twice.
      if (isFinished(current)) return;
      const action = lessonKeyAction(e, current.keystrokes.length > 0);
      if (action) {
        e.preventDefault();
        if (action === 'restart') onRestart();
        return;
      }
      const raw = toInput(e, layoutMode, layout, performance.now());
      if (!raw) {
        if (isRepeatedTypingKey(e)) e.preventDefault();
        return;
      }
      e.preventDefault();
      const cursor = cursorOf(current);
      const target = strictShift ? keyForText(layout, current.expected.slice(cursor, cursor + 3), unlocked) : null;
      const { input, hint } = applyShiftRule(raw, target, held.current);
      if (
        layoutMode === 'native' &&
        current.keystrokes.length === 0 &&
        looksLikeWrongLayout(input, current.expected[cursor])
      ) {
        setWrongLayout(true);
        return;
      }
      setWrongLayout(false);
      if (input.type === 'char') setShiftHint(hint);
      const next = reduce(current, input, { blockOnError, backspace });
      ref.current = next;
      setState(next);
      useFocus.getState().setTyping(!isFinished(next));
      unlockAudio();
      const keySound = keySoundFor(current, next);
      if (keySound) playTones(keySound === 'click' ? clickTones(Math.random) : errorTones(), VOLUME[sound]);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [layoutMode, layout, blockOnError, backspace, strictShift, sound, onRestart, unlocked, held]);

  // Leaving the lesson (or restarting it) brings the chrome back.
  useEffect(() => () => useFocus.getState().setTyping(false), []);

  return { state, wrongLayout, shiftHint };
};
