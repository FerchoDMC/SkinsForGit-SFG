import fs from 'fs';
import path from 'path';
import { createDefaultRepositoryReadme, renderReadmeToMarkdown, ReadmeDocument } from '@sfg/readme-engine';
import { ThemeDefinition } from '@sfg/shared';

export class ReadmeService {
  public analyzeRepository(repoPath: string): ReadmeDocument {
    let name = path.basename(repoPath);
    let description = 'Local Git repository visualized with SFG.';
    let techStack: string[] = ['TypeScript', 'Node.js'];
    let scripts: Record<string, string> = { dev: 'npm run dev', build: 'npm run build' };

    const packageJsonPath = path.join(repoPath, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        if (pkg.name) name = pkg.name;
        if (pkg.description) description = pkg.description;
        if (pkg.scripts) scripts = pkg.scripts;

        const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
        const detectedTechs = new Set<string>(['TypeScript', 'Node.js']);

        if (deps.react) detectedTechs.add('React');
        if (deps.vite) detectedTechs.add('Vite');
        if (deps.fastify) detectedTechs.add('Fastify');
        if (deps.express) detectedTechs.add('Express');
        if (deps.next) detectedTechs.add('Next.js');
        if (deps.vue) detectedTechs.add('Vue');
        if (deps.tailwindcss || deps['@tailwindcss/vite']) detectedTechs.add('Tailwind CSS');
        if (deps.vitest) detectedTechs.add('Vitest');
        if (deps.jest) detectedTechs.add('Jest');
        if (deps.zod) detectedTechs.add('Zod');
        if (deps['simple-git']) detectedTechs.add('Git');

        techStack = Array.from(detectedTechs);
      } catch {
        // Fallback to defaults
      }
    }

    return createDefaultRepositoryReadme(name, description, techStack, scripts);
  }

  public render(document: ReadmeDocument, theme?: ThemeDefinition): string {
    return renderReadmeToMarkdown(document, theme);
  }

  public exportReadme(repoPath: string, markdownContent: string): { success: boolean; filePath: string } {
    const targetFile = path.join(repoPath, 'README.md');
    fs.writeFileSync(targetFile, markdownContent, 'utf8');
    return { success: true, filePath: targetFile };
  }
}
