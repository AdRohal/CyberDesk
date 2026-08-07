import { cn } from "@/shared/lib/utils";

/**
 * Glassmorphism style helpers for CyberDesk.
 *
 * These functions generate consistent class names for frosted-glass
 * surfaces. They are intentionally simple so they can be composed with
 * Tailwind classes via the cn() utility.
 */

export type GlassIntensity = "subtle" | "default" | "strong";

/**
 * Returns the base glass classes for a given intensity.
 */
export function glassClasses(intensity: GlassIntensity = "default"): string {
  const map: Record<GlassIntensity, string> = {
    subtle: "glass-subtle",
    default: "glass",
    strong: "glass-strong",
  };
  return map[intensity];
}

/**
 * Combines glass classes with optional additional classes.
 */
export function glass(
  intensity: GlassIntensity = "default",
  ...extra: Parameters<typeof cn>[number][]
): string {
  return cn(glassClasses(intensity), extra);
}
