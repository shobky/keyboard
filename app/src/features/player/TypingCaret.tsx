import type { CaretState } from './useCaret';

/** A separate absolutely positioned bar, so letter spans never move and Arabic letters keep joining. */
export const TypingCaret = ({ caret, error }: { caret: CaretState; error: boolean }) =>
  caret.pos ? (
    <span
      aria-hidden="true"
      className={`caret ${caret.glide ? 'caret-glide' : ''} ${caret.idle ? 'caret-idle' : ''} ${error ? 'caret-error' : ''}`}
      style={{ transform: `translate(${caret.pos.x}px, ${caret.pos.y}px)`, height: caret.pos.height }}
    />
  ) : null;
