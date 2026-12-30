#[tauri::command]
fn get_launcher_info() -> serde_json::Value {
    serde_json::json!({
        "name": "Kushu Launcher",
        "version": env!("CARGO_PKG_VERSION"),
        "engine": "rust-tauri-v2"
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_launcher_info])
        .run(tauri::generate_context!())
        .expect("error while running Kushu Launcher");
}
