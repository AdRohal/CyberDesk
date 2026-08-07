import * as React from "react";
import { cn } from "@/shared/lib/utils";
import { AlertCircle } from "lucide-react";

export interface GlassEmptyStateProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Icon to display */
  icon?: React.ReactNode;
  /** Title text */
  title?: string;
  /** Description text */
  description?: string;
  /** Action button */
  action?: React.ReactNode;
}

export const GlassEmptyState = React.forwardRef<
  HTMLDivElement,
  GlassEmptyStateProps
>(({ className, icon, title, description, action, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col items-center justify-center gap-4 py-12 px-6 text-center",
      className
    )}
    {...props}
  >
    {icon && <div className="text-muted-foreground">{icon}</div>}
    {title && <h3 className="text-lg font-semibold">{title}</h3>}
    {description && (
      <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
    )}
    {action && <div className="pt-2">{action}</div>}
  </div>
));

GlassEmptyState.displayName = "GlassEmptyState";
