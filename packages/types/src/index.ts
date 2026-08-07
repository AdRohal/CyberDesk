/**
 * Shared TypeScript types for CyberDesk.
 *
 * This package contains domain types that are used across the frontend,
 * backend bindings, and UI components. Keep this package free of runtime
 * dependencies so it can be imported anywhere.
 */

/**
 * Supported application color themes.
 */
export type Theme = "light" | "dark" | "system";

/**
 * Supported accent color names.
 */
export type AccentColor =
  | "blue"
  | "purple"
  | "emerald"
  | "amber"
  | "rose"
  | "cyan";

/**
 * User-facing application settings.
 */
export interface AppSettings {
  /** Active theme preference. */
  theme: Theme;
  /** Selected accent color. */
  accentColor: AccentColor;
  /** Whether to reduce motion for accessibility. */
  reduceMotion: boolean;
  /** Whether to show the dock sidebar expanded or collapsed. */
  sidebarExpanded: boolean;
}

/**
 * Generic result envelope returned by backend commands.
 */
export interface CommandResult<T> {
  /** Whether the command succeeded. */
  success: boolean;
  /** Result data when success is true. */
  data?: T;
  /** Error message when success is false. */
  error?: string;
}

/**
 * Navigation item displayed in the sidebar or command palette.
 */
export interface NavigationItem {
  /** Unique identifier. */
  id: string;
  /** Display label. */
  label: string;
  /** Route path. */
  path: string;
  /** Icon name (Lucide React icon). */
  icon: string;
  /** Optional keyboard shortcut. */
  shortcut?: string;
  /** Navigation group/category. */
  group?: string;
  /** Whether this item is disabled (coming soon). */
  disabled?: boolean;
}

/**
 * Application metadata exposed by the backend.
 */
export interface AppMetadata {
  /** Application version. */
  version: string;
  /** Application name. */
  name: string;
  /** Current platform. */
  platform: "windows" | "linux" | "macos";
}

/**
 * Navigation item used by the sidebar and command palette.
 */
export interface NavigationItem {
  /** Unique route identifier. */
  id: string;
  /** Display label. */
  label: string;
  /** Route path. */
  path: string;
  /** Lucide icon name. */
  icon: string;
  /** Optional keyboard shortcut. */
  shortcut?: string;
}
