/**
 * CyberDesk Design Tokens
 *
 * A comprehensive, centralized design system defining all visual tokens used
 * across the application. This ensures consistency, maintainability, and
 * scalability of the design language.
 *
 * These tokens are reflected in CSS variables (theme.css) and can be imported
 * here for programmatic use in components and utilities.
 */

// ============================================================================
// SPACING SCALE
// ============================================================================
// Based on a 4px grid system for precise, consistent spacing

export const spacing = {
  xs: "0.25rem", // 4px
  sm: "0.5rem", // 8px
  md: "0.75rem", // 12px
  lg: "1rem", // 16px
  xl: "1.5rem", // 24px
  "2xl": "2rem", // 32px
  "3xl": "2.5rem", // 40px
  "4xl": "3rem", // 48px
  "5xl": "4rem", // 64px
} as const;

// ============================================================================
// BORDER RADIUS SCALE
// ============================================================================
// From subtle to fully rounded

export const borderRadius = {
  sm: "0.375rem", // 6px - subtle rounding
  md: "0.5rem", // 8px - inputs, small components
  lg: "0.75rem", // 12px - cards, modals
  xl: "1rem", // 16px - large cards, panels
  "2xl": "1.5rem", // 24px - hero sections
  full: "9999px", // full circle
} as const;

// ============================================================================
// TYPOGRAPHY SCALE
// ============================================================================
// Font sizes for semantic meaning and visual hierarchy

export const fontSize = {
  xs: "0.75rem", // 12px
  sm: "0.875rem", // 14px
  base: "1rem", // 16px
  lg: "1.125rem", // 18px
  xl: "1.25rem", // 20px
  "2xl": "1.5rem", // 24px
  "3xl": "1.875rem", // 30px
  "4xl": "2.25rem", // 36px
  "5xl": "3rem", // 48px
} as const;

export const fontWeight = {
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export const lineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
  loose: 2,
} as const;

// ============================================================================
// SHADOWS & ELEVATION
// ============================================================================
// Layered shadow system for depth and hierarchy

export const shadow = {
  // Subtle elevations
  sm: "0 1px 2px -1px hsl(240 10% 4% / 0.05)",
  md: "0 4px 6px -1px hsl(240 10% 4% / 0.1)",
  lg: "0 10px 15px -3px hsl(240 10% 4% / 0.1)",

  // Glass elevations
  glass: "0 4px 24px -4px hsl(240 10% 4% / 0.08)",
  "glass-lg": "0 8px 40px -8px hsl(240 10% 4% / 0.12)",

  // Glow effects
  glow: "0 0 24px -4px hsl(var(--accent) / 0.4)",
  "glow-lg": "0 0 32px -4px hsl(var(--accent) / 0.6)",

  // Inset shadows
  inset: "inset 0 1px 2px -1px hsl(240 10% 4% / 0.05)",

  // Dark mode
  "dark-sm": "0 1px 2px -1px hsl(0 0% 0% / 0.1)",
  "dark-md": "0 4px 6px -1px hsl(0 0% 0% / 0.25)",
  "dark-glass": "0 4px 24px -4px hsl(0 0% 0% / 0.32)",
} as const;

// ============================================================================
// BACKDROP & GLASS OPACITY
// ============================================================================
// For layering and frosted glass effects

export const backdropBlur = {
  none: "blur(0)",
  sm: "blur(4px)",
  md: "blur(8px)",
  lg: "blur(12px)",
  xl: "blur(16px)",
  "2xl": "blur(20px)",
} as const;

export const glassOpacity = {
  subtle: 0.5,
  default: 0.65,
  strong: 0.8,
  opaque: 0.95,
} as const;

// ============================================================================
// ANIMATION DURATIONS & TIMINGS
// ============================================================================
// For consistent motion across the application

export const duration = {
  instant: "0ms",
  fast: "100ms",
  normal: "200ms",
  slow: "300ms",
  slower: "500ms",
  slowest: "700ms",
} as const;

export const easing = {
  // Entrance animations
  easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
  // Exit animations
  easeIn: "cubic-bezier(0.7, 0, 0.84, 0)",
  // General ease
  easeInOut: "cubic-bezier(0.42, 0, 0.58, 1)",
  // Spring-like feel
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
} as const;

// ============================================================================
// TRANSITION PATTERNS
// ============================================================================
// Pre-configured transitions for consistency

export const transitions = {
  // For fade effects
  fade: {
    property: "opacity",
    duration: duration.normal,
    timing: easing.easeInOut,
  },
  // For size/position changes
  transform: {
    property: "transform",
    duration: duration.normal,
    timing: easing.easeOut,
  },
  // For color changes
  colors: {
    property: "color, background-color, border-color",
    duration: duration.normal,
    timing: easing.easeInOut,
  },
  // For all properties
  all: {
    property: "all",
    duration: duration.normal,
    timing: easing.easeInOut,
  },
} as const;

// ============================================================================
// COLOR SCALES
// ============================================================================
// Base color definitions (CSS variables define theme-specific values)

export const colors = {
  // These are overridden by theme.css per light/dark mode
  background: "hsl(var(--background))",
  foreground: "hsl(var(--foreground))",
  card: "hsl(var(--card))",
  "card-foreground": "hsl(var(--card-foreground))",
  primary: "hsl(var(--primary))",
  "primary-foreground": "hsl(var(--primary-foreground))",
  secondary: "hsl(var(--secondary))",
  "secondary-foreground": "hsl(var(--secondary-foreground))",
  accent: "hsl(var(--accent))",
  "accent-foreground": "hsl(var(--accent-foreground))",
  muted: "hsl(var(--muted))",
  "muted-foreground": "hsl(var(--muted-foreground))",
  destructive: "hsl(var(--destructive))",
  "destructive-foreground": "hsl(var(--destructive-foreground))",
  border: "hsl(var(--border))",
  input: "hsl(var(--input))",
  ring: "hsl(var(--ring))",
  glass: "hsl(var(--glass))",
  "glass-border": "hsl(var(--glass-border))",

  // Semantic colors
  success: "hsl(142 72% 29%)",
  warning: "hsl(38 92% 50%)",
  error: "hsl(0 84% 60%)",
  info: "hsl(206 100% 50%)",
} as const;

// ============================================================================
// ACCENT COLOR PRESETS
// ============================================================================
// User-selectable accent colors with consistent tones

export const accentColors = {
  blue: {
    light: "217 91% 60%",
    dark: "217 91% 60%",
    name: "Blue",
  },
  purple: {
    light: "259 94% 51%",
    dark: "259 94% 61%",
    name: "Purple",
  },
  emerald: {
    light: "160 84% 39%",
    dark: "160 84% 49%",
    name: "Emerald",
  },
  amber: {
    light: "38 92% 50%",
    dark: "38 92% 60%",
    name: "Amber",
  },
  rose: {
    light: "346 77% 50%",
    dark: "346 77% 60%",
    name: "Rose",
  },
  cyan: {
    light: "188 94% 42%",
    dark: "188 94% 52%",
    name: "Cyan",
  },
} as const;

// ============================================================================
// Z-INDEX SCALE
// ============================================================================
// Consistent stacking context for layers

export const zIndex = {
  hide: -1,
  auto: 0,
  base: 1,
  dropdown: 10,
  sticky: 20,
  fixed: 30,
  "modal-backdrop": 40,
  modal: 50,
  popover: 60,
  tooltip: 70,
  notification: 80,
  debug: 9999,
} as const;

// ============================================================================
// BREAKPOINTS
// ============================================================================
// Responsive design breakpoints (sync with Tailwind)

export const breakpoints = {
  xs: "320px",
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;

// ============================================================================
// COMPONENT SPECIFIC TOKENS
// ============================================================================

export const component = {
  button: {
    height: {
      sm: spacing.lg,
      md: spacing.xl,
      lg: "2.5rem",
    },
    padding: {
      sm: `${spacing.sm} ${spacing.md}`,
      md: `${spacing.md} ${spacing.lg}`,
      lg: `${spacing.lg} ${spacing.xl}`,
    },
    borderRadius: borderRadius.md,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  card: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    shadow: shadow.md,
  },
  input: {
    height: spacing.xl,
    padding: `${spacing.sm} ${spacing.md}`,
    borderRadius: borderRadius.md,
    fontSize: fontSize.sm,
    border: "1px solid hsl(var(--border))",
  },
  modal: {
    borderRadius: borderRadius.lg,
    shadow: shadow["glass-lg"],
    backdrop: backdropBlur.xl,
  },
  sidebar: {
    width: "16rem", // 256px
    collapsedWidth: spacing["4xl"], // 48px
    transition: `width ${duration.normal} ${easing.easeInOut}`,
  },
  topbar: {
    height: "3.5rem", // 56px
    padding: `${spacing.md} ${spacing.lg}`,
  },
} as const;

// ============================================================================
// UTILITIES
// ============================================================================

/**
 * Converts a spacing value to rem
 */
export function spacingRem(
  key: keyof typeof spacing
): ReturnType<typeof parseFloat> {
  return parseFloat(spacing[key]);
}

/**
 * Get z-index value
 */
export function getZIndex(key: keyof typeof zIndex): number {
  return zIndex[key];
}

/**
 * Get duration in milliseconds
 */
export function getDurationMs(key: keyof typeof duration): number {
  return parseInt(duration[key]);
}
