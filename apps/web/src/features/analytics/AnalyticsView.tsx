import React, { useEffect, useState } from 'react';
import { Activity, RefreshCw, Loader2 } from 'lucide-react';
import { useRepositoryStore } from '../../app/store/repositoryStore.js';
import { api } from '../../services/api.js';
import {
  ActivityHeatmapDay,
  LanguageStat,
  RepoHealthReport,
  CommitGraphData
} from '@sfg/shared';
import { ActivityHeatmap } from './components/ActivityHeatmap.js';
import { LanguageDistributionChart } from './components/LanguageDistributionChart.js';
import { RepoHealthGauge } from './components/RepoHealthGauge.js';
import { GitGraphVisualizer } from './components/GitGraphVisualizer.js';

export const AnalyticsView: React.FC = () => {
  const { currentRepo } = useRepositoryStore();

  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState<ActivityHeatmapDay[]>([]);
  const [languages, setLanguages] = useState<LanguageStat[]>([]);
  const [healthReport, setHealthReport] = useState<RepoHealthReport | null>(null);
  const [graphData, setGraphData] = useState<CommitGraphData | null>(null);

  const loadAnalytics = async () => {
    if (!currentRepo) return;
    setLoading(true);
    try {
      const [act, langs, health, graph] = await Promise.all([
        api.getActivityData().catch(() => []),
        api.getLanguageDistribution().catch(() => []),
        api.getRepoHealthReport().catch(() => null),
        api.getCommitGraphData().catch(() => null)
      ]);

      setActivity(act);
      setLanguages(langs);
      setHealthReport(health);
      setGraphData(graph);
    } catch {
      // Errors handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [currentRepo]);

  if (!currentRepo) {
    return (
      <div className="p-12 text-center font-mono space-y-3">
        <Activity className="w-10 h-10 text-[var(--sfg-muted)] mx-auto" />
        <h3 className="text-sm font-bold text-[var(--sfg-text)]">No Repository Selected</h3>
        <p className="text-xs text-[var(--sfg-muted)]">Open a repository to inspect activity, health score and commit graph.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-16 text-center font-mono space-y-3">
        <Loader2 className="w-8 h-8 text-[var(--sfg-primary)] animate-spin mx-auto" />
        <p className="text-xs text-[var(--sfg-muted)]">Computing repository analytics & parent graph...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono animate-fade-in pb-12">
      {/* Header */}
      <div className="border-b border-[var(--sfg-border)] pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--sfg-primary)] tracking-wider">Git Observability & Analytics</h2>
          <p className="text-xs text-[var(--sfg-muted)] mt-1">Local metrics, commit frequency heatmap, language breakdown and Git tree graph.</p>
        </div>
        <button
          onClick={loadAnalytics}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--sfg-surface)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-xs transition font-mono"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
          <span>Refresh</span>
        </button>
      </div>

      {/* 1. Activity Heatmap */}
      {activity.length > 0 && <ActivityHeatmap data={activity} />}

      {/* 2. Language Breakdown & Repo Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {languages.length > 0 && <LanguageDistributionChart languages={languages} />}
        {healthReport && <RepoHealthGauge report={healthReport} />}
      </div>

      {/* 3. Commit Parent Graph */}
      {graphData && graphData.nodes.length > 0 && <GitGraphVisualizer graphData={graphData} />}
    </div>
  );
};
