import { charStatus, type EngineState } from '../../engine';
import type { TextSize } from '../../settings/schema';
import { textSizeRem } from './textSize';

type Props = { readonly state: EngineState; readonly rtl: boolean; readonly lang: string; readonly size: TextSize };

type Token = { readonly start: number; readonly chars: readonly string[] };

/** Group code points into words and single spaces, keeping their absolute positions. */
const tokenize = (expected: readonly string[]): Token[] =>
  expected.reduce<Token[]>((tokens, ch, i) => {
    const last = tokens[tokens.length - 1];
    const joinable = last && ch !== ' ' && last.chars[0] !== ' ';
    if (!last || !joinable) return [...tokens, { start: i, chars: [ch] }];
    return [...tokens.slice(0, -1), { start: last.start, chars: [...last.chars, ch] }];
  }, []);

const classFor = (state: EngineState, i: number, ch: string): string => {
  const status = charStatus(state, i);
  const missed = status === 'wrong' || status === 'current-error';
  return ch === ' ' && missed ? `ch-${status} bg-error-extra` : `ch-${status}`;
};

/**
 * Per-letter spans that change colour only, so Arabic contextual shaping survives.
 * Each word sits in a <bdi> so digits and Latin punctuation keep their direction inside RTL text.
 */
export const TypingText = ({ state, rtl, lang, size }: Props) => (
  <div
    dir={rtl ? 'rtl' : 'ltr'}
    lang={lang}
    className="select-none leading-[1.9]"
    style={{ fontSize: `${textSizeRem(size, rtl)}rem` }}
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- no native element groups non-form text; group makes the label count
    role="group"
    aria-label="Lesson text"
  >
    {tokenize(state.expected).map((token) =>
      token.chars[0] === ' ' ? (
        <span key={token.start} className={classFor(state, token.start, ' ')}>
          {' '}
        </span>
      ) : (
        <bdi key={token.start} className="whitespace-nowrap">
          {token.chars.map((ch, j) => (
            <span key={j} className={classFor(state, token.start + j, ch)}>
              {ch}
            </span>
          ))}
        </bdi>
      ),
    )}
  </div>
);
