"use client";

import { useState } from "react";
import { CheckCircle2, LinkIcon, RotateCcw } from "lucide-react";
import type { FolderEntry } from "@music-manager/types";
import { useProjects, useUpdateProject } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { FolderLinkModal } from "./FolderLinkModal";
import { toast } from "sonner";

interface Props {
  entries: FolderEntry[];
}

export function FolderScanResult({ entries }: Props) {
  const { user } = useAuth();
  const { data: projects } = useProjects(user?.id);
  const updateProject = useUpdateProject();
  const [linking, setLinking] = useState<FolderEntry | null>(null);

  if (entries.length === 0) {
    return (
      <p className="text-sm text-[#555] text-center py-8">
        No sub-folders found in this directory.
      </p>
    );
  }

  async function handleRestoreLink(entry: FolderEntry, projectId: string) {
    if (!user) return;
    await updateProject.mutateAsync({
      id: projectId,
      userId: user.id,
      linked_folder_path: entry.path,
    });
    toast.success("Folder re-linked to project");
  }

  return (
    <div>
      <p className="text-xs text-[#666] mb-3">
        Found {entries.length} folder{entries.length !== 1 ? "s" : ""}
      </p>
      <div className="space-y-1">
        {entries.map((entry) => {
          const sidecarId = entry.sidecar_project_id;
          const linkedProject = sidecarId
            ? projects?.find((p) => p.id === sidecarId)
            : undefined;

          // Folder is linked and path still matches — fully in sync
          const isLinked =
            linkedProject && linkedProject.linked_folder_path === entry.path;

          // Folder has a sidecar but the project's stored path differs — needs restore
          const needsRestore =
            linkedProject && linkedProject.linked_folder_path !== entry.path;

          return (
            <div
              key={entry.path}
              className="flex items-center gap-3 bg-[#1a1a1a] border border-[#222] rounded-md px-3 py-2 group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{entry.name}</p>
                <p className="text-xs font-mono text-[#555] truncate">
                  {entry.path}
                </p>
              </div>

              {entry.daw_hint && (
                <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded flex-shrink-0">
                  {entry.daw_hint}
                </span>
              )}

              {isLinked && (
                <span className="flex items-center gap-1 text-xs text-green-400 flex-shrink-0">
                  <CheckCircle2 size={12} />
                  {linkedProject.title}
                </span>
              )}

              {needsRestore && (
                <button
                  onClick={() => handleRestoreLink(entry, linkedProject.id)}
                  disabled={updateProject.isPending}
                  className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 flex-shrink-0 transition-colors"
                  title={`Restore link to "${linkedProject.title}"`}
                >
                  <RotateCcw size={12} />
                  Restore link
                </button>
              )}

              {!isLinked && !needsRestore && (
                <button
                  onClick={() => setLinking(entry)}
                  className="flex items-center gap-1 text-xs text-[#555] hover:text-indigo-400 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
                >
                  <LinkIcon size={11} />
                  Link to project
                </button>
              )}
            </div>
          );
        })}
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
