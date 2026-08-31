import { create } from 'zustand';
import {
  RepositorySummary,
  GitWorkingTreeStatus,
  GitCommitSummary,
  GitCommitDetail,
  GitBranch,
  GitTag,
  FileTreeNode,
  RecentRepository
} from '@sfg/shared';
import { api } from '../../services/api.js';

interface RepositoryState {
  currentRepo: RepositorySummary | null;
  recents: RecentRepository[];
  workingTreeStatus: GitWorkingTreeStatus | null;
  fileTree: FileTreeNode | null;
  commits: GitCommitSummary[];
  selectedCommit: GitCommitDetail | null;
  branches: GitBranch[];
  tags: GitTag[];
  loading: boolean;
  error: string | null;

  // Actions
  openRepository: (path: string) => Promise<boolean>;
  fetchRepoData: () => Promise<void>;
  fetchRecents: () => Promise<void>;
  selectBranch: (branchName: string) => Promise<void>;
  selectCommit: (hash: string) => Promise<void>;
  clearError: () => void;
}

export const useRepositoryStore = create<RepositoryState>((set, get) => ({
  currentRepo: null,
  recents: [],
  workingTreeStatus: null,
  fileTree: null,
  commits: [],
  selectedCommit: null,
  branches: [],
  tags: [],
  loading: false,
  error: null,

  openRepository: async (targetPath: string) => {
    set({ loading: true, error: null });
    try {
      const res = await api.openRepository(targetPath);
      if (res.success && res.repository) {
        set({ currentRepo: res.repository });
        await get().fetchRepoData();
        await get().fetchRecents();
        set({ loading: false });
        return true;
      }
      set({ loading: false, error: 'Failed to open repository' });
      return false;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      set({ loading: false, error: message });
      return false;
    }
  },

  fetchRepoData: async () => {
    set({ loading: true });
    try {
      const [summary, status, fileTree, commits, branches, tags] = await Promise.all([
        api.getRepositorySummary().catch(() => null),
        api.getWorkingTreeStatus().catch(() => null),
        api.getFileTree().catch(() => null),
        api.getCommits(100).catch(() => []),
        api.getBranches().catch(() => []),
        api.getTags().catch(() => [])
      ]);

      set({
        currentRepo: summary,
        workingTreeStatus: status,
        fileTree,
        commits,
        branches,
        tags,
        loading: false
      });
    } catch {
      set({ loading: false });
    }
  },

  fetchRecents: async () => {
    try {
      const recents = await api.getRecentRepositories();
      set({ recents });
    } catch {
      // Ignore recents error silently
    }
  },

  selectBranch: async (branchName: string) => {
    set({ loading: true });
    try {
      const commits = await api.getCommits(100, branchName);
      set({ commits, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      set({ loading: false, error: message });
    }
  },

  selectCommit: async (hash: string) => {
    try {
      const detail = await api.getCommitDetail(hash);
      set({ selectedCommit: detail });
    } catch {
      set({ selectedCommit: null });
    }
  },

  clearError: () => set({ error: null })
}));
