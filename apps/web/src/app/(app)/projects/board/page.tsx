"use client";

import { LayoutList, Columns3, Plus } from "lucide-react";
import Link from "next/link";
import { useProjects } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { useUIStore } from "@/stores/uiStore";
import { ProjectBoardView } from "@/components/projects/ProjectBoardView";
import { ProjectForm } from "@/components/projects/ProjectForm";

export default function BoardPage() {
  const { user } = useAuth();
  const { data: projects, isLoading } = useProjects(user?.id);
  const { createDialogOpen, setCreateDialogOpen } = useUIStore();

  return (
    <div className="flex flex-col h-full">
      {/* Topbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1a1a] flex-shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-medium text-white">Projects</h1>
          <span className="text-xs text-[#555]">{projects?.length ?? 0}</span>

          <div className="flex items-center gap-0.5 ml-2">
            <Link
              href="/projects"
              className="p-1.5 rounded text-[#555] hover:text-white transition-colors"
              title="List view"
            >
              <LayoutList size={13} />
            </Link>
            <Link
              href="/projects/board"
              className="p-1.5 rounded text-white bg-[#1e1e1e]"
              title="Board view"
            >
              <Columns3 size={13} />
            </Link>
          </div>
        </div>

        <button
          onClick={() => setCreateDialogOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-md transition-colors"
        >
          <Plus size={13} />
          New project
        </button>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-auto pt-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        ) : (
          <ProjectBoardView projects={projects ?? []} />
        )}
      </div>

      {createDialogOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center"
          onClick={() => setCreateDialogOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60" />
          <div
            className="relative bg-[#141414] border border-[#2a2a2a] rounded-xl p-6 w-full max-w-[480px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-sm font-semibold text-white mb-4">New project</h2>
            <ProjectForm onClose={() => setCreateDialogOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
