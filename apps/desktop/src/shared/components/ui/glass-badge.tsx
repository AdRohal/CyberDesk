import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "glass text-foreground border border-white/10",
        primary: "glass-strong bg-primary/20 text-primary border border-primary/20",
        success: "glass-strong bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/20",
        warning: "glass-strong bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20",
        error: "glass-strong bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20",
        outline: "border border-current text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export const GlassBadge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
);

GlassBadge.displayName = "GlassBadge";
