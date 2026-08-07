import * as React from "react";
import { cn } from "@/shared/lib/utils";

/**
 * Reusable Input component.
 *
 * Styled for both light and dark themes with focus rings and glass support.
 */

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Render with a glassmorphism background. */
  glass?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, glass = false, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          glass &&
            "glass-subtle border-glass-border focus-visible:bg-glass/70",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
