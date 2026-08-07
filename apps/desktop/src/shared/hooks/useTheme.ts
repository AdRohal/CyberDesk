import { useContext } from "react";
import {
  ThemeProviderContext,
  type ThemeProviderState,
} from "@/shared/components/providers/ThemeProvider";

/**
 * Hook to access the current theme and theme setter.
 *
 * Must be used within a ThemeProvider.
 */
export function useTheme(): ThemeProviderState {
  const context = useContext(ThemeProviderContext);

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
}
