import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

/**
 * Glass-styled Header component.
 *
 * A premium page header with glass-morphism styling and animations.
 */

interface GlassHeaderProps {
  /** CSS class names */
  className?: string;
  /** Header title */
  title?: React.ReactNode;
  /** Header subtitle or description */
  subtitle?: React.ReactNode;
  /** Action elements (buttons, etc.) */
  action?: React.ReactNode;
  /** Whether to animate on mount */
  animate?: boolean;
  /** Child elements */
  children?: React.ReactNode;
}

const GlassHeader = React.forwardRef<HTMLDivElement, GlassHeaderProps>(
  ({ className, title, subtitle, action, animate = true, children }, ref) => {
    const headerVariants = {
      hidden: { opacity: 0, y: -12 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.3 },
      },
    };

    return (
      <motion.div
        ref={ref}
        variants={animate ? headerVariants : undefined}
        initial={animate ? "hidden" : undefined}
        animate={animate ? "visible" : undefined}
        className={cn(
          "rounded-lg border border-glass-border bg-glass backdrop-blur-md p-6 shadow-glass",
          className
        )}
      >
        {children ? (
          children
        ) : (
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {title && (
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
            {action && <div className="flex items-center gap-2">{action}</div>}
          </div>
        )}
      </motion.div>
    );
  }
);
GlassHeader.displayName = "GlassHeader";

export { GlassHeader };
