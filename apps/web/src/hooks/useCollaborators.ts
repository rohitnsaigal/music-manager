"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Collaborator } from "@music-manager/types";
import { toast } from "sonner";

const KEY = (projectId: string) => ["collaborators", projectId];

export function useCollaborators(projectId: string | null) {
  const supabase = getSupabaseClient();
  return useQuery({
    queryKey: KEY(projectId ?? ""),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collaborators")
        .select("*")
        .eq("project_id", projectId!)
        .order("added_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Collaborator[];
    },
    enabled: !!projectId,
  });
}

export function useAddCollaborator() {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      name,
      email,
    }: {
      projectId: string;
      name: string;   // derived from email if not provided
      email: string;  // always required
    }) => {
      const { data, error } = await supabase
        .from("collaborators")
        .insert({
          project_id: projectId,
          name,
          email,
          role: "collaborator",
        })
        .select()
        .single();
      if (error) throw error;
      return data as Collaborator;
    },
    onSuccess: (_, { projectId }) => {
      qc.invalidateQueries({ queryKey: KEY(projectId) });
    },
    onError: (err: Error) => {
      console.error("[useAddCollaborator]", err);
      toast.error(`Couldn't add collaborator: ${err.message}`);
    },
  });
}

export function useRemoveCollaborator() {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from("collaborators").delete().eq("id", id);
      if (error) throw error;
      return projectId;
    },
    onSuccess: (projectId) => {
      qc.invalidateQueries({ queryKey: KEY(projectId) });
    },
    onError: (err: Error) => toast.error(`Couldn't remove: ${err.message}`),
  });
}
