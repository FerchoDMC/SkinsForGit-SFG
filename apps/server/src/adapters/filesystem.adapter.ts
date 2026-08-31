import fs from 'fs';
import path from 'path';
import { FileTreeNode } from '@sfg/shared';

export class FilesystemAdapter {
  /**
   * Validates if a target path exists, is a directory, and is a valid Git repository (contains .git).
   */
  public validateRepositoryPath(targetPath: string): { valid: boolean; normalizedPath?: string; error?: string } {
    try {
      const normalized = path.resolve(targetPath);
      if (!fs.existsSync(normalized)) {
        return { valid: false, error: 'Path does not exist.' };
      }

      const stat = fs.statSync(normalized);
      if (!stat.isDirectory()) {
        return { valid: false, error: 'Target path is not a directory.' };
      }

      const gitDir = path.join(normalized, '.git');
      if (!fs.existsSync(gitDir)) {
        return { valid: false, error: 'Directory is not a Git repository (missing .git folder).' };
      }

      return { valid: true, normalizedPath: normalized };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return { valid: false, error: message };
    }
  }

  /**
   * Safely builds a file tree representation of the repository, ignoring .git and build artifacts.
   */
  public getFileTree(repoPath: string, maxDepth: number = 4): FileTreeNode {
    const rootName = path.basename(repoPath);

    const buildTree = (dir: string, depth: number): FileTreeNode[] => {
      if (depth > maxDepth) return [];

      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        const result: FileTreeNode[] = [];

        for (const entry of entries) {
          // Ignore heavy / internal folders
          if (
            entry.name === '.git' ||
            entry.name === 'node_modules' ||
            entry.name === 'dist' ||
            entry.name === 'build' ||
            entry.name === '.cache'
          ) {
            continue;
          }

          const fullPath = path.join(dir, entry.name);
          const relativePath = path.relative(repoPath, fullPath).replace(/\\/g, '/');

          if (entry.isDirectory()) {
            result.push({
              path: relativePath,
              name: entry.name,
              isDirectory: true,
              type: 'directory',
              children: buildTree(fullPath, depth + 1)
            });
          } else {
            let size = 0;
            try {
              size = fs.statSync(fullPath).size;
            } catch {
              size = 0;
            }

            result.push({
              path: relativePath,
              name: entry.name,
              isDirectory: false,
              type: 'file',
              size
            });
          }
        }

        return result.sort((a, b) => {
          if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
          return a.name.localeCompare(b.name);
        });
      } catch {
        return [];
      }
    };

    return {
      path: '.',
      name: rootName,
      isDirectory: true,
      type: 'directory',
      children: buildTree(repoPath, 1)
    };
  }
}
