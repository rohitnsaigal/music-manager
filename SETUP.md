# Music Manager — Setup Guide

## Prerequisites

- **Node.js** 20+ and **pnpm** 10+
- **Rust** — run `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh` then restart your terminal
- **Xcode Command Line Tools** (macOS) — run `xcode-select --install`

---

## 1. Install dependencies

```bash
pnpm install
```

---

## 2. Create and configure your Supabase project

### 2a. Create the project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New project**
3. Fill in:
   - **Name** — anything (e.g. `music-manager`)
   - **Database password** — save this somewhere, you'll need it if you ever connect directly via `psql`
   - **Region** — pick the one closest to you
4. Click **Create new project** and wait ~2 minutes for it to provision

### 2b. Configure security settings

Once the project is ready, go to **Project Settings → Data API** and set:

- **Enable Data API** → ✅ On *(required — the app talks to Supabase through this)*
- **Automatically expose new tables and functions** → ❌ Off *(prevents new tables from being accidentally public)*
- **Enable automatic RLS** → ✅ On *(safety net — auto-enables Row Level Security on any new table you create)*

Click **Save**.

### 2c. Run the database schema

1. In the left sidebar, click **SQL Editor**
2. Click **New query**
3. Open the file `supabase/migrations/0001_initial_schema.sql` from this repo
4. Copy the entire contents and paste it into the SQL editor
5. Click **Run** (or press `Cmd+Enter`)
6. You should see `Success. No rows returned` — this is correct, it means all tables were created

To verify it worked:
- Click **Table Editor** in the left sidebar
- You should see these tables listed: `projects`, `tags`, `project_tags`, `collaborators`, `folder_scans`, `user_settings`

### 2d. Configure Auth

1. In the left sidebar, go to **Authentication → Providers**
2. **Email** should already be enabled — confirm it is. No other changes needed here.
   > This app uses **magic links** (passwordless). Email confirmation settings don't apply — clicking the magic link is itself proof you own the email address.
3. Go to **Authentication → URL Configuration**
4. Under **Redirect URLs**, add: `http://localhost:3000/callback`
   - This is where Supabase sends the user after they click the magic link in their email
   - When you deploy the web app later, add your production URL here too (e.g. `https://yourapp.com/callback`)

### 2e. Copy your API keys

1. Go to **Project Settings → API**
2. Copy these two values — you'll need them in the next step:
   - **Project URL** — looks like `https://abcdefghijklm.supabase.co`
   - The **client-safe key** — a long JWT string starting with `eyJ...`. Depending on your dashboard version this is labeled either **anon public** (older) or **publishable** (newer). They are the same key.

> ⚠️ There is also a **secret** (or **service_role**) key shown on this page — never put that one in the frontend. It bypasses all your RLS policies and gives full database access.

---

## 3. Configure environment variables

```bash
cp .env.example apps/web/.env.local
```

Open `apps/web/.env.local` and fill in the values from step 2e:

```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 4. Run the desktop app (development)

Open **two terminal tabs**:

**Terminal 1 — start the Next.js dev server first:**
```bash
cd apps/web
pnpm dev
```
Wait until you see `✓ Ready on http://localhost:3000` before continuing.

**Terminal 2 — start Tauri once Next.js is ready:**
```bash
cd apps/desktop
pnpm dev
```

The desktop window will open automatically. The **first run takes 3–10 minutes** because Cargo is compiling the Rust code — it's not frozen, just building. Every subsequent start takes ~5 seconds.

---

## 5. Run the web app only (no Tauri)

```bash
cd apps/web
pnpm dev
```

Open `http://localhost:3000` in your browser. Folder scanning features will show a "Desktop only" message — everything else works the same.

---

## 6. Sign in for the first time

1. Open the app (desktop or browser)
2. Enter your email on the login screen and click **Continue with email**
3. Check your inbox for an email from Supabase — click the **Confirm your signup** link
4. You'll be redirected back to the app and signed in automatically
5. From now on, signing in sends a fresh magic link — no password needed

---

## 7. Build for production (desktop installer)

```bash
cd apps/desktop
pnpm build
```

Output is in `apps/desktop/src-tauri/target/release/bundle/`:
- macOS: `.dmg` file in `macos/`
- Windows: `.exe` and `.msi` in `windows/`

---

## Project Structure

```
music-manager/
├── apps/
│   ├── web/               ← Next.js 16 frontend (shared by desktop + future web)
│   └── desktop/           ← Tauri v2 desktop shell
│       └── src-tauri/
│           └── src/commands/fs_scan.rs   ← Rust: local folder scanner
├── packages/
│   └── types/             ← Shared TypeScript types
└── supabase/
    └── migrations/
        └── 0001_initial_schema.sql   ← Paste this into Supabase SQL editor
```

---

## Key keyboard shortcuts

| Shortcut | Action |
|---|---|
| `C` | Create new project |
| `⌘K` | Open command palette |
| `↑` / `↓` | Navigate project list |
| `Esc` | Close detail panel / palette |

---

## Feature roadmap (post-MVP)

- [ ] Dropbox / Google Drive integration
- [ ] Plugin & sample library inventory
- [ ] DAW-specific project folder templates
- [ ] Collaborator invites with real-time sync
- [ ] Mobile app (iOS / Android via Tauri)
- [ ] Skill progression tracking (production, mixing, mastering)
