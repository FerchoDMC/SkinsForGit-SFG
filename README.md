# SFG — SkinsForGit

> **A local-first Git visualization, customization and README generation platform.**

## Monorepo Architecture

- `apps/web`: Frontend application (React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Zustand).
- `apps/server`: Backend server (Node.js, TypeScript, Fastify, Zod, SQLite, Git Adapter).
- `packages/shared`: Shared types, schemas, and constants.
- `packages/theme-engine`: Themes schema, CSS variable generator, and validators.
- `packages/readme-engine`: Block system, templates, and Markdown renderer.
- `themes/`: Built-in and custom theme definitions (`default`, `cyberpunk`, `matrix`, `minimal`, `jarvis`).
- `docs/`: Architecture specifications and user documentation.

## Quick Start

```bash
# Install dependencies
pnpm install

# Run development servers (Frontend + Backend)
pnpm dev
```
