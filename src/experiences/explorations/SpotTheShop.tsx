"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { pill, pillPrimary } from "./shared";

/*
 * One question asked on two screens: which shop runs out first? The first
 * screen is a tidy table that leaves the working out to the reader. The
 * second has done it for them. The visitor's own two times make the point.
 * Shops and figures are invented.
 */
const SHOPS = ["Osu", "Tema", "Madina", "Adenta", "Kaneshie", "Spintex", "Labone", "Achimota"];
/** [crates left, sold a day]. The shop with the fewest crates is not the answer. */
const TABLE: [number, number][] = [[48, 12], [90, 30], [64, 40], [12, 2], [35, 7], [70, 20], [18, 6], [55, 11]];
/** Days left, the next morning. */
const DAYS = [5, 3, 6, 4, 4, 6, 1, 5];
const GIVE_UP_AFTER = 15;

type Phase = "ready" | "table" | "between" | "picture" | "result";
type Time = { seconds: number; gaveUp?: boolean };

const lasts = ([left, sold]: [number, number]) => left / sold;
const days = (n: number) => `${Number(n.toFixed(1))} ${n === 1 ? "day" : "days"}`;

function Crate({ y, soon }: { y: number; soon: boolean }) {
  return (
    <g transform={`translate(24 ${y})`} className={soon ? "text-[#f59e0b]" : "text-brand"} fill="currentColor">
      <path d="M0 0 17 8.5 0 17-17 8.5Z" opacity="0.62" />
      <path d="M-17 8.5 0 17V32L-17 23.5Z" />
      <path d="M17 8.5 0 17V32L17 23.5Z" opacity="0.8" />
    </g>
  );
}

export default function SpotTheShop() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [turn, setTurn] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [stuck, setStuck] = useState(false);
  const [times, setTimes] = useState<Time[]>([]);
  const clock = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const started = useRef(0);
  const timing = phase === "table" || phase === "picture";

  useEffect(() => {
    if (!timing) return;
    started.current = performance.now();
    let frame = 0;
    const tick = () => {
      const s = (performance.now() - started.current) / 1000;
      if (clock.current) clock.current.textContent = s.toFixed(1);
      if (s > GIVE_UP_AFTER) setStuck(true);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [timing, phase]);

  // The answers move to different shops on each go, so nobody can learn them.
  const at = (i: number, shift: number) => (i + turn * 3 + shift) % SHOPS.length;
  const table = SHOPS.map((shop, i) => ({ shop, row: TABLE[at(i, 0)] }));
  const picture = SHOPS.map((shop, i) => ({ shop, left: DAYS[at(i, 0)] }));

  const go = (next: Phase) => {
    setWrong(null);
    setStuck(false);
    setPhase(next);
    card.current?.focus({ preventScroll: true });
  };
  const finish = (gaveUp = false) => {
    const time = { seconds: (performance.now() - started.current) / 1000, gaveUp };
    setTimes((all) => [...all, time]);
    go(phase === "table" ? "between" : "result");
  };
  const choose = (shop: string, left: number) => {
    if (left < 2) finish();
    else setWrong(`${shop} lasts ${days(left)}. One shop runs out sooner.`);
  };

  const [first, second] = times;
  const longest = Math.max(1, ...times.map((t) => t.seconds));

  return (
    <div ref={card} tabIndex={-1} role="group" aria-label="Find the shop that runs out first" className="flex h-[35rem] flex-col rounded-3xl border border-border bg-card p-4 outline-none sm:h-[34rem] sm:p-6">
      {timing && (
        <>
          <div className="flex items-start justify-between gap-4">
            <p className="text-lg">Which shop runs out first?</p>
            <p aria-hidden="true" className="text-lg tabular-nums text-brand">
              <span ref={clock}>0.0</span>s
            </p>
          </div>
          {phase === "table" ? (
            <div className="mt-3 flex-1">
              <div aria-hidden="true" className="grid grid-cols-3 px-3 pb-1.5 text-sm text-muted-foreground">
                <span>Shop</span>
                <span className="text-right">Crates left</span>
                <span className="text-right">Sold a day</span>
              </div>
              {table.map(({ shop, row }) => (
                <button
                  key={shop}
                  type="button"
                  aria-label={`${shop}, ${row[0]} crates left, ${row[1]} sold a day`}
                  onClick={() => choose(shop, lasts(row))}
                  className="grid h-11 w-full cursor-pointer grid-cols-3 items-center border-t border-border px-3 text-left transition-colors hover:bg-surface"
                >
                  <span>{shop}</span>
                  <span className="text-right tabular-nums">{row[0]}</span>
                  <span className="text-right tabular-nums">{row[1]}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-3 grid flex-1 grid-cols-4 content-center gap-1 sm:grid-cols-8">
              {picture.map(({ shop, left }, i) => {
                const soon = left < 2;
                return (
                  <button
                    key={shop}
                    type="button"
                    aria-label={`${shop}, ${soon ? "runs out tomorrow" : `${days(left)} left`}`}
                    onClick={() => choose(shop, left)}
                    className={`cursor-pointer rounded-2xl pt-1 pb-3 text-center transition-colors hover:bg-surface sm:pt-4 ${soon ? "bg-[#f59e0b]/15" : ""}`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 48 124" className="mx-auto h-[7.5rem] sm:h-52">
                      {Array.from({ length: left }, (_, k) => (
                        <motion.g key={k} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25, delay: i * 0.015 + k * 0.03 }}>
                          <Crate y={90 - k * 17} soon={soon} />
                        </motion.g>
                      ))}
                    </svg>
                    <span className="block text-sm">{shop}</span>
                    <span className={`block text-xs ${soon ? "" : "text-muted-foreground"}`}>{soon ? "Tomorrow" : days(left)}</span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex min-h-11 items-center justify-between gap-4 pt-2">
            <p role="status" className="text-sm text-muted-foreground">
              {wrong}
            </p>
            {stuck && (
              <button type="button" onClick={() => finish(true)} className={`${pill} shrink-0`}>
                Move on
              </button>
            )}
          </div>
        </>
      )}

      {phase === "ready" && (
        <div className="m-auto max-w-sm text-center">
          <p className="text-2xl">Eight shops sell the same water. Find the one that runs out first.</p>
          <p className="mt-3 text-muted-foreground">You&apos;ll do it twice, on two different screens. I&apos;ll time you.</p>
          <button type="button" onClick={() => go("table")} className={`${pillPrimary} mt-7`}>
            Start the clock
          </button>
        </div>
      )}

      {phase === "between" && first && (
        <div className="m-auto max-w-sm text-center" aria-live="polite">
          <p className="text-5xl tabular-nums">{first.seconds.toFixed(1)}s</p>
          <p className="mt-4 text-2xl">{first.gaveUp ? "You had better things to do. So does a shop manager." : "You found it, by doing the maths yourself."}</p>
          <p className="mt-3 text-muted-foreground">It&apos;s the next morning. Same shops, same question.</p>
          <button type="button" onClick={() => go("picture")} className={`${pillPrimary} mt-7`}>
            Second screen
          </button>
        </div>
      )}

      {phase === "result" && first && second && (
        <div className="my-auto" aria-live="polite">
          {[
            { label: "Reading the numbers", time: first, bar: "bg-muted-foreground/50" },
            { label: "Seeing the answer", time: second, bar: "bg-gradient-to-r from-brand to-brand-soft-end" },
          ].map(({ label, time, bar }, i) => (
            <div key={label} className="mb-7">
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-muted-foreground">{label}</span>
                <span className="text-3xl tabular-nums">{time.seconds.toFixed(1)}s</span>
              </p>
              <motion.div
                className={`mt-2 h-4 origin-left rounded-full ${bar}`}
                style={{ width: `${Math.max(3, (time.seconds / longest) * 100)}%` }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          ))}
          <p className="max-w-lg text-lg">
            {second.seconds < first.seconds
              ? "Same shops, same question. The second screen had already done the division, so all you had to do was decide."
              : "You were quicker on the first one, which I didn't expect. It's why I'd rather watch people use a screen than trust my own opinion of it."}
          </p>
          <button
            type="button"
            onClick={() => {
              setTimes([]);
              setTurn(turn + 1);
              go("ready");
            }}
            className={`${pill} mt-6`}
          >
            Start again
            <RotateCcw aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
