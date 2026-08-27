import { ThemeDefinition } from '@sfg/shared';

export function generateCssVariables(theme: ThemeDefinition): Record<string, string> {
  const { colors, effects, typography } = theme;
  return {
    '--sfg-bg': colors.background,
    '--sfg-surface': colors.surface,
    '--sfg-primary': colors.primary,
    '--sfg-secondary': colors.secondary,
    '--sfg-success': colors.success,
    '--sfg-warning': colors.warning,
    '--sfg-error': colors.error,
    '--sfg-text': colors.text,
    '--sfg-muted': colors.muted,
    '--sfg-border': colors.border ?? `${colors.primary}33`,
    '--sfg-glow': colors.glow ?? colors.primary,
    '--sfg-font-family': typography.font,
    '--sfg-mono-font-family': typography.monoFont ?? 'JetBrains Mono, Menlo, monospace',
    '--sfg-effects-glow': effects.glow ? '1' : '0',
    '--sfg-effects-scanlines': effects.scanlines ? '1' : '0',
    '--sfg-effects-animations': effects.animations ? '1' : '0'
  };
}

export function applyThemeToDocument(theme: ThemeDefinition): void {
  if (typeof document === 'undefined') return;
  const variables = generateCssVariables(theme);
  const root = document.documentElement;
  for (const [key, value] of Object.entries(variables)) {
    root.style.setProperty(key, value);
  }
}
