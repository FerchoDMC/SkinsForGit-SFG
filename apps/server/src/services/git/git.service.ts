import { GitAdapter } from '../../adapters/git.adapter.js';
import { FilesystemAdapter } from '../../adapters/filesystem.adapter.js';
import { DatabaseAdapter } from '../../adapters/database.adapter.js';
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

export class GitService {
  private gitAdapter: GitAdapter;
  private fsAdapter: FilesystemAdapter;
  private dbAdapter: DatabaseAdapter;
  private activeRepoPath: string | null = null;

  constructor(dbAdapter: DatabaseAdapter) {
    this.gitAdapter = new GitAdapter();
    this.fsAdapter = new FilesystemAdapter();
    this.dbAdapter = dbAdapter;
  }

  public openRepository(targetPath: string): { success: boolean; summary?: RepositorySummary; error?: string } {
    const validation = this.fsAdapter.validateRepositoryPath(targetPath);
    if (!validation.valid || !validation.normalizedPath) {
      return { success: false, error: validation.error || 'Invalid repository path.' };
    }

    this.activeRepoPath = validation.normalizedPath;

    // Save to recents in SQLite
    const name = validation.normalizedPath.split(/[/\\]/).pop() || validation.normalizedPath;
    this.dbAdapter.saveRecentRepository(validation.normalizedPath, name);

    return {
      success: true
    };
  }

  public getActiveRepositoryPath(): string | null {
    return this.activeRepoPath;
  }

  public async getSummary(targetPath?: string): Promise<RepositorySummary> {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.gitAdapter.getSummary(repoPath);
  }

  public async getWorkingTreeStatus(targetPath?: string): Promise<GitWorkingTreeStatus> {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.gitAdapter.getWorkingTreeStatus(repoPath);
  }

  public async getCommits(limit: number = 50, branch?: string, targetPath?: string): Promise<GitCommitSummary[]> {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.gitAdapter.getCommits(repoPath, limit, branch);
  }

  public async getCommitDetail(hash: string, targetPath?: string): Promise<GitCommitDetail | null> {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.gitAdapter.getCommitDetail(repoPath, hash);
  }

  public async getBranches(targetPath?: string): Promise<GitBranch[]> {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.gitAdapter.getBranches(repoPath);
  }

  public async getTags(targetPath?: string): Promise<GitTag[]> {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.gitAdapter.getTags(repoPath);
  }

  public getFileTree(targetPath?: string): FileTreeNode {
    const repoPath = targetPath || this.activeRepoPath;
    if (!repoPath) {
      throw new Error('No repository is currently open.');
    }
    return this.fsAdapter.getFileTree(repoPath);
  }

  public getRecentRepositories(): RecentRepository[] {
    return this.dbAdapter.getRecentRepositories();
  }
}
