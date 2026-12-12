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
        className={cn("border-b border-glass-border pb-6", className)}
      >
        {children ? (
          children
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-80">
              {title && (
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
              )}
              {subtitle && (
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
              )}
            </div>
            {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
          </div>
        )}
      </motion.div>
    );
  }
);
GlassHeader.displayName = "GlassHeader";

export { GlassHeader };
