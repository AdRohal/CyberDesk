import { create } from "zustand";

/**
 * Settings store.
 *
 * Manages ephemeral user settings (no persistence).
 * Changes take effect immediately in the current session.
 *
 * Settings:
 * - Theme (light, dark, system)
 * - Accent color (6 options)
 * - Animations enabled
 * - Notifications enabled
 * - Developer mode
 */

export type ThemeMode = "light" | "dark" | "system";
export type AccentColor = "blue" | "purple" | "emerald" | "amber" | "rose" | "cyan";

export interface SettingsStore {
  // Theme settings
  themeMode: ThemeMode;
  accentColor: AccentColor;
  setTheme: (theme: ThemeMode) => void;
  setAccentColor: (color: AccentColor) => void;

  // Feature flags
  animationsEnabled: boolean;
  notificationsEnabled: boolean;
  developerMode: boolean;
  setAnimationsEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setDeveloperMode: (enabled: boolean) => void;

  // Reset to defaults
  reset: () => void;
}

const DEFAULTS = {
  themeMode: "system" as ThemeMode,
  accentColor: "blue" as AccentColor,
  animationsEnabled: true,
  notificationsEnabled: true,
  developerMode: false,
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  ...DEFAULTS,

  // Theme settings
  setTheme: (theme: ThemeMode) => set({ themeMode: theme }),
  setAccentColor: (color: AccentColor) => set({ accentColor: color }),

  // Feature flags
  setAnimationsEnabled: (enabled: boolean) => set({ animationsEnabled: enabled }),
  setNotificationsEnabled: (enabled: boolean) => set({ notificationsEnabled: enabled }),
  setDeveloperMode: (enabled: boolean) => set({ developerMode: enabled }),

  // Reset
  reset: () => set(DEFAULTS),
}));
