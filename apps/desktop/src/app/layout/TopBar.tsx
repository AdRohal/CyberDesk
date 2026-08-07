import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Command, Moon, Sun, Monitor, Settings, Bell } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useTheme } from "@/shared/hooks/useTheme";
import { useUiStore } from "@/stores/uiStore";
import { BackendStatusIndicator } from "@/shared/components/BackendStatusIndicator";
import { cn } from "@/shared/lib/utils";
import { motion } from "framer-motion";
import type { Theme } from "@cyberdesk/types";

/**
 * Premium top navigation bar for CyberDesk.
 *
 * Features:
 * - Application logo with branding
 * - Global search (for filtering modules)
 * - Command palette trigger (Ctrl+K)
 * - Theme toggle (Light/Dark/System)
 * - Settings shortcut
 * - Notifications placeholder
 */

const themeIcons: Record<Theme, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

export function TopBar(): React.ReactElement {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const toggleCommandPalette = useUiStore(
    (state) => state.toggleCommandPalette
  );
  const [searchQuery, setSearchQuery] = useState("");

  const ThemeIcon = themeIcons[theme];

  const cycleTheme = () => {
    const order: Theme[] = ["light", "dark", "system"];
    const nextIndex = (order.indexOf(theme) + 1) % order.length;
    setTheme(order[nextIndex]);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "glass border-b border-white/10 sticky top-0 z-40",
        "backdrop-blur-md supports-[backdrop-filter]:bg-glass/50"
      )}
    >
      <div className="flex h-16 items-center justify-between px-6 gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
            CD
          </div>
          <span className="font-bold text-base hidden sm:inline bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            CyberDesk
          </span>
        </div>

        {/* Search field */}
        <div className="flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 glass-subtle border border-white/10 h-9 text-sm"
            />
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Backend Status Indicator */}
          <BackendStatusIndicator />

          {/* Command Palette */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCommandPalette}
            className="hidden sm:flex gap-2 text-muted-foreground hover:text-foreground h-9"
            title="Ctrl+K"
          >
            <Command className="w-4 h-4" />
            <kbd className="hidden lg:inline-block text-xs px-2 py-1 glass rounded border border-white/10">
              ⌘K
            </kbd>
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 relative"
            disabled
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500"></span>
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={cycleTheme}
            className="w-9 h-9"
            title={`Theme: ${theme}`}
          >
            <ThemeIcon className="w-4 h-4" />
          </Button>

          {/* Settings */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/settings")}
            className="w-9 h-9"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
