import { backendService } from "./backend";
import type { AppInfo, SystemInfo } from "@/shared/types/api";

/**
 * System information service.
 *
 * Manages fetching and caching system information from the backend.
 * Provides convenience methods for specific info types.
 */

let cachedAppInfo: AppInfo | null = null;

export const systemService = {
  /**
   * Get cached app info or fetch fresh data.
   */
  async getAppInfo(refresh: boolean = false): Promise<AppInfo> {
    if (cachedAppInfo && !refresh) {
      return cachedAppInfo;
    }

    try {
      cachedAppInfo = await backendService.getAppInfo();
      return cachedAppInfo;
    } catch (error) {
      console.error("Failed to fetch app info:", error);
      throw error;
    }
  },

  /**
   * Get just system info.
   */
  async getSystemInfo(): Promise<SystemInfo> {
    try {
      return await backendService.getSystemInfo();
    } catch (error) {
      console.error("Failed to fetch system info:", error);
      throw error;
    }
  },

  /**
   * Refresh all cached data.
   */
  async refresh(): Promise<AppInfo> {
    cachedAppInfo = null;
    return this.getAppInfo(true);
  },

  /**
   * Clear cached data.
   */
  clearCache(): void {
    cachedAppInfo = null;
  },
};
