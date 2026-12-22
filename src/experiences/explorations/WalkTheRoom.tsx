"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { webglCapability } from "@/lib/device";
import { BED, DESK, DOOR, ROOM, WARDROBE, WINDOW, viewAt } from "./room";
import type { RoomScene } from "./roomScene";
import { pill, pillPrimary } from "./shared";

/*
 * A bedroom to rent, first as a floor plan and then as a place. The plan is
 * accurate; walking to the window shows what it leaves out. The 3D view is
 * loaded only when someone starts to walk. Where it cannot run, or motion
 * is not wanted, three still pictures of the same room stand in.
 */
const STILLS = [
  { until: 0.35, src: "/img/explore/room-door.webp", alt: "The bedroom from the door: a bed, a desk and a wardrobe" },
  { until: 0.85, src: "/img/explore/room-middle.webp", alt: "Halfway in, with the window coming into view past the wardrobe" },
  { until: 2, src: "/img/explore/room-window.webp", alt: "The window, filled by the brick wall of the building next door" },
];
const ARRIVED = 0.97;

/**
 * The plan, drawn from the same numbers as the room, in centimetres: Safari
 * draws strokes crooked when coordinates are as small as metres. `at` places
 * the walker.
 */
const cm = <T extends Record<string, number>>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100)])) as T;
const [room, door, pane, bed, wardrobe, desk] = [cm(ROOM), cm(DOOR), cm(WINDOW), cm(BED), cm(WARDROBE), cm(DESK)];

function Plan({ at, labels = false }: { at: number | null; labels?: boolean }) {
  const { w, d } = room;
  const view = at === null ? null : viewAt(at);
  const angle = view ? (Math.atan2(view.look[1] - view.stand[1], view.look[0] - view.stand[0]) * 180) / Math.PI : 0;
  const text = { fontSize: 20, fill: "currentColor", stroke: "none", textAnchor: "middle" as const };
  return (
    <svg
      viewBox={labels ? "-75 -30 560 535" : "-20 -20 400 480"}
      role={labels ? "img" : undefined}
      aria-label={labels ? "Floor plan of a bedroom, 3.6 by 4.4 metres, with a bed, a desk, a wardrobe and a window on the right" : undefined}
      aria-hidden={labels ? undefined : true}
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
    >
      <path strokeWidth={12} d={`M${door.from} ${d}H0V0H${w}V${pane.from}M${w} ${pane.to}V${d}H${door.to}`} />
      <path d={`M${w - 5} ${pane.from}V${pane.to}M${w + 5} ${pane.from}V${pane.to}`} className="stroke-brand dark:stroke-[var(--brand-ink)]" strokeWidth={4.5} />
      <path d={`M${door.from} ${d}V${d - 90}A90 90 0 0 1 ${door.to} ${d}`} opacity={0.5} />
      {[bed, wardrobe, desk].map((f, i) => (
        <rect key={i} x={f.x + 4} y={f.z} width={f.w - 8} height={f.d} rx={5} opacity={0.75} />
      ))}
      <path d={`M${bed.x + 60} ${bed.z}v${bed.d}`} opacity={0.75} />
      {labels && (
        <>
          <text {...text} x={130} y={100}>Double bed</text>
          <text {...text} transform={`translate(${wardrobe.x + 26} 290) rotate(90)`}>Wardrobe</text>
          <text {...text} transform="translate(34 298) rotate(-90)">Desk</text>
          <text {...text} transform={`translate(${w + 20} 115) rotate(90)`} className="fill-brand dark:fill-[var(--brand-ink)]">Window</text>
          <text {...text} x={w / 2} y={d + 42} opacity={0.7}>3.6 m</text>
          <text {...text} transform={`translate(-24 ${d / 2}) rotate(-90)`} opacity={0.7}>4.4 m</text>
        </>
      )}
      {view && (
        <g transform={`translate(${view.stand[0] * 100} ${view.stand[1] * 100}) rotate(${angle})`} stroke="none" className="fill-brand dark:fill-[var(--brand-ink)]">
          <path d="M0 0 150-85V85Z" opacity={0.3} />
          <circle r={17} />
        </g>
      )}
    </svg>
  );
}

export default function WalkTheRoom() {
  const [answer, setAnswer] = useState<"yes" | "unsure" | null>(null);
  const [at, setAt] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [stills, setStills] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<RoomScene | null>(null);
  const slider = useRef<HTMLInputElement>(null);
  const place = useRef(0);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const inside = answer !== null;

  useEffect(() => {
    if (!inside) return;
    slider.current?.focus({ preventScroll: true });
    if (!webglCapability().ok) return setStills(true);
    let gone = false;
    const onResize = () => scene.current?.resize();
    import("./roomScene")
      .then(({ createRoom }) => {
        if (gone || !canvas.current) return;
        scene.current = createRoom(canvas.current);
        scene.current.walkTo(place.current);
      })
      .catch(() => !gone && setStills(true));
    window.addEventListener("resize", onResize);
    return () => {
      gone = true;
      window.removeEventListener("resize", onResize);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [inside]);

  const walk = (t: number) => {
    const next = Math.min(1, Math.max(0, t));
    place.current = next;
    setAt(next);
    scene.current?.walkTo(next);
    if (next >= ARRIVED) setArrived(true);
  };
  const leave = () => {
    setAnswer(null);
    setArrived(false);
    setStills(false);
    walk(0);
    setArrived(false);
  };
  const still = STILLS.find((s) => at < s.until)!;

  return (
    <div className="rounded-3xl border border-border bg-card p-4 sm:p-6">
      <div className="relative h-[21rem] overflow-hidden rounded-2xl bg-surface sm:h-[24rem]">
        {!inside ? (
          <div className="h-full p-3 sm:p-5">
            <Plan at={null} labels />
          </div>
        ) : (
          <>
            {stills ? (
              <Image key={still.src} src={still.src} alt={still.alt} fill unoptimized sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
            ) : (
              <canvas
                ref={canvas}
                role="img"
                aria-label={arrived ? STILLS[2].alt : "The bedroom, seen from where you are standing"}
                className="h-full w-full cursor-ew-resize touch-pan-y"
                onPointerDown={(e) => {
                  drag.current = { x: e.clientX, from: at };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => drag.current && walk(drag.current.from + ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 1.3)}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              />
            )}
            <div className="pointer-events-none absolute top-3 left-3 h-28 w-24 rounded-xl bg-card/90 p-2 sm:h-36 sm:w-32">
              <Plan at={at} />
            </div>
          </>
        )}
      </div>

      <div className="mt-4 flex min-h-[13.5rem] flex-col sm:min-h-[9.5rem]">
        {!inside ? (
          <>
            <p className="text-lg">A bedroom to rent. Room for a double bed, a desk, and a good-sized window. Would you take it?</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => setAnswer("yes")} className={pillPrimary}>
                I&apos;d take it
              </button>
              <button type="button" onClick={() => setAnswer("unsure")} className={pill}>
                Not from a plan
              </button>
            </div>
          </>
        ) : (
          <>
            <label htmlFor="room-walk" className={arrived ? "sr-only" : "text-lg"}>
              {answer === "yes" ? "Before you sign, walk over to the window." : "Then come in. Walk over to the window."}
            </label>
            <input
              ref={slider}
              id="room-walk"
              type="range"
              min={0}
              max={100}
              value={Math.round(at * 100)}
              aria-valuetext={at < 0.35 ? "At the door" : at < ARRIVED ? "Walking in" : "At the window"}
              onChange={(e) => walk(Number(e.target.value) / 100)}
              className="h-11 w-full cursor-pointer accent-brand"
            />
            <div aria-live="polite" className="empty:hidden">
              {arrived && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <p className="max-w-md text-lg">The plan was right: there is a window. It just couldn&apos;t tell you what you&apos;d wake up to.</p>
                  <button type="button" onClick={leave} className={`${pill} shrink-0 self-start sm:self-auto`}>
                    Start again
                    <RotateCcw aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
