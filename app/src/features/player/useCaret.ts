import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { caretPos, charIsRtl, shouldGlide, type CaretPos } from './caret';

export type CaretState = { readonly pos: CaretPos | null; readonly glide: boolean; readonly idle: boolean };

const IDLE_MS = 600;

const measure = (container: HTMLElement, cursor: number, finished: boolean, rtl: boolean): CaretPos | null => {
  const span = (i: number) => container.querySelector<HTMLElement>(`[data-i="${i}"]`);
  const box = container.getBoundingClientRect();
  const current = finished ? null : span(cursor);
  // A space at a line wrap can collapse to zero height; then sit after the previous letter instead.
  if (current && current.getBoundingClientRect().height > 0) {
    return caretPos(current.getBoundingClientRect(), box, charIsRtl(current.textContent ?? '', rtl), false);
  }
  const previous = span(cursor - 1);
  return previous
    ? caretPos(previous.getBoundingClientRect(), box, charIsRtl(previous.textContent ?? '', rtl), true)
    : null;
};

/** Where the caret goes for this cursor, re-measured on resize and once web fonts load. */
export const useCaret = (
  containerRef: RefObject<HTMLElement | null>,
  cursor: number,
  finished: boolean,
  rtl: boolean,
): CaretState => {
  const [placed, setPlaced] = useState<{ pos: CaretPos | null; glide: boolean }>({ pos: null, glide: false });
  // The cursor the idle timer last fired for: idle until the cursor moves again.
  const [idleAt, setIdleAt] = useState<number | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = (glide: boolean) => {
      const pos = measure(container, cursor, finished, rtl);
      setPlaced((prev) => ({ pos, glide: glide && pos !== null && shouldGlide(prev.pos, pos) }));
    };
    update(true);
    // Layout changes (resize, font swap) re-place the caret without gliding.
    const observer = new ResizeObserver(() => update(false));
    observer.observe(container);
    let live = true;
    void document.fonts.ready.then(() => live && update(false));
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [containerRef, cursor, finished, rtl]);

  useEffect(() => {
    const timer = setTimeout(() => setIdleAt(cursor), IDLE_MS);
    return () => clearTimeout(timer);
  }, [cursor]);

  return { ...placed, idle: idleAt === cursor };
};
