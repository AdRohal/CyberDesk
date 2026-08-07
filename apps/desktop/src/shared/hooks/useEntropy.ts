/**
 * useEntropy Hook
 *
 * React hook for password entropy calculation.
 * Provides real-time entropy feedback as user types.
 */

import { useState, useCallback, useRef } from "react";
import { securityService } from "@/services/security";
import type { EntropyResult } from "@/shared/types/security";
import { useNotification } from "./useNotification";

interface UseEntropyState {
  result: EntropyResult | null;
  loading: boolean;
  error: Error | null;
}

export function useEntropy(debounceMs: number = 300) {
  const [state, setState] = useState<UseEntropyState>({
    result: null,
    loading: false,
    error: null,
  });

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const { error: showError } = useNotification();

  const calculate = useCallback(
    (password: string) => {
      // Clear previous debounce timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Debounce the calculation
      debounceTimer.current = setTimeout(async () => {
        if (password.length === 0) {
          setState({ result: null, loading: false, error: null });
          return;
        }

        setState((prev) => ({ ...prev, loading: true, error: null }));

        try {
          const result = await securityService.calculateEntropy(password);
          setState({ result, loading: false, error: null });
        } catch (err) {
          const error = err instanceof Error ? err : new Error(String(err));
          setState({ result: null, loading: false, error });
          showError("Failed to calculate entropy", { message: error.message } as any);
        }
      }, debounceMs);
    },
    [debounceMs, showError]
  );

  const reset = useCallback(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    setState({ result: null, loading: false, error: null });
  }, []);

  return {
    result: state.result,
    loading: state.loading,
    error: state.error,
    calculate,
    reset,
  };
}
