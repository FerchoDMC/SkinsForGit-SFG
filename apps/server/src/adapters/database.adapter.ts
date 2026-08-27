import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { RecentRepository } from '@sfg/shared';

export class DatabaseAdapter {
  private db: Database.Database;

  constructor(dbPath?: string) {
    const defaultPath = path.join(process.cwd(), 'sfg.sqlite');
    const targetPath = dbPath || defaultPath;
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new Database(targetPath);
    this.initTables();
  }

  private initTables(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS recent_repositories (
        id TEXT PRIMARY KEY,
        path TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        opened_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_preferences (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }

  public saveRecentRepository(repoPath: string, name: string): RecentRepository {
    const id = Buffer.from(repoPath).toString('hex');
    const openedAt = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO recent_repositories (id, path, name, opened_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(path) DO UPDATE SET opened_at = excluded.opened_at
    `);

    stmt.run(id, repoPath, name, openedAt);

    return { id, path: repoPath, name, openedAt };
  }

  public getRecentRepositories(): RecentRepository[] {
    const stmt = this.db.prepare(`
      SELECT id, path, name, opened_at as openedAt
      FROM recent_repositories
      ORDER BY opened_at DESC
      LIMIT 20
    `);

    return stmt.all() as RecentRepository[];
  }

  public setPreference(key: string, value: unknown): void {
    const stmt = this.db.prepare(`
      INSERT INTO user_preferences (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);
    stmt.run(key, JSON.stringify(value));
  }

  public getPreference<T>(key: string): T | null {
    const stmt = this.db.prepare(`SELECT value FROM user_preferences WHERE key = ?`);
    const row = stmt.get(key) as { value: string } | undefined;
    if (!row) return null;
    try {
      return JSON.parse(row.value) as T;
    } catch {
      return null;
    }
  }

  public close(): void {
    this.db.close();
  }
}
