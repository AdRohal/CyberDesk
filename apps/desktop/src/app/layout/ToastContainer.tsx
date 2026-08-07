import React from "react";
import { useUiStore } from "@/stores/uiStore";
import { ToastItem } from "@/shared/components/ui/toast";

/**
 * Global toast container.
 *
 * Renders all active toast notifications from the UI store.
 */
export function ToastContainer(): React.ReactElement {
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  return (
    <>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </>
  );
}
