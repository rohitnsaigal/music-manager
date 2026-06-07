import { isTauri } from "./platform";
import type { FolderEntry } from "@music-manager/types";

export async function scanDawFolder(path: string): Promise<FolderEntry[]> {
  if (!isTauri()) return [];
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<FolderEntry[]>("scan_daw_folder", { path });
}

export async function revealInFinder(path: string): Promise<void> {
  if (!isTauri()) return;
  const { revealItemInDir } = await import("@tauri-apps/plugin-opener");
  await revealItemInDir(path);
}

export async function writeProjectLink(
  folderPath: string,
  projectId: string
): Promise<void> {
  if (!isTauri()) return;
  const { invoke } = await import("@tauri-apps/api/core");
  await invoke("write_project_link", { folderPath, projectId });
}
