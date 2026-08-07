use tauri::State;

use crate::core::AppState;
use crate::errors::AppResult;
use crate::models::PlatformInfo;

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
