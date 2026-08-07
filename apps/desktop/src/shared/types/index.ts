/**
 * Application-specific TypeScript types.
 *
 * Re-exports shared types for convenience and defines types that are
 * specific to the desktop application.
 */

export * from "@cyberdesk/types";
export * from "./api";

/**
 * Toast notification displayed to the user.
 */
export interface Toast {
  /** Unique identifier. */
  id: string;
  /** Toast title. */
  title: string;
  /** Optional description. */
  description?: string;
  /** Visual variant. */
  variant?: "default" | "success" | "warning" | "error";
  /** Duration in milliseconds; undefined means persistent. */
  duration?: number;
}

/**
 * Command palette item.
 */
export interface CommandItem {
  /** Unique identifier. */
  id: string;
  /** Display label. */
  label: string;
  /** Optional section/category. */
  section?: string;
  /** Optional keyboard shortcut. */
  shortcut?: string;
  /** Action invoked when the command is selected. */
  action: () => void;
}
