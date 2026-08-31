import React, { useEffect, useState } from 'react';
import { FolderGit2, Sparkles, Terminal, Activity, ShieldCheck, RefreshCw, Cpu, Layers } from 'lucide-react';
import { HealthResponse, ThemeDefinition } from '@sfg/shared';
import { applyThemeToDocument } from '@sfg/theme-engine';

// Built-in theme definitions for quick preview
const THEMES: Record<string, ThemeDefinition> = {
  default: {
    name: 'SFG Default',
    version: '1.0.0',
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
      border: '#00ff4144',
      glow: '#00ff41'
    },
    effects: { glow: true, scanlines: true, animations: true, crt: true },
    typography: { font: "'VT323', monospace", monoFont: "'VT323', monospace" }
  },
  minimal: {
    name: 'Minimal',
    version: '1.0.0',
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
  }
};

export const OpenRepositoryScreen: React.FC = () => {
  const [activeThemeKey, setActiveThemeKey] = useState<string>('jarvis');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loadingHealth, setLoadingHealth] = useState<boolean>(true);
  const [recentRepos] = useState<string[]>([
    'c:/Users/ASUS/Desktop/J.A.R.V.I.S/SFG',
    'c:/Users/ASUS/Desktop/Tikee/tikee-proyect'
  ]);

  useEffect(() => {
    const selectedTheme = THEMES[activeThemeKey];
    if (selectedTheme) {
      applyThemeToDocument(selectedTheme);
    }
  }, [activeThemeKey]);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    setLoadingHealth(true);
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
      } else {
        setHealth({ status: 'error', service: 'sfg-server', timestamp: new Date().toISOString() });
      }
    } catch {
      setHealth({ status: 'error', service: 'sfg-server', timestamp: new Date().toISOString() });
    } finally {
      setLoadingHealth(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between p-6 scanlines transition-all">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between hud-panel px-6 py-3 rounded-xl">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-[var(--sfg-primary)]/10 border border-[var(--sfg-primary)]/30">
            <FolderGit2 className="w-5 h-5 text-[var(--sfg-primary)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-widest text-[var(--sfg-primary)] font-mono text-base">SFG</span>
              <span className="text-xs px-2 py-0.5 rounded bg-[var(--sfg-primary)]/20 text-[var(--sfg-primary)] font-mono">v0.1.0-alpha</span>
            </div>
            <p className="text-xs text-[var(--sfg-muted)]">SkinsForGit • Local-First Architecture</p>
          </div>
        </div>

        {/* Theme Selector Pill */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-[var(--sfg-muted)] font-mono flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[var(--sfg-primary)]" /> SKIN:
          </span>
          <div className="flex bg-[var(--sfg-bg)] p-1 rounded-lg border border-[var(--sfg-border)]">
            {Object.keys(THEMES).map((key) => (
              <button
                key={key}
                onClick={() => setActiveThemeKey(key)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md uppercase transition-all ${
                  activeThemeKey === key
                    ? 'bg-[var(--sfg-primary)] text-black font-bold shadow-sm'
                    : 'text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Server Status Badge */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            onClick={checkHealth}
            title="Refresh health check"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sfg-border)] bg-[var(--sfg-bg)] hover:border-[var(--sfg-primary)] transition"
          >
            {loadingHealth ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[var(--sfg-primary)]" />
            ) : health?.status === 'ok' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-emerald-400">DAEMON ONLINE</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-rose-400">DAEMON OFFLINE</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Hero & Action Box */}
      <main className="max-w-4xl w-full mx-auto my-auto py-12 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--sfg-border)] bg-[var(--sfg-surface)] mb-6 text-xs font-mono text-[var(--sfg-primary)]">
          <Activity className="w-3.5 h-3.5" />
          <span>FASE 0 — BOOTSTRAP READY</span>
        </div>

        <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight mb-2 text-glow">
          SFG
        </h1>
        <h2 className="text-2xl md:text-3xl font-medium tracking-wider text-[var(--sfg-primary)] mb-4 font-mono">
          SkinsForGit
        </h2>
        <p className="text-sm md:text-base font-mono tracking-widest text-[var(--sfg-muted)] uppercase mb-10 max-w-lg">
          LOCAL GIT VISUALIZATION • THEMES • README STUDIO
        </p>

        {/* Primary Action Button */}
        <div className="relative group mb-12">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[var(--sfg-primary)] to-[var(--sfg-secondary)] opacity-40 blur-md group-hover:opacity-80 transition duration-500"></div>
          <button
            onClick={() => alert('Selección de repositorio lista para Fase 1 (Git Core Adapter).')}
            className="relative px-10 py-5 rounded-xl bg-[var(--sfg-surface)] border-2 border-[var(--sfg-primary)] text-[var(--sfg-primary)] font-mono font-bold text-lg tracking-wider hover:bg-[var(--sfg-primary)] hover:text-black transition-all duration-300 flex items-center gap-3 cursor-pointer shadow-lg active:scale-95"
          >
            <FolderGit2 className="w-6 h-6" />
            <span>[ OPEN REPOSITORY ]</span>
          </button>
        </div>

        {/* Recent Repositories */}
        <div className="w-full max-w-xl hud-panel p-6 rounded-2xl text-left">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--sfg-border)] mb-4">
            <span className="text-xs font-mono text-[var(--sfg-muted)] tracking-wider uppercase flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--sfg-primary)]" /> Recent Repositories
            </span>
            <span className="text-xs font-mono text-[var(--sfg-primary)]">Local Storage</span>
          </div>
          <div className="space-y-2">
            {recentRepos.map((repo, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)]/50 transition cursor-pointer group"
              >
                <div className="flex items-center space-x-3 overflow-hidden">
                  <Terminal className="w-4 h-4 text-[var(--sfg-muted)] group-hover:text-[var(--sfg-primary)] shrink-0 transition" />
                  <span className="font-mono text-xs text-[var(--sfg-text)] truncate">{repo}</span>
                </div>
                <span className="text-xs font-mono text-[var(--sfg-primary)] opacity-0 group-hover:opacity-100 transition px-2 py-0.5 bg-[var(--sfg-primary)]/10 rounded">
                  Open
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer System HUD Info */}
      <footer className="flex flex-wrap items-center justify-between hud-panel px-6 py-3 rounded-xl text-xs font-mono text-[var(--sfg-muted)] gap-4">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--sfg-primary)]" /> SECURE LOCAL-FIRST (127.0.0.1)
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-[var(--sfg-secondary)]" /> FASTIFY + REACT 19 + VITE
          </span>
        </div>
        <div className="text-[var(--sfg-primary)]">
          &gt; Ready for Phase 1: Git Core Engine
        </div>
      </footer>
    </div>
  );
};
