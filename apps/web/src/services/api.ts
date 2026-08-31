import {
  RepositorySummary,
  GitWorkingTreeStatus,
  GitCommitSummary,
  GitCommitDetail,
  GitBranch,
  GitTag,
  FileTreeNode,
  RecentRepository,
  ActivityHeatmapDay,
  LanguageStat,
  RepoHealthReport,
  CommitGraphData,
  ThemeDefinition,
  DeveloperProfileModel
} from '@sfg/shared';
import { ReadmeDocument } from '@sfg/readme-engine';

export interface TerminalExecResult {
  success: boolean;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  error?: string;
}

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}: Request failed`);
  }
  return data as T;
}

export const api = {
  // GitHub Profile APIs
  getGitHubProfile: async (username: string): Promise<DeveloperProfileModel> => {
    return fetchJson<DeveloperProfileModel>(`/github/profile/${encodeURIComponent(username)}`);
  },

  analyzeGitHubProfile: async (username: string): Promise<DeveloperProfileModel> => {
    return fetchJson<DeveloperProfileModel>('/github/analyze', {
      method: 'POST',
      body: JSON.stringify({ username })
    });
  },

  // Repository APIs
  openRepository: async (path: string): Promise<{ success: boolean; repository: RepositorySummary }> => {
    return fetchJson<{ success: boolean; repository: RepositorySummary }>('/repository/open', {
      method: 'POST',
      body: JSON.stringify({ path })
    });
  },

  getRepositorySummary: async (): Promise<RepositorySummary> => {
    return fetchJson<RepositorySummary>('/repository');
  },

  getRecentRepositories: async (): Promise<RecentRepository[]> => {
    return fetchJson<RecentRepository[]>('/repository/recents');
  },

  getWorkingTreeStatus: async (): Promise<GitWorkingTreeStatus> => {
    return fetchJson<GitWorkingTreeStatus>('/repository/status');
  },

  getFileTree: async (): Promise<FileTreeNode> => {
    return fetchJson<FileTreeNode>('/repository/files');
  },

  getCommits: async (limit: number = 50, branch?: string): Promise<GitCommitSummary[]> => {
    const params = new URLSearchParams();
    if (limit) params.set('limit', String(limit));
    if (branch) params.set('branch', branch);
    return fetchJson<GitCommitSummary[]>(`/commits?${params.toString()}`);
  },

  getCommitDetail: async (hash: string): Promise<GitCommitDetail> => {
    return fetchJson<GitCommitDetail>(`/commits/${hash}`);
  },

  getBranches: async (): Promise<GitBranch[]> => {
    return fetchJson<GitBranch[]>('/branches');
  },

  getTags: async (): Promise<GitTag[]> => {
    return fetchJson<GitTag[]>('/tags');
  },

  // Analytics APIs
  getActivityData: async (): Promise<ActivityHeatmapDay[]> => {
    return fetchJson<ActivityHeatmapDay[]>('/analytics/activity');
  },

  getLanguageDistribution: async (): Promise<LanguageStat[]> => {
    return fetchJson<LanguageStat[]>('/analytics/languages');
  },

  getRepoHealthReport: async (): Promise<RepoHealthReport> => {
    return fetchJson<RepoHealthReport>('/analytics/health');
  },

  getCommitGraphData: async (): Promise<CommitGraphData> => {
    return fetchJson<CommitGraphData>('/analytics/graph');
  },

  // Theme APIs
  getAllThemes: async (): Promise<Record<string, ThemeDefinition>> => {
    return fetchJson<Record<string, ThemeDefinition>>('/themes');
  },

  getActiveTheme: async (): Promise<{ key: string; theme?: ThemeDefinition }> => {
    return fetchJson<{ key: string; theme?: ThemeDefinition }>('/themes/active');
  },

  setActiveTheme: async (key: string): Promise<{ success: boolean; theme?: ThemeDefinition }> => {
    return fetchJson<{ success: boolean; theme?: ThemeDefinition }>('/themes/active', {
      method: 'POST',
      body: JSON.stringify({ key })
    });
  },

  // README APIs
  analyzeReadme: async (): Promise<ReadmeDocument> => {
    return fetchJson<ReadmeDocument>('/readme/analyze');
  },

  renderReadme: async (document: ReadmeDocument, theme?: ThemeDefinition): Promise<{ markdown: string }> => {
    return fetchJson<{ markdown: string }>('/readme/render', {
      method: 'POST',
      body: JSON.stringify({ document, theme })
    });
  },

  exportReadme: async (markdown: string): Promise<{ success: boolean; filePath: string }> => {
    return fetchJson<{ success: boolean; filePath: string }>('/readme/export', {
      method: 'POST',
      body: JSON.stringify({ markdown })
    });
  },

  // Terminal APIs
  executeTerminalCommand: async (command: string): Promise<TerminalExecResult> => {
    return fetchJson<TerminalExecResult>('/terminal/exec', {
      method: 'POST',
      body: JSON.stringify({ command })
    });
  }
};
