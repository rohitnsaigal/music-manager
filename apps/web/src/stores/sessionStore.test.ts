import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { useSessionStore } from "./sessionStore";

function getStore() {
  return useSessionStore.getState();
}

beforeEach(() => {
  useSessionStore.getState().endSession();
});

afterEach(() => {
  vi.useRealTimers();
});

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

describe("initial state", () => {
  it("has no active session", () => {
    const state = getStore();
    expect(state.projectId).toBeNull();
    expect(state.startedAt).toBeNull();
    expect(state.goalTag).toBe("");
  });
});

// ---------------------------------------------------------------------------
// startSession
// ---------------------------------------------------------------------------

describe("startSession", () => {
  it("sets projectId", () => {
    getStore().startSession("project-abc");
    expect(getStore().projectId).toBe("project-abc");
  });

  it("records startedAt as a timestamp close to now", () => {
    const before = Date.now();
    getStore().startSession("project-abc");
    const after = Date.now();

    const { startedAt } = getStore();
    expect(startedAt).not.toBeNull();
    expect(startedAt!).toBeGreaterThanOrEqual(before);
    expect(startedAt!).toBeLessThanOrEqual(after);
  });

  it("stores goalTag when provided", () => {
    getStore().startSession("project-abc", "finishing vocals");
    expect(getStore().goalTag).toBe("finishing vocals");
  });

  it("defaults goalTag to empty string when omitted", () => {
    getStore().startSession("project-abc");
    expect(getStore().goalTag).toBe("");
  });

  it("replaces an existing session", () => {
    getStore().startSession("project-old", "mixing");
    getStore().startSession("project-new", "writing topline");

    const state = getStore();
    expect(state.projectId).toBe("project-new");
    expect(state.goalTag).toBe("writing topline");
  });

  it("uses a frozen timestamp when called at a specific time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-03T12:00:00Z"));

    getStore().startSession("project-abc");
    expect(getStore().startedAt).toBe(new Date("2026-06-03T12:00:00Z").getTime());
  });
});

// ---------------------------------------------------------------------------
// endSession
// ---------------------------------------------------------------------------

describe("endSession", () => {
  it("clears projectId, startedAt, and goalTag", () => {
    getStore().startSession("project-abc", "mixing");
    getStore().endSession();

    const state = getStore();
    expect(state.projectId).toBeNull();
    expect(state.startedAt).toBeNull();
    expect(state.goalTag).toBe("");
  });

  it("is a no-op when no session is active", () => {
    expect(() => getStore().endSession()).not.toThrow();
    expect(getStore().projectId).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Full flow
// ---------------------------------------------------------------------------

describe("full session lifecycle", () => {
  it("start → check → end → check", () => {
    expect(getStore().projectId).toBeNull();

    getStore().startSession("project-xyz", "beat making");
    expect(getStore().projectId).toBe("project-xyz");
    expect(getStore().goalTag).toBe("beat making");
    expect(getStore().startedAt).not.toBeNull();

    getStore().endSession();
    expect(getStore().projectId).toBeNull();
    expect(getStore().startedAt).toBeNull();
    expect(getStore().goalTag).toBe("");
  });
});
