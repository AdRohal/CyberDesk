/**
 * useFileHasher Hook
 *
 * React hook for file hashing operations.
 * Handles file upload, hashing, and progress tracking.
 */

import { useState } from "react";
import { securityService } from "@/services/security";
import type { FileHashResult, HashAlgorithm } from "@/shared/types/security";
import { useNotification } from "./useNotification";

interface UseFileHasherState {
  result: FileHashResult | null;
  loading: boolean;
  error: Error | null;
  progress: number;
}

export function useFileHasher() {
  const [state, setState] = useState<UseFileHasherState>({
    result: null,
    loading: false,
    error: null,
    progress: 0,
  });

  const { success, error: showError } = useNotification();

  const hashFile = async (filePath: string, algorithms: HashAlgorithm[]) => {
    setState({ result: null, loading: true, error: null, progress: 0 });

    try {
      // Start progress simulation
      const progressInterval = setInterval(() => {
        setState((prev) => ({
          ...prev,
          progress: Math.min(prev.progress + Math.random() * 30, 90),
        }));
      }, 300);

      const result = await securityService.hashFile(filePath, algorithms);

      clearInterval(progressInterval);
      setState({
        result,
        loading: false,
        error: null,
        progress: 100,
      });

      success("File hashed successfully", {
        message: `${result.fileName} - ${algorithms.length} algorithm${algorithms.length !== 1 ? "s" : ""}`,
      } as any);

      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ result: null, loading: false, error, progress: 0 });
      showError("Failed to hash file", { message: error.message } as any);
      throw error;
    }
  };

  const copyHash = async (algorithm: string) => {
    if (!state.result) return;

    const hash = state.result.hashes[algorithm];
    if (!hash) return;

    try {
      await navigator.clipboard.writeText(hash);
      success("Hash copied to clipboard");
    } catch (err) {
      showError("Failed to copy hash");
    }
  };

  const reset = () => {
    setState({ result: null, loading: false, error: null, progress: 0 });
  };

  return {
    result: state.result,
    loading: state.loading,
    error: state.error,
    progress: state.progress,
    hashFile,
    copyHash,
    reset,
  };
}
