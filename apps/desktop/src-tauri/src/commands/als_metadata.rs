use flate2::read::GzDecoder;
use serde::Serialize;
use std::io::Read;
use std::path::Path;

#[derive(Serialize)]
pub struct AlsMetadata {
    pub bpm: Option<f64>,
    pub key: Option<String>,
}

const ROOT_NOTE_NAMES: &[&str] = &[
    "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
];

fn find_als_file(folder: &Path) -> Option<std::path::PathBuf> {
    let entries = std::fs::read_dir(folder).ok()?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_file() {
            if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                if ext.to_lowercase() == "als" {
                    return Some(path);
                }
            }
        }
    }
    None
}

/// Extracts BPM from the MasterTrack Tempo device.
/// Looks for `<Tempo>` then the first `<Manual Value="..." />` after it.
fn extract_bpm(xml: &str) -> Option<f64> {
    let tempo_pos = xml.find("<Tempo>")?;
    let after_tempo = &xml[tempo_pos..];
    let marker = "<Manual Value=\"";
    let manual_pos = after_tempo.find(marker)?;
    let value_start = manual_pos + marker.len();
    let after_value = &after_tempo[value_start..];
    let end = after_value.find('"')?;
    after_value[..end].parse::<f64>().ok()
}

/// Extracts key from `<ScaleInformation>` block (Live 11+).
fn extract_key(xml: &str) -> Option<String> {
    let scale_pos = xml.find("<ScaleInformation>")?;
    // Only look at the next 500 chars to stay in the right block
    let end = (scale_pos + 500).min(xml.len());
    let block = &xml[scale_pos..end];

    let root_marker = "<RootNote Value=\"";
    let root_pos = block.find(root_marker)?;
    let root_val_start = root_pos + root_marker.len();
    let root_end = block[root_val_start..].find('"')?;
    let root_idx: usize = block[root_val_start..root_val_start + root_end]
        .parse()
        .ok()?;
    let root_note = ROOT_NOTE_NAMES.get(root_idx % 12)?;

    let name_marker = "<Name Value=\"";
    let name_pos = block.find(name_marker)?;
    let name_val_start = name_pos + name_marker.len();
    let name_end = block[name_val_start..].find('"')?;
    let scale_name = &block[name_val_start..name_val_start + name_end];

    if scale_name.is_empty() {
        Some(root_note.to_string())
    } else {
        Some(format!("{} {}", root_note, scale_name))
    }
}

#[tauri::command]
pub async fn read_als_metadata(folder_path: String) -> Result<AlsMetadata, String> {
    let folder = Path::new(&folder_path);
    let als_path =
        find_als_file(folder).ok_or_else(|| "No .als file found in folder".to_string())?;

    let file = std::fs::File::open(&als_path).map_err(|e| e.to_string())?;
    let mut gz = GzDecoder::new(file);
    let mut xml = String::new();
    gz.read_to_string(&mut xml).map_err(|e| e.to_string())?;

    Ok(AlsMetadata {
        bpm: extract_bpm(&xml),
        key: extract_key(&xml),
    })
}
