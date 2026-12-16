"use client";

import { useState, type ReactNode } from "react";

/**
 * Endless horizontal scroll of decorative content, driven by CSS so it
 * costs no JavaScript per frame.
 *
 * Accessibility: the moving copy is hidden from assistive technology (give
 * the section a real heading instead), it pauses on hover and keyboard
 * focus, it has a pause button (WCAG 2.2.2), and it holds still when the
 * visitor prefers reduced motion.
 */
export default function Marquee({
  children,
  duration = 30,
  reverse = false,
  label = "scrolling text",
  className = "",
}: {
  children: ReactNode;
  /** Seconds for one full loop. */
  duration?: number;
  reverse?: boolean;
  /** Names the content in the pause button, e.g. "Pause scrolling text". */
  label?: string;
  className?: string;
}) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`marquee group/marquee relative overflow-hidden ${className}`} data-paused={paused || undefined}>
      <div
        aria-hidden="true"
        className="marquee-track flex w-max"
        style={{ animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0">{children}</div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="marquee-toggle absolute bottom-2 right-4 lg:right-20 rounded-full bg-surface px-3 py-1 text-xs uppercase text-foreground opacity-70 hover:opacity-100 focus-visible:opacity-100"
      >
        {paused ? `Play ${label}` : `Pause ${label}`}
      </button>
    </div>
  );
}
