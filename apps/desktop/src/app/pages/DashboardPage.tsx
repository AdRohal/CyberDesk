import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  GlassHeader,
  Button,
  LoadingCard,
  Progress,
} from "@/shared/components/ui";
import {
  staggerContainer,
  staggerItem,
  slideUp,
} from "@/shared/lib/animations";
import {
  ArrowRight,
  Code,
  Zap,
  Shield,
  BarChart3,
  Layers,
  Workflow,
  Rocket,
  Network,
  Settings,
  Cpu,
  HardDrive,
  Clock,
  Monitor,
} from "@/shared/icons";
import { useNavigate } from "react-router-dom";
import { useSystemInfo } from "@/shared/hooks/useSystemInfo";
import { formatBytes, formatDuration } from "@/shared/lib/format";
import { getPlatformName, getArchDescription } from "@/shared/lib/platform";

/**
 * Premium CyberDesk Dashboard.
 *
 * A comprehensive landing page showcasing the design system,
 * available tools, and coming soon modules. Displays real system information
 * fetched from the Rust backend via Tauri.
 *
 * Features:
 * - Live system information (OS, arch, memory, uptime)
 * - Premium glass-morphism header
 * - Quick stats with progress indicators
 * - Available tools showcase
 * - Design language showcase
 * - Getting started checklist
 */

export function DashboardPage(): React.ReactElement {
  const navigate = useNavigate();
  const { appInfo, loading, error, refresh } = useSystemInfo(5000); // Poll every 5 seconds

  // Compute system stats from appInfo
  const stats = useMemo(() => {
    if (!appInfo) {
      return [];
    }

    return [
      {
        icon: Monitor,
        label: "Operating System",
        value: `${getPlatformName(appInfo.system.platform)}`,
        description: getArchDescription(appInfo.system.arch),
        progress: 100,
      },
      {
        icon: Cpu,
        label: "Processor",
        value: `${appInfo.system.cpu_count} Core${appInfo.system.cpu_count !== 1 ? "s" : ""}`,
        description: "Available CPU cores",
        progress: 100,
      },
      {
        icon: HardDrive,
        label: "Memory",
        value: appInfo.system.memory_available
          ? formatBytes(appInfo.system.memory_available)
          : "Unknown",
        description: appInfo.system.memory_total
          ? `free of ${formatBytes(appInfo.system.memory_total)}`
          : "Available",
        progress: appInfo.system.memory_available && appInfo.system.memory_total
          ? Math.round((appInfo.system.memory_available / appInfo.system.memory_total) * 100)
          : 0,
      },
    ];
  }, [appInfo]);

  const tools = [
    { id: "security", name: "Security Toolbox", description: "Password generator, hashes, file integrity, entropy", icon: Shield },
    { id: "network", name: "Network Analysis", description: "Connection overview, latency, port check, adapters", icon: Network },
    { id: "dns", name: "DNS Tools", description: "Record lookup and resolver comparison", icon: Workflow },
    { id: "ssl", name: "SSL/TLS Inspector", description: "Certificate details, expiry and trust problems", icon: Shield },
    { id: "task-manager", name: "Task Manager", description: "Running programs grouped by app, with services under Windows", icon: Layers },
    { id: "system", name: "System", description: "Hardware facts and a connection health check", icon: Layers },
    { id: "reports", name: "Reports", description: "Collect results and export them as Markdown or JSON", icon: BarChart3 },
  ];

  const gettingStarted = [
    {
      step: 1,
      title: "Explore the Sidebar",
      description: "Navigate through available tools using the left navigation",
    },
    {
      step: 2,
      title: "Customize Settings",
      description: "Choose your accent color and theme in Settings",
    },
    {
      step: 3,
      title: "Use Keyboard Shortcuts",
      description: "Press Ctrl+K to open the command palette",
    },
    {
      step: 4,
      title: "Try the Search",
      description: "Use Cmd+K to quickly find any tool",
    },
    {
      step: 5,
      title: "Export Your Findings",
      description: "Add results to a report and export them from Reports",
    },
  ];

  return (
    <motion.div
      className="space-y-8 pb-12"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      {/* Premium Header */}
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Welcome to CyberDesk"
          subtitle="A modern, stateless cybersecurity toolkit. Pick a tool to start; nothing is stored or sent anywhere."
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="glass" onClick={() => navigate("/guide")}>
                Read the guide
              </Button>
            </div>
          }
        />
      </motion.div>

      {/* Quick Stats Grid */}
      <motion.section variants={staggerItem} className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold">System Information</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Live metrics from your desktop environment
          </p>
        </div>
        {loading && !appInfo ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <motion.div key={i} variants={staggerItem}>
                <LoadingCard message="Fetching system info..." />
              </motion.div>
            ))}
          </div>
        ) : error || !appInfo ? (
          <motion.div variants={staggerItem} className="rounded-lg border border-red-500/50 bg-red-500/10 backdrop-blur-md p-6 shadow-sm">
            <p className="text-red-600 font-medium">Failed to load system information</p>
            <p className="text-sm text-red-500/80 mt-1">{error?.message || "Unknown error"}</p>
            <Button variant="ghost" size="sm" onClick={refresh} className="mt-3">
              Retry
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={idx}
                  variants={staggerItem}
                  className="group"
                >
                  <div className="h-full rounded-lg border border-glass-border bg-glass backdrop-blur-md p-6 shadow-glass hover:shadow-glass-lg transition-all duration-normal">
                    <div
                      className="inline-flex p-3 rounded-lg border border-accent/20 bg-accent/10 text-accent mb-4 transition-colors duration-normal group-hover:bg-accent/15"
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      {stat.label}
                    </p>
                    <h3 className="text-lg font-bold mt-2 mb-1">{stat.value}</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      {stat.description}
                    </p>
                    {stat.progress > 0 && (
                      <div className="pt-3 border-t border-glass-border">
                        <Progress value={stat.progress} />
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* Runtime Information */}
      {appInfo && (
        <motion.section variants={staggerItem} className="space-y-3">
          <div>
            <h2 className="text-xl font-semibold">Runtime Information</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Application and framework details
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                icon: Zap,
                label: "Tauri Framework",
                value: appInfo.runtime.tauri_version,
                description: "Desktop framework version",
              },
              {
                icon: Code,
                label: "Runtime Environment",
                value: appInfo.runtime.backend_ready ? "Ready" : "Loading",
                description: appInfo.runtime.backend_ready ? "All systems operational" : "Initializing...",
              },
              {
                icon: Clock,
                label: "Session Duration",
                value: formatDuration(appInfo.runtime.uptime_ms),
                description: "Time since app start",
              },
              {
                icon: Shield,
                label: "Backend Status",
                value: appInfo.status.connected ? "Connected" : "Disconnected",
                description: appInfo.status.environment.charAt(0).toUpperCase() + appInfo.status.environment.slice(1),
              },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={idx}
                  variants={staggerItem}
                  className="group"
                >
                  <div className="h-full rounded-lg border border-glass-border bg-glass/50 backdrop-blur-md p-5 shadow-sm hover:shadow-glass transition-all duration-normal">
                    <div
                      className="inline-flex p-2 rounded-lg border border-accent/20 bg-accent/10 text-accent mb-3 transition-colors duration-normal group-hover:bg-accent/15"
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      {stat.label}
                    </p>
                    <h3 className="text-base font-bold mt-1">{stat.value}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {stat.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Available Tools */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Tools</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Everything runs locally on this computer
            </p>
          </div>
          {appInfo && (
            <Button
              variant="glass"
              size="sm"
              onClick={refresh}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh Data"}
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <motion.div key={tool.id} variants={staggerItem}>
                <button
                  onClick={() => navigate(`/${tool.id}`)}
                  className="w-full text-left group h-full rounded-lg border border-glass-border bg-glass backdrop-blur-md p-6 shadow-glass hover:shadow-glass-lg hover:border-accent/50 transition-all duration-normal"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="inline-flex p-3 rounded-lg border border-accent/20 bg-accent/10 text-accent transition-colors duration-normal group-hover:bg-accent/15"
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold group-hover:text-accent transition-colors duration-normal">
                    {tool.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2">
                    {tool.description}
                  </p>
                  <div className="flex items-center gap-2 mt-4 text-accent opacity-0 group-hover:opacity-100 transition-all duration-normal">
                    <span className="text-sm font-medium">Open</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Getting Started */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Getting Started</h2>
          <p className="text-sm text-muted-foreground mt-1">
            5 easy steps to get up and running
          </p>
        </div>
        <div className="space-y-3">
          {gettingStarted.map((item, idx) => (
            <motion.div
              key={idx}
              variants={slideUp}
              className="flex gap-4 rounded-lg border border-glass-border bg-glass/50 backdrop-blur-md p-4 shadow-sm"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent font-semibold text-sm">
                {item.step}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold">{item.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Footer CTA */}
      <motion.section
        variants={staggerItem}
        className="rounded-lg border border-glass-border bg-glass backdrop-blur-md p-8 shadow-glass text-center"
      >
        <Rocket className="w-10 h-10 mx-auto mb-4 text-accent" />
        <h2 className="text-2xl font-bold mb-2">Ready to explore?</h2>
        <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
          Navigate through the sidebar to access available tools, or customize
          your experience in Settings.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button
            variant="default"
            onClick={() => navigate("/settings")}
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            Customize Settings
          </Button>
          <Button
            variant="glass"
            onClick={() => navigate("/network")}
            className="gap-2"
          >
            <Network className="w-4 h-4" />
            Open Network Analysis
          </Button>
        </div>
      </motion.section>
    </motion.div>
  );
}
