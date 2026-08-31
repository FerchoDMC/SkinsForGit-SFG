import React from 'react';
import {
  FolderGit2,
  GitBranch,
  FolderOpen,
  Palette,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Menu,
  ChevronDown
} from 'lucide-react';
import { useAppStore, THEME_PRESETS } from '../../app/store/appStore.js';
import { useRepositoryStore } from '../../app/store/repositoryStore.js';
import { BuiltinTheme, BUILTIN_THEMES } from '@sfg/shared';

export const Header: React.FC = () => {
  const { toggleSidebar, setOpenRepoModalOpen, currentTheme, setTheme, setActiveView } = useAppStore();
  const { currentRepo, workingTreeStatus, fetchRepoData, loading } = useRepositoryStore();

  return (
    <header className="h-14 hud-panel border-b border-[var(--sfg-border)] bg-[var(--sfg-surface)] px-4 flex items-center justify-between z-30 select-none">
      {/* Left section: Toggle & Brand */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="p-1.5 rounded-md hover:bg-white/10 text-[var(--sfg-muted)] hover:text-[var(--sfg-text)] transition cursor-pointer"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setActiveView('profile')}
          className="flex items-center gap-2 font-mono font-bold text-sm tracking-wider cursor-pointer text-left hover:opacity-80 transition"
          title="Go to GitHub Analyzer"
        >
          <FolderGit2 className="w-5 h-5 text-[var(--sfg-primary)]" />
          <span className="text-[var(--sfg-primary)] glow-primary px-1.5 py-0.5 rounded border border-[var(--sfg-border)]">
            SFG
          </span>
          <span className="hidden sm:inline text-xs text-[var(--sfg-muted)]">| SkinsForGit</span>
        </button>
      </div>

      {/* Center Section: Repo Info & Branch Selector */}
      <div className="flex items-center gap-3">
        {currentRepo ? (
          <>
            <button
              type="button"
              onClick={() => setOpenRepoModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs font-mono hover:border-[var(--sfg-primary)] transition cursor-pointer"
              title={currentRepo.path}
            >
              <FolderOpen className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
              <span className="font-semibold text-[var(--sfg-text)] max-w-[150px] truncate">{currentRepo.name}</span>
            </button>

            {/* Status Badge */}
            {workingTreeStatus && (
              <div
                className={`hidden md:flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border ${
                  workingTreeStatus.isClean
                    ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                    : 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                }`}
              >
                {workingTreeStatus.isClean ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>CLEAN</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 h-3 text-amber-400" />
                    <span>DIRTY ({workingTreeStatus.files.length})</span>
                  </>
                )}
              </div>
            )}

            {/* Branch Selector */}
            <div className="relative flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs font-mono">
              <GitBranch className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
              <span className="text-[var(--sfg-text)] font-medium">
                {workingTreeStatus?.currentBranch || currentRepo.currentBranch}
              </span>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpenRepoModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-[var(--sfg-primary)] text-black font-mono font-semibold text-xs hover:opacity-90 transition cursor-pointer"
          >
            <FolderOpen className="w-4 h-4" />
            <span>OPEN REPOSITORY</span>
          </button>
        )}
      </div>

      {/* Right Section: Theme Selector & Refresh */}
      <div className="flex items-center gap-2">
        {currentRepo && (
          <button
            type="button"
            onClick={() => fetchRepoData()}
            disabled={loading}
            className="p-1.5 rounded-md hover:bg-white/10 text-[var(--sfg-muted)] hover:text-[var(--sfg-text)] transition disabled:opacity-50 cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[var(--sfg-primary)]' : ''}`} />
          </button>
        )}

        {/* Quick Theme Dropdown */}
        <div className="relative group">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs font-mono cursor-pointer hover:border-[var(--sfg-primary)] transition">
            <Palette className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
            <span className="hidden sm:inline capitalize">{THEME_PRESETS[currentTheme]?.name || currentTheme}</span>
            <ChevronDown className="w-3 h-3 text-[var(--sfg-muted)]" />
          </div>

          <div className="absolute right-0 mt-1 w-40 rounded-md bg-[var(--sfg-surface)] border border-[var(--sfg-border)] shadow-xl hidden group-hover:block z-50 py-1 font-mono text-xs">
            {BUILTIN_THEMES.map((themeKey) => (
              <button
                key={themeKey}
                type="button"
                onClick={() => setTheme(themeKey as BuiltinTheme)}
                className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-white/10 transition cursor-pointer ${
                  currentTheme === themeKey ? 'text-[var(--sfg-primary)] font-bold bg-white/5' : 'text-[var(--sfg-text)]'
                }`}
              >
                <span>{THEME_PRESETS[themeKey]?.name}</span>
                {currentTheme === themeKey && <div className="w-1.5 h-1.5 rounded-full bg-[var(--sfg-primary)]" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
