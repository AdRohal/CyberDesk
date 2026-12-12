import { useEffect, useCallback } from "react";

/**
 * Hook to register global keyboard shortcuts.
 *
 * Supports "mod" as a platform-agnostic modifier (Cmd on macOS, Ctrl elsewhere)
 * and prevents shortcuts from firing inside input fields unless desired.
 */

export interface ShortcutHandler {
  /** Shortcut combination, e.g. "mod+k" or "shift+?". */
  shortcut: string;
  /** Callback invoked when the shortcut is triggered. */
  handler: (event: KeyboardEvent) => void;
  /** If true, the shortcut also fires while an input is focused. */
  allowInInput?: boolean;
}

/**
 * Normalizes a shortcut string into a predicate function.
 */
function matchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const parts = shortcut.toLowerCase().split("+");
  const key = parts.pop();

  if (!key || event.key.toLowerCase() !== key) {
    return false;
  }

  const isMac = navigator.platform.toLowerCase().includes("mac");
  const modKey = isMac ? event.metaKey : event.ctrlKey;

  const wantsMod = parts.includes("mod");
  const wantsCtrl = parts.includes("ctrl");
  const wantsAlt = parts.includes("alt");
  const wantsShift = parts.includes("shift");

  // "mod" is Ctrl on Windows/Linux, so there Ctrl is expected whenever the shortcut asks for mod
  const expectsCtrl = wantsCtrl || (!isMac && wantsMod);

  return (
    modKey === wantsMod &&
    event.ctrlKey === expectsCtrl &&
    event.altKey === wantsAlt &&
    event.shiftKey === wantsShift
  );
}

/**
 * Registers a set of global keyboard shortcuts.
 *
 * Returns nothing; cleanup is handled automatically on unmount.
 */
export function useKeyboardShortcuts(handlers: ShortcutHandler[]): void {
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isInputFocused =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      for (const { shortcut, handler, allowInInput } of handlers) {
        if (isInputFocused && !allowInInput) {
          continue;
        }

        if (matchesShortcut(event, shortcut)) {
          event.preventDefault();
          handler(event);
          return;
        }
      }
    },
    [handlers]
  );

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onKeyDown]);
}
