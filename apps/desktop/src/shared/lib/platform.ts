import type { Platform } from "@/shared/types/api";

/**
 * Platform detection utilities.
 *
 * Provides helpers for identifying the current platform and
 * displaying platform-specific information.
 */

/**
 * Get user agent.
 */
export function getUserAgent(): string {
  return typeof navigator !== "undefined" ? navigator.userAgent : "";
}

/**
 * Detect if running on Windows.
 */
export function isWindows(): boolean {
  return typeof navigator !== "undefined" && navigator.platform.toUpperCase().indexOf("WIN") > -1;
}

/**
 * Detect if running on macOS.
 */
export function isMacOS(): boolean {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
}

/**
 * Detect if running on Linux.
 */
export function isLinux(): boolean {
  return typeof navigator !== "undefined" && navigator.platform.toUpperCase().indexOf("LINUX") > -1;
}

/**
 * Get human-readable platform name.
 */
export function getPlatformName(platform: Platform): string {
  const names: Record<Platform, string> = {
    windows: "Windows",
    linux: "Linux",
    macos: "macOS",
  };
  return names[platform] || "Unknown";
}

/**
 * Get platform emoji.
 */
export function getPlatformEmoji(platform: Platform): string {
  const emojis: Record<Platform, string> = {
    windows: "🪟",
    linux: "🐧",
    macos: "🍎",
  };
  return emojis[platform] || "💻";
}

/**
 * Get platform icon (for UI).
 * Returns the icon name used in lucide-react.
 */
export function getPlatformIcon(platform: Platform): string {
  const icons: Record<Platform, string> = {
    windows: "Windows",
    linux: "Linux",
    macos: "Apple",
  };
  return icons[platform] || "Monitor";
}

/**
 * Check if platform is supported.
 */
export function isSupportedPlatform(platform: unknown): platform is Platform {
  return platform === "windows" || platform === "linux" || platform === "macos";
}

/**
 * Get architecture details.
 */
export function getArchDescription(arch: string): string {
  const descriptions: Record<string, string> = {
    x86_64: "64-bit Intel/AMD",
    aarch64: "64-bit ARM",
    x86: "32-bit Intel",
    arm: "32-bit ARM",
  };
  return descriptions[arch] || arch;
}
