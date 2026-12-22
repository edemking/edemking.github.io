"use client";

/**
 * Loading contract for the 3D logo:
 * 1. The vector mark (poster) paints first, server-rendered, always. It
 *    shows the same three states as the 3D scene, drawn in SVG.
 * 2. When the island scrolls near view and the device passes
 *    webglCapability(), the three.js chunk loads (client only).
 * 3. The canvas fades in over the poster after its first frame.
 * 4. Off-screen it stops rendering; below 30 fps it returns to the poster.
 * 5. Visitors can pause motion; reduced-motion visitors never load WebGL.
 */
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { webglCapability } from "@/lib/device";
import { MARK_GRADIENT, MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand/mark";
import type { LogoMode, LogoStats } from "./LogoScene";

const LogoScene = dynamic(() => import("./LogoScene"), { ssr: false });

export type LogoStatus =
  | { state: "poster"; reason: string }
  | { state: "loading" }
  | { state: "live" }
  | { state: "fallback"; reason: string };

/** Offsets of the body's copies in the layered (engineering) drawing, in SVG units. */
const LAYER_OFFSETS = [0, 1, 2, 3];
const LAYER_STEP = { x: -150, y: 120 };

/** The mark in SVG, in the same three states as the 3D scene. */
function PosterMark({ mode }: { mode: LogoMode }) {
  const [body, dot] = MARK_PATHS;
  const design = mode === "design";
  const layered = mode === "engineering";
  const t = "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <svg
      viewBox={`-700 -700 ${MARK_VIEWBOX.width + 1400} ${MARK_VIEWBOX.height + 1400}`}
      className="absolute inset-0 m-auto h-[78%] w-auto overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="poster-grad" gradientUnits="userSpaceOnUse" x1={MARK_GRADIENT.start.x} y1={MARK_GRADIENT.start.y} x2={MARK_GRADIENT.end.x} y2={MARK_GRADIENT.end.y}>
          <stop offset="0" stopColor={MARK_GRADIENT.from} />
          <stop offset="1" stopColor={MARK_GRADIENT.to} />
        </linearGradient>
      </defs>
      {/* Layers behind the body: visible only when it is taken apart. */}
      {LAYER_OFFSETS.slice(1).reverse().map((k) => (
        <path
          key={k}
          d={body}
          fill="url(#poster-grad)"
          className={t}
          style={{
            opacity: layered ? 0.55 - k * 0.12 : 0,
            transform: layered ? `translate(${LAYER_STEP.x * k}px, ${LAYER_STEP.y * k}px)` : "none",
          }}
        />
      ))}
      <path d={body} fill="url(#poster-grad)" className={t} style={{ opacity: design ? 0.08 : 1 }} />
      <path
        d={body}
        fill="none"
        stroke="var(--brand)"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
        strokeDasharray={design ? "none" : "4 6"}
        className={t}
        style={{ opacity: design ? 1 : layered ? 0.5 : 0 }}
      />
      <g className={t} style={{ transform: layered ? "translate(320px, -560px)" : "none" }}>
        <path d={dot} fill="url(#poster-grad)" className={t} style={{ opacity: design ? 0.08 : 1 }} />
        <path d={dot} fill="none" stroke="var(--brand)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" className={t} style={{ opacity: design ? 1 : 0 }} />
      </g>
    </svg>
  );
}

export default function LogoIsland({
  className = "",
  mode = "nuanced",
  forcePoster = false,
  ignoreFpsFloor = false,
  onStatus,
  onStats,
}: {
  className?: string;
  /** Which of the three questions the mark is showing. */
  mode?: LogoMode;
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
  const label = {
    design: "The Devedem mark drawn as its construction: outline and curve points",
    engineering: "The Devedem mark taken apart into layers, with its dot lifted away",
    nuanced: "The Devedem mark, finished and polished",
  }[mode];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="absolute inset-0" role="img" aria-label={label}>
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready && showCanvas ? "opacity-0" : "opacity-100"}`}>
          <PosterMark mode={mode} />
        </div>
        {showCanvas && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
            <LogoScene
              active={visible}
              paused={paused}
              mode={mode}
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
          aria-label={paused ? "Play the logo's motion" : "Pause the logo's motion"}
          title={paused ? "Play motion" : "Pause motion"}
          className="absolute bottom-2 right-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-surface text-foreground transition hover:bg-ghost"
        >
          {paused ? <Play aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" /> : <Pause aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}
