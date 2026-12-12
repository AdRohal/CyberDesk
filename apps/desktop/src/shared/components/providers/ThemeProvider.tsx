import React from "react";
import { MotionConfig } from "framer-motion";
import { useSettingsStore } from "@/stores/settingsStore";
import {
  createContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import type { Theme, AccentColor } from "@/shared/types";

/**
 * Theme provider for CyberDesk.
 *
 * Manages light/dark/system mode and accent color in memory only. CyberDesk
 * is stateless, so preferences are not persisted between sessions.
 */

export interface ThemeProviderState {
  /** Current theme. */
  theme: Theme;
  /** Set the active theme. */
  setTheme: (theme: Theme) => void;
  /** Current accent color. */
  accentColor: AccentColor;
  /** Set the accent color. */
  setAccentColor: (color: AccentColor) => void;
}

interface ThemeProviderProps {
  /** Child components. */
  children: ReactNode;
  /** Default theme. */
  defaultTheme?: Theme;
  /** Default accent color. */
  defaultAccentColor?: AccentColor;
}

export const ThemeProviderContext = createContext<
  ThemeProviderState | undefined
>(undefined);

const accentHslMap: Record<AccentColor, string> = {
  blue: "217 91% 60%",
  purple: "262 83% 58%",
  emerald: "160 84% 39%",
  amber: "38 92% 50%",
  rose: "350 89% 60%",
  cyan: "189 94% 43%",
};

export function ThemeProvider({
  children,
  defaultTheme,
  defaultAccentColor,
}: ThemeProviderProps): React.ReactElement {
  // The settings store owns these values, so the Settings page, the top-bar toggle and
  // the applied look can never disagree.
  const theme = useSettingsStore((state) => state.themeMode);
  const accentColor = useSettingsStore((state) => state.accentColor);
  const animationsEnabled = useSettingsStore((state) => state.animationsEnabled);
  const developerMode = useSettingsStore((state) => state.developerMode);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setAccentColor = useSettingsStore((state) => state.setAccentColor);

  // Optional starting values from the host, applied once.
  useEffect(() => {
    if (defaultTheme) setTheme(defaultTheme);
    if (defaultAccentColor) setAccentColor(defaultAccentColor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = () => {
      const resolved = theme === "system" ? (media.matches ? "dark" : "light") : theme;
      root.classList.remove("light", "dark");
      root.classList.add(resolved);
      root.style.colorScheme = resolved;
    };

    apply();
    if (theme !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    const hsl = accentHslMap[accentColor];
    root.style.setProperty("--primary", hsl);
    root.style.setProperty("--accent", hsl);
    root.style.setProperty("--ring", hsl);
  }, [accentColor]);

  // Animations off: a root flag that the stylesheet uses to stop all motion.
  useEffect(() => {
    window.document.documentElement.toggleAttribute("data-reduce-motion", !animationsEnabled);
  }, [animationsEnabled]);

  useEffect(() => {
    window.document.documentElement.toggleAttribute("data-developer", developerMode);
  }, [developerMode]);

  const value = useMemo(
    () => ({ theme, setTheme, accentColor, setAccentColor }),
    [theme, setTheme, accentColor, setAccentColor]
  );

  return (
    <ThemeProviderContext.Provider value={value}>
      <MotionConfig reducedMotion={animationsEnabled ? "user" : "always"}>
        {children}
      </MotionConfig>
    </ThemeProviderContext.Provider>
  );
}
