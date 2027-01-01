"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, LoaderCircle, Pause, Play } from "lucide-react";
import { useMotionOK } from "@/components/providers/MotionProvider";
import type { Crates } from "@/experiences/build/crates";
import { displaySerif } from "@/lib/fonts";
import type { AboutContent } from "@/content/types";

type Knock = "ready" | "working" | "done";

/**
 * What David can be hired for, chosen by the problem rather than the service.
 * One set of crates builds the answer. The crates load when the section comes
 * near, run only while it is on screen, and simply appear in place for
 * visitors who prefer reduced motion.
 */
export default function WhatIBuild({ items }: { items: AboutContent["capabilities"] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const crates = useRef<Crates | null>(null);
  const motionOK = useMotionOK();
  const [active, setActive] = useState(items[0].id);
  const activeRef = useRef(active);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [ready, setReady] = useState(false);
  /** The visitor's own choice, once they have made one. */
  const [choice, setChoice] = useState<boolean | null>(null);
  const [knock, setKnock] = useState<Knock>("ready");
  const playing = choice ?? motionOK;
  const item = items.find((i) => i.id === active) ?? items[0];

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const nearby = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const onScreen = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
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
    import("@/experiences/build/crates").then(({ createCrates }) => {
      if (cancelled) return;
      const c = createCrates(el, activeRef.current, () => setKnock("done"));
      const root = document.documentElement;
      const theme = () => c.setDark(root.classList.contains("dark"));
      theme();
      const themes = new MutationObserver(theme);
      themes.observe(root, { attributes: true, attributeFilter: ["class"] });
      const sizes = new ResizeObserver(() => c.resize());
      sizes.observe(el);
      crates.current = c;
      setReady(true);
      tidy = () => {
        c.pause();
        themes.disconnect();
        sizes.disconnect();
        crates.current = null;
        setReady(false);
      };
    });
    return () => {
      cancelled = true;
      tidy?.();
    };
  }, [near]);

  useEffect(() => {
    activeRef.current = active;
    const c = crates.current;
    if (!ready || !c) return;
    c.show(active);
    if (!playing) {
      c.pause();
      c.place();
    } else if (seen) c.play();
    else c.pause();
  }, [active, ready, seen, playing]);

  useEffect(() => {
    if (knock !== "done") return;
    const timer = setTimeout(() => setKnock("ready"), 1800);
    return () => clearTimeout(timer);
  }, [knock]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = items[(i + move + items.length) % items.length];
    setActive(next.id);
    document.getElementById(`build-tab-${next.id}`)?.focus();
  };

  const poke = (e: React.PointerEvent<HTMLCanvasElement>, force: number) => {
    if (!playing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    crates.current?.poke(e.clientX - rect.left, e.clientY - rect.top, force);
  };

  const knockOver = () => {
    if (knock !== "ready" || !crates.current) return;
    setChoice(true); // Asking for something to happen is asking for it to move.
    setKnock("working");
    crates.current.knock();
  };

  const button = "min-h-11 cursor-pointer rounded-full border border-border bg-card text-sm transition hover:bg-ghost active:scale-95";
  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <div role="tablist" aria-label="What I can help you build" aria-orientation="vertical" className="border-b border-foreground/20 lg:col-span-5">
        {items.map((it, i) => {
          const on = it.id === active;
          return (
            <button
              key={it.id}
              id={`build-tab-${it.id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`build-panel-${it.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(it.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`block w-full cursor-pointer border-t border-foreground/20 py-3.5 text-left transition-colors active:text-brand lg:py-5 ${displaySerif.className} text-2xl leading-tight lg:text-3xl ${on ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <span className={`flex items-center gap-3 transition-transform duration-300 ${on ? "" : "-translate-x-[1.375rem]"}`}>
                <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br from-brand to-brand-end transition ${on ? "" : "scale-0"}`} />
                {it.need}
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-w-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
        <canvas
          ref={canvas}
          role="img"
          aria-label={item.picture}
          onPointerDown={(e) => poke(e, 9)}
          onPointerMove={(e) => e.pointerType === "mouse" && poke(e, 0.55)}
          className={`h-[19rem] w-full cursor-pointer transition-opacity duration-500 sm:h-[26rem] lg:h-[34rem] ${ready ? "opacity-100" : "opacity-0"}`}
        />
        <div className="mt-2 flex justify-center gap-2">
          <button
            type="button"
            onClick={knockOver}
            aria-disabled={knock !== "ready"}
            className={`${button} inline-flex w-44 items-center justify-center gap-2 ${knock === "ready" ? "" : "!cursor-default"}`}
          >
            {knock === "working" && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
            {knock === "done" && <Check aria-hidden="true" className="h-4 w-4 text-brand" />}
            <span aria-live="polite">{{ ready: "Knock it over", working: "Rebuilding", done: "Good as new" }[knock]}</span>
          </button>
          <button type="button" onClick={() => setChoice(!playing)} aria-label={playing ? "Pause the crates" : "Play the crates"} className={`${button} grid w-11 place-items-center`}>
            {playing ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Every answer shares one cell, so choosing another never moves the page. */}
      <div className="grid lg:col-span-5">
        {items.map((it) => (
          <div
            key={it.id}
            id={`build-panel-${it.id}`}
            role="tabpanel"
            aria-labelledby={`build-tab-${it.id}`}
            className={`col-start-1 row-start-1 transition-opacity duration-300 ${it.id === active ? "" : "invisible opacity-0"}`}
          >
            <h3 className="text-xl">{it.title}</h3>
            <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">{it.body}</p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
              <Link href={it.link.href} className="group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-lg transition-colors hover:border-brand hover:text-brand">
                See {it.link.label}
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#contact" className="border-b border-foreground/30 pb-1 text-lg transition-colors hover:border-brand hover:text-brand">
                Tell me about yours
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
