import { invoke } from "@tauri-apps/api/core";
import type {
  AppInfo,
  BackendAppMetadata,
  BackendStatus,
  PlatformInfo,
  RuntimeInfo,
  SystemInfo,
} from "@/shared/types/api";

/**
 * Backend service.
 *
 * Wraps Tauri command invocation to provide a clean API for the frontend
 * to communicate with the Rust backend. All communication should go through
 * this service, never directly calling Tauri.
 */

export const backendService = {
  /**
   * Get application metadata (name, version, platform).
   */
  async getAppMetadata(): Promise<BackendAppMetadata> {
    try {
      return await invoke<BackendAppMetadata>("get_app_metadata");
    } catch (error) {
      console.error("Failed to get app metadata:", error);
      throw error;
    }
  },

  /**
   * Get platform-specific diagnostic information.
   */
  async getPlatformInfo(): Promise<PlatformInfo> {
    try {
      return await invoke<PlatformInfo>("get_platform_info");
    } catch (error) {
      console.error("Failed to get platform info:", error);
      throw error;
    }
  },

  /**
   * Get current system information (CPU, memory, time).
   */
  async getSystemInfo(): Promise<SystemInfo> {
    try {
      return await invoke<SystemInfo>("get_system_info");
    } catch (error) {
      console.error("Failed to get system info:", error);
      throw error;
    }
  },

  /**
   * Get runtime information about the backend.
   */
  async getRuntimeInfo(): Promise<RuntimeInfo> {
    try {
      return await invoke<RuntimeInfo>("get_runtime_info");
    } catch (error) {
      console.error("Failed to get runtime info:", error);
      throw error;
    }
  },

  /**
   * Get backend connection and readiness status.
   */
  async getBackendStatus(): Promise<BackendStatus> {
    try {
      return await invoke<BackendStatus>("get_backend_status");
    } catch (error) {
      console.error("Failed to get backend status:", error);
      throw error;
    }
  },

  /**
   * Get complete application information.
   * Calls all info endpoints and combines results.
   */
  async getAppInfo(): Promise<AppInfo> {
    try {
      const [metadata, system, runtime, status] = await Promise.all([
        this.getAppMetadata(),
        this.getSystemInfo(),
        this.getRuntimeInfo(),
        this.getBackendStatus(),
      ]);

      return {
        metadata,
        system,
        runtime,
        status,
      };
    } catch (error) {
      console.error("Failed to get app info:", error);
      throw error;
    }
  },
};
