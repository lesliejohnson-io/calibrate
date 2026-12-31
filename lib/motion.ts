import type { Transition } from "motion/react";

/**
 * Motion constants for the home grid. Everything that uses them is gated
 * behind useReducedMotion(): with reduced motion on, the grid re-renders
 * without layout or presence animation.
 *
 * There is no motion on the hero, and hover keeps its plain CSS transitions.
 */
export const SPRING = {
  /** Cards moving into their new grid positions when a filter changes. */
  layout: { type: "spring", stiffness: 300, damping: 30, mass: 1 },
  /** Reserved for navigation-scale movement. Nothing uses it yet. */
  nav: { type: "spring", stiffness: 520, damping: 34, mass: 1 },
} satisfies Record<string, Transition>;

/** A card entering or leaving the grid. */
export const FADE = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: {
    opacity: { duration: 0.14 },
    y: SPRING.layout,
  },
} satisfies {
  initial: object;
  animate: object;
  exit: object;
  transition: Transition;
};
