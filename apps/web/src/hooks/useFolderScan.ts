"use client";

import { useState } from "react";
import { scanDawFolder } from "@/lib/tauri/fs";
import { openDirectoryPicker } from "@/lib/tauri/dialog";
import type { FolderEntry } from "@music-manager/types";

export function useFolderScan() {
  const [scanning, setScanning] = useState(false);
  const [entries, setEntries] = useState<FolderEntry[]>([]);
  const [rootPath, setRootPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pickAndScan() {
    setError(null);
    const path = await openDirectoryPicker();
    if (!path) return;

    setRootPath(path);
    setScanning(true);
    try {
      const result = await scanDawFolder(path);
      setEntries(result);
    } catch (e) {
      setError("Failed to scan folder");
      console.error(e);
    } finally {
      setScanning(false);
    }
  }

  return { pickAndScan, scanning, entries, rootPath, error };
}
