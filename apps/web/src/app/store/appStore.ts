import { create } from 'zustand';
import { BuiltinTheme, ThemeDefinition } from '@sfg/shared';
import { applyThemeToDocument, BUILTIN_THEMES_MAP } from '@sfg/theme-engine';
import { api } from '../../services/api.js';

export type ActiveView = 'profile' | 'readme' | 'themes' | 'dashboard' | 'commits' | 'analytics' | 'terminal';

export const THEME_PRESETS = BUILTIN_THEMES_MAP;

interface AppState {
  activeView: ActiveView;
  sidebarCollapsed: boolean;
  openRepoModalOpen: boolean;
  currentTheme: BuiltinTheme;
  activeThemeDefinition: ThemeDefinition;
  setActiveView: (view: ActiveView) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setOpenRepoModalOpen: (open: boolean) => void;
  setTheme: (theme: BuiltinTheme) => void;
  loadSavedThemePreference: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeView: 'profile',
  sidebarCollapsed: false,
  openRepoModalOpen: false,
  currentTheme: 'default',
  activeThemeDefinition: THEME_PRESETS.default,

  setActiveView: (view) => set({ activeView: view }),
  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setOpenRepoModalOpen: (open) => set({ openRepoModalOpen: open }),

  setTheme: (themeKey) => {
    const themeDef = THEME_PRESETS[themeKey] || THEME_PRESETS.default;
    applyThemeToDocument(themeDef);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sfg_theme', themeKey);
    }
    api.setActiveTheme(themeKey).catch(() => {});
    set({ currentTheme: themeKey, activeThemeDefinition: themeDef });
  },

  loadSavedThemePreference: async () => {
    try {
      const res = await api.getActiveTheme();
      if (res.key && THEME_PRESETS[res.key as BuiltinTheme]) {
        get().setTheme(res.key as BuiltinTheme);
        return;
      }
    } catch {
      // Fallback
    }

    if (typeof localStorage !== 'undefined') {
      const local = localStorage.getItem('sfg_theme') as BuiltinTheme;
      if (local && THEME_PRESETS[local]) {
        get().setTheme(local);
      }
    }
  }
}));
