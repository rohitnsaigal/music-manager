mod commands;

use commands::fs_scan::scan_daw_folder;
use commands::project_link::{read_project_link, write_project_link};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            scan_daw_folder,
            write_project_link,
            read_project_link
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
