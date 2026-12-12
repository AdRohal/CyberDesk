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
import { GlassTooltip, GlassTooltipTrigger, GlassTooltipContent, GlassBadge } from "@/shared/components/ui";
import { useAppStore } from "@/stores/appStore";
import { useSystemInfo } from "@/shared/hooks/useSystemInfo";
import { Activity, AlertCircle, CheckCircle2 } from "@/shared/icons";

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

  const statusColor = isHealthy ? "text-green-500" : isWarning ? "text-amber-500" : "text-red-500";

  const statusText = isHealthy
    ? "Backend Ready"
    : isWarning
      ? "Backend Loading"
      : "Backend Disconnected";

  const shortText = isHealthy ? "Backend ready" : isWarning ? "Starting" : "Backend offline";

  const StatusIcon = isHealthy ? CheckCircle2 : isWarning ? Activity : AlertCircle;

  return (
    <GlassTooltip>
      <GlassTooltipTrigger asChild>
        <div
          className="flex h-9 cursor-help items-center gap-2 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05]"
          role="status"
          aria-label={statusText}
        >
          <span className={`h-2 w-2 rounded-full ${isHealthy ? "bg-green-500" : isWarning ? "bg-amber-500" : "bg-red-500"}`} />
          <span className="max-md:hidden">{shortText}</span>
        </div>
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
