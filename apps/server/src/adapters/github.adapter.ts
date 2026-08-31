import { GitHubUserProfile, GitHubRepository } from '@sfg/shared';

export class GitHubAdapter {
  private apiBase = 'https://api.github.com';

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'SFG-SkinsForGit-App'
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;
    }
    return headers;
  }

  public async fetchUserProfile(username: string): Promise<GitHubUserProfile> {
    const res = await fetch(`${this.apiBase}/users/${encodeURIComponent(username)}`, {
      headers: this.getHeaders()
    });

    if (res.status === 404) {
      throw new Error(`GitHub user '${username}' not found.`);
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error((errBody as { message?: string }).message || `GitHub API error (HTTP ${res.status})`);
    }

    return (await res.json()) as GitHubUserProfile;
  }

  public async fetchUserRepos(username: string): Promise<GitHubRepository[]> {
    const res = await fetch(
      `${this.apiBase}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      {
        headers: this.getHeaders()
      }
    );

    if (!res.ok) {
      return [];
    }

    const repos = (await res.json()) as GitHubRepository[];
    return Array.isArray(repos) ? repos : [];
  }
}
