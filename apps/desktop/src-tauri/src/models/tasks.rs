use serde::{Deserialize, Serialize};

/// One running process.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProcessEntry {
    pub pid: u32,
    pub parent_pid: Option<u32>,
    pub name: String,
    /// Full path of the executable, when the system lets us read it.
    pub exe: Option<String>,
    /// Share of the whole CPU (all cores), 0-100.
    pub cpu_percent: f32,
    /// Working-set memory in bytes.
    pub memory_bytes: u64,
    /// Start time, seconds since the Unix epoch.
    pub start_time: u64,
    pub status: String,
    /// True when the process owns a visible window, i.e. it is an "app" rather than background.
    pub has_window: bool,
    /// True for processes the app refuses to end (system-critical, or CyberDesk itself).
    pub protected: bool,
    /// False when Windows would refuse to let this program end it (system-owned, another user's,
    /// or elevated) unless CyberDesk runs as administrator. Always false when `protected`.
    pub can_end: bool,
}

/// One Windows service.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServiceEntry {
    pub name: String,
    pub display_name: String,
    /// "running", "stopped", "starting", "stopping", "paused"
    pub state: String,
    /// Process that hosts the service while it runs (0 when stopped).
    pub pid: u32,
    /// "own" (one process) or "shared" (hosted together with other services, e.g. svchost)
    pub kind: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TaskSnapshot {
    pub processes: Vec<ProcessEntry>,
    pub services: Vec<ServiceEntry>,
    pub cpu_count: usize,
    pub cpu_percent: f32,
    pub memory_total: u64,
    pub memory_used: u64,
    pub taken_at: String,
}

/// Identifies a process precisely: PID alone can be reused by the OS after a process exits.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EndTarget {
    pub pid: u32,
    pub name: String,
    pub start_time: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EndResult {
    pub pid: u32,
    pub name: String,
    pub ok: bool,
    pub message: String,
}
