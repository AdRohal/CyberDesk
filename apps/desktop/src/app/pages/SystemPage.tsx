import React from "react";
import { motion } from "framer-motion";
import { GlassHeader, GlassSection, Button } from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { Cpu, Desktop, Memory, Timer, RotateCw } from "@/shared/icons";
import { useSystemInfo } from "@/shared/hooks/useSystemInfo";
import { getArchDescription, getPlatformName } from "@/shared/lib/platform";
import { formatBytes } from "@/shared/lib/report";
import { HealthCheckTool } from "@/features/diagnostics/components";
import { ErrorNote, Stat } from "@/features/diagnostics/components/parts";

function formatUptime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} s`;
}

export function SystemPage(): React.ReactElement {
  const { appInfo, loading, error, refresh } = useSystemInfo();
  const sys = appInfo?.system;
  const used = sys?.memory_total && sys.memory_available !== null ? sys.memory_total - sys.memory_available : null;
  const usedPercent = used !== null && sys?.memory_total ? Math.round((used / sys.memory_total) * 100) : null;

  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="System"
          subtitle="What CyberDesk can see about this computer, and a one-click check of your connection."
          action={
            <Button size="sm" variant="glass" onClick={() => void refresh()} disabled={loading}>
              <RotateCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
              Refresh
            </Button>
          }
        />
      </motion.div>

      <motion.div variants={staggerItem}>
        <GlassSection>
          <h2 className="text-lg font-semibold">This computer</h2>
          {error && <ErrorNote message={error.message} />}
          {sys && appInfo && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label="System" value={getPlatformName(sys.platform)} />
                <Stat label="Architecture" value={getArchDescription(sys.arch)} />
                <Stat label="Processor cores" value={sys.cpu_count} />
                <Stat label="Memory" value={sys.memory_total ? formatBytes(sys.memory_total) : "Unknown"} />
              </div>

              {usedPercent !== null && used !== null && (
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Memory className="h-3.5 w-3.5" /> Memory in use
                    </span>
                    <span>
                      {formatBytes(used)} of {formatBytes(sys.memory_total)} ({usedPercent}%)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={usedPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Memory in use"
                    className="h-2 overflow-hidden rounded-full bg-glass-subtle"
                  >
                    <div
                      className={usedPercent > 90 ? "h-full bg-red-500" : usedPercent > 75 ? "h-full bg-amber-500" : "h-full bg-accent"}
                      style={{ width: `${usedPercent}%` }}
                    />
                  </div>
                </div>
              )}

              <dl className="grid grid-cols-[150px_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Desktop className="h-4 w-4" /> CyberDesk
                </dt>
                <dd>
                  {appInfo.metadata.name} {appInfo.metadata.version} ({appInfo.status.environment})
                </dd>
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Cpu className="h-4 w-4" /> Runtime
                </dt>
                <dd>
                  Tauri {appInfo.runtime.tauri_version}, Rust {appInfo.runtime.rust_version}
                </dd>
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Timer className="h-4 w-4" /> Running for
                </dt>
                <dd>{formatUptime(appInfo.runtime.uptime_ms)}</dd>
              </dl>
            </>
          )}
        </GlassSection>
      </motion.div>

      <motion.div variants={staggerItem}>
        <HealthCheckTool />
      </motion.div>
    </motion.div>
  );
}
