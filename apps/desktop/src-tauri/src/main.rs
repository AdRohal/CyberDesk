// Prevents additional console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

/**
 * CyberDesk desktop application entry point.
 *
 * Delegates to the library `run` function so the backend can be tested
 * and structured independently of the Tauri binary.
 */
fn main() {
    cyberdesk_lib::run();
}
