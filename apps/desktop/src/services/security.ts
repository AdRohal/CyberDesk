/**
 * Security Service
 *
 * Frontend service layer for security operations.
 * Wraps all Tauri security commands with proper typing and error handling.
 */

import { invoke } from "@tauri-apps/api/core";
import type {
  PasswordStrength,
  HashAlgorithm,
  GeneratedPassword,
  TextHash,
  FileHashResult,
  EntropyResult,
  PasswordOptions,
  ComparisonResult,
} from "@/shared/types/security";

/**
 * Security service providing all security-related operations
 */
export const securityService = {
  /**
   * Generate a password with specified options
   */
  async generatePassword(options: PasswordOptions): Promise<GeneratedPassword> {
    return await invoke<GeneratedPassword>("generate_password", {
      length: options.length,
      uppercase: options.uppercase,
      lowercase: options.lowercase,
      numbers: options.numbers,
      symbols: options.symbols,
      excludeAmbiguous: options.excludeAmbiguous,
    });
  },

  /**
   * Generate multiple passwords
   */
  async generateMultiplePasswords(
    count: number,
    options: PasswordOptions
  ): Promise<GeneratedPassword[]> {
    return await invoke<GeneratedPassword[]>("generate_multiple_passwords", {
      count,
      length: options.length,
      uppercase: options.uppercase,
      lowercase: options.lowercase,
      numbers: options.numbers,
      symbols: options.symbols,
      excludeAmbiguous: options.excludeAmbiguous,
    });
  },

  /**
   * Hash text using specified algorithm
   */
  async hashText(text: string, algorithm: HashAlgorithm): Promise<TextHash> {
    return await invoke<TextHash>("hash_text", {
      input: text,
      algorithm,
    });
  },

  /**
   * Compare two hashes for equality
   */
  async compareHashes(hash1: string, hash2: string): Promise<boolean> {
    return await invoke<boolean>("compare_hashes", {
      hash1,
      hash2,
    });
  },

  /**
   * Calculate password entropy and strength
   */
  async calculateEntropy(password: string): Promise<EntropyResult> {
    return await invoke<EntropyResult>("calculate_entropy", {
      password,
    });
  },

  /**
   * Hash a file using specified algorithms
   */
  async hashFile(
    filePath: string,
    algorithms: HashAlgorithm[]
  ): Promise<FileHashResult> {
    return await invoke<FileHashResult>("hash_file", {
      filePath,
      algorithms,
    });
  },
};
