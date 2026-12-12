//! Windows-only helpers: the service list and which processes own visible windows.
//! Both use documented Win32 APIs directly; no command-line tools are started.

use std::collections::HashSet;
use std::ptr::null;

use windows_sys::core::BOOL;
use windows_sys::Win32::Foundation::{GetLastError, ERROR_MORE_DATA, HWND, LPARAM};
use windows_sys::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
use windows_sys::Win32::System::Services::{
    CloseServiceHandle, EnumServicesStatusExW, OpenSCManagerW, ENUM_SERVICE_STATUS_PROCESSW,
    SC_ENUM_PROCESS_INFO, SC_MANAGER_ENUMERATE_SERVICE, SERVICE_STATE_ALL, SERVICE_WIN32,
};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    EnumWindows, GetWindow, GetWindowLongW, GetWindowTextLengthW, GetWindowThreadProcessId,
    IsWindowVisible, GWL_EXSTYLE, GW_OWNER, WS_EX_TOOLWINDOW,
};

use crate::models::ServiceEntry;

/// Reads a NUL-terminated UTF-16 string from the buffer the service manager filled in.
///
/// # Safety
/// `ptr` must be null or point to a valid NUL-terminated UTF-16 string.
unsafe fn read_wide(ptr: *const u16) -> String {
    if ptr.is_null() {
        return String::new();
    }
    let mut len = 0;
    while *ptr.add(len) != 0 {
        len += 1;
    }
    String::from_utf16_lossy(std::slice::from_raw_parts(ptr, len))
}

fn state_name(code: u32) -> &'static str {
    match code {
        1 => "stopped",
        2 => "starting",
        3 => "stopping",
        4 => "running",
        5 => "starting",
        6 => "stopping",
        7 => "paused",
        _ => "unknown",
    }
}

/// All Windows services (running and stopped) with the process that hosts each.
pub fn list_services() -> Result<Vec<ServiceEntry>, String> {
    // SAFETY: plain FFI to the service control manager. Every pointer passed in points at
    // memory we own for the duration of the call, and the handle is closed on every path.
    unsafe {
        let scm = OpenSCManagerW(null(), null(), SC_MANAGER_ENUMERATE_SERVICE);
        if scm.is_null() {
            return Err(format!(
                "Could not open the service manager (error {})",
                GetLastError()
            ));
        }

        // u64 backing store keeps the buffer 8-byte aligned for the structs placed in it
        let mut buffer: Vec<u64> = vec![0; 64 * 1024 / 8];
        let mut resume: u32 = 0;
        let mut services = Vec::new();
        let result = loop {
            let mut needed: u32 = 0;
            let mut returned: u32 = 0;
            let ok: BOOL = EnumServicesStatusExW(
                scm,
                SC_ENUM_PROCESS_INFO,
                SERVICE_WIN32,
                SERVICE_STATE_ALL,
                buffer.as_mut_ptr() as *mut u8,
                (buffer.len() * 8) as u32,
                &mut needed,
                &mut returned,
                &mut resume,
                null(),
            );
            let error = if ok == 0 { GetLastError() } else { 0 };
            if ok == 0 && error != ERROR_MORE_DATA {
                break Err(format!("Could not list services (error {error})"));
            }

            let entries = buffer.as_ptr() as *const ENUM_SERVICE_STATUS_PROCESSW;
            for i in 0..returned as usize {
                let entry = &*entries.add(i);
                let status = &entry.ServiceStatusProcess;
                services.push(ServiceEntry {
                    name: read_wide(entry.lpServiceName),
                    display_name: read_wide(entry.lpDisplayName),
                    state: state_name(status.dwCurrentState).to_string(),
                    pid: status.dwProcessId,
                    kind: if status.dwServiceType & 0x20 != 0 {
                        "shared"
                    } else {
                        "own"
                    }
                    .to_string(),
                });
            }

            if ok != 0 {
                break Ok(());
            }
            // More entries remain; make sure the next batch fits
            let wanted = (needed as usize).div_ceil(8) + 1024;
            if wanted > buffer.len() {
                buffer.resize(wanted, 0);
            }
        };
        CloseServiceHandle(scm);
        result.map(|_| services)
    }
}

unsafe extern "system" fn collect_window(hwnd: HWND, lparam: LPARAM) -> BOOL {
    let pids = &mut *(lparam as *mut HashSet<u32>);

    if IsWindowVisible(hwnd) == 0 || GetWindowTextLengthW(hwnd) == 0 {
        return 1;
    }
    // owned windows (dialogs) and tool windows are not "apps" in their own right
    if !GetWindow(hwnd, GW_OWNER).is_null()
        || GetWindowLongW(hwnd, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW != 0
    {
        return 1;
    }
    // suspended Store apps keep a hidden ("cloaked") window
    let mut cloaked: u32 = 0;
    if DwmGetWindowAttribute(
        hwnd,
        DWMWA_CLOAKED as u32,
        &mut cloaked as *mut u32 as *mut _,
        4,
    ) == 0
        && cloaked != 0
    {
        return 1;
    }

    let mut pid: u32 = 0;
    GetWindowThreadProcessId(hwnd, &mut pid);
    if pid != 0 {
        pids.insert(pid);
    }
    1
}

/// PIDs of processes that currently own a visible top-level window.
pub fn pids_with_windows() -> HashSet<u32> {
    let mut pids: HashSet<u32> = HashSet::new();
    // SAFETY: the callback only runs during this call, and `pids` outlives it.
    unsafe {
        EnumWindows(
            Some(collect_window),
            &mut pids as *mut HashSet<u32> as LPARAM,
        );
    }
    pids
}

/// Whether this program is allowed to end the process (Windows decides by who started it and
/// how it is protected). Checked by asking for the right without using it.
pub fn can_terminate(pid: u32) -> bool {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, PROCESS_TERMINATE};
    // SAFETY: OpenProcess takes plain values; a non-null handle it returns is closed right away.
    unsafe {
        let handle = OpenProcess(PROCESS_TERMINATE, 0, pid);
        if handle.is_null() {
            return false;
        }
        CloseHandle(handle);
        true
    }
}

/// Why ending a process failed.
#[derive(Debug, PartialEq, Eq)]
pub enum TerminateError {
    /// Windows refused: the process belongs to the system or another user, or is elevated.
    AccessDenied,
    /// There is no such process any more.
    NotFound,
    /// The request was accepted but the process was still running afterwards.
    StillRunning,
    Other(u32),
}

/// Ends a process and waits (up to `wait_ms`) until it is really gone.
pub fn terminate(pid: u32, wait_ms: u32) -> Result<(), TerminateError> {
    use windows_sys::Win32::Foundation::{
        CloseHandle, ERROR_ACCESS_DENIED, ERROR_INVALID_PARAMETER, WAIT_OBJECT_0,
    };
    use windows_sys::Win32::System::Threading::{
        OpenProcess, TerminateProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE, PROCESS_TERMINATE,
    };

    // SAFETY: plain FFI with values we own; the handle is closed on every path.
    unsafe {
        let handle = OpenProcess(PROCESS_TERMINATE | PROCESS_SYNCHRONIZE, 0, pid);
        if handle.is_null() {
            return Err(match GetLastError() {
                ERROR_ACCESS_DENIED => TerminateError::AccessDenied,
                ERROR_INVALID_PARAMETER => TerminateError::NotFound,
                other => TerminateError::Other(other),
            });
        }
        let outcome = if TerminateProcess(handle, 1) == 0 {
            match GetLastError() {
                ERROR_ACCESS_DENIED => Err(TerminateError::AccessDenied),
                other => Err(TerminateError::Other(other)),
            }
        } else if WaitForSingleObject(handle, wait_ms) == WAIT_OBJECT_0 {
            Ok(())
        } else {
            Err(TerminateError::StillRunning)
        };
        CloseHandle(handle);
        outcome
    }
}
