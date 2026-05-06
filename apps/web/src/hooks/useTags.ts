"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Tag } from "@music-manager/types";
import { toast } from "sonner";

const TAGS_KEY = ["tags"] as const;

export function useTags(userId: string | undefined) {
  const supabase = getSupabaseClient();
  return useQuery({
    queryKey: [...TAGS_KEY, userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tags")
        .select("*")
        .eq("user_id", userId!)
        .order("name");
      if (error) throw error;
      return data as Tag[];
    },
    enabled: !!userId,
  });
}

export function useCreateTag() {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({
      userId,
      name,
      color,
    }: {
      userId: string;
      name: string;
      color: string;
    }) => {
      const { data, error } = await supabase
        .from("tags")
        .insert({ user_id: userId, name, color })
        .select()
        .single();
      if (error) throw error;
      return data as Tag;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: TAGS_KEY }),
    onError: () => toast.error("Failed to create tag"),
  });
}

export function useToggleProjectTag() {
  const qc = useQueryClient();
  const supabase = getSupabaseClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      tagId,
      add,
    }: {
      projectId: string;
      tagId: string;
      add: boolean;
    }) => {
      if (add) {
        const { error } = await supabase
          .from("project_tags")
          .insert({ project_id: projectId, tag_id: tagId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("project_tags")
          .delete()
          .eq("project_id", projectId)
          .eq("tag_id", tagId);
        if (error) throw error;
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}
