"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { useMotionOK } from "@/components/providers/MotionProvider";

/**
 * Scroll-driven chapter motion. GSAP and ScrollTrigger load after the page
 * is interactive, so they never count against the homepage's first load,
 * and they never load at all for reduced-motion visitors: those get the
 * same chapters as a plain vertical read.
 *
 * Markup contract (set by the server-rendered HomeView):
 *   [data-chapter]         a chapter section
 *   [data-chapter-number]  its large number, drifts with the scroll
 *   [data-reveal]          lines that rise in as the chapter arrives
 */
export default function ScrollStory() {
  const motionOK = useMotionOK();
  const lenis = useLenis();

  useEffect(() => {
    if (!motionOK) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((chapter) => {
          const number = chapter.querySelector("[data-chapter-number]");
          if (number) {
            gsap.fromTo(
              number,
              { yPercent: 35, opacity: 0.15 },
              {
                yPercent: -35,
                opacity: 1,
                ease: "none",
                scrollTrigger: { trigger: chapter, start: "top bottom", end: "bottom top", scrub: true },
              },
            );
          }
          const lines = chapter.querySelectorAll("[data-reveal]");
          if (lines.length) {
            gsap.from(lines, {
              y: 48,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
              scrollTrigger: { trigger: chapter, start: "top 75%", once: true },
            });
          }
        });
      });

      // Keep ScrollTrigger in step with Lenis smooth scrolling.
      const onScroll = () => ScrollTrigger.update();
      lenis?.on("scroll", onScroll);
      ScrollTrigger.refresh();

      cleanup = () => {
        lenis?.off("scroll", onScroll);
        ctx.revert();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [motionOK, lenis]);

  return null;
}
