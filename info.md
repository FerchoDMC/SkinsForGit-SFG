# SFG — SkinsForGit

> **A local-first Git visualization, customization and README generation platform.**

## 1. Visión del proyecto

Construir **SFG (SkinsForGit)** como una aplicación web local-first que permita transformar la información de repositorios Git y perfiles de desarrollador en una experiencia visual completamente personalizable.

SFG debe combinar:

1. Visualización avanzada de repositorios Git.
2. Dashboard local de actividad y estadísticas.
3. Sistema de temas/skins completamente personalizable.
4. Theme Studio con preview en tiempo real.
5. Generador de README para perfiles de GitHub.
6. Generador de README para repositorios.
7. Exportación de README en Markdown.
8. Terminal Git integrada.
9. Actualización de datos en tiempo real.
10. Arquitectura extensible para futuros plugins e integraciones.

El objetivo NO es crear un clon de GitHub.

El objetivo es crear una herramienta de **Developer Experience (DX)** que permita al desarrollador controlar cómo visualiza y presenta su trabajo.

---

# 2. Principios del producto

SFG debe seguir estos principios:

### Local-first

La información de los repositorios locales debe permanecer en el equipo del usuario.

### Git-native

Git continúa siendo la fuente de verdad.

### Themeable

La interfaz y los README deben poder utilizar el mismo sistema visual.

### Modular

Cada funcionalidad debe estar desacoplada.

### Extensible

La arquitectura debe permitir añadir integraciones y plugins posteriormente.

### Secure-by-default

El servidor local no debe exponerse a Internet por defecto.

### Developer-centric

La interfaz debe sentirse como una combinación de:

* IDE
* terminal
* dashboard de observabilidad
* Git visualization
* README Studio

---

# 3. Stack tecnológico

## Frontend

Utilizar:

* React
* TypeScript
* Vite
* Tailwind CSS
* shadcn/ui
* Lucide React
* Zustand
* React Router

## Visualización

Utilizar según necesidad:

* Recharts para gráficos estadísticos.
* React Flow para visualización de branches/Git graph.
* D3.js únicamente cuando se necesiten visualizaciones avanzadas.

## Backend

Utilizar:

* Node.js
* TypeScript
* Fastify
* Zod
* WebSocket
* simple-git
* child_process únicamente cuando sea necesario y siempre con ejecución segura.

## Terminal

Utilizar:

* xterm.js

## Persistencia

Utilizar:

* SQLite

SQLite almacenará únicamente metadata propia de SFG:

* preferencias
* temas
* repositorios recientes
* layouts
* configuración
* metadata del usuario

Git seguirá siendo la fuente de verdad del repositorio.

## Package manager

Preferiblemente:

* pnpm

## Testing

Frontend:

* Vitest
* React Testing Library

Backend:

* Vitest
* Supertest

E2E:

* Playwright

Linting:

* ESLint

Formatting:

* Prettier

---

# 4. Arquitectura general

```text
                         SFG
                          |
             +------------+-------------+
             |                          |
             v                          v
       SFG WEB UI                SFG README STUDIO
             |                          |
             +------------+-------------+
                          |
                   SFG Theme Engine
                          |
                    REST / WebSocket
                          |
                          v
                     SFG SERVER
                          |
        +-----------------+------------------+
        |                 |                  |
        v                 v                  v
   Git Service      Repository Service   Theme Service
        |                 |                  |
        +-----------------+------------------+
                          |
                          v
                      Git Adapter
                          |
                          v
                       Git CLI
```

---

# 5. Estructura del proyecto

Utilizar un monorepo:

```text
SFG/
│
├── apps/
│   │
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── router/
│   │   │   │   ├── providers/
│   │   │   │   └── store/
│   │   │   │
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   ├── layout/
│   │   │   │   ├── terminal/
│   │   │   │   ├── git/
│   │   │   │   ├── charts/
│   │   │   │   ├── repository/
│   │   │   │   └── themes/
│   │   │   │
│   │   │   ├── features/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── repository/
│   │   │   │   ├── commits/
│   │   │   │   ├── branches/
│   │   │   │   ├── analytics/
│   │   │   │   ├── themes/
│   │   │   │   ├── readme/
│   │   │   │   └── terminal/
│   │   │   │
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   ├── utils/
│   │   │   └── main.tsx
│   │   │
│   │   └── package.json
│   │
│   └── server/
│       ├── src/
│       │   ├── api/
│       │   │   ├── routes/
│       │   │   ├── controllers/
│       │   │   └── schemas/
│       │   │
│       │   ├── services/
│       │   │   ├── git/
│       │   │   ├── repository/
│       │   │   ├── analytics/
│       │   │   ├── themes/
│       │   │   ├── readme/
│       │   │   └── terminal/
│       │   │
│       │   ├── adapters/
│       │   │   ├── git.adapter.ts
│       │   │   ├── filesystem.adapter.ts
│       │   │   └── database.adapter.ts
│       │   │
│       │   ├── websocket/
│       │   ├── models/
│       │   ├── config/
│       │   └── server.ts
│       │
│       └── package.json
│
├── packages/
│   │
│   ├── shared/
│   │   ├── types/
│   │   ├── schemas/
│   │   └── constants/
│   │
│   ├── theme-engine/
│   │   └── src/
│   │       ├── engine/
│   │       ├── parser/
│   │       ├── validator/
│   │       └── types/
│   │
│   └── readme-engine/
│       └── src/
│           ├── parser/
│           ├── renderer/
│           ├── templates/
│           └── types/
│
├── themes/
│   ├── default/
│   ├── cyberpunk/
│   ├── matrix/
│   ├── minimal/
│   └── jarvis/
│
├── docs/
├── scripts/
├── tests/
│
├── .env.example
├── package.json
├── pnpm-workspace.yaml
├── README.md
└── LICENSE
```

---

# 6. Módulo Dashboard

El Dashboard será la pantalla principal.

Debe mostrar:

* nombre del repositorio
* branch actual
* estado del working tree
* commits
* branches
* tags
* contributors
* actividad
* archivos modificados
* estadísticas
* lenguaje predominante
* último commit

Ejemplo conceptual:

```text
SFG

J.A.R.V.I.S

● CLEAN

247 COMMITS
8 BRANCHES
3 AUTHORS

ACTIVITY

████████████████████░░

RECENT COMMITS

8f31a2  feat: memory retriever
7a92cd  fix: context compression
31bd91  refactor: orchestrator
```

---

# 7. Repository Explorer

Permitir seleccionar una carpeta que contenga un repositorio Git.

Mostrar:

```text
Repository
├── folders
├── files
├── size
├── language
├── last modified
└── line count
```

No modificar archivos del repositorio durante esta fase.

La funcionalidad inicial debe ser de lectura.

---

# 8. Git Status

Mostrar:

* branch actual
* clean/dirty
* modified
* added
* deleted
* renamed
* untracked
* staged

Ejemplo:

```text
STATUS

● CLEAN
```

o:

```text
STATUS

● DIRTY

MODIFIED
  src/app.ts
  src/theme.ts

UNTRACKED
  theme.json
```

---

# 9. Commit Explorer

Mostrar commits con:

* hash
* mensaje
* autor
* fecha
* archivos afectados
* estadísticas
* additions
* deletions

Permitir seleccionar un commit para consultar sus detalles.

---

# 10. Branch Visualizer

Construir una representación visual del historial.

Ejemplo:

```text
main
 |
 ●────●────●────●
           \
            ●────● feature/memory
                  \
                   ●────● feature/llm
```

Estados:

* active
* merged
* stale
* ahead
* behind

Usar React Flow cuando sea apropiado.

---

# 11. Analytics

Crear módulo de estadísticas.

Métricas:

* commits
* commits por día
* commits por semana
* commits por mes
* contributors
* branches
* tags
* files
* lines of code
* additions
* deletions
* languages
* activity trend

Crear:

### Activity Heatmap

Similar conceptualmente a un contribution graph.

### Commit Chart

Mostrar actividad temporal.

### Language Distribution

Mostrar distribución de lenguajes.

### Repository Health

Crear un indicador heurístico, claramente identificado como estimación de SFG y no como métrica oficial de Git.

Ejemplo:

```text
REPOSITORY HEALTH

█████████████████░░░ 87%

Activity          92%
Maintenance       81%
Branch Health     76%
Consistency       90%
```

---

# 12. Theme Engine

El Theme Engine es uno de los componentes principales.

Los temas NO deben estar hardcodeados en React.

Cada tema debe poder definirse mediante archivos.

Ejemplo:

```text
themes/
└── jarvis/
    ├── theme.json
    ├── components.json
    └── README.md
```

Ejemplo de configuración:

```json
{
  "name": "JARVIS",
  "version": "1.0.0",
  "colors": {
    "background": "#050505",
    "surface": "#0A0A0A",
    "primary": "#00FFFF",
    "secondary": "#0088FF",
    "success": "#00FF88",
    "warning": "#FFD700",
    "error": "#FF4444",
    "text": "#E6FFFF",
    "muted": "#6B8A8A"
  },
  "effects": {
    "glow": true,
    "scanlines": true,
    "animations": true
  },
  "typography": {
    "font": "JetBrains Mono"
  }
}
```

Los temas deben convertirse internamente en CSS variables.

Ejemplo:

```text
--sfg-primary
--sfg-secondary
--sfg-background
--sfg-surface
--sfg-success
--sfg-warning
--sfg-error
```

---

# 13. Temas iniciales

Crear inicialmente:

### SFG Default

Interfaz limpia y profesional.

### Cyberpunk

* terminal
* neon
* glow
* paneles
* animaciones sutiles

### Matrix

* estética terminal
* monocromática
* efectos CRT opcionales

### Minimal

* limpia
* profesional
* sin efectos

### JARVIS

Tema premium inspirado en una interfaz futurista:

* dark
* cyan
* azul
* terminal
* paneles
* HUD
* glow sutil

No copiar diseños existentes ni utilizar assets protegidos.

---

# 14. Theme Studio

Crear un editor visual.

Debe permitir:

* nombre del tema
* colores
* tipografía
* bordes
* radius
* spacing
* efectos
* animaciones
* iconografía
* densidad de información

Panel:

```text
THEME STUDIO

Theme
[JARVIS]

COLORS

Primary
[ #00FFFF ]

Secondary
[ #0088FF ]

Background
[ #050505 ]

Surface
[ #0A0A0A ]

Effects

[x] Glow
[x] Scanlines
[x] Animations
[ ] CRT

[ SAVE THEME ]
```

La vista previa debe actualizarse en tiempo real.

---

# 15. README Studio

Crear un módulo independiente:

```text
README STUDIO
```

Debe permitir crear dos tipos de README:

```text
Profile README
Repository README
```

---

# 16. Profile README Generator

Permitir introducir:

* username
* nombre
* descripción
* carrera/profesión
* ubicación opcional
* tecnologías
* lenguajes
* herramientas
* proyectos
* redes sociales
* estadísticas
* objetivos
* contacto

Permitir seleccionar proyectos.

Ejemplo:

```text
PROJECTS

LojaGo
J.A.R.V.I.S
GradeX
RiegoTech
```

---

# 17. Repository README Generator

SFG debe poder analizar el repositorio actual y generar automáticamente una estructura inicial.

Detectar:

* nombre
* descripción
* lenguaje
* framework
* package manager
* estructura
* scripts
* instalación
* ejecución
* configuración
* variables de entorno
* licencia
* arquitectura básica

Nunca inventar información técnica que no pueda ser detectada.

Cuando falten datos, mostrar placeholders editables.

---

# 18. README Builder

Construir el README por bloques.

Componentes:

```text
Header
Hero
Badges
About
Features
Tech Stack
Projects
Architecture
Installation
Usage
Configuration
Screenshots
Roadmap
Contributors
License
Footer
```

El usuario podrá:

* activar/desactivar bloques
* cambiar orden
* editar contenido
* cambiar tema
* cambiar layout

---

# 19. README Preview

Mostrar:

```text
EDITOR
              PREVIEW

Markdown      GitHub-style preview
```

Actualización en tiempo real.

Debe renderizar correctamente:

* Markdown
* tablas
* listas
* código
* imágenes
* links
* badges
* HTML permitido por GitHub cuando corresponda

La preview debe aproximarse visualmente al resultado final de GitHub, pero no prometer pixel-perfect rendering debido a las diferencias del renderer real de GitHub.

---

# 20. README Export

Funciones:

```text
Export README.md
Copy Markdown
Download
```

La salida principal debe ser:

```text
README.md
```

Además:

```text
Export Theme
```

para exportar configuraciones visuales.

---

# 21. README + Theme Engine

El Theme Engine debe poder alimentar al README Engine.

Ejemplo:

```text
JARVIS Theme
      |
      +----> SFG UI
      |
      +----> README Generator
```

Esto significa que el usuario puede mantener una identidad visual consistente entre:

```text
SFG Dashboard
Git workflow
GitHub Profile README
Repository README
```

---

# 22. Terminal

Integrar xterm.js.

Debe permitir ejecutar operaciones controladas.

Inicialmente:

```text
git status
git log
git branch
git diff
git show
git remote
git tag
```

No permitir inicialmente ejecución arbitraria de comandos del sistema desde la API.

La terminal debe operar exclusivamente contra el repositorio seleccionado.

---

# 23. Seguridad

El servidor debe escuchar por defecto únicamente en:

```text
127.0.0.1
```

Nunca exponer automáticamente:

```text
0.0.0.0
```

Validar todos los paths.

Evitar:

* path traversal
* command injection
* shell injection
* arbitrary command execution

No aceptar directamente desde el frontend comandos arbitrarios para ejecutar mediante shell.

Implementar whitelist para operaciones Git.

Usar:

```text
Zod
```

para validar payloads.

Aplicar CSP.

Restringir CORS al frontend local.

---

# 24. API

Crear endpoints:

```text
GET /api/health

GET /api/repository
POST /api/repository/open
GET /api/repository/status
GET /api/repository/files

GET /api/commits
GET /api/commits/:hash

GET /api/branches
GET /api/tags

GET /api/analytics
GET /api/activity

GET /api/themes
GET /api/themes/:name
POST /api/themes
PUT /api/themes/:name
DELETE /api/themes/:name

POST /api/readme/profile
POST /api/readme/repository

GET /api/config
PUT /api/config
```

WebSocket:

```text
/ws/repository
```

Eventos:

```text
repository.changed
commit.created
branch.changed
working-tree.changed
```

---

# 25. Base de datos

SQLite.

Tablas iniciales:

```text
repositories
themes
user_preferences
readme_projects
readme_templates
```

No duplicar en SQLite información que Git ya proporciona.

---

# 26. State Management

Utilizar Zustand.

Stores:

```text
appStore
repositoryStore
themeStore
analyticsStore
readmeStore
terminalStore
```

Evitar un store global monolítico.

---

# 27. UX

La interfaz debe priorizar:

* información compacta
* navegación rápida
* estética profesional
* terminal
* visualización de datos
* personalización

Evitar:

* exceso de cards
* dashboards saturados
* animaciones innecesarias
* interfaces tipo SaaS genérico

La identidad visual debe sentirse como:

```text
IDE
+
Terminal
+
Developer Dashboard
+
HUD
```

---

# 28. Navegación

Sidebar:

```text
SFG

⌂ Dashboard

▣ Repository

◉ Commits

⑂ Branches

◌ Analytics

✦ Theme Studio

◫ README Studio

> Terminal
```

Header:

```text
[ Repository ]

[ Branch ]

[ Search ]

[ Theme ]

[ Settings ]
```

---

# 29. Repository selector

Al iniciar:

```text
SFG

OPEN REPOSITORY

[ Select Folder ]

Recent

J.A.R.V.I.S
LojaGo
GradeX
```

El usuario selecciona una carpeta.

SFG valida:

```text
.git
```

Si no existe:

```text
This folder is not a Git repository.
```

---

# 30. Live monitoring

Implementar un watcher para detectar cambios.

Flujo:

```text
Filesystem
    |
    v
Watcher
    |
    v
Git Adapter
    |
    v
Repository State
    |
    v
WebSocket
    |
    v
React
```

Actualizar automáticamente:

* status
* commits
* branches
* activity

sin recargar la página.

---

# 31. Persistencia local

Guardar:

```text
Último repositorio
Tema seleccionado
Preferencias
Layout
README drafts
Temas personalizados
```

No almacenar:

* contraseñas
* tokens
* SSH keys
* credenciales Git

---

# 32. Fases de implementación

## FASE 0 — Bootstrap

Crear:

```text
React
Vite
TypeScript
Fastify
pnpm workspace
ESLint
Prettier
Vitest
```

Configurar monorepo.

Resultado:

```text
apps/web
apps/server
packages/shared
packages/theme-engine
packages/readme-engine
```

---

# FASE 1 — Git Core

Implementar:

* Git detection
* repository selection
* Git adapter
* status
* commits
* branches
* files

Crear modelos compartidos.

---

# FASE 2 — Dashboard

Implementar:

* layout
* sidebar
* header
* dashboard
* repository explorer
* status
* recent commits

Crear primer tema Default.

---

# FASE 3 — Visualization

Implementar:

* commit timeline
* branch graph
* activity graph
* language distribution
* repository statistics

---

# FASE 4 — Theme Engine

Implementar:

* theme schema
* loader
* validator
* CSS variables
* theme manager

Crear:

```text
Default
Cyberpunk
Matrix
Minimal
JARVIS
```

---

# FASE 5 — Theme Studio

Implementar:

* theme editor
* color picker
* effects
* typography
* layout
* realtime preview
* save
* import
* export

---

# FASE 6 — README Engine

Implementar:

```text
Profile README
Repository README
```

Crear:

* block system
* templates
* Markdown renderer
* preview
* export

---

# FASE 7 — README + Theme Integration

Permitir:

```text
Theme
   ↓
README
```

Crear templates visualmente consistentes.

---

# FASE 8 — Terminal

Implementar:

* xterm.js
* Git commands whitelist
* repository scoped terminal
* output streaming

---

# FASE 9 — WebSocket / Live Mode

Implementar:

* filesystem watcher
* Git state updates
* WebSocket
* live dashboard

---

# FASE 10 — Testing & Hardening

Tests:

```text
Unit
Integration
Component
E2E
Security
```

Casos mínimos:

* repositorio inválido
* Git no instalado
* repositorio vacío
* repositorio grande
* muchos commits
* branches múltiples
* archivos con caracteres especiales
* path traversal
* comandos inválidos
* theme inválido
* README incompleto

---

# 33. MVP Definition

El MVP se considera terminado cuando el usuario puede:

1. Iniciar SFG.
2. Seleccionar un repositorio Git local.
3. Ver Dashboard.
4. Ver Git status.
5. Ver commits.
6. Ver branches.
7. Ver estadísticas.
8. Cambiar entre varios temas.
9. Crear un tema personalizado.
10. Abrir README Studio.
11. Generar Profile README.
12. Generar Repository README.
13. Ver preview.
14. Exportar README.md.
15. Guardar configuración local.

---

# 34. Comandos esperados

Desarrollar posteriormente una CLI complementaria:

```bash
sfg
```

Abrir SFG.

```bash
sfg open .
```

Abrir el repositorio actual.

```bash
sfg open ~/projects/JARVIS
```

Abrir repositorio específico.

```bash
sfg theme list
```

Listar temas.

```bash
sfg theme set jarvis
```

Cambiar tema.

```bash
sfg readme
```

Abrir README Studio.

---

# 35. Arquitectura futura

La arquitectura debe dejar preparado el proyecto para:

```text
GitHub
GitLab
Bitbucket
Docker
Kubernetes
CI/CD
Jira
```

No implementar estas integraciones en el MVP.

Diseñar interfaces que permitan añadir adapters:

```text
GitProvider
RepositoryProvider
ExternalIntegration
```

---

# 36. Plugin Architecture futura

Diseñar:

```text
plugins/
```

con una API futura:

```text
SFGPlugin

name
version
initialize()
commands
components
themes
integrations
```

Esto permitirá que SFG pueda evolucionar sin modificar el core.

---

# 37. Offline-first

SFG debe funcionar sin Internet para:

* repositorios locales
* Git
* dashboard
* analytics
* themes
* README generation

Internet solo será necesario posteriormente para integraciones externas como GitHub/GitLab.

---

# 38. Rendimiento

No ejecutar operaciones Git pesadas continuamente.

Implementar:

* caching
* debouncing
* lazy loading
* pagination para commits
* procesamiento incremental
* WebSocket solamente cuando sea necesario

Para repositorios grandes:

```text
git log
```

debe limitar inicialmente la cantidad de commits consultados.

Ejemplo:

```text
50 commits
100 commits
500 commits
```

según la vista.

---

# 39. Diseño visual

La interfaz base debe utilizar:

```text
Dark-first
Monospace accents
Minimal cards
Thin borders
Subtle glow
Dense information
Responsive layout
```

Evitar una interfaz excesivamente colorida.

La personalización debe venir del Theme Engine.

---

# 40. Identidad

Nombre:

```text
SFG
```

Nombre completo:

```text
SkinsForGit
```

Tagline:

```text
Your Git. Your Style.
```

Alternativa:

```text
Customize the way you build.
```

Concepto:

```text
LOCAL-FIRST
GIT-NATIVE
THEMEABLE
DEVELOPER-CENTRIC
```

---

# 41. Criterios de calidad

El código debe:

* utilizar TypeScript estricto
* evitar `any`
* separar responsabilidades
* utilizar interfaces
* validar entradas
* manejar errores explícitamente
* mantener componentes pequeños
* evitar lógica Git dentro de componentes React
* evitar lógica de negocio dentro de rutas HTTP
* mantener Git Adapter independiente
* mantener Theme Engine independiente
* mantener README Engine independiente

---

# 42. Regla arquitectónica crítica

Nunca hacer esto:

```text
React Component
     |
     └── execute git command
```

Debe ser:

```text
React
  |
  v
API
  |
  v
Service
  |
  v
Git Adapter
  |
  v
Git
```

Y para README:

```text
React
  |
  v
README API
  |
  v
README Service
  |
  v
README Engine
  |
  v
Markdown
```

---

# 43. Resultado esperado

Al finalizar el MVP, SFG debe permitir:

```text
                    SFG
                     |
       +-------------+-------------+
       |                           |
       v                           v
  GIT DASHBOARD               README STUDIO
       |                           |
       v                           v
 Repository                 Profile README
 Commits                    Repository README
 Branches                   Templates
 Analytics                  Markdown
       |                           |
       +-------------+-------------+
                     |
                     v
                THEME ENGINE
                     |
       +-------------+-------------+
       |             |             |
       v             v             v
    Default       JARVIS       Cyberpunk
                     |
                     v
                 Export
                     |
                     v
                  README.md
```

---

# 44. Instrucción de implementación para Antigravity

Implementar el proyecto de forma incremental.

NO construir todas las funcionalidades simultáneamente.

Orden obligatorio:

```text
Bootstrap
→ Git Core
→ Dashboard
→ Visualization
→ Theme Engine
→ Theme Studio
→ README Engine
→ README Studio
→ Terminal
→ WebSocket
→ Testing
→ Hardening
```

Después de cada fase:

1. Ejecutar tests.
2. Verificar TypeScript.
3. Verificar lint.
4. Verificar build.
5. Ejecutar la aplicación.
6. Validar funcionalidad.
7. Documentar cambios.
8. Continuar únicamente cuando la fase esté estable.

No introducir dependencias innecesarias.

No reemplazar una arquitectura modular por soluciones rápidas.

Priorizar mantenibilidad, seguridad y extensibilidad.

---

# 45. Primera tarea

Comenzar únicamente con **FASE 0 — Bootstrap**.

Crear el monorepo:

```text
SFG/
├── apps/web
├── apps/server
├── packages/shared
├── packages/theme-engine
├── packages/readme-engine
├── themes
└── docs
```

Configurar:

```text
React
Vite
TypeScript
Fastify
pnpm
Tailwind
ESLint
Prettier
Vitest
```

Crear una página inicial:

```text
SFG

SkinsForGit

LOCAL GIT VISUALIZATION

[ OPEN REPOSITORY ]
```

Crear endpoint:

```text
GET /api/health
```

Respuesta:

```json
{
  "status": "ok",
  "service": "sfg-server"
}
```

No implementar todavía Git, README, terminal ni Theme Studio.

Primero dejar una base limpia, compilable, testeable y preparada para la FASE 1.
