use tauri::State;

use crate::core::AppState;
use crate::errors::AppResult;
use crate::models::AppMetadata;

/**
 * Tauri commands for application-level operations.
 *
 * Command handlers are intentionally thin. They deserialize input, delegate
 * to services, and return results. All business logic lives in services.
 *
 * CyberDesk is stateless: no settings are persisted between sessions.
 */

/// Returns metadata about the CyberDesk application.
#[tauri::command]
pub fn get_app_metadata(state: State<AppState>) -> AppResult<AppMetadata> {
    state.app_service.metadata()
}
