import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/app/layout/AppLayout";
import { DashboardPage } from "@/app/pages/DashboardPage";
import { SettingsPage } from "@/app/pages/SettingsPage";
import { SecurityToolboxPage } from "@/app/pages/SecurityToolboxPage";
import { NetworkPage } from "@/app/pages/NetworkPage";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import { ComingSoonPage } from "@/app/pages/ComingSoonPage";
import { ROUTES } from "@/app/routes";

/**
 * React Router configuration for CyberDesk.
 *
 * - All pages render inside AppLayout (sidebar + topbar + content)
 * - Dashboard and Settings are available now
 * - Placeholder tools (Network, DNS, SSL, etc.) show ComingSoonPage
 * - Unknown routes show NotFoundPage (404)
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.dashboard} replace />,
      },
      {
        path: ROUTES.dashboard,
        element: <DashboardPage />,
      },
      {
        path: ROUTES.settings,
        element: <SettingsPage />,
      },
      {
        path: ROUTES.security,
        element: <SecurityToolboxPage />,
      },
      {
        path: ROUTES.network,
        element: <NetworkPage />,
      },
      // Placeholder tools (Coming Soon)
      {
        path: ROUTES.dns,
        element: <ComingSoonPage />,
      },
      {
        path: ROUTES.ssl,
        element: <ComingSoonPage />,
      },
      {
        path: ROUTES.hashing,
        element: <ComingSoonPage />,
      },
      {
        path: ROUTES.password,
        element: <ComingSoonPage />,
      },
      {
        path: ROUTES.system,
        element: <ComingSoonPage />,
      },
      {
        path: ROUTES.reports,
        element: <ComingSoonPage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
