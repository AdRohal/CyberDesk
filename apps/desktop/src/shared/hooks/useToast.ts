import { useCallback } from "react";
import { useUiStore } from "@/stores/uiStore";
import type { Toast } from "@/shared/types";

/**
 * Hook for displaying toast notifications.
 *
 * Returns helper functions to show different toast variants.
 */
export function useToast() {
  const addToast = useUiStore((state) => state.addToast);
  const removeToast = useUiStore((state) => state.removeToast);

  const show = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = crypto.randomUUID();
      addToast({ ...toast, id });
      return id;
    },
    [addToast]
  );

  const dismiss = useCallback(
    (id: string) => {
      removeToast(id);
    },
    [removeToast]
  );

  return {
    show,
    dismiss,
    success: useCallback(
      (title: string, description?: string) =>
        show({ title, description, variant: "success" }),
      [show]
    ),
    error: useCallback(
      (title: string, description?: string) =>
        show({ title, description, variant: "error" }),
      [show]
    ),
    warning: useCallback(
      (title: string, description?: string) =>
        show({ title, description, variant: "warning" }),
      [show]
    ),
    info: useCallback(
      (title: string, description?: string) =>
        show({ title, description, variant: "default" }),
      [show]
    ),
  };
}
