"use client";

import { FolderPicker } from "@/components/folders/FolderPicker";
import { FolderScanResult } from "@/components/folders/FolderScanResult";
import { useFolderScan } from "@/hooks/useFolderScan";

export default function FoldersSettingsPage() {
  const { pickAndScan, scanning, entries, rootPath, error } = useFolderScan();

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-lg font-semibold text-white mb-2">DAW Project Folders</h1>
      <p className="text-sm text-[#666] mb-6">
        Choose your DAW projects root folder to scan and link sessions to your projects.
      </p>

      <FolderPicker onPick={pickAndScan} loading={scanning} rootPath={rootPath} />

      {error && (
        <p className="text-sm text-red-400 mt-3">{error}</p>
      )}

      {entries.length > 0 && (
        <div className="mt-6">
          <FolderScanResult entries={entries} />
        </div>
      )}

      {!rootPath && (
        <div className="mt-8 bg-[#141414] border border-[#1e1e1e] rounded-lg p-5">
          <h3 className="text-sm font-medium text-white mb-2">Recommended folder structure</h3>
          <pre className="text-xs text-[#666] font-mono leading-relaxed">
{`~/Music/Projects/
├── My Track Name/
│   ├── Project Files/    ← .als, .logicx, .flp
│   ├── Samples/
│   ├── Renders/
│   ├── Stems/
│   └── References/
└── Another Track/
    └── ...`}
          </pre>
        </div>
      )}
    </div>
  );
}
