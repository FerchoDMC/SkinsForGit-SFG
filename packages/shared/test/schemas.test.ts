import { describe, it, expect } from 'vitest';
import { HealthResponseSchema, ThemeDefinitionSchema } from '../src/schemas/index.js';

describe('@sfg/shared schemas', () => {
  it('should validate valid HealthResponse', () => {
    const valid = { status: 'ok', service: 'sfg-server' };
    const parsed = HealthResponseSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it('should validate ThemeDefinition', () => {
    const validTheme = {
      name: 'Test Theme',
      version: '1.0.0',
      colors: {
        background: '#000',
        surface: '#111',
        primary: '#fff',
        secondary: '#888',
        success: '#0f0',
        warning: '#f80',
        error: '#f00',
        text: '#fff',
        muted: '#555'
      },
      effects: { glow: false, scanlines: false, animations: true },
      typography: { font: 'Inter' }
    };
    const parsed = ThemeDefinitionSchema.safeParse(validTheme);
    expect(parsed.success).toBe(true);
  });
});
