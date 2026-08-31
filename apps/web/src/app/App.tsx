import React, { useEffect } from 'react';
import { Header } from '../components/layout/Header.js';
import { Sidebar } from '../components/layout/Sidebar.js';
import { OpenRepoModal } from '../components/repository/OpenRepoModal.js';
import { useAppStore } from './store/appStore.js';
import { useRepositoryStore } from './store/repositoryStore.js';
import { ProfileAnalyzerView } from '../features/profile/ProfileAnalyzerView.js';
import { DashboardView } from '../features/dashboard/DashboardView.js';
import { CommitsView } from '../features/commits/CommitsView.js';
import { AnalyticsView } from '../features/analytics/AnalyticsView.js';
import { ThemesView } from '../features/themes/ThemesView.js';
import { ReadmeView } from '../features/readme/ReadmeView.js';
import { TerminalView } from '../features/terminal/TerminalView.js';

export const App: React.FC = () => {
  const activeView = useAppStore((state) => state.activeView);
  const currentTheme = useAppStore((state) => state.currentTheme);
  const setTheme = useAppStore((state) => state.setTheme);

  const fetchRepoData = useRepositoryStore((state) => state.fetchRepoData);

  useEffect(() => {
    // Apply initial theme CSS variables
    setTheme(currentTheme);
    // Fetch initial repository data if available on backend
    fetchRepoData();
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'profile':
        return <ProfileAnalyzerView />;
      case 'readme':
        return <ReadmeView />;
      case 'themes':
        return <ThemesView />;
      case 'dashboard':
        return <DashboardView />;
      case 'commits':
        return <CommitsView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'terminal':
        return <TerminalView />;
      default:
        return <ProfileAnalyzerView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--sfg-bg)] text-[var(--sfg-text)] font-sans scanlines selection:bg-[var(--sfg-primary)] selection:text-black">
      {/* 1. Top Header */}
      <Header />

      {/* 2. Main Body with Sidebar & Content */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-[var(--sfg-bg)] relative">
          {renderView()}
        </main>
      </div>

      {/* 3. Global Modals */}
      <OpenRepoModal />
    </div>
  );
};
