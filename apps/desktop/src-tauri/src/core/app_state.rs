use crate::config::AppConfig;
use crate::services::app_service::AppService;

/**
 * Global application state shared across Tauri commands.
 *
 * This struct is managed by Tauri and passed to every command handler. It
 * wires together configuration and services. CyberDesk is stateless, so no
 * database or persistence layer is included.
 */
pub struct AppState {
    pub config: AppConfig,
    pub app_service: AppService,
}

impl AppState {
    /// Initializes the lightweight application state.
    pub fn new() -> Self {
        let config = AppConfig::load();
        let app_service = AppService::new();

        Self {
            config,
            app_service,
        }
    }
}

impl Default for AppState {
    fn default() -> Self {
        Self::new()
    }
}
