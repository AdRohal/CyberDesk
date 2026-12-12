use tauri::Manager;

pub mod commands;
pub mod config;
pub mod core;
pub mod errors;
pub mod models;
pub mod services;
pub mod utils;

pub use errors::AppResult;

use crate::core::app_state::AppState;
use crate::utils::logging::setup_logging;

/**
 * Runs the Tauri application.
 *
 * This function is the main entry point for the desktop backend. It:
 * - Initializes logging.
 * - Builds the lightweight application state (config, services).
 * - Registers Tauri commands and plugins.
 * - Runs the event loop.
 *
 * CyberDesk is intentionally stateless: no database, no local persistence,
 * no user accounts. Each command performs an operation and returns a result.
 */
pub fn run() {
    // Initialize logging early so any startup issues are captured.
    setup_logging();

    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_shell::init())
        .manage(AppState::new())
        .manage(services::task_service::TaskService::new())
        .invoke_handler(tauri::generate_handler![
            commands::app_commands::get_app_metadata,
            commands::system_commands::get_platform_info,
            commands::system_commands::get_system_info,
            commands::system_commands::get_runtime_info,
            commands::system_commands::get_backend_status,
            // Security commands
            commands::security_commands::generate_password,
            commands::security_commands::generate_multiple_passwords,
            commands::security_commands::hash_text,
            commands::security_commands::compare_hashes,
            commands::security_commands::calculate_entropy,
            commands::security_commands::hash_file,
            // Network commands
            commands::network_commands::get_network_info,
            commands::diagnostics_commands::tcp_latency,
            commands::diagnostics_commands::port_check,
            commands::diagnostics_commands::list_interfaces,
            commands::diagnostics_commands::dns_lookup,
            commands::diagnostics_commands::inspect_tls,
            // Task manager commands
            commands::task_commands::get_task_snapshot,
            commands::task_commands::end_processes,
        ])
        .setup(|app| {
            log::info!("CyberDesk backend initialized");

            // Show the main window once the backend is ready.
            if let Some(window) = app.get_webview_window("main") {
                window.show()?;
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running CyberDesk application");
}
