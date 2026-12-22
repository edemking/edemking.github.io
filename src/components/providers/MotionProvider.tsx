"use client";

import { MotionConfig } from "framer-motion";
import { useSyncExternalStore, type ReactNode } from "react";

/**
 * Site-wide motion settings. With reducedMotion="user", Framer Motion skips
 * transform and layout animation for visitors who prefer reduced motion.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * True when it is fine to run decorative motion (loops, blurs, parallax).
 * The server and the hydrating render both assume motion is fine, so the
 * markup matches; reduced-motion visitors switch on the very next render.
 */
export function useMotionOK(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(QUERY).matches,
    () => true,
  );
}
