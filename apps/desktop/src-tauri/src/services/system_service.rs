use chrono::Local;

use crate::models::{BackendStatus, RuntimeInfo, SystemInfo};
use crate::AppResult;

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
            tauri_version: tauri::VERSION.to_string(),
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
        #[cfg(target_os = "windows")]
        {
            self.windows_memory().map(|(_, available)| available)
        }
        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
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
        #[cfg(target_os = "windows")]
        {
            self.windows_memory().map(|(total, _)| total)
        }
        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
        {
            None
        }
    }

    /// Helper: the Rust compiler version the app was built with (recorded by build.rs).
    fn get_rust_version(&self) -> String {
        env!("CYBERDESK_RUSTC_VERSION").to_string()
    }

    /// Physical memory as (total, available) in bytes, from the Windows API.
    #[cfg(target_os = "windows")]
    fn windows_memory(&self) -> Option<(u64, u64)> {
        use windows_sys::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};

        // SAFETY: MEMORYSTATUSEX is plain data; dwLength is set as the API requires and the
        // struct outlives the call.
        unsafe {
            let mut status: MEMORYSTATUSEX = std::mem::zeroed();
            status.dwLength = std::mem::size_of::<MEMORYSTATUSEX>() as u32;
            (GlobalMemoryStatusEx(&mut status) != 0)
                .then_some((status.ullTotalPhys, status.ullAvailPhys))
        }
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

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(any(target_os = "linux", target_os = "windows"))]
    #[test]
    fn memory_is_reported_and_consistent() {
        let info = SystemService::new().system_info().unwrap();
        let total = info
            .memory_total
            .expect("total memory should be known on this OS");
        let available = info
            .memory_available
            .expect("available memory should be known on this OS");
        assert!(total > 256 * 1024 * 1024, "total looks wrong: {total}");
        assert!(
            available > 0 && available <= total,
            "available {available} vs total {total}"
        );
    }

    #[test]
    fn runtime_versions_are_real() {
        let runtime = SystemService::new().runtime_info().unwrap();
        assert_eq!(runtime.tauri_version, tauri::VERSION);
        assert_ne!(
            runtime.tauri_version,
            env!("CARGO_PKG_VERSION"),
            "must not be the app's own version"
        );
        assert!(
            runtime
                .rust_version
                .chars()
                .next()
                .is_some_and(|c| c.is_ascii_digit()),
            "{}",
            runtime.rust_version
        );
    }
}
