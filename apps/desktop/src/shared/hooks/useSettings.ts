import { useCallback } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import type { AccentColor, ThemeMode } from "@/stores/settingsStore";

/**
 * Hook to access and modify settings.
 *
 * Provides easy access to all settings and update methods.
 */
export function useSettings() {
  const store = useSettingsStore();

  const updateTheme = useCallback(
    (theme: ThemeMode) => {
      store.setTheme(theme);
    },
    [store]
  );

  const updateAccentColor = useCallback(
    (color: AccentColor) => {
      store.setAccentColor(color);
    },
    [store]
  );

  const updateAnimations = useCallback(
    (enabled: boolean) => {
      store.setAnimationsEnabled(enabled);
    },
    [store]
  );

  const updateNotifications = useCallback(
    (enabled: boolean) => {
      store.setNotificationsEnabled(enabled);
    },
    [store]
  );

  const updateDeveloperMode = useCallback(
    (enabled: boolean) => {
      store.setDeveloperMode(enabled);
    },
    [store]
  );

  const resetSettings = useCallback(() => {
    store.reset();
  }, [store]);

  return {
    // Settings values
    themeMode: store.themeMode,
    accentColor: store.accentColor,
    animationsEnabled: store.animationsEnabled,
    notificationsEnabled: store.notificationsEnabled,
    developerMode: store.developerMode,

    // Update methods
    updateTheme,
    updateAccentColor,
    updateAnimations,
    updateNotifications,
    updateDeveloperMode,
    resetSettings,
  };
}
