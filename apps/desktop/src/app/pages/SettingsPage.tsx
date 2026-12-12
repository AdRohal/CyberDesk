import React from "react";
import { motion } from "framer-motion";
import {
  GlassHeader,
  GlassSection,
  GlassBadge,
  Switch,
  Button,
} from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { useSettings } from "@/shared/hooks/useSettings";
import type { AccentColor, ThemeMode } from "@/stores/settingsStore";
import { cn } from "@/shared/lib/utils";
import {
  Moon,
  Sun,
  Monitor,
  Palette,
  Info,
  Check,
  RotateCw,
  Code,
  Zap,
  Bell,
} from "@/shared/icons";

/**
 * Settings.
 *
 * Every control here changes the live app immediately (theme, accent, motion, notifications,
 * developer details). Nothing is saved to disk: CyberDesk is stateless by design, so the
 * defaults return on the next launch.
 */

const accentOptions: { id: AccentColor; label: string; swatch: string }[] = [
  { id: "blue", label: "Blue", swatch: "hsl(217 91% 60%)" },
  { id: "purple", label: "Purple", swatch: "hsl(262 83% 58%)" },
  { id: "emerald", label: "Emerald", swatch: "hsl(160 84% 39%)" },
  { id: "amber", label: "Amber", swatch: "hsl(38 92% 50%)" },
  { id: "rose", label: "Rose", swatch: "hsl(350 89% 60%)" },
  { id: "cyan", label: "Cyan", swatch: "hsl(189 94% 43%)" },
];

const themeOptions: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

interface ToggleRowProps {
  icon: typeof Sun;
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ icon: Icon, title, description, checked, onChange }: ToggleRowProps) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-lg px-1 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-glass-border bg-glass-subtle text-muted-foreground">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
    </label>
  );
}

export function SettingsPage(): React.ReactElement {
  const {
    themeMode,
    accentColor,
    animationsEnabled,
    notificationsEnabled,
    developerMode,
    updateTheme,
    updateAccentColor,
    updateAnimations,
    updateNotifications,
    updateDeveloperMode,
    resetSettings,
  } = useSettings();

  return (
    <motion.div
      className="space-y-6 pb-12"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Settings"
          subtitle="Changes apply instantly. They are not saved, so the defaults return when you restart."
          action={
            <GlassBadge variant="outline" className="text-xs">
              <Info className="mr-1 h-3 w-3" />
              Session only
            </GlassBadge>
          }
        />
      </motion.div>

      <motion.section variants={staggerItem} className="max-w-3xl space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Palette className="h-4 w-4" /> Appearance
        </h2>

        <GlassSection>
          <div className="space-y-6">
            <div>
              <h3 className="mb-1 text-sm font-medium">Theme</h3>
              <p className="mb-3 text-xs text-muted-foreground">Light, dark, or follow your system.</p>
              <div
                role="radiogroup"
                aria-label="Theme"
                className="inline-flex rounded-lg border border-glass-border bg-glass-subtle p-1"
              >
                {themeOptions.map(({ id, label, icon: Icon }) => {
                  const active = themeMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => updateTheme(id)}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-accent text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-1 text-sm font-medium">Accent colour</h3>
              <p className="mb-3 text-xs text-muted-foreground">Used for buttons, highlights and focus rings.</p>
              <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap gap-3">
                {accentOptions.map(({ id, label, swatch }) => {
                  const active = accentColor === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={label}
                      title={label}
                      onClick={() => updateAccentColor(id)}
                      style={{ backgroundColor: swatch }}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform hover:scale-105",
                        active && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                      )}
                    >
                      {active && <Check weight="bold" className="h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </GlassSection>
      </motion.section>

      <motion.section variants={staggerItem} className="max-w-3xl space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Zap className="h-4 w-4" /> Behaviour
        </h2>

        <GlassSection>
          <div className="divide-y divide-glass-border">
            <ToggleRow
              icon={Zap}
              title="Animations"
              description="Page transitions and motion effects. Turn off to stop all movement."
              checked={animationsEnabled}
              onChange={updateAnimations}
            />
            <ToggleRow
              icon={Bell}
              title="Notifications"
              description="Pop-up messages after actions such as copying. Errors always show."
              checked={notificationsEnabled}
              onChange={updateNotifications}
            />
            <ToggleRow
              icon={Code}
              title="Developer details"
              description="Shows technical details such as the runtime and backend state in the top bar."
              checked={developerMode}
              onChange={updateDeveloperMode}
            />
          </div>
        </GlassSection>
      </motion.section>

      <motion.section variants={staggerItem} className="flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          CyberDesk 0.1.0 · stateless by design: no account, no cloud, nothing stored on disk.
        </p>
        <Button variant="glass" onClick={resetSettings}>
          <RotateCw className="mr-2 h-4 w-4" />
          Reset to defaults
        </Button>
      </motion.section>
    </motion.div>
  );
}
