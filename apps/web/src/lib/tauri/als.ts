import { isTauri } from "./platform";

export interface AlsMetadata {
  bpm: number | null;
  key: string | null;
}

export async function readAlsMetadata(folderPath: string): Promise<AlsMetadata> {
  if (!isTauri()) throw new Error("Desktop only");
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<AlsMetadata>("read_als_metadata", { folderPath });
}
