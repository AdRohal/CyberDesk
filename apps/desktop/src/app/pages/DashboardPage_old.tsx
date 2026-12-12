import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { GlassSection } from "@/shared/components/ui/glass-section";
import { GlassBadge } from "@/shared/components/ui/glass-badge";
import { Button } from "@/shared/components/ui/button";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import {
  ArrowRight,
  Zap,
  Shield,
  Gauge,
  Code,
  Sparkles,
  CheckCircle2,
} from "@/shared/icons";
import { useNavigate } from "react-router-dom";

/**
 * Premium CyberDesk Dashboard.
 *
 * Features:
 * - Welcome section with branding
 * - Quick stats and status
 * - Featured tools showcase
 * - Coming soon modules
 * - Getting started guide
 * - Development progress tracker
 */
export function DashboardPage(): React.ReactElement {
  const navigate = useNavigate();

  return (
    <motion.div
      className="mx-auto max-w-7xl space-y-8"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      {/* Header */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <GlassBadge variant="primary">Phase 1</GlassBadge>
            <GlassBadge variant="success">Application Shell</GlassBadge>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Welcome to CyberDesk
          </h1>
          <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
            A modern, stateless cybersecurity toolkit built with Tauri, React, and Rust. Choose a tool from the sidebar or explore our upcoming modules.
          </p>
        </div>
      </motion.section>

      {/* Quick Stats */}
      <motion.section variants={staggerItem} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Shield,
            label: "Security Focus",
            value: "Defensive Analysis",
            color: "from-blue-500 to-cyan-500",
          },
          {
            icon: Zap,
            label: "Performance",
            value: "Instant Results",
            color: "from-purple-500 to-pink-500",
          },
          {
            icon: Gauge,
            label: "Architecture",
            value: "Completely Stateless",
            color: "from-green-500 to-emerald-500",
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div key={idx} variants={staggerItem}>
              <Card className="glass border-white/10 bg-white/5">
                <CardContent className="pt-6">
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${stat.color} bg-opacity-10 mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-lg font-semibold mt-1">{stat.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Featured Tools */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Available Now</h2>
          <p className="text-sm text-muted-foreground mt-1">Core navigation and settings</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: "Dashboard",
              description: "Application overview, stats, and quick access",
              icon: Sparkles,
              path: "/dashboard",
            },
            {
              title: "Settings",
              description: "Appearance, theme, and developer preferences",
              icon: Code,
              path: "/settings",
            },
          ].map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <motion.div key={idx} variants={staggerItem}>
                <Card className="glass border-white/10 bg-white/5 hover:bg-white/10 transition-all cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-lg">{tool.title}</CardTitle>
                        <CardDescription>{tool.description}</CardDescription>
                      </div>
                      <Icon className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(tool.path)}
                      className="gap-2 text-primary hover:text-primary hover:bg-primary/10"
                    >
                      Explore <ArrowRight className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Coming Soon Tools */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Upcoming Modules</h2>
          <p className="text-sm text-muted-foreground mt-1">Security tools launching in Phase 2+</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comingSoonModules.map((module, idx) => (
            <motion.div key={idx} variants={staggerItem}>
              <Card className="glass border-white/10 bg-white/5 opacity-60">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{module.name}</CardTitle>
                    <GlassBadge variant="default" className="text-xs">Coming Soon</GlassBadge>
                  </div>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Design System Showcase */}
      <motion.section variants={staggerItem}>
        <GlassSection title="Design Language" description="Built with modern UI principles">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { label: "Glassmorphism", icon: "🔷" },
              { label: "Smooth Animations", icon: "✨" },
              { label: "Dark & Light", icon: "🌙" },
              { label: "Accessibility", icon: "♿" },
              { label: "Responsive", icon: "📱" },
              { label: "Type-Safe", icon: "🔒" },
              { label: "Performance", icon: "⚡" },
              { label: "Modular", icon: "🧩" },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="p-4 glass rounded-lg border border-white/10"
              >
                <div className="text-3xl mb-2">{feature.icon}</div>
                <div className="text-xs font-medium">{feature.label}</div>
              </motion.div>
            ))}
          </div>
        </GlassSection>
      </motion.section>

      {/* Getting Started */}
      <motion.section variants={staggerItem}>
        <GlassSection title="Getting Started" description="Quick setup guide">
          <ul className="space-y-3">
            {[
              { step: 1, text: "Explore the navigation sidebar to see all available tools" },
              { step: 2, text: "Visit Settings to customize theme, accent color, and preferences" },
              { step: 3, text: "Use Ctrl+K to open the command palette for quick navigation" },
              { step: 4, text: "Try the search in the top bar to filter modules" },
              { step: 5, text: "Check back soon for new security tool releases" },
            ].map((item) => (
              <li key={item.step} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">{item.text}</span>
              </li>
            ))}
          </ul>
        </GlassSection>
      </motion.section>

      {/* Development Progress */}
      <motion.section variants={staggerItem}>
        <GlassSection title="Phase 1 Progress" description="Current development status">
          <div className="space-y-3">
            {[
              { phase: "✓ Application Shell", complete: true },
              { phase: "✓ Premium UI Design", complete: true },
              { phase: "✓ Theme System", complete: true },
              { phase: "✓ Navigation & Routing", complete: true },
              { phase: "→ Cybersecurity Tools", complete: false },
              { phase: "→ Backend Integration", complete: false },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    item.complete
                      ? "bg-green-500"
                      : "bg-muted-foreground/30"
                  }`}
                />
                <span className="text-sm">{item.phase}</span>
              </div>
            ))}
          </div>
        </GlassSection>
      </motion.section>
    </motion.div>
  );
}

const comingSoonModules = [
  {
    name: "Network Tools",
    description: "Ping, traceroute, and network diagnostics",
  },
  {
    name: "DNS Lookup",
    description: "Domain name resolution and analysis",
  },
  {
    name: "SSL/TLS Inspector",
    description: "Certificate validation and analysis",
  },
  {
    name: "Hash Generator",
    description: "MD5, SHA256, and other algorithms",
  },
  {
    name: "Password Tools",
    description: "Strength checker and generator",
  },
  {
    name: "System Inspector",
    description: "Hardware and software information",
  },
];
