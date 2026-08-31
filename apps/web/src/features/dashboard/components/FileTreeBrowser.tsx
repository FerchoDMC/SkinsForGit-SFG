import React, { useState } from 'react';
import { Folder, FolderOpen, FileText, ChevronRight, ChevronDown, Layers } from 'lucide-react';
import { useRepositoryStore } from '../../../app/store/repositoryStore.js';
import { FileTreeNode } from '@sfg/shared';

interface TreeItemProps {
  node: FileTreeNode;
  depth?: number;
}

const TreeItem: React.FC<TreeItemProps> = ({ node, depth = 0 }) => {
  const [isOpen, setIsOpen] = useState(depth === 0);

  if (node.type === 'directory') {
    return (
      <div>
        <div
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 py-1 px-2 rounded hover:bg-white/5 cursor-pointer text-xs font-mono text-[var(--sfg-text)] transition select-none"
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
        >
          {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-[var(--sfg-muted)] shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-[var(--sfg-muted)] shrink-0" />}
          {isOpen ? <FolderOpen className="w-4 h-4 text-[var(--sfg-primary)] shrink-0" /> : <Folder className="w-4 h-4 text-[var(--sfg-primary)] shrink-0" />}
          <span className="font-medium truncate">{node.name}</span>
        </div>

        {isOpen && node.children && (
          <div>
            {node.children.map((child, idx) => (
              <TreeItem key={idx} node={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 py-1 px-2 rounded hover:bg-white/5 text-xs font-mono text-[var(--sfg-muted)] hover:text-[var(--sfg-text)] transition select-none"
      style={{ paddingLeft: `${depth * 14 + 22}px` }}
    >
      <FileText className="w-3.5 h-3.5 text-[var(--sfg-secondary)] shrink-0" />
      <span className="truncate">{node.name}</span>
      {node.size !== undefined && (
        <span className="ml-auto text-[9px] text-[var(--sfg-muted)]/70">{formatSize(node.size)}</span>
      )}
    </div>
  );
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const FileTreeBrowser: React.FC = () => {
  const { fileTree } = useRepositoryStore();

  if (!fileTree) return null;

  return (
    <div className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] p-5 font-mono flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--sfg-border)]">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[var(--sfg-primary)]" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">Repository Explorer</h4>
        </div>
        <span className="text-[10px] text-[var(--sfg-muted)]">Read-only view</span>
      </div>

      <div className="mt-3 overflow-y-auto max-h-72 pr-1">
        <TreeItem node={fileTree} />
      </div>
    </div>
  );
};
