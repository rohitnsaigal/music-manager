import { create } from "zustand";

interface SessionState {
  projectId: string | null;
  startedAt: number | null;
  goalTag: string;
  startSession: (projectId: string, goalTag?: string) => void;
  endSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  projectId: null,
  startedAt: null,
  goalTag: "",
  startSession: (projectId, goalTag = "") =>
    set({ projectId, startedAt: Date.now(), goalTag }),
  endSession: () => set({ projectId: null, startedAt: null, goalTag: "" }),
}));
