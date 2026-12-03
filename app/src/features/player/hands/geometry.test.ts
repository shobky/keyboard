import { describe, expect, it } from 'vitest';
import { BOARD, centerOf, KEY_RECTS } from './geometry';

const rowWidth = (y: number) =>
  Object.values(KEY_RECTS)
    .filter((r) => r.y === y)
    .reduce((sum, r) => sum + r.w, 0);

describe('keyboard geometry', () => {
  it('makes every row the full board width', () => {
    for (let y = 0; y < BOARD.rows; y++) expect(rowWidth(y), `row ${y}`).toBe(BOARD.width);
  });

  it('staggers the rows like a physical keyboard', () => {
    expect(KEY_RECTS.KeyQ?.x).toBe(1.5);
    expect(KEY_RECTS.KeyA?.x).toBe(1.75);
    expect(KEY_RECTS.KeyZ?.x).toBe(2.25);
  });

  it('puts F and J symmetric about the middle of Space', () => {
    const f = KEY_RECTS.KeyF;
    const j = KEY_RECTS.KeyJ;
    const space = KEY_RECTS.Space;
    if (!f || !j || !space) throw new Error('missing keys');
    expect((centerOf(f).x + centerOf(j).x) / 2).toBeCloseTo(6.75);
    expect(centerOf(space).y).toBe(4.5);
  });
});

describe('layouts', () => {
  it('has geometry for every key of every course layout', async () => {
    for (const id of ['ar-101', 'en-qwerty']) {
      const layout = (await import(`../../../../../content/layouts/${id}.json`)).default as {
        keys: { code: string }[];
      };
      for (const { code } of layout.keys) expect(KEY_RECTS[code], `${id} ${code}`).toBeDefined();
    }
  });
});
