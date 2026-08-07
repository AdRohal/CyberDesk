import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  GlassSection,
  GlassBadge,
  GlassHeader,
  Button,
  Progress,
  LoadingCard,
} from "@/shared/components/ui";
import {
  staggerContainer,
  staggerItem,
  slideUp,
  popIn,
  hoverLift,
} from "@/shared/lib/animations";
import { spacing, component, borderRadius } from "@/shared/lib/design-tokens";
import {
  ArrowRight,
  Zap,
  Shield,
  Gauge,
  Code,
  Sparkles,
  CheckCircle2,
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
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSystemInfo } from "@/shared/hooks/useSystemInfo";
import { formatBytes, formatDuration, formatDate, formatTime } from "@/shared/lib/format";
import { getPlatformEmoji, getPlatformName, getArchDescription } from "@/shared/lib/platform";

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
 * - Coming soon modules grid
 * - Design language showcase
 * - Getting started checklist
 * - Development roadmap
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
        value: `${getPlatformEmoji(appInfo.system.platform)} ${getPlatformName(appInfo.system.platform)}`,
        description: getArchDescription(appInfo.system.arch),
        color: "from-blue-500 to-cyan-500",
        progress: 100,
      },
      {
        icon: Cpu,
        label: "Processor",
        value: `${appInfo.system.cpu_count} Core${appInfo.system.cpu_count !== 1 ? "s" : ""}`,
        description: "Available CPU cores",
        color: "from-purple-500 to-pink-500",
        progress: 100,
      },
      {
        icon: HardDrive,
        label: "Memory",
        value: appInfo.system.memory_available
          ? formatBytes(appInfo.system.memory_available)
          : "Unknown",
        description: appInfo.system.memory_total
          ? `of ${formatBytes(appInfo.system.memory_total)}`
          : "Available",
        color: "from-green-500 to-emerald-500",
        progress: appInfo.system.memory_available && appInfo.system.memory_total
          ? Math.round((appInfo.system.memory_available / appInfo.system.memory_total) * 100)
          : 0,
      },
    ];
  }, [appInfo]);

  const tools = [
    {
      id: "dashboard",
      name: "Dashboard",
      description: "Overview and quick access",
      icon: BarChart3,
      available: true,
      color: "from-blue-500 to-cyan-500",
    },
    {
      id: "settings",
      name: "Settings",
      description: "Appearance and preferences",
      icon: Settings,
      available: true,
      color: "from-purple-500 to-pink-500",
    },
  ];

  const comingSoon = [
    {
      id: "network",
      name: "Network Analysis",
      description: "Advanced network diagnostics",
      icon: Network,
    },
    {
      id: "dns",
      name: "DNS Tools",
      description: "DNS lookup and resolution",
      icon: Workflow,
    },
    {
      id: "ssl",
      name: "SSL Certificate",
      description: "Certificate analysis & validation",
      icon: Shield,
    },
    {
      id: "hash",
      name: "Hash Generator",
      description: "Cryptographic hashing",
      icon: Code,
    },
    {
      id: "password",
      name: "Password Tools",
      description: "Strength testing & generation",
      icon: Sparkles,
    },
    {
      id: "system",
      name: "System Inspector",
      description: "Hardware & environment info",
      icon: Layers,
    },
  ];

  const designFeatures = [
    {
      emoji: "✨",
      name: "Glass-morphism",
      description: "Frosted glass UI with backdrop blur",
    },
    {
      emoji: "🎨",
      name: "Accent Colors",
      description: "6 customizable color themes",
    },
    {
      emoji: "⚡",
      name: "Smooth Animations",
      description: "Framer Motion with spring physics",
    },
    {
      emoji: "🎯",
      name: "Premium Spacing",
      description: "4px grid-based layout system",
    },
    {
      emoji: "🔤",
      name: "Typography",
      description: "Semantic font scales",
    },
    {
      emoji: "♿",
      name: "Accessibility",
      description: "WCAG compliant interactions",
    },
    {
      emoji: "📱",
      name: "Responsive",
      description: "Mobile to desktop optimized",
    },
    {
      emoji: "🌓",
      name: "Dark & Light",
      description: "System preference detection",
    },
  ];

  const roadmap = [
    { phase: 1, name: "Application Shell", status: "complete" },
    { phase: 2, name: "Design System & Polish", status: "in-progress" },
    { phase: 3, name: "Security Tools", status: "coming" },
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
      title: "Watch for Updates",
      description: "New security tools coming in Phase 3",
    },
  ];

  return (
    <motion.div
      className="mx-auto max-w-7xl space-y-8 pb-12"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      {/* Premium Header */}
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Welcome to CyberDesk"
          subtitle="A modern, stateless cybersecurity toolkit. Choose a tool from the sidebar or explore what's coming next."
          action={
            <div className="flex gap-2">
              <GlassBadge variant="primary">Phase 1</GlassBadge>
              <GlassBadge variant="success">Live</GlassBadge>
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
                  whileHover="hover"
                  initial="rest"
                  animate="rest"
                >
                  <div className="h-full rounded-lg border border-glass-border bg-glass backdrop-blur-md p-6 shadow-glass hover:shadow-glass-lg transition-all duration-normal">
                    <div
                      className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${stat.color} mb-4 opacity-20 group-hover:opacity-30 transition-all duration-normal`}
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
                color: "from-amber-500 to-orange-500",
              },
              {
                icon: Code,
                label: "Runtime Environment",
                value: appInfo.runtime.backend_ready ? "Ready" : "Loading",
                description: appInfo.runtime.backend_ready ? "All systems operational" : "Initializing...",
                color: "from-green-500 to-emerald-500",
              },
              {
                icon: Clock,
                label: "Session Duration",
                value: formatDuration(appInfo.runtime.uptime_ms),
                description: "Time since app start",
                color: "from-cyan-500 to-blue-500",
              },
              {
                icon: Shield,
                label: "Backend Status",
                value: appInfo.status.connected ? "Connected" : "Disconnected",
                description: appInfo.status.environment.charAt(0).toUpperCase() + appInfo.status.environment.slice(1),
                color: appInfo.status.connected ? "from-green-500 to-emerald-500" : "from-red-500 to-pink-500",
              },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={idx}
                  variants={staggerItem}
                  className="group"
                  whileHover="hover"
                  initial="rest"
                  animate="rest"
                >
                  <div className="h-full rounded-lg border border-glass-border bg-glass/50 backdrop-blur-md p-5 shadow-sm hover:shadow-glass transition-all duration-normal">
                    <div
                      className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${stat.color} mb-3 opacity-20 group-hover:opacity-30 transition-all duration-normal`}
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
            <h2 className="text-xl font-semibold">Available Now</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Core features ready for use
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <motion.div key={tool.id} variants={staggerItem}>
                <button
                  onClick={() => navigate(tool.id === "dashboard" ? "/" : `/${tool.id}`)}
                  className="w-full text-left group h-full rounded-lg border border-glass-border bg-glass backdrop-blur-md p-6 shadow-glass hover:shadow-glass-lg hover:border-accent/50 transition-all duration-normal"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${tool.color} opacity-20 group-hover:opacity-30 transition-all duration-normal`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {tool.available && (
                      <GlassBadge variant="success" className="text-xs">
                        Available
                      </GlassBadge>
                    )}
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

      {/* Coming Soon Modules */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Coming Soon</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Advanced security tools launching in Phase 3
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comingSoon.map((tool) => {
            const Icon = tool.icon;
            return (
              <motion.div key={tool.id} variants={staggerItem}>
                <div className="h-full rounded-lg border border-glass-border/50 bg-glass/50 backdrop-blur-md p-6 shadow-sm opacity-75">
                  <div className="flex items-start justify-between mb-4">
                    <div className="inline-flex p-2 rounded-lg bg-muted">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <GlassBadge variant="outline" className="text-xs">
                      Coming
                    </GlassBadge>
                  </div>
                  <h3 className="font-semibold text-muted-foreground">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2">
                    {tool.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Design Language Showcase */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Design Language</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Premium, consistent, and accessible
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {designFeatures.map((feature, idx) => (
            <motion.div
              key={idx}
              variants={popIn}
              className="rounded-lg border border-glass-border bg-glass backdrop-blur-md p-4 shadow-sm text-center hover:shadow-glass transition-all duration-normal"
            >
              <div className="text-3xl mb-2">{feature.emoji}</div>
              <h4 className="font-semibold text-sm">{feature.name}</h4>
              <p className="text-xs text-muted-foreground mt-1">
                {feature.description}
              </p>
            </motion.div>
          ))}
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
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-1" />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Development Roadmap */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Development Roadmap</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Phase-based development approach
          </p>
        </div>
        <div className="space-y-3">
          {roadmap.map((item, idx) => (
            <motion.div
              key={idx}
              variants={slideUp}
              className="rounded-lg border border-glass-border bg-glass backdrop-blur-md p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent font-bold">
                    {item.phase}
                  </div>
                  <div>
                    <h4 className="font-semibold">{item.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Phase {item.phase}
                    </p>
                  </div>
                </div>
                <GlassBadge
                  variant={
                    item.status === "complete"
                      ? "success"
                      : item.status === "in-progress"
                        ? "primary"
                        : "outline"
                  }
                >
                  {item.status === "complete"
                    ? "Complete"
                    : item.status === "in-progress"
                      ? "In Progress"
                      : "Coming"}
                </GlassBadge>
              </div>
              {item.status === "in-progress" && (
                <div className="mt-3">
                  <Progress value={60} />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Footer CTA */}
      <motion.section
        variants={staggerItem}
        className="rounded-lg border border-glass-border bg-gradient-to-br from-accent/10 to-accent/5 backdrop-blur-md p-8 shadow-glass text-center"
      >
        <Rocket className="w-12 h-12 mx-auto mb-4 text-accent opacity-20" />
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
            onClick={() => navigate("/")}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Explore Dashboard
          </Button>
        </div>
      </motion.section>
    </motion.div>
  );
}
