import React, { useState } from 'react';
import { CommitGraphData } from '@sfg/shared';
import { GitBranch } from 'lucide-react';

interface Props {
  graphData: CommitGraphData;
}

export const GitGraphVisualizer: React.FC<Props> = ({ graphData }) => {
  const [hoveredHash, setHoveredHash] = useState<string | null>(null);

  const rowHeight = 44;
  const colWidth = 32;
  const startX = 30;
  const startY = 30;

  const totalHeight = Math.max(250, graphData.nodes.length * rowHeight + 60);

  return (
    <div className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] font-mono space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--sfg-border)] pb-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[var(--sfg-primary)]" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
            Git Branch & Commit Parent Graph
          </h4>
        </div>
        <span className="text-[10px] text-[var(--sfg-muted)]">
          {graphData.nodes.length} nodes rendered
        </span>
      </div>

      <div className="overflow-x-auto overflow-y-auto max-h-[420px] rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] p-4">
        <div className="relative min-w-[650px]">
          <svg className="w-full" style={{ height: `${totalHeight}px` }}>
            {/* 1. Draw Links / Connecting Edges */}
            {graphData.links.map((link, idx) => {
              const x1 = startX + link.fromColumn * colWidth;
              const y1 = startY + link.fromRow * rowHeight;
              const x2 = startX + link.toColumn * colWidth;
              const y2 = startY + link.toRow * rowHeight;

              return (
                <path
                  key={idx}
                  d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
                  fill="none"
                  stroke="var(--sfg-primary)"
                  strokeWidth="2"
                  strokeOpacity="0.6"
                />
              );
            })}

            {/* 2. Draw Commit Nodes */}
            {graphData.nodes.map((node) => {
              const cx = startX + node.column * colWidth;
              const cy = startY + node.row * rowHeight;
              const isHovered = hoveredHash === node.hash;

              return (
                <g key={node.hash} onMouseEnter={() => setHoveredHash(node.hash)} onMouseLeave={() => setHoveredHash(null)}>
                  {/* Outer Glow Circle */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 8 : 6}
                    fill="var(--sfg-surface)"
                    stroke="var(--sfg-primary)"
                    strokeWidth={isHovered ? 3 : 2}
                    className="transition-all cursor-pointer"
                  />
                  {/* Inner Dot */}
                  <circle cx={cx} cy={cy} r="3" fill="var(--sfg-primary)" />
                </g>
              );
            })}
          </svg>

          {/* HTML Overlay for Commit Details next to nodes */}
          <div className="absolute top-0 left-0 w-full pointer-events-none">
            {graphData.nodes.map((node) => {
              const top = startY + node.row * rowHeight - 12;
              const isHovered = hoveredHash === node.hash;

              return (
                <div
                  key={node.hash}
                  style={{ top: `${top}px`, left: `${startX + 70}px` }}
                  className={`absolute flex items-center gap-3 text-xs transition-opacity ${
                    isHovered ? 'opacity-100 font-bold' : 'opacity-80'
                  }`}
                >
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--sfg-primary)]/15 text-[var(--sfg-primary)] border border-[var(--sfg-primary)]/30 shrink-0">
                    {node.shortHash}
                  </span>
                  <span className="text-[var(--sfg-text)] truncate max-w-sm">{node.message}</span>
                  <span className="text-[10px] text-[var(--sfg-muted)] shrink-0 hidden md:inline">{node.author}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
