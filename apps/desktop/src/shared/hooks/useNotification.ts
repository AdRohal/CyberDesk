import { useCallback } from "react";
import { useAppStore } from "@/stores/appStore";
import type { Notification } from "@/stores/appStore";

/**
 * Hook to use the notification system.
 *
 * Provides methods to show notifications of different types.
 */
export function useNotification() {
  const { addNotification, removeNotification } = useAppStore();

  const notify = useCallback(
    (
      type: Notification["type"],
      title: string,
      options?: {
        message?: string;
        duration?: number;
        action?: Notification["action"];
      }
    ): string => {
      return addNotification({
        type,
        title,
        message: options?.message,
        duration: options?.duration,
        action: options?.action,
      });
    },
    [addNotification]
  );

  return {
    success: (title: string, options?: Omit<Notification, "id" | "type">) =>
      notify("success", title, options as any),
    error: (title: string, options?: Omit<Notification, "id" | "type">) =>
      notify("error", title, options as any),
    warning: (title: string, options?: Omit<Notification, "id" | "type">) =>
      notify("warning", title, options as any),
    info: (title: string, options?: Omit<Notification, "id" | "type">) =>
      notify("info", title, options as any),
    remove: removeNotification,
  };
}
