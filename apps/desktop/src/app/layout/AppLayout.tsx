import React from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { Sidebar } from "@/app/layout/SidebarExpanded";
import { TopBar } from "@/app/layout/TopBar";
import { ToastProvider, ToastViewport, TooltipProvider } from "@/shared/components/ui";
import { ToastContainer } from "@/app/layout/ToastContainer";
import { fadeIn } from "@/shared/lib/animations";

/**
 * Root application layout.
 *
 * Composes:
 * - Modern expanded sidebar with full navigation
 * - Premium top bar with logo, search, theme toggle, settings
 * - Main content area with page transitions
 * - Global toast notifications
 * - Background gradient mesh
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
              <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
                backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)',
              }} />

              <motion.div
                className="relative h-full overflow-y-auto p-6"
                initial="hidden"
                animate="visible"
                variants={fadeIn}
              >
                <Outlet />
              </motion.div>
            </main>
          </div>
        </div>

        <ToastContainer />
        <ToastViewport />
      </ToastProvider>
    </TooltipProvider>
  );
}
