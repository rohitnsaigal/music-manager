"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/stores/uiStore";
import { useProjects } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { StatusBadge } from "@/components/projects/StatusBadge";

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setCreateDialogOpen, setSelectedProjectId } =
    useUIStore();
  const { user } = useAuth();
  const { data: projects } = useProjects(user?.id);
  const router = useRouter();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (e.key === "Escape") setCommandPaletteOpen(false);
      if (e.key === "c" && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setCreateDialogOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCommandPaletteOpen, setCreateDialogOpen]);

  if (!commandPaletteOpen) return null;

  const staticActions = [
    {
      id: "create",
      label: "Create new project",
      description: "Open the new project form",
      action: () => {
        setCommandPaletteOpen(false);
        setCreateDialogOpen(true);
      },
    },
    {
      id: "list",
      label: "Go to List view",
      action: () => {
        router.push("/projects");
        setCommandPaletteOpen(false);
      },
    },
    {
      id: "board",
      label: "Go to Board view",
      action: () => {
        router.push("/projects/board");
        setCommandPaletteOpen(false);
      },
    },
    {
      id: "settings",
      label: "Go to Settings",
      action: () => {
        router.push("/settings");
        setCommandPaletteOpen(false);
      },
    },
    {
      id: "folders",
      label: "Configure Folders",
      action: () => {
        router.push("/settings/folders");
        setCommandPaletteOpen(false);
      },
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-[540px] bg-[#141414] border border-[#2a2a2a] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#1e1e1e]">
          <p className="text-xs text-[#555] font-medium">Actions</p>
        </div>

        <div className="max-h-[360px] overflow-y-auto">
          {staticActions.map((action) => (
            <button
              key={action.id}
              onClick={action.action}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#1e1e1e] transition-colors text-left"
            >
              <span className="text-sm text-[#e8e8e8]">{action.label}</span>
            </button>
          ))}

          {projects && projects.length > 0 && (
            <>
              <div className="px-4 py-2 border-t border-[#1e1e1e]">
                <p className="text-xs text-[#555] font-medium">Projects</p>
              </div>
              {projects.slice(0, 8).map((project) => (
                <button
                  key={project.id}
                  onClick={() => {
                    setSelectedProjectId(project.id);
                    setCommandPaletteOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#1e1e1e] transition-colors"
                >
                  <StatusBadge status={project.status} />
                  <span className="text-sm text-[#e8e8e8] truncate">{project.title}</span>
                </button>
              ))}
            </>
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#1e1e1e] flex items-center gap-3">
          <span className="text-xs text-[#555]">Esc to close</span>
          <span className="text-xs text-[#555]">↑↓ to navigate</span>
        </div>
      </div>
    </div>
  );
}
