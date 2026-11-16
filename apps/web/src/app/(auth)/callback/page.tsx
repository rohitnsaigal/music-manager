"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";

export default function CallbackPage() {
  const router = useRouter();

  useEffect(() => {
    async function handleCallback() {
      const supabase = getSupabaseClient();

      // Magic links use PKCE — Supabase sends a `code` param to this URL.
      // detectSessionInUrl is disabled on the client so only this explicit
      // call exchanges the code (avoids a race with createBrowserClient's
      // auto-detection that would consume the code-verifier first).
      const code = new URLSearchParams(window.location.search).get("code");

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) console.error("[callback] exchangeCodeForSession:", error.message);
        router.replace(error ? "/login" : "/projects");
      } else {
        // Fallback: check if a session already exists (e.g. OAuth redirect)
        const { data } = await supabase.auth.getSession();
        router.replace(data.session ? "/projects" : "/login");
      }
    }

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
    </div>
  );
}
