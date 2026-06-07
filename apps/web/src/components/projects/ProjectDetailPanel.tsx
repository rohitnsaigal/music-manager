"use client";

import { useState, useRef, useEffect } from "react";
import { X, FolderOpen, Trash2 } from "lucide-react";
import { useProjects, useUpdateProject, useDeleteProject } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { useUIStore } from "@/stores/uiStore";
import { StatusBadge } from "./StatusBadge";
import { PriorityIcon } from "./PriorityIcon";
import { TagPill } from "./TagPill";
import { timeAgo } from "@/lib/utils";
import { revealInFinder } from "@/lib/tauri/fs";
import { isTauri } from "@/lib/tauri/platform";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  PROJECT_PRIORITIES,
  DAWS,
} from "@music-manager/types";
import type { Project, ProjectStatus, ProjectPriority } from "@music-manager/types";

function InlineTextField({
  value,
  onSave,
  placeholder,
  type = "text",
  className = "",
}: {
  value: string | number | null | undefined;
  onSave: (val: string | number | null) => void;
  placeholder?: string;
  type?: "text" | "number";
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value == null ? "" : String(value));
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  function handleSave() {
    const v =
      type === "number"
        ? draft === ""
          ? null
          : Number(draft)
        : draft.trim() || null;
    onSave(v);
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        ref={ref}
        type={type}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={handleSave}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSave();
          if (e.key === "Escape") {
            setDraft(value == null ? "" : String(value));
            setEditing(false);
          }
        }}
        className={`bg-[#1a1a1a] border border-indigo-500/70 rounded px-2 py-0.5 text-white w-full focus:outline-none ${className}`}
      />
    );
  }

  return (
    <span
      title="Click to edit"
      onClick={() => {
        setDraft(value == null ? "" : String(value));
        setEditing(true);
      }}
      className={`cursor-text block rounded px-1 -mx-1 py-0.5 hover:bg-[#1e1e1e] transition-colors ${
        value == null || value === "" ? "text-[#555]" : ""
      } ${className}`}
    >
      {value ?? placeholder ?? "—"}
    </span>
  );
}

function InlineTextareaField({
  value,
  onSave,
  placeholder,
}: {
  value: string | null | undefined;
  onSave: (val: string | null) => void;
  placeholder?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  function handleSave() {
    onSave(draft.trim() || null);
    setEditing(false);
  }

  if (editing) {
    return (
      <textarea
        ref={ref}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={handleSave}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setDraft(value ?? "");
            setEditing(false);
          }
        }}
        rows={4}
        className="bg-[#1a1a1a] border border-indigo-500/70 rounded px-2 py-1.5 text-sm text-[#aaa] w-full focus:outline-none resize-none"
      />
    );
  }

  return (
    <p
      title="Click to edit"
      onClick={() => {
        setDraft(value ?? "");
        setEditing(true);
      }}
      className={`text-sm leading-relaxed cursor-text rounded p-1 -m-1 hover:bg-[#1e1e1e] transition-colors min-h-[2.5rem] ${
        value ? "text-[#aaa] whitespace-pre-wrap" : "text-[#555]"
      }`}
    >
      {value || placeholder}
    </p>
  );
}

function InlineSelectField<T extends string>({
  value,
  options,
  onSave,
  renderValue,
}: {
  value: T;
  options: { value: T; label: string }[];
  onSave: (val: T) => void;
  renderValue?: (val: T) => React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  if (editing) {
    return (
      <select
        ref={ref}
        defaultValue={value}
        onChange={(e) => {
          onSave(e.target.value as T);
          setEditing(false);
        }}
        onBlur={() => setEditing(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setEditing(false);
        }}
        className="bg-[#1a1a1a] border border-indigo-500/70 rounded px-2 py-0.5 text-sm text-white w-full focus:outline-none cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div
      title="Click to edit"
      onClick={() => setEditing(true)}
      className="cursor-pointer rounded px-1 -mx-1 py-0.5 hover:bg-[#1e1e1e] transition-colors"
    >
      {renderValue ? renderValue(value) : <span className="text-sm text-white">{value}</span>}
    </div>
  );
}

export function ProjectDetailPanel() {
  const { user } = useAuth();
  const { selectedProjectId, setSelectedProjectId } = useUIStore();
  const { data: projects } = useProjects(user?.id);
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const project = projects?.find((p) => p.id === selectedProjectId);

  if (!project) return null;

  function save(
    update: Partial<Omit<Project, "id" | "user_id" | "created_at" | "updated_at">>
  ) {
    if (!user) return;
    updateProject.mutate({ id: project!.id, userId: user.id, ...update });
  }

  async function handleDelete() {
    if (!user || !confirm(`Delete "${project!.title}"?`)) return;
    await deleteProject.mutateAsync({ id: project!.id, userId: user.id });
    setSelectedProjectId(null);
  }

  return (
    <div className="fixed right-0 top-0 h-full w-[380px] bg-[#141414] border-l border-[#222] flex flex-col z-30 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#222]">
        <InlineSelectField<ProjectStatus>
          value={project.status}
          options={PROJECT_STATUSES.map((s) => ({
            value: s,
            label: PROJECT_STATUS_LABELS[s],
          }))}
          onSave={(val) => save({ status: val })}
          renderValue={(val) => <StatusBadge status={val} />}
        />
        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            className="p-1.5 text-[#666] hover:text-red-400 rounded transition-colors"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={() => setSelectedProjectId(null)}
            className="p-1.5 text-[#666] hover:text-white rounded transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Title */}
        <div>
          <InlineTextField
            value={project.title}
            onSave={(val) => { if (val) save({ title: String(val) }); }}
            placeholder="Untitled"
            className="text-lg font-semibold"
          />
          <p className="text-xs text-[#666] mt-1">
            Updated {timeAgo(project.updated_at)}
          </p>
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 gap-3">
          <MetaField label="Priority">
            <InlineSelectField<ProjectPriority>
              value={project.priority}
              options={PROJECT_PRIORITIES.map((p) => ({
                value: p,
                label: p.charAt(0).toUpperCase() + p.slice(1),
              }))}
              onSave={(val) => save({ priority: val })}
              renderValue={(val) => <PriorityIcon priority={val} showLabel />}
            />
          </MetaField>
          <MetaField label="BPM">
            <InlineTextField
              value={project.bpm}
              onSave={(val) => save({ bpm: val as number | null })}
              placeholder="—"
              type="number"
              className="font-mono text-sm"
            />
          </MetaField>
          <MetaField label="Key">
            <InlineTextField
              value={project.musical_key}
              onSave={(val) => save({ musical_key: val as string | null })}
              placeholder="—"
              className="font-mono text-sm"
            />
          </MetaField>
          <MetaField label="Genre">
            <InlineTextField
              value={project.genre}
              onSave={(val) => save({ genre: val as string | null })}
              placeholder="—"
              className="text-sm"
            />
          </MetaField>
          <MetaField label="DAW">
            <InlineSelectField<string>
              value={project.daw ?? ""}
              options={[
                { value: "", label: "None" },
                ...DAWS.map((d) => ({ value: d, label: d })),
              ]}
              onSave={(val) => save({ daw: val || null })}
              renderValue={(val) => (
                <span className="text-sm text-white">{val || "—"}</span>
              )}
            />
          </MetaField>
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
        <div>
          <p className="text-xs text-[#666] mb-2">Notes</p>
          <InlineTextareaField
            value={project.notes}
            onSave={(val) => save({ notes: val })}
            placeholder="Add notes…"
          />
        </div>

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
