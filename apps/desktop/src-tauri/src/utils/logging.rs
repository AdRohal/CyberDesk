/**
 * Logging utilities.
 *
 * Configures the global logger for the CyberDesk backend.
 */

/// Sets up the default logging backend.
pub fn setup_logging() {
    // tauri-plugin-log is configured in lib.rs via the plugin builder.
    // This function is a hook for any additional log initialization.
    log::debug!("Logging subsystem initialized");
}
