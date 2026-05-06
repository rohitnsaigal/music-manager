"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "sonner";

type Mode = "signin" | "signup" | "magic";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<Mode>("signup");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // Redirect as soon as a session exists
  useEffect(() => {
    if (user) router.replace("/projects");
  }, [user, router]);

  const inputClass =
    "w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-indigo-500 transition-colors";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = getSupabaseClient();

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      setLoading(false);
      if (error) toast.error(error.message);
      else toast.success("Account created — you're signed in!");

    } else if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) toast.error(error.message);

    } else {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/callback`
          : "/callback";
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo },
      });
      setLoading(false);
      if (error) toast.error(error.message);
      else setSent(true);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
      <div className="w-full max-w-sm px-6">
        {/* Logo */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-7 h-7 rounded-md bg-indigo-500 flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            <span className="text-white font-semibold text-lg">Music Manager</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">
            {mode === "signup" ? "Create account" : "Sign in"}
          </h1>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-1 mb-4">
          {(["signup", "signin", "magic"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setSent(false); }}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${
                mode === m ? "bg-[#2a2a2a] text-white" : "text-[#666] hover:text-white"
              }`}
            >
              {m === "signup" ? "Sign up" : m === "signin" ? "Sign in" : "Magic link"}
            </button>
          ))}
        </div>

        {sent ? (
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4">
            <p className="text-sm text-[#aaa]">Check your email for a sign-in link.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              autoFocus
              className={inputClass}
            />
            {mode !== "magic" && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "Create a password" : "Password"}
                required
                className={inputClass}
              />
            )}
            <button
              type="submit"
              disabled={loading || !email || (mode !== "magic" && !password)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md py-2 transition-colors"
            >
              {loading
                ? "…"
                : mode === "signup"
                ? "Create account"
                : mode === "signin"
                ? "Sign in"
                : "Send magic link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
