use crate::models::{DnsLookupResult, InterfaceDetails, LatencyResult, PortCheckResult, TlsReport};
use crate::services::{
    diagnostics_service::DiagnosticsService, dns_service::DnsService, tls_service::TlsService,
};
use crate::AppResult;
use tauri::command;

/// TCP connect-time test (latency, loss, jitter) to host:port.
#[command]
pub async fn tcp_latency(
    host: String,
    port: u32,
    count: u32,
    timeout_ms: u64,
) -> AppResult<LatencyResult> {
    DiagnosticsService::tcp_latency(&host, port, count, timeout_ms).await
}

/// Which of the given TCP ports accept connections on a host.
#[command]
pub async fn port_check(
    host: String,
    ports: Vec<u32>,
    timeout_ms: u64,
) -> AppResult<PortCheckResult> {
    DiagnosticsService::port_check(&host, ports, timeout_ms).await
}

/// All network adapters with addresses, state and counters.
#[command]
pub async fn list_interfaces() -> AppResult<Vec<InterfaceDetails>> {
    tokio::task::spawn_blocking(DiagnosticsService::interfaces)
        .await
        .map_err(|e| crate::errors::AppError::Internal(e.to_string()))
}

/// DNS records for a name (or PTR for an IP) using the chosen resolver.
#[command]
pub async fn dns_lookup(
    query: String,
    record_types: Vec<String>,
    resolver: String,
) -> AppResult<DnsLookupResult> {
    DnsService::lookup(&query, record_types, &resolver).await
}

/// Reads and assesses the TLS certificate of host:port.
#[command]
pub async fn inspect_tls(host: String, port: u32) -> AppResult<TlsReport> {
    TlsService::inspect(&host, port).await
}
