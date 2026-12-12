import * as React from "react";
import { cn } from "@/shared/lib/utils";
import { Loader2 } from "@/shared/icons";

export interface GlassLoadingProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Show loading spinner */
  show?: boolean;
  /** Custom loading text */
  text?: string;
  /** Size variant */
  size?: "sm" | "md" | "lg";
}

export const GlassLoading = React.forwardRef<HTMLDivElement, GlassLoadingProps>(
  ({ className, show = true, text = "Loading...", size = "md", ...props }, ref) => {
    if (!show) return null;

    const sizeClass = {
      sm: "w-4 h-4",
      md: "w-6 h-6",
      lg: "w-8 h-8",
    }[size];

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center gap-3 py-8 px-4",
          className
        )}
        {...props}
      >
        <Loader2 className={cn(sizeClass, "animate-spin text-primary")} />
        {text && <p className="text-sm text-muted-foreground">{text}</p>}
      </div>
    );
  }
);

GlassLoading.displayName = "GlassLoading";
