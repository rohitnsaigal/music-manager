"use client";

import { FolderOpen } from "lucide-react";
import { isTauri } from "@/lib/tauri/platform";

interface Props {
  onPick: () => void;
  loading: boolean;
  rootPath: string | null;
}

export function FolderPicker({ onPick, loading, rootPath }: Props) {
  if (!isTauri()) {
    return (
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 text-center">
        <p className="text-sm text-[#666]">
          Folder scanning is only available in the desktop app.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rootPath && (
        <div className="flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2">
          <FolderOpen size={14} className="text-[#666]" />
          <span className="text-xs font-mono text-[#aaa] truncate">{rootPath}</span>
        </div>
      )}
      <button
        onClick={onPick}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] hover:border-indigo-500/50 rounded-lg text-sm text-white transition-colors disabled:opacity-50"
      >
        <FolderOpen size={15} className="text-indigo-400" />
        {loading
          ? "Scanning…"
          : rootPath
          ? "Change folder"
          : "Choose DAW projects folder"}
      </button>
    </div>
  );
}
