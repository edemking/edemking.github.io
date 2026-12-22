"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMotionOK } from "@/components/providers/MotionProvider";

/**
 * Site-wide dot behaviour, mounted once in the layout.
 *
 * 1. Heading dots: marks each .dd-dot with data-in when it scrolls into
 *    view, which starts its drop-in (see globals.css).
 * 2. The cursor dot: on a mouse, a small brand dot trails the pointer.
 *    Over a link or button it swells into a soft halo; over anything with
 *    data-cursor="Label" it grows into a disc that names the action. The
 *    system cursor stays; touch screens and reduced-motion visitors never
 *    see the trailing dot.
 */
export default function DotEffects() {
  const pathname = usePathname();

  // 1. Heading dots
  useEffect(() => {
    const dots = Array.from(document.querySelectorAll<HTMLElement>(".dd-dot:not([data-in])"));
    if (!("IntersectionObserver" in window)) {
      dots.forEach((d) => d.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    dots.forEach((d) => io.observe(d));
    return () => io.disconnect();
  }, [pathname]);

  return <CursorDot />;
}

type Mode = "hidden" | "dot" | "link" | "label";

function CursorDot() {
  const motionOK = useMotionOK();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("hidden");
  const [label, setLabel] = useState("");

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.5 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches && motionOK);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [motionOK]);

  useEffect(() => {
    if (!enabled) return;
    let first = true;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      if (first) {
        sx.jump(e.clientX);
        sy.jump(e.clientY);
        first = false;
      }
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target as Element | null;
      if (!t || t.tagName === "IFRAME") return setMode("hidden");
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        setLabel(labelled.dataset.cursor ?? "");
        return setMode("label");
      }
      if (t.closest("a, button, [role='button'], summary, label, select")) return setMode("link");
      setMode("dot");
    };
    const onLeave = () => setMode("hidden");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [enabled, x, y, sx, sy]);

  if (!enabled) return null;

  // One 88px disc, scaled per mode, so the motion stays on transform.
  const scale = { hidden: 0, dot: 0.12, link: 0.5, label: 1 }[mode];
  const opacity = { hidden: 0, dot: 1, link: 0.22, label: 1 }[mode];

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70]"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 flex h-[88px] w-[88px] items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-end"
        initial={false}
        animate={{ scale, opacity }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
      >
        <motion.span
          className="px-2 text-center text-sm leading-tight text-white"
          initial={false}
          animate={{ opacity: mode === "label" ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        >
          {label}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
