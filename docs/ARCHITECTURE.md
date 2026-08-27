# SFG Architecture Overview

## Monorepo Layout

```
SFG/
├── apps/
│   ├── web/                     # React 19 + Vite + Tailwind + Lucide UI
│   └── server/                  # Fastify + SQLite + Safe Git Adapter API
├── packages/
│   ├── shared/                  # Shared Zod schemas, types and constants
│   ├── theme-engine/            # Theme validator and CSS variables generator
│   └── readme-engine/           # Modular block-based README builder
├── themes/                      # Theme presets (Default, Jarvis, Cyberpunk, Matrix, Minimal)
└── docs/                        # Architecture & DX documentation
```

## Architectural Boundaries

- **UI Isolation**: React components must NEVER execute raw Git commands directly.
- **Service Isolation**: Fastify HTTP routes delegate exclusively to Domain Services and Adapters.
- **Theme Cohesion**: The Theme Engine supplies design tokens to both the Web App UI and generated README files.
