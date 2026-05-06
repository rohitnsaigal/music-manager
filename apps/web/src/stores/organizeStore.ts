import { create } from "zustand";
import type { FolderEntry, ProjectStatus } from "@music-manager/types";

export type Decision = ProjectStatus | "skip";

export interface OrganizeEntry {
  entry: FolderEntry;
  decision: Decision | null;
  suggestedStage: ProjectStatus;
}

interface OrganizeState {
  rootPath: string;
  entries: OrganizeEntry[];
  currentIndex: number;
  isComplete: boolean;

  // Actions
  startSession: (rootPath: string, entries: OrganizeEntry[]) => void;
  decide: (decision: Decision) => void;
  goBack: () => void;
  reset: () => void;
}

export const useOrganizeStore = create<OrganizeState>((set, get) => ({
  rootPath: "",
  entries: [],
  currentIndex: 0,
  isComplete: false,

  startSession: (rootPath, entries) =>
    set({ rootPath, entries, currentIndex: 0, isComplete: false }),

  decide: (decision) => {
    const { entries, currentIndex } = get();
    const updated = entries.map((e, i) =>
      i === currentIndex ? { ...e, decision } : e
    );
    const nextIndex = currentIndex + 1;
    set({
      entries: updated,
      currentIndex: nextIndex,
      isComplete: nextIndex >= entries.length,
    });
  },

  goBack: () => {
    const { currentIndex } = get();
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1, isComplete: false });
    }
  },

  reset: () => set({ rootPath: "", entries: [], currentIndex: 0, isComplete: false }),
}));
