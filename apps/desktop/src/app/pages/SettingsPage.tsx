import React from "react";
import { motion } from "framer-motion";
import {
  GlassHeader,
  GlassSection,
  GlassBadge,
  Switch,
  Progress,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui";
import { staggerContainer, staggerItem, slideUp } from "@/shared/lib/animations";
import { spacing, component } from "@/shared/lib/design-tokens";
import { useTheme } from "@/shared/hooks/useTheme";
import { useUiStore } from "@/stores/uiStore";
import {
  Moon,
  Sun,
  Monitor,
  Palette,
  Bell,
  Code,
  Info,
  Settings as SettingsIcon,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

/**
 * Premium CyberDesk Settings Page.
 *
 * Features:
 * - Appearance customization (accent colors)
 * - Theme selection (light/dark/system)
 * - Behavior toggles (animations, developer mode)
 * - About section with version and tech stack
 * - Ephemeral storage notice
 * - Settings preview
 */

export function SettingsPage(): React.ReactElement {
  const { theme, setTheme, accentColor, setAccentColor } = useTheme();
  const [animationsEnabled, setAnimationsEnabled] = React.useState(true);
  const [developerMode, setDeveloperMode] = React.useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  const accentOptions = [
    { id: "blue", label: "Blue", color: "from-blue-500 to-cyan-500" },
    { id: "purple", label: "Purple", color: "from-purple-500 to-pink-500" },
    { id: "emerald", label: "Emerald", color: "from-green-500 to-emerald-500" },
    { id: "amber", label: "Amber", color: "from-amber-400 to-amber-600" },
    { id: "rose", label: "Rose", color: "from-rose-500 to-pink-500" },
    { id: "cyan", label: "Cyan", color: "from-cyan-500 to-blue-500" },
  ];

  const themeOptions = [
    { id: "light", label: "Light", icon: Sun, description: "Bright and clean" },
    { id: "dark", label: "Dark", icon: Moon, description: "Easy on the eyes" },
    {
      id: "system",
      label: "System",
      icon: Monitor,
      description: "Follow OS preference",
    },
  ];

  const techStack = [
    { name: "React 19", description: "UI Library", emoji: "⚛️" },
    { name: "Tauri v2", description: "Desktop Framework", emoji: "🖥️" },
    { name: "Rust", description: "Backend", emoji: "🦀" },
    { name: "Framer Motion", description: "Animations", emoji: "✨" },
    { name: "Tailwind CSS", description: "Styling", emoji: "🎨" },
    { name: "TypeScript", description: "Type Safety", emoji: "📘" },
  ];

  const settingsInfo = [
    {
      title: "Version",
      value: "0.1.0",
      description: "Phase 1: Application Shell",
    },
    {
      title: "Status",
      value: "Live",
      description: "Available for testing",
    },
    {
      title: "Platform",
      value: "Cross-platform",
      description: "Windows & Linux",
    },
    {
      title: "License",
      value: "MIT",
      description: "Open source",
    },
  ];

  return (
    <motion.div
      className="mx-auto max-w-4xl space-y-8 pb-12"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      {/* Premium Header */}
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Settings"
          subtitle="Customize your CyberDesk experience. All settings are ephemeral and reset on restart."
          action={
            <GlassBadge variant="outline" className="text-xs">
              <Info className="w-3 h-3 mr-1" />
              Ephemeral
            </GlassBadge>
          }
        />
      </motion.div>

      {/* Appearance Section */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-accent" />
          <h2 className="text-xl font-semibold">Appearance</h2>
        </div>

        {/* Accent Color Selector */}
        <GlassSection>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Accent Color</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Choose your favorite accent color theme
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              {accentOptions.map((option) => (
                <motion.button
                  key={option.id}
                  variants={staggerItem}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setAccentColor(option.id as any)}
                  className={`relative h-20 rounded-lg bg-gradient-to-br ${option.color} transition-all duration-normal ${
                    accentColor === option.id
                      ? "ring-2 ring-foreground shadow-lg"
                      : "opacity-70 hover:opacity-90"
                  }`}
                >
                  {accentColor === option.id && (
                    <CheckCircle2 className="absolute inset-0 m-auto w-6 h-6 text-white drop-shadow-lg" />
                  )}
                  <span className="sr-only">{option.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </GlassSection>

        {/* Theme Selector */}
        <GlassSection>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Theme</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Choose between light, dark, or system theme
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {themeOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <motion.button
                    key={option.id}
                    variants={staggerItem}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setTheme(option.id as any)}
                    className={`relative rounded-lg border-2 transition-all duration-normal ${
                      theme === option.id
                        ? "border-accent bg-accent/10 shadow-glass"
                        : "border-glass-border bg-glass/50"
                    }`}
                  >
                    <div className="p-4 text-center space-y-2">
                      <Icon className="w-6 h-6 mx-auto" />
                      <div>
                        <h4 className="font-semibold text-sm">{option.label}</h4>
                        <p className="text-xs text-muted-foreground">
                          {option.description}
                        </p>
                      </div>
                      {theme === option.id && (
                        <CheckCircle2 className="w-5 h-5 mx-auto text-accent" />
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </GlassSection>
      </motion.section>

      {/* Behavior Section */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-accent" />
          <h2 className="text-xl font-semibold">Behavior</h2>
        </div>

        <GlassSection>
          <div className="space-y-4">
            {/* Animations Toggle */}
            <motion.div
              variants={slideUp}
              className="flex items-center justify-between rounded-lg bg-glass-subtle p-4"
            >
              <div className="flex-1">
                <h3 className="font-semibold">Enable Animations</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Smooth transitions and motion effects
                </p>
              </div>
              <Switch
                checked={animationsEnabled}
                onCheckedChange={setAnimationsEnabled}
              />
            </motion.div>

            {/* Notifications Toggle */}
            <motion.div
              variants={slideUp}
              className="flex items-center justify-between rounded-lg bg-glass-subtle p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">Notifications</h3>
                  <GlassBadge variant="outline" className="text-xs">
                    Beta
                  </GlassBadge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Toast notifications for actions
                </p>
              </div>
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </motion.div>

            {/* Developer Mode Toggle */}
            <motion.div
              variants={slideUp}
              className="flex items-center justify-between rounded-lg bg-glass-subtle p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">Developer Mode</h3>
                  <GlassBadge variant="outline" className="text-xs">
                    Advanced
                  </GlassBadge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Additional debugging tools and info
                </p>
              </div>
              <Switch
                checked={developerMode}
                onCheckedChange={setDeveloperMode}
              />
            </motion.div>
          </div>
        </GlassSection>
      </motion.section>

      {/* About Section */}
      <motion.section variants={staggerItem} className="space-y-4">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-accent" />
          <h2 className="text-xl font-semibold">About</h2>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settingsInfo.map((info, idx) => (
            <motion.div key={idx} variants={staggerItem}>
              <Card className="glass border-glass-border bg-glass/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">{info.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold text-accent">
                    {info.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {info.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tech Stack */}
        <GlassSection>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Built With</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Modern technologies and frameworks
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {techStack.map((tech, idx) => (
                <motion.div
                  key={idx}
                  variants={staggerItem}
                  className="rounded-lg bg-glass-subtle p-4 text-center"
                >
                  <div className="text-2xl mb-2">{tech.emoji}</div>
                  <h4 className="font-semibold text-sm">{tech.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {tech.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </GlassSection>
      </motion.section>

      {/* Ephemeral Storage Notice */}
      <motion.section variants={staggerItem}>
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-6 backdrop-blur-md">
          <div className="flex gap-4">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 dark:text-amber-100">
                Ephemeral Settings
              </h3>
              <p className="text-sm text-amber-800 dark:text-amber-200 mt-2">
                All your customizations are stored in memory only. They will be
                lost when you close the application. This is by design for
                Phase 1 — a completely stateless application with zero
                persistence.
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-3">
                In future phases, settings can be persisted if desired, but the
                core application will remain a defensive, non-persistent tool.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Action Buttons */}
      <motion.section variants={staggerItem} className="flex gap-3 flex-wrap">
        <Button
          variant="glass"
          onClick={() => {
            setAnimationsEnabled(true);
            setDeveloperMode(false);
            setNotificationsEnabled(true);
            setAccentColor("blue");
            setTheme("system");
          }}
        >
          Reset to Defaults
        </Button>
        <Button variant="default" disabled>
          Save Settings
        </Button>
        <span className="text-xs text-muted-foreground flex items-center">
          (Settings auto-save to memory)
        </span>
      </motion.section>
    </motion.div>
  );
}
