import {
  GitHubUserProfile,
  GitHubRepository,
  DeveloperProfileModel,
  FeaturedProject,
  LanguageStat
} from '@sfg/shared';
import { GitHubAdapter } from '../../adapters/github.adapter.js';

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#deb887',
  Dart: '#00B4AB',
  PHP: '#4F5D95',
  Ruby: '#701516',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Shell: '#89e051'
};

const KNOWN_TECH_MAP: Record<string, string> = {
  // Web & Frontend
  react: 'React',
  nextjs: 'Next.js',
  vue: 'Vue.js',
  angular: 'Angular',
  flutter: 'Flutter',
  tailwind: 'TailwindCSS',
  bootstrap: 'Bootstrap',
  redux: 'Redux',
  riverpod: 'Riverpod',

  // Backend & APIs
  node: 'Node.js',
  nodejs: 'Node.js',
  express: 'Express',
  fastify: 'Fastify',
  django: 'Django',
  flask: 'Flask',
  spring: 'Spring Boot',
  api: 'REST API',
  graphql: 'GraphQL',
  microservices: 'Microservices',

  // Infrastructure & DevOps
  docker: 'Docker',
  kubernetes: 'Kubernetes',
  k8s: 'Kubernetes',
  aws: 'AWS',
  firebase: 'Firebase',
  linux: 'Linux',
  git: 'Git',
  github: 'GitHub',
  cicd: 'CI/CD',

  // Databases & Storage
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  mongodb: 'MongoDB',
  redis: 'Redis',
  mysql: 'MySQL',
  sqlite: 'SQLite',
  hive: 'Hive DB',
  prisma: 'Prisma',

  // Domains & Tech Fields
  ai: 'Artificial Intelligence',
  cybersecurity: 'Cybersecurity',
  iot: 'IoT',
  automation: 'Automation',
  mobile: 'Mobile Dev',
  web: 'Web Dev'
};

export class ProfileAnalyzerService {
  private githubAdapter: GitHubAdapter;

  constructor() {
    this.githubAdapter = new GitHubAdapter();
  }

  public async analyzeProfile(username: string): Promise<DeveloperProfileModel> {
    const profile = await this.githubAdapter.fetchUserProfile(username);
    const repos = await this.githubAdapter.fetchUserRepos(username);

    return this.buildProfileModel(profile, repos);
  }

  public buildProfileModel(
    profile: GitHubUserProfile,
    repos: GitHubRepository[]
  ): DeveloperProfileModel {
    // 1. Language Breakdown
    const langCounts: Record<string, number> = {};
    let totalLanguageRepos = 0;
    let totalStars = 0;
    let totalForks = 0;

    for (const repo of repos) {
      totalStars += repo.stargazers_count || 0;
      totalForks += repo.forks_count || 0;
      if (repo.language) {
        langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
        totalLanguageRepos++;
      }
    }

    const languages: LanguageStat[] = Object.entries(langCounts)
      .map(([lang, count]) => ({
        language: lang,
        filesCount: count,
        percentage: totalLanguageRepos > 0 ? Math.round((count / totalLanguageRepos) * 100) : 0,
        color: LANGUAGE_COLORS[lang] || '#8b949e'
      }))
      .sort((a, b) => b.percentage - a.percentage);

    // 2. Featured Projects Ranking
    const now = new Date().getTime();
    const scoredRepos: FeaturedProject[] = repos
      .filter((r) => !r.fork) // Exclude forks for featured projects
      .map((repo) => {
        const updatedAt = new Date(repo.updated_at).getTime();
        const daysSinceUpdate = (now - updatedAt) / (1000 * 3600 * 24);
        const recencyBonus = Math.max(0, 30 - daysSinceUpdate);

        const score =
          (repo.stargazers_count || 0) * 4 +
          (repo.forks_count || 0) * 2 +
          recencyBonus +
          (repo.description ? 5 : 0) +
          (repo.topics?.length || 0) * 2;

        return {
          name: repo.name,
          description: repo.description || 'Public GitHub project repository.',
          url: repo.html_url,
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          language: repo.language || 'Code',
          topics: repo.topics || [],
          score
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    // 3. Extract Technologies & Skills (Distinct from Programming Languages)
    const rawSkills = new Set<string>();
    const langNames = new Set(languages.map((l) => l.language.toLowerCase()));

    for (const repo of repos) {
      const textToScan = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();

      for (const [kw, formattedName] of Object.entries(KNOWN_TECH_MAP)) {
        if (textToScan.includes(kw)) {
          if (!langNames.has(formattedName.toLowerCase())) {
            rawSkills.add(formattedName);
          }
        }
      }

      if (repo.topics) {
        for (const topic of repo.topics) {
          const capitalized = topic.charAt(0).toUpperCase() + topic.slice(1);
          if (!langNames.has(topic.toLowerCase())) {
            rawSkills.add(capitalized);
          }
        }
      }
    }

    // Fallback tech stack if repository topics/descriptions are sparse
    if (rawSkills.size < 4) {
      ['Docker', 'Git', 'REST API', 'Linux', 'Web Dev', 'Automation'].forEach((s) => {
        if (!langNames.has(s.toLowerCase())) rawSkills.add(s);
      });
    }

    const skills = Array.from(rawSkills).slice(0, 15);

    return {
      identity: {
        username: profile.login,
        name: profile.name || profile.login,
        avatarUrl: profile.avatar_url,
        bio: profile.bio || 'Software Developer & Open Source Contributor.',
        location: profile.location || 'Remote',
        company: profile.company || 'Software Engineering',
        blog: profile.blog || profile.html_url,
        followers: profile.followers,
        following: profile.following,
        publicRepos: profile.public_repos
      },
      skills,
      languages,
      featuredProjects: scoredRepos,
      stats: {
        totalStars,
        totalForks,
        mainLanguage: languages[0]?.language || 'TypeScript'
      },
      social: {
        github: profile.html_url,
        website: profile.blog || undefined
      }
    };
  }
}
