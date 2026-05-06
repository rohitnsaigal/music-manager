"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { ProjectDetailPanel } from "@/components/projects/ProjectDetailPanel";
import { useUIStore } from "@/stores/uiStore";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { selectedProjectId } = useUIStore();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f0f0f]">
      <AppSidebar />
      <main
        className="flex-1 overflow-auto"
        style={{ marginRight: selectedProjectId ? 380 : 0 }}
      >
        {children}
      </main>
      {selectedProjectId && <ProjectDetailPanel />}
      <CommandPalette />
    </div>
  );
}
