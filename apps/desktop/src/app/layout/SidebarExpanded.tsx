import React from "react";
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { GlassBadge } from "@/shared/components/ui/glass-badge";
import { navigationItems } from "@/app/routes";
import type { NavigationItem as NavigationItemType } from "@/shared/types";

/**
 * Modern expanded sidebar with full navigation.
 * 
 * Features:
 * - Icons and labels for all navigation items
 * - Grouped navigation (Main tools, Coming Soon tools)
 * - Active state indicators
 * - Smooth animations
 * - Coming Soon badges for disabled items
 */
export function Sidebar(): React.ReactElement {
  const location = useLocation();

  // Group items by category
  const groups = navigationItems.reduce(
    (acc, item) => {
      const group = item.group || "Other";
      if (!acc[group]) acc[group] = [];
      acc[group].push(item);
      return acc;
    },
    {} as Record<string, NavigationItemType[]>
  );

  const renderIcon = (iconName: string) => {
    const Icon =
      (LucideIcons[iconName as keyof typeof LucideIcons] as any) ||
      LucideIcons.AlertCircle;
    return <Icon className="w-5 h-5" />;
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "glass border-r border-white/10 w-72 h-screen overflow-y-auto",
        "flex flex-col gap-6 p-6 backdrop-blur-md"
      )}
    >
      {/* Branding */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
          CD
        </div>
        <div>
          <div className="font-bold text-base bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            CyberDesk
          </div>
          <div className="text-xs text-muted-foreground">v0.1.0</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8">
        {Object.entries(groups).map(([groupName, items]) => (
          <div key={groupName} className="space-y-2">
            {/* Group header */}
            {groupName !== "Main" && (
              <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {groupName}
              </div>
            )}

            {/* Group items */}
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                const isDisabled = item.disabled;

                return (
                  <motion.div
                    key={item.id}
                    whileHover={!isDisabled ? { x: 4 } : {}}
                    transition={{ duration: 0.2 }}
                  >
                    <NavLink
                      to={isDisabled ? "#" : item.path}
                      onClick={(e) => isDisabled && e.preventDefault()}
                      className={({ isActive: navIsActive }) =>
                        cn(
                          "group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all relative",
                          "text-sm font-medium",
                          isDisabled
                            ? "text-muted-foreground/50 cursor-not-allowed"
                            : navIsActive || isActive
                              ? "bg-white/10 text-foreground"
                              : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                        )
                      }
                      title={item.label}
                    >
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        {renderIcon(item.icon)}
                      </div>

                      {/* Label and shortcut */}
                      <div className="flex-1 flex items-center justify-between min-w-0">
                        <span className="truncate">{item.label}</span>
                        {isDisabled && (
                          <GlassBadge variant="default" className="ml-2 text-xs py-0 px-2">
                            Soon
                          </GlassBadge>
                        )}
                      </div>

                      {/* Active indicator */}
                      {isActive && !isDisabled && (
                        <motion.div
                          layoutId="active-nav-indicator"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-blue-500 to-purple-600"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }}
                        />
                      )}
                    </NavLink>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer info */}
      <div className="space-y-2 text-xs text-muted-foreground border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>All systems nominal</span>
        </div>
        <div className="text-xs opacity-60">
          Phase 1: Application Shell
        </div>
      </div>
    </motion.aside>
  );
}
