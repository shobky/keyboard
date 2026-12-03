/** A key's box in key units (1u = one letter key including its gap); y is the row index from the top. */
export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Point = { readonly x: number; readonly y: number };

type Slot = { readonly code: string; readonly w: number };

const keys = (codes: string): Slot[] => codes.split(' ').map((code) => ({ code, w: 1 }));

/**
 * A standard 15u-wide ANSI board. Non-character keys carry their real widths so the row stagger
 * (and therefore every finger reach) matches a physical keyboard.
 */
const ROWS: readonly (readonly Slot[])[] = [
  [
    ...keys('Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal'),
    { code: 'Backspace', w: 2 },
  ],
  [
    { code: 'Tab', w: 1.5 },
    ...keys('KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight'),
    { code: 'Backslash', w: 1.5 },
  ],
  [
    { code: 'CapsLock', w: 1.75 },
    ...keys('KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote'),
    { code: 'Enter', w: 2.25 },
  ],
  [
    { code: 'ShiftLeft', w: 2.25 },
    ...keys('KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash'),
    { code: 'ShiftRight', w: 2.75 },
  ],
  [
    { code: 'ControlLeft', w: 2 },
    { code: 'AltLeft', w: 1.5 },
    { code: 'Space', w: 7 },
    { code: 'AltRight', w: 1.5 },
    { code: 'ControlRight', w: 3 },
  ],
];

export const BOARD = { width: 15, rows: ROWS.length } as const;

/** Keys that print no character; the board draws them with a name instead of the layout's glyphs. */
export const MODIFIER_CODES = [
  'Backspace',
  'Tab',
  'CapsLock',
  'Enter',
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'AltLeft',
  'AltRight',
  'ControlRight',
] as const;
export type ModifierCode = (typeof MODIFIER_CODES)[number];

const placeRow = (row: readonly Slot[], y: number): [string, Rect][] =>
  row.reduce<{ x: number; out: [string, Rect][] }>(
    ({ x, out }, { code, w }) => ({ x: x + w, out: [...out, [code, { x, y, w, h: 1 }]] }),
    { x: 0, out: [] },
  ).out;

/** Every physical key's box, by `KeyboardEvent.code`. */
export const KEY_RECTS: Readonly<Record<string, Rect>> = Object.fromEntries(ROWS.flatMap((row, y) => placeRow(row, y)));

export const centerOf = (r: Rect): Point => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
