mod commands;

use commands::als_metadata::read_als_metadata;
use commands::fs_scan::scan_daw_folder;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![scan_daw_folder, read_als_metadata])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
