import React, { useEffect } from 'react';
import { useRepositoryStore } from '../../app/store/repositoryStore.js';
import { MetricsHeader } from './components/MetricsHeader.js';
import { WorkingTreePanel } from './components/WorkingTreePanel.js';
import { FileTreeBrowser } from './components/FileTreeBrowser.js';
import { CommitListPanel } from './components/CommitListPanel.js';
import { OpenRepositoryScreen } from './OpenRepositoryScreen.js';

export const DashboardView: React.FC = () => {
  const { currentRepo, fetchRepoData } = useRepositoryStore();

  useEffect(() => {
    if (!currentRepo) {
      // Try to load active repository from server on mount
      fetchRepoData();
    }
  }, [currentRepo, fetchRepoData]);

  if (!currentRepo) {
    return <OpenRepositoryScreen />;
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fade-in pb-12">
      {/* 1. Metrics Header */}
      <MetricsHeader />

      {/* 2. Working Tree & File Explorer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WorkingTreePanel />
        <FileTreeBrowser />
      </div>

      {/* 3. Recent Commits & Inspector */}
      <CommitListPanel />
    </div>
  );
};
