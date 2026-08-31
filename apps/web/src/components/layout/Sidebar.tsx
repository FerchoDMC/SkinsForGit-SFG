import React from 'react';
import {
  UserSearch,
  FileCode,
  Palette,
  LayoutDashboard,
  GitCommit,
  BarChart3,
  Terminal as TerminalIcon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAppStore, ActiveView } from '../../app/store/appStore.js';

interface NavItem {
  id: ActiveView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'profile', label: 'GitHub Analyzer', icon: UserSearch, badge: 'CORE' },
  { id: 'readme', label: 'README Studio', icon: FileCode, badge: 'STUDIO' },
  { id: 'themes', label: 'Theme Studio', icon: Palette, badge: 'SKINS' },
  { id: 'dashboard', label: 'Local Repository', icon: LayoutDashboard },
  { id: 'commits', label: 'Commits & Files', icon: GitCommit },
  { id: 'analytics', label: 'Local Analytics', icon: BarChart3 },
  { id: 'terminal', label: 'Terminal', icon: TerminalIcon }
];

export const Sidebar: React.FC = () => {
  const activeView = useAppStore((state) => state.activeView);
  const setActiveView = useAppStore((state) => state.setActiveView);
  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);

  return (
    <aside
      className={`hud-panel border-r border-[var(--sfg-border)] bg-[var(--sfg-surface)] flex flex-col justify-between transition-all duration-300 z-20 select-none ${
        sidebarCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      {/* Top Nav Items */}
      <div className="py-3 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-mono text-xs transition group cursor-pointer ${
                isActive
                  ? 'bg-[var(--sfg-primary)]/15 text-[var(--sfg-primary)] font-semibold border border-[var(--sfg-primary)]/30 shadow-md'
                  : 'text-[var(--sfg-muted)] hover:text-[var(--sfg-text)] hover:bg-white/5'
              }`}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[var(--sfg-primary)]' : 'group-hover:text-[var(--sfg-text)]'}`} />

              {!sidebarCollapsed && (
                <div className="flex items-center justify-between w-full truncate">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[var(--sfg-primary)]/20 text-[var(--sfg-primary)] border border-[var(--sfg-primary)]/30">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Toggle Button */}
      <div className="p-2 border-t border-[var(--sfg-border)]">
        <button
          type="button"
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center p-2 rounded-md hover:bg-white/10 text-[var(--sfg-muted)] hover:text-[var(--sfg-text)] transition font-mono text-xs cursor-pointer"
          title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center gap-2 w-full justify-start px-1">
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse Menu</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
