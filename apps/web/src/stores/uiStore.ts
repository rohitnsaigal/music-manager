import { create } from "zustand";

type View = "list" | "board";

interface UIState {
  activeView: View;
  setActiveView: (view: View) => void;
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  createDialogOpen: boolean;
  setCreateDialogOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeView: "list",
  setActiveView: (activeView) => set({ activeView }),
  selectedProjectId: null,
  setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),
  commandPaletteOpen: false,
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  createDialogOpen: false,
  setCreateDialogOpen: (createDialogOpen) => set({ createDialogOpen }),
}));
