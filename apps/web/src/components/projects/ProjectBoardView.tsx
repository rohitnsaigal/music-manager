"use client";

import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import type { Project, ProjectStatus } from "@music-manager/types";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from "@music-manager/types";
import { useUpdateProject } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { useUIStore } from "@/stores/uiStore";
import { PriorityIcon } from "./PriorityIcon";
import { TagPill } from "./TagPill";
import { cn } from "@/lib/utils";

interface Props {
  projects: Project[];
}

export function ProjectBoardView({ projects }: Props) {
  const { user } = useAuth();
  const updateProject = useUpdateProject();
  const { setSelectedProjectId } = useUIStore();

  function onDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;
    if (!destination || !user) return;
    // No-op: dropped in same column
    if (source.droppableId === destination.droppableId) return;

    const newStatus = destination.droppableId as ProjectStatus;
    updateProject.mutate({ id: draggableId, userId: user.id, status: newStatus });
  }

  const byStatus = (status: ProjectStatus) =>
    projects.filter((p) => p.status === status);

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-3 overflow-x-auto h-full pb-4 px-4">
        {PROJECT_STATUSES.map((status) => {
          const cols = byStatus(status);
          const color = PROJECT_STATUS_COLORS[status];
          return (
            <div key={status} className="flex-shrink-0 w-[240px] flex flex-col">
              {/* Column header */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs font-medium text-[#aaa]">
                  {PROJECT_STATUS_LABELS[status]}
                </span>
                <span className="text-xs text-[#555] ml-auto">{cols.length}</span>
              </div>

              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      "flex-1 flex flex-col gap-2 rounded-lg p-2 min-h-[80px] transition-colors",
                      snapshot.isDraggingOver ? "bg-[#1a1a1a]" : "bg-transparent"
                    )}
                  >
                    {cols.length === 0 && !snapshot.isDraggingOver && (
                      <div className="flex items-center justify-center h-10 rounded border border-dashed border-[#222]">
                        <span className="text-xs text-[#333]">Empty</span>
                      </div>
                    )}
                    {cols.map((project, index) => (
                      <Draggable
                        key={project.id}
                        draggableId={project.id}
                        index={index}
                      >
                        {(prov, snap) => (
                          <div
                            ref={prov.innerRef}
                            {...prov.draggableProps}
                            {...prov.dragHandleProps}
                            onClick={() => setSelectedProjectId(project.id)}
                            className={cn(
                              "bg-[#1a1a1a] border border-[#242424] rounded-lg p-3 cursor-pointer transition-all",
                              snap.isDragging
                                ? "shadow-2xl border-indigo-500/30 rotate-1"
                                : "hover:border-[#333]"
                            )}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <p className="text-sm text-white font-medium leading-snug">
                                {project.title}
                              </p>
                              <PriorityIcon priority={project.priority} />
                            </div>

                            <div className="flex flex-wrap gap-1 mb-2">
                              {project.bpm && (
                                <span className="text-xs font-mono text-[#666]">
                                  {project.bpm} BPM
                                </span>
                              )}
                              {project.musical_key && (
                                <span className="text-xs font-mono text-[#666]">
                                  · {project.musical_key}
                                </span>
                              )}
                            </div>

                            {project.tags && project.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {project.tags.slice(0, 3).map((tag) => (
                                  <TagPill key={tag.id} tag={tag} />
                                ))}
                              </div>
                            )}

                            {project.daw && (
                              <p className="text-xs text-[#555] mt-2">
                                {project.daw}
                              </p>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
