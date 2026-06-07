# ADR 0001: Project folder identity via sidecar file

**Status:** Accepted  
**Date:** 2026-06-06  
**Branch:** rohitnsaigal/mm-8-folder-scan-link-sidecar

---

## Context

When a user links an Ableton project folder to a Music Manager project, we store the absolute path in `projects.linked_folder_path`. This works until the folder is moved or renamed — at that point the link silently breaks and the user has to re-link manually.

The ideal fix is a stable identifier embedded in or alongside the folder that survives moves. We investigated whether the `.als` file itself could serve as that anchor.

### Why the `.als` file can't be the identifier

We inspected five real `.als` files across three Ableton versions (10, 11, 12):

| Field | What it is | Stable across saves? | Unique per project? |
|---|---|---|---|
| `Revision` | SHA of the Ableton *app* build | ✓ | ✗ — identical for all projects made with the same Live version |
| `NextPointeeId` | Counter incremented when adding tracks/clips/devices | ✗ | Roughly, but changes every session |
| `OverwriteProtectionNumber` | Increments on every save | ✗ | No — two unrelated projects had the same value |

There is no UUID or stable project identity in the `.als` XML format. Ableton has never documented one.

---

## Decision

Write a `.music-manager` sidecar file into the project folder when a link is created:

```
My Beat Project/
  My Beat.als
  Samples/
  .music-manager        ← {"project_id": "550e8400-e29b-..."}
```

The scanner reads this file during every scan and surfaces `sidecar_project_id` on the `FolderEntry`. The UI uses this to show link status and offer one-click restore when the folder has moved.

---

## Consequences

**Good:**
- Survives folder moves and renames — the sidecar travels with the folder
- Survives saves — we never touch the `.als`
- Ableton ignores unknown files in project folders
- Auto-relink on rescan requires zero user input

**Watch out for:**
- Users who manually delete `.music-manager` lose the auto-relink benefit (graceful fallback: row shows "Link to project" as normal)
- Cloud sync tools (Dropbox, iCloud Drive) will sync the sidecar, which is desirable — but if two machines link the same folder to *different* project UUIDs, the last write wins
- The sidecar file name `.music-manager` should be treated as a reserved name — don't reuse it for other purposes without a versioned schema

---

## Alternatives considered

**Fingerprinting `.als` metadata at link time**  
Combine `NextPointeeId` + folder creation date + initial BPM as a fingerprint. Rejected: `NextPointeeId` changes every time a track or device is added, so the fingerprint drifts. Not reliable after a single real session.

**Relying purely on folder name**  
Match on folder name during rescan. Rejected: producers routinely rename folders ("rough mix v2", "final", etc.) and have multiple projects with similar names.

**Writing a UUID into the `.als` XML**  
Modify the `.als` file to embed our UUID in a custom XML attribute or comment. Rejected: Ableton may reject modified files or strip unknown attributes on next save. Risk of data loss is too high.
