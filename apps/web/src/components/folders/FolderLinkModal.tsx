"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { FolderEntry } from "@music-manager/types";
import { useProjects, useUpdateProject } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { writeProjectLink } from "@/lib/tauri/fs";
import { isTauri } from "@/lib/tauri/platform";
import { toast } from "sonner";

interface Props {
  folder: FolderEntry;
  onClose: () => void;
}

export function FolderLinkModal({ folder, onClose }: Props) {
  const { user } = useAuth();
  const { data: projects } = useProjects(user?.id);
  const updateProject = useUpdateProject();
  const [selectedId, setSelectedId] = useState("");

  async function handleLink() {
    if (!user || !selectedId) return;
    await updateProject.mutateAsync({
      id: selectedId,
      userId: user.id,
      linked_folder_path: folder.path,
    });
    // Write sidecar so the folder can be auto-relinked even if moved
    if (isTauri()) {
      await writeProjectLink(folder.path, selectedId).catch(() => {
        // Non-fatal — link still works, just no sidecar
      });
    }
    toast.success("Folder linked to project");
    onClose();
  }

  const inputClass =
    "w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div
        className="relative bg-[#141414] border border-[#2a2a2a] rounded-xl p-6 w-full max-w-[400px] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Link folder to project</h2>
          <button onClick={onClose} className="text-[#666] hover:text-white">
            <X size={14} />
          </button>
        </div>

        <p className="text-xs font-mono text-[#666] bg-[#1a1a1a] px-3 py-2 rounded-md mb-4 truncate">
          {folder.path}
        </p>

        <div className="mb-4">
          <label className="block text-xs text-[#666] mb-1">Select project</label>
          <select
            className={inputClass}
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">Choose a project…</option>
            {(projects ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm text-[#888] hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleLink}
            disabled={!selectedId}
            className="px-4 py-1.5 text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-md transition-colors"
          >
            Link folder
          </button>
        </div>
      </div>
    </div>
  );
}
