"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, FolderOpen, Loader2, RefreshCw, UserPlus, X, Zap } from "lucide-react";
import { useProjects, useUpdateProject } from "@/hooks/useProjects";
import { useCollaborators, useAddCollaborator, useRemoveCollaborator } from "@/hooks/useCollaborators";
import { useAuth } from "@/providers/AuthProvider";
import { useSessionStore } from "@/stores/sessionStore";
import { isTauri } from "@/lib/tauri/platform";
import { readAlsMetadata } from "@/lib/tauri/als";
import { toast } from "sonner";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_COLORS,
} from "@music-manager/types";
import type { ProjectStatus } from "@music-manager/types";

const DAW_CHIPS = ["Ableton Live", "Logic Pro", "FL Studio", "Pro Tools", "Reaper"];

function isValidEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

function deriveNameFromEmail(email: string) {
  return email.split("@")[0].replace(/[._-]+/g, " ");
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatElapsed(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const ss = String(s % 60).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

const GOAL_SUGGESTIONS = [
  "finishing vocals",
  "writing topline",
  "mixing",
  "beat making",
  "sound design",
  "mastering",
  "writing lyrics",
  "arrangement",
];

// ─── Entry Screen ─────────────────────────────────────────────────────────────

function EntryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: projects, isLoading } = useProjects(user?.id);
  const { startSession } = useSessionStore();
  const [goalTag, setGoalTag] = useState("");

  const recentProjects = (projects ?? []).slice(0, 8);

  function handleStart(projectId: string) {
    startSession(projectId, goalTag.trim());
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a1a1a]">
        <button
          onClick={() => router.replace("/projects")}
          className="flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors"
        >
          <ArrowLeft size={13} />
          Back to projects
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8 max-w-lg mx-auto w-full">
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
            <Zap size={20} className="text-indigo-400" />
          </div>
          <h1 className="text-2xl font-semibold text-white">What are you working on?</h1>
          <p className="text-sm text-[#555] mt-1">Pick a project to start your session.</p>
        </div>

        {/* Goal tag input */}
        <div className="w-full">
          <label className="text-xs text-[#555] mb-2 block">Session goal (optional)</label>
          <input
            type="text"
            value={goalTag}
            onChange={(e) => setGoalTag(e.target.value)}
            placeholder="e.g. finishing vocals, mixing, beat making…"
            className="w-full bg-[#141414] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors"
          />
          {/* Suggestions */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {GOAL_SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setGoalTag(s)}
                className={`px-2 py-0.5 text-xs rounded-full border transition-colors ${
                  goalTag === s
                    ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-400"
                    : "border-[#2a2a2a] text-[#555] hover:text-white hover:border-[#444]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Recent projects */}
        <div className="w-full">
          <p className="text-xs text-[#555] mb-3">Recent projects</p>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={16} className="animate-spin text-[#555]" />
            </div>
          ) : recentProjects.length === 0 ? (
            <p className="text-sm text-[#444] text-center py-8">
              No projects yet.{" "}
              <button
                onClick={() => router.replace("/projects")}
                className="text-indigo-400 hover:text-indigo-300"
              >
                Create one first.
              </button>
            </p>
          ) : (
            <div className="space-y-1.5">
              {recentProjects.map((project) => {
                const color = PROJECT_STATUS_COLORS[project.status];
                return (
                  <button
                    key={project.id}
                    onClick={() => handleStart(project.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-[#141414] hover:bg-[#1a1a1a] border border-[#1e1e1e] hover:border-[#2a2a2a] rounded-xl transition-all text-left group"
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate group-hover:text-white">
                        {project.title}
                      </p>
                      {project.daw && (
                        <p className="text-xs text-[#555] mt-0.5">{project.daw}</p>
                      )}
                    </div>
                    <span
                      className="text-xs flex-shrink-0"
                      style={{ color }}
                    >
                      {PROJECT_STATUS_LABELS[project.status]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Session Workspace ────────────────────────────────────────────────────────

function SessionWorkspace() {
  const router = useRouter();
  const { user } = useAuth();
  const { projectId, startedAt, goalTag, endSession } = useSessionStore();
  const { data: projects } = useProjects(user?.id);
  const updateProject = useUpdateProject();
  const { data: collaborators } = useCollaborators(projectId);
  const addCollaborator = useAddCollaborator();
  const removeCollaborator = useRemoveCollaborator();

  const project = projects?.find((p) => p.id === projectId);

  // Timer
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(startedAt ? Date.now() - startedAt : 0);
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  // Lyrics/notes state — controlled textarea with debounced save
  const [lyricsText, setLyricsText] = useState(project?.notes ?? "");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync textarea when project loads for the first time
  useEffect(() => {
    if (project && lyricsText === "" && project.notes) {
      setLyricsText(project.notes);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  const saveLyrics = useCallback(
    async (text: string) => {
      if (!user || !projectId) return;
      setSaveState("saving");
      try {
        await updateProject.mutateAsync({ id: projectId, userId: user.id, notes: text });
        setSaveState("saved");
        setTimeout(() => setSaveState("idle"), 2000);
      } catch {
        setSaveState("idle");
      }
    },
    [user, projectId, updateProject]
  );

  function onLyricsChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const text = e.target.value;
    setLyricsText(text);
    setSaveState("idle");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveLyrics(text), 1000);
  }

  // Metadata local state
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "idea");
  const [bpm, setBpm] = useState(project?.bpm ? String(project.bpm) : "");
  const [musicalKey, setMusicalKey] = useState(project?.musical_key ?? "");
  const [genre, setGenre] = useState(project?.genre ?? "");
  const [daw, setDaw] = useState(project?.daw ?? "");
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [collabEmail, setCollabEmail] = useState("");
  const [collabName, setCollabName] = useState("");

  // Sync local metadata when project loads
  useEffect(() => {
    if (!project) return;
    setStatus(project.status);
    setBpm(project.bpm ? String(project.bpm) : "");
    setMusicalKey(project.musical_key ?? "");
    setGenre(project.genre ?? "");
    setDaw(project.daw ?? "");
  }, [project?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function saveField(field: Record<string, unknown>) {
    if (!user || !projectId) return;
    updateProject.mutate({ id: projectId, userId: user.id, ...field });
  }

  async function syncFromAbleton() {
    if (!project?.linked_folder_path) return;
    setSyncing(true);
    try {
      const meta = await readAlsMetadata(project.linked_folder_path);
      const updates: Record<string, unknown> = {};
      if (meta.bpm !== null) {
        setBpm(String(meta.bpm));
        updates.bpm = meta.bpm;
      }
      if (meta.key !== null) {
        setMusicalKey(meta.key);
        updates.musical_key = meta.key;
      }
      if (Object.keys(updates).length > 0) {
        saveField(updates);
        const parts = [];
        if (meta.bpm !== null) parts.push(`BPM ${meta.bpm}`);
        if (meta.key !== null) parts.push(meta.key);
        toast.success(`Synced from Ableton: ${parts.join(", ")}`);
      } else {
        toast("No BPM or key found in .als file");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Couldn't read .als: ${msg}`);
    } finally {
      setSyncing(false);
    }
  }

  function handleCopyLyrics() {
    navigator.clipboard.writeText(lyricsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleAddCollaborator() {
    const email = collabEmail.trim();
    if (!isValidEmail(email) || !projectId) return;
    const name = collabName.trim() || deriveNameFromEmail(email);
    addCollaborator.mutate(
      { projectId, name, email },
      {
        onSuccess: () => {
          setCollabEmail("");
          setCollabName("");
        },
      }
    );
  }

  function sendNotesToCollaborators() {
    const recipients = (collaborators ?? []).filter((c) => c.email);
    if (!recipients.length || !lyricsText.trim() || !project) return;

    const to = recipients.map((c) => c.email).join(",");
    const subject = encodeURIComponent(`Session notes: ${project.title}`);
    const date = new Date().toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric",
    });
    const body = encodeURIComponent(
      [
        `Hi,`,
        ``,
        `Here are the notes from our session on ${date}:`,
        ``,
        `---`,
        lyricsText,
        `---`,
        ``,
        `Project: ${project.title}`,
        `Duration: ${formatElapsed(elapsed)}`,
        goalTag ? `Goal: ${goalTag}` : "",
        ``,
        `Sent via Music Manager`,
      ]
        .filter((line) => line !== null)
        .join("\n")
    );

    window.open(`mailto:${to}?subject=${subject}&body=${body}`, "_blank");
  }

  // Flush save + send notes when the window/tab is closed
  useEffect(() => {
    function onBeforeUnload() {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveLyrics(lyricsText);
      }
      sendNotesToCollaborators();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lyricsText, collaborators, project, elapsed, goalTag]);

  function handleEndSession() {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveLyrics(lyricsText);
    }
    sendNotesToCollaborators();
    endSession();
    router.replace("/projects");
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <Loader2 size={20} className="animate-spin text-[#555]" />
      </div>
    );
  }

  const statusColor = PROJECT_STATUS_COLORS[status];

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#1a1a1a] flex-shrink-0 gap-4">
        <button
          onClick={handleEndSession}
          className="flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors flex-shrink-0"
        >
          <ArrowLeft size={13} />
          Projects
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-sm font-semibold text-white truncate">{project.title}</h1>
          <span
            className="text-xs px-2 py-0.5 rounded-full border flex-shrink-0"
            style={{
              color: statusColor,
              borderColor: statusColor + "44",
              backgroundColor: statusColor + "18",
            }}
          >
            {PROJECT_STATUS_LABELS[status]}
          </span>
          {goalTag && (
            <span className="text-xs text-[#555] flex-shrink-0">· {goalTag}</span>
          )}
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-xs font-mono text-[#555]">{formatElapsed(elapsed)}</span>
          <button
            onClick={handleEndSession}
            className="px-3 py-1.5 text-xs text-[#666] hover:text-white border border-[#2a2a2a] hover:border-[#444] rounded-lg transition-colors"
          >
            End session
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Lyrics editor */}
        <div className="flex-1 flex flex-col min-w-0 border-r border-[#1a1a1a]">
          <div className="px-6 pt-4 pb-2 flex items-center justify-between">
            <p className="text-xs text-[#555] uppercase tracking-wide">Lyrics / Notes</p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyLyrics}
                disabled={!lyricsText}
                className="flex items-center gap-1 text-xs text-[#555] hover:text-white disabled:opacity-30 transition-colors"
              >
                {copied ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                <span className={copied ? "text-green-400" : ""}>{copied ? "Copied" : "Copy"}</span>
              </button>
              <span className="text-xs text-[#444]">
                {saveState === "saving" && (
                  <span className="flex items-center gap-1">
                    <Loader2 size={10} className="animate-spin" /> Saving…
                  </span>
                )}
                {saveState === "saved" && (
                  <span className="flex items-center gap-1 text-green-500/70">
                    <Check size={10} /> Saved
                  </span>
                )}
              </span>
            </div>
          </div>
          <textarea
            value={lyricsText}
            onChange={onLyricsChange}
            placeholder="Start writing lyrics, notes, or ideas…"
            className="flex-1 w-full px-6 pb-6 bg-transparent text-[#e0e0e0] text-sm leading-relaxed resize-none focus:outline-none placeholder-[#333] font-mono"
            spellCheck={false}
          />
        </div>

        {/* Right sidebar — metadata */}
        <div className="w-72 flex-shrink-0 flex flex-col overflow-y-auto p-5 gap-5">
          {/* Status */}
          <div>
            <p className="text-xs text-[#555] mb-2">Status</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PROJECT_STATUSES.filter((s) => s !== "archived").map((s) => {
                const c = PROJECT_STATUS_COLORS[s];
                const isSelected = status === s;
                return (
                  <button
                    key={s}
                    onClick={() => {
                      setStatus(s);
                      saveField({ status: s });
                    }}
                    className="px-2 py-1.5 rounded-lg border text-xs transition-all text-left"
                    style={{
                      backgroundColor: isSelected ? c + "22" : "#141414",
                      borderColor: isSelected ? c + "88" : "#1e1e1e",
                      color: isSelected ? c : "#666",
                    }}
                  >
                    {PROJECT_STATUS_LABELS[s]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* BPM */}
          <div>
            <label className="text-xs text-[#555] mb-1.5 block">BPM</label>
            <input
              type="number"
              value={bpm}
              onChange={(e) => setBpm(e.target.value)}
              onBlur={() => {
                const n = parseFloat(bpm);
                saveField({ bpm: isNaN(n) ? null : n });
              }}
              placeholder="120"
              className="w-full bg-[#141414] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Key */}
          <div>
            <label className="text-xs text-[#555] mb-1.5 block">Musical Key</label>
            <input
              type="text"
              value={musicalKey}
              onChange={(e) => setMusicalKey(e.target.value)}
              onBlur={() => saveField({ musical_key: musicalKey || null })}
              placeholder="e.g. A Minor, C Major"
              className="w-full bg-[#141414] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Genre */}
          <div>
            <label className="text-xs text-[#555] mb-1.5 block">Genre</label>
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              onBlur={() => saveField({ genre: genre || null })}
              placeholder="e.g. Hip-Hop, R&B, Pop"
              className="w-full bg-[#141414] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* DAW */}
          <div>
            <label className="text-xs text-[#555] mb-1.5 block">DAW</label>
            <input
              type="text"
              value={daw}
              onChange={(e) => setDaw(e.target.value)}
              onBlur={() => saveField({ daw: daw || null })}
              placeholder="e.g. Ableton Live"
              className="w-full bg-[#141414] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <div className="flex flex-wrap gap-1 mt-1.5">
              {DAW_CHIPS.map((d) => (
                <button
                  key={d}
                  onClick={() => { setDaw(d); saveField({ daw: d }); }}
                  className={`px-1.5 py-0.5 text-[11px] rounded border transition-colors ${
                    daw === d
                      ? "border-indigo-500/50 text-indigo-400 bg-indigo-600/10"
                      : "border-[#2a2a2a] text-[#555] hover:text-white hover:border-[#444]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Collaborators */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <UserPlus size={11} className="text-[#555]" />
              <p className="text-xs text-[#555]">Collaborators</p>
            </div>

            {collaborators && collaborators.length > 0 && (
              <div className="space-y-1 mb-2">
                {collaborators.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between bg-[#141414] border border-[#1e1e1e] rounded-lg px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-white truncate">{c.name}</p>
                      {c.email && (
                        <p className="text-[10px] text-[#555] truncate">{c.email}</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeCollaborator.mutate({ id: c.id, projectId: projectId! })}
                      className="ml-2 text-[#444] hover:text-red-400 flex-shrink-0 transition-colors"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              <input
                type="email"
                value={collabEmail}
                onChange={(e) => setCollabEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCollaborator()}
                placeholder="Email address*"
                className={`w-full bg-[#141414] border rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-[#444] focus:outline-none transition-colors ${
                  collabEmail && !isValidEmail(collabEmail)
                    ? "border-red-500/50 focus:border-red-500"
                    : "border-[#2a2a2a] focus:border-indigo-500"
                }`}
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={collabName}
                  onChange={(e) => setCollabName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCollaborator()}
                  placeholder="Name (optional)"
                  className="flex-1 bg-[#141414] border border-[#2a2a2a] rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-[#444] focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  onClick={handleAddCollaborator}
                  disabled={!isValidEmail(collabEmail) || addCollaborator.isPending}
                  className="px-2.5 py-1.5 bg-[#1e1e1e] hover:bg-[#2a2a2a] text-xs text-[#888] hover:text-white rounded-lg transition-colors disabled:opacity-40"
                >
                  {addCollaborator.isPending ? <Loader2 size={11} className="animate-spin" /> : "Add"}
                </button>
              </div>
              {(collaborators ?? []).some(c => c.email) && lyricsText.trim() && (
                <p className="text-[10px] text-[#444] leading-tight">
                  Notes will be emailed when you end the session.
                </p>
              )}
            </div>
          </div>

          {/* Sync from Ableton */}
          {project.linked_folder_path && isTauri() && (
            <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <FolderOpen size={12} className="text-[#555]" />
                <p className="text-xs text-[#555] truncate font-mono">{project.linked_folder_path.split("/").pop()}</p>
              </div>
              <button
                onClick={syncFromAbleton}
                disabled={syncing}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-lg text-xs text-indigo-400 disabled:opacity-50 transition-colors"
              >
                {syncing ? (
                  <><Loader2 size={11} className="animate-spin" /> Syncing…</>
                ) : (
                  <><RefreshCw size={11} /> Sync from Ableton</>
                )}
              </button>
            </div>
          )}

          {/* Linked folder (no sync available) */}
          {project.linked_folder_path && !isTauri() && (
            <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-3">
              <div className="flex items-center gap-1.5">
                <FolderOpen size={12} className="text-[#555]" />
                <p className="text-xs text-[#555] truncate font-mono">{project.linked_folder_path}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SessionPage() {
  const { projectId } = useSessionStore();
  return projectId ? <SessionWorkspace /> : <EntryScreen />;
}
