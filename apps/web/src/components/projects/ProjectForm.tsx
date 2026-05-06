"use client";

import { useForm } from "react-hook-form";
import { useRef, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateProject, useUpdateProject } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, PROJECT_PRIORITIES, DAWS } from "@music-manager/types";
import type { Project } from "@music-manager/types";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  status: z.enum(["idea", "beat", "song", "in_progress", "mixing", "mastering", "released", "archived"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  bpm: z.preprocess(
    (v) => (v === "" || v == null ? null : Number(v)),
    z.number().int().min(20).max(300).nullable().optional()
  ),
  musical_key: z.string().optional().nullable(),
  genre: z.string().optional().nullable(),
  daw: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

type FormValues = {
  title: string;
  status: "idea" | "beat" | "song" | "in_progress" | "mixing" | "mastering" | "released" | "archived";
  priority: "low" | "medium" | "high" | "urgent";
  bpm?: number | null;
  musical_key?: string | null;
  genre?: string | null;
  daw?: string | null;
  notes?: string | null;
};

interface Props {
  project?: Project;
  onClose: () => void;
}

/** Chevron used inside styled <select> wrappers */
function SelectChevron() {
  return (
    <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-[#555]">
        <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function ProjectForm({ project, onClose }: Props) {
  const { user } = useAuth();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();

  const titleRef = useRef<HTMLInputElement | null>(null);

  // Delay focus so it lands after the keydown/keypress cycle that opened the dialog,
  // preventing the triggering keystroke ('c') from being typed into the field.
  useEffect(() => {
    const id = setTimeout(() => titleRef.current?.focus(), 80);
    return () => clearTimeout(id);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      title: project?.title ?? "",
      status: project?.status ?? "idea",
      priority: project?.priority ?? "medium",
      bpm: project?.bpm ?? null,
      musical_key: project?.musical_key ?? null,
      genre: project?.genre ?? null,
      daw: project?.daw ?? null,
      notes: project?.notes ?? null,
    },
  });

  async function onSubmit(values: FormValues) {
    if (!user) return;
    if (project) {
      await updateProject.mutateAsync({ id: project.id, userId: user.id, ...values });
    } else {
      await createProject.mutateAsync({ userId: user.id, ...values });
    }
    onClose();
  }

  // Merge react-hook-form's ref with our focus ref.
  const { ref: titleRegisterRef, ...titleRegisterRest } = register("title");
  const titleInputProps = {
    ...titleRegisterRest,
    ref: (el: HTMLInputElement | null) => { titleRegisterRef(el); titleRef.current = el; },
  };

  const inputClass =
    "w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-1.5 text-sm text-white placeholder-[#555] focus:outline-none focus:border-indigo-500 transition-colors";
  const selectClass =
    "w-full appearance-none bg-[#1a1a1a] border border-[#2a2a2a] rounded-md pl-3 pr-8 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer";
  const labelClass = "block text-xs text-[#888] mb-1";
  const errorClass = "text-xs text-red-400 mt-0.5";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={labelClass}>Title *</label>
        <input
          {...titleInputProps}
          className={inputClass}
          placeholder="My new track"
        />
        {errors.title && <p className={errorClass}>{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Status</label>
          <div className="relative">
            <select {...register("status")} className={selectClass}>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>{PROJECT_STATUS_LABELS[s]}</option>
              ))}
            </select>
            <SelectChevron />
          </div>
        </div>
        <div>
          <label className={labelClass}>Priority</label>
          <div className="relative">
            <select {...register("priority")} className={selectClass}>
              {PROJECT_PRIORITIES.map((p) => (
                <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
            <SelectChevron />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>BPM</label>
          <input
            {...register("bpm")}
            type="number"
            min={20}
            max={300}
            className={inputClass + " font-mono"}
            placeholder="140"
          />
        </div>
        <div>
          <label className={labelClass}>Key</label>
          <input
            {...register("musical_key")}
            className={inputClass + " font-mono"}
            placeholder="C minor"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Genre</label>
          <input {...register("genre")} className={inputClass} placeholder="Hip Hop" />
        </div>
        <div>
          <label className={labelClass}>DAW</label>
          <div className="relative">
            <select {...register("daw")} className={selectClass}>
              <option value="">Select DAW</option>
              {DAWS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <SelectChevron />
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>Notes</label>
        <textarea
          {...register("notes")}
          className={inputClass + " resize-none"}
          rows={3}
          placeholder="Sample idea, reference tracks..."
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 text-sm text-[#888] hover:text-white transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-1.5 text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-md transition-colors"
        >
          {project ? "Save changes" : "Create project"}
        </button>
      </div>
    </form>
  );
}
