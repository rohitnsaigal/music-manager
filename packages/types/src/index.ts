export type ProjectStatus =
  | "idea"
  | "beat"
  | "song"
  | "in_progress"
  | "mixing"
  | "mastering"
  | "released"
  | "archived";

export type ProjectPriority = "low" | "medium" | "high" | "urgent";

export type CollaboratorRole =
  | "owner"
  | "producer"
  | "vocalist"
  | "mixer"
  | "mastering_engineer"
  | "collaborator";

export interface Project {
  id: string;
  user_id: string;
  title: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  bpm: number | null;
  musical_key: string | null;
  genre: string | null;
  daw: string | null;
  notes: string | null;
  cover_url: string | null;
  linked_folder_path: string | null;
  created_at: string;
  updated_at: string;
  tags?: Tag[];
  collaborators?: Collaborator[];
}

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  color: string;
}

export interface ProjectTag {
  project_id: string;
  tag_id: string;
}

export interface Collaborator {
  id: string;
  project_id: string;
  user_id: string | null;
  name: string;
  email: string | null;
  role: CollaboratorRole;
  added_at: string;
}

export interface FolderScan {
  id: string;
  user_id: string;
  root_path: string;
  scanned_at: string;
  folder_count: number | null;
  scan_result: FolderEntry[] | null;
}

export interface FolderEntry {
  name: string;
  path: string;
  daw_hint: string | null;
  last_modified: number | null;
  size_bytes: number;
  // Rich metadata added by enhanced scanner
  audio_file_count?: number;
  audio_size_bytes?: number;
  has_session_file?: boolean;
  sub_folder_count?: number;
  total_file_count?: number;
  // Present when a .music-manager sidecar file exists in the folder
  sidecar_project_id?: string;
  // BPM extracted from the Ableton .als session file (Ableton projects only)
  bpm?: number | null;
}

export interface UserSettings {
  user_id: string;
  daw_root_path: string | null;
  default_daw: string | null;
  theme: "dark" | "light" | "system";
  updated_at: string;
}

export const PROJECT_STATUSES: ProjectStatus[] = [
  "idea",
  "beat",
  "song",
  "in_progress",
  "mixing",
  "mastering",
  "released",
  "archived",
];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: "Idea",
  beat: "Beat / Loop",
  song: "Song",
  in_progress: "In Progress",
  mixing: "Mixing",
  mastering: "Mastering",
  released: "Released",
  archived: "Archived",
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  idea: "#6366f1",
  beat: "#f97316",
  song: "#22c55e",
  in_progress: "#f59e0b",
  mixing: "#3b82f6",
  mastering: "#8b5cf6",
  released: "#10b981",
  archived: "#6b7280",
};

export const PROJECT_PRIORITIES: ProjectPriority[] = [
  "low",
  "medium",
  "high",
  "urgent",
];

export const DAWS = [
  "Ableton Live",
  "Logic Pro",
  "FL Studio",
  "Pro Tools",
  "Cubase",
  "Studio One",
  "Reaper",
  "GarageBand",
  "Bitwig",
  "Reason",
  "Other",
];
