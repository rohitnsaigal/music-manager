"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useOrganizeStore } from "@/stores/organizeStore";
import { useBulkCreateProjects } from "@/hooks/useProjects";
import { useAuth } from "@/providers/AuthProvider";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS, PROJECT_STATUSES } from "@music-manager/types";
import type { ProjectStatus } from "@music-manager/types";
import type { Decision } from "@/stores/organizeStore";
import { formatBytes, estimateAudioDuration } from "@/lib/tauri/analysis";
import { ArrowLeft, SkipForward, CheckCircle2, Loader2 } from "lucide-react";

const STAGE_KEYS: Record<string, ProjectStatus> = {
  "1": "idea",
  "2": "beat",
  "3": "song",
  "4": "in_progress",
  "5": "mixing",
  "6": "mastering",
  "7": "released",
  "8": "archived",
};

const ORGANIZABLE_STAGES = PROJECT_STATUSES.filter((s) => s !== "archived");

export default function OrganizePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { entries, currentIndex, isComplete, decide, goBack, reset } = useOrganizeStore();
  const bulkCreate = useBulkCreateProjects();

  // Redirect to setup if no session
  useEffect(() => {
    if (entries.length === 0) router.replace("/setup");
  }, [entries.length, router]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (isComplete) return;

      const status = STAGE_KEYS[e.key];
      if (status) {
        e.preventDefault();
        decide(status);
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "Backspace") {
        e.preventDefault();
        goBack();
        return;
      }
      if (e.key === "s" || e.key === "ArrowRight") {
        e.preventDefault();
        decide("skip");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isComplete, decide, goBack]);

  async function createAll() {
    if (!user) return;
    const toCreate = entries.filter((e) => e.decision && e.decision !== "skip");
    if (toCreate.length === 0) return;

    try {
      await bulkCreate.mutateAsync({
        userId: user.id,
        projects: toCreate.map((item) => ({
          title: item.entry.name,
          status: item.decision as ProjectStatus,
          priority: "medium",
          daw: item.entry.daw_hint ?? undefined,
          bpm: item.entry.bpm ? Math.round(item.entry.bpm) : undefined,
          linked_folder_path: item.entry.path,
        })),
      });
      reset();
      router.replace("/projects");
    } catch {
      // toast is handled by the mutation's onError
    }
  }

  if (entries.length === 0) return null;

  // Completion screen
  if (isComplete) {
    const assigned = entries.filter((e) => e.decision && e.decision !== "skip");
    const skipped = entries.filter((e) => e.decision === "skip");

    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-8">
        <div className="w-full max-w-md text-center">
          <div className="w-14 h-14 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={24} className="text-green-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">All done!</h2>
          <p className="text-sm text-[#666] mb-8">
            {assigned.length} project{assigned.length !== 1 ? "s" : ""} ready to create
            {skipped.length > 0 ? `, ${skipped.length} skipped` : ""}.
          </p>

          {/* Summary by stage */}
          {assigned.length > 0 && (
            <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-4 mb-6 text-left space-y-2">
              {PROJECT_STATUSES.map((status) => {
                const count = assigned.filter((e) => e.decision === status).length;
                if (count === 0) return null;
                const color = PROJECT_STATUS_COLORS[status];
                return (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color }}>{PROJECT_STATUS_LABELS[status]}</span>
                    <span className="text-sm text-[#666]">{count}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => { reset(); router.replace("/setup"); }}
              className="flex-1 px-4 py-2.5 text-sm text-[#666] hover:text-white border border-[#2a2a2a] rounded-lg transition-colors"
            >
              Start over
            </button>
            <button
              onClick={createAll}
              disabled={assigned.length === 0 || bulkCreate.isPending}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {bulkCreate.isPending ? (
                <><Loader2 size={14} className="animate-spin" /> Creating…</>
              ) : (
                `Create ${assigned.length} project${assigned.length !== 1 ? "s" : ""}`
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const current = entries[currentIndex];
  const { entry, suggestedStage, decision } = current;
  const progress = currentIndex / entries.length;

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a1a1a]">
        <button
          onClick={() => router.replace("/setup")}
          className="flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors"
        >
          <ArrowLeft size={13} />
          Back to setup
        </button>
        <span className="text-xs text-[#555] font-mono">
          {currentIndex + 1} / {entries.length}
        </span>
        <button
          onClick={() => { reset(); router.replace("/setup"); }}
          className="text-xs text-[#555] hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-[#1a1a1a]">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8">
        {/* Card */}
        <div className="w-full max-w-lg bg-[#141414] border border-[#1e1e1e] rounded-2xl overflow-hidden shadow-2xl">
          {/* Card header */}
          <div className="px-6 pt-6 pb-4 border-b border-[#1e1e1e]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#555] mb-1 uppercase tracking-wide">Project folder</p>
                <h2 className="text-xl font-semibold text-white truncate">{entry.name}</h2>
                {entry.daw_hint && (
                  <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/25">
                    {entry.daw_hint}
                  </span>
                )}
              </div>
              {/* Suggested badge */}
              <div className="flex-shrink-0 text-right">
                <p className="text-xs text-[#555] mb-1">Suggested</p>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border"
                  style={{
                    backgroundColor: PROJECT_STATUS_COLORS[suggestedStage] + "22",
                    color: PROJECT_STATUS_COLORS[suggestedStage],
                    borderColor: PROJECT_STATUS_COLORS[suggestedStage] + "44",
                  }}
                >
                  {PROJECT_STATUS_LABELS[suggestedStage]}
                </span>
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-px bg-[#1a1a1a]">
            {[
              { label: "Total files", value: entry.total_file_count ?? "—" },
              { label: "Audio files", value: entry.audio_file_count ?? "—" },
              { label: "Size", value: formatBytes(entry.size_bytes) },
              {
                label: "Est. audio",
                value: estimateAudioDuration(entry.audio_size_bytes ?? 0) ?? "—",
              },
              {
                label: "BPM",
                value: entry.bpm ? Math.round(entry.bpm) : "—",
              },
              {
                label: "Last modified",
                value: entry.last_modified
                  ? new Date(entry.last_modified * 1000).toLocaleDateString()
                  : "—",
              },
            ].map(({ label, value }) => (
              <div key={label} className="bg-[#141414] px-4 py-3">
                <p className="text-xs text-[#555] mb-0.5">{label}</p>
                <p className="text-sm font-mono text-white">{String(value)}</p>
              </div>
            ))}
          </div>

          {/* Session file indicator */}
          <div className="px-6 py-3 flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${entry.has_session_file ? "bg-green-400" : "bg-[#333]"}`} />
            <p className="text-xs text-[#555]">
              {entry.has_session_file ? "DAW session file detected" : "No session file found"}
            </p>
          </div>
        </div>

        {/* Stage selector */}
        <div className="w-full max-w-lg space-y-3">
          <p className="text-xs text-[#555] text-center">Choose a stage (or press a key)</p>
          <div className="grid grid-cols-4 gap-2">
            {ORGANIZABLE_STAGES.map((status, i) => {
              const color = PROJECT_STATUS_COLORS[status];
              const isSelected = decision === status;
              const key = String(i + 1);
              return (
                <button
                  key={status}
                  onClick={() => decide(status)}
                  className="relative flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl border transition-all"
                  style={{
                    backgroundColor: isSelected ? color + "22" : "#141414",
                    borderColor: isSelected ? color + "88" : "#1e1e1e",
                    color: isSelected ? color : "#666",
                  }}
                >
                  <span className="absolute top-1.5 right-2 text-[10px] font-mono opacity-40">{key}</span>
                  <span className="text-xs font-medium leading-tight text-center">
                    {PROJECT_STATUS_LABELS[status]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={goBack}
              disabled={currentIndex === 0}
              className="flex items-center gap-1.5 text-xs text-[#555] hover:text-white disabled:opacity-30 transition-colors"
            >
              <ArrowLeft size={12} />
              Back (←)
            </button>
            <button
              onClick={() => decide("skip")}
              className="flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors"
            >
              Skip (S)
              <SkipForward size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
