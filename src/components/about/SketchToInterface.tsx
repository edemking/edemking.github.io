"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A wireframe drawn as a sketch that settles into a working screen when
 * it scrolls into view: dashed outlines become filled panels, scribbles
 * become text and numbers. The switch replays it either way. Decorative,
 * so it is hidden from assistive technology; the statement beside it
 * carries the meaning.
 *
 * Never transition stroke-dasharray here: as the dashes shrink towards 0
 * the browser draws tens of thousands of them and the page freezes. Dashed
 * outlines thin or fade away at a fixed dash length instead.
 */
export default function SketchToInterface() {
  const ref = useRef<HTMLDivElement>(null);
  const [built, setBuilt] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || touched) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setBuilt(true), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [touched]);

  const t = "transition-[x,y,width,height,opacity,fill-opacity,stroke-width] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]";
  const box = (delay: number) => ({
    className: t,
    style: { transitionDelay: built ? `${delay}ms` : "0ms" },
    fill: "currentColor",
    stroke: "currentColor",
    strokeWidth: built ? 0 : 1.5,
    strokeDasharray: "6 6",
  });

  return (
    <div ref={ref}>
      <svg aria-hidden="true" viewBox="0 0 420 280" className="w-full text-white">
        {/* window */}
        {[false, true].map((solid) => (
          <rect
            key={String(solid)}
            x="4"
            y="4"
            width="412"
            height="272"
            rx="14"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray={solid ? undefined : "8 6"}
            className={t}
            style={{ opacity: solid === built ? 1 : 0 }}
          />
        ))}
        {/* sidebar */}
        <rect x="18" y="20" width="80" height="240" rx="8" {...box(0)} fillOpacity={built ? 0.08 : 0} />
        {[44, 70, 96, 122].map((y, i) => (
          <rect key={y} x="30" y={y} width={built ? 56 : 40 + i * 4} height="8" rx="4" {...box(80 + i * 40)} fillOpacity={built ? (i === 0 ? 0.9 : 0.35) : 0} />
        ))}
        {/* headline figure */}
        <rect x="114" y="20" width="140" height="70" rx="8" {...box(200)} fillOpacity={built ? 0.08 : 0} />
        <text x="128" y="70" className={t} style={{ opacity: built ? 1 : 0, transitionDelay: built ? "500ms" : "0ms" }} fill="currentColor" fontSize="26">
          GH₵436
        </text>
        <path d="M128 64c10-8 20 6 30-2s20 6 30-2 20 6 30-2" fill="none" stroke="currentColor" strokeWidth="1.5" className={t} style={{ opacity: built ? 0 : 0.7 }} />
        {/* status */}
        <rect x="266" y="20" width="136" height="70" rx="8" {...box(260)} fillOpacity={built ? 0.08 : 0} />
        <circle cx="290" cy="55" r="8" className={`${t} text-brand`} fill="currentColor" style={{ opacity: built ? 1 : 0, transitionDelay: built ? "560ms" : "0ms" }} />
        <circle cx="290" cy="55" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className={t} style={{ opacity: built ? 0 : 0.7 }} />
        <rect x="306" y="51" width="80" height="8" rx="4" {...box(600)} fillOpacity={built ? 0.6 : 0} />
        {/* chart */}
        <rect x="114" y="104" width="288" height="156" rx="8" {...box(320)} fillOpacity={built ? 0.08 : 0} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const h = [40, 62, 50, 84, 70, 96, 110][i];
          return (
            <rect
              key={i}
              x={138 + i * 36}
              y={built ? 244 - h : 236}
              width="20"
              height={built ? h : 8}
              rx="3"
              className={`${t} ${i === 6 ? "text-brand" : ""}`}
              style={{ transitionDelay: built ? `${420 + i * 50}ms` : "0ms" }}
              fill="currentColor"
              fillOpacity={built ? (i === 6 ? 1 : 0.45) : 0.2}
            />
          );
        })}
      </svg>
      <button
        type="button"
        role="switch"
        aria-checked={built}
        onClick={() => {
          setTouched(true);
          setBuilt((b) => !b);
        }}
        className="mt-5 inline-flex min-h-11 items-center gap-3 text-sm text-white/75 hover:text-white"
      >
        <span className={`relative h-6 w-10 rounded-full transition-colors ${built ? "bg-brand" : "bg-white/20"}`}>
          <span aria-hidden="true" className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${built ? "translate-x-4" : ""}`} />
        </span>
        {built ? "Software" : "Sketch"}
      </button>
    </div>
  );
}
