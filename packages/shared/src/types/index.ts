export interface HealthResponse {
  status: string;
  timestamp: string;
  service?: string;
}

export interface RepositorySummary {
  name: string;
  path: string;
  currentBranch: string;
  isClean: boolean;
  totalCommits: number;
  totalBranches: number;
  totalTags: number;
  lastCommit?: {
    hash: string;
    shortHash?: string;
    author: string;
    date: string;
    message: string;
  };
}

export interface GitFileStatus {
  path: string;
  status: 'staged' | 'modified' | 'untracked' | 'deleted' | 'renamed';
  staged?: boolean;
}

export interface GitWorkingTreeStatus {
  branch: string;
  currentBranch?: string;
  isClean: boolean;
  staged: string[];
  modified: string[];
  untracked: string[];
  deleted: string[];
  files: GitFileStatus[];
  ahead: number;
  behind: number;
}

export interface GitCommitSummary {
  hash: string;
  shortHash: string;
  author: string;
  email: string;
  date: string;
  message: string;
  parents?: string[];
}

export interface GitCommitDetail extends GitCommitSummary {
  filesChanged: number;
  insertions?: number;
  additions?: number;
  deletions: number;
}

export interface GitBranch {
  name: string;
  current: boolean;
  commitHash: string;
  isRemote?: boolean;
}

export interface GitTag {
  name: string;
  commitHash: string;
}

export interface FileTreeNode {
  name: string;
  path: string;
  isDirectory?: boolean;
  type?: 'file' | 'directory';
  size?: number;
  children?: FileTreeNode[];
}

export interface RecentRepository {
  id?: string;
  path: string;
  name: string;
  openedAt: string;
}

export interface ActivityHeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LanguageStat {
  language: string;
  filesCount: number;
  percentage: number;
  color: string;
}

export interface RepoHealthMetric {
  title: string;
  score: number;
  details: string;
}

export interface RepoHealthReport {
  overallScore: number;
  status: 'optimal' | 'good' | 'warning' | 'critical';
  metrics: RepoHealthMetric[];
}

export interface CommitGraphNode {
  hash: string;
  shortHash: string;
  author: string;
  message: string;
  date: string;
  column: number;
  row: number;
  branch?: string;
  parents?: string[];
}

export interface CommitGraphLink {
  sourceHash?: string;
  targetHash?: string;
  fromHash?: string;
  toHash?: string;
  fromColumn: number;
  fromRow: number;
  toColumn: number;
  toRow: number;
  [key: string]: unknown;
}

export interface CommitGraphData {
  nodes: CommitGraphNode[];
  links: CommitGraphLink[];
}

// Theme Engine Types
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

// GitHub & Profile Analyzer Types
export interface GitHubUserProfile {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  fork: boolean;
  updated_at: string;
}

export interface FeaturedProject {
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
  score: number;
}

export interface DeveloperProfileModel {
  identity: {
    username: string;
    name: string;
    avatarUrl: string;
    bio: string;
    location: string;
    company: string;
    blog: string;
    followers: number;
    following: number;
    publicRepos: number;
  };
  skills: string[];
  languages: LanguageStat[];
  featuredProjects: FeaturedProject[];
  stats: {
    totalStars: number;
    totalForks: number;
    mainLanguage: string;
  };
  social: {
    github: string;
    website?: string;
    twitter?: string;
  };
}
