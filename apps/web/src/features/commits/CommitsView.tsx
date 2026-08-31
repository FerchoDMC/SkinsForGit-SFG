import React from 'react';
import { CommitListPanel } from '../dashboard/components/CommitListPanel.js';
import { FileTreeBrowser } from '../dashboard/components/FileTreeBrowser.js';

export const CommitsView: React.FC = () => {
  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono animate-fade-in pb-12">
      <div className="border-b border-[var(--sfg-border)] pb-4">
        <h2 className="text-lg font-bold text-[var(--sfg-primary)] tracking-wider">Commits & Repository Files</h2>
        <p className="text-xs text-[var(--sfg-muted)] mt-1">Explore commit history, parent diff stats and directory structure.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CommitListPanel />
        </div>
        <div className="lg:col-span-1">
          <FileTreeBrowser />
        </div>
      </div>
    </div>
  );
};
