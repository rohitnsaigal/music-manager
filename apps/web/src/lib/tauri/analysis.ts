import type { FolderEntry, ProjectStatus } from "@music-manager/types";

/**
 * Heuristic stage suggestion based on what the scanner found inside the folder.
 * Priority order: presence of session file + complexity signals.
 */
export function suggestStage(entry: FolderEntry): ProjectStatus {
  const {
    has_session_file = false,
    audio_file_count = 0,
    sub_folder_count = 0,
    size_bytes = 0,
    total_file_count = 0,
  } = entry;

  // No session file at all → just an idea/reference folder
  if (!has_session_file) {
    if (audio_file_count === 0 && total_file_count <= 3) return "idea";
    if (audio_file_count <= 4) return "idea";
    // Many audio files but no session → could be samples/reference material
    return "beat";
  }

  // Has a session file — determine how far along it is
  const isSmall = size_bytes < 80_000_000; // < 80 MB
  const isMedium = size_bytes >= 80_000_000 && size_bytes < 500_000_000;
  const isLarge = size_bytes >= 500_000_000;

  // Very few audio + session → early beat/loop stage
  if (audio_file_count <= 4 && sub_folder_count <= 1 && isSmall) return "beat";

  // Moderate complexity → song/arrangement stage
  if (audio_file_count <= 12 && sub_folder_count <= 3 && (isSmall || isMedium)) return "song";

  // More complex — likely being arranged / in progress
  if (audio_file_count <= 20 && sub_folder_count <= 5 && isMedium) return "in_progress";

  // Heavy — likely mixing stage
  if (isLarge || sub_folder_count > 5 || audio_file_count > 20) return "mixing";

  // Fallback
  return "in_progress";
}

/**
 * Rough audio duration estimate based on audio file sizes.
 * Assumes WAV/AIFF at 44.1kHz 24-bit stereo (~16 MB/min), which is
 * Ableton's default recording format. Returns null if no audio data.
 */
export function estimateAudioDuration(audioSizeBytes: number): string | null {
  if (!audioSizeBytes || audioSizeBytes === 0) return null;
  const BYTES_PER_MINUTE = 16 * 1024 * 1024; // ~16 MB/min
  const minutes = audioSizeBytes / BYTES_PER_MINUTE;
  if (minutes < 0.5) return null;
  if (minutes < 60) return `~${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `~${hours}h ${mins}m`;
}

/** Format bytes into a human-readable string. */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
