"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, RotateCcw, Unplug, X } from "lucide-react";
import { useMotionOK } from "@/components/providers/MotionProvider";

/*
 * Three ways to break a sale, done by the visitor to two tills at once: one
 * with no protection, and one that behaves as ModNod's counter does.
 *
 * The right-hand column models ModNod's checkout (SaleService):
 *  - each basket carries a key, so a repeat is refused;
 *  - a sale is one database transaction, so it is saved whole or not at all;
 *  - the product is locked before its stock is checked, and under the default
 *    (strict) stock setting an item that is gone cannot be sold.
 * The two quoted messages are ModNod's own. All goods and figures are invented.
 */
type Books = { items: number; money: number; receipts: number };
type AttemptId = "twice" | "plug" | "last";
type Phase = "ready" | "going" | "cut" | "done";

const NOTHING: Books = { items: 0, money: 0, receipts: 0 };
/** 2 packets at GH₵6 and 4 bottles at GH₵3. */
const BASKET: Books = { items: 6, money: 24, receipts: 1 };
/** The last packet on the shelf. */
const PACKET: Books = { items: 1, money: 6, receipts: 1 };
const times = (b: Books, n: number): Books => ({ items: b.items * n, money: b.money * n, receipts: b.receipts * n });

const ATTEMPTS: { id: AttemptId; title: string; ask: string }[] = [
  { id: "twice", title: "Pay twice", ask: "The network is slow today. Press Pay, and when nothing happens, press it again." },
  { id: "plug", title: "Pull the plug", ask: "Press Pay, then pull the plug before the sale finishes saving." },
  { id: "last", title: "Sell the last one twice", ask: "One packet left, and a customer at each till. Sell it to both of them." },
];

/** How long the slow network takes, and when each record is written while a sale saves. */
const SLOW_MS = 2800;
const WRITES_MS = [500, 2000, 4200];

const ROWS: { key: keyof Books; label: string }[] = [
  { key: "items", label: "Items off the shelf" },
  { key: "money", label: "Money taken" },
  { key: "receipts", label: "Receipts" },
];
const show = (key: keyof Books, n: number) => (key === "money" ? `GH₵${n}` : String(n));

const button = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3.5 py-2.5 text-sm whitespace-nowrap transition min-[380px]:px-5 active:scale-95";
const solid = `${button} bg-inverse text-inverse-foreground hover:bg-brand hover:text-white`;
const quiet = `${button} border border-border hover:bg-ghost`;
const spent = "aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:active:scale-100";

export default function BreakTheSale() {
  const motionOK = useMotionOK();
  const [id, setId] = useState<AttemptId>("twice");
  const [phase, setPhase] = useState<Phase>("ready");
  const [taps, setTaps] = useState(0);
  /** Records the unprotected till has written so far in the plug attempt. */
  const [written, setWritten] = useState(0);
  const [sold, setSold] = useState<number[]>([]);
  const [tried, setTried] = useState<AttemptId[]>([]);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));

  const start = (next: AttemptId) => {
    clear();
    setId(next);
    setPhase("ready");
    setTaps(0);
    setWritten(0);
    setSold([]);
  };
  const count = () => setTried((all) => (all.includes(id) ? all : [...all, id]));

  const pay = () => {
    if (id === "twice") {
      if (phase === "done") return;
      setTaps((n) => n + 1);
      if (taps === 1) count();
      if (phase === "ready") {
        setPhase("going");
        later(SLOW_MS, () => setPhase("done"));
      }
    } else if (phase === "ready") {
      setPhase("going");
      WRITES_MS.forEach((ms, i) => later(ms, () => setWritten(i + 1)));
      later(WRITES_MS[2], () => setPhase("done"));
    } else if (phase === "cut") {
      setPhase("done");
    }
  };
  const pull = () => {
    if (phase !== "going" || written === 0) return;
    clear();
    setPhase("cut");
    count();
  };
  const sell = (till: number) => {
    if (sold.includes(till)) return;
    const next = [...sold, till];
    setSold(next);
    setPhase(next.length === 2 ? "done" : "going");
    if (next.length === 2) count();
  };

  /** Whether this run actually tested anything: patient visitors break nothing. */
  const tested = id === "twice" ? taps > 1 : id === "plug" ? tried.includes("plug") && written < 3 : true;

  // The two sets of books, and what they ought to say.
  let truth = NOTHING;
  let careless = NOTHING;
  let guarded = NOTHING;
  if (id === "twice" && phase === "done") {
    truth = guarded = BASKET;
    careless = times(BASKET, taps);
  } else if (id === "plug") {
    const half: Books = { items: written > 0 ? 6 : 0, money: written > 1 ? 24 : 0, receipts: written > 2 ? 1 : 0 };
    careless = half;
    if (phase === "done") {
      truth = guarded = BASKET;
      if (written < 3) careless = { items: half.items + 6, money: half.money + 24, receipts: 1 };
    }
  } else if (id === "last" && phase === "done") {
    truth = guarded = PACKET;
    careless = times(PACKET, 2);
  }
  const judged = phase === "done" || phase === "cut";
  const fine = ROWS.every((r) => careless[r.key] === truth[r.key]);

  const attempt = ATTEMPTS.find((a) => a.id === id)!;
  const next = ATTEMPTS.find((a) => !tried.includes(a.id) && a.id !== id);
  const complete = tried.length === ATTEMPTS.length;

  let message = attempt.ask;
  if (id === "twice") {
    if (phase === "going") message = taps === 1 ? "Connecting… is it stuck?" : `Pressed ${taps} times. Still connecting…`;
    if (phase === "done")
      message = tested
        ? `One customer, one basket, ${taps} presses. One till charged them ${taps === 2 ? "twice" : `${taps} times`}. The other answered “Sale already in progress.”`
        : "You waited, so nothing went wrong. At a busy counter, people press again. Try it.";
  } else if (id === "plug") {
    if (phase === "going") message = "Saving the sale… pull the plug now.";
    if (phase === "cut")
      message =
        written === 1
          ? "The sale never finished. One till has already taken the goods off the shelf, with no money to show for it. The other undid everything and kept the basket."
          : "The sale never finished. One till took the goods and the money, but there is no receipt to prove it. The other undid everything and kept the basket.";
    if (phase === "done")
      message = tested ? "The customer paid once, on the second try. One till is now wrong for good, and somebody will be looking for the difference tonight." : "You let it finish, so both are right. Pull the plug sooner.";
  } else {
    if (phase === "going") message = `Till ${sold[0] === 0 ? "A" : "B"} says there is one left. So does till ${sold[0] === 0 ? "B" : "A"}. Quick, sell it there too.`;
    if (phase === "done")
      message = `One till sold a packet that does not exist. The other told the second customer before they paid: “Insufficient stock for Plantain chips 100 g. Available: 0”`;
  }

  return (
    <div className="rounded-3xl border border-border bg-surface-soft p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl">Try to break this sale</h3>
        <span className="rounded-full bg-[#ffe27a] px-3 py-1 text-xs font-bold uppercase text-black">Fictional data</span>
      </div>

      <div role="group" aria-label="Ways to break it" className="mt-5 grid gap-2 sm:grid-cols-3">
        {ATTEMPTS.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={a.id === id}
            onClick={() => start(a.id)}
            className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${
              a.id === id ? "bg-inverse text-inverse-foreground" : "bg-card hover:bg-ghost"
            }`}
          >
            {a.title}
            {tried.includes(a.id) && (
              <>
                <Check aria-hidden="true" strokeWidth={2.5} className="h-4 w-4 shrink-0" />
                <span className="sr-only">(tried)</span>
              </>
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <p className="text-sm">
            <span className="block text-muted-foreground">{id === "last" ? "Plantain chips 100 g" : "2 plantain chips, 4 bottled water"}</span>
            <span className="mt-1 block text-2xl tabular-nums">{id === "last" ? "GH₵6" : "GH₵24"}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {id === "last" ? (
              [0, 1].map((till) => (
                <button key={till} type="button" aria-disabled={sold.includes(till)} onClick={() => sell(till)} className={`${solid} ${spent}`}>
                  Sell at till {till === 0 ? "A" : "B"}
                </button>
              ))
            ) : (
              <>
                <button
                  type="button"
                  aria-disabled={phase === "done" || (id === "plug" && phase === "going")}
                  onClick={pay}
                  className={`${solid} ${spent} min-w-20 sm:min-w-28`}
                >
                  {id === "plug" && phase === "cut" ? "Reconnect and pay again" : "Pay"}
                </button>
                {id === "plug" && phase !== "cut" && (
                  <button
                    type="button"
                    aria-disabled={phase !== "going" || written === 0}
                    onClick={pull}
                    className={`${button} ${spent} border border-destructive text-destructive hover:bg-ghost`}
                  >
                    <Unplug aria-hidden="true" className="hidden h-4 w-4 min-[380px]:block" />
                    Pull the plug
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        <p aria-live="polite" className="mt-4 min-h-[9rem] max-w-[62ch] text-base sm:min-h-[4.5rem]">
          {message}
        </p>
      </div>

      <table className="mt-4 w-full table-fixed border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">What each till has recorded</caption>
        <thead>
          <tr className="align-bottom text-muted-foreground">
            <th scope="col" className="w-[32%] pb-2 pr-2 font-normal">
              The books say
            </th>
            <th scope="col" className="px-3 pb-2 font-normal sm:px-4">
              No protection
            </th>
            <th scope="col" className="px-3 pb-2 font-normal sm:px-4">
              ModNod&apos;s way
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => {
            const wrong = judged && careless[r.key] !== truth[r.key];
            return (
              <tr key={r.key}>
                <th scope="row" className="border-t border-border py-3 pr-2 font-normal">
                  {r.label}
                </th>
                {[careless, guarded].map((b, i) => (
                  <td key={i} className={`h-[4.25rem] border-t border-border px-3 py-2 text-lg leading-tight sm:h-auto sm:py-3 sm:leading-normal tabular-nums sm:px-4 ${i === 1 ? "bg-card" : ""} ${i === 0 && wrong ? "text-destructive" : ""}`}>
                    <motion.span
                      key={b[r.key]}
                      className="inline-block origin-left"
                      initial={motionOK && b[r.key] > 0 ? { scale: 1.35 } : false}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 20 }}
                    >
                      {show(r.key, b[r.key])}
                    </motion.span>
                    {i === 0 && wrong && " "}
                    {i === 0 && wrong && <span className="block text-xs whitespace-nowrap sm:ml-1 sm:inline-block">should be {show(r.key, truth[r.key])}</span>}
                  </td>
                ))}
              </tr>
            );
          })}
          <tr>
            <th scope="row" className="border-t border-border py-3 pr-2 font-normal">
              Are they right?
            </th>
            {[fine, true].map((ok, i) => (
              <td key={i} className={`h-14 border-t border-border px-3 py-3 sm:px-4 ${i === 1 ? "rounded-b-xl bg-card" : ""}`}>
                {judged && (
                  <motion.span
                    key={`${id}-${phase}`}
                    className={`inline-flex items-center gap-1.5 ${ok ? "" : "text-destructive"}`}
                    initial={motionOK ? { opacity: 0, scale: 1.5 } : false}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 480, damping: 22, delay: 0.25 + i * 0.35 }}
                  >
                    {ok ? <Check aria-hidden="true" strokeWidth={2.5} className="h-4 w-4 text-brand" /> : <X aria-hidden="true" strokeWidth={2.5} className="h-4 w-4" />}
                    {ok ? "Yes" : "No"}
                  </motion.span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      <div className="mt-4 flex min-h-[8rem] flex-col justify-between gap-4 sm:min-h-11 sm:flex-row sm:items-center">
        <p className="max-w-[44ch] text-sm text-muted-foreground">
          {complete && judged
            ? "Three attempts, and the books still match. That is what I mean by reliable."
            : "Modelled on how ModNod's checkout handles each of these, with its standard stock setting."}
        </p>
        {phase === "done" && (
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={() => start(id)} className={tested ? quiet : solid}>
              <RotateCcw aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
              Try again
            </button>
            {tested && next && (
              <button type="button" onClick={() => start(next.id)} className={solid}>
                <span className="sm:hidden">Next</span>
                <span className="hidden sm:inline">{next.title}</span>
                <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
