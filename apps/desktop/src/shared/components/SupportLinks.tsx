import React from "react";
import { Github, Coffee } from "@/shared/icons";
import { LINKS, openExternal } from "@/shared/lib/links";
import { cn } from "@/shared/lib/utils";

/**
 * GitHub and Ko-fi buttons.
 *
 * "stack" is the sidebar version (collapses to icons on narrow windows); "row" is the roomy
 * version used on the Guide page.
 */
type Layout = "stack" | "row";

const base =
  "group flex items-center gap-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SupportLinks({ layout = "stack", className }: { layout?: Layout; className?: string }): React.ReactElement {
  const compact = layout === "stack";
  return (
    <div className={cn(layout === "stack" ? "flex flex-col gap-1" : "flex flex-wrap gap-3", className)}>
      <button
        type="button"
        onClick={() => void openExternal(LINKS.github)}
        title="AdRohal on GitHub"
        className={cn(
          base,
          compact
            ? "h-9 px-3 text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground max-lg:justify-center max-lg:px-0"
            : "h-10 border border-glass-border bg-glass-subtle px-4 hover:bg-foreground/[0.07]"
        )}
      >
        <Github weight="fill" className="h-[18px] w-[18px] shrink-0" />
        <span className={cn(compact && "max-lg:sr-only")}>GitHub</span>
      </button>

      <button
        type="button"
        onClick={() => void openExternal(LINKS.kofi)}
        title="Support AdRohal on Ko-fi"
        className={cn(
          base,
          compact
            ? "h-9 px-3 text-muted-foreground hover:bg-[#ff5e5b]/10 hover:text-[#ff5e5b] max-lg:justify-center max-lg:px-0"
            : "h-10 bg-[#ff5e5b] px-4 text-white hover:bg-[#ff5e5b]/90"
        )}
      >
        <Coffee weight="fill" className="h-[18px] w-[18px] shrink-0" />
        <span className={cn(compact && "max-lg:sr-only")}>Support on Ko-fi</span>
      </button>
    </div>
  );
}
