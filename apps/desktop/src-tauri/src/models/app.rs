use serde::{Deserialize, Serialize};

/**
 * Domain models for the core application.
 *
 * These models are intentionally free of infrastructure concerns and are
 * used by services, commands, and the frontend via generated bindings.
 */

/// Application metadata exposed to the frontend.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppMetadata {
    pub name: String,
    pub version: String,
    pub platform: Platform,
}

/// Supported target platforms.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Platform {
    Windows,
    Linux,
    Macos,
}

/// Platform-specific information for diagnostics.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlatformInfo {
    pub platform: Platform,
    pub arch: String,
    pub os_version: Option<String>,
}
