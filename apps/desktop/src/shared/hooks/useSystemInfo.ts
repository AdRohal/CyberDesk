import { useEffect, useState } from "react";
import { systemService } from "@/services/system";
import type { AppInfo, SystemInfo } from "@/shared/types/api";

/**
 * Hook to fetch and manage system information.
 *
 * Fetches app info on mount and optionally polls for updates.
 */
export function useSystemInfo(pollIntervalMs?: number) {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchAppInfo = async () => {
      try {
        setLoading(true);
        setError(null);
        const info = await systemService.getAppInfo();
        setAppInfo(info);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        console.error("useSystemInfo error:", error);
      } finally {
        setLoading(false);
      }
    };

    // Fetch immediately
    fetchAppInfo();

    // Setup polling if interval specified
    if (pollIntervalMs) {
      const interval = setInterval(fetchAppInfo, pollIntervalMs);
      return () => clearInterval(interval);
    }
  }, [pollIntervalMs]);

  const refresh = async () => {
    try {
      setLoading(true);
      setError(null);
      const info = await systemService.refresh();
      setAppInfo(info);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      console.error("useSystemInfo refresh error:", error);
    } finally {
      setLoading(false);
    }
  };

  return { appInfo, loading, error, refresh };
}

/**
 * Hook to fetch just system info.
 */
export function useSystemInfoOnly(pollIntervalMs?: number) {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchSystemInfo = async () => {
      try {
        setLoading(true);
        setError(null);
        const info = await systemService.getSystemInfo();
        setSystemInfo(info);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        console.error("useSystemInfoOnly error:", error);
      } finally {
        setLoading(false);
      }
    };

    // Fetch immediately
    fetchSystemInfo();

    // Setup polling if interval specified
    if (pollIntervalMs) {
      const interval = setInterval(fetchSystemInfo, pollIntervalMs);
      return () => clearInterval(interval);
    }
  }, [pollIntervalMs]);

  return { systemInfo, loading, error };
}
