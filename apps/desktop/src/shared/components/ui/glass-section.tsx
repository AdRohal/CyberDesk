import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface GlassSectionProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Section title */
  title?: string;
  /** Section description */
  description?: string;
  /** Use glass background */
  glass?: boolean;
}

export const GlassSection = React.forwardRef<
  HTMLDivElement,
  GlassSectionProps
>(
  (
    { className, title, description, glass = true, children, ...props },
    ref
  ) => (
    <section
      ref={ref}
      className={cn(
        "rounded-xl p-6 space-y-4",
        glass && "glass border border-white/10",
        className
      )}
      {...props}
    >
      {(title || description) && (
        <div className="space-y-1">
          {title && <h3 className="text-lg font-semibold">{title}</h3>}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  )
);

GlassSection.displayName = "GlassSection";
