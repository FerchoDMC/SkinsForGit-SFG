import React, { useState } from 'react';
import { GitCommit, User, Calendar } from 'lucide-react';
import { useRepositoryStore } from '../../../app/store/repositoryStore.js';

export const CommitListPanel: React.FC = () => {
  const { commits, selectedCommit, selectCommit } = useRepositoryStore();
  const [activeHash, setActiveHash] = useState<string | null>(null);

  const handleSelectCommit = async (hash: string) => {
    setActiveHash(hash);
    await selectCommit(hash);
  };

  return (
    <div className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] p-5 font-mono">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--sfg-border)]">
        <div className="flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-[var(--sfg-primary)]" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">Recent Commits</h4>
        </div>
        <span className="text-[10px] text-[var(--sfg-muted)]">Showing latest {commits.length}</span>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Commit List */}
        <div className={`space-y-2 max-h-96 overflow-y-auto pr-1 ${selectedCommit ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          {commits.map((c) => {
            const isSelected = activeHash === c.hash;

            return (
              <div
                key={c.hash}
                onClick={() => handleSelectCommit(c.hash)}
                className={`p-3 rounded-lg border transition cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--sfg-primary)]/10 border-[var(--sfg-primary)] text-[var(--sfg-text)]'
                    : 'bg-[var(--sfg-bg)] border-[var(--sfg-border)] hover:border-[var(--sfg-primary)]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--sfg-text)] line-clamp-1">{c.message}</p>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--sfg-primary)]/15 text-[var(--sfg-primary)] border border-[var(--sfg-primary)]/30 shrink-0">
                    {c.shortHash}
                  </span>
                </div>

                <div className="flex items-center gap-4 mt-2 text-[10px] text-[var(--sfg-muted)]">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3 text-[var(--sfg-primary)]" />
                    <span>{c.author}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(c.date)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Commit Detail Inspector */}
        {selectedCommit && (
          <div className="hud-panel p-4 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-bg)] text-xs font-mono space-y-3 lg:col-span-1 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[var(--sfg-border)] pb-2">
              <span className="font-bold text-[var(--sfg-primary)]">Commit Inspector</span>
              <button
                onClick={() => {
                  useRepositoryStore.setState({ selectedCommit: null });
                  setActiveHash(null);
                }}
                className="text-[10px] text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]"
              >
                Close
              </button>
            </div>

            <div>
              <p className="text-[10px] text-[var(--sfg-muted)] font-semibold uppercase">Hash</p>
              <p className="font-mono text-xs text-[var(--sfg-text)] select-all font-bold mt-0.5">{selectedCommit.hash}</p>
            </div>

            <div>
              <p className="text-[10px] text-[var(--sfg-muted)] font-semibold uppercase">Message</p>
              <p className="text-xs text-[var(--sfg-text)] mt-0.5 bg-white/5 p-2 rounded border border-[var(--sfg-border)]">
                {selectedCommit.message}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <p className="text-[var(--sfg-muted)] uppercase">Author</p>
                <p className="text-[var(--sfg-text)] font-semibold mt-0.5 truncate">{selectedCommit.author}</p>
              </div>
              <div>
                <p className="text-[var(--sfg-muted)] uppercase">Date</p>
                <p className="text-[var(--sfg-text)] font-semibold mt-0.5">{formatDate(selectedCommit.date)}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--sfg-border)] text-center text-[10px]">
              <div className="p-2 rounded bg-white/5 border border-[var(--sfg-border)]">
                <p className="text-[var(--sfg-muted)]">Files</p>
                <p className="font-bold text-[var(--sfg-text)] mt-0.5">{selectedCommit.filesChanged}</p>
              </div>
              <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                <p className="text-emerald-400">Additions</p>
                <p className="font-bold text-emerald-400 mt-0.5">+{selectedCommit.additions}</p>
              </div>
              <div className="p-2 rounded bg-red-500/10 border border-red-500/20">
                <p className="text-red-400">Deletions</p>
                <p className="font-bold text-red-400 mt-0.5">-{selectedCommit.deletions}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
}
