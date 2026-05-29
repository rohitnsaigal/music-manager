# Manual Testing Log

Each entry is one test run. Add a new section each time you test, filling in what applies. Steps taken is the most important part — be specific enough that you could reproduce the exact scenario later.

---

## Template

### Run: [short description, e.g. "Ableton library, 40 projects"]

**Branch:** `mm-9-organize-flow`  
**App version / commit:** `git rev-parse --short HEAD`  
**Date:** YYYY-MM-DD  

**Music library**
- DAW: (Ableton / Logic / FL / mixed)
- Root folder: (path or alias, e.g. "~/Music/Ableton Projects")
- Approx project count: 
- Folder structure notes: (e.g. nested subfolders, sample packs mixed in, large project sizes)

**Steps taken**
1. 
2. 
3. 

**Observations / issues**
- 

---

## Runs

## Future enhancements (noted during testing)

- **Audio preview on card** — play mp3/wav exports directly from the organize card to aid stage decision. Requires adding `fs:scope` permission to `apps/desktop/src-tauri/capabilities/default.json` so the WebView can read local files via `convertFileSrc`. Playback itself is a native `<audio>` element, no extra library needed.

<!-- Add new runs above this line, newest first -->
