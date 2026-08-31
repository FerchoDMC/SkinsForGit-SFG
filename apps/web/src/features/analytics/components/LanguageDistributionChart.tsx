import React from 'react';
import { LanguageStat } from '@sfg/shared';

interface Props {
  languages: LanguageStat[];
}

export const LanguageDistributionChart: React.FC<Props> = ({ languages }) => {
  return (
    <div className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] font-mono space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--sfg-border)] pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
          Language & File Breakdown
        </h4>
        <span className="text-[10px] text-[var(--sfg-muted)]">
          {languages.length} file types detected
        </span>
      </div>

      {/* Multi-color stacked progress bar */}
      <div className="h-3 rounded-full overflow-hidden bg-white/5 flex">
        {languages.map((lang) => (
          <div
            key={lang.language}
            style={{
              width: `${Math.max(lang.percentage, 3)}%`,
              backgroundColor: lang.color
            }}
            className="h-full transition-all duration-500"
            title={`${lang.language}: ${lang.percentage}% (${lang.filesCount} files)`}
          />
        ))}
      </div>

      {/* Language breakdown list */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
        {languages.map((lang) => (
          <div
            key={lang.language}
            className="p-2.5 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] flex items-center justify-between text-xs"
          >
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: lang.color }} />
              <span className="font-semibold text-[var(--sfg-text)] truncate">{lang.language}</span>
            </div>
            <span className="text-[10px] text-[var(--sfg-muted)] font-bold">{lang.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
