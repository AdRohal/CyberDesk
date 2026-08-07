/**
 * useHashGenerator Hook
 *
 * React hook for text hashing with real-time updates.
 * Supports debouncing to avoid excessive computations.
 */

import { useState, useCallback, useEffect, useRef } from "react";
import { securityService } from "@/services/security";
import type { TextHash, HashAlgorithm } from "@/shared/types/security";
import { useNotification } from "./useNotification";

interface UseHashGeneratorState {
  hashes: Map<HashAlgorithm, TextHash | null>;
  loading: boolean;
  error: Error | null;
}

export function useHashGenerator(debounceMs: number = 500) {
  const [state, setState] = useState<UseHashGeneratorState>({
    hashes: new Map(),
    loading: false,
    error: null,
  });

  const { error: showError } = useNotification();
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const computeHash = useCallback(
    async (text: string, algorithms: HashAlgorithm[]) => {
      // Clear previous debounce timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Debounce the hash computation
      debounceTimer.current = setTimeout(async () => {
        if (text.trim().length === 0) {
          setState({ hashes: new Map(), loading: false, error: null });
          return;
        }

        setState((prev) => ({ ...prev, loading: true, error: null }));

        try {
          const hashes = new Map<HashAlgorithm, TextHash | null>();

          for (const algo of algorithms) {
            const hash = await securityService.hashText(text, algo);
            hashes.set(algo, hash);
          }

          setState({ hashes, loading: false, error: null });
        } catch (err) {
          const error = err instanceof Error ? err : new Error(String(err));
          setState({ hashes: new Map(), loading: false, error });
          showError("Failed to compute hash", { message: error.message } as any);
        }
      }, debounceMs);
    },
    [debounceMs, showError]
  );

  const getHash = useCallback(
    (algorithm: HashAlgorithm): string => {
      const hash = state.hashes.get(algorithm);
      return hash?.hash || "";
    },
    [state.hashes]
  );

  const copyHash = useCallback(
    async (algorithm: HashAlgorithm) => {
      const hash = getHash(algorithm);
      if (!hash) return;

      try {
        await navigator.clipboard.writeText(hash);
      } catch (err) {
        showError("Failed to copy hash");
      }
    },
    [getHash, showError]
  );

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return {
    hashes: state.hashes,
    loading: state.loading,
    error: state.error,
    computeHash,
    getHash,
    copyHash,
  };
}
