import React from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Settings,
  Shield,
  type LucideIcon,
} from "@/shared/icons";
import { cn } from "@/shared/lib/utils";
import { formatShortcut } from "@/shared/lib/utils";
import { navigationItems } from "@/app/routes";

/**
 * Dock-like sidebar navigation.
 *
 * Provides quick access to top-level routes. Future cybersecurity modules
 * will be added to the navigationItems array in app/routes.ts.
 */

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Settings,
};

export function Sidebar(): React.ReactElement {
  return (
    <aside className="flex h-full w-20 flex-col items-center gap-4 border-r border-border/50 bg-glass/30 py-6 backdrop-blur-xl">
      {/* Application logo */}
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
        <Shield className="h-6 w-6" />
      </div>

      <nav className="flex flex-1 flex-col gap-3" aria-label="Main navigation">
        {navigationItems.map((item) => {
          const Icon = iconMap[item.icon] ?? LayoutDashboard;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "group relative flex h-12 w-12 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent/10 hover:text-accent-foreground",
                  isActive &&
                    "bg-accent/15 text-accent-foreground shadow-glow"
                )
              }
              title={`${item.label} ${item.shortcut ? `(${formatShortcut(item.shortcut)})` : ""}`}
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-5 w-5" />
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-indicator"
                      className="absolute inset-0 rounded-xl border border-accent/30"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
