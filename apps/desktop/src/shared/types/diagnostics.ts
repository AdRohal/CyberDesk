/** Shapes returned by the diagnostics commands in the Rust backend. */

export interface ProbeAttempt {
  seq: number;
  ok: boolean;
  ms: number | null;
  error: string | null;
}

export interface LatencyResult {
  host: string;
  port: number;
  address: string;
  attempts: ProbeAttempt[];
  sent: number;
  received: number;
  loss_percent: number;
  min_ms: number | null;
  avg_ms: number | null;
  max_ms: number | null;
  jitter_ms: number | null;
  timestamp: string;
}

export type PortState = "open" | "closed" | "filtered";

export interface PortStatus {
  port: number;
  service: string | null;
  state: PortState;
  ms: number | null;
}

export interface PortCheckResult {
  host: string;
  address: string;
  ports: PortStatus[];
  open_count: number;
  timestamp: string;
}

export interface DnsRecord {
  record_type: string;
  name: string;
  ttl: number;
  value: string;
}

export interface DnsLookupResult {
  query: string;
  resolver: string;
  records: DnsRecord[];
  errors: { record_type: string; message: string }[];
  elapsed_ms: number;
  timestamp: string;
}

export interface CertSummary {
  subject: string;
  issuer: string;
  not_before: string;
  not_after: string;
}

export interface TlsFinding {
  severity: "critical" | "warning" | "info";
  message: string;
}

export interface TlsReport {
  host: string;
  port: number;
  address: string;
  protocol: string;
  cipher_suite: string;
  subject: string;
  issuer: string;
  serial: string;
  not_before: string;
  not_after: string;
  days_remaining: number;
  expired: boolean;
  san: string[];
  signature_algorithm: string;
  key_description: string;
  sha256_fingerprint: string;
  self_signed: boolean;
  hostname_matches: boolean;
  trusted: boolean;
  trust_error: string | null;
  chain: CertSummary[];
  findings: TlsFinding[];
  handshake_ms: number;
  timestamp: string;
}

export interface InterfaceDetails {
  name: string;
  friendly_name: string | null;
  description: string | null;
  kind: string;
  mac: string | null;
  ipv4: string[];
  ipv6: string[];
  is_up: boolean;
  is_default: boolean;
  is_loopback: boolean;
  mtu: number | null;
  link_speed_mbps: number | null;
  gateway: string | null;
  dns_servers: string[];
  rx_bytes: number | null;
  tx_bytes: number | null;
}
