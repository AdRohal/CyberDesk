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

/// System information including CPU, memory, and environment.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SystemInfo {
    pub platform: Platform,
    pub arch: String,
    pub cpu_count: usize,
    pub memory_available: Option<u64>,
    pub memory_total: Option<u64>,
    pub current_time: String,
}

/// Runtime information about the Tauri backend.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RuntimeInfo {
    pub tauri_version: String,
    pub rust_version: String,
    pub backend_ready: bool,
    pub uptime_ms: u128,
}

/// Backend application status.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BackendStatus {
    pub connected: bool,
    pub ready: bool,
    pub message: String,
    pub environment: String,
}

/// Password strength assessment
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum PasswordStrength {
    Weak,
    Medium,
    Strong,
    VeryStrong,
}
