use serde::Serialize;
use std::fs;
use std::path::Path;
use std::time::UNIX_EPOCH;

#[derive(Serialize)]
pub struct FolderEntry {
    pub name: String,
    pub path: String,
    pub daw_hint: Option<String>,
    pub last_modified: Option<i64>,
    pub size_bytes: u64,
    pub audio_file_count: u32,
    pub has_session_file: bool,
    pub sub_folder_count: u32,
    pub total_file_count: u32,
}

const DAW_EXTENSIONS: &[(&str, &str)] = &[
    ("als", "Ableton Live"),
    ("alp", "Ableton Live"),
    ("logicx", "Logic Pro"),
    ("flp", "FL Studio"),
    ("ptx", "Pro Tools"),
    ("rpp", "Reaper"),
    ("cpr", "Cubase"),
    ("song", "Studio One"),
    ("bwproject", "Bitwig"),
    ("reason", "Reason"),
];

const AUDIO_EXTENSIONS: &[&str] = &[
    "wav", "wave", "aif", "aiff", "mp3", "flac", "ogg", "m4a", "opus", "aac", "mid", "midi",
];

/// Detects likely DAW type from file extensions found in a directory.
fn detect_daw(dir: &Path) -> Option<String> {
    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            // Check for .logicx bundle (a directory)
            if path.is_dir() {
                if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                    if ext.to_lowercase() == "logicx" {
                        return Some("Logic Pro".to_string());
                    }
                }
            }
            if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                let ext_lower = ext.to_lowercase();
                for (daw_ext, daw_name) in DAW_EXTENSIONS {
                    if ext_lower == *daw_ext {
                        return Some(daw_name.to_string());
                    }
                }
            }
        }
    }
    None
}

/// Recursively walks a directory collecting stats.
struct DirStats {
    size_bytes: u64,
    audio_file_count: u32,
    has_session_file: bool,
    sub_folder_count: u32,
    total_file_count: u32,
}

fn collect_stats(dir: &Path, depth: u32) -> DirStats {
    let mut stats = DirStats {
        size_bytes: 0,
        audio_file_count: 0,
        has_session_file: false,
        sub_folder_count: 0,
        total_file_count: 0,
    };

    let entries = match fs::read_dir(dir) {
        Ok(e) => e,
        Err(_) => return stats,
    };

    for entry in entries.flatten() {
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();
        if name.starts_with('.') {
            continue;
        }

        if path.is_dir() {
            stats.sub_folder_count += 1;
            // Check if this dir is a .logicx bundle (session file)
            if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                if ext.to_lowercase() == "logicx" {
                    stats.has_session_file = true;
                }
            }
            // Recurse up to depth 3 to catch nested sessions/samples
            if depth < 3 {
                let child = collect_stats(&path, depth + 1);
                stats.size_bytes += child.size_bytes;
                stats.audio_file_count += child.audio_file_count;
                stats.has_session_file = stats.has_session_file || child.has_session_file;
                stats.total_file_count += child.total_file_count;
                // Don't add sub_folder_count recursively — only track top-level
            }
        } else {
            let meta = entry.metadata().ok();
            let file_size = meta.as_ref().map(|m| m.len()).unwrap_or(0);
            stats.size_bytes += file_size;
            stats.total_file_count += 1;

            if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                let ext_lower = ext.to_lowercase();

                // Check audio extensions
                if AUDIO_EXTENSIONS.contains(&ext_lower.as_str()) {
                    stats.audio_file_count += 1;
                }

                // Check DAW session extensions
                for (daw_ext, _) in DAW_EXTENSIONS {
                    if ext_lower == *daw_ext {
                        stats.has_session_file = true;
                        break;
                    }
                }
            }
        }
    }

    stats
}

#[tauri::command]
pub async fn scan_daw_folder(path: String) -> Result<Vec<FolderEntry>, String> {
    let root = Path::new(&path);
    if !root.is_dir() {
        return Err(format!("Path is not a directory: {}", path));
    }

    let entries = fs::read_dir(root).map_err(|e| e.to_string())?;
    let mut result: Vec<FolderEntry> = Vec::new();

    for entry in entries.flatten() {
        let meta = match entry.metadata() {
            Ok(m) => m,
            Err(_) => continue,
        };

        if !meta.is_dir() {
            continue;
        }

        let name = entry.file_name().to_string_lossy().to_string();
        if name.starts_with('.') {
            continue;
        }

        let entry_path = entry.path().to_string_lossy().to_string();
        let last_modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_secs() as i64);

        let daw_hint = detect_daw(&entry.path());
        let stats = collect_stats(&entry.path(), 0);

        result.push(FolderEntry {
            name,
            path: entry_path,
            daw_hint,
            last_modified,
            size_bytes: stats.size_bytes,
            audio_file_count: stats.audio_file_count,
            has_session_file: stats.has_session_file,
            sub_folder_count: stats.sub_folder_count,
            total_file_count: stats.total_file_count,
        });
    }

    result.sort_by(|a, b| b.last_modified.cmp(&a.last_modified));
    Ok(result)
}
