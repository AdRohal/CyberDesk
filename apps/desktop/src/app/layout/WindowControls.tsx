import React, { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, Square, Restore, X } from "@/shared/icons";
import { isDesktopApp } from "@/services/backend";
import { cn } from "@/shared/lib/utils";

/**
 * Minimize / maximize / close for the frameless window.
 *
 * Soft rounded buttons that match the app; Close turns red on hover so it is never ambiguous.
 * Renders nothing in a plain browser, where there is no window to control.
 */

interface ControlProps {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}

function Control({ label, onClick, danger, children }: ControlProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      // keeps a click on a button from being treated as the start of a window drag
      onMouseDown={(e) => e.stopPropagation()}
      className={cn(
        "flex h-8 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        danger
          ? "hover:bg-red-500 hover:text-white active:bg-red-600"
          : "hover:bg-foreground/[0.08] hover:text-foreground active:bg-foreground/[0.12]"
      )}
    >
      {children}
    </button>
  );
}

export function WindowControls(): React.ReactElement | null {
  const [maximized, setMaximized] = useState(false);
  const desktop = isDesktopApp();

  useEffect(() => {
    if (!desktop) return;
    const win = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    const sync = () => void win.isMaximized().then(setMaximized);
    sync();
    void win.onResized(sync).then((fn) => (unlisten = fn));
    return () => unlisten?.();
  }, [desktop]);

  if (!desktop) return null;
  const win = getCurrentWindow();

  return (
    <div className="ml-1 flex items-center gap-0.5 border-l border-glass-border pl-2">
      <Control label="Minimize" onClick={() => void win.minimize()}>
        <Minus className="h-4 w-4" />
      </Control>
      <Control label={maximized ? "Restore" : "Maximize"} onClick={() => void win.toggleMaximize()}>
        {maximized ? <Restore className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
      </Control>
      <Control label="Close" danger onClick={() => void win.close()}>
        <X className="h-4 w-4" />
      </Control>
    </div>
  );
}
