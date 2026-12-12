import React from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { Sidebar } from "@/app/layout/SidebarExpanded";
import { TopBar } from "@/app/layout/TopBar";
import { ToastProvider, ToastViewport, TooltipProvider } from "@/shared/components/ui";
import { CommandPalette } from "@/app/layout/CommandPalette";
import { ToastContainer } from "@/app/layout/ToastContainer";
import { fadeIn } from "@/shared/lib/animations";

/**
 * Root application layout.
 *
 * Composes:
 * - Modern expanded sidebar with full navigation
 * - Top bar with current page, search palette, status, theme, settings
 * - Main content area with page transitions
 * - Global toast notifications
 */
export function AppLayout(): React.ReactElement {
  return (
    <TooltipProvider>
      <ToastProvider swipeDirection="right">
        <div className="flex h-screen w-screen overflow-hidden bg-background">
          <Sidebar />

          <div className="flex flex-1 flex-col min-w-0">
            <TopBar />

            <main className="relative flex-1 overflow-hidden">
              <motion.div
                className="relative h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
                initial="hidden"
                animate="visible"
                variants={fadeIn}
              >
                <div className="mx-auto w-full max-w-6xl">
                  <Outlet />
                </div>
              </motion.div>
            </main>
          </div>
        </div>

        <CommandPalette />
        <ToastContainer />
        <ToastViewport />
      </ToastProvider>
    </TooltipProvider>
  );
}
