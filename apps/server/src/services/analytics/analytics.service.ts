import path from 'path';
import fs from 'fs';
import { GitAdapter } from '../../adapters/git.adapter.js';
import { FilesystemAdapter } from '../../adapters/filesystem.adapter.js';
import { FileTreeNode } from '@sfg/shared';

export interface ActivityHeatmapDay {
  date: string;
  count: number;
}

export interface LanguageStat {
  language: string;
  extension: string;
  filesCount: number;
  percentage: number;
  color: string;
}

export interface RepoHealthMetric {
  title: string;
  score: number; // 0 - 100
  status: 'optimal' | 'warning' | 'critical';
  details: string;
}

export interface RepoHealthReport {
  overallScore: number;
  status: 'optimal' | 'good' | 'needs_attention';
  metrics: RepoHealthMetric[];
}

export interface CommitGraphNode {
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  date: string;
  branch: string;
  column: number;
  row: number;
  parents: string[];
}

export interface CommitGraphLink {
  sourceHash: string;
  targetHash: string;
  fromColumn: number;
  fromRow: number;
  toColumn: number;
  toRow: number;
}

export interface CommitGraphData {
  nodes: CommitGraphNode[];
  links: CommitGraphLink[];
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f7df1e',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  JSON: '#292929',
  Markdown: '#083fa1',
  Shell: '#89e051',
  Other: '#8b949e'
};

const EXTENSION_MAP: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  html: 'HTML',
  css: 'CSS',
  scss: 'CSS',
  py: 'Python',
  rs: 'Rust',
  go: 'Go',
  json: 'JSON',
  md: 'Markdown',
  sh: 'Shell',
  ps1: 'Shell'
};

export class AnalyticsService {
  private gitAdapter: GitAdapter;
  private fsAdapter: FilesystemAdapter;

  constructor() {
    this.gitAdapter = new GitAdapter();
    this.fsAdapter = new FilesystemAdapter();
  }

  public async getActivityData(repoPath: string): Promise<ActivityHeatmapDay[]> {
    const commits = await this.gitAdapter.getCommits(repoPath, 500);

    const countsByDate: Record<string, number> = {};

    for (const commit of commits) {
      try {
        const dateStr = new Date(commit.date).toISOString().split('T')[0];
        if (dateStr) {
          countsByDate[dateStr] = (countsByDate[dateStr] || 0) + 1;
        }
      } catch {
        // Ignore invalid dates
      }
    }

    const today = new Date();
    const result: ActivityHeatmapDay[] = [];

    // Past 90 days
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0]!;
      result.push({
        date: dateStr,
        count: countsByDate[dateStr] || 0
      });
    }

    return result;
  }

  public getLanguageDistribution(repoPath: string): LanguageStat[] {
    const tree = this.fsAdapter.getFileTree(repoPath, 5);

    const extCounts: Record<string, number> = {};
    let totalFiles = 0;

    const traverse = (node: FileTreeNode) => {
      if (node.type === 'file') {
        totalFiles++;
        const ext = node.name.split('.').pop()?.toLowerCase() || 'other';
        const lang = EXTENSION_MAP[ext] || 'Other';
        extCounts[lang] = (extCounts[lang] || 0) + 1;
      } else if (node.children) {
        for (const child of node.children) {
          traverse(child);
        }
      }
    };

    traverse(tree);

    if (totalFiles === 0) return [];

    const stats: LanguageStat[] = Object.entries(extCounts).map(([lang, count]) => {
      const percentage = Math.round((count / totalFiles) * 100);
      return {
        language: lang,
        extension: lang.toLowerCase(),
        filesCount: count,
        percentage,
        color: LANGUAGE_COLORS[lang] || '#8b949e'
      };
    });

    return stats.sort((a, b) => b.filesCount - a.filesCount);
  }

  public async getRepoHealthReport(repoPath: string): Promise<RepoHealthReport> {
    const status = await this.gitAdapter.getWorkingTreeStatus(repoPath);
    const commits = await this.gitAdapter.getCommits(repoPath, 50);

    const metrics: RepoHealthMetric[] = [];

    // 1. Working Tree Cleanliness
    const cleanScore = status.isClean ? 100 : Math.max(20, 100 - status.files.length * 10);
    metrics.push({
      title: 'Working Tree Integrity',
      score: cleanScore,
      status: cleanScore > 80 ? 'optimal' : cleanScore > 50 ? 'warning' : 'critical',
      details: status.isClean ? 'Working directory clean and synchronized' : `${status.files.length} uncommitted file(s) detected`
    });

    // 2. Commit Activity Frequency
    const commitScore = commits.length > 20 ? 100 : Math.min(100, commits.length * 5);
    metrics.push({
      title: 'Commit History Depth',
      score: commitScore,
      status: commitScore > 70 ? 'optimal' : 'warning',
      details: `${commits.length} commits recorded in active log`
    });

    // 3. Documentation Presence
    const hasReadme = fs.existsSync(path.join(repoPath, 'README.md')) || fs.existsSync(path.join(repoPath, 'readme.md'));
    const hasGitignore = fs.existsSync(path.join(repoPath, '.gitignore'));
    const docScore = (hasReadme ? 60 : 0) + (hasGitignore ? 40 : 0);

    metrics.push({
      title: 'Documentation & Config',
      score: docScore,
      status: docScore >= 80 ? 'optimal' : 'warning',
      details: `README: ${hasReadme ? 'Found' : 'Missing'}, .gitignore: ${hasGitignore ? 'Found' : 'Missing'}`
    });

    const overallScore = Math.round(metrics.reduce((acc, m) => acc + m.score, 0) / metrics.length);
    const overallStatus = overallScore >= 85 ? 'optimal' : overallScore >= 60 ? 'good' : 'needs_attention';

    return {
      overallScore,
      status: overallStatus,
      metrics
    };
  }

  public async getCommitGraphData(repoPath: string, limit: number = 40): Promise<CommitGraphData> {
    const rawCommits = await this.gitAdapter.getCommits(repoPath, limit);
    const branches = await this.gitAdapter.getBranches(repoPath);

    const nodes: CommitGraphNode[] = [];
    const links: CommitGraphLink[] = [];

    const hashMap = new Map<string, number>();

    rawCommits.forEach((c, index) => {
      hashMap.set(c.hash, index);

      // Determine column offset for branch layout
      const parents = c.parents || [];
      let column = 0;
      if (parents.length > 1) {
        column = 1; // Merge commit
      }

      nodes.push({
        hash: c.hash,
        shortHash: c.shortHash,
        message: c.message,
        author: c.author,
        date: c.date,
        branch: branches[0]?.name || 'main',
        column,
        row: index,
        parents
      });
    });

    // Connect nodes with links
    rawCommits.forEach((c) => {
      const parents = c.parents || [];
      const nodeIndex = hashMap.get(c.hash);
      if (nodeIndex === undefined) return;
      const node = nodes[nodeIndex]!;

      parents.forEach((parentHash) => {
        const parentIndex = hashMap.get(parentHash);
        if (parentIndex !== undefined) {
          const parentNode = nodes[parentIndex]!;
          links.push({
            sourceHash: node.hash,
            targetHash: parentHash,
            fromColumn: node.column,
            fromRow: node.row,
            toColumn: parentNode.column,
            toRow: parentNode.row
          });
        }
      });
    });

    return { nodes, links };
  }
}
