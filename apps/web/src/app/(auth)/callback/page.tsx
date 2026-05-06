"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";

export default function CallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const supabase = getSupabaseClient();

    // Magic links use PKCE — Supabase sends a `code` param to this URL.
    // We must explicitly exchange it for a session.
    const code = new URLSearchParams(window.location.search).get("code");

    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ error }: { error: unknown }) => {
        router.replace(error ? "/login" : "/projects");
      });
    } else {
      // Fallback: check if a session already exists (e.g. OAuth redirect)
      supabase.auth.getSession().then(({ data }: { data: { session: unknown } }) => {
        router.replace(data.session ? "/projects" : "/login");
      });
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
    </div>
  );
}
