import { useCallback, useEffect, useRef, useState } from "react";
import { tasksApi } from "@/shared/api/tasks";
import { errorMessage } from "@/shared/api/diagnostics";
import type { TaskSnapshot } from "@/shared/types/tasks";

/**
 * Keeps a fresh task snapshot, refreshing on an interval (0 = only when asked).
 * Pauses while the window is hidden, never overlaps two requests, and keeps showing the last
 * good data if a refresh fails.
 */
export function useTaskSnapshot(intervalMs: number) {
  const [snapshot, setSnapshot] = useState<TaskSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const inFlight = useRef(false);
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const next = await tasksApi.snapshot();
      if (alive.current) {
        setSnapshot(next);
        setError(null);
      }
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
    } finally {
      inFlight.current = false;
      if (alive.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    void refresh();
    return () => {
      alive.current = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (!intervalMs) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs, refresh]);

  return { snapshot, error, loading, refresh };
}
