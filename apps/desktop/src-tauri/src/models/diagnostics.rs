use serde::{Deserialize, Serialize};

/// One TCP connection attempt used to measure latency.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProbeAttempt {
    pub seq: u32,
    pub ok: bool,
    pub ms: Option<f64>,
    pub error: Option<String>,
}

/// Result of a TCP latency test (connect time to host:port).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LatencyResult {
    pub host: String,
    pub port: u16,
    pub address: String,
    pub attempts: Vec<ProbeAttempt>,
    pub sent: u32,
    pub received: u32,
    pub loss_percent: f64,
    pub min_ms: Option<f64>,
    pub avg_ms: Option<f64>,
    pub max_ms: Option<f64>,
    pub jitter_ms: Option<f64>,
    pub timestamp: String,
}

/// State of one TCP port.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PortStatus {
    pub port: u16,
    pub service: Option<String>,
    /// "open", "closed" (refused) or "filtered" (no answer / unreachable)
    pub state: String,
    pub ms: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PortCheckResult {
    pub host: String,
    pub address: String,
    pub ports: Vec<PortStatus>,
    pub open_count: u32,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DnsRecord {
    pub record_type: String,
    pub name: String,
    pub ttl: u32,
    pub value: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DnsTypeError {
    pub record_type: String,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DnsLookupResult {
    pub query: String,
    pub resolver: String,
    pub records: Vec<DnsRecord>,
    pub errors: Vec<DnsTypeError>,
    pub elapsed_ms: f64,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CertSummary {
    pub subject: String,
    pub issuer: String,
    pub not_before: String,
    pub not_after: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TlsFinding {
    /// "critical", "warning" or "info"
    pub severity: String,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TlsReport {
    pub host: String,
    pub port: u16,
    pub address: String,
    pub protocol: String,
    pub cipher_suite: String,
    pub subject: String,
    pub issuer: String,
    pub serial: String,
    pub not_before: String,
    pub not_after: String,
    pub days_remaining: i64,
    pub expired: bool,
    pub san: Vec<String>,
    pub signature_algorithm: String,
    pub key_description: String,
    pub sha256_fingerprint: String,
    pub self_signed: bool,
    pub hostname_matches: bool,
    pub trusted: bool,
    pub trust_error: Option<String>,
    pub chain: Vec<CertSummary>,
    pub findings: Vec<TlsFinding>,
    pub handshake_ms: f64,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InterfaceDetails {
    pub name: String,
    pub friendly_name: Option<String>,
    pub description: Option<String>,
    pub kind: String,
    pub mac: Option<String>,
    pub ipv4: Vec<String>,
    pub ipv6: Vec<String>,
    pub is_up: bool,
    pub is_default: bool,
    pub is_loopback: bool,
    pub mtu: Option<u32>,
    pub link_speed_mbps: Option<u64>,
    pub gateway: Option<String>,
    pub dns_servers: Vec<String>,
    pub rx_bytes: Option<u64>,
    pub tx_bytes: Option<u64>,
}
