import type { Transition, Variants } from "framer-motion";

/**
 * Shared Framer Motion animation presets for CyberDesk.
 *
 * These presets keep motion consistent across the application and respect
 * the user's reduced-motion preference at the component level.
 *
 * Animation durations are defined in design-tokens.ts and mapped to these
 * shared patterns for consistency.
 */

// ============================================================================
// TRANSITION PRESETS
// ============================================================================

/** Fast, responsive transition for UI interactions */
export const transitionFast: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 40,
  mass: 0.5,
};

/** Standard transition for general animations */
export const transitionNormal: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
};

/** Slower transition for emphasis and focus */
export const transitionSlow: Transition = {
  type: "spring",
  stiffness: 200,
  damping: 25,
};

/** Very smooth, gentle transition */
export const transitionSmooth: Transition = {
  type: "spring",
  stiffness: 150,
  damping: 20,
};

// ============================================================================
// ENTRANCE ANIMATIONS
// ============================================================================

/** Fade in from transparent to opaque. Ideal for overlays and backgrounds. */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15, ease: "easeIn" },
  },
};

/** Slide up and fade in. Ideal for cards, sections, and panels. */
export const slideUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    y: 8,
    transition: { duration: 0.15 },
  },
};

/** Slide down and fade in. Ideal for dropdowns and notifications. */
export const slideDown: Variants = {
  hidden: { opacity: 0, y: -12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.15 },
  },
};

/** Slide left and fade in. Ideal for sidebars and panels. */
export const slideLeft: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: { duration: 0.15 },
  },
};

/** Slide right and fade in. Ideal for sidebars and panels. */
export const slideRight: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: 0.15 },
  },
};

/** Scale in from slightly smaller. Ideal for modals, popovers, and buttons. */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: { duration: 0.15 },
  },
};

/** Pop in from very small scale. Ideal for emphasis and attention-grabbing. */
export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitionFast,
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.1 },
  },
};

// ============================================================================
// STAGGER ANIMATIONS
// ============================================================================

/** Staggered container animation for lists and grids. */
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    transition: { staggerChildren: 0.03, staggerDirection: -1 },
  },
};

/** Staggered item animation paired with staggerContainer (slide up). */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: { duration: 0.15 },
  },
};

/** Staggered item animation with scale effect. */
export const staggerItemScale: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.15 },
  },
};

/** Staggered item animation with slide left effect. */
export const staggerItemSlideLeft: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    x: -8,
    transition: { duration: 0.15 },
  },
};

// ============================================================================
// HOVER & INTERACTION ANIMATIONS
// ============================================================================

/** Hover scale effect */
export const hoverScale: Variants = {
  rest: { scale: 1 },
  hover: { scale: 1.05, transition: transitionFast },
};

/** Hover lift effect with shadow */
export const hoverLift: Variants = {
  rest: { y: 0 },
  hover: { y: -4, transition: transitionFast },
};

/** Hover glow effect */
export const hoverGlow: Variants = {
  rest: { boxShadow: "0 0 0 0px rgba(59, 130, 246, 0)" },
  hover: {
    boxShadow: "0 0 16px 4px rgba(59, 130, 246, 0.4)",
    transition: transitionFast,
  },
};

/** Focus ring animation */
export const focusRing: Variants = {
  rest: { outlineWidth: 0 },
  focus: { outlineWidth: 2, transition: transitionFast },
};

// ============================================================================
// COMPLEX ANIMATIONS
// ============================================================================

/** Shimmer loading animation */
export const shimmer: Variants = {
  animate: {
    backgroundPosition: ["200% 0", "-200% 0"],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

/** Pulse animation for attention-grabbing */
export const pulse: Variants = {
  animate: {
    opacity: [1, 0.5, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

/** Bounce animation for emphasizing movement */
export const bounce: Variants = {
  animate: {
    y: [0, -8, 0],
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

/** Rotating animation for spinners and progress indicators */
export const rotate: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

// ============================================================================
// PAGE TRANSITION ANIMATIONS
// ============================================================================

/** Page entrance animation */
export const pageEnter: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: { duration: 0.2 },
  },
};

/** Page exit animation */
export const pageExit: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionNormal,
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: { duration: 0.2 },
  },
};

// ============================================================================
// UTILITIES
// ============================================================================

/**
 * Returns a reduced-motion friendly transition.
 *
 * When reduced motion is preferred, all animated values are disabled.
 */
export function withReducedMotion(
  prefersReducedMotion: boolean,
  transition: Transition
): Transition {
  if (prefersReducedMotion) {
    return { duration: 0 };
  }
  return transition;
}

/**
 * Returns a reduced-motion friendly variant set.
 *
 * Removes transitions when reduced motion is preferred.
 */
export function withReducedMotionVariants(
  prefersReducedMotion: boolean,
  variants: Variants
): Variants {
  if (!prefersReducedMotion) {
    return variants;
  }

  // Create a variant without transitions
  const reducedVariants: Variants = {};
  for (const key in variants) {
    const variant = variants[key];
    if (variant && typeof variant === "object" && "transition" in variant) {
      const { transition, ...rest } = variant;
      reducedVariants[key] = rest;
    } else {
      reducedVariants[key] = variant;
    }
  }
  return reducedVariants;
}
