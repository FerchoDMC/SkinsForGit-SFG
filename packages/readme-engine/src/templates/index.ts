import { ReadmeBlock, ReadmeDocument } from '../types/index.js';
import { DeveloperProfileModel } from '@sfg/shared';

export function createProfileReadmeFromModel(profileModel: DeveloperProfileModel): ReadmeDocument {
  const { identity, skills, languages, featuredProjects, stats } = profileModel;

  const displayName = (identity.name || identity.username || 'DEVELOPER').toUpperCase();
  const bioText = identity.bio || '';
  const locationText = identity.location || '';
  const taglineText = bioText && locationText ? `${bioText} | ${locationText}` : bioText || locationText || 'Developer Profile';

  const blocks: ReadmeBlock[] = [
    {
      id: 'header',
      type: 'header',
      title: 'Header & Identity',
      enabled: true,
      content: {
        title: displayName,
        tagline: taglineText
      }
    },
    {
      id: 'badges',
      type: 'badges',
      title: 'Status & Counter Badges',
      enabled: true,
      content: {
        items: [
          { label: 'Public Repos', value: String(identity.publicRepos || 0), color: 'blue' },
          { label: 'Followers', value: String(identity.followers || 0), color: 'brightgreen' },
          { label: 'Total Stars', value: String(stats.totalStars || 0), color: 'gold' }
        ]
      }
    },
    {
      id: 'about',
      type: 'about',
      title: 'About Me',
      enabled: true,
      content: {
        text: `I build software, web applications and developer tooling.\n\n📍 **Location:** ${identity.location || 'Remote'}\n🏢 **Company:** ${identity.company || 'Independent'}\n🌐 **Website:** [${identity.blog || identity.username}](${identity.blog || 'https://github.com/' + identity.username})`
      }
    },
    {
      id: 'tech_stack',
      type: 'tech_stack',
      title: 'Tech Stack & Skills',
      enabled: true,
      content: {
        technologies: skills || []
      }
    },
    {
      id: 'projects',
      type: 'projects',
      title: 'Featured Projects',
      enabled: true,
      content: {
        items: featuredProjects || []
      }
    },
    {
      id: 'languages',
      type: 'languages',
      title: 'Top Languages',
      enabled: true,
      content: {
        items: languages || []
      }
    },
    {
      id: 'stats',
      type: 'stats',
      title: 'GitHub Statistics',
      enabled: true,
      content: {
        username: identity.username
      }
    }
  ];

  return {
    title: `${identity.username} — Profile README`,
    type: 'profile',
    blocks
  };
}

export function createDefaultRepositoryReadme(
  name: string = 'SFG — SkinsForGit',
  description: string = 'Local-first Git visualization, customization and README generation platform.',
  techStack: string[] = ['React', 'TypeScript', 'Vite', 'Node.js', 'Fastify', 'Tailwind CSS', 'Vitest'],
  scripts: Record<string, string> = { dev: 'pnpm dev', build: 'pnpm build', test: 'pnpm test' }
): ReadmeDocument {
  const blocks: ReadmeBlock[] = [
    {
      id: 'header',
      type: 'header',
      title: 'Header & Title',
      enabled: true,
      content: {
        title: name,
        tagline: description
      }
    },
    {
      id: 'badges',
      type: 'badges',
      title: 'Status Badges',
      enabled: true,
      content: {
        items: [
          { label: 'License', value: 'MIT', color: 'blue' },
          { label: 'Build', value: 'passing', color: 'brightgreen' },
          { label: 'Version', value: 'v0.1.0', color: 'cyan' }
        ]
      }
    },
    {
      id: 'about',
      type: 'about',
      title: 'About The Project',
      enabled: true,
      content: {
        text: `${name} transforms developer profiles into a customizable HUD experience.`
      }
    },
    {
      id: 'tech_stack',
      type: 'tech_stack',
      title: 'Tech Stack',
      enabled: true,
      content: {
        technologies: techStack
      }
    },
    {
      id: 'installation',
      type: 'installation',
      title: 'Installation & Setup',
      enabled: true,
      content: {
        prerequisites: 'Node.js v24+, pnpm v10+',
        commands: ['git clone <repository_url>', 'cd ' + name.toLowerCase().replace(/\s+/g, '-'), 'pnpm install']
      }
    },
    {
      id: 'usage',
      type: 'usage',
      title: 'Usage & Commands',
      enabled: true,
      content: {
        scripts
      }
    },
    {
      id: 'license',
      type: 'license',
      title: 'License',
      enabled: true,
      content: {
        type: 'MIT License'
      }
    }
  ];

  return {
    title: name,
    type: 'repository',
    blocks
  };
}

export function createDefaultProfileReadme(
  username: string = 'Developer',
  bio: string = 'Full-stack Engineer crafting high-performance developer tools.'
): ReadmeDocument {
  return createProfileReadmeFromModel({
    identity: {
      username,
      name: username,
      avatarUrl: `https://github.com/${username}.png`,
      bio,
      location: 'Earth',
      company: 'Open Source',
      blog: `https://github.com/${username}`,
      followers: 100,
      following: 50,
      publicRepos: 12
    },
    skills: ['TypeScript', 'React', 'Node.js', 'Docker', 'PostgreSQL', 'Git', 'Tailwind CSS'],
    languages: [
      { language: 'TypeScript', filesCount: 10, percentage: 65, color: '#3178c6' },
      { language: 'Python', filesCount: 4, percentage: 25, color: '#3572A5' },
      { language: 'HTML/CSS', filesCount: 2, percentage: 10, color: '#e34c26' }
    ],
    featuredProjects: [
      {
        name: 'SkinsForGit',
        description: 'GitHub Profile README & Skin Generator',
        url: `https://github.com/${username}/skinsforgit`,
        stars: 42,
        forks: 7,
        language: 'TypeScript',
        topics: ['github', 'profile-readme', 'themes'],
        score: 100
      }
    ],
    stats: {
      totalStars: 42,
      totalForks: 7,
      mainLanguage: 'TypeScript'
    },
    social: {
      github: `https://github.com/${username}`
    }
  });
}
