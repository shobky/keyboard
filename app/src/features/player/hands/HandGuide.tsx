import { DIGITS, type Digit, type Pose } from './pose';
import { baseOf, fingerPath, palmPath, widthOf } from './shapes';

type Props = { readonly pose: Pose; readonly width: number; readonly height: number };

const pathOf = (pose: Pose, d: Digit): string => fingerPath(baseOf(d), pose.tips[d], widthOf(d));

/**
 * Two outline hands drawn over the on-screen keyboard (same key-unit coordinates). Fingers rest on the
 * home row; the finger for the next key reaches to it and is outlined in the accent colour.
 *
 * Every finger keeps one element in a fixed order, so its shape can transition between keystrokes.
 * The accent outlines are a second layer on top, so an active finger is never hidden by a neighbour.
 */
export const HandGuide = ({ pose, width, height }: Props) => (
  <svg
    className="pointer-events-none absolute inset-0 h-full w-full"
    viewBox={`0 0 ${width} ${height}`}
    aria-hidden="true"
    data-testid="hand-guide"
  >
    <path className="hand-palm" d={palmPath(false)} />
    <path className="hand-palm" d={palmPath(true)} />
    {DIGITS.map((d) => (
      <path key={d} className="hand-finger" d={pathOf(pose, d)} />
    ))}
    {DIGITS.map((d) => (
      <path
        key={d}
        className={`hand-outline${pose.active.includes(d) ? ' hand-outline-active' : ''}`}
        data-digit={d}
        d={pathOf(pose, d)}
      />
    ))}
  </svg>
);
