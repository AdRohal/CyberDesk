import type { NavigationItem } from "@/shared/types";

/**
 * Central route and navigation configuration for CyberDesk.
 *
 * This file is the single source of truth for top-level routes, sidebar
 * navigation, and command palette navigation items.
 */

export const ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  security: "/security",
  network: "/network",
  dns: "/dns",
  ssl: "/ssl",
  hashing: "/hashing",
  password: "/password",
  system: "/system",
  reports: "/reports",
  settings: "/settings",
  notFound: "/404",
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];

/**
 * Navigation items displayed in the sidebar.
 * 
 * Current: Dashboard, Settings
 * Placeholder (Coming Soon): Network, DNS, SSL, Hashing, Password, System, Reports
 */
export const navigationItems: NavigationItem[] = [
  // Active tools
  {
    id: "dashboard",
    label: "Dashboard",
    path: ROUTES.dashboard,
    icon: "LayoutDashboard",
    shortcut: "mod+1",
    group: "Main",
  },
  {
    id: "settings",
    label: "Settings",
    path: ROUTES.settings,
    icon: "Settings",
    shortcut: "mod+,",
    group: "Main",
  },

  // Active Security Tools
  {
    id: "security",
    label: "Security Toolbox",
    path: ROUTES.security,
    icon: "Lock",
    shortcut: "mod+2",
    group: "Tools",
  },

  // Active Network Tools
  {
    id: "network",
    label: "Network",
    path: ROUTES.network,
    icon: "Wifi",
    shortcut: "mod+3",
    group: "Tools",
  },

  // Placeholder tools (Coming Soon)
  {
    id: "dns",
    label: "DNS",
    path: ROUTES.dns,
    icon: "Globe",
    shortcut: "mod+4",
    group: "Tools",
    disabled: true,
  },
  {
    id: "ssl",
    label: "SSL/TLS",
    path: ROUTES.ssl,
    icon: "Lock",
    shortcut: "mod+5",
    group: "Tools",
    disabled: true,
  },
  {
    id: "hashing",
    label: "Hashing",
    path: ROUTES.hashing,
    icon: "Hash",
    shortcut: "mod+6",
    group: "Tools",
    disabled: true,
  },
  {
    id: "password",
    label: "Password",
    path: ROUTES.password,
    icon: "Key",
    shortcut: "mod+7",
    group: "Tools",
    disabled: true,
  },
  {
    id: "system",
    label: "System",
    path: ROUTES.system,
    icon: "Server",
    shortcut: "mod+8",
    group: "Tools",
    disabled: true,
  },
  {
    id: "reports",
    label: "Reports",
    path: ROUTES.reports,
    icon: "BarChart3",
    shortcut: "mod+9",
    group: "Tools",
    disabled: true,
  },
];

/**
 * Fallback route used when no matching route is found.
 */
export const NOT_FOUND_ROUTE = ROUTES.notFound;
