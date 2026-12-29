"use client";

/**
 * Loading contract for the case-study simulators: a static poster first,
 * then the simulator's own chunk once it nears the screen. Each simulator
 * is a separate chunk, so a case study only downloads its own.
 */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { CaseStudy } from "@/content/types";

const Poster = ({ label }: { label: string }) => (
  <div className="grid min-h-[24rem] place-items-center rounded-3xl border border-dashed border-border bg-surface-soft p-6 text-center">
    <p className="text-muted-foreground">Loading the {label} demo…</p>
  </div>
);

type Kind = CaseStudy["simulator"] | "sale";

const simulators = {
  gtd: dynamic(() => import("./GtdCompare"), { ssr: false, loading: () => <Poster label="comparison" /> }),
  modnod: dynamic(() => import("./ModnodCounter"), { ssr: false, loading: () => <Poster label="counter" /> }),
  flexaurine: dynamic(() => import("./FlexaurineJourney"), { ssr: false, loading: () => <Poster label="journey" /> }),
  claims: dynamic(() => import("./ClaimsMap"), { ssr: false, loading: () => <Poster label="map" /> }),
  "which-side": dynamic(() => import("./WhichSideViews"), { ssr: false, loading: () => <Poster label="plot" /> }),
  sale: dynamic(() => import("./BreakTheSale"), { ssr: false, loading: () => <Poster label="sale" /> }),
} satisfies Record<Kind, unknown>;

const labels: Record<Kind, string> = { gtd: "comparison", modnod: "counter", flexaurine: "journey", claims: "map", "which-side": "plot", sale: "sale" };

export default function SimulatorIsland({ kind }: { kind: Kind }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 400) return setVisible(true);
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const Simulator = simulators[kind];
  return (
    <div ref={ref} className="not-prose mt-8">
      {visible ? <Simulator /> : <Poster label={labels[kind]} />}
    </div>
  );
}
