import { ReadmeDocument, ReadmeBlock } from '../types/index.js';
import { ThemeDefinition, FeaturedProject, LanguageStat } from '@sfg/shared';

export function renderReadmeToMarkdown(document: ReadmeDocument, theme?: ThemeDefinition): string {
  const enabledBlocks = document.blocks.filter((b) => b.enabled);
  const parts: string[] = [];

  for (const block of enabledBlocks) {
    const markdown = renderBlock(block, theme);
    if (markdown) {
      parts.push(markdown);
    }
  }

  if (theme) {
    parts.push(`---\n\n<sub>Skin: **${theme.name}** | Generated with **SFG (SkinsForGit)**</sub>`);
  }

  return parts.join('\n\n');
}

function hexToBadgeColor(hexColor?: string): string {
  if (!hexColor) return 'blue';
  return hexColor.replace('#', '');
}

function renderBlock(block: ReadmeBlock, theme?: ThemeDefinition): string {
  const content = block.content || {};
  const primaryHex = hexToBadgeColor(theme?.colors.primary || '#58a6ff');

  switch (block.type) {
    case 'header': {
      const title = (content.title as string) || 'PROFILE';
      const tagline = (content.tagline as string) || '';

      if (theme?.name === 'JARVIS') {
        return `\`\`\`text\n[ SYSTEM ONLINE ]\n=== ${title} ===\n\`\`\`\n\n> **${tagline}**\n\n![JARVIS Skin](https://img.shields.io/badge/SKIN-JARVIS-00f0ff?style=for-the-badge)`;
      } else if (theme?.name === 'Cyberpunk') {
        return `# > USER DETECTED: ${title}\n\n> **${tagline}**\n\n![Cyberpunk Skin](https://img.shields.io/badge/CYBERPUNK-ACTIVE-ff007f?style=for-the-badge)`;
      } else if (theme?.name === 'Matrix') {
        return `\`\`\`text\nuser@github:~$ whoami\n${title}\n\`\`\`\n\n> **${tagline}**\n\n![Matrix Skin](https://img.shields.io/badge/MATRIX-00ff41?style=for-the-badge)`;
      } else if (theme?.name === 'Linux Desktop' || theme?.name === 'Linux') {
        return `\`\`\`text\n       .---.         user@github-linux\n      /     \\        -----------------\n     |  (o)  |       USER: ${title}\n      \\  -  /        BIO: ${tagline}\n       \`---\`         SHELL: zsh 5.9\n                     DISTRO: SFG Linux x86_64\n\`\`\`\n\n![Linux Desktop](https://img.shields.io/badge/LINUX-DESKTOP-39bae6?style=for-the-badge&logo=linux&logoColor=white)`;
      } else if (theme?.name === 'Minimal') {
        return `# ${title}\n\n${tagline}`;
      }

      return `# ${title}\n\n> **${tagline}**\n\n![${theme?.name || 'SFG'} Skin](https://img.shields.io/badge/Skin-${encodeURIComponent(theme?.name || 'SFG')}-${primaryHex}?style=for-the-badge)`;
    }

    case 'badges': {
      const items = (content.items as Array<{ label: string; value: string; color?: string }>) || [];
      if (items.length === 0) return '';
      const badgesMd = items
        .map((item) => {
          const color = item.color ? hexToBadgeColor(item.color) : primaryHex;
          return `![${item.label}](https://img.shields.io/badge/${encodeURIComponent(item.label)}-${encodeURIComponent(item.value)}-${color}?style=flat-square)`;
        })
        .join(' ');
      return badgesMd;
    }

    case 'about': {
      const text = (content.text as string) || '';
      return `## 📖 About\n\n${text}`;
    }

    case 'tech_stack': {
      const techs = (content.technologies as string[]) || [];
      if (techs.length === 0) return '';
      const badges = techs
        .map((t) => `![${t}](https://img.shields.io/badge/-${encodeURIComponent(t)}-${primaryHex}?style=flat-square)`)
        .join(' ');
      return `## 🛠️ Tech Stack & Skills\n\n${badges}`;
    }

    case 'projects': {
      const items = (content.items as FeaturedProject[]) || [];
      if (items.length === 0) return '';

      const cards = items
        .map(
          (p) =>
            `### 🚀 [${p.name}](${p.url})\n${p.description}\n\n\`${p.language}\` • ⭐ **${p.stars}** • 🍴 **${p.forks}**\n`
        )
        .join('\n');

      return `## 🌟 Featured Projects\n\n${cards}`;
    }

    case 'languages': {
      const items = (content.items as LanguageStat[]) || [];
      if (items.length === 0) return '';

      const rows = items
        .map((l) => `- **${l.language}**: \`${l.percentage}%\``)
        .join('\n');

      return `## 📊 Top Languages\n\n${rows}`;
    }

    case 'stats': {
      const username = (content.username as string) || '';
      if (!username) return '';

      return `## 📈 GitHub Activity & Stats\n\n![${username}'s GitHub stats](https://github-readme-stats.vercel.app/api?username=${encodeURIComponent(username)}&show_icons=true&theme=dark)`;
    }

    case 'installation': {
      const prereqs = (content.prerequisites as string) || '';
      const commands = (content.commands as string[]) || [];
      let md = `## 🚀 Getting Started\n\n`;
      if (prereqs) md += `### Prerequisites\n${prereqs}\n\n`;
      if (commands.length > 0) {
        md += `### Installation\n\`\`\`bash\n${commands.join('\n')}\n\`\`\``;
      }
      return md;
    }

    case 'usage': {
      const scripts = (content.scripts as Record<string, string>) || {};
      const entries = Object.entries(scripts);
      if (entries.length === 0) return '';
      const scriptList = entries.map(([key, val]) => `- \`${key}\`: \`${val}\``).join('\n');
      return `## 💻 Available Scripts\n\n${scriptList}`;
    }

    case 'license': {
      const type = (content.type as string) || 'MIT License';
      return `## 📄 License\n\nDistributed under the ${type}.`;
    }

    default: {
      const text = (content.text as string) || (content.title as string) || '';
      return `## ${block.title}\n\n${text}`;
    }
  }
}
