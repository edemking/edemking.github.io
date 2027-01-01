"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMotionOK } from "@/components/providers/MotionProvider";
import type { Disruption, Status, World } from "./world";

const BUTTONS: { kind: Disruption; off: string; on: string }[] = [
  { kind: "crowd", off: "Send a crowd", on: "Send them home" },
  { kind: "trucks", off: "Hold the trucks", on: "Let the trucks go" },
  { kind: "materials", off: "Stop the materials", on: "Bring materials back" },
];

/**
 * The engineering chapter's scene: a business running by itself, which the
 * visitor can disrupt. The model and its drawing load when the scene nears
 * the screen, run only while it is on screen, and start as a still picture
 * for visitors who prefer reduced motion.
 */
export default function LivingBusiness({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const motionOK = useMotionOK();
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  /** The visitor's own choice, once they have made one. */
  const [choice, setChoice] = useState<boolean | null>(null);
  const [status, setStatus] = useState<Status>({ text: "", event: "", on: { materials: false, trucks: false, crowd: false } });
  const playing = choice ?? motionOK;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const nearby = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const onScreen = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    nearby.observe(el);
    onScreen.observe(el);
    return () => {
      nearby.disconnect();
      onScreen.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!near || !el) return;
    let cancelled = false;
    let tidy: (() => void) | undefined;
    import("./world").then(({ createWorld }) => {
      if (cancelled) return;
      const w = createWorld(el, getComputedStyle(el).fontFamily, setStatus);
      const root = document.documentElement;
      const theme = () => w.setDark(root.classList.contains("dark"));
      theme();
      const themes = new MutationObserver(theme);
      themes.observe(root, { attributes: true, attributeFilter: ["class"] });
      const sizes = new ResizeObserver(() => w.resize());
      sizes.observe(el);
      world.current = w;
      setReady(true);
      tidy = () => {
        w.pause();
        themes.disconnect();
        sizes.disconnect();
        world.current = null;
        setReady(false);
      };
    });
    return () => {
      cancelled = true;
      tidy?.();
    };
  }, [near]);

  useEffect(() => {
    if (!ready) return;
    if (seen && playing) world.current?.play();
    else world.current?.pause();
  }, [ready, seen, playing]);

  const disrupt = (kind: Disruption) => {
    world.current?.toggle(kind);
    setChoice(true); // Asking for something to happen is asking for it to move.
  };

  const button = "min-h-11 cursor-pointer rounded-full border px-4 text-sm transition active:scale-95 sm:px-5";
  return (
    <div className="relative flex flex-col lg:h-[clamp(46rem,100svh,60rem)] lg:justify-between">
      <canvas
        ref={canvas}
        role="img"
        aria-label="A small business seen from above. Materials reach a factory, crates go to a warehouse, trucks carry them to two shops, and the money from each sale reaches the accounts. When a shop runs out, its buyers queue until the next truck arrives."
        className={`order-2 h-[46rem] w-full [mask-image:linear-gradient(transparent,black_7%,black_96%,transparent)] transition-opacity duration-700 md:h-[32rem] lg:absolute lg:inset-0 lg:h-full ${ready ? "opacity-100" : "opacity-0"}`}
      />
      <div className="relative order-1 px-4 lg:pointer-events-none lg:px-20 lg:pt-28">{children}</div>
      <div className="relative order-3 flex flex-col gap-4 px-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-20 lg:pb-12">
        <p className="flex min-h-[5rem] max-w-[34rem] items-center tabular-nums sm:min-h-[3.25rem]">{status.text}</p>
        <p aria-live="polite" className="sr-only">
          {status.event}
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          {BUTTONS.map((b) => (
            <button
              key={b.kind}
              type="button"
              aria-pressed={status.on[b.kind]}
              onClick={() => disrupt(b.kind)}
              className={`${button} ${status.on[b.kind] ? "border-transparent bg-inverse text-inverse-foreground" : "border-border bg-card hover:bg-ghost"}`}
            >
              {status.on[b.kind] ? b.on : b.off}
            </button>
          ))}
          <button type="button" onClick={() => setChoice(!playing)} aria-label={playing ? "Pause the scene" : "Play the scene"} className={`${button} grid w-11 place-items-center border-border bg-card !px-0 hover:bg-ghost`}>
            {playing ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
