use std::path::Path;

/// Writes a `.music-manager` sidecar file into `folder_path` containing the
/// project UUID. This file survives folder moves and lets the scanner
/// auto-relink the project even if `linked_folder_path` is stale.
#[tauri::command]
pub async fn write_project_link(folder_path: String, project_id: String) -> Result<(), String> {
    let folder = Path::new(&folder_path);
    if !folder.is_dir() {
        return Err(format!("Not a directory: {}", folder_path));
    }
    let sidecar = folder.join(".music-manager");
    let content = format!("{{\"project_id\":\"{}\"}}", project_id);
    std::fs::write(&sidecar, content).map_err(|e| e.to_string())?;
    Ok(())
}

/// Reads the `.music-manager` sidecar from `folder_path` and returns the
/// stored project UUID, or null if the file doesn't exist or is malformed.
#[tauri::command]
pub async fn read_project_link(folder_path: String) -> Option<String> {
    let sidecar = Path::new(&folder_path).join(".music-manager");
    let content = std::fs::read_to_string(&sidecar).ok()?;
    // Parse {"project_id":"<uuid>"} — simple string search, no full JSON parser needed
    let prefix = "\"project_id\":\"";
    let start = content.find(prefix)? + prefix.len();
    let rest = &content[start..];
    let end = rest.find('"')?;
    Some(rest[..end].to_string())
}
