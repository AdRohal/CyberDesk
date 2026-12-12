import React from "react";
import { NavLink } from "react-router-dom";
import * as Icons from "@/shared/icons";
import logo from "@/assets/logo-tile.png";
import { SupportLinks } from "@/shared/components/SupportLinks";
import { cn, formatShortcut } from "@/shared/lib/utils";
import { navigationItems } from "@/app/routes";
import type { NavigationItem } from "@/shared/types";

/**
 * Sidebar navigation.
 *
 * Full labels on wide windows, icon-only on narrow ones. Tools are grouped; Settings is pinned
 * at the bottom, where people look for it.
 */

type IconComponent = React.ComponentType<{ className?: string }>;
const iconFor = (name: string): IconComponent =>
  (Icons as unknown as Record<string, IconComponent>)[name] ?? Icons.Info;

function NavItem({ item }: { item: NavigationItem }): React.ReactElement {
  const Icon = iconFor(item.icon);
  return (
    <NavLink
      to={item.path}
      title={item.shortcut ? `${item.label} (${formatShortcut(item.shortcut)})` : item.label}
      className={({ isActive }) =>
        cn(
          "group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors max-lg:justify-center max-lg:px-0",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive
            ? "bg-foreground/[0.07] text-foreground"
            : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground"
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute left-0 top-2 h-5 w-[3px] rounded-r-full bg-primary" />}
          <Icon className="h-[18px] w-[18px] shrink-0" />
          <span className="truncate max-lg:sr-only">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export function Sidebar(): React.ReactElement {
  const settings = navigationItems.find((item) => item.id === "settings");
  const groups = navigationItems
    .filter((item) => item.id !== "settings")
    .reduce<Record<string, NavigationItem[]>>((acc, item) => {
      (acc[item.group ?? "Other"] ??= []).push(item);
      return acc;
    }, {});

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-glass-border bg-glass/40 max-lg:w-16">
      <div
        data-tauri-drag-region
        className="flex h-14 shrink-0 select-none items-center gap-3 px-4 max-lg:justify-center max-lg:px-0"
      >
        <img src={logo} alt="" width={36} height={36} draggable={false} className="pointer-events-none h-9 w-9 shrink-0 rounded-lg" />
        <div className="pointer-events-none min-w-0 leading-tight max-lg:hidden">
          <div className="text-sm font-semibold tracking-tight">CyberDesk</div>
          <div className="text-[11px] text-muted-foreground">v0.1.0</div>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {Object.entries(groups).map(([name, items]) => (
          <div key={name} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70 max-lg:hidden">
              {name === "Main" ? "Overview" : name}
            </div>
            {items.map((item) => (
              <NavItem key={item.id} item={item} />
            ))}
          </div>
        ))}
      </nav>

      {settings && (
        <div className="space-y-1 border-t border-glass-border p-3">
          <SupportLinks />
          <NavItem item={settings} />
        </div>
      )}
    </aside>
  );
}
