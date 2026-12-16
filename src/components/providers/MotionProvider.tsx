"use client";

import { MotionConfig, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Site-wide motion settings. With reducedMotion="user", Framer Motion skips
 * transform and layout animation for visitors who prefer reduced motion.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** True when it is fine to run decorative motion (loops, blurs, parallax). */
export function useMotionOK(): boolean {
  return !useReducedMotion();
}
