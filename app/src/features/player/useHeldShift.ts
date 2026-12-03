import { useEffect, useRef, type RefObject } from 'react';
import { NO_SHIFT, nextHeldShift, type HeldShift } from '../../input/shiftRule';

/** Which physical Shift keys are down, kept in a ref so the keydown handler reads it without re-rendering. */
export const useHeldShift = (): RefObject<HeldShift> => {
  const ref = useRef<HeldShift>(NO_SHIFT);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      ref.current = nextHeldShift(ref.current, e.code, e.type === 'keydown');
    };
    // Releasing Shift in another window never reaches us, so forget everything on blur.
    const onBlur = () => {
      ref.current = NO_SHIFT;
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
  return ref;
};
