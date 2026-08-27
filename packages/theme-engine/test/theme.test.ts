import { describe, it, expect } from 'vitest';
import { validateTheme, generateCssVariables } from '../src/index.js';
import { ThemeDefinition } from '@sfg/shared';

describe('@sfg/theme-engine', () => {
  const sampleTheme: ThemeDefinition = {
    name: 'Sample',
    version: '1.0.0',
    colors: {
      background: '#000',
      surface: '#111',
      primary: '#00f0ff',
      secondary: '#0088ff',
      success: '#00ff88',
      warning: '#ffd700',
      error: '#ff3366',
      text: '#d8f6ff',
      muted: '#4d7888'
    },
    effects: { glow: true, scanlines: true, animations: true },
    typography: { font: 'Orbitron', monoFont: 'JetBrains Mono' }
  };

  it('validates a correct theme object', () => {
    const res = validateTheme(sampleTheme);
    expect(res.valid).toBe(true);
    expect(res.theme?.name).toBe('Sample');
  });

  it('generates CSS variables correctly', () => {
    const vars = generateCssVariables(sampleTheme);
    expect(vars['--sfg-primary']).toBe('#00f0ff');
    expect(vars['--sfg-effects-scanlines']).toBe('1');
  });
});
