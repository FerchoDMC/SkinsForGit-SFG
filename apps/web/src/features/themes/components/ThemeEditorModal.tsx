import React, { useState } from 'react';
import { X, Save, Download, Upload, Palette, Check, AlertCircle } from 'lucide-react';
import { ThemeDefinition, ThemeColors, ThemeEffects } from '@sfg/shared';
import { applyThemeToDocument, exportThemeToJson, parseThemeFromJson } from '@sfg/theme-engine';
import { api } from '../../../services/api.js';

interface Props {
  initialTheme: ThemeDefinition;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (newTheme: ThemeDefinition) => void;
}

export const ThemeEditorModal: React.FC<Props> = ({ initialTheme, isOpen, onClose, onSaved }) => {
  const [themeName, setThemeName] = useState(initialTheme.name + ' (Custom)');
  const [description, setDescription] = useState(initialTheme.description || 'Custom theme');
  const [colors, setColors] = useState<ThemeColors>({ ...initialTheme.colors });
  const [effects, setEffects] = useState<ThemeEffects>({ ...initialTheme.effects });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const currentDefinition: ThemeDefinition = {
    name: themeName,
    version: '1.0.0',
    description,
    colors,
    effects,
    typography: { ...initialTheme.typography }
  };

  const handleColorChange = (key: keyof ThemeColors, value: string) => {
    const updated = { ...colors, [key]: value };
    setColors(updated);
    // Real-time dynamic preview in DOM
    applyThemeToDocument({ ...currentDefinition, colors: updated });
  };

  const handleEffectToggle = (key: keyof ThemeEffects) => {
    const updated = { ...effects, [key]: !effects[key] };
    setEffects(updated);
    applyThemeToDocument({ ...currentDefinition, effects: updated });
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.setActiveTheme(currentDefinition.name);
      onSaved(currentDefinition);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    try {
      const json = exportThemeToJson(currentDefinition);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${themeName.toLowerCase().replace(/\s+/g, '_')}_theme.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const imported = parseThemeFromJson(content);
        setThemeName(imported.name);
        setDescription(imported.description || '');
        setColors(imported.colors);
        setEffects(imported.effects);
        applyThemeToDocument(imported);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Invalid theme JSON file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-mono">
      <div className="hud-panel w-full max-w-2xl rounded-xl bg-[var(--sfg-surface)] border border-[var(--sfg-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--sfg-border)] flex items-center justify-between bg-[var(--sfg-bg)]">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[var(--sfg-primary)]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sfg-text)]">
              Interactive Theme Studio Editor
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Theme Meta Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] text-[var(--sfg-muted)] uppercase font-bold mb-1">Theme Name</label>
              <input
                type="text"
                value={themeName}
                onChange={(e) => setThemeName(e.target.value)}
                className="w-full px-3 py-2 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs text-[var(--sfg-text)] focus:outline-none focus:border-[var(--sfg-primary)]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--sfg-muted)] uppercase font-bold mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs text-[var(--sfg-text)] focus:outline-none focus:border-[var(--sfg-primary)]"
              />
            </div>
          </div>

          {/* Color Controls Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-primary)] mb-3 border-b border-[var(--sfg-border)] pb-1">
              Color Tokens Picker
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(Object.keys(colors) as Array<keyof ThemeColors>).map((colorKey) => (
                <div key={colorKey} className="p-2.5 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] space-y-1.5">
                  <label className="block text-[10px] text-[var(--sfg-muted)] uppercase font-semibold capitalize">
                    {colorKey}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={colors[colorKey] || '#000000'}
                      onChange={(e) => handleColorChange(colorKey, e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={colors[colorKey] || ''}
                      onChange={(e) => handleColorChange(colorKey, e.target.value)}
                      className="w-full text-[11px] font-mono text-[var(--sfg-text)] bg-transparent border-0 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Effects Toggles */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-primary)] mb-3 border-b border-[var(--sfg-border)] pb-1">
              Visual Effect Toggles
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['glow', 'scanlines', 'animations', 'crt'] as Array<keyof ThemeEffects>).map((effectKey) => (
                <button
                  key={effectKey}
                  type="button"
                  onClick={() => handleEffectToggle(effectKey)}
                  className={`p-2.5 rounded-lg border text-xs flex items-center justify-between transition ${
                    effects[effectKey]
                      ? 'bg-[var(--sfg-primary)]/15 border-[var(--sfg-primary)] text-[var(--sfg-primary)] font-bold'
                      : 'bg-[var(--sfg-bg)] border-[var(--sfg-border)] text-[var(--sfg-muted)]'
                  }`}
                >
                  <span className="capitalize">{effectKey}</span>
                  {effects[effectKey] && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="px-6 py-4 border-t border-[var(--sfg-border)] bg-[var(--sfg-bg)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="px-3 py-1.5 rounded border border-[var(--sfg-border)] bg-[var(--sfg-surface)] hover:border-[var(--sfg-primary)] text-xs text-[var(--sfg-text)] flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
              <span>Export JSON</span>
            </button>

            <label className="px-3 py-1.5 rounded border border-[var(--sfg-border)] bg-[var(--sfg-surface)] hover:border-[var(--sfg-primary)] text-xs text-[var(--sfg-text)] flex items-center gap-1.5 cursor-pointer transition">
              <Upload className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
              <span>Import JSON</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-3 py-1.5 rounded text-xs text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-1.5 rounded bg-[var(--sfg-primary)] text-black font-bold text-xs hover:opacity-90 transition flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Apply Theme</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
