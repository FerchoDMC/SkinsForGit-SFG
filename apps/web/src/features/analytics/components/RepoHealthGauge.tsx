import React from 'react';
import { RepoHealthReport } from '@sfg/shared';
import { ShieldCheck } from 'lucide-react';

interface Props {
  report: RepoHealthReport;
}

export const RepoHealthGauge: React.FC<Props> = ({ report }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'warning':
      case 'good':
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      default:
        return 'text-red-400 border-red-500/30 bg-red-500/10';
    }
  };

  return (
    <div className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] font-mono space-y-5">
      <div className="flex items-center justify-between border-b border-[var(--sfg-border)] pb-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--sfg-primary)]" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
            Repository Health Score
          </h4>
        </div>
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusColor(report.status)}`}>
          {report.status}
        </span>
      </div>

      {/* Main Score Display */}
      <div className="flex items-center gap-6 p-4 rounded-xl bg-[var(--sfg-bg)] border border-[var(--sfg-border)]">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full border-4 border-[var(--sfg-primary)] bg-[var(--sfg-primary)]/10 glow-primary text-center">
          <span className="text-2xl font-black text-[var(--sfg-primary)]">{report.overallScore}%</span>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--sfg-text)]">Developer DX Health Rating</p>
          <p className="text-xs text-[var(--sfg-muted)]">
            Calculated from repository cleanliness, commit history consistency, and project structure.
          </p>
        </div>
      </div>

      {/* Metrics Breakdown */}
      <div className="space-y-3">
        {report.metrics.map((m, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--sfg-text)]">{m.title}</span>
              <span className="font-bold text-[var(--sfg-primary)]">{m.score}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-white/5">
              <div
                className="h-full bg-[var(--sfg-primary)] transition-all duration-500"
                style={{ width: `${m.score}%` }}
              />
            </div>
            <p className="text-[10px] text-[var(--sfg-muted)]">{m.details}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
