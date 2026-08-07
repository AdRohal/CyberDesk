/**
 * Backend Status Indicator Component
 *
 * Displays the status of the Tauri backend connection and readiness.
 * Shows connection, readiness, and environment information.
 *
 * Features:
 * - Live connection status (dot indicator)
 * - Tooltip with detailed status information
 * - Environment badge (development/production)
 * - Automatic updates via Zustand store polling
 */

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { GlassTooltip, GlassTooltipTrigger, GlassTooltipContent, GlassBadge } from "@/shared/components/ui";
import { useAppStore } from "@/stores/appStore";
import { useSystemInfo } from "@/shared/hooks/useSystemInfo";
import { Activity, AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * Backend Status Indicator
 *
 * Shows a visual indicator of backend connection and readiness status.
 */
export const BackendStatusIndicator: React.FC = () => {
  const { backendConnected, backendReady, setBackendConnected, setBackendReady } = useAppStore();
  const { appInfo } = useSystemInfo();

  // Update global store when appInfo changes
  useEffect(() => {
    if (appInfo) {
      setBackendConnected(appInfo.status.connected);
      setBackendReady(appInfo.status.ready);
    }
  }, [appInfo, setBackendConnected, setBackendReady]);

  // Determine status color and icon
  const isHealthy = backendConnected && backendReady;
  const isWarning = backendConnected && !backendReady;
  const isError = !backendConnected;

  const statusColor = isHealthy ? "text-green-500" : isWarning ? "text-amber-500" : "text-red-500";
  const bgColor = isHealthy ? "bg-green-500/20" : isWarning ? "bg-amber-500/20" : "bg-red-500/20";
  const borderColor = isHealthy ? "border-green-500/30" : isWarning ? "border-amber-500/30" : "border-red-500/30";

  const statusText = isHealthy
    ? "Backend Ready"
    : isWarning
      ? "Backend Loading"
      : "Backend Disconnected";

  const StatusIcon = isHealthy ? CheckCircle2 : isWarning ? Activity : AlertCircle;

  return (
    <GlassTooltip>
      <GlassTooltipTrigger asChild>
        <motion.div
          className={`flex items-center gap-2 rounded-lg border ${borderColor} ${bgColor} px-3 py-1.5 cursor-help transition-all duration-normal hover:shadow-glass`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Pulsing connection dot */}
          <motion.div
            className={`h-2 w-2 rounded-full ${statusColor} ${isError ? "opacity-50" : ""}`}
            animate={
              isHealthy
                ? { opacity: [1, 0.5, 1] }
                : isWarning
                  ? { opacity: [1, 0.6, 1] }
                  : { opacity: [1, 0.3, 1] }
            }
            transition={{
              duration: isHealthy ? 2 : isWarning ? 1.5 : 1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Status text */}
          <span className={`text-xs font-medium ${statusColor}`}>
            {statusText}
          </span>
        </motion.div>
      </GlassTooltipTrigger>

      {/* Tooltip content */}
      <GlassTooltipContent side="bottom" className="space-y-2 max-w-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-4 h-4 ${statusColor}`} />
            <span className="font-semibold text-sm">{statusText}</span>
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <div>
              <span className="text-foreground font-medium">Connection:</span>{" "}
              {backendConnected ? "✓ Connected" : "✗ Disconnected"}
            </div>
            <div>
              <span className="text-foreground font-medium">Status:</span>{" "}
              {backendReady ? "✓ Ready" : "○ Initializing"}
            </div>

            {appInfo && (
              <>
                <div>
                  <span className="text-foreground font-medium">Environment:</span>{" "}
                  {appInfo.status.environment === "development" ? "Development" : "Production"}
                </div>
                <div>
                  <span className="text-foreground font-medium">Message:</span> {appInfo.status.message}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Status badges */}
        <div className="flex gap-2 pt-1">
          <GlassBadge variant={backendConnected ? "success" : "outline"} className="text-xs">
            {backendConnected ? "Connected" : "Offline"}
          </GlassBadge>
          <GlassBadge variant={backendReady ? "success" : "outline"} className="text-xs">
            {backendReady ? "Ready" : "Loading"}
          </GlassBadge>
          {appInfo && (
            <GlassBadge variant="outline" className="text-xs">
              {appInfo.status.environment === "development" ? "Dev" : "Prod"}
            </GlassBadge>
          )}
        </div>
      </GlassTooltipContent>
    </GlassTooltip>
  );
};

BackendStatusIndicator.displayName = "BackendStatusIndicator";
