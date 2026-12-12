import { useCallback, useRef, useState } from "react";
import { errorMessage } from "@/shared/api/diagnostics";

/**
 * Runs one async action at a time and tracks its loading state, result and error.
 * A newer run supersedes an older one, so a slow earlier answer can never overwrite a newer one.
 */
export function useRun<A extends unknown[], R>(action: (...args: A) => Promise<R>) {
  const [result, setResult] = useState<R | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);

  const run = useCallback(
    async (...args: A) => {
      const mine = ++latest.current;
      setLoading(true);
      setError(null);
      try {
        const value = await action(...args);
        if (mine === latest.current) setResult(value);
      } catch (e) {
        if (mine === latest.current) {
          setResult(null);
          setError(errorMessage(e));
        }
      } finally {
        if (mine === latest.current) setLoading(false);
      }
    },
    [action]
  );

  return { run, result, error, loading };
}
