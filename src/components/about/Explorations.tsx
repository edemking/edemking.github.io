"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { displaySerif } from "@/lib/fonts";
import type { AboutContent } from "@/content/types";

const Loading = () => <div className="h-[34rem] rounded-3xl border border-border bg-card" />;

/** One small thing to do for each question. Each is its own chunk, loaded when its tab opens. */
const DEMOS = {
  hci: dynamic(() => import("@/experiences/explorations/SpotTheShop"), { loading: Loading }),
  immersive: dynamic(() => import("@/experiences/explorations/WalkTheRoom"), { loading: Loading }),
  agency: dynamic(() => import("@/experiences/explorations/SetTheLimit"), { loading: Loading }),
};

/**
 * Three questions David is exploring, as tabs. Each comes with something to
 * try, so the visitor runs into the question before reading about it.
 */
export default function Explorations({ items }: { items: AboutContent["exploring"] }) {
  const [active, setActive] = useState(items[0].id);
  const item = items.find((i) => i.id === active) ?? items[0];
  const Demo = DEMOS[item.id];

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const target = items[(next + items.length) % items.length];
    setActive(target.id);
    document.getElementById(`explore-tab-${target.id}`)?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="What I'm exploring" className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
        {items.map((it, i) => {
          const on = it.id === active;
          return (
            <button
              key={it.id}
              id={`explore-tab-${it.id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`explore-panel-${it.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(it.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`flex items-baseline gap-3 p-5 text-left transition-colors ${on ? "bg-inverse text-inverse-foreground" : "bg-background hover:bg-surface"}`}
            >
              <span className={`text-sm tabular-nums ${on ? "" : "text-brand"}`}>0{i + 1}</span>
              <span className="text-lg">{it.title}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`explore-panel-${item.id}`}
        role="tabpanel"
        aria-labelledby={`explore-tab-${item.id}`}
        className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-5">
          <p className={`${displaySerif.className} text-3xl leading-tight lg:text-4xl`}>{item.question}</p>
          <p className="mt-6 max-w-[46ch] text-lg text-muted-foreground">{item.invitation}</p>
          {item.links && (
            <ul className="mt-6 space-y-3">
              {item.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-lg transition-colors hover:border-brand hover:text-brand">
                    {l.label}
                    <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="min-w-0 lg:col-span-7">
          <Demo />
        </div>
      </div>
    </div>
  );
}
