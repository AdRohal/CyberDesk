use crate::errors::AppResult;
use crate::models::{AppMetadata, Platform, PlatformInfo};

/**
 * Application-level service.
 *
 * Orchestrates stateless use cases related to application metadata and
 * platform information. Services depend on domain models, not on
 * Tauri-specific types or persistence layers.
 */
#[derive(Debug, Clone, Default)]
pub struct AppService {}

impl AppService {
    /// Creates a new stateless AppService.
    pub fn new() -> Self {
        Self {}
    }

    /// Returns metadata about the application.
    pub fn metadata(&self) -> AppResult<AppMetadata> {
        Ok(AppMetadata {
            name: "CyberDesk".to_string(),
            version: env!("CARGO_PKG_VERSION").to_string(),
            platform: current_platform(),
        })
    }

    /// Returns platform-specific diagnostic information.
    pub fn platform_info(&self) -> AppResult<PlatformInfo> {
        Ok(PlatformInfo {
            platform: current_platform(),
            arch: std::env::consts::ARCH.to_string(),
            os_version: None,
        })
    }
}

/// Returns the current platform as a domain enum.
fn current_platform() -> Platform {
    #[cfg(target_os = "windows")]
    {
        Platform::Windows
    }
    #[cfg(target_os = "linux")]
    {
        Platform::Linux
    }
    #[cfg(target_os = "macos")]
    {
        Platform::Macos
    }
    #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
    {
        Platform::Linux
    }
}
