import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/app/layout/AppLayout";
import { DashboardPage } from "@/app/pages/DashboardPage";
import { SettingsPage } from "@/app/pages/SettingsPage";
import { SecurityToolboxPage } from "@/app/pages/SecurityToolboxPage";
import { NetworkPage } from "@/app/pages/NetworkPage";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import { DnsPage } from "@/app/pages/DnsPage";
import { SslPage } from "@/app/pages/SslPage";
import { SystemPage } from "@/app/pages/SystemPage";
import { ReportsPage } from "@/app/pages/ReportsPage";
import { GuidePage } from "@/app/pages/GuidePage";
import { TaskManagerPage } from "@/app/pages/TaskManagerPage";
import { ROUTES } from "@/app/routes";

/**
 * React Router configuration for CyberDesk.
 *
 * - All pages render inside AppLayout (sidebar + topbar + content)
 * - Dashboard and Settings are available now
 * - Network, DNS, SSL/TLS, System and Reports are full tools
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
      {
        path: ROUTES.dns,
        element: <DnsPage />,
      },
      {
        path: ROUTES.ssl,
        element: <SslPage />,
      },
      {
        path: ROUTES.system,
        element: <SystemPage />,
      },
      {
        path: ROUTES.reports,
        element: <ReportsPage />,
      },
      {
        path: ROUTES.tasks,
        element: <TaskManagerPage />,
      },
      {
        path: ROUTES.guide,
        element: <GuidePage />,
      },
      // Old bookmarks and shortcuts for tools that now live in the Security Toolbox
      {
        path: ROUTES.hashing,
        element: <Navigate to={ROUTES.security} replace />,
      },
      {
        path: ROUTES.password,
        element: <Navigate to={ROUTES.security} replace />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
