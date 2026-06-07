use flate2::read::GzDecoder;
use serde::Serialize;
use std::fs;
use std::io::Read;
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
    pub audio_size_bytes: u64,
    pub has_session_file: bool,
    pub sub_folder_count: u32,
    pub total_file_count: u32,
    /// Present when a `.music-manager` sidecar exists in the folder.
    pub sidecar_project_id: Option<String>,
    /// BPM extracted from the Ableton .als session file, if present.
    pub bpm: Option<f32>,
}

/// Reads BPM from an Ableton Live `.als` file in `dir`.
///
/// `.als` files are gzip-compressed XML. The master tempo lives at:
///   `<Tempo><Manual Value="120" />`
/// We decompress the first 512 KB (enough to reach MasterTrack) and do a
/// simple string search — no XML parser dependency required.
fn extract_als_bpm(dir: &Path) -> Option<f32> {
    // Find the first .als file in the directory (shallow — don't recurse)
    let als_path = fs::read_dir(dir)
        .ok()?
        .flatten()
        .find(|e| {
            e.path()
                .extension()
                .and_then(|ext| ext.to_str())
                .map(|ext| ext.eq_ignore_ascii_case("als"))
                .unwrap_or(false)
        })
        .map(|e| e.path())?;

    let file = fs::File::open(&als_path).ok()?;
    let decoder = GzDecoder::new(file);
    let mut content = Vec::new();
    // Read up to 512 KB of decompressed XML — the Tempo block is near the top
    let _ = decoder.take(512 * 1024).read_to_end(&mut content);
    if content.is_empty() {
        return None;
    }
    let text = std::str::from_utf8(&content).ok()?;

    // Locate the <Tempo> block, then the first <Manual Value="…"> inside it
    let tempo_pos = text.find("<Tempo>")?;
    let after_tempo = &text[tempo_pos..];
    let prefix = "<Manual Value=\"";
    let val_start = after_tempo.find(prefix)? + prefix.len();
    let after_val = &after_tempo[val_start..];
    let val_end = after_val.find('"')?;
    after_val[..val_end].parse::<f32>().ok()
}

/// Reads the project UUID from a `.music-manager` sidecar file, if present.
fn read_sidecar(dir: &Path) -> Option<String> {
    let content = std::fs::read_to_string(dir.join(".music-manager")).ok()?;
    let prefix = "\"project_id\":\"";
    let start = content.find(prefix)? + prefix.len();
    let end = content[start..].find('"')?;
    Some(content[start..start + end].to_string())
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
    audio_size_bytes: u64,
    has_session_file: bool,
    sub_folder_count: u32,
    total_file_count: u32,
}

fn collect_stats(dir: &Path, depth: u32) -> DirStats {
    let mut stats = DirStats {
        size_bytes: 0,
        audio_file_count: 0,
        audio_size_bytes: 0,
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
                stats.audio_size_bytes += child.audio_size_bytes;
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
                    stats.audio_size_bytes += file_size;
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

/// Returns true if `dir` directly contains a DAW session file (shallow check only).
fn has_direct_session_file(dir: &Path) -> bool {
    let Ok(entries) = fs::read_dir(dir) else {
        return false;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        // .logicx is a directory bundle
        if path.is_dir() {
            if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                if ext.to_lowercase() == "logicx" {
                    return true;
                }
            }
        } else if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
            let ext_lower = ext.to_lowercase();
            if DAW_EXTENSIONS.iter().any(|(daw_ext, _)| ext_lower == *daw_ext) {
                return true;
            }
        }
    }
    false
}

/// Returns the direct non-hidden subdirectories of `dir`.
fn direct_subdirs(dir: &Path) -> Vec<std::path::PathBuf> {
    let Ok(entries) = fs::read_dir(dir) else {
        return vec![];
    };
    entries
        .flatten()
        .filter_map(|e| {
            let name = e.file_name().to_string_lossy().to_string();
            if name.starts_with('.') {
                return None;
            }
            let path = e.path();
            if path.is_dir() { Some(path) } else { None }
        })
        .collect()
}

/// Recursively discovers project folders under `dir`.
///
/// A folder is treated as a project if it directly contains a DAW session file,
/// or if it is a leaf directory (no subdirs) — those are idea/reference folders.
/// A folder with subdirs but no direct session file is treated as a container
/// and recursed into, up to `max_depth`.
fn discover_projects(dir: &Path, depth: u32, max_depth: u32, result: &mut Vec<FolderEntry>) {
    let Ok(read) = fs::read_dir(dir) else { return };

    for entry in read.flatten() {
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

        let path = entry.path();
        let subdirs = direct_subdirs(&path);
        let is_project = has_direct_session_file(&path) || subdirs.is_empty();

        if is_project || depth >= max_depth {
            let entry_path = path.to_string_lossy().to_string();
            let last_modified = meta
                .modified()
                .ok()
                .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                .map(|d| d.as_secs() as i64);
            let daw_hint = detect_daw(&path);
            let stats = collect_stats(&path, 0);
            let sidecar_project_id = read_sidecar(&path);

            // Extract BPM from .als for Ableton projects
            let bpm = match daw_hint.as_deref() {
                Some("Ableton Live") => extract_als_bpm(&path),
                _ => None,
            };

            result.push(FolderEntry {
                name,
                path: entry_path,
                daw_hint,
                last_modified,
                size_bytes: stats.size_bytes,
                audio_file_count: stats.audio_file_count,
                audio_size_bytes: stats.audio_size_bytes,
                has_session_file: stats.has_session_file,
                sub_folder_count: stats.sub_folder_count,
                total_file_count: stats.total_file_count,
                sidecar_project_id,
                bpm,
            });
        } else {
            // Container folder — recurse to find projects inside
            discover_projects(&path, depth + 1, max_depth, result);
        }
    }
}

#[tauri::command]
pub async fn scan_daw_folder(path: String) -> Result<Vec<FolderEntry>, String> {
    let root = Path::new(&path);
    if !root.is_dir() {
        return Err(format!("Path is not a directory: {}", path));
    }

    let mut result: Vec<FolderEntry> = Vec::new();
    discover_projects(root, 0, 3, &mut result);
    result.sort_by(|a, b| b.last_modified.cmp(&a.last_modified));
    Ok(result)
}
