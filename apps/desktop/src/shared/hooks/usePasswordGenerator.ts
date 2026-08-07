/**
 * usePasswordGenerator Hook
 *
 * React hook for password generation with options.
 * Handles state management and error handling.
 */

import { useState } from "react";
import { securityService } from "@/services/security";
import type { GeneratedPassword, PasswordOptions } from "@/shared/types/security";
import { useNotification } from "./useNotification";

interface UsePasswordGeneratorState {
  passwords: GeneratedPassword[];
  loading: boolean;
  error: Error | null;
}

export function usePasswordGenerator() {
  const [state, setState] = useState<UsePasswordGeneratorState>({
    passwords: [],
    loading: false,
    error: null,
  });

  const { success, error: showError } = useNotification();

  const generatePassword = async (options: PasswordOptions) => {
    setState({ ...state, loading: true, error: null });

    try {
      const password = await securityService.generatePassword(options);
      setState({ passwords: [password], loading: false, error: null });
      success("Password generated successfully", { message: "Secure password ready to copy" } as any);
      return password;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ passwords: [], loading: false, error });
      showError("Failed to generate password", { message: error.message } as any);
      throw error;
    }
  };

  const generateMultiple = async (count: number, options: PasswordOptions) => {
    setState({ ...state, loading: true, error: null });

    try {
      const passwords = await securityService.generateMultiplePasswords(count, options);
      setState({ passwords, loading: false, error: null });
      success("Passwords generated successfully", { message: `Created ${count} password${count !== 1 ? "s" : ""}` } as any);
      return passwords;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ passwords: [], loading: false, error });
      showError("Failed to generate passwords", { message: error.message } as any);
      throw error;
    }
  };

  const copyPassword = async (password: string) => {
    try {
      await navigator.clipboard.writeText(password);
      success("Copied to clipboard");
    } catch (err) {
      showError("Failed to copy password");
    }
  };

  return {
    passwords: state.passwords,
    loading: state.loading,
    error: state.error,
    generatePassword,
    generateMultiple,
    copyPassword,
  };
}
