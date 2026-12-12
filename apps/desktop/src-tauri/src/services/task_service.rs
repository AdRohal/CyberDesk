//! Task manager backend: process and service snapshots, and ending processes safely.
//!
//! The process list is read with the `sysinfo` crate and, on Windows, the service list and
//! window ownership come from native Win32 calls. The only state kept is the previous CPU
//! sample inside the `System` object, which is needed to turn counters into percentages. It
//! lives in memory and is never written anywhere.

use std::sync::{Arc, Mutex};
use std::time::Duration;

use sysinfo::{Pid, ProcessRefreshKind, ProcessesToUpdate, System};

use crate::errors::AppError;
use crate::models::{EndResult, EndTarget, ProcessEntry, ServiceEntry, TaskSnapshot};
use crate::AppResult;

/// Windows processes that must never be ended: stopping them crashes or locks the machine.
const CRITICAL_NAMES: [&str; 12] = [
    "system",
    "system idle process",
    "registry",
    "memory compression",
    "secure system",
    "smss.exe",
    "csrss.exe",
    "wininit.exe",
    "winlogon.exe",
    "services.exe",
    "lsass.exe",
    "fontdrvhost.exe",
];

/// Why a process may not be ended, or `None` when it may be.
pub fn protection_reason(pid: u32, name: &str, own_pid: u32) -> Option<&'static str> {
    if pid == own_pid {
        return Some("This is CyberDesk itself");
    }
    if pid <= 4 {
        return Some("System process");
    }
    if CRITICAL_NAMES.contains(&name.to_lowercase().as_str()) {
        return Some("Windows would crash or lock if this ended");
    }
    None
}

#[derive(Clone)]
pub struct TaskService {
    system: Arc<Mutex<System>>,
    primed: Arc<Mutex<bool>>,
}

impl Default for TaskService {
    fn default() -> Self {
        Self::new()
    }
}

impl TaskService {
    pub fn new() -> Self {
        Self {
            system: Arc::new(Mutex::new(System::new())),
            primed: Arc::new(Mutex::new(false)),
        }
    }

    /// Current processes and services. CPU percentages are measured since the previous call.
    pub fn snapshot(&self) -> AppResult<TaskSnapshot> {
        let mut system = self
            .system
            .lock()
            .map_err(|_| AppError::Internal("Task data is locked".into()))?;
        let mut primed = self
            .primed
            .lock()
            .map_err(|_| AppError::Internal("Task data is locked".into()))?;

        system.refresh_processes_specifics(
            ProcessesToUpdate::All,
            true,
            ProcessRefreshKind::everything(),
        );
        system.refresh_cpu_usage();
        system.refresh_memory();
        if !*primed {
            // CPU use is a difference between two samples, so the very first call needs a second one
            std::thread::sleep(sysinfo::MINIMUM_CPU_UPDATE_INTERVAL + Duration::from_millis(50));
            system.refresh_processes_specifics(
                ProcessesToUpdate::All,
                true,
                ProcessRefreshKind::everything(),
            );
            system.refresh_cpu_usage();
            *primed = true;
        }

        let cpu_count = system.cpus().len().max(1);
        let own_pid = std::process::id();
        let windowed = Self::windowed_pids();

        let mut processes: Vec<ProcessEntry> = system
            .processes()
            .iter()
            .map(|(pid, process)| {
                let pid = pid.as_u32();
                let name = process.name().to_string_lossy().to_string();
                let protected = protection_reason(pid, &name, own_pid).is_some();
                ProcessEntry {
                    pid,
                    parent_pid: process.parent().map(|p| p.as_u32()),
                    protected,
                    can_end: !protected && Self::may_end(pid),
                    name,
                    exe: process.exe().map(|p| p.display().to_string()),
                    cpu_percent: (process.cpu_usage() / cpu_count as f32 * 10.0).round() / 10.0,
                    memory_bytes: process.memory(),
                    start_time: process.start_time(),
                    status: format!("{:?}", process.status()),
                    has_window: windowed.contains(&pid),
                }
            })
            .collect();
        processes.sort_by_key(|p| p.pid);

        Ok(TaskSnapshot {
            processes,
            services: Self::services(),
            cpu_count,
            cpu_percent: (system.global_cpu_usage() * 10.0).round() / 10.0,
            memory_total: system.total_memory(),
            memory_used: system.used_memory(),
            taken_at: chrono::Local::now().to_rfc3339(),
        })
    }

    /// Ends each target that is still the same process (same PID, name and start time) and is
    /// not protected. One result per target, so a partial failure is visible.
    pub fn end_processes(&self, targets: Vec<EndTarget>) -> AppResult<Vec<EndResult>> {
        if targets.is_empty() {
            return Err(AppError::Validation("Nothing was selected".into()));
        }
        if targets.len() > 500 {
            return Err(AppError::Validation("Too many processes at once".into()));
        }

        let mut system = self
            .system
            .lock()
            .map_err(|_| AppError::Internal("Task data is locked".into()))?;
        system.refresh_processes_specifics(
            ProcessesToUpdate::All,
            true,
            ProcessRefreshKind::everything(),
        );
        let own_pid = std::process::id();

        Ok(targets
            .into_iter()
            .map(|target| {
                let outcome = Self::end_one(&system, &target, own_pid);
                EndResult {
                    pid: target.pid,
                    name: target.name,
                    ok: outcome.is_ok(),
                    message: outcome.unwrap_or_else(|reason| reason),
                }
            })
            .collect())
    }

    fn end_one(system: &System, target: &EndTarget, own_pid: u32) -> Result<String, String> {
        if let Some(reason) = protection_reason(target.pid, &target.name, own_pid) {
            return Err(format!("Not ended: {reason}"));
        }
        let process = system
            .process(Pid::from_u32(target.pid))
            .ok_or_else(|| "Already closed".to_string())?;
        // the PID may have been reused by another program since the list was drawn
        if process.name().to_string_lossy() != target.name.as_str()
            || process.start_time() != target.start_time
        {
            return Err("Skipped: that PID now belongs to a different program".into());
        }
        Self::terminate(process, target.pid)
    }

    #[cfg(target_os = "windows")]
    fn terminate(_process: &sysinfo::Process, pid: u32) -> Result<String, String> {
        use super::windows_native::{terminate, TerminateError};
        match terminate(pid, 2000) {
            Ok(()) => Ok("Ended".into()),
            Err(TerminateError::AccessDenied) => {
                Err("Needs administrator rights (Windows owns this process)".into())
            }
            Err(TerminateError::NotFound) => Err("Already closed".into()),
            Err(TerminateError::StillRunning) => {
                Err("Asked to end, but it was still running 2 seconds later".into())
            }
            Err(TerminateError::Other(code)) => {
                Err(format!("Windows could not end it (error {code})"))
            }
        }
    }

    #[cfg(not(target_os = "windows"))]
    fn terminate(process: &sysinfo::Process, _pid: u32) -> Result<String, String> {
        if process.kill() {
            Ok("Ended".into())
        } else {
            Err("The system refused (you may need administrator rights)".into())
        }
    }

    #[cfg(target_os = "windows")]
    fn may_end(pid: u32) -> bool {
        super::windows_native::can_terminate(pid)
    }

    #[cfg(not(target_os = "windows"))]
    fn may_end(_pid: u32) -> bool {
        true
    }

    #[cfg(target_os = "windows")]
    fn windowed_pids() -> std::collections::HashSet<u32> {
        super::windows_native::pids_with_windows()
    }

    #[cfg(not(target_os = "windows"))]
    fn windowed_pids() -> std::collections::HashSet<u32> {
        Default::default()
    }

    #[cfg(target_os = "windows")]
    fn services() -> Vec<ServiceEntry> {
        super::windows_native::list_services().unwrap_or_else(|reason| {
            log::warn!("service list unavailable: {reason}");
            Vec::new()
        })
    }

    #[cfg(not(target_os = "windows"))]
    fn services() -> Vec<ServiceEntry> {
        Vec::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn critical_and_own_processes_are_protected() {
        assert!(protection_reason(1234, "lsass.exe", 99).is_some());
        assert!(
            protection_reason(1234, "CSRSS.EXE", 99).is_some(),
            "case does not matter"
        );
        assert!(protection_reason(4, "System", 99).is_some());
        assert!(protection_reason(0, "System Idle Process", 99).is_some());
        assert!(protection_reason(99, "cyberdesk.exe", 99).is_some());
        assert!(protection_reason(1234, "notepad.exe", 99).is_none());
        assert!(
            protection_reason(1234, "svchost.exe", 99).is_none(),
            "ordinary service hosts may be ended"
        );
    }

    #[test]
    fn snapshot_sees_this_very_process() {
        let snapshot = TaskService::new().snapshot().unwrap();
        let me = snapshot
            .processes
            .iter()
            .find(|p| p.pid == std::process::id())
            .expect("own process listed");
        assert!(
            me.protected && !me.can_end,
            "protected processes are never offered"
        );
        assert!(me.memory_bytes > 0);
        assert!(snapshot.processes.len() > 20);
        assert!(snapshot.cpu_count >= 1);
        assert!(snapshot.memory_total > snapshot.memory_used);
    }

    #[cfg(target_os = "windows")]
    #[test]
    fn windows_services_are_listed_with_hosts() {
        let snapshot = TaskService::new().snapshot().unwrap();
        assert!(
            snapshot.services.len() > 50,
            "got {}",
            snapshot.services.len()
        );
        assert!(snapshot
            .services
            .iter()
            .any(|s| s.state == "running" && s.pid > 0));
        assert!(snapshot
            .services
            .iter()
            .any(|s| s.state == "stopped" && s.pid == 0));
        assert!(
            snapshot
                .services
                .iter()
                .any(|s| s.name.eq_ignore_ascii_case("EventLog")),
            "EventLog is on every Windows install"
        );
    }

    #[test]
    fn ending_validates_input_and_refuses_protected_targets() {
        let service = TaskService::new();
        assert!(service.end_processes(vec![]).is_err());

        let results = service
            .end_processes(vec![EndTarget {
                pid: std::process::id(),
                name: "cyberdesk.exe".into(),
                start_time: 0,
            }])
            .unwrap();
        assert!(!results[0].ok);
        assert!(results[0].message.contains("CyberDesk itself"));
    }

    #[test]
    fn a_process_we_started_can_be_ended_and_is_reported_truthfully() {
        #[cfg(target_os = "windows")]
        let mut child = std::process::Command::new("ping")
            .args(["-n", "30", "127.0.0.1"])
            .stdout(std::process::Stdio::null())
            .spawn()
            .unwrap();
        #[cfg(not(target_os = "windows"))]
        let mut child = std::process::Command::new("sleep")
            .arg("30")
            .spawn()
            .unwrap();

        let service = TaskService::new();
        let listed = service
            .snapshot()
            .unwrap()
            .processes
            .into_iter()
            .find(|p| p.pid == child.id())
            .expect("child listed");
        assert!(listed.can_end && !listed.protected);

        let target = EndTarget {
            pid: listed.pid,
            name: listed.name.clone(),
            start_time: listed.start_time,
        };
        let first = service.end_processes(vec![target.clone()]).unwrap();
        assert!(first[0].ok && first[0].message == "Ended", "{:?}", first[0]);
        assert!(
            child.try_wait().unwrap().is_some(),
            "must really be gone, not just asked"
        );

        // ending it again says so instead of pretending
        let again = service.end_processes(vec![target]).unwrap();
        assert!(!again[0].ok, "{:?}", again[0]);
    }

    #[cfg(target_os = "windows")]
    #[test]
    fn terminate_reports_missing_processes() {
        use super::super::windows_native::{terminate, TerminateError};
        // PID 0x7ffffff0 does not exist
        assert_eq!(terminate(0x7fff_fff0, 100), Err(TerminateError::NotFound));
    }

    #[test]
    fn a_reused_pid_is_not_killed() {
        // spawn a harmless long-running child, then pretend the list belonged to a different program
        #[cfg(target_os = "windows")]
        let mut child = std::process::Command::new("ping")
            .args(["-n", "30", "127.0.0.1"])
            .stdout(std::process::Stdio::null())
            .spawn()
            .unwrap();
        #[cfg(not(target_os = "windows"))]
        let mut child = std::process::Command::new("sleep")
            .arg("30")
            .spawn()
            .unwrap();

        let service = TaskService::new();
        let wrong = service
            .end_processes(vec![EndTarget {
                pid: child.id(),
                name: "definitely-not-this.exe".into(),
                start_time: 1,
            }])
            .unwrap();
        assert!(!wrong[0].ok, "{:?}", wrong[0]);
        assert!(
            child.try_wait().unwrap().is_none(),
            "the child must still be running"
        );

        // the real identity is accepted and ended
        let snapshot = service.snapshot().unwrap();
        let real = snapshot
            .processes
            .iter()
            .find(|p| p.pid == child.id())
            .expect("child listed");
        let ended = service
            .end_processes(vec![EndTarget {
                pid: real.pid,
                name: real.name.clone(),
                start_time: real.start_time,
            }])
            .unwrap();
        assert!(ended[0].ok, "{:?}", ended[0]);
        let _ = child.wait();
    }
}

/// Needs a NON-elevated user; run with `cargo test -- --ignored`. Asks Windows what it would
/// allow, and never ends anything.
#[cfg(all(test, target_os = "windows"))]
mod standard_user {
    use super::*;

    #[test]
    #[ignore]
    fn system_processes_are_marked_as_needing_admin() {
        let snapshot = TaskService::new().snapshot().unwrap();
        let svchosts: Vec<_> = snapshot
            .processes
            .iter()
            .filter(|p| p.name.eq_ignore_ascii_case("svchost.exe"))
            .collect();
        assert!(!svchosts.is_empty());
        // Most svchost instances belong to SYSTEM or a service account; the few that run as the
        // logged-in user (per-user services) are legitimately endable.
        let blocked_hosts = svchosts.iter().filter(|p| !p.can_end).count();
        println!("svchost: {blocked_hosts} of {} need admin", svchosts.len());
        assert!(
            blocked_hosts * 2 > svchosts.len(),
            "most svchost instances are system-owned"
        );
        let blocked = snapshot
            .processes
            .iter()
            .filter(|p| !p.protected && !p.can_end)
            .count();
        let endable = snapshot.processes.iter().filter(|p| p.can_end).count();
        println!(
            "blocked (admin needed): {blocked}, endable: {endable}, start-time hidden: {}",
            snapshot
                .processes
                .iter()
                .filter(|p| p.start_time == 0)
                .count()
        );
        assert!(blocked > 50 && endable > 20);
        // the user's own programs must stay endable
        assert!(snapshot
            .processes
            .iter()
            .any(|p| p.can_end && p.exe.as_deref().is_some_and(|e| e.contains("\\Users\\"))));
    }
}
