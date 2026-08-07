/**
 * Frontend types for backend API responses.
 * 
 * These types mirror the Rust domain models and are generated/validated
 * by Tauri at runtime.
 */

export type Platform = "windows" | "linux" | "macos";

/**
 * Application metadata from the backend.
 */
export interface BackendAppMetadata {
  name: string;
  version: string;
  platform: Platform;
}

export interface PlatformInfo {
  platform: Platform;
  arch: string;
  os_version: string | null;
}

export interface SystemInfo {
  platform: Platform;
  arch: string;
  cpu_count: number;
  memory_available: number | null;
  memory_total: number | null;
  current_time: string;
}

export interface RuntimeInfo {
  tauri_version: string;
  rust_version: string;
  backend_ready: boolean;
  uptime_ms: number;
}

export interface BackendStatus {
  connected: boolean;
  ready: boolean;
  message: string;
  environment: "development" | "production";
}

/**
 * Complete application information combining all sources.
 */
export interface AppInfo {
  metadata: BackendAppMetadata;
  system: SystemInfo;
  runtime: RuntimeInfo;
  status: BackendStatus;
}

/**
 * Network information from the system.
 */
export interface NetworkInfo {
  /** System hostname */
  hostname: string;
  /** Local IPv4 address */
  ipv4: string | null;
  /** Local IPv6 address */
  ipv6: string | null;
  /** Public IP address */
  public_ip: string | null;
  /** Active network interface name */
  active_interface: string | null;
  /** DNS servers configured on the system */
  dns_servers: string[];
  /** Default gateway IP */
  default_gateway: string | null;
  /** Whether the system can reach the internet */
  is_internet_connected: boolean;
}
