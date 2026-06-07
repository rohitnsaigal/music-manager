"use client";

import { useState } from "react";
import { Plus, LayoutList, Columns3, Music } from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { useUIStore } from "@/stores/uiStore";
import { ProjectListView } from "@/components/projects/ProjectListView";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

function ProjectListSkeleton() {
  const widths = [160, 220, 145, 200, 175, 190];
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-[#1e1e1e]">
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-6" />
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2">Title</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-32">Status</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-20 font-mono">BPM</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-24 font-mono">Key</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-28">Genre</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-28">DAW</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2">Tags</th>
            <th className="text-left text-xs text-[#555] font-medium px-4 py-2 w-28">Updated</th>
          </tr>
        </thead>
        <tbody>
          {widths.map((w, i) => (
            <tr key={i} className="border-b border-[#181818] h-10">
              <td className="px-4 py-0">
                <Skeleton className="w-3 h-3 rounded-full bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-3 bg-[#252525]" style={{ width: w }} />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-5 w-20 rounded-full bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-3 w-8 bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-3 w-12 bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-3 w-16 bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-3 w-14 bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-4 w-12 rounded-full bg-[#252525]" />
              </td>
              <td className="px-4 py-0">
                <Skeleton className="h-3 w-14 bg-[#252525]" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyProjectsState({ onCreateProject }: { onCreateProject: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="w-12 h-12 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center">
        <Music size={20} className="text-[#555]" />
      </div>
      <div className="text-center">
        <p className="text-sm text-[#aaa] mb-1">No projects yet</p>
        <p className="text-xs text-[#555]">Start tracking your first music project</p>
      </div>
      <button
        onClick={onCreateProject}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-md transition-colors"
      >
        <Plus size={13} />
        Create first project
      </button>
    </div>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const { data: projects, isLoading } = useProjects(user?.id);
  const { createDialogOpen, setCreateDialogOpen } = useUIStore();
  const [search, setSearch] = useState("");

  const filtered = (projects ?? []).filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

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
              className="p-1.5 rounded text-white bg-[#1e1e1e]"
              title="List view"
            >
              <LayoutList size={13} />
            </Link>
            <Link
              href="/projects/board"
              className="p-1.5 rounded text-[#555] hover:text-white transition-colors"
              title="Board view"
            >
              <Columns3 size={13} />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects…"
            className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-1 text-xs text-white placeholder-[#555] focus:outline-none focus:border-indigo-500 w-40"
          />
          <button
            onClick={() => setCreateDialogOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-md transition-colors"
          >
            <Plus size={13} />
            New project
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <ProjectListSkeleton />
        ) : !projects?.length ? (
          <EmptyProjectsState onCreateProject={() => setCreateDialogOpen(true)} />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-[#555]">
            <p className="text-sm">No projects match &quot;{search}&quot;</p>
            <button
              onClick={() => setSearch("")}
              className="text-xs text-indigo-400 hover:text-indigo-300 mt-2"
            >
              Clear filter
            </button>
          </div>
        ) : (
          <ProjectListView projects={filtered} />
        )}
      </div>

      {/* Create dialog */}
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
