/**
 * Application configuration.
 *
 * Holds static runtime settings that do not change during execution.
 * CyberDesk is stateless, so this config does not include data directories
 * or database paths.
 */
#[derive(Debug, Clone)]
pub struct AppConfig {
    /// Current application version.
    pub version: String,
}

impl AppConfig {
    /// Loads the application configuration.
    pub fn load() -> Self {
        Self {
            version: env!("CARGO_PKG_VERSION").to_string(),
        }
    }
}
