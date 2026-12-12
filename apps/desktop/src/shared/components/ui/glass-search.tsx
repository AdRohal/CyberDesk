import * as React from "react";
import { Search, X } from "@/shared/icons";
import { cn } from "@/shared/lib/utils";

/**
 * Glass-styled Search component.
 *
 * A premium search input with glass-morphism styling and icons.
 */

interface GlassSearchProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Callback when clear button is clicked */
  onClear?: () => void;
  /** Show clear button when input has value */
  showClear?: boolean;
}

const GlassSearch = React.forwardRef<HTMLInputElement, GlassSearchProps>(
  ({ className, value, onClear, showClear = true, ...props }, ref) => {
    const hasValue = String(value).length > 0;

    return (
      <div
        className={cn(
          "relative flex items-center rounded-lg border border-glass-border bg-glass backdrop-blur-md shadow-md hover:shadow-lg transition-all duration-normal focus-within:ring-2 focus-within:ring-ring"
        )}
      >
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          ref={ref}
          className={cn(
            "flex h-9 w-full bg-transparent px-3 pl-9 pr-9 py-2 text-sm outline-none placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          value={value}
          {...props}
        />
        {showClear && hasValue && (
          <button
            type="button"
            onClick={() => {
              onClear?.();
            }}
            className="absolute right-3 h-4 w-4 text-muted-foreground hover:text-foreground transition-colors duration-fast cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }
);
GlassSearch.displayName = "GlassSearch";

export { GlassSearch };
