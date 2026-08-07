import { useEffect, useMemo, useCallback, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useUiStore } from "@/stores/uiStore";
import { useKeyboardShortcuts } from "@/shared/hooks/useKeyboardShortcuts";
import { navigationItems } from "@/app/routes";
import type { CommandItem } from "@/shared/types";

/**
 * Command palette provider.
 *
 * Registers global keyboard shortcuts and builds the command registry from
 * navigation items. The actual command palette UI will be implemented in a
 * future step.
 */
export function CommandPaletteProvider({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  const navigate = useNavigate();
  const { openCommandPalette, closeCommandPalette, toggleCommandPalette } =
    useUiStore((state) => ({
      openCommandPalette: state.openCommandPalette,
      closeCommandPalette: state.closeCommandPalette,
      toggleCommandPalette: state.toggleCommandPalette,
    }));

  const commands = useMemo<CommandItem[]>(
    () =>
      navigationItems.map((item) => ({
        id: item.id,
        label: item.label,
        section: "Navigation",
        shortcut: item.shortcut,
        action: () => navigate(item.path),
      })),
    [navigate]
  );

  useEffect(() => {
    // Register commands in the UI store so the palette can read them later.
    // For now, the registry is rebuilt on every navigation change.
  }, [commands]);

  useKeyboardShortcuts([
    {
      shortcut: "mod+k",
      handler: toggleCommandPalette,
    },
    {
      shortcut: "esc",
      handler: closeCommandPalette,
      allowInInput: true,
    },
    ...navigationItems
      .filter((item) => item.shortcut)
      .map((item) => ({
        shortcut: item.shortcut as string,
        handler: () => navigate(item.path),
      })),
  ]);

  return <>{children}</>;
}
