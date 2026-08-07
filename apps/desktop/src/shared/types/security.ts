/**
 * Security API Types
 *
 * TypeScript definitions for all security-related API responses from the backend.
 */

export type PasswordStrength = "weak" | "medium" | "strong" | "very-strong";
export type HashAlgorithm = "md5" | "sha1" | "sha256" | "sha512" | "blake3";

/**
 * Generated password with metadata
 */
export interface GeneratedPassword {
  password: string;
  entropy: number;
  strength: PasswordStrength;
}

/**
 * Text hash result
 */
export interface TextHash {
  input: string;
  algorithm: HashAlgorithm;
  hash: string;
  timestamp: string;
}

/**
 * File hash result with multiple hash values
 */
export interface FileHashResult {
  fileName: string;
  filePath: string;
  size: number;
  lastModified: string;
  algorithmsRequested: HashAlgorithm[];
  hashes: Record<string, string>;
  timestamp: string;
}

/**
 * Entropy calculation result
 */
export interface EntropyResult {
  password: string;
  entropy: number;
  strength: PasswordStrength;
  estimatedCrackTime: string;
  characterSetSize: number;
}

/**
 * Hash comparison result
 */
export interface ComparisonResult {
  hash1: string;
  hash2: string;
  algorithm: HashAlgorithm;
  match: boolean;
  similarity: number;
}

/**
 * Password generation options
 */
export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}
