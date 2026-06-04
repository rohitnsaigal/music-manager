import { describe, it, expect } from "vitest";
import { suggestStage, formatBytes } from "./analysis";
import type { FolderEntry } from "@music-manager/types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function entry(overrides: Partial<FolderEntry> = {}): FolderEntry {
  return {
    name: "Test Project",
    path: "/music/test",
    daw_hint: null,
    last_modified: 1_700_000_000,
    size_bytes: 0,
    audio_file_count: 0,
    has_session_file: false,
    sub_folder_count: 0,
    total_file_count: 0,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// suggestStage
// ---------------------------------------------------------------------------

describe("suggestStage — no session file", () => {
  it("returns 'idea' for an empty folder", () => {
    expect(suggestStage(entry())).toBe("idea");
  });

  it("returns 'idea' for a folder with ≤3 files and no audio", () => {
    expect(suggestStage(entry({ total_file_count: 3, audio_file_count: 0 }))).toBe("idea");
  });

  it("returns 'idea' for a folder with ≤4 audio files", () => {
    expect(suggestStage(entry({ audio_file_count: 4 }))).toBe("idea");
  });

  it("returns 'beat' when there are many audio files but no session", () => {
    expect(suggestStage(entry({ audio_file_count: 5 }))).toBe("beat");
  });
});

describe("suggestStage — with session file", () => {
  it("returns 'beat' for a small, simple session (≤4 audio, ≤1 subfolder, <80MB)", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          audio_file_count: 4,
          sub_folder_count: 1,
          size_bytes: 50_000_000,
        })
      )
    ).toBe("beat");
  });

  it("returns 'song' for moderate complexity (≤12 audio, ≤3 subfolders, <80MB)", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          audio_file_count: 10,
          sub_folder_count: 2,
          size_bytes: 60_000_000,
        })
      )
    ).toBe("song");
  });

  it("returns 'song' for a medium-sized session in the song range", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          audio_file_count: 12,
          sub_folder_count: 3,
          size_bytes: 200_000_000,
        })
      )
    ).toBe("song");
  });

  it("returns 'in_progress' for a medium-complexity session", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          audio_file_count: 18,
          sub_folder_count: 4,
          size_bytes: 200_000_000,
        })
      )
    ).toBe("in_progress");
  });

  it("returns 'mixing' for a large session (≥500MB)", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          size_bytes: 600_000_000,
        })
      )
    ).toBe("mixing");
  });

  it("returns 'mixing' for a session with many subfolders (>5)", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          sub_folder_count: 6,
          size_bytes: 200_000_000,
        })
      )
    ).toBe("mixing");
  });

  it("returns 'mixing' for a session with many audio files (>20)", () => {
    expect(
      suggestStage(
        entry({
          has_session_file: true,
          audio_file_count: 21,
          size_bytes: 200_000_000,
        })
      )
    ).toBe("mixing");
  });
});

// ---------------------------------------------------------------------------
// formatBytes
// ---------------------------------------------------------------------------

describe("formatBytes", () => {
  it("formats 0 bytes", () => {
    expect(formatBytes(0)).toBe("0 B");
  });

  it("formats bytes", () => {
    expect(formatBytes(512)).toBe("512 B");
  });

  it("formats kilobytes", () => {
    expect(formatBytes(1024)).toBe("1 KB");
  });

  it("formats megabytes", () => {
    expect(formatBytes(10 * 1024 * 1024)).toBe("10 MB");
  });

  it("formats gigabytes", () => {
    expect(formatBytes(2 * 1024 * 1024 * 1024)).toBe("2 GB");
  });

  it("rounds to one decimal place", () => {
    expect(formatBytes(1536)).toBe("1.5 KB");
  });
});
