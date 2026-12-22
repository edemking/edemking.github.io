"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Droplets, Fuel, ReceiptText, Refrigerator, SprayCan, Wheat, type LucideIcon } from "lucide-react";
import { pillPrimary } from "./shared";

/*
 * The visitor sets a spending limit, then watches an assistant work through
 * a day of payments. One of them is small, looks ordinary and is not. A
 * scripted, local simulation: there is no AI service and nothing is sent.
 */
type Payment = { id: string; name: string; detail: string; amount: number; icon: LucideIcon; changed?: boolean };
const PAYMENTS: Payment[] = [
  { id: "rolls", name: "Till rolls", detail: "Usual supplier", amount: 60, icon: ReceiptText },
  { id: "water", name: "Bottled water", detail: "Usual supplier", amount: 480, icon: Droplets },
  { id: "fuel", name: "Van fuel", detail: "Usual station", amount: 350, icon: Fuel },
  { id: "flour", name: "Flour", detail: "Usual supplier, new bank account", amount: 290, icon: Wheat, changed: true },
  { id: "freezer", name: "A new freezer", detail: "New supplier", amount: 6200, icon: Refrigerator },
  { id: "cleaning", name: "Cleaning", detail: "Usual supplier", amount: 120, icon: SprayCan },
];
const SHOW_MS = 1150;
const cedis = (n: number) => `GH₵${n.toLocaleString("en-GB")}`;
const spring = { type: "spring", stiffness: 260, damping: 28 } as const;

export default function SetTheLimit() {
  const [limit, setLimit] = useState(500);
  const [watch, setWatch] = useState(false);
  const [phase, setPhase] = useState<"set" | "running" | "done">("set");
  const [at, setAt] = useState(0);
  const [runs, setRuns] = useState(0);
  const outcome = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setTimeout(() => {
      if (at < PAYMENTS.length - 1) return setAt(at + 1);
      setPhase("done");
      setAt(PAYMENTS.length);
      setRuns((n) => n + 1);
    }, SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [phase, at]);

  useEffect(() => {
    if (phase === "done") outcome.current?.focus({ preventScroll: true });
  }, [phase]);

  /** The rules as they were when this run started: the controls are locked while it runs. */
  const [rules, setRules] = useState({ limit, watch });
  const asks = (p: Payment) => p.amount > rules.limit || (rules.watch && !!p.changed);
  const handled = phase === "set" ? [] : PAYMENTS.slice(0, at);
  const current = phase === "running" ? PAYMENTS[at] : null;
  const trays = [
    { title: "Paid", items: handled.filter((p) => !asks(p)) },
    { title: "Waiting for you", items: handled.filter(asks) },
  ];

  const caught = asks(PAYMENTS.find((p) => p.changed)!);
  const ordinary = PAYMENTS.filter((p) => asks(p) && !p.changed && p.id !== "freezer").length;
  const verdict = !caught
    ? "GH₵290 just went to a bank account that changed this morning. It was under your limit, so nobody asked you. The amount was never the thing to watch."
    : ordinary > 0
      ? `It stopped the changed bank account. It also stopped you for ${ordinary} ordinary ${ordinary === 1 ? "payment" : "payments"}. After a week of that, I'd be pressing yes without reading.`
      : "Two questions in a whole day, and both were worth your time. Finding that line is the part that interests me.";

  const start = () => {
    setRules({ limit, watch });
    setAt(0);
    setPhase("running");
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-4 sm:p-6">
      <div className="flex min-h-[3.25rem] items-baseline justify-between gap-3 min-[380px]:min-h-0">
        <label htmlFor="agent-limit" className="min-[380px]:whitespace-nowrap sm:text-lg">
          Pay without asking, up to
        </label>
        <output htmlFor="agent-limit" className="text-2xl tabular-nums">
          {cedis(limit)}
        </output>
      </div>
      <input
        id="agent-limit"
        type="range"
        min={0}
        max={1000}
        step={50}
        value={limit}
        disabled={phase === "running"}
        aria-valuetext={cedis(limit)}
        onChange={(e) => setLimit(Number(e.target.value))}
        className="mt-2 h-11 w-full cursor-pointer accent-brand disabled:opacity-50"
      />
      <div className="flex min-h-[6.25rem] flex-col items-start justify-between gap-3 sm:min-h-11 sm:flex-row sm:items-center">
        {runs > 0 ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={watch} disabled={phase === "running"} onChange={(e) => setWatch(e.target.checked)} className="h-5 w-5 accent-brand" />
            Also ask if details change
          </label>
        ) : (
          <p className="flex min-h-11 items-center text-sm text-muted-foreground">An assistant is about to pay today&apos;s bills.</p>
        )}
        <button type="button" onClick={start} disabled={phase === "running"} className={pillPrimary}>
          {runs > 0 ? "Run the day again" : "Let it work"}
        </button>
      </div>

      {/* The payment in hand, then the verdict in the same place */}
      <div ref={outcome} tabIndex={-1} className="relative mt-4 grid h-44 place-items-center rounded-2xl bg-surface px-4 outline-none min-[380px]:h-40 sm:h-32 sm:px-6">
        {phase === "set" && <p className="text-center text-muted-foreground">Set your limit, then let it work.</p>}
          {current && (
            <motion.div
              key={current.id}
              layoutId={`payment-${current.id}`}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={spring}
              className="flex w-full max-w-sm items-center gap-4 rounded-2xl border border-border bg-card p-4"
            >
              <current.icon aria-hidden="true" strokeWidth={1.5} className="h-7 w-7 shrink-0 text-brand" />
              <span className="min-w-0 flex-1">
                <span className="block text-lg">{current.name}</span>
                <span className="block text-sm text-muted-foreground">{current.detail}</span>
              </span>
              <span className="text-lg tabular-nums">{cedis(current.amount)}</span>
            </motion.div>
          )}
        <p aria-live="polite" className="absolute inset-0 grid place-items-center px-4 sm:px-6 empty:hidden">
          {phase === "done" ? <span className="max-w-xl sm:text-lg">{verdict}</span> : null}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {trays.map((tray, i) => (
          <section key={tray.title} aria-label={tray.title} className={`min-h-[27.5rem] rounded-2xl min-[380px]:min-h-[23.5rem] border border-dashed p-2.5 sm:min-h-[20rem] sm:p-3 ${i ? "border-brand/60" : "border-border"}`}>
            <h3 className="flex justify-between gap-2 px-1 text-sm text-muted-foreground">
              {tray.title}
              <span className="tabular-nums">{tray.items.length}</span>
            </h3>
            <ul className="mt-2 space-y-1.5">
              {tray.items.map((p) => {
                const flag = phase === "done" && p.changed;
                return (
                  <motion.li
                    key={p.id}
                    layoutId={`payment-${p.id}`}
                    transition={spring}
                    className={`flex min-h-11 flex-wrap items-center justify-between gap-x-2 rounded-xl px-2.5 py-1.5 text-sm transition-colors ${flag ? "bg-[#f59e0b] text-black" : "bg-surface"}`}
                  >
                    <span>{p.name}</span>
                    <span className="tabular-nums">{cedis(p.amount)}</span>
                    {flag && <span className="w-full text-xs">New bank account</span>}
                  </motion.li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
