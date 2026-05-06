# Linear Setup

Linear doesn't have a CLI, so this is a manual setup guide + a ready-to-paste issue list.

---

## Workspace Setup

1. Create a new team at [linear.app](https://linear.app) — name it **Music Manager** (or your studio name)
2. Create a project: **Music Manager MVP**
3. Set workflow states: **Backlog → Todo → In Progress → In Review → Done**
4. Connect GitHub: Settings → Integrations → GitHub → connect the `music-manager` repo
   - Enable: auto-close issues on PR merge, branch name format `{issue-id}-{title}`

---

## Initial Issues

Paste these into Linear (one issue per line in the quick-create box, or use the CSV import).

### MVP — Must finish before shipping

```
Fix: verify magic link end-to-end (email → callback → /projects redirect)
Fix: keyboard navigation on project list (↑↓ to move, Enter to open detail, Escape to close)
Fix: drag-and-drop on board view updates status + optimistic rollback on error
Feature: folder scan → link to project → "Reveal in Finder" full flow
Feature: organize flow end-to-end (scan → card swipe → bulk create projects)
Fix: project detail panel — all fields inline-editable and persisted
Fix: empty state on /projects page with CTA to create first project
Fix: skeleton loading states on project list and board
```

### Post-MVP Backlog

```
Feature: tag create and assign flow in project detail
Feature: collaborator management UI (add/remove/edit roles)
Feature: client-side search and filter bar on project list
Feature: settings page — default DAW, theme toggle, account info
Feature: web deployment to Vercel (already static export compatible)
Feature: Dropbox integration — sync linked folder paths
Feature: Google Drive integration
Feature: mobile app (Expo + same Supabase backend)
Feature: DAW plugin inventory tracker
Feature: sample pack / sound library management
Improvement: command palette — add filter by status, filter by DAW
Improvement: project list — sortable columns
Improvement: board — card counts per column, collapse columns
```

---

## Suggested Cycle Structure

- **Cycle length**: 2 weeks
- **Cycle 1**: All MVP issues above
- **Cycle 2**: Tags, collaborators, settings, empty states
- **Cycle 3**: Web deployment + first public release

---

## Linear + GitHub Workflow

Once the integration is active:

- Branch names: `{issue-id}-short-description` (e.g., `eng-12-drag-drop-board`)
- PR titles: start with the issue ID (e.g., `ENG-12: Fix drag-and-drop board`)
- Linear auto-closes the issue when the PR merges to `main`
- Mention `ENG-12` in commit messages to link them in the issue timeline
