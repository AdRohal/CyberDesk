import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface GlassDividerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Divider orientation */
  orientation?: "horizontal" | "vertical";
}

export const GlassDivider = React.forwardRef<
  HTMLDivElement,
  GlassDividerProps
>(({ className, orientation = "horizontal", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "bg-gradient-to-r from-transparent via-white/10 to-transparent",
      orientation === "horizontal"
        ? "h-px w-full"
        : "h-full w-px",
      className
    )}
    {...props}
  />
));

GlassDivider.displayName = "GlassDivider";
