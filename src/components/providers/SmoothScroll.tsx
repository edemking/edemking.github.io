"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, useState, type ReactNode } from "react";

/**
 * Lenis smooth scrolling for mouse and trackpad only. Touch devices keep
 * native momentum scrolling, and reduced-motion visitors get native scroll.
 *
 * Lenis sits beside the page, never around it: wrapping the children once it
 * switches on would remount the whole page and play the homepage opening twice.
 * useLenis still finds it, because `root` shares it through the library's store.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduce.matches);
    update();
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      {enabled && <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }} />}
      {children}
    </>
  );
}
