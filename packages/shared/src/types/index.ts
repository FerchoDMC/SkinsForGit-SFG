export interface HealthResponse {
  status: 'ok' | 'error';
  service: string;
  version?: string;
  uptime?: number;
}

export interface RepositorySummary {
  name: string;
  path: string;
  currentBranch: string;
  isClean: boolean;
  totalCommits?: number;
  totalBranches?: number;
  totalContributors?: number;
  lastCommit?: {
    hash: string;
    message: string;
    author: string;
    date: string;
  };
}

export interface GitFileStatus {
  path: string;
  status: 'staged' | 'modified' | 'untracked' | 'deleted' | 'renamed';
  staged: boolean;
}

export interface GitWorkingTreeStatus {
  isClean: boolean;
  currentBranch: string;
  files: GitFileStatus[];
  ahead: number;
  behind: number;
}

export interface GitCommitSummary {
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  email: string;
  date: string;
  parents: string[];
}

export interface GitCommitDetail extends GitCommitSummary {
  filesChanged: number;
  additions: number;
  deletions: number;
  diffs?: Array<{
    file: string;
    additions: number;
    deletions: number;
    changes: string;
  }>;
}

export interface GitBranch {
  name: string;
  current: boolean;
  commitHash: string;
  isRemote: boolean;
  tracking?: string;
}

export interface GitTag {
  name: string;
  commitHash: string;
}

export interface FileTreeNode {
  path: string;
  name: string;
  type: 'file' | 'directory';
  size?: number;
  children?: FileTreeNode[];
}

export interface RecentRepository {
  id: string;
  path: string;
  name: string;
  openedAt: string;
}

export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  text: string;
  muted: string;
  border?: string;
  glow?: string;
}

export interface ThemeEffects {
  glow: boolean;
  scanlines: boolean;
  animations: boolean;
  crt?: boolean;
}

export interface ThemeTypography {
  font: string;
  monoFont?: string;
}

export interface ThemeDefinition {
  name: string;
  version: string;
  description?: string;
  colors: ThemeColors;
  effects: ThemeEffects;
  typography: ThemeTypography;
}
