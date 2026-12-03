import type { Finger, Layout, LayoutKey } from '../../content/types';
import { useT } from '../../i18n/useT';
import { BOARD, KEY_RECTS, MODIFIER_CODES, type ModifierCode, type Rect } from './hands/geometry';
import { HandGuide } from './hands/HandGuide';
import { poseFor } from './hands/pose';
import type { KeyTarget } from './keyGuide';
import type { MissFeedback } from './missFeedback';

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

/** The board plus room below it for the palms. */
const HEIGHT = BOARD.rows + 1.5;
const GAP = 0.06;
// The key rows (not the palms, which may run off the bottom) must fit below about 27rem of lesson header.
const FIT_WIDTH = `min(48rem, max(26rem, calc((100dvh - 27rem) * ${BOARD.width / BOARD.rows})))`;

const boxStyle = (r: Rect) => ({
  left: `${((r.x + GAP) / BOARD.width) * 100}%`,
  top: `${((r.y + GAP) / HEIGHT) * 100}%`,
  width: `${((r.w - 2 * GAP) / BOARD.width) * 100}%`,
  height: `${((r.h - 2 * GAP) / HEIGHT) * 100}%`,
});

const tone = (active: boolean, held: boolean) =>
  active ? 'bg-main text-bg' : held ? 'bg-sub/40 text-text' : 'bg-sub-alt text-text';

type KeyProps = { k: LayoutKey; active: boolean; shifted: boolean; held: boolean; shake: boolean };

/** A character key. When the next character is on the Shift layer, that glyph becomes the big one. */
const Key = ({ k, active, shifted, held, shake }: KeyProps) => {
  const { t } = useT();
  const rect = KEY_RECTS[k.code];
  if (!rect) return null;
  const [big, small] =
    k.code === 'Space' ? [' ', t('keycap.Space')] : active && shifted ? [k.shift, k.base] : [k.base, k.shift];
  return (
    <div
      data-code={k.code}
      className={`absolute flex flex-col items-center justify-center rounded border-b-4 transition-colors duration-100 ${tone(active, held)} ${shake ? 'shake' : ''}`}
      style={{ ...boxStyle(rect), borderBottomColor: FINGER_COLOR[k.finger] }}
      lang={/\p{Script=Arabic}/u.test(k.base) ? 'ar' : undefined}
    >
      <span className="text-[1.3cqw] leading-none opacity-60">{small.trim()}</span>
      <span className={`leading-tight ${active ? 'text-[2.9cqw] font-semibold' : 'text-[2.3cqw]'}`}>{big.trim()}</span>
    </div>
  );
};

const Modifier = ({ code, active }: { code: ModifierCode; active: boolean }) => {
  const { t } = useT();
  const rect = KEY_RECTS[code];
  if (!rect) return null;
  return (
    <div
      data-code={code}
      lang="en"
      className={`absolute flex items-end rounded p-[0.6cqw] text-[1.3cqw] leading-none ${tone(active, false)} ${active ? '' : 'text-sub'}`}
      style={boxStyle(rect)}
    >
      {t(`keycap.${code}`)}
    </div>
  );
};

type Props = {
  readonly layout: Layout;
  readonly target: KeyTarget | null;
  readonly hold?: string;
  readonly miss: MissFeedback;
  readonly showHands: boolean;
};

/** The layout drawn in physical (left-to-right) order, highlighting the next key, its Shift and its finger. */
export const OnScreenKeyboard = ({ layout, target, hold, miss, showHands }: Props) => {
  const holdKey = hold ? layout.keys.find((k) => k.code === hold) : undefined;
  const pose = poseFor(
    target && { code: target.key.code, finger: target.key.finger, shift: target.shift },
    holdKey ?? null,
  );
  return (
    <div
      dir="ltr"
      className="@container relative mx-auto w-full select-none"
      // Width follows the viewport height too, so the whole board and the fingertips fit on a laptop screen.
      style={{ aspectRatio: `${BOARD.width} / ${HEIGHT}`, maxWidth: FIT_WIDTH }}
      aria-hidden="true"
    >
      {layout.keys.map((k) => {
        const active = target?.key.code === k.code;
        return (
          <Key
            key={active ? `${k.code}:${miss.tick}` : k.code}
            k={k}
            active={active}
            shifted={target?.shift != null}
            held={hold === k.code}
            shake={active && miss.shaking}
          />
        );
      })}
      {MODIFIER_CODES.map((code) => (
        <Modifier key={code} code={code} active={target?.shift === code} />
      ))}
      {showHands && <HandGuide pose={pose} width={BOARD.width} height={HEIGHT} />}
    </div>
  );
};
