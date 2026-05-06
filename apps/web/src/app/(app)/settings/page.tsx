"use client";

import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useAuth } from "@/providers/AuthProvider";

export default function SettingsPage() {
  const { user } = useAuth();
  const router = useRouter();

  async function signOut() {
    await getSupabaseClient().auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-8">
      <h1 className="text-lg font-semibold text-white mb-6">Settings</h1>

      <div className="space-y-4">
        <div className="bg-[#141414] border border-[#222] rounded-lg p-4">
          <p className="text-xs text-[#666] mb-1">Account</p>
          <p className="text-sm text-white">{user?.email}</p>
        </div>

        <button
          onClick={signOut}
          className="w-full text-left bg-[#141414] border border-[#222] rounded-lg p-4 hover:border-red-500/30 transition-colors group"
        >
          <p className="text-sm text-[#888] group-hover:text-red-400 transition-colors">
            Sign out
          </p>
        </button>
      </div>
    </div>
  );
}
