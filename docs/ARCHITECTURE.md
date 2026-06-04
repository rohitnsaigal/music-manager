# Architecture

The decisions behind the tech choices — not what the code does, but why it's structured this way.

## Overview

![Architecture diagram](./architecture-diagram.svg)

---

## Tauri over Electron

The app needs native filesystem access to scan DAW project folders. Electron would work, but it ships a full Chromium browser engine (~200MB). Tauri uses the OS webview (WebKit on macOS) and a small Rust core (~10MB binary). The tradeoff: no custom Chrome version, but that's fine — we only target macOS initially.

Rust handles all filesystem work (`scan_daw_folder` command in `apps/desktop/src-tauri/src/commands/fs_scan.rs`). This is intentional: Rust's `std::fs` is safer, faster, and avoids the permission complexity of Tauri's JS fs plugin. The JS side just calls `invoke('scan_daw_folder', { path })` and gets back typed JSON.

---

## Supabase over Neon / PlanetScale

A bare Postgres provider (Neon, PlanetScale) would mean building auth separately. Supabase gives Postgres + Auth + Row Level Security in one place. The real benefit is future-proofing: the same backend works for the desktop app today, a web deployment tomorrow, and a mobile app later — no second service, no auth bridge.

RLS policies (`auth.uid() = user_id`) mean the client can query Supabase directly without a proxy API layer. Every table is locked down at the database level.

---

## Next.js static export

Tauri v2 needs static files for production builds — it can't run a Node server. `next.config.ts` uses `output: 'export'` which generates a static `out/` directory that Tauri serves as `frontendDist`.

In development, Tauri points `devUrl` at `http://localhost:3000` (the Next.js dev server), so hot reload works normally. The static export constraint means no Server Components with data fetching, no API routes — all data goes through Supabase directly from the client.

---

## TanStack Query + Zustand split

Two separate state systems, each for a different kind of state:

- **TanStack Query** owns server state: the projects list, tags, etc. It handles caching, background refetches, and optimistic updates with rollback. Any data that lives in Supabase lives here.
- **Zustand** owns UI state: which project is selected, whether the command palette is open, the current organize session. This state is ephemeral and doesn't need to sync with the server.

Mixing them (e.g., storing selected project in React Query, or caching server data in Zustand) creates sync bugs. Keeping them separate keeps each simple.

---

## `isTauri()` guard pattern

Desktop-only features (folder picker, "Reveal in Finder") would crash the app if loaded in a browser. All Tauri API calls are gated behind:

```ts
export const isTauri = (): boolean =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
```

This means the same Next.js build runs in both contexts. The web version just shows "Desktop only" where Tauri features would appear. All Tauri imports use dynamic `import()` so they're never bundled into the web build.

---

## Monorepo structure

`packages/types` is the only shared package right now. It holds all TypeScript types (`Project`, `FolderEntry`, etc.) and constants (`PROJECT_STATUSES`, `PROJECT_STATUS_LABELS`). This ensures the Rust scanner's output shape and the React components' expected shape never drift apart — both reference the same type definitions.

Turborepo handles build ordering: `types` builds before `web`, `web` builds before `desktop`.
