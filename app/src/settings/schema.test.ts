import { describe, expect, it } from 'vitest';
import { DEFAULTS, sanitizeSettings } from './schema';

describe('sanitizeSettings', () => {
  it('falls back to defaults for non-objects', () => {
    expect(sanitizeSettings(undefined)).toEqual(DEFAULTS);
    expect(sanitizeSettings(null)).toEqual(DEFAULTS);
    expect(sanitizeSettings('x')).toEqual(DEFAULTS);
  });

  it('keeps a valid choice', () => {
    expect(sanitizeSettings({ layoutMode: 'emulated' })).toEqual({ ...DEFAULTS, layoutMode: 'emulated' });
  });

  it('drops invalid values', () => {
    expect(sanitizeSettings({ layoutMode: 'foo', backspace: 'yes' })).toEqual(DEFAULTS);
  });

  it('keeps valid booleans and drops unknown keys', () => {
    const result = sanitizeSettings({ liveStats: false, extra: 1 });
    expect(result).toEqual({ ...DEFAULTS, liveStats: false });
    expect(result).not.toHaveProperty('extra');
  });

  it('keeps the base when nothing is stored', () => {
    expect(sanitizeSettings(undefined, { ...DEFAULTS, backspace: false })).toEqual({ ...DEFAULTS, backspace: false });
  });

  it('does not mutate its input', () => {
    const raw = Object.freeze({ layoutMode: 'emulated', extra: 1 });
    sanitizeSettings(raw);
    expect(raw).toEqual({ layoutMode: 'emulated', extra: 1 });
  });

  it('keeps a stored strictShift and defaults it to off', () => {
    expect(DEFAULTS.strictShift).toBe(false);
    expect(sanitizeSettings({ strictShift: true })).toEqual({ ...DEFAULTS, strictShift: true });
  });

  it('drops an unknown theme and keeps a valid text size', () => {
    expect(sanitizeSettings({ theme: 'neon', textSize: 'xl' })).toEqual({ ...DEFAULTS, textSize: 'xl' });
    expect(sanitizeSettings({ theme: 'light' }).theme).toBe('light');
  });

  it('keeps a valid sound level and defaults to soft', () => {
    expect(DEFAULTS.sound).toBe('soft');
    expect(sanitizeSettings({ sound: 'off' }).sound).toBe('off');
    expect(sanitizeSettings({ sound: 'max' }).sound).toBe('soft');
  });

  it('keeps a valid interface language', () => {
    expect(sanitizeSettings({ uiLanguage: 'ar' }).uiLanguage).toBe('ar');
    expect(sanitizeSettings({ uiLanguage: 'fr' }).uiLanguage).toBe('en');
  });
});
