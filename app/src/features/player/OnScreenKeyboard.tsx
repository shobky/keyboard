import type { Finger, Layout, LayoutKey } from '../../content/types';
import type { KeyTarget } from './keyGuide';

const ROWS = ['number', 'top', 'home', 'bottom', 'space'] as const;

const FINGER_COLOR: Record<Finger, string> = {
  'L-pinky': 'var(--color-finger-pinky)',
  'L-ring': 'var(--color-finger-ring)',
  'L-middle': 'var(--color-finger-middle)',
  'L-index': 'var(--color-finger-index)',
  'R-index': 'var(--color-finger-index)',
  'R-middle': 'var(--color-finger-middle)',
  'R-ring': 'var(--color-finger-ring)',
  'R-pinky': 'var(--color-finger-pinky)',
  thumb: 'var(--color-finger-thumb)',
};

type Props = {
  readonly layout: Layout;
  readonly target: KeyTarget | null;
  readonly hold?: string;
  /** Error count; a change remounts the expected key so its shake replays. */
  readonly missTick: number;
};

const Key = ({ k, active, held, shake }: { k: LayoutKey; active: boolean; held: boolean; shake: boolean }) => (
  <div
    className={`flex h-11 flex-col items-center justify-center rounded border-b-4 text-base transition-colors duration-100 ${
      k.code === 'Space' ? 'w-80' : 'w-11'
    } ${active ? 'bg-main text-bg' : held ? 'bg-sub/40 text-text' : 'bg-sub-alt text-text'} ${shake ? 'shake' : ''}`}
    style={{ borderBottomColor: FINGER_COLOR[k.finger] }}
    lang={/\p{Script=Arabic}/u.test(k.base) ? 'ar' : undefined}
  >
    <span className="text-[0.6rem] leading-none opacity-50">{k.shift.trim()}</span>
    <span className="leading-tight">{k.base.trim()}</span>
  </div>
);

const ShiftKey = ({ side, active }: { side: string; active: boolean }) => (
  <div
    className={`flex h-11 w-20 items-center justify-center rounded text-xs ${
      active ? 'bg-main text-bg' : 'bg-sub-alt text-sub'
    }`}
  >
    shift
    <span className="sr-only">{side}</span>
  </div>
);

/** The layout drawn in physical (left-to-right) order, highlighting the next key and its Shift. */
export const OnScreenKeyboard = ({ layout, target, hold, missTick }: Props) => (
  <div dir="ltr" className="flex flex-col items-center gap-1.5" aria-hidden="true">
    {ROWS.map((row) => (
      <div key={row} className="flex gap-1.5" style={{ marginInlineStart: row === 'home' ? '1.5rem' : 0 }}>
        {row === 'bottom' && <ShiftKey side="ShiftLeft" active={target?.shift === 'ShiftLeft'} />}
        {layout.keys
          .filter((k) => k.row === row)
          .map((k) => {
            const active = target?.key.code === k.code;
            return (
              <Key
                key={active ? `${k.code}:${missTick}` : k.code}
                k={k}
                active={active}
                held={hold === k.code}
                shake={active && missTick > 0}
              />
            );
          })}
        {row === 'bottom' && <ShiftKey side="ShiftRight" active={target?.shift === 'ShiftRight'} />}
      </div>
    ))}
  </div>
);
