import { invoke } from "@tauri-apps/api/core";
import type { NetworkInfo } from "@/shared/types";

/**
 * Network API - Frontend wrapper for Tauri IPC commands
 *
 * Provides convenient hooks and functions for communicating with
 * the Rust backend's network service.
 */

export async function getNetworkInfo(): Promise<NetworkInfo> {
  try {
    return await invoke<NetworkInfo>("get_network_info");
  } catch (error) {
    console.error("Failed to get network info:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to get network information"
    );
  }
}
