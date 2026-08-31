import { simpleGit, SimpleGit, StatusResult, LogResult, BranchSummary, TagResult } from 'simple-git';
import path from 'path';
import {
  GitWorkingTreeStatus,
  GitFileStatus,
  GitCommitSummary,
  GitCommitDetail,
  GitBranch,
  GitTag,
  RepositorySummary
} from '@sfg/shared';

export class GitAdapter {
  private getInstance(repoPath: string): SimpleGit {
    return simpleGit(repoPath);
  }

  public async getSummary(repoPath: string): Promise<RepositorySummary> {
    const git = this.getInstance(repoPath);
    const name = path.basename(repoPath);
    const status: StatusResult = await git.status();
    const branches: BranchSummary = await git.branchLocal();
    const log: LogResult = await git.log({ maxCount: 1 });
    const tags: TagResult = await git.tags();

    const lastCommit = log.latest
      ? {
          hash: log.latest.hash,
          shortHash: log.latest.hash.substring(0, 7),
          author: log.latest.author_name,
          date: log.latest.date,
          message: log.latest.message
        }
      : undefined;

    return {
      name,
      path: repoPath,
      currentBranch: status.current || branches.current || 'HEAD',
      isClean: status.isClean(),
      totalCommits: log.total || 0,
      totalBranches: branches.all.length,
      totalTags: tags.all.length,
      lastCommit
    };
  }

  public async getWorkingTreeStatus(repoPath: string): Promise<GitWorkingTreeStatus> {
    const git = this.getInstance(repoPath);
    const status: StatusResult = await git.status();

    const files: GitFileStatus[] = [];

    for (const file of status.files) {
      let fileStatus: GitFileStatus['status'] = 'modified';
      if (status.created.includes(file.path) || status.not_added.includes(file.path)) {
        fileStatus = 'untracked';
      } else if (status.deleted.includes(file.path)) {
        fileStatus = 'deleted';
      } else if (status.renamed.some((r) => r.to === file.path)) {
        fileStatus = 'renamed';
      } else if (status.staged.includes(file.path)) {
        fileStatus = 'staged';
      }

      const isStaged = status.staged.includes(file.path);

      files.push({
        path: file.path,
        status: fileStatus,
        staged: isStaged
      });
    }

    return {
      branch: status.current || 'HEAD',
      currentBranch: status.current || 'HEAD',
      isClean: status.isClean(),
      staged: status.staged,
      modified: status.modified,
      untracked: status.not_added,
      deleted: status.deleted,
      files,
      ahead: status.ahead,
      behind: status.behind
    };
  }

  public async getCommits(repoPath: string, limit: number = 50, branch?: string): Promise<GitCommitSummary[]> {
    const git = this.getInstance(repoPath);
    const options: Record<string, unknown> = { maxCount: limit };
    if (branch) {
      options[branch] = null;
    }

    const log: LogResult = await git.log(options);

    return log.all.map((item) => ({
      hash: item.hash,
      shortHash: item.hash.substring(0, 7),
      message: item.message,
      author: item.author_name,
      email: item.author_email,
      date: item.date,
      parents: (item as unknown as { parents?: string[] }).parents || []
    }));
  }

  public async getCommitDetail(repoPath: string, hash: string): Promise<GitCommitDetail | null> {
    const git = this.getInstance(repoPath);
    try {
      const showResult = await git.show([hash, '--stat']);
      const log = await git.log({ from: `${hash}~1`, to: hash, maxCount: 1 }).catch(() => null);
      const commit = log?.latest;

      // Extract stats from showResult
      const lines = showResult.split('\n');
      let filesChanged = 0;
      let additions = 0;
      let deletions = 0;

      const statLine = lines.reverse().find((l) => l.includes('file changed') || l.includes('files changed'));
      if (statLine) {
        const fcMatch = statLine.match(/(\d+)\s+files?\s+changed/);
        const addMatch = statLine.match(/(\d+)\s+insertions?\(\+\)/);
        const delMatch = statLine.match(/(\d+)\s+deletions?\(-\)/);

        if (fcMatch && fcMatch[1]) filesChanged = parseInt(fcMatch[1], 10);
        if (addMatch && addMatch[1]) additions = parseInt(addMatch[1], 10);
        if (delMatch && delMatch[1]) deletions = parseInt(delMatch[1], 10);
      }

      return {
        hash,
        shortHash: hash.substring(0, 7),
        message: commit?.message || lines[0] || '',
        author: commit?.author_name || 'Unknown',
        email: commit?.author_email || '',
        date: commit?.date || new Date().toISOString(),
        parents: (commit as unknown as { parents?: string[] })?.parents || [],
        filesChanged,
        insertions: additions,
        additions,
        deletions
      };
    } catch {
      return null;
    }
  }

  public async getBranches(repoPath: string): Promise<GitBranch[]> {
    const git = this.getInstance(repoPath);
    const summary: BranchSummary = await git.branchLocal();

    const branches: GitBranch[] = [];

    for (const [name, info] of Object.entries(summary.branches)) {
      branches.push({
        name,
        current: info.current,
        commitHash: info.commit,
        isRemote: name.startsWith('remotes/')
      });
    }

    return branches;
  }

  public async getTags(repoPath: string): Promise<GitTag[]> {
    const git = this.getInstance(repoPath);
    const tagResult: TagResult = await git.tags();

    return tagResult.all.map((tag) => ({
      name: tag,
      commitHash: ''
    }));
  }
}
