import React from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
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
  defaultTheme = "system",
  defaultAccentColor = "blue",
}: ThemeProviderProps): React.ReactElement {
  const [theme, setThemeState] = useState<Theme>(defaultTheme);
  const [accentColor, setAccentColorState] = useState<AccentColor>(defaultAccentColor);

  const applyTheme = useCallback((nextTheme: Theme) => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (nextTheme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(nextTheme);
    }
  }, []);

  const applyAccentColor = useCallback((color: AccentColor) => {
    const root = window.document.documentElement;
    const hsl = accentHslMap[color];
    root.style.setProperty("--primary", hsl);
    root.style.setProperty("--accent", hsl);
    root.style.setProperty("--ring", hsl);
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme, applyTheme]);

  useEffect(() => {
    applyAccentColor(accentColor);
  }, [accentColor, applyAccentColor]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (theme === "system") {
        applyTheme("system");
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme, applyTheme]);

  const setTheme = useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme);
  }, []);

  const setAccentColor = useCallback((color: AccentColor) => {
    setAccentColorState(color);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      accentColor,
      setAccentColor,
    }),
    [theme, setTheme, accentColor, setAccentColor]
  );

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}
