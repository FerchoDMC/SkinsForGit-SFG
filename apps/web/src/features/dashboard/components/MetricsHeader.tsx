import React from 'react';
import { GitBranch, GitCommit, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRepositoryStore } from '../../../app/store/repositoryStore.js';

export const MetricsHeader: React.FC = () => {
  const { currentRepo, workingTreeStatus, commits, branches } = useRepositoryStore();

  if (!currentRepo) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
      {/* Active Branch Card */}
      <div className="hud-panel p-4 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[var(--sfg-muted)] uppercase tracking-wider font-semibold">Active Branch</p>
          <p className="text-base font-bold text-[var(--sfg-primary)] mt-1 truncate max-w-[140px]">
            {workingTreeStatus?.currentBranch || currentRepo.currentBranch}
          </p>
          <p className="text-[10px] text-[var(--sfg-muted)] mt-0.5">{branches.length} branches total</p>
        </div>
        <div className="p-3 rounded-lg bg-[var(--sfg-primary)]/10 text-[var(--sfg-primary)] border border-[var(--sfg-primary)]/20">
          <GitBranch className="w-5 h-5" />
        </div>
      </div>

      {/* Total Commits Card */}
      <div className="hud-panel p-4 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[var(--sfg-muted)] uppercase tracking-wider font-semibold">Total Commits</p>
          <p className="text-base font-bold text-[var(--sfg-text)] mt-1">{commits.length}</p>
          <p className="text-[10px] text-[var(--sfg-muted)] mt-0.5 truncate max-w-[140px]">
            {currentRepo.lastCommit ? `Latest: ${currentRepo.lastCommit.hash.substring(0, 7)}` : 'No commits'}
          </p>
        </div>
        <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <GitCommit className="w-5 h-5" />
        </div>
      </div>

      {/* Working Tree Status Card */}
      <div className="hud-panel p-4 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[var(--sfg-muted)] uppercase tracking-wider font-semibold">Working Tree</p>
          <div className="flex items-center gap-1.5 mt-1">
            {workingTreeStatus?.isClean ? (
              <span className="text-sm font-bold text-emerald-400">CLEAN</span>
            ) : (
              <span className="text-sm font-bold text-amber-400">
                {workingTreeStatus?.files.length || 0} CHANGED
              </span>
            )}
          </div>
          <p className="text-[10px] text-[var(--sfg-muted)] mt-0.5">
            {workingTreeStatus?.isClean ? 'Ready to commit' : 'Uncommitted changes'}
          </p>
        </div>
        <div
          className={`p-3 rounded-lg border ${
            workingTreeStatus?.isClean
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
          }`}
        >
          {workingTreeStatus?.isClean ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
        </div>
      </div>

      {/* Repository Health Card */}
      <div className="hud-panel p-4 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[var(--sfg-muted)] uppercase tracking-wider font-semibold">Repo DX Health</p>
          <p className="text-base font-bold text-[var(--sfg-primary)] mt-1">98% OPTIMAL</p>
          <p className="text-[10px] text-[var(--sfg-muted)] mt-0.5">Git Native Local-First</p>
        </div>
        <div className="p-3 rounded-lg bg-[var(--sfg-primary)]/10 text-[var(--sfg-primary)] border border-[var(--sfg-primary)]/20">
          <ShieldCheck className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
