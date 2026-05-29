import { describe, it, expect, beforeEach } from "vitest";
import { useOrganizeStore } from "./organizeStore";
import type { OrganizeEntry } from "./organizeStore";
import type { FolderEntry } from "@music-manager/types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeFolderEntry(overrides: Partial<FolderEntry> = {}): FolderEntry {
  return {
    name: "My Beat",
    path: "/music/my-beat",
    daw_hint: "Ableton",
    last_modified: 1_700_000_000,
    size_bytes: 10_000_000,
    audio_file_count: 3,
    has_session_file: true,
    sub_folder_count: 1,
    total_file_count: 10,
    ...overrides,
  };
}

function makeEntry(overrides: Partial<OrganizeEntry> = {}): OrganizeEntry {
  return {
    entry: makeFolderEntry(),
    decision: null,
    suggestedStage: "beat",
    ...overrides,
  };
}

function getStore() {
  return useOrganizeStore.getState();
}

beforeEach(() => {
  // Reset store to clean state before every test
  useOrganizeStore.getState().reset();
});

// ---------------------------------------------------------------------------
// startSession
// ---------------------------------------------------------------------------

describe("startSession", () => {
  it("sets entries and resets index and completion flag", () => {
    const entries = [makeEntry(), makeEntry()];
    getStore().startSession("/music", entries);

    const state = getStore();
    expect(state.rootPath).toBe("/music");
    expect(state.entries).toHaveLength(2);
    expect(state.currentIndex).toBe(0);
    expect(state.isComplete).toBe(false);
  });

  it("replaces any previous session", () => {
    getStore().startSession("/old", [makeEntry(), makeEntry()]);
    getStore().startSession("/new", [makeEntry()]);

    const state = getStore();
    expect(state.rootPath).toBe("/new");
    expect(state.entries).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// decide
// ---------------------------------------------------------------------------

describe("decide", () => {
  it("records the decision on the current entry and advances index", () => {
    getStore().startSession("/music", [makeEntry(), makeEntry()]);
    getStore().decide("beat");

    const state = getStore();
    expect(state.entries[0].decision).toBe("beat");
    expect(state.currentIndex).toBe(1);
    expect(state.isComplete).toBe(false);
  });

  it("marks isComplete when deciding on the last entry", () => {
    getStore().startSession("/music", [makeEntry()]);
    getStore().decide("song");

    expect(getStore().isComplete).toBe(true);
  });

  it("records 'skip' as a valid decision", () => {
    getStore().startSession("/music", [makeEntry(), makeEntry()]);
    getStore().decide("skip");

    expect(getStore().entries[0].decision).toBe("skip");
    expect(getStore().currentIndex).toBe(1);
  });

  it("does not mutate other entries when deciding", () => {
    const entries = [makeEntry(), makeEntry(), makeEntry()];
    getStore().startSession("/music", entries);
    getStore().decide("mixing");

    const state = getStore();
    expect(state.entries[1].decision).toBeNull();
    expect(state.entries[2].decision).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// goBack
// ---------------------------------------------------------------------------

describe("goBack", () => {
  it("decrements currentIndex", () => {
    getStore().startSession("/music", [makeEntry(), makeEntry()]);
    getStore().decide("beat");
    getStore().goBack();

    expect(getStore().currentIndex).toBe(0);
  });

  it("clears isComplete when going back from the completion screen", () => {
    getStore().startSession("/music", [makeEntry()]);
    getStore().decide("beat");
    expect(getStore().isComplete).toBe(true);

    getStore().goBack();
    expect(getStore().isComplete).toBe(false);
    expect(getStore().currentIndex).toBe(0);
  });

  it("does nothing when already at the first entry", () => {
    getStore().startSession("/music", [makeEntry(), makeEntry()]);
    getStore().goBack(); // no-op

    expect(getStore().currentIndex).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// reset
// ---------------------------------------------------------------------------

describe("reset", () => {
  it("clears all state", () => {
    getStore().startSession("/music", [makeEntry()]);
    getStore().decide("beat");
    getStore().reset();

    const state = getStore();
    expect(state.rootPath).toBe("");
    expect(state.entries).toHaveLength(0);
    expect(state.currentIndex).toBe(0);
    expect(state.isComplete).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// full flow
// ---------------------------------------------------------------------------

describe("full session flow", () => {
  it("processes all entries, then completes", () => {
    const entries = [makeEntry(), makeEntry(), makeEntry()];
    getStore().startSession("/music", entries);

    getStore().decide("idea");
    getStore().decide("skip");
    getStore().decide("mixing");

    const state = getStore();
    expect(state.isComplete).toBe(true);
    expect(state.entries[0].decision).toBe("idea");
    expect(state.entries[1].decision).toBe("skip");
    expect(state.entries[2].decision).toBe("mixing");
  });

  it("counts assigned (non-skip) entries correctly", () => {
    const entries = [makeEntry(), makeEntry(), makeEntry()];
    getStore().startSession("/music", entries);

    getStore().decide("beat");
    getStore().decide("skip");
    getStore().decide("song");

    const assigned = getStore().entries.filter(
      (e) => e.decision && e.decision !== "skip"
    );
    expect(assigned).toHaveLength(2);
  });
});
