"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useMotionOK } from "@/components/providers/MotionProvider";
import { displaySerif } from "@/lib/fonts";

/*
 * "The little things": the same thing made twice. Visitors try both, say
 * which felt better, and only then read what was different. The first two
 * pairs look identical until they are touched, so the choice is about feel
 * and not looks. The screens and figures are invented.
 */
type VersionProps = { onTried: () => void };

/** Runs things later, and forgets them if the round is left first. */
function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);
  return useCallback((run: () => void, ms: number) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);
}

const buzz = (ms: number) => navigator.vibrate?.(ms);

// ------------------------------------------------------------------ 1: press
const payButton = "relative h-[58px] w-[min(200px,88%)] cursor-pointer rounded-full bg-inverse text-inverse-foreground";

/** Says nothing for a while, then very little. */
function PayPlain({ onTried }: VersionProps) {
  const later = useLater();
  const [label, setLabel] = useState("Pay GH₵24");
  const started = useRef(false);
  const pay = () => {
    if (started.current) return;
    started.current = true;
    later(() => setLabel("Processing…"), 700);
    later(() => {
      setLabel("Done");
      onTried();
    }, 2300);
  };
  return (
    <button type="button" onClick={pay} className={payButton}>
      {label}
    </button>
  );
}

/** Answers the press, shows the payment moving, and says when it has arrived. */
function PayConsidered({ onTried }: VersionProps) {
  const later = useLater();
  const motionOK = useMotionOK();
  const [state, setState] = useState<"ready" | "paying" | "paid">("ready");
  const pay = () => {
    if (state !== "ready") return;
    setState("paying");
    later(() => {
      setState("paid");
      if (motionOK) buzz(12);
      onTried();
    }, motionOK ? 1050 : 200);
  };
  const paid = state === "paid";
  return (
    <>
      {paid && motionOK && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute h-[58px] w-[58px] rounded-full border-2 border-brand"
          initial={{ opacity: 0.8, scale: 1 }}
          animate={{ opacity: 0, scale: 2.6 }}
          transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
        />
      )}
      <button
        type="button"
        onClick={pay}
        className={`${payButton} overflow-hidden transition-[width,transform] duration-[550ms] ease-[cubic-bezier(0.34,1.4,0.5,1)] active:scale-[0.94] motion-reduce:transition-none ${paid ? "!w-[58px]" : ""}`}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-left bg-gradient-to-r from-brand to-brand-soft-end transition-transform duration-[1050ms] ease-[cubic-bezier(0.5,0.1,0.2,1)] motion-reduce:transition-none ${state === "ready" ? "scale-x-0" : ""}`}
        />
        <span className={paid ? "sr-only" : `relative whitespace-nowrap ${state === "ready" ? "" : "text-white"}`}>{paid ? "Paid" : "Pay GH₵24"}</span>
        {paid && (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute inset-0 m-auto w-[26px] fill-none stroke-white" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={motionOK ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.25 }} />
          </svg>
        )}
      </button>
      {paid && (
        <motion.p
          className="absolute inset-x-0 top-[calc(50%+46px)] text-center text-sm"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          GH₵24 paid
          <span className="block text-muted-foreground">Nothing more to do.</span>
        </motion.p>
      )}
    </>
  );
}

// ------------------------------------------------------------------ 2: slide
/**
 * A dot to slide into a ring. The considered one is carried by a spring, and
 * the ring leans towards it; the plain one moves in steps and stops dead.
 * A click, tap or key press sends the dot across too.
 */
function Slide({ onTried, considered }: VersionProps & { considered: boolean }) {
  const later = useLater();
  const motionOK = useMotionOK();
  const track = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLButtonElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const m = useRef({ x: 0, v: 0, to: 0, dragging: false, moved: 0, startX: 0, from: 0, frame: 0, last: 0, home: false });
  useEffect(() => {
    const state = m.current;
    return () => cancelAnimationFrame(state.frame);
  }, []);

  const end = () => (track.current && dot.current ? track.current.clientWidth - dot.current.offsetWidth : 0);

  const paint = () => {
    const { x, v, home } = m.current;
    if (!dot.current || !ring.current) return;
    const stretch = considered && motionOK ? Math.min(0.22, Math.abs(v) / 5200) : 0;
    dot.current.style.transform = `translateX(${x}px) scale(${1 + stretch}, ${1 - stretch})`;
    if (!considered) return;
    const near = Math.max(0, 1 - (end() - x) / 110);
    ring.current.style.transform = `translateX(${home ? 0 : -10 * near}px) scale(${1 + 0.16 * near * (home ? 0.3 : 1)})`;
    ring.current.style.borderColor = near > 0.05 ? "var(--brand)" : "";
    ring.current.style.borderStyle = home ? "solid" : "dashed";
  };
  const run = (now: number) => {
    const s = m.current;
    const dt = Math.min(0.032, (now - s.last) / 1000 || 0.016) / 4;
    s.last = now;
    for (let i = 0; i < 4; i++) {
      s.v += ((s.to - s.x) * (s.dragging ? 900 : 210) - s.v * (s.dragging ? 52 : 17)) * dt;
      s.x += s.v * dt;
    }
    if (s.dragging || Math.abs(s.v) > 2 || Math.abs(s.to - s.x) > 0.3) s.frame = requestAnimationFrame(run);
    else [s.x, s.v, s.frame] = [s.to, 0, 0];
    paint();
  };
  const spring = () => {
    const s = m.current;
    if (s.frame) return;
    s.last = performance.now();
    s.frame = requestAnimationFrame(run);
  };
  const settle = (home: boolean) => {
    const s = m.current;
    s.home = home;
    s.to = home ? end() : 0;
    if (considered && motionOK) spring();
    else {
      if (!considered && dot.current) dot.current.style.transition = motionOK ? "transform .3s linear" : "none";
      s.x = s.to;
      paint();
    }
    if (!home) return;
    later(() => {
      if (considered && motionOK) buzz(8);
      onTried();
    }, 300);
  };

  return (
    <div ref={track} className="relative h-16 w-[94%] max-w-[300px]">
      <span aria-hidden="true" className="absolute inset-x-6 top-[31px] h-0.5 bg-border" />
      <span ref={ring} aria-hidden="true" className="absolute top-2.5 right-0 h-11 w-11 rounded-full border-2 border-dashed border-muted-foreground/70 sm:top-1 sm:h-14 sm:w-14" />
      <button
        ref={dot}
        type="button"
        aria-label="Slide the dot into the ring"
        className="absolute top-2.5 left-0 h-11 w-11 cursor-grab touch-none rounded-full bg-gradient-to-br from-brand-soft-start to-brand-end active:cursor-grabbing sm:top-1 sm:h-14 sm:w-14"
        onPointerDown={(e) => {
          const s = m.current;
          Object.assign(s, { dragging: true, moved: 0, startX: e.clientX, from: s.x });
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.style.transition = "none";
          if (considered && motionOK) {
            s.to = s.x;
            spring();
          }
        }}
        onPointerMove={(e) => {
          const s = m.current;
          if (!s.dragging) return;
          const max = end();
          const at = Math.max(0, Math.min(max, s.from + e.clientX - s.startX));
          s.moved = Math.max(s.moved, Math.abs(e.clientX - s.startX));
          if (considered) {
            // Close enough counts: the ring takes it from here.
            s.to = at > max - Math.min(34, max * 0.3) ? max : at;
            if (motionOK) return;
            s.x = s.to;
          } else s.x = Math.min(max, Math.round(at / 14) * 14);
          paint();
        }}
        onPointerUp={() => {
          const s = m.current;
          if (!s.dragging) return;
          s.dragging = false;
          settle(s.moved < 5 ? !s.home : (considered ? s.to : s.x) > end() * 0.5);
        }}
        onPointerCancel={() => {
          m.current.dragging = false;
          settle(false);
        }}
        onClick={(e) => {
          // Pointer presses are handled above; this is the keyboard.
          if (e.detail === 0) settle(!m.current.home);
        }}
      />
    </div>
  );
}

// ------------------------------------------------------------------ 3: trust
function Shelf({ counted }: { counted: boolean }) {
  return (
    <div className="w-[min(260px,92%)] text-center">
      <svg aria-hidden="true" viewBox="-110 -40 220 110" className="block w-full overflow-visible fill-none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-104 52H104M-92 52V68M92 52V68" className="stroke-muted-foreground" strokeWidth={2} />
        {!counted &&
          [-54, 0, 54].map((x) => (
            <path key={x} transform={`translate(${x} 16)`} d="M0-14 24-2 0 10-24-2ZM-24-2V24L0 36 24 24V-2M0 10V36" className="stroke-brand dark:stroke-[var(--brand-ink)]" strokeWidth={1.5} strokeDasharray="4 4" />
          ))}
      </svg>
      <p className="mt-3.5 min-h-[4.5rem] text-lg leading-snug sm:text-xl">
        {counted ? "0" : "Not counted yet"}
        <span className="block text-sm text-muted-foreground">{counted ? "crates" : "12 at the last count, on Monday"}</span>
      </p>
    </div>
  );
}

// ----------------------------------------------------------------- the rounds
type Round = {
  ask: string;
  pick: string;
  why: string;
  /** Which side holds the considered version: 0 is the left. */
  answer: 0 | 1;
  /** Nothing to try first: the visitor can choose straight away. */
  lookOnly?: boolean;
  version: (considered: boolean, onTried: () => void) => React.ReactNode;
};
const ROUNDS: Round[] = [
  {
    ask: "Press both.",
    pick: "Which one felt better?",
    why: "It answers your finger at once, shows the payment moving, then tells you it arrived. The other left you wondering whether to press again.",
    answer: 1,
    version: (considered, onTried) => (considered ? <PayConsidered onTried={onTried} /> : <PayPlain onTried={onTried} />),
  },
  {
    ask: "Slide both dots into their rings.",
    pick: "Which one felt better?",
    why: "It has a little weight. The ring leans in as you get close, and the dot settles instead of stopping dead.",
    answer: 0,
    version: (considered, onTried) => <Slide considered={considered} onTried={onTried} />,
  },
  {
    ask: "One shelf, shown two ways. Would you order more crates?",
    pick: "Which one would you trust?",
    why: "Nobody had counted that shelf yet. The zero looks certain, and it would have had someone buying stock they already own.",
    answer: 1,
    lookOnly: true,
    version: (considered) => <Shelf counted={!considered} />,
  },
];
const SIDES = ["left", "right"] as const;

export default function LittleThings() {
  const [index, setIndex] = useState(0);
  /** Goes up with every round shown, so starting again gives fresh pieces. */
  const [turn, setTurn] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const round = ROUNDS[index];
  const last = index === ROUNDS.length - 1;
  const canPick = round.lookOnly || tried.length === 2;

  useEffect(() => {
    if (picked !== null) next.current?.focus({ preventScroll: true });
  }, [picked]);

  const goOn = () => {
    setIndex(last ? 0 : index + 1);
    setTurn(turn + 1);
    setTried([]);
    setPicked(null);
    stage.current?.focus({ preventScroll: true });
  };

  const button = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm transition active:scale-95";
  return (
    <div>
      <h3 className={`${displaySerif.className} text-3xl lg:text-4xl`}>The little things</h3>
      <p className="mt-3 text-lg text-muted-foreground">{round.lookOnly ? "This time, just look." : "They look the same. Try both."}</p>

      <div ref={stage} tabIndex={-1} role="group" aria-label={`Pair ${index + 1} of ${ROUNDS.length}`} className="mt-8 grid grid-cols-2 overflow-hidden rounded-3xl border border-border bg-card outline-none">
        {SIDES.map((side, i) => (
          <div
            key={`${turn}-${side}`}
            role="group"
            aria-label={`The ${side} one`}
            className={`relative grid h-[15.5rem] place-items-center px-2 transition-opacity duration-500 sm:h-80 sm:px-3 lg:h-[22rem] ${i ? "border-l border-border" : ""} ${picked !== null && i !== round.answer ? "opacity-45" : ""}`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,color-mix(in_srgb,var(--brand)_20%,transparent),transparent_70%)] transition-opacity duration-500 ${picked !== null && i === round.answer ? "" : "opacity-0"}`}
            />
            <span aria-hidden="true" className="absolute top-3 left-3.5 text-sm text-muted-foreground capitalize sm:top-4 sm:left-5">
              {side}
            </span>
            {round.version(i === round.answer, () => setTried((all) => (all.includes(i) ? all : [...all, i])))}
          </div>
        ))}
      </div>

      <div aria-hidden="true" className="mt-5 flex gap-2">
        {ROUNDS.map((r, i) => (
          <span key={r.ask} className={`h-2 rounded-full transition-all duration-500 ${i === index ? "w-6 bg-brand" : i < index ? "w-2 bg-brand" : "w-2 bg-ghost"}`} />
        ))}
      </div>

      <div className="mt-5 flex min-h-[15rem] flex-col gap-5 min-[380px]:min-h-[13rem] sm:min-h-[6rem] sm:flex-row sm:items-center sm:justify-between sm:gap-10">
        <p aria-live="polite" className="max-w-[34rem] text-lg">
          {picked === null ? (
            <>
              {(round.lookOnly || !canPick) && <span className="block">{round.ask}</span>}
              {canPick && <span className={`block ${round.lookOnly ? "text-muted-foreground" : ""}`}>{round.pick}</span>}
            </>
          ) : (
            `${picked === round.answer ? "" : `I would have picked the ${SIDES[round.answer]} one. `}${round.why}`
          )}
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          {picked === null ? (
            SIDES.map((side, i) => (
              <button key={side} type="button" disabled={!canPick} onClick={() => setPicked(i)} className={`${button} border border-border bg-card hover:bg-ghost disabled:cursor-default disabled:opacity-40 disabled:hover:bg-card`}>
                The {side} one
              </button>
            ))
          ) : (
            <button ref={next} type="button" onClick={goOn} className={`${button} bg-inverse text-inverse-foreground hover:bg-brand hover:text-white`}>
              {last ? "Start again" : "Next"}
              {last ? <RotateCcw aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" /> : <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
