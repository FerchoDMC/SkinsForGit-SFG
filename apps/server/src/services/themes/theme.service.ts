import { ThemeDefinition } from '@sfg/shared';
import { BUILTIN_THEMES_MAP, validateTheme } from '@sfg/theme-engine';
import { DatabaseAdapter } from '../../adapters/database.adapter.js';

export class ThemeService {
  private dbAdapter: DatabaseAdapter;

  constructor(dbAdapter: DatabaseAdapter) {
    this.dbAdapter = dbAdapter;
  }

  public getAllThemes(): Record<string, ThemeDefinition> {
    const customThemes = this.dbAdapter.getPreference<Record<string, ThemeDefinition>>('custom_themes') || {};
    return {
      ...BUILTIN_THEMES_MAP,
      ...customThemes
    };
  }

  public getThemeByKey(key: string): ThemeDefinition | null {
    const all = this.getAllThemes();
    return all[key] || null;
  }

  public getActiveThemeKey(): string {
    return this.dbAdapter.getPreference<string>('active_theme_key') || 'default';
  }

  public setActiveThemeKey(key: string): { success: boolean; theme?: ThemeDefinition; error?: string } {
    const theme = this.getThemeByKey(key);
    if (!theme) {
      return { success: false, error: `Theme '${key}' not found.` };
    }
    this.dbAdapter.setPreference('active_theme_key', key);
    return { success: true, theme };
  }

  public saveCustomTheme(themeData: unknown): { success: boolean; theme?: ThemeDefinition; error?: string } {
    const val = validateTheme(themeData);
    if (!val.valid || !val.theme) {
      return { success: false, error: val.error || 'Invalid theme payload.' };
    }

    const theme = val.theme;
    const key = theme.name.toLowerCase().replace(/\s+/g, '_');

    const custom = this.dbAdapter.getPreference<Record<string, ThemeDefinition>>('custom_themes') || {};
    custom[key] = theme;
    this.dbAdapter.setPreference('custom_themes', custom);

    return { success: true, theme };
  }
}
