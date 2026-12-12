/** Shapes returned by the task commands in the Rust backend. */

export interface ProcessEntry {
  pid: number;
  parent_pid: number | null;
  name: string;
  exe: string | null;
  cpu_percent: number;
  memory_bytes: number;
  start_time: number;
  status: string;
  has_window: boolean;
  protected: boolean;
  /** False when Windows would refuse to end it unless CyberDesk runs as administrator. */
  can_end: boolean;
}

export interface ServiceEntry {
  name: string;
  display_name: string;
  state: "running" | "stopped" | "starting" | "stopping" | "paused" | "unknown";
  pid: number;
  kind: "own" | "shared";
}

export interface TaskSnapshot {
  processes: ProcessEntry[];
  services: ServiceEntry[];
  cpu_count: number;
  cpu_percent: number;
  memory_total: number;
  memory_used: number;
  taken_at: string;
}

export interface EndTarget {
  pid: number;
  name: string;
  start_time: number;
}

export interface EndResult {
  pid: number;
  name: string;
  ok: boolean;
  message: string;
}
