import { useUiStore } from "@/stores/uiStore";
import { useSettingsStore } from "@/stores/settingsStore";
import type { Toast } from "@/shared/types";

/**
 * Notifications the user actually sees.
 *
 * Everything goes through the toast list that the layout renders (bottom-right). Settings >
 * Notifications off hides success, warning and info messages; errors always show, because the
 * user must be told when something failed.
 */
export type NotificationType = "success" | "error" | "warning" | "info";

export interface NotificationOptions {
  message?: string;
  /** Milliseconds before it disappears. */
  duration?: number;
}

const VARIANT: Record<NotificationType, NonNullable<Toast["variant"]>> = {
  success: "success",
  error: "error",
  warning: "warning",
  info: "default",
};

/** Errors stay a little longer so they can be read. */
const DEFAULT_DURATION: Record<NotificationType, number> = { success: 4000, info: 4000, warning: 7000, error: 9000 };

export function showNotification(type: NotificationType, title: string, options: NotificationOptions = {}): string | null {
  if (type !== "error" && !useSettingsStore.getState().notificationsEnabled) return null;
  const id = crypto.randomUUID();
  useUiStore.getState().addToast({
    id,
    title,
    description: options.message,
    variant: VARIANT[type],
    duration: options.duration ?? DEFAULT_DURATION[type],
  });
  return id;
}

const api = {
  success: (title: string, options?: NotificationOptions) => showNotification("success", title, options),
  error: (title: string, options?: NotificationOptions) => showNotification("error", title, options),
  warning: (title: string, options?: NotificationOptions) => showNotification("warning", title, options),
  info: (title: string, options?: NotificationOptions) => showNotification("info", title, options),
  remove: (id: string) => useUiStore.getState().removeToast(id),
};

/** Same object every render, so it is safe in dependency lists. */
export function useNotification() {
  return api;
}
