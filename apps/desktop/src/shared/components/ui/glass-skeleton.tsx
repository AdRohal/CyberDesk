import * as React from "react";
import { cn } from "@/shared/lib/utils";

/**
 * Glass-styled Skeleton component.
 *
 * A loading skeleton with glass-morphism styling and shimmer animation.
 */

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional variation for different skeleton shapes */
  variant?: "default" | "circle" | "text";
  /** Optional custom width */
  width?: string;
  /** Optional custom height */
  height?: string;
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = "default", width, height, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "animate-pulse rounded bg-gradient-to-r from-glass via-glass-strong to-glass bg-[length:200%_100%] shadow-md",
        variant === "circle" && "rounded-full",
        className
      )}
      style={{
        width: variant === "circle" ? height : width,
        height: height || "1rem",
        animation: "shimmer 2s infinite",
      }}
      {...props}
    />
  )
);
Skeleton.displayName = "Skeleton";

/**
 * Skeleton group for creating complex loading layouts
 */
const SkeletonGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("space-y-3", className)}
    {...props}
  />
));
SkeletonGroup.displayName = "SkeletonGroup";

export { Skeleton, SkeletonGroup };
