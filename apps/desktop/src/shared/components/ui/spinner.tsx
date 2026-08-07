import React from "react";
import { cn } from "@/shared/lib/utils";

/**
 * Reusable loading spinner.
 *
 * Supports multiple sizes and can be used inline or centered.
 */

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual size of the spinner. */
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
};

export function Spinner({
  className,
  size = "md",
  ...props
}: SpinnerProps): React.ReactElement {
  return (
    <div
      className={cn(
        "inline-block animate-spin rounded-full border-current border-t-transparent text-primary",
        sizeClasses[size],
        className
      )}
      role="status"
      aria-label="Loading"
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
