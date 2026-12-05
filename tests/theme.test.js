import { describe, it, expect } from 'vitest';
import { resolveTheme } from '../src/app/theme.js';

describe('tema çözümleme', () => {
  it('varsayılan açık', () => {
    expect(resolveTheme(undefined, true)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });
  it('koyu her zaman koyu', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('sistem, cihaz tercihini izler', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});
