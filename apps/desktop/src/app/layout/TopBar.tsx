import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, Moon, Sun, Monitor, Settings } from "@/shared/icons";
import * as Icons from "@/shared/icons";
import { Button } from "@/shared/components/ui/button";
import { useTheme } from "@/shared/hooks/useTheme";
import { useUiStore } from "@/stores/uiStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { isDesktopApp } from "@/services/backend";
import { navigationItems } from "@/app/routes";
import { WindowControls } from "@/app/layout/WindowControls";
import { BackendStatusIndicator } from "@/shared/components/BackendStatusIndicator";
import { formatShortcut } from "@/shared/lib/utils";
import type { Theme } from "@cyberdesk/types";

/**
 * Top bar.
 *
 * Left: where you are. Middle: the search / command palette. Right: backend status, theme, settings.
 * Everything here does something; there are no placeholder controls.
 */

const themeIcons: Record<Theme, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };
const themeOrder: Theme[] = ["light", "dark", "system"];

export function TopBar(): React.ReactElement {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const openPalette = useUiStore((s) => s.openCommandPalette);
  const developerMode = useSettingsStore((s) => s.developerMode);

  const current = navigationItems.find((item) => pathname.startsWith(item.path));
  const CurrentIcon = current ? (Icons as unknown as Record<string, typeof Sun>)[current.icon] : undefined;
  const ThemeIcon = themeIcons[theme];
  const nextTheme = themeOrder[(themeOrder.indexOf(theme) + 1) % themeOrder.length];

  return (
    <header
      data-tauri-drag-region
      className="sticky top-0 z-30 flex h-14 shrink-0 select-none items-center gap-3 border-b border-glass-border bg-background/80 pl-4 pr-2 backdrop-blur-md lg:pl-6"
    >
      <div className="pointer-events-none flex min-w-0 items-center gap-2 text-sm font-medium">
        {CurrentIcon && <CurrentIcon className="h-4 w-4 shrink-0 text-muted-foreground" />}
        <span className="truncate">{current?.label ?? "CyberDesk"}</span>
      </div>

      <button
        type="button"
        onClick={openPalette}
        className="ml-auto flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-glass-border bg-glass-subtle px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:hidden"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search tools</span>
        <kbd className="rounded border border-glass-border px-1.5 py-0.5 text-[10px]">{formatShortcut("mod+k")}</kbd>
      </button>

      <div className="flex items-center gap-1 max-sm:ml-auto">
        {developerMode && (
          <span
            className="mr-1 hidden rounded-md border border-glass-border bg-glass-subtle px-2 py-1 font-mono text-[11px] text-muted-foreground lg:inline"
            title="Developer details are on (Settings)"
          >
            {isDesktopApp() ? "tauri" : "browser"} · {import.meta.env.MODE}
          </span>
        )}

        <Button variant="ghost" size="icon" onClick={openPalette} aria-label="Search tools" className="h-9 w-9 sm:hidden">
          <Search className="h-4 w-4" />
        </Button>

        <BackendStatusIndicator />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(nextTheme)}
          className="h-9 w-9"
          aria-label={`Theme: ${theme}. Switch to ${nextTheme}`}
          title={`Theme: ${theme} (click for ${nextTheme})`}
        >
          <ThemeIcon className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="icon" onClick={() => navigate("/settings")} className="h-9 w-9" aria-label="Settings" title="Settings">
          <Settings className="h-4 w-4" />
        </Button>

        <WindowControls />
      </div>
    </header>
  );
}
