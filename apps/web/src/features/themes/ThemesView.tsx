import React, { useState } from 'react';
import { Check, Sparkles, Eye, Code, Sliders } from 'lucide-react';
import { useAppStore, THEME_PRESETS } from '../../app/store/appStore.js';
import { BUILTIN_THEMES, BuiltinTheme, ThemeDefinition } from '@sfg/shared';
import { generateCssVariables } from '@sfg/theme-engine';
import { ThemeEditorModal } from './components/ThemeEditorModal.js';

export const ThemesView: React.FC = () => {
  const { currentTheme, setTheme, activeThemeDefinition } = useAppStore();
  const [editorOpen, setEditorOpen] = useState(false);

  const cssVars = generateCssVariables(activeThemeDefinition);

  const handleCustomSaved = (_newTheme: ThemeDefinition) => {
    // Custom theme applied successfully
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono animate-fade-in pb-12">
      {/* Header */}
      <div className="border-b border-[var(--sfg-border)] pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--sfg-primary)] tracking-wider">Theme Engine & Studio</h2>
          <p className="text-xs text-[var(--sfg-muted)] mt-1">
            Decoupled visual skin system. Select a preset or customize colors & effects in real-time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setEditorOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--sfg-primary)] text-black font-bold text-xs hover:opacity-90 transition"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Customize Theme</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--sfg-surface)] border border-[var(--sfg-border)] text-xs">
            <Sparkles className="w-4 h-4 text-[var(--sfg-primary)]" />
            <span className="font-bold text-[var(--sfg-text)]">{activeThemeDefinition.name}</span>
          </div>
        </div>
      </div>

      {/* Grid of Built-in Theme Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {BUILTIN_THEMES.map((themeKey) => {
          const theme = THEME_PRESETS[themeKey];
          const isSelected = currentTheme === themeKey;

          return (
            <div
              key={themeKey}
              onClick={() => setTheme(themeKey as BuiltinTheme)}
              className={`p-4 rounded-xl border transition cursor-pointer space-y-3 ${
                isSelected
                  ? 'bg-[var(--sfg-surface)] border-[var(--sfg-primary)] ring-2 ring-[var(--sfg-primary)]/30 shadow-xl scale-[1.02]'
                  : 'bg-[var(--sfg-bg)] border-[var(--sfg-border)] hover:border-[var(--sfg-primary)]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-[var(--sfg-text)]">{theme.name}</h3>
                {isSelected && (
                  <span className="p-1 rounded-full bg-[var(--sfg-primary)] text-black">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

              <p className="text-[10px] text-[var(--sfg-muted)] line-clamp-2 h-7">{theme.description}</p>

              {/* Color Swatches */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--sfg-border)]">
                <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.background }} title="Background" />
                <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.surface }} title="Surface" />
                <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.primary }} title="Primary" />
                <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.success }} title="Success" />
                <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: theme.colors.warning }} title="Warning" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Preview Panel & Token Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Component Preview */}
        <div className="lg:col-span-2 hud-panel p-6 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--sfg-border)] pb-3">
            <Eye className="w-4 h-4 text-[var(--sfg-primary)]" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
              Live Theme Component Preview
            </h4>
          </div>

          <div className="p-5 rounded-xl bg-[var(--sfg-bg)] border border-[var(--sfg-border)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--sfg-primary)]">{activeThemeDefinition.name} Skin Preview</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--sfg-primary)]/15 text-[var(--sfg-primary)] border border-[var(--sfg-primary)]/30">
                v{activeThemeDefinition.version}
              </span>
            </div>

            {/* Mock Commit Card */}
            <div className="p-3 rounded-lg bg-[var(--sfg-surface)] border border-[var(--sfg-border)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--sfg-text)]">feat(theme): dynamic CSS token injector</span>
                <span className="text-[10px] font-mono text-[var(--sfg-primary)]">#a9f1b2c</span>
              </div>
              <p className="text-[10px] text-[var(--sfg-muted)]">Author: Developer • 2 mins ago</p>
            </div>

            {/* Mock Badges */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2 py-1 rounded bg-[var(--sfg-primary)] text-black font-bold">PRIMARY BADGE</span>
              <span className="px-2 py-1 rounded bg-[var(--sfg-surface)] text-[var(--sfg-success)] border border-[var(--sfg-success)]/30 font-bold">
                SUCCESS BADGE
              </span>
              <span className="px-2 py-1 rounded bg-[var(--sfg-surface)] text-[var(--sfg-warning)] border border-[var(--sfg-warning)]/30 font-bold">
                WARNING BADGE
              </span>
            </div>
          </div>
        </div>

        {/* CSS Variables Token Inspector */}
        <div className="hud-panel p-6 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--sfg-border)] pb-3">
            <Code className="w-4 h-4 text-[var(--sfg-primary)]" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
              CSS Tokens
            </h4>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1 text-[11px] font-mono">
            {Object.entries(cssVars).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between p-2 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)]">
                <span className="text-[var(--sfg-muted)] truncate max-w-[140px]">{key}</span>
                <span className="font-bold text-[var(--sfg-primary)] truncate max-w-[120px]">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Theme Studio Editor Modal */}
      <ThemeEditorModal
        isOpen={editorOpen}
        initialTheme={activeThemeDefinition}
        onClose={() => setEditorOpen(false)}
        onSaved={handleCustomSaved}
      />
    </div>
  );
};
