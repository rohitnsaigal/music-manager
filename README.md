# Music Manager

A desktop-first project manager for music producers — think Linear, but for your DAW sessions. Track every project from initial idea through mixing and mastering, link projects to local folders, and bulk-organize your existing library in a card-swipe flow.

---

## Features

- **Project list & board** — dense list view or Kanban board across 8 stages (Idea → Beat → Song → In Progress → Mixing → Mastering → Released → Archived)
- **Per-project metadata** — BPM, musical key, genre, DAW, notes, priority, tags, collaborators
- **Folder scanner** — point it at your DAW projects folder; it detects your DAW from file extensions and links sessions to projects
- **Organize flow** — Tinder-style card UI to bulk-categorize an entire folder of projects using hotkeys (1–8)
- **Command palette** — ⌘K for everything: create, search, navigate, change status
- **Keyboard-first** — `C` to create, `↑↓` to navigate, `Enter` to open, `Escape` to close

---

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Set environment variables
cp .env.example apps/web/.env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY

# 3. Start the dev servers (two terminals)
pnpm --filter web dev          # Terminal 1: Next.js on localhost:3000
pnpm tauri dev                 # Terminal 2: Tauri desktop window
```

See [SETUP.md](./SETUP.md) for full Supabase configuration, database migrations, and production build instructions.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 + TypeScript + Tailwind CSS v4 |
| Desktop shell | Tauri v2 (Rust) |
| Backend / Auth | Supabase (Postgres + Auth) |
| UI components | shadcn/ui |
| Server state | TanStack Query v5 |
| UI state | Zustand v5 |
| Forms | React Hook Form + Zod |
| Drag and drop | @hello-pangea/dnd |
| Monorepo | pnpm workspaces + Turborepo |

---

## Project Structure

```
music-manager/
├── apps/
│   ├── web/                        # Next.js app (shared by desktop + future web)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/         # login, callback
│   │       │   └── (app)/          # projects, board, setup, organize, settings
│   │       ├── components/
│   │       │   ├── layout/         # AppSidebar, CommandPalette
│   │       │   ├── projects/       # ProjectListView, ProjectBoardView, ProjectForm, ProjectDetailPanel
│   │       │   └── folders/        # FolderPicker, FolderScanResult, FolderLinkModal
│   │       ├── hooks/              # useProjects, useTags, useFolderScan
│   │       ├── lib/
│   │       │   ├── supabase/       # Supabase client singleton
│   │       │   └── tauri/          # isTauri() guard, fs/dialog wrappers, stage analysis
│   │       ├── providers/          # AuthProvider, QueryProvider
│   │       └── stores/             # uiStore (Zustand), organizeStore (Zustand)
│   └── desktop/
│       └── src-tauri/
│           ├── src/commands/       # Rust: scan_daw_folder command
│           ├── capabilities/       # Tauri v2 permissions
│           └── tauri.conf.json
├── packages/
│   └── types/                      # Shared TypeScript types (Project, FolderEntry, etc.)
└── supabase/
    └── migrations/                 # SQL schema migrations
```

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `C` | Create new project |
| `⌘K` | Open command palette |
| `↑` / `↓` | Navigate project list |
| `Enter` | Open project detail |
| `Escape` | Close panel / dialog |
| `1`–`8` | Assign stage in organize flow |
| `S` / `→` | Skip in organize flow |
| `←` | Go back in organize flow |
