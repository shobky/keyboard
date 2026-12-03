import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { THEME_IDS, THEMES, themeById } from './themes';

describe('themes', () => {
  it('falls back to serika-dark', () => {
    expect(themeById('nope').id).toBe('serika-dark');
  });

  it('lists every theme id once', () => {
    expect(THEMES.map((t) => t.id)).toEqual([...THEME_IDS]);
  });

  it('keeps the serika-dark default identical to index.css', () => {
    const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
    const { colors } = themeById('serika-dark');
    for (const token of ['bg', 'main', 'sub', 'sub-alt', 'text', 'error', 'error-extra'] as const) {
      expect(css).toContain(`--color-${token}: ${colors[token]};`);
    }
  });

  for (const id of ['light', 'high-contrast'] as const) {
    it(`${id} meets WCAG AA contrast`, () => {
      const { colors } = themeById(id);
      for (const token of ['text', 'sub', 'main', 'error'] as const) {
        expect(contrastRatio(colors[token], colors.bg)).toBeGreaterThanOrEqual(4.5);
      }
      expect(contrastRatio(colors.bg, colors.main)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
