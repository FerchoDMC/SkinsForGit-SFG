import React, { useState, useEffect } from 'react';
import { X, FolderGit2, FolderOpen, History, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useAppStore } from '../../app/store/appStore.js';
import { useRepositoryStore } from '../../app/store/repositoryStore.js';

export const OpenRepoModal: React.FC = () => {
  const { openRepoModalOpen, setOpenRepoModalOpen } = useAppStore();
  const { openRepository, recents, fetchRecents, loading, error, clearError } = useRepositoryStore();
  const [inputPath, setInputPath] = useState('');

  useEffect(() => {
    if (openRepoModalOpen) {
      fetchRecents();
      clearError();
    }
  }, [openRepoModalOpen, fetchRecents, clearError]);

  if (!openRepoModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPath.trim()) return;

    const success = await openRepository(inputPath.trim());
    if (success) {
      setOpenRepoModalOpen(false);
      setInputPath('');
    }
  };

  const handleSelectRecent = async (path: string) => {
    const success = await openRepository(path);
    if (success) {
      setOpenRepoModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="hud-panel w-full max-w-xl rounded-xl bg-[var(--sfg-surface)] border border-[var(--sfg-border)] shadow-2xl overflow-hidden font-mono">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--sfg-border)] flex items-center justify-between bg-[var(--sfg-bg)]">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-[var(--sfg-primary)]" />
            <h3 className="text-sm font-bold tracking-wider text-[var(--sfg-text)] uppercase">Open Local Repository</h3>
          </div>
          <button
            onClick={() => setOpenRepoModalOpen(false)}
            className="p-1 rounded hover:bg-white/10 text-[var(--sfg-muted)] hover:text-[var(--sfg-text)] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Path Input Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block text-xs text-[var(--sfg-muted)] font-medium">Enter absolute repository path:</label>

            <div className="relative flex items-center">
              <input
                type="text"
                value={inputPath}
                onChange={(e) => setInputPath(e.target.value)}
                placeholder="C:\Users\ASUS\Desktop\J.A.R.V.I.S\SFG"
                className="w-full px-4 py-2.5 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs text-[var(--sfg-text)] focus:outline-none focus:border-[var(--sfg-primary)] placeholder-[var(--sfg-muted)]/50 transition pr-24 font-mono"
              />
              <button
                type="submit"
                disabled={loading || !inputPath.trim()}
                className="absolute right-1.5 px-3 py-1.5 rounded-md bg-[var(--sfg-primary)] text-black font-semibold text-xs hover:opacity-90 transition disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                <span>Open</span>
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </form>

          {/* Recent Repositories */}
          {recents.length > 0 && (
            <div className="space-y-2 border-t border-[var(--sfg-border)] pt-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--sfg-muted)] font-semibold">
                <History className="w-3.5 h-3.5" />
                <span>RECENT REPOSITORIES</span>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {recents.map((recent) => (
                  <button
                    key={recent.id}
                    onClick={() => handleSelectRecent(recent.path)}
                    disabled={loading}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-left group transition disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FolderOpen className="w-4 h-4 text-[var(--sfg-primary)] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--sfg-text)] truncate">{recent.name}</p>
                        <p className="text-[10px] text-[var(--sfg-muted)] truncate">{recent.path}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--sfg-muted)] group-hover:text-[var(--sfg-primary)] group-hover:translate-x-1 transition" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
