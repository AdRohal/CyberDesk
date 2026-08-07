use chrono::Local;

use crate::AppResult;
use crate::models::{BackendStatus, RuntimeInfo, SystemInfo};

/// System information service.
///
/// Provides stateless access to system and runtime information.
/// No caching, no persistence—each call collects current data.
#[derive(Debug, Clone)]
pub struct SystemService {
    start_time: std::time::Instant,
}
impl Default for SystemService {
    fn default() -> Self {
        Self {
            start_time: std::time::Instant::now(),
        }
    }
}
impl SystemService {
    /// Creates a new SystemService with startup time recorded.
    pub fn new() -> Self {
        Self {
            start_time: std::time::Instant::now(),
        }
    }

    /// Returns current system information (CPU, memory, platform).
    pub fn system_info(&self) -> AppResult<SystemInfo> {
        let now = Local::now();
        let current_time = now.format("%Y-%m-%d %H:%M:%S").to_string();

        Ok(SystemInfo {
            platform: self.get_platform(),
            arch: std::env::consts::ARCH.to_string(),
            cpu_count: num_cpus::get(),
            memory_available: self.get_memory_available(),
            memory_total: self.get_memory_total(),
            current_time,
        })
    }

    /// Returns runtime information about the backend.
    pub fn runtime_info(&self) -> AppResult<RuntimeInfo> {
        Ok(RuntimeInfo {
            tauri_version: env!("CARGO_PKG_VERSION").to_string(),
            rust_version: self.get_rust_version(),
            backend_ready: true,
            uptime_ms: self.start_time.elapsed().as_millis(),
        })
    }

    /// Returns backend connection and readiness status.
    pub fn backend_status(&self) -> AppResult<BackendStatus> {
        let environment = if cfg!(debug_assertions) {
            "development".to_string()
        } else {
            "production".to_string()
        };

        Ok(BackendStatus {
            connected: true,
            ready: true,
            message: "Backend is operational".to_string(),
            environment,
        })
    }

    /// Helper: Get current platform enum.
    fn get_platform(&self) -> crate::models::Platform {
        #[cfg(target_os = "windows")]
        {
            crate::models::Platform::Windows
        }
        #[cfg(target_os = "linux")]
        {
            crate::models::Platform::Linux
        }
        #[cfg(target_os = "macos")]
        {
            crate::models::Platform::Macos
        }
    }

    /// Helper: Get available memory in bytes.
    fn get_memory_available(&self) -> Option<u64> {
        // Try to use system_stat if available; otherwise return None
        #[cfg(target_os = "linux")]
        {
            self.linux_memory_available()
        }
        #[cfg(not(target_os = "linux"))]
        {
            None
        }
    }

    /// Helper: Get total memory in bytes.
    fn get_memory_total(&self) -> Option<u64> {
        // Try to get total system memory
        #[cfg(target_os = "linux")]
        {
            self.linux_memory_total()
        }
        #[cfg(not(target_os = "linux"))]
        {
            None
        }
    }

    /// Helper: Get Rust version info.
    fn get_rust_version(&self) -> String {
        env!("CARGO_PKG_RUST_VERSION")
            .split('-')
            .next()
            .unwrap_or("unknown")
            .to_string()
    }

    #[cfg(target_os = "linux")]
    fn linux_memory_available(&self) -> Option<u64> {
        std::fs::read_to_string("/proc/meminfo")
            .ok()
            .and_then(|content| {
                content
                    .lines()
                    .find(|line| line.starts_with("MemAvailable:"))
                    .and_then(|line| {
                        line.split_whitespace()
                            .nth(1)
                            .and_then(|val| val.parse::<u64>().ok())
                            .map(|kb| kb * 1024)
                    })
            })
    }

    #[cfg(target_os = "linux")]
    fn linux_memory_total(&self) -> Option<u64> {
        std::fs::read_to_string("/proc/meminfo")
            .ok()
            .and_then(|content| {
                content
                    .lines()
                    .find(|line| line.starts_with("MemTotal:"))
                    .and_then(|line| {
                        line.split_whitespace()
                            .nth(1)
                            .and_then(|val| val.parse::<u64>().ok())
                            .map(|kb| kb * 1024)
                    })
            })
    }
}
