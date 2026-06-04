"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutList, Columns3, Settings, FolderOpen, LogOut, Music2, Sparkles, Headphones } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/stores/uiStore";

const navItems = [
  { href: "/projects", icon: LayoutList, label: "Projects" },
  { href: "/projects/board", icon: Columns3, label: "Board" },
  { href: "/session", icon: Headphones, label: "Session" },
  { href: "/setup", icon: Sparkles, label: "Import & Organize" },
  { href: "/settings/folders", icon: FolderOpen, label: "Folders" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setCommandPaletteOpen } = useUIStore();

  async function signOut() {
    await getSupabaseClient().auth.signOut();
    router.replace("/login");
  }

  return (
    <aside className="w-[52px] flex-shrink-0 bg-[#0f0f0f] border-r border-[#1a1a1a] flex flex-col items-center py-3 gap-1">
      {/* Logo */}
      <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center mb-3">
        <Music2 size={14} className="text-white" />
      </div>

      {/* Search / command palette trigger */}
      <button
        onClick={() => setCommandPaletteOpen(true)}
        className="w-8 h-8 flex items-center justify-center rounded-md text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-colors"
        title="Search (⌘K)"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      </button>

      <div className="w-6 border-b border-[#1e1e1e] my-1" />

      {/* Nav */}
      {navItems.map(({ href, icon: Icon, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "w-8 h-8 flex items-center justify-center rounded-md transition-colors",
              active
                ? "text-white bg-[#1e1e1e]"
                : "text-[#555] hover:text-white hover:bg-[#1a1a1a]"
            )}
            title={label}
          >
            <Icon size={15} />
          </Link>
        );
      })}

      {/* Bottom sign out */}
      <div className="flex-1" />
      <button
        onClick={signOut}
        className="w-8 h-8 flex items-center justify-center rounded-md text-[#555] hover:text-red-400 hover:bg-[#1a1a1a] transition-colors"
        title="Sign out"
      >
        <LogOut size={15} />
      </button>
    </aside>
  );
}
