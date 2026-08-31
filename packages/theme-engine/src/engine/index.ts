import { ThemeDefinition, BuiltinTheme } from '@sfg/shared';
import { validateTheme } from '../validator/index.js';

export const BUILTIN_THEMES_MAP: Record<BuiltinTheme, ThemeDefinition> = {
  default: {
    name: 'SFG Default',
    version: '1.0.0',
    description: 'Clean, sleek dark UI for software engineers',
    colors: {
      background: '#0d1117',
      surface: '#161b22',
      primary: '#58a6ff',
      secondary: '#8b949e',
      success: '#3fb950',
      warning: '#d29922',
      error: '#f85149',
      text: '#c9d1d9',
      muted: '#8b949e',
      border: '#30363d',
      glow: '#58a6ff'
    },
    effects: { glow: false, scanlines: false, animations: true },
    typography: { font: "'Inter', sans-serif", monoFont: "'JetBrains Mono', monospace" }
  },
  jarvis: {
    name: 'JARVIS',
    version: '1.0.0',
    description: 'Futuristic HUD cyan neon interface with scanlines',
    colors: {
      background: '#050a0e',
      surface: '#09141c',
      primary: '#00f0ff',
      secondary: '#0088ff',
      success: '#00ff88',
      warning: '#ffd700',
      error: '#ff3366',
      text: '#d8f6ff',
      muted: '#4d7888',
      border: '#00f0ff44',
      glow: '#00f0ff'
    },
    effects: { glow: true, scanlines: true, animations: true },
    typography: { font: "'Orbitron', sans-serif", monoFont: "'JetBrains Mono', monospace" }
  },
  cyberpunk: {
    name: 'Cyberpunk',
    version: '1.0.0',
    description: 'High-contrast neon magenta & yellow dystopian aesthetic',
    colors: {
      background: '#0b0014',
      surface: '#160029',
      primary: '#ff007f',
      secondary: '#ffe600',
      success: '#00ff9f',
      warning: '#ff9900',
      error: '#ff003c',
      text: '#fcee09',
      muted: '#7a5980',
      border: '#ff007f44',
      glow: '#ff007f'
    },
    effects: { glow: true, scanlines: true, animations: true },
    typography: { font: "'Rajdhani', sans-serif", monoFont: "'Fira Code', monospace" }
  },
  matrix: {
    name: 'Matrix',
    version: '1.0.0',
    description: 'Monochrome terminal green phosphor CRT look',
    colors: {
      background: '#020d04',
      surface: '#041a08',
      primary: '#00ff41',
      secondary: '#008f11',
      success: '#00ff66',
      warning: '#a6e22e',
      error: '#ff2a2a',
      text: '#c8ffc8',
      muted: '#2b6636',
      border: '#00ff4133',
      glow: '#00ff41'
    },
    effects: { glow: true, scanlines: true, animations: true, crt: true },
    typography: { font: "'VT323', monospace", monoFont: "'VT323', monospace" }
  },
  minimal: {
    name: 'Minimal',
    version: '1.0.0',
    description: 'Monochrome grayscale with zero distraction',
    colors: {
      background: '#000000',
      surface: '#121212',
      primary: '#ffffff',
      secondary: '#a0a0a0',
      success: '#ffffff',
      warning: '#d4d4d4',
      error: '#ff4444',
      text: '#eeeeee',
      muted: '#777777',
      border: '#282828',
      glow: '#ffffff'
    },
    effects: { glow: false, scanlines: false, animations: false },
    typography: { font: "'Inter', sans-serif", monoFont: "'JetBrains Mono', monospace" }
  },
  linux: {
    name: 'Linux Desktop',
    version: '1.0.0',
    description: 'Linux Tiling WM desktop with multi-terminal windows & Neofetch ASCII art',
    colors: {
      background: '#0f1419',
      surface: '#151b23',
      primary: '#39bae6',
      secondary: '#ffb454',
      success: '#c2d94c',
      warning: '#ffb454',
      error: '#f07178',
      text: '#e6b450',
      muted: '#5c6773',
      border: '#39bae644',
      glow: '#39bae6'
    },
    effects: { glow: true, scanlines: true, animations: true },
    typography: { font: "'Fira Code', monospace", monoFont: "'Fira Code', monospace" }
  }
};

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

export function exportThemeToJson(theme: ThemeDefinition): string {
  const res = validateTheme(theme);
  if (!res.valid) {
    throw new Error(`Invalid theme format: ${res.error}`);
  }
  return JSON.stringify(theme, null, 2);
}

export function parseThemeFromJson(jsonString: string): ThemeDefinition {
  const data = JSON.parse(jsonString);
  const res = validateTheme(data);
  if (!res.valid || !res.theme) {
    throw new Error(`Invalid theme structure: ${res.error}`);
  }
  return res.theme;
}
