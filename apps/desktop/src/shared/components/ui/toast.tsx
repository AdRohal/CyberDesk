import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "@/shared/icons";
import { cn } from "@/shared/lib/utils";
import type { Toast } from "@/shared/types";

/**
 * Toast notification component.
 *
 * Renders a single toast with an icon, title, description, and close button.
 */

export interface ToastItemProps extends React.HTMLAttributes<HTMLLIElement> {
  /** Toast data to render. */
  toast: Toast;
  /** Callback invoked when the toast is dismissed. */
  onDismiss: (id: string) => void;
}

const variantIcons = {
  default: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
};

const variantClasses = {
  default: "border-border bg-background",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export function ToastItem({
  toast,
  onDismiss,
  className,
  ...props
}: ToastItemProps): React.ReactElement {
  const Icon = variantIcons[toast.variant ?? "default"];

  return (
    // @ts-expect-error - Radix UI type mismatch
    <ToastPrimitive.Root
      className={cn(
        "group relative flex w-full items-start gap-3 overflow-hidden rounded-lg border p-4 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
        "glass-strong border-glass-border",
        variantClasses[toast.variant ?? "default"],
        className
      )}
      duration={toast.duration ?? 5000}
      // closing (timeout, swipe or the X) removes it from the list, so toasts never pile up
      onOpenChange={(open: boolean) => {
        if (!open) onDismiss(toast.id);
      }}
      {...props}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex-1">
        <ToastPrimitive.Title className="text-sm font-semibold">
          {toast.title}
        </ToastPrimitive.Title>
        {toast.description && (
          <ToastPrimitive.Description className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
            {toast.description}
          </ToastPrimitive.Description>
        )}
      </div>
      <ToastPrimitive.Close
        className="rounded-md p-1 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
        aria-label="Close notification"
      >
        <X className="h-4 w-4" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

export const ToastProvider = ToastPrimitive.Provider;
export const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    )}
    {...props}
  />
));

ToastViewport.displayName = ToastPrimitive.Viewport.displayName;
