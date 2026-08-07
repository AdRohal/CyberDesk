import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines Tailwind CSS classes with conflict resolution.
 *
 * Uses clsx for conditional class names and tailwind-merge to remove
 * conflicting utility classes.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a keyboard shortcut for display.
 *
 * Example: "mod+k" becomes "⌘K" on macOS and "Ctrl+K" elsewhere.
 */
export function formatShortcut(shortcut: string): string {
  const isMac = navigator.platform.toLowerCase().includes("mac");
  return shortcut
    .replace(/mod\+/gi, isMac ? "⌘" : "Ctrl+")
    .replace(/alt\+/gi, isMac ? "⌥" : "Alt+")
    .replace(/shift\+/gi, isMac ? "⇧" : "Shift+")
    .toUpperCase();
}

/**
 * Delays execution by the specified number of milliseconds.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
