import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseClient() {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      // Disable auto-detection so the /callback page's explicit
      // exchangeCodeForSession call is the sole PKCE code consumer.
      // Without this, createBrowserClient races to exchange the code on
      // init and deletes the code-verifier before our manual call runs.
      { auth: { detectSessionInUrl: false } }
    );
  }
  return client;
}
