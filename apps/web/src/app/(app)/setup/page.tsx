"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isTauri } from "@/lib/tauri/platform";
import { scanDawFolder } from "@/lib/tauri/fs";
import { suggestStage } from "@/lib/tauri/analysis";
import { useOrganizeStore } from "@/stores/organizeStore";
import { useProjects } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import type { FolderEntry } from "@music-manager/types";
import { FolderOpen, Loader2, Music2, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function SetupPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: projects } = useProjects(user?.id);
  const { startSession } = useOrganizeStore();
  const [path, setPath] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState<FolderEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canUseTauri = isTauri();

  // Split scanned results into already-linked vs new
  const alreadyLinked = (scanned ?? []).filter(
    (e) => e.sidecar_project_id && projects?.some((p) => p.id === e.sidecar_project_id)
  );
  const newEntries = (scanned ?? []).filter(
    (e) => !e.sidecar_project_id || !projects?.some((p) => p.id === e.sidecar_project_id)
  );

  async function pickFolder() {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({ directory: true, multiple: false, title: "Select your DAW projects folder" });
      if (selected && typeof selected === "string") {
        setPath(selected);
        setScanned(null);
        setError(null);
      }
    } catch {
      setError("Could not open folder picker.");
    }
  }

  async function runScan() {
    if (!path.trim()) return;
    setScanning(true);
    setError(null);
    setScanned(null);
    try {
      const entries = await scanDawFolder(path.trim());
      setScanned(entries);
    } catch (e) {
      setError(typeof e === "string" ? e : "Scan failed. Check the folder path.");
    } finally {
      setScanning(false);
    }
  }

  function startOrganizing() {
    if (!scanned) return;

    if (newEntries.length === 0) {
      toast.info("All folders are already linked to existing projects.");
      return;
    }

    const organizeEntries = newEntries.map((entry) => ({
      entry,
      decision: null as null,
      suggestedStage: suggestStage(entry),
    }));
    startSession(path, organizeEntries);
    router.push("/organize");
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mb-4">
            <Music2 size={18} className="text-indigo-400" />
          </div>
          <h1 className="text-2xl font-semibold text-white mb-2">Import your projects</h1>
          <p className="text-sm text-[#666] leading-relaxed">
            Point us to your DAW projects folder. We&apos;ll scan each sub-folder, detect your DAW,
            and help you categorize everything in a quick card-by-card flow.
          </p>
        </div>

        {!canUseTauri ? (
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 text-center">
            <FolderOpen size={32} className="text-[#444] mx-auto mb-3" />
            <p className="text-sm text-[#666]">Folder scanning is only available in the desktop app.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Folder picker */}
            <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-4 space-y-3">
              <p className="text-xs text-[#666] font-medium uppercase tracking-wide">DAW Projects Folder</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={path}
                  onChange={(e) => { setPath(e.target.value); setScanned(null); }}
                  placeholder="/Users/you/Music/Projects"
                  className="flex-1 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors font-mono"
                />
                <button
                  onClick={pickFolder}
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#1e1e1e] hover:bg-[#252525] border border-[#2a2a2a] rounded-lg text-sm text-[#aaa] hover:text-white transition-colors"
                >
                  <FolderOpen size={14} />
                  Browse
                </button>
              </div>
              <button
                onClick={runScan}
                disabled={!path.trim() || scanning}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
              >
                {scanning ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Scanning…
                  </>
                ) : (
                  "Scan folder"
                )}
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Results */}
            {scanned !== null && (
              <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-4 space-y-4">
                {scanned.length === 0 ? (
                  <p className="text-sm text-[#666] text-center py-4">
                    No sub-folders found in that directory.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-medium text-sm">
                          {newEntries.length} new{newEntries.length !== 1 ? "s" : ""} to organize
                          {alreadyLinked.length > 0 && (
                            <span className="text-xs text-[#555] ml-2 font-normal">
                              · {alreadyLinked.length} already linked
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#555] mt-0.5">
                          {newEntries.length > 0
                            ? "Ready to categorize in the organize flow"
                            : "Nothing new to organize"}
                        </p>
                      </div>
                      <button
                        onClick={startOrganizing}
                        disabled={newEntries.length === 0}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Start organizing
                        <ArrowRight size={14} />
                      </button>
                    </div>

                    {/* Preview list */}
                    <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                      {scanned.map((e) => {
                        const linked = e.sidecar_project_id &&
                          projects?.find((p) => p.id === e.sidecar_project_id);
                        return (
                          <div
                            key={e.path}
                            className={`flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#0f0f0f] ${linked ? "opacity-50" : ""}`}
                          >
                            <span className="text-sm text-white truncate">{e.name}</span>
                            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                              {linked ? (
                                <span className="flex items-center gap-1 text-xs text-green-400">
                                  <CheckCircle2 size={10} />
                                  {linked.title}
                                </span>
                              ) : (
                                <>
                                  {e.bpm && (
                                    <span className="text-xs font-mono text-[#555]">
                                      {Math.round(e.bpm)} BPM
                                    </span>
                                  )}
                                  {e.daw_hint && (
                                    <span className="text-xs text-[#555]">{e.daw_hint}</span>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
