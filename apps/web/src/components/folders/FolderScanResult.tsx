"use client";

import { useState } from "react";
import type { FolderEntry } from "@music-manager/types";
import { FolderLinkModal } from "./FolderLinkModal";

interface Props {
  entries: FolderEntry[];
}

export function FolderScanResult({ entries }: Props) {
  const [linking, setLinking] = useState<FolderEntry | null>(null);

  if (entries.length === 0) {
    return (
      <p className="text-sm text-[#555] text-center py-8">
        No sub-folders found in this directory.
      </p>
    );
  }

  return (
    <div>
      <p className="text-xs text-[#666] mb-3">
        Found {entries.length} folder{entries.length !== 1 ? "s" : ""}
      </p>
      <div className="space-y-1">
        {entries.map((entry) => (
          <div
            key={entry.path}
            className="flex items-center gap-3 bg-[#1a1a1a] border border-[#222] rounded-md px-3 py-2 group"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate">{entry.name}</p>
              <p className="text-xs font-mono text-[#555] truncate">{entry.path}</p>
            </div>
            {entry.daw_hint && (
              <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded flex-shrink-0">
                {entry.daw_hint}
              </span>
            )}
            <button
              onClick={() => setLinking(entry)}
              className="text-xs text-[#555] hover:text-indigo-400 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
            >
              Link to project
            </button>
          </div>
        ))}
      </div>

      {linking && (
        <FolderLinkModal
          folder={linking}
          onClose={() => setLinking(null)}
        />
      )}
    </div>
  );
}
