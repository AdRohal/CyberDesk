/**
 * Tauri command handlers.
 *
 * Each command module maps to a feature area. Commands should remain thin and
 * delegate all business logic to the service layer.
 */
pub mod app_commands;
pub mod diagnostics_commands;
pub mod network_commands;
pub mod security_commands;
pub mod system_commands;
pub mod task_commands;
