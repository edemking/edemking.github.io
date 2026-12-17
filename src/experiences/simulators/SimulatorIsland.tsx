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

const simulators = {
  gtd: dynamic(() => import("./GtdCompare"), { ssr: false, loading: () => <Poster label="comparison" /> }),
  modnod: dynamic(() => import("./ModnodCounter"), { ssr: false, loading: () => <Poster label="counter" /> }),
  flexaurine: dynamic(() => import("./FlexaurineJourney"), { ssr: false, loading: () => <Poster label="journey" /> }),
} satisfies Record<CaseStudy["simulator"], unknown>;

const labels: Record<CaseStudy["simulator"], string> = { gtd: "comparison", modnod: "counter", flexaurine: "journey" };

export default function SimulatorIsland({ kind }: { kind: CaseStudy["simulator"] }) {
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
