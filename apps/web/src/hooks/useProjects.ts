"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Project, ProjectStatus, ProjectPriority } from "@music-manager/types";
import { toast } from "sonner";

const PROJECTS_KEY = ["projects"] as const;

async function fetchProjects(userId: string): Promise<Project[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*, tags:project_tags(tag:tags(*))")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((p: any) => ({
    ...p,
    tags: p.tags?.map((pt: any) => pt.tag).filter(Boolean) ?? [],
  }));
}

export function useProjects(userId: string | undefined) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, userId],
    queryFn: () => fetchProjects(userId!),
    enabled: !!userId,
  });
}

type CreateProjectInput = {
  userId: string;
  title: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  bpm?: number | null;
  musical_key?: string | null;
  genre?: string | null;
  daw?: string | null;
  notes?: string | null;
  linked_folder_path?: string | null;
};

export function useCreateProject(): UseMutationResult<
  Project,
  Error,
  CreateProjectInput
> {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({ userId, ...rest }: CreateProjectInput) => {
      const { data, error } = await supabase
        .from("projects")
        .insert({ user_id: userId, ...rest })
        .select()
        .single();
      if (error) throw error;
      return data as Project;
    },
    onSuccess: (project) => {
      qc.invalidateQueries({ queryKey: PROJECTS_KEY });
      toast.success(`"${project.title}" created`);
    },
    onError: (err) => {
      console.error("[useCreateProject]", err);
      toast.error(`Failed to create project: ${err.message}`);
    },
  });
}

type UpdateProjectInput = Partial<
  Omit<Project, "id" | "user_id" | "created_at" | "updated_at">
> & { id: string; userId: string };

export function useUpdateProject(): UseMutationResult<
  Project,
  Error,
  UpdateProjectInput
> {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({ id, userId, ...rest }: UpdateProjectInput) => {
      const { data, error } = await supabase
        .from("projects")
        .update(rest)
        .eq("id", id)
        .eq("user_id", userId)
        .select()
        .single();
      if (error) throw error;
      return data as Project;
    },
    onMutate: async ({ id, userId, ...rest }) => {
      await qc.cancelQueries({ queryKey: PROJECTS_KEY });
      const prev = qc.getQueriesData({ queryKey: PROJECTS_KEY });
      qc.setQueriesData(
        { queryKey: [...PROJECTS_KEY, userId] },
        (old: Project[] | undefined) =>
          old?.map((p) => (p.id === id ? { ...p, ...rest } : p)) ?? []
      );
      return { prev };
    },
    onError: (_err, _vars, ctx: any) => {
      if (ctx?.prev)
        ctx.prev.forEach(([key, value]: any) =>
          qc.setQueryData(key, value)
        );
      console.error("[useUpdateProject]", _err);
      toast.error(`Failed to update project: ${_err.message}`);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

export function useDeleteProject(): UseMutationResult<
  void,
  Error,
  { id: string; userId: string }
> {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({ id, userId }) => {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PROJECTS_KEY });
      toast.success("Project deleted");
    },
    onError: (err) => {
      console.error("[useDeleteProject]", err);
      toast.error(`Failed to delete project: ${err.message}`);
    },
  });
}

type BulkCreateProjectInput = {
  userId: string;
  projects: Array<Omit<CreateProjectInput, "userId">>;
};

/**
 * Inserts multiple projects in a single Supabase round-trip.
 * Returns the created projects in insertion order.
 */
export function useBulkCreateProjects(): UseMutationResult<
  Project[],
  Error,
  BulkCreateProjectInput
> {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({ userId, projects }: BulkCreateProjectInput) => {
      const rows = projects.map(({ ...rest }) => ({ user_id: userId, ...rest }));
      const { data, error } = await supabase
        .from("projects")
        .insert(rows)
        .select();
      if (error) throw error;
      return (data ?? []) as Project[];
    },
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: PROJECTS_KEY });
      toast.success(`Created ${created.length} project${created.length !== 1 ? "s" : ""}`);
    },
    onError: (err) => {
      console.error("[useBulkCreateProjects]", err);
      toast.error(`Failed to create projects: ${err.message}`);
    },
  });
}
