import React from 'react';
import { ActivityHeatmapDay } from '@sfg/shared';

interface Props {
  data: ActivityHeatmapDay[];
}

export const ActivityHeatmap: React.FC<Props> = ({ data }) => {
  const getIntensityClass = (count: number) => {
    if (count === 0) return 'bg-white/5 border-white/10';
    if (count <= 2) return 'bg-[var(--sfg-primary)]/30 border-[var(--sfg-primary)]/40';
    if (count <= 5) return 'bg-[var(--sfg-primary)]/60 border-[var(--sfg-primary)]/70';
    return 'bg-[var(--sfg-primary)] border-[var(--sfg-primary)] glow-primary';
  };

  const totalCommitsInPeriod = data.reduce((acc, d) => acc + d.count, 0);

  return (
    <div className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] font-mono space-y-3">
      <div className="flex items-center justify-between border-b border-[var(--sfg-border)] pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
          90-Day Commit Activity
        </h4>
        <span className="text-[10px] text-[var(--sfg-muted)]">
          {totalCommitsInPeriod} commit{totalCommitsInPeriod === 1 ? '' : 's'} recorded
        </span>
      </div>

      <div className="overflow-x-auto pt-2 pb-1">
        <div className="grid grid-rows-7 grid-flow-col gap-1.5 min-w-[600px]">
          {data.map((day, idx) => (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-sm border transition-transform hover:scale-125 ${getIntensityClass(
                day.count
              )}`}
              title={`${day.date}: ${day.count} commit(s)`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-[var(--sfg-muted)] pt-2 border-t border-[var(--sfg-border)]">
        <span>Less</span>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-white/5 border border-white/10" />
          <div className="w-3 h-3 rounded-sm bg-[var(--sfg-primary)]/30 border border-[var(--sfg-primary)]/40" />
          <div className="w-3 h-3 rounded-sm bg-[var(--sfg-primary)]/60 border border-[var(--sfg-primary)]/70" />
          <div className="w-3 h-3 rounded-sm bg-[var(--sfg-primary)] border border-[var(--sfg-primary)]" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
};
