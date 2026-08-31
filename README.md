# ⚡ SFG — SkinsForGit

```text
███████╗ ██████╗ 
██╔════╝██╔════╝ 
███████╗██║  ███╗
╚════██║██║   ██║
███████║╚██████╔╝
╚══════╝ ╚═════╝ 
```

> **Turn your GitHub profile into your own developer identity.**  
> **Analyze → Customize → Preview → Export**

---

## 🧬 What is SFG?

**SkinsForGit (SFG)** is a developer-focused web application for creating highly customized GitHub Profile READMEs from public GitHub profile information.

Instead of manually writing and designing a profile README, SFG analyzes a GitHub profile, extracts relevant developer information, and turns it into a customizable visual identity.

```text
GitHub
  │
  ▼
Profile Analyzer
  │
  ├───────────────────┼───────────────────┐
  │                   │                   │
  ▼                   ▼                   ▼
Profile          Repositories          Activity
  │                   │                   │
  └───────────────────┼───────────────────┘
                      │
                      ▼
               README Builder
                      │
                      ▼
                 Theme Engine
                      │
                      ▼
                 Live Preview
                      │
           ┌──────────┴──────────┐
           ▼                     ▼
     Copy Markdown           README.md
```

> *Your profile data. Your projects. Your style.*

---

## 🌟 Features

### 🖥️ GitHub Profile Analyzer
Enter a GitHub username and let SFG build a structured developer profile from publicly available information.

**SFG analyzes:**
- Profile identity & Bio
- Avatar & Followers
- Public repositories & descriptions
- Programming languages & distribution
- Topics & tags
- Stars & Forks count
- Repository activity & Featured projects
- Developer statistics

The raw GitHub information is transformed into a structured profile model ready for the README builder.

---

### 🧠 Developer Profile Intelligence
SFG doesn't simply dump GitHub API data into a README. The profile analyzer organizes the information into meaningful sections:

```text
Developer Profile
├── Identity
├── About
├── Languages
├── Technologies
├── Projects
├── Statistics
├── Activity
└── Social Links
```

Projects can be selected and organized to highlight the work that best represents the developer.

---

### 📝 Profile README Studio
Build your GitHub Profile README visually instead of writing everything manually.

**Available sections include:**
- Header & About
- Tech Stack & Languages
- Featured Projects
- GitHub Statistics & Activity
- Social Links & Contact
- Current Focus & Footer

**Sections can be:**
- Enabled / Disabled
- Reordered dynamically
- Customized & edited
- Previewed in real time

---

### 🎨 Skin & Theme Engine
The core idea behind SFG is simple: **Same developer. Different identity.**  
The information remains the same while the visual presentation changes.

**Built-in skins:**
- `SFG Default`
- `Linux Desktop`
- `JARVIS`
- `Cyberpunk`
- `Nord`
- `Dracula`
- `Retro Synth`
- `Minimal`

**Each skin controls:**
- Colors & Typography
- Borders & Spacing
- Visual density & Effects
- README presentation layout

Themes are implemented through a dedicated theme engine instead of hardcoded UI styles.

---

### 🤖 Terminal Interface
One of the signature visual experiences of SFG is its terminal-inspired interface. The profile is represented through multiple technical panels:

```text
┌──────────────────────────────────────────┐
│ neofetch                                 │
│                                          │
│ user@github                              │
│ ├── identity                             │
│ ├── repositories                         │
│ ├── followers                            │
│ └── profile information                  │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│ htop --languages                         │
│                                          │
│ Python     ████████████████              │
│ TypeScript ████████████                  │
│ Dart       ██████████                    │
│ JavaScript ███████                       │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│ ls -la ~/skills                          │
│                                          │
│ Flutter   React    Docker                │
│ PostgreSQL         Kubernetes            │
└──────────────────────────────────────────┘
```

The interface is designed to feel closer to a Linux developer workstation than a conventional SaaS dashboard.

---

### 🖼️ ASCII Profile Generator
SFG can transform a profile image into a terminal-inspired ASCII representation.

**Features:**
- Image → ASCII conversion
- Brightness & density mapping
- Dynamic theme color synchronization
- Local image support
- Custom ASCII profile identity
- Clean PNG export

This allows the developer identity to become part of the visual language of the README.

---

### 📊 Developer Statistics
SFG generates visual representations of profile activity and repository data:
- Language distribution & stats
- Repository metrics & project rankings
- Contribution trends & activity history

The objective is to select the information that adds genuine value to the developer profile.

---

### 📄 Live README Preview
The generated README can be previewed live before exporting:

```text
┌──────────────────────┬────────────────────────────┐
│ README BUILDER       │ LIVE PREVIEW               │
│                      │                            │
│ ☑ About              │ FERCHODMC                  │
│ ☑ Skills             │ ────────────────────────── │
│ ☑ Projects           │ Software Developer         │
│ ☑ Statistics         │                            │
│ ☑ Activity           │ FEATURED PROJECTS          │
│                      │ LojaGo                     │
│ Theme: [ JARVIS ▼ ]  │ J.A.R.V.I.S                │
│ Layout: [ HUD ▼ ]    │                            │
│                      │ TECH STACK                 │
│ [ EXPORT README ]    │ Flutter • React • Fastify  │
└──────────────────────┴────────────────────────────┘
```

---

### 📦 Export Options
Once the profile is ready, SFG provides flexible export capabilities:

```text
COPY MARKDOWN
     │
     ▼
 README.md
```

- **Copy Markdown:** Instant clipboard copy for GitHub profile READMEs.
- **Download README.md:** Direct file download.
- **Export / Import Config:** Save and reload profile JSON state.

The resulting file can be placed directly inside a GitHub Profile README repository.

---

## 🔧 Local-First Architecture

SFG is designed to minimize unnecessary external dependencies. The application performs profile customization and README generation locally after retrieving public GitHub information.

```text
Browser
  │
  ▼
React UI
  │
  ▼
SFG Server
  ├── GitHub Adapter
  ├── Profile Analyzer
  ├── README Engine
  └── Theme Engine
```

Local configuration and generated content remain 100% under the user's control.

---

## 🏗️ Monorepo Architecture

SFG follows a modular monorepo architecture:

```text
SFG/
├── apps/
│   ├── web/               # React 19 + TypeScript + Vite + Tailwind CSS
│   └── server/            # Fastify + TypeScript + GitHub Adapter
├── packages/
│   ├── shared/            # Shared types, Zod schemas & constants
│   ├── theme-engine/      # Theme specifications & visual engine
│   └── readme-engine/     # README blocks, templates & Markdown generator
├── themes/                # Theme preset definitions
└── docs/                  # Architecture & technical documentation
```

The architecture is intentionally modular so future integrations can be added without rewriting the core system.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Zustand, React Router, Lucide React
- **Backend:** Node.js, Fastify, TypeScript, Zod
- **Data & GitHub:** GitHub REST API, SQLite, Git adapters
- **Developer Experience:** pnpm, Vitest, ESLint, Prettier

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: `v20+`
- **pnpm**: `v10+`

```bash
# Clone the repository
git clone https://github.com/FerchoDMC/SFG.git
cd SFG

# Install dependencies
pnpm install

# Start the development environment (Web on :5173, Server on :3001)
pnpm dev
```

Open `http://localhost:5173` in your browser.

---

## 🧪 Development Commands

```bash
# Run TypeScript type check across all packages
pnpm typecheck

# Run test suite
pnpm test

# Build production bundle
pnpm build
```

---

## 🗺️ Roadmap

- [x] Monorepo architecture & workspace setup
- [x] React 19 web application & Fastify server
- [x] Theme Engine & built-in skin presets
- [x] README Engine & visual block builder
- [x] Live preview & Markdown renderer
- [x] GitHub Profile Analyzer & Developer Intelligence
- [ ] Advanced Profile README templates
- [ ] AI-assisted README content generation
- [ ] GitHub OAuth integration & direct publishing
- [ ] Community theme marketplace & plugin ecosystem

---

## 🔐 Privacy & Security

SFG is designed around public GitHub profile information. The application **never** requires:
- GitHub passwords
- SSH private keys
- Personal access tokens for public profile analysis
- Private repository credentials

---

## 💡 Motivation

SFG started with a simple idea: **GitHub profiles are more than a list of repositories. They are part of a developer's identity.**

Creating a good Profile README often means manually combining Markdown, HTML badges, stats, and custom layouts:

```text
MANUAL README: Write → Edit → Preview → Fix → Repeat ──► (pain.exe)
```

With **SFG**:
```text
GitHub Profile ──► Analyze ──► Customize ──► Skin ──► Preview ──► Export
```

---

## 📜 License

SFG is distributed under the **MIT License**. See `LICENSE` for details.

```text
╔══════════════════════════════════════╗
║                                      ║
║     YOUR GITHUB. YOUR STYLE.         ║
║                                      ║
║             S F G                    ║
║                                      ║
╚══════════════════════════════════════╝
```

**SkinsForGit — Customize your GitHub identity.**
