"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@music-manager/types";
import { StatusBadge } from "./StatusBadge";
import { PriorityIcon } from "./PriorityIcon";
import { TagPill } from "./TagPill";
import { useUIStore } from "@/stores/uiStore";
import { cn, timeAgo } from "@/lib/utils";

interface Props {
  projects: Project[];
}

export function ProjectListView({ projects }: Props) {
  const { selectedProjectId, setSelectedProjectId } = useUIStore();
  const selectedRef = useRef<HTMLTableRowElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!projects.length) return;
      const idx = projects.findIndex((p) => p.id === selectedProjectId);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = projects[Math.min(idx + 1, projects.length - 1)];
        setSelectedProjectId(next.id);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = projects[Math.max(idx - 1, 0)];
        setSelectedProjectId(prev.id);
      } else if (e.key === "Escape") {
        setSelectedProjectId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projects, selectedProjectId, setSelectedProjectId]);

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-[#555]">
        <p className="text-sm mb-1">No projects yet</p>
        <p className="text-xs">Press C to create your first project</p>
      </div>
    );
  }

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
          {projects.map((project) => {
            const isSelected = project.id === selectedProjectId;
            return (
              <tr
                key={project.id}
                ref={isSelected ? selectedRef : null}
                onClick={() =>
                  setSelectedProjectId(isSelected ? null : project.id)
                }
                className={cn(
                  "border-b border-[#181818] cursor-pointer transition-colors h-10",
                  isSelected
                    ? "bg-indigo-500/10"
                    : "hover:bg-[#161616]"
                )}
              >
                <td className="px-4 py-0">
                  <PriorityIcon priority={project.priority} />
                </td>
                <td className="px-4 py-0">
                  <span className="text-[#e8e8e8] font-medium truncate max-w-[200px] block">
                    {project.title}
                  </span>
                </td>
                <td className="px-4 py-0">
                  <StatusBadge status={project.status} />
                </td>
                <td className="px-4 py-0 font-mono text-[#aaa]">
                  {project.bpm ?? "—"}
                </td>
                <td className="px-4 py-0 font-mono text-[#aaa]">
                  {project.musical_key ?? "—"}
                </td>
                <td className="px-4 py-0 text-[#aaa]">{project.genre ?? "—"}</td>
                <td className="px-4 py-0 text-[#aaa]">{project.daw ?? "—"}</td>
                <td className="px-4 py-0">
                  <div className="flex gap-1 flex-wrap">
                    {project.tags?.slice(0, 2).map((tag) => (
                      <TagPill key={tag.id} tag={tag} />
                    ))}
                    {(project.tags?.length ?? 0) > 2 && (
                      <span className="text-xs text-[#555]">
                        +{project.tags!.length - 2}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-0 text-[#555] text-xs whitespace-nowrap">
                  {timeAgo(project.updated_at)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
