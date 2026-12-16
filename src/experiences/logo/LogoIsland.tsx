"use client";

/**
 * Loading contract for the 3D logo:
 * 1. The SVG mark (poster) paints first, server-rendered, always.
 * 2. When the island scrolls near view and the device passes
 *    webglCapability(), the three.js chunk loads (client only).
 * 3. The canvas fades in over the poster after its first frame.
 * 4. Off-screen it stops rendering; below 30 fps it returns to the poster.
 * 5. Visitors can pause motion; reduced-motion visitors never load WebGL.
 */
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { webglCapability } from "@/lib/device";
import type { LogoStats } from "./LogoScene";

const LogoScene = dynamic(() => import("./LogoScene"), { ssr: false });

export type LogoStatus =
  | { state: "poster"; reason: string }
  | { state: "loading" }
  | { state: "live" }
  | { state: "fallback"; reason: string };

export default function LogoIsland({
  className = "",
  forcePoster = false,
  ignoreFpsFloor = false,
  onStatus,
  onStats,
}: {
  className?: string;
  /** For testing: never load WebGL. */
  forcePoster?: boolean;
  /** For testing: keep the 3D scene even below 30 fps. */
  ignoreFpsFloor?: boolean;
  onStatus?: (status: LogoStatus) => void;
  onStats?: (stats: LogoStats) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<LogoStatus>({ state: "poster", reason: "waiting to scroll into view" });
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  const update = useCallback(
    (next: LogoStatus) => {
      setStatus(next);
      onStatus?.(next);
    },
    [onStatus],
  );

  // Watch visibility: start loading a little before the island is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Check once straight away: some browsers deliver the first observer
    // callback late, and the island may already be on screen.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 200 && rect.bottom > -200) setVisible(true);
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Decide once, on first visibility, whether this device gets WebGL.
  useEffect(() => {
    if (!visible || status.state !== "poster" || status.reason !== "waiting to scroll into view") return;
    if (forcePoster) return update({ state: "poster", reason: "poster forced" });
    const capability = webglCapability();
    update(capability.ok ? { state: "loading" } : { state: "poster", reason: capability.reason });
  }, [visible, status, forcePoster, update]);

  useEffect(() => {
    if (forcePoster && status.state !== "poster") {
      setReady(false);
      update({ state: "poster", reason: "poster forced" });
    } else if (!forcePoster && status.state === "poster" && status.reason === "poster forced") {
      update({ state: "poster", reason: "waiting to scroll into view" });
    }
  }, [forcePoster, status, update]);

  const showCanvas = status.state === "loading" || status.state === "live";

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="absolute inset-0" role="img" aria-label="The Devedem logo mark">
      {/* eslint-disable-next-line @next/next/no-img-element -- vector poster, no optimisation needed */}
      <img
        src="/brand/devedem-mark.svg"
        alt=""
        width={4217}
        height={4050}
        className={`logo-poster absolute inset-0 m-auto h-[62%] w-auto transition-opacity duration-700 ${ready && showCanvas ? "opacity-0" : "opacity-100"}`}
        draggable={false}
      />
      {showCanvas && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <LogoScene
            active={visible}
            paused={paused}
            onReady={() => {
              setReady(true);
              update({ state: "live" });
            }}
            onLowFps={() => {
              if (ignoreFpsFloor) return;
              setReady(false);
              update({ state: "fallback", reason: "frame rate fell below 30 fps" });
            }}
            onStats={onStats}
          />
        </div>
      )}
      </div>
      {status.state === "live" && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="absolute bottom-2 right-2 z-10 rounded-full bg-surface px-3 py-1 text-xs uppercase text-foreground"
        >
          {paused ? "Play motion" : "Pause motion"}
        </button>
      )}
    </div>
  );
}
