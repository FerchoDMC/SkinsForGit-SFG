import React from 'react';
import { GitBranch, FileEdit, FilePlus, FileMinus, FileQuestion, CheckCircle2 } from 'lucide-react';
import { useRepositoryStore } from '../../../app/store/repositoryStore.js';
import { GitFileStatus } from '@sfg/shared';

export const WorkingTreePanel: React.FC = () => {
  const { workingTreeStatus } = useRepositoryStore();

  if (!workingTreeStatus) return null;

  const getStatusBadge = (status: GitFileStatus['status']) => {
    switch (status) {
      case 'staged':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">STAGED</span>;
      case 'modified':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">MODIFIED</span>;
      case 'untracked':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">UNTRACKED</span>;
      case 'deleted':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">DELETED</span>;
      case 'renamed':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">RENAMED</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-500/20 text-gray-400">CHANGED</span>;
    }
  };

  const getStatusIcon = (status: GitFileStatus['status']) => {
    switch (status) {
      case 'modified':
        return <FileEdit className="w-4 h-4 text-amber-400" />;
      case 'untracked':
        return <FilePlus className="w-4 h-4 text-cyan-400" />;
      case 'deleted':
        return <FileMinus className="w-4 h-4 text-red-400" />;
      default:
        return <FileQuestion className="w-4 h-4 text-[var(--sfg-muted)]" />;
    }
  };

  return (
    <div className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] p-5 font-mono">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--sfg-border)]">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[var(--sfg-primary)]" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">Working Tree Status</h4>
        </div>
        <span className="text-[10px] text-[var(--sfg-muted)]">
          {workingTreeStatus.files.length} changed file{workingTreeStatus.files.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="mt-4">
        {workingTreeStatus.isClean || workingTreeStatus.files.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-xs font-semibold text-emerald-400">Working tree clean</p>
            <p className="text-[10px] text-[var(--sfg-muted)]">No uncommitted changes detected in working directory.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {workingTreeStatus.files.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)]/50 transition text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {getStatusIcon(file.status)}
                  <span className="truncate text-[var(--sfg-text)] font-mono">{file.path}</span>
                </div>
                {getStatusBadge(file.status)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
