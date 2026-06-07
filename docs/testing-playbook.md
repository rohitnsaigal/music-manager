# Testing Playbook

Prescriptive scenarios to walk through when testing each feature. Follow the steps in order — they build on each other. Log your run at the bottom when done.

---

## Organize Flow (MM-9)

**Pre-conditions:** desktop app running, Ableton library accessible.

### Happy path
1. Click **Import & Organize** (sparkles icon) in the sidebar
2. Click **Choose folder** — pick your Ableton Projects root
3. Verify the folder scan completes and shows project cards
4. For each card: confirm the folder name, file count, size, last-modified, and DAW badge look correct
5. Press `1`–`8` to assign a stage to several cards; press `S` to skip one
6. Press `←` to go back one card — verify the previous decision is still shown
7. Complete all cards — verify the summary screen shows correct counts per stage
8. Click **Create N projects** — verify you land on `/projects` and all projects appear

### Edge cases
- Folder with no DAW files — should still appear as a card (no DAW badge)
- Very large library (100+ folders) — scan should complete without freezing
- Nested projects (subfolder containing its own `.als`) — should surface as a separate card

### Regression risks after any Rust scanner change
- Re-run happy path with a known folder and verify file counts match Finder

---

## Session View (MM-40 / MM-41)

**Pre-conditions:** at least one project exists in your library.

### Entry via sidebar
1. Click the **headphones icon** in the sidebar
2. Verify the full-screen entry screen appears (no sidebar visible)
3. Verify your recent projects are listed, sorted by most-recently-updated
4. Type a goal tag (e.g. "finishing vocals") — verify suggestion chips appear and clicking one fills the input
5. Click a project — verify you enter the workspace with the project title and goal tag in the top bar

### Entry via detail panel
1. From `/projects`, click a project row to open the detail panel
2. Click the **Session** button in the panel header
3. Verify the detail panel closes and you enter the workspace directly for that project (no entry screen)

### Workspace — notes / lyrics
1. Type several lines in the lyrics textarea
2. Wait 1–2 seconds — verify **Saved ✓** appears then fades
3. Click **End session**, go back to projects, re-open the same project in the detail panel
4. Verify your notes persisted in the project's notes field

### Workspace — metadata editing
1. Click a different status badge — verify the top bar badge updates immediately
2. Tab to the BPM field, type a value, press Tab to blur — verify no error toast
3. Edit Key and Genre the same way
4. End the session, re-open the project in the detail panel — verify all fields saved

### Workspace — ALS sync (Tauri desktop only)
1. Use a project that has a **linked folder path** pointing to an Ableton project folder containing a `.als` file
2. In the workspace, click **Sync from Ableton**
3. Verify a success toast appears with the BPM and/or key extracted from the file
4. Verify the BPM and Key fields in the sidebar updated to the extracted values
5. Verify those values persist after ending the session

### Timer
1. Enter a session and wait 65 seconds
2. Verify the timer in the top bar reads `01:05` (or similar — within a second)

### Escape hatches
1. Click **Projects** (top-left back button) — verify session ends and you return to `/projects`
2. Re-enter the session via the sidebar — verify the entry screen is shown again (session was cleared)
3. Start a session, make a notes change, immediately click **End session** — verify the save still flushes (no data loss on fast exit)

### Edge cases
- Project with no linked folder: **Sync from Ableton** button should not appear
- Project with a linked folder that contains no `.als` file: button appears, clicking shows an error toast
- Empty notes field: entering workspace should show blank textarea (no placeholder data from another project)

---

## Projects List & Board

### List view
1. Navigate to `/projects` — verify all projects load
2. Type in the filter box — verify results narrow in real time
3. Click a project row — verify the detail panel slides in from the right
4. Press **Escape** — verify the panel closes

### Board view
1. Navigate to `/projects/board`
2. Drag a card from one column to another — verify it moves and the status badge updates
3. Refresh the page — verify the card is in its new column (persisted)

### Create / edit / delete
1. Click **New project** — fill in title, status, BPM — click Save — verify it appears in the list
2. Open the detail panel for any project, click the pencil icon, change the title, Save — verify the list updates
3. Delete a project — verify it disappears and a success toast shows

---

## Run Log

Add a new entry each time you do a full playbook run. Newest first.

<!-- Add new runs above this line -->

### Run template

**Branch:** `rohitnsaigal/mm-40-feature-session-view-entry-screen`
**Commit:** `git rev-parse --short HEAD`
**Date:** YYYY-MM-DD
**Tester:** 

**Flows tested:** (list which sections above you walked through)

**Music library**
- DAW:
- Root folder:
- Approx project count:

**Observations / issues**
-

---

## Enhancements noted during testing

- **Audio preview on organize card** (MM-38) — play mp3/wav exports directly from the organize card. Requires `fs:scope` permission in `capabilities/default.json`; playback via native `<audio>` + `convertFileSrc`.
