import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

/**
 * Loading overlay component.
 *
 * Fullscreen semi-transparent overlay with centered spinner.
 */
export const LoadingOverlay = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    isLoading: boolean;
    message?: string;
  }
>(({ isLoading, message, className, ...props }, ref) => {
  if (!isLoading) return null;

  return (
    <div
      ref={ref}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-sm",
        className
      )}
      {...props}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center gap-4"
      >
        <motion.div
          className="relative h-12 w-12"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <div className="absolute inset-0 rounded-full border-2 border-glass-border"></div>
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent"></div>
        </motion.div>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
      </motion.div>
    </div>
  );
});

LoadingOverlay.displayName = "LoadingOverlay";

/**
 * Loading card component.
 *
 * Card-sized loading indicator.
 */
export const LoadingCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    message?: string;
  }
>(({ message, className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col items-center justify-center gap-4 rounded-lg border border-glass-border bg-glass p-6 backdrop-blur-md",
      className
    )}
    {...props}
  >
    <motion.div
      className="relative h-8 w-8"
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    >
      <div className="absolute inset-0 rounded-full border-2 border-glass-border"></div>
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent"></div>
    </motion.div>
    {message && <p className="text-sm text-muted-foreground">{message}</p>}
  </div>
));

LoadingCard.displayName = "LoadingCard";

/**
 * Loading spinner component.
 *
 * Standalone spinning indicator.
 */
export const LoadingSpinner = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    size?: "sm" | "md" | "lg";
  }
>(({ size = "md", className }, ref) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <motion.div
      ref={ref}
      className={cn("relative", sizeClasses[size], className)}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    >
      <div className="absolute inset-0 rounded-full border-2 border-glass-border"></div>
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent"></div>
    </motion.div>
  );
});

LoadingSpinner.displayName = "LoadingSpinner";

/**
 * Progress indicator component.
 *
 * Shows progress between 0-100%.
 */
export const ProgressIndicator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    progress: number;
    label?: string;
    animated?: boolean;
  }
>(({ progress, label, animated = true, className, ...props }, ref) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const { children, ...safeProps } = props;

  return (
    <div ref={ref} className={cn("w-full space-y-2", className)} {...safeProps}>
      {label && <p className="text-sm font-medium text-foreground">{label}</p>}
      <div className="h-2 w-full overflow-hidden rounded-full bg-glass-border/30 backdrop-blur-sm">
        <motion.div
          className="h-full bg-gradient-to-r from-accent to-accent/70"
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={animated ? { duration: 0.3, ease: "easeOut" } : { duration: 0 }}
        />
      </div>
      <p className="text-xs text-muted-foreground text-right">{clampedProgress.toFixed(0)}%</p>
    </div>
  );
});

ProgressIndicator.displayName = "ProgressIndicator";
