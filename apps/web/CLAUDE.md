@AGENTS.md

# Music Manager — Codebase Guide

A desktop-first music production project manager. Think Linear for DAW sessions. Built on Next.js 16 + Tauri v2 + Supabase, deployed as a macOS desktop app via Tauri with the same codebase available for future web deployment.

---

## Key Patterns

### `isTauri()` guard — always use this for desktop-only features
```ts
import { isTauri } from "@/lib/tauri/platform";
if (isTauri()) { /* Tauri-only code */ }
```
All Tauri API imports must be dynamic (`await import(...)`) so they're never bundled for web.

### Server state → TanStack Query, UI state → Zustand
- Data from Supabase (projects, tags) lives in `useProjects`, `useTags` hooks — never in Zustand
- UI state (selected project, open panels, organize session) lives in `uiStore` / `organizeStore`
- Mutations use optimistic updates with rollback via `onMutate` / `onError` in `useProjects.ts`

### No page navigations for common actions
Project detail opens as a Zustand-controlled side panel (`selectedProjectId` in `uiStore`), not a page route. The create/edit dialog is a shadcn Dialog. Keep this pattern — don't add new `/projects/[id]` routes.

### Filesystem scanning happens in Rust, not JS
`apps/desktop/src-tauri/src/commands/fs_scan.rs` owns all FS work. The JS side calls `invoke('scan_daw_folder', { path })`. Don't use the Tauri `fs` JS plugin for scanning.

### Zod v4 + react-hook-form workaround
`z.coerce.number()` infers as `unknown` in Zod v4. Use `z.preprocess` + explicit `FormValues` type + `zodResolver(schema) as any`. See `ProjectForm.tsx` for the pattern.

---

## Files to Know Before Changing Things

| File | Why it matters |
|---|---|
| `src/lib/tauri/platform.ts` | `isTauri()` guard — used everywhere |
| `src/lib/supabase/client.ts` | Supabase singleton — don't create new clients |
| `src/hooks/useProjects.ts` | All project mutations with optimistic updates |
| `src/stores/uiStore.ts` | Global UI state — sidebar, selected project, dialogs |
| `src/app/(app)/layout.tsx` | Auth guard + app shell (sidebar, detail panel, command palette) |
| `packages/types/src/index.ts` | Shared types + constants — update here first when adding fields |
| `apps/desktop/src-tauri/capabilities/default.json` | Tauri permissions — wrong config = silent failures |
| `next.config.ts` | Static export config — must stay as `output: 'export'` |

---

## What NOT to Do

- Don't add `generateStaticParams` — there are no dynamic routes; detail views use Zustand state
- Don't call Tauri APIs without `isTauri()` guard — crashes the web build
- Don't import from `@tauri-apps/*` at the top level — always dynamic import
- Don't put server-fetched data in Zustand — use TanStack Query
- Don't use the Tauri `fs` JS plugin for filesystem work — use the Rust `scan_daw_folder` command
- Don't add `autoFocus` to form inputs that open via keyboard shortcuts — delay focus 80ms instead (see `ProjectForm.tsx`)
