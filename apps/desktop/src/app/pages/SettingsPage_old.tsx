import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { GlassSection } from "@/shared/components/ui/glass-section";
import { GlassTabs, GlassTabsContent, GlassTabsList, GlassTabsTrigger } from "@/shared/components/ui/glass-tabs";
import { Button } from "@/shared/components/ui/button";
import { useTheme } from "@/shared/hooks/useTheme";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import {
  Palette,
  Moon,
  Sun,
  Monitor,
  Zap,
  Code,
  Info,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import type { Theme, AccentColor } from "@cyberdesk/types";

/**
 * Premium Settings Page
 * 
 * Features:
 * - Theme selection (Light, Dark, System)
 * - Accent color picker (6 colors)
 * - Animation preferences
 * - Developer mode toggle
 * - Application information
 * 
 * Note: All settings are ephemeral - lost on app restart
 */
export function SettingsPage(): React.ReactElement {
  const { theme, setTheme, accentColor, setAccentColor } = useTheme();
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [developerMode, setDeveloperMode] = useState(false);

  const themes: { value: Theme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  const colors: { name: AccentColor; label: string; gradient: string }[] = [
    { name: "blue", label: "Blue", gradient: "from-blue-500 to-blue-600" },
    { name: "purple", label: "Purple", gradient: "from-purple-500 to-purple-600" },
    { name: "emerald", label: "Emerald", gradient: "from-emerald-500 to-emerald-600" },
    { name: "amber", label: "Amber", gradient: "from-amber-500 to-amber-600" },
    { name: "rose", label: "Rose", gradient: "from-rose-500 to-rose-600" },
    { name: "cyan", label: "Cyan", gradient: "from-cyan-500 to-cyan-600" },
  ];

  return (
    <motion.div
      className="mx-auto max-w-3xl space-y-8"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      {/* Header */}
      <motion.section variants={staggerItem} className="space-y-2">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Customize your CyberDesk experience. All settings are ephemeral and will reset on app restart.
        </p>
      </motion.section>

      {/* Settings Tabs */}
      <motion.div variants={staggerItem}>
        <GlassTabs defaultValue="appearance" className="w-full">
          <GlassTabsList className="grid w-full grid-cols-4">
            <GlassTabsTrigger value="appearance">
              <Palette className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Appearance</span>
            </GlassTabsTrigger>
            <GlassTabsTrigger value="theme">
              <Moon className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Theme</span>
            </GlassTabsTrigger>
            <GlassTabsTrigger value="behavior">
              <Zap className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Behavior</span>
            </GlassTabsTrigger>
            <GlassTabsTrigger value="about">
              <Info className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">About</span>
            </GlassTabsTrigger>
          </GlassTabsList>

          {/* Appearance Tab */}
          <GlassTabsContent value="appearance" className="space-y-4 mt-4">
            <GlassSection
              title="Accent Color"
              description="Choose your preferred accent color throughout the application"
            >
              <div className="grid grid-cols-3 gap-3">
                {colors.map((color) => (
                  <motion.button
                    key={color.name}
                    onClick={() => setAccentColor(color.name)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-4 rounded-lg transition-all border-2 ${
                      accentColor === color.name
                        ? "border-white/50 shadow-lg"
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className={`h-8 rounded-md bg-gradient-to-br ${color.gradient}`} />
                    <p className="text-xs mt-2 font-medium">{color.label}</p>
                  </motion.button>
                ))}
              </div>
            </GlassSection>

            <GlassSection
              title="Color Scheme Preview"
              description="How your selected color appears in the UI"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass border-white/10">
                  <CardHeader>
                    <CardTitle className="text-sm">Primary Button</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button>Click me</Button>
                  </CardContent>
                </Card>
                <Card className="glass border-white/10">
                  <CardHeader>
                    <CardTitle className="text-sm">Secondary Button</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button variant="secondary">Click me</Button>
                  </CardContent>
                </Card>
              </div>
            </GlassSection>
          </GlassTabsContent>

          {/* Theme Tab */}
          <GlassTabsContent value="theme" className="space-y-4 mt-4">
            <GlassSection
              title="Color Theme"
              description="Choose how CyberDesk should look"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {themes.map((t) => {
                  const Icon = t.icon;
                  return (
                    <motion.button
                      key={t.value}
                      onClick={() => setTheme(t.value)}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 rounded-lg border-2 transition-all text-center ${
                        theme === t.value
                          ? "border-white/50 bg-white/10"
                          : "border-white/10 hover:border-white/20"
                      }`}
                    >
                      <Icon className="w-6 h-6 mx-auto mb-2" />
                      <p className="font-medium text-sm">{t.label}</p>
                      {theme === t.value && (
                        <CheckCircle2 className="w-4 h-4 mx-auto mt-2 text-green-500" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </GlassSection>
          </GlassTabsContent>

          {/* Behavior Tab */}
          <GlassTabsContent value="behavior" className="space-y-4 mt-4">
            <GlassSection
              title="Animations"
              description="Control animation playback"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">Enable Animations</p>
                      <p className="text-xs text-muted-foreground">
                        Smooth transitions and motion effects
                      </p>
                    </div>
                  </div>
                  <motion.button
                    onClick={() => setAnimationsEnabled(!animationsEnabled)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      animationsEnabled ? "bg-blue-500" : "bg-muted-foreground/30"
                    }`}
                  >
                    <motion.div
                      className="absolute w-5 h-5 rounded-full bg-white"
                      initial={false}
                      animate={{ x: animationsEnabled ? 20 : 2 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  </motion.button>
                </div>
              </div>
            </GlassSection>

            <GlassSection
              title="Developer Options"
              description="Advanced features for developers"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <Code className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">Developer Mode</p>
                      <p className="text-xs text-muted-foreground">
                        Enable debugging tools and verbose logging
                      </p>
                    </div>
                  </div>
                  <motion.button
                    onClick={() => setDeveloperMode(!developerMode)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      developerMode ? "bg-blue-500" : "bg-muted-foreground/30"
                    }`}
                  >
                    <motion.div
                      className="absolute w-5 h-5 rounded-full bg-white"
                      initial={false}
                      animate={{ x: developerMode ? 20 : 2 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  </motion.button>
                </div>
              </div>
            </GlassSection>
          </GlassTabsContent>

          {/* About Tab */}
          <GlassTabsContent value="about" className="space-y-4 mt-4">
            <GlassSection
              title="About CyberDesk"
              description="Application information and credits"
            >
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Version", value: "0.1.0" },
                    { label: "Phase", value: "1 - Application Shell" },
                    { label: "Platform", value: "Cross-platform" },
                    { label: "License", value: "MIT" },
                  ].map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-white/10">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="font-medium text-sm mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </GlassSection>

            <GlassSection
              title="Technology Stack"
              description="Built with modern open-source technologies"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: "React", version: "19", icon: "⚛️" },
                  { name: "Tauri", version: "v2", icon: "🦀" },
                  { name: "TypeScript", version: "5", icon: "📘" },
                  { name: "Tailwind CSS", version: "3", icon: "🎨" },
                  { name: "Framer Motion", version: "Latest", icon: "✨" },
                  { name: "Zustand", version: "Latest", icon: "📦" },
                ].map((tech, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-white/10 flex items-center gap-3">
                    <span className="text-xl">{tech.icon}</span>
                    <div>
                      <p className="font-medium text-sm">{tech.name}</p>
                      <p className="text-xs text-muted-foreground">{tech.version}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassSection>

            <GlassSection
              title="System Information"
              description="Diagnostic information"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg border border-white/10">
                  <Cpu className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Status</p>
                    <p className="text-xs text-muted-foreground">All systems nominal</p>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                </div>
              </div>
            </GlassSection>
          </GlassTabsContent>
        </GlassTabs>
      </motion.div>

      {/* Footer Note */}
      <motion.div
        variants={staggerItem}
        className="p-4 rounded-lg border border-amber-500/20 bg-amber-500/5 text-sm text-amber-600"
      >
        <p className="font-medium mb-1">Ephemeral Settings</p>
        <p className="text-xs opacity-80">
          All settings in this application are temporary and will be reset when you restart CyberDesk. This is by design in Phase 1 as we focus on UI/UX before implementing persistence.
        </p>
      </motion.div>
    </motion.div>
  );
}
