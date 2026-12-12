import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { Search } from "@/shared/icons";
import * as Icons from "@/shared/icons";
import { navigationItems } from "@/app/routes";
import { useUiStore } from "@/stores/uiStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useKeyboardShortcuts } from "@/shared/hooks/useKeyboardShortcuts";
import { formatShortcut, cn } from "@/shared/lib/utils";

/**
 * Command palette: jump to any tool or switch theme from the keyboard.
 *
 * Opens with Ctrl+K (Cmd+K on macOS) or from the top bar. Also owns the global shortcuts
 * for the navigation items (Ctrl+1 ... Ctrl+7), because it lives inside the router.
 */

interface Command {
  id: string;
  label: string;
  hint: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export function CommandPalette(): React.ReactElement {
  const navigate = useNavigate();
  const open = useUiStore((s) => s.commandPaletteOpen);
  const toggle = useUiStore((s) => s.toggleCommandPalette);
  const close = useUiStore((s) => s.closeCommandPalette);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const pages: Command[] = navigationItems
      .filter((item) => !item.disabled)
      .map((item) => ({
        id: `go-${item.id}`,
        label: item.label,
        hint: "Go to",
        shortcut: item.shortcut,
        icon: (Icons as unknown as Record<string, Command["icon"]>)[item.icon] ?? Icons.Info,
        run: () => navigate(item.path),
      }));
    const themes: Command[] = (["light", "dark", "system"] as const).map((mode) => ({
      id: `theme-${mode}`,
      label: `${mode[0].toUpperCase()}${mode.slice(1)} theme`,
      hint: "Appearance",
      icon: mode === "light" ? Icons.Sun : mode === "dark" ? Icons.Moon : Icons.Monitor,
      run: () => setTheme(mode),
    }));
    return [...pages, ...themes];
  }, [navigate, setTheme]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.hint} ${c.label}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => setActive(0), [query, open]);
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  useKeyboardShortcuts([
    { shortcut: "mod+k", handler: toggle, allowInInput: true },
    ...navigationItems
      .filter((item) => item.shortcut && !item.disabled)
      .map((item) => ({ shortcut: item.shortcut as string, handler: () => navigate(item.path) })),
  ]);

  const choose = (command: Command | undefined) => {
    if (!command) return;
    close();
    command.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : close())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[18%] z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border border-glass-border bg-background shadow-2xl"
        >
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-glass-border px-4">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Go to a tool or change the theme..."
              role="combobox"
              aria-expanded
              aria-controls="command-list"
              aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
              className="h-12 flex-1 appearance-none border-0 bg-transparent text-sm shadow-none outline-none ring-0 placeholder:text-muted-foreground focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
            />
            <kbd className="rounded border border-glass-border px-1.5 py-0.5 text-[10px] text-muted-foreground">Esc</kbd>
          </div>

          <ul id="command-list" ref={listRef} role="listbox" className="max-h-80 overflow-y-auto p-2">
            {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted-foreground">Nothing matches "{query}"</li>}
            {results.map((c, i) => {
              const Icon = c.icon;
              return (
                <li
                  key={c.id}
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(c)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                    i === active ? "bg-foreground/[0.07]" : ""
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">{c.label}</span>
                  <span className="text-xs text-muted-foreground">{c.hint}</span>
                  {c.shortcut && (
                    <kbd className="rounded border border-glass-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      {formatShortcut(c.shortcut)}
                    </kbd>
                  )}
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
