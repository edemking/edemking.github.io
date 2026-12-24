"use client";

import { useEffect, useRef, useState } from "react";

const PRODUCTS = [
  ["Sobolo 1L", "GH₵18"],
  ["Shito, hot", "GH₵28"],
  ["Groundnuts", "GH₵12"],
  ["Ginger drink", "GH₵7"],
  ["Lemongrass tea", "GH₵16"],
  ["Prekese", "GH₵15"],
];
const CART = [
  ["2 × Sobolo", "36"],
  ["1 × Shito", "28"],
  ["2 × Groundnuts", "24"],
];

/**
 * A sketch of the ModNod counter that settles into the working screen when
 * it scrolls into view. The switch replays it either way. Decorative, so it
 * is hidden from assistive technology.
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

  const label = (delay: number) => ({
    className: t,
    fill: "currentColor",
    style: { opacity: built ? 1 : 0, transitionDelay: built ? `${delay}ms` : "0ms" },
  });
  const scribble = { className: t, fill: "none", stroke: "currentColor", strokeWidth: 1.5, style: { opacity: built ? 0 : 0.7 } };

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
        {/* products */}
        {PRODUCTS.map(([name, price], i) => {
          const x = 18 + (i % 2) * 116;
          const y = 20 + Math.floor(i / 2) * 82;
          return (
            <g key={name}>
              <rect x={x} y={y} width="106" height="72" rx="8" {...box(i * 60)} fillOpacity={built ? 0.08 : 0} />
              <text x={x + 12} y={y + 24} {...label(300 + i * 60)} fontSize="11">
                {name}
              </text>
              <text x={x + 12} y={y + 54} {...label(340 + i * 60)} fontSize="15">
                {price}
              </text>
              <path d={`M${x + 12} ${y + 24}c8-7 16 5 24-2s16 5 24-2`} {...scribble} />
              <path d={`M${x + 12} ${y + 50}h28`} {...scribble} />
            </g>
          );
        })}
        {/* cart */}
        <rect x="252" y="20" width="150" height="236" rx="8" {...box(260)} fillOpacity={built ? 0.08 : 0} />
        {CART.map(([name, amount], i) => (
          <g key={name}>
            <text x="264" y={46 + i * 24} {...label(560 + i * 80)} fontSize="11">
              {name}
            </text>
            <text x="390" y={46 + i * 24} textAnchor="end" {...label(560 + i * 80)} fontSize="11">
              {amount}
            </text>
            <path d={`M264 ${44 + i * 24}h${70 + i * 12}`} {...scribble} />
          </g>
        ))}
        {["Cash", "MoMo"].map((name, i) => (
          <g key={name}>
            <rect
              x={264 + i * 65}
              y="126"
              width="61"
              height="28"
              rx="6"
              {...box(700)}
              className={`${t} ${i === 1 && built ? "text-brand" : ""}`}
              fillOpacity={built ? (i === 1 ? 1 : 0.16) : 0}
            />
            <text x={294.5 + i * 65} y="144" textAnchor="middle" {...label(760)} fontSize="11">
              {name}
            </text>
          </g>
        ))}
        <text x="264" y="186" {...label(820)} fontSize="11">
          Amount due
        </text>
        <text x="264" y="212" {...label(820)} fontSize="24">
          GH₵88
        </text>
        <path d="M264 206c10-8 20 6 30-2s20 6 30-2 20 6 30-2" {...scribble} />
        <rect x="264" y="224" width="126" height="22" rx="11" {...box(900)} fillOpacity={built ? 0.9 : 0} />
        <text x="327" y="239" textAnchor="middle" {...label(960)} fill="#0b0b0c" fontSize="11">
          Complete sale
        </text>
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
