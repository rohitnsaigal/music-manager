"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, FolderOpen, Pencil, Trash2, Headphones } from "lucide-react";
import { useProjects, useUpdateProject, useDeleteProject } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { useUIStore } from "@/stores/uiStore";
import { useSessionStore } from "@/stores/sessionStore";
import { StatusBadge } from "./StatusBadge";
import { PriorityIcon } from "./PriorityIcon";
import { TagPill } from "./TagPill";
import { ProjectForm } from "./ProjectForm";
import { timeAgo } from "@/lib/utils";
import { revealInFinder } from "@/lib/tauri/fs";
import { isTauri } from "@/lib/tauri/platform";

export function ProjectDetailPanel() {
  const { user } = useAuth();
  const router = useRouter();
  const { selectedProjectId, setSelectedProjectId } = useUIStore();
  const { startSession } = useSessionStore();
  const [editing, setEditing] = useState(false);
  const { data: projects } = useProjects(user?.id);
  const deleteProject = useDeleteProject();

  const project = projects?.find((p) => p.id === selectedProjectId);

  function handleStartSession() {
    if (!project) return;
    startSession(project.id);
    setSelectedProjectId(null);
    router.push("/session");
  }

  if (!project) return null;

  async function handleDelete() {
    if (!user || !confirm(`Delete "${project!.title}"?`)) return;
    await deleteProject.mutateAsync({ id: project!.id, userId: user.id });
    setSelectedProjectId(null);
  }

  return (
    <div className="fixed right-0 top-0 h-full w-[380px] bg-[#141414] border-l border-[#222] flex flex-col z-30 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#222]">
        <div className="flex items-center gap-2">
          {editing ? (
            <span className="text-xs text-indigo-400 font-medium">Editing</span>
          ) : (
            <StatusBadge status={project.status} />
          )}
        </div>
        <div className="flex items-center gap-1">
          {!editing && (
            <>
              <button
                onClick={handleStartSession}
                className="flex items-center gap-1 px-2 py-1 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 rounded-md transition-colors mr-1"
                title="Start session"
              >
                <Headphones size={12} />
                Session
              </button>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 text-[#666] hover:text-white rounded transition-colors"
                title="Edit"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 text-[#666] hover:text-red-400 rounded transition-colors"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
          <button
            onClick={() => {
              setSelectedProjectId(null);
              setEditing(false);
            }}
            className="p-1.5 text-[#666] hover:text-white rounded transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {editing ? (
          <ProjectForm
            project={project}
            onClose={() => setEditing(false)}
          />
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-white">{project.title}</h2>
              <p className="text-xs text-[#666] mt-1">
                Updated {timeAgo(project.updated_at)}
              </p>
            </div>

            {/* Metadata grid */}
            <div className="grid grid-cols-2 gap-3">
              <MetaField label="Status">
                <StatusBadge status={project.status} />
              </MetaField>
              <MetaField label="Priority">
                <PriorityIcon priority={project.priority} showLabel />
              </MetaField>
              {project.bpm && (
                <MetaField label="BPM">
                  <span className="font-mono text-sm text-white">{project.bpm}</span>
                </MetaField>
              )}
              {project.musical_key && (
                <MetaField label="Key">
                  <span className="font-mono text-sm text-white">{project.musical_key}</span>
                </MetaField>
              )}
              {project.genre && (
                <MetaField label="Genre">
                  <span className="text-sm text-white">{project.genre}</span>
                </MetaField>
              )}
              {project.daw && (
                <MetaField label="DAW">
                  <span className="text-sm text-white">{project.daw}</span>
                </MetaField>
              )}
            </div>

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <div>
                <p className="text-xs text-[#666] mb-2">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <TagPill key={tag.id} tag={tag} />
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {project.notes && (
              <div>
                <p className="text-xs text-[#666] mb-2">Notes</p>
                <p className="text-sm text-[#aaa] whitespace-pre-wrap leading-relaxed">
                  {project.notes}
                </p>
              </div>
            )}

            {/* Linked folder */}
            {project.linked_folder_path && (
              <div>
                <p className="text-xs text-[#666] mb-2">Linked Folder</p>
                <div className="flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2">
                  <FolderOpen size={14} className="text-[#666] flex-shrink-0" />
                  <span className="text-xs text-[#aaa] truncate font-mono flex-1">
                    {project.linked_folder_path}
                  </span>
                  {isTauri() && (
                    <button
                      onClick={() => revealInFinder(project.linked_folder_path!)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 flex-shrink-0"
                    >
                      Reveal
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#1e1e1e]">
              <p className="text-xs text-[#555]">
                Created {timeAgo(project.created_at)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MetaField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#1a1a1a] border border-[#222] rounded-md p-2.5">
      <p className="text-xs text-[#555] mb-1">{label}</p>
      {children}
    </div>
  );
}
