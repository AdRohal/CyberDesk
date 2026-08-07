use tauri::State;

use crate::core::AppState;
use crate::errors::AppResult;
use crate::models::{BackendStatus, PlatformInfo, RuntimeInfo, SystemInfo};

/**
 * Tauri commands for system-level operations.
 *
 * These commands expose platform information and will later be expanded to
 * support system information, process viewing, and network interfaces.
 */

/// Returns platform-specific diagnostic information.
#[tauri::command]
pub fn get_platform_info(state: State<AppState>) -> AppResult<PlatformInfo> {
    state.app_service.platform_info()
}

/// Returns current system information (CPU, memory, time).
#[tauri::command]
pub fn get_system_info(state: State<AppState>) -> AppResult<SystemInfo> {
    state.system_service.system_info()
}

/// Returns runtime information about the backend.
#[tauri::command]
pub fn get_runtime_info(state: State<AppState>) -> AppResult<RuntimeInfo> {
    state.system_service.runtime_info()
}

/// Returns backend connection and readiness status.
#[tauri::command]
pub fn get_backend_status(state: State<AppState>) -> AppResult<BackendStatus> {
    state.system_service.backend_status()
}
