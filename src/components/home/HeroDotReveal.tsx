"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  animate,
  cubicBezier,
  interpolate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { Dot, Dotted } from "@/components/brand/Dot";
import Magnetic from "@/components/brand/Magnetic";
import { useMotionOK } from "@/components/providers/MotionProvider";
import { displaySerif } from "@/lib/fonts";
import { useLenis } from "lenis/react";
import type { HomeContent, Profile } from "@/content/types";

const PORTRAIT_TALL = { src: "/img/david-edem-ndanu-portrait-tall.webp", width: 960, height: 1280 };
const PANEL_BG = "#0c0a0a";
// Phones: as large as the widest line ("Engineering.") allows; from tablets up, the fluid size.
const HEADLINE_SIZE =
  "text-[min(16vw,4.25rem)] md:text-[clamp(2.55rem,8.4vw,9rem)] leading-[1.02] tracking-[-0.01em]";
const LAYER = "absolute inset-0 flex flex-col justify-center px-4 pt-24 pb-10 lg:px-20";

/**
 * The film's timing, in seconds. The lines rise by about 1.05 s (CSS).
 * First visit: about 6.4 s to the open frame. Returning: about 4.7 s.
 * A scroll at any point fast-forwards to the end.
 *
 * pace scales the drop and its bounces, rest is how long the dot sits still
 * before the name forms, and film is [name, breath, reveal].
 */
const FIRST_CUT = { dropAt: 1.0, pace: 1, rest: 0.3, film: [1.25, 0.1, 2] };
const RETURN_CUT = { dropAt: 0.75, pace: 0.78, rest: 0.15, film: [0.9, 0.1, 1.4] };
const SEEN_KEY = "devedem-hero-seen";

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** The lens swells slowly while it still reads as the dot, opens, then slows to rest. */
const lensEase = cubicBezier(0.6, 0, 0.25, 1);

/** Gravity: gathering speed on the way down, losing it on the way up. */
const falling = (t: number) => t * t;
const rising = (t: number) => 1 - (1 - t) * (1 - t);

/** The dot's first fall, in seconds, then three bounces (height in ems of the headline). */
const FALL = 0.5;
const BOUNCES = [1, 0.5, 0.22];
/** How much the dot flattens on each of its four landings. */
const SQUASH = [0.34, 0.24, 0.15, 0.07];

/**
 * Keyframes for the drop. Like a real ball, a bounce half as high takes
 * less time too: the time goes with the square root of the height.
 */
function dropKeyframes(from: number, em: number, pace: number) {
  const y = [from, 0];
  const at = [0, FALL * pace];
  const ease = [falling];
  const landings = [FALL * pace];
  for (const height of BOUNCES) {
    const half = 0.28 * Math.sqrt(height) * pace;
    const start = at[at.length - 1];
    y.push(-height * em, 0);
    at.push(start + half, start + half * 2);
    ease.push(rising, falling);
    landings.push(start + half * 2);
  }
  return { y, at, ease, landings, total: at[at.length - 1] };
}

type Props = { hero: HomeContent["hero"]; profile: Profile };

/**
 * The homepage hero, in five beats:
 *
 * 1. "Design. Engineering. Nuanced experience" rises in, line by line.
 * 2. The Devedem dot drops from the top, bounces three times, each lower than
 *    the last, and settles as the closing full stop.
 * 3. Every letter but the initials D, E and N falls away, and
 *    the initials grow into David, Edem and Ndanu. The dot follows.
 * 4. The dot becomes a lens and grows until it fills the screen, revealing
 *    David's portrait on the right, fading into the dark side that holds
 *    his name. The name stays put and turns white where the lens passes.
 * 5. One line on who he is and the next steps appear under the name.
 *
 * It plays by itself as one timeline (a scroll fast-forwards it to the
 * end), animating only transform, opacity and one clip-path circle. The
 * type is drawn in three aligned layers (page, lens, actions) that share
 * the same layout and the same transforms. The animated type is decorative
 * (aria-hidden); a real h1 carries the meaning. With reduced motion there
 * is no pinning or morphing.
 */
export default function HeroDotReveal({ hero, profile }: Props) {
  const motionOK = useMotionOK();
  return motionOK ? <MovingHero hero={hero} profile={profile} /> : <StillHero hero={hero} profile={profile} />;
}

/** Pairs each headline line with the part of the name sharing its first letter. */
function splitLines(hero: HomeContent["hero"], name: string) {
  const parts = name.split(" ");
  return hero.lines.map((line, i) => {
    const words = line.replace(/[.!?]$/, "");
    const space = words.indexOf(" ");
    return {
      initial: words[0],
      // The rest of the first word stays glued to its initial; later words may wrap.
      rest: space < 0 ? words.slice(1) : words.slice(1, space),
      more: space < 0 ? "" : words.slice(space + 1),
      tail: (parts[i] ?? "").slice(1),
    };
  });
}

function MovingHero({ hero, profile }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null); // the page layer's type block
  const outroRef = useRef<HTMLDivElement>(null);
  const markA = useRef<HTMLSpanElement>(null); // where the dot lands: after "experience"
  const markB = useRef<HTMLSpanElement>(null); // where it moves to: after "Ndanu"
  const lastTail = useRef<HTMLSpanElement>(null); // "danu": the dot rides its growing edge
  const fg = useRef("rgb(20, 20, 20)");
  const brand = useRef("#7c3dfd");
  const [phase, setPhase] = useState<"intro" | "name" | "open">("intro");
  const lines = splitLines(hero, profile.name);

  // The opening plays as a timeline: p runs from 0 to 1 by itself.
  const p = useMotionValue(0);
  const lenis = useLenis();

  // Geometry, measured from the layout (positions relative to the stage, before any shift).
  const ax = useMotionValue(0);
  const ay = useMotionValue(0);
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  const r0 = useMotionValue(8);
  const sw = useMotionValue(1);
  const sh = useMotionValue(1);
  const tw = useMotionValue(0); // width of "danu"
  const dy = useMotionValue(0); // how far it rises to make room for the actions
  const drop = useMotionValue(-3000); // the dot waits far above the stage
  const squash = useMotionValue(0); // how flat it is, from 0 (round), as it lands

  /*
   * The film on one timeline, p from 0 to 1. Each beat hands over to the next:
   *   0.03-0.13  the other letters sink away, D E N turn purple
   *   0.08-0.16  "I am" arrives
   *   0.10-0.20  the dot slides to the edge of the N
   *   0.14-0.34  the names grow; the dot rides the edge of "danu"
   *   0.34-0.38  a breath
   *   0.38-0.92  the lens opens: the dot swells, bursts open, then slows as the last corners fill
   *   0.62-0.86  the name rises and the line and buttons settle in
   */
  const iAmOpacity = useTransform(p, [0.08, 0.16], [0, 1]);
  const iAmY = useTransform(p, [0.08, 0.16], ["0.6em", "0em"]);
  const restOpacity = useTransform(p, [0.03, 0.13], [1, 0]);
  const restY = useTransform(p, [0.03, 0.13], ["0em", "0.35em"]);
  const tail0 = useTransform(p, [0.14, 0.28], [100, 0]);
  const tail1 = useTransform(p, [0.17, 0.31], [100, 0]);
  const tail2 = useTransform(p, [0.2, 0.34], [100, 0]);
  const clip0 = useMotionTemplate`inset(-0.2em ${tail0}% -0.25em 0)`;
  const clip1 = useMotionTemplate`inset(-0.2em ${tail1}% -0.25em 0)`;
  const clip2 = useMotionTemplate`inset(-0.2em ${tail2}% -0.25em 0)`;
  const tailClips = [clip0, clip1, clip2];
  const initialColor = useTransform(p, (v) => interpolate([0.03, 0.13], [fg.current, brand.current], { clamp: true })(v));
  const toN = useTransform(p, [0.1, 0.2], [0, 1]);

  // The lens.
  const grow = useTransform(p, [0.38, 0.92], [0, 1]);
  const settle = useTransform(p, [0.62, 0.86], [0, 1]);
  const shiftY = useTransform(() => dy.get() * easeInOut(settle.get()));
  const radius = useTransform(() => {
    const t = lensEase(grow.get());
    const R = Math.hypot(sw.get() / 2, sh.get() / 2) * 1.03; // just past the corners from the centre
    return r0.get() + (R - r0.get()) * t;
  });
  /** Where the dot is before the lens moves it: at "experience", then riding "danu". */
  const dotX = () => {
    const ride = bx.get() - tw.get() * (tail2.get() / 100);
    return ax.get() + (ride - ax.get()) * easeInOut(toN.get());
  };
  const dotY = () => ay.get() + (by.get() - ay.get()) * easeInOut(toN.get()) + drop.get();
  const toCentre = () => lensEase(grow.get());
  const cx = useTransform(() => {
    const x = dotX();
    return x + (sw.get() / 2 - x) * toCentre();
  });
  const cy = useTransform(() => {
    const y = dotY();
    // Flattening lowers the centre, so the dot stays on the line it lands on.
    return y + (sh.get() / 2 - y) * toCentre() + radius.get() * squash.get();
  });
  const rx = useTransform(() => radius.get() * (1 + squash.get()));
  const ry = useTransform(() => radius.get() * (1 - squash.get()));
  const clip = useMotionTemplate`ellipse(${rx}px ${ry}px at ${cx}px ${cy}px)`;
  const tint = useTransform(grow, [0.24, 0.48], [1, 0]); // stays purple until it is wide enough to reach the photo
  const photoScale = useTransform(grow, [0, 1], [1.12, 1]);
  const lensDot = useTransform(grow, [0.35, 0.55], [0, 1]); // the full stop returns as the lens leaves it

  // Who he is and the next steps.
  const outroOpacity = useTransform(p, [0.7, 0.86], [0, 1]);
  const outroY = useTransform(p, [0.7, 0.86], [24, 0]);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || !markA.current || !markB.current || !groupRef.current) return;
    const s = stage.getBoundingClientRect();
    const a = markA.current.getBoundingClientRect();
    const b = markB.current.getBoundingClientRect();
    const sx = 0;
    const sy = shiftY.get();
    ax.set(a.left - s.left + a.width / 2 - sx);
    ay.set(a.top - s.top + a.height / 2 - sy);
    bx.set(b.left - s.left + b.width / 2 - sx);
    by.set(b.top - s.top + b.height / 2 - sy);
    r0.set(Math.max(a.width / 2, 3));
    tw.set(lastTail.current?.offsetWidth ?? 0);
    sw.set(s.width);
    sh.set(s.height);
    dy.set(-(outroRef.current?.offsetHeight ?? 0) / 2);
    fg.current = getComputedStyle(stage).color || fg.current;
    brand.current = getComputedStyle(document.documentElement).getPropertyValue("--brand").trim() || brand.current;
  }, [ax, ay, bx, by, r0, sw, sh, tw, dy, shiftY]);

  /*
   * The film: the lines rise (CSS, about 1.05 s), the dot drops, then the
   * timeline plays the name and the lens on its own (see FIRST_CUT and
   * RETURN_CUT). Any scroll, swipe or scroll key while it plays
   * fast-forwards smoothly to the finished frame instead of moving the
   * page; after that the page scrolls as normal.
   */
  const done = useRef(false);
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  // Smooth scrolling waits while the film plays (Lenis can arrive after the first render).
  useEffect(() => {
    if (!done.current) lenis?.stop();
  }, [lenis]);

  useEffect(() => {
    const timers: number[] = [];
    let film: { stop: () => void } | null = null;
    let fastForwarding = false;

    const release = () => {
      done.current = true;
      lenisRef.current?.start();
      window.removeEventListener("wheel", onIntent, true);
      window.removeEventListener("touchmove", onIntent, true);
      window.removeEventListener("keydown", onKey, true);
    };

    const skip = () => {
      if (done.current || fastForwarding) return;
      fastForwarding = true;
      timers.forEach((id) => window.clearTimeout(id));
      film?.stop();
      drop.stop();
      drop.set(0);
      squash.stop();
      squash.set(0);
      measure();
      film = animate(p, 1, {
        duration: Math.max(0.5, 1.1 * (1 - p.get())),
        ease: [0.65, 0, 0.35, 1],
        onComplete: release,
      });
    };

    function onIntent(e: Event) {
      if (done.current) return;
      if (e.cancelable) e.preventDefault();
      skip();
    }
    function onKey(e: KeyboardEvent) {
      if (["ArrowDown", "PageDown", "End", " ", "Spacebar"].includes(e.key)) onIntent(e);
    }

    window.addEventListener("wheel", onIntent, { capture: true, passive: false });
    window.addEventListener("touchmove", onIntent, { capture: true, passive: false });
    window.addEventListener("keydown", onKey, true);

    // Returning visitors already know the story: a shorter cut of the same film.
    let returning = false;
    try {
      returning = localStorage.getItem(SEEN_KEY) === "1";
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    const cut = returning ? RETURN_CUT : FIRST_CUT;
    // The name waits for the dot to finish bouncing and rest.
    const filmAt = cut.dropAt + dropKeyframes(0, 0, cut.pace).total + cut.rest;

    timers.push(
      // The dot falls onto the last line, bounces three times and settles.
      window.setTimeout(() => {
        measure();
        const em = markA.current ? parseFloat(getComputedStyle(markA.current).fontSize) : 100;
        const { y, at, ease, landings, total } = dropKeyframes(-(ay.get() + 140), em, cut.pace);
        animate(drop, y, { duration: total, times: at.map((t) => t / total), ease });
        // Each landing flattens the dot for a moment, less each time.
        const flat = landings.flatMap((t, i) => [
          { t, v: 0 },
          { t: t + 0.04, v: SQUASH[i] },
          { t: t + 0.14, v: 0 },
        ]);
        const end = total + 0.14;
        animate(squash, [0, ...flat.map((k) => k.v)], {
          duration: end,
          times: [0, ...flat.map((k) => k.t / end)],
          ease: "easeOut",
        });
      }, cut.dropAt * 1000),
      window.setTimeout(measure, (filmAt - 0.1) * 1000),
      // The name forms, holds for a breath, then the lens opens.
      window.setTimeout(() => {
        measure();
        const smooth: [number, number, number, number] = [0.65, 0, 0.35, 1];
        const [name, breath, reveal] = cut.film;
        const total = name + breath + reveal;
        film = animate(p, [0, 0.34, 0.38, 1], {
          duration: total,
          times: [0, name / total, (name + breath) / total, 1],
          ease: [smooth, "linear", "linear"],
          onComplete: release,
        });
      }, filmAt * 1000),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      film?.stop();
      if (!done.current) lenisRef.current?.start();
      window.removeEventListener("wheel", onIntent, true);
      window.removeEventListener("touchmove", onIntent, true);
      window.removeEventListener("keydown", onKey, true);
    };
    // Runs once per mount: the film plays from the start each time the homepage mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    const mo = new MutationObserver(measure); // the theme toggle changes the text colour
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [measure]);

  useMotionValueEvent(p, "change", (v) => {
    const next = v > 0.76 ? "open" : v > 0.02 ? "name" : "intro";
    if (next !== phase) setPhase(next);
  });

  const lineCls = `${displaySerif.className} block overflow-hidden pb-[0.14em] -mb-[0.14em]`;

  /*
   * The headline is drawn in each layer in the same place: on the page, as
   * a white copy inside the lens, and unseen in the actions layer to hold
   * the layout. Where the circle passes over a letter you see the white
   * copy, so the name changes colour exactly at the lens edge.
   */
  const headline = (variant: "base" | "lens") => {
    const base = variant === "base";
    return (
      <div aria-hidden="true" className={`mt-5 ${HEADLINE_SIZE} ${base ? "" : "text-white"}`}>
        {lines.map((l, i) => {
          const last = i === lines.length - 1;
          return (
            <span key={l.initial + i} className={lineCls}>
              {/* CSS, not JS: the lines rise on first paint, so the hero is never blank while scripts load. */}
              <span className="hero-rise block" style={{ animationDelay: `${0.1 + i * 0.1}s` }}>
                <span className="inline-block whitespace-nowrap">
                  <span className="relative inline-block">
                    <motion.span
                      style={base ? { color: initialColor } : undefined}
                      className={base ? "" : "text-brand-soft-start"}
                    >
                      {l.initial}
                    </motion.span>
                    <span className="absolute left-full top-0 whitespace-nowrap">
                      <motion.span
                        ref={last && base ? lastTail : undefined}
                        style={{ clipPath: tailClips[i], WebkitClipPath: tailClips[i] }}
                        className="inline-block"
                      >
                        {l.tail}
                      </motion.span>
                      {last && base && <span ref={markB} className="dd-mark" />}
                      {last && !base && (
                        <motion.span
                          style={{ opacity: lensDot }}
                          className="ml-[0.05em] inline-block h-[0.19em] w-[0.19em] rounded-full bg-gradient-to-br from-brand-soft-start to-brand-soft-end"
                        />
                      )}
                    </span>
                  </span>
                  <motion.span style={{ opacity: restOpacity, y: restY }} className="inline-block">
                    {l.rest}
                    {!last && !l.more && "."}
                  </motion.span>
                </span>
                {l.more && (
                  <>
                    {" "}
                    <motion.span style={{ opacity: restOpacity, y: restY }} className="inline-block">
                      {l.more}
                      {!last && "."}
                    </motion.span>
                  </>
                )}
                {last && base && <span ref={markA} className="dd-mark" />}
              </span>
            </span>
          );
        })}
      </div>
    );
  };

  /** The hello line, unseen, so the layers under and over the page line up with it. */
  /** "I am", drawn in each layer like the headline: brand purple on the page, soft white in the lens. */
  const iAm = (variant: "base" | "lens" | "ghost") => (
    <p
      aria-hidden="true"
      className={`${displaySerif.className} text-[1.75rem] md:text-[clamp(1.5rem,2.6vw,2.6rem)] leading-none ${
        variant === "base" ? "text-brand" : variant === "lens" ? "text-white/70" : "invisible"
      }`}
    >
      <motion.span style={{ opacity: iAmOpacity, y: iAmY }} className="inline-block">
        I am
      </motion.span>
    </p>
  );

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" className="relative">
      <h1 id="hero-title" className="sr-only">
        {profile.name}: {hero.lines.join(" ")}
      </h1>
      <div ref={stageRef} className="relative h-[100dvh] overflow-hidden text-foreground">
        {/* Layer 1, the page: the headline that becomes the name */}
        <div className={LAYER}>
          <motion.div ref={groupRef} style={{ y: shiftY }} className="relative">
            {iAm("base")}
            {headline("base")}
          </motion.div>
        </div>

        {/* Layer 2, the lens: dark ground, the portrait on the left, and a white copy of the type */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 will-change-[clip-path]"
          style={{ clipPath: clip, WebkitClipPath: clip, backgroundColor: PANEL_BG }}
        >
          <div className="absolute inset-0 overflow-hidden lg:left-auto lg:w-[58%]">
            <motion.div style={{ scale: photoScale }} className="absolute inset-0">
              <Image
                src={PORTRAIT_TALL.src}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                unoptimized
                className="object-cover object-[50%_20%]"
              />
            </motion.div>
            {/* The fade from the photo into the dark side that holds the name */}
            <div className="absolute inset-0 bg-[#0c0a0a]/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#0c0a0a] lg:via-[#0c0a0a]/30 lg:to-transparent" />
            <div className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-[#0c0a0a]/80 to-transparent lg:block" />
          </div>
          <motion.div style={{ opacity: tint }} className="absolute inset-0 bg-gradient-to-br from-brand to-brand-end" />
          <div className={LAYER}>
            <motion.div style={{ y: shiftY }} className="relative">
              {iAm("lens")}
              {headline("lens")}
            </motion.div>
          </div>
        </motion.div>

        {/* Layer 3, the actions: who he is and where to go next, under the name */}
        <div className={`pointer-events-none ${LAYER}`}>
          <motion.div style={{ y: shiftY }} className="relative">
            {iAm("ghost")}
            <div className="invisible">{headline("lens")}</div>
            <motion.div
              ref={outroRef}
              style={{ opacity: outroOpacity, y: outroY }}
              inert={phase !== "open"}
              className="pointer-events-auto absolute left-0 top-full w-full max-w-md pt-10 text-white"
            >
              <Outro text={hero.intro} />
            </motion.div>
          </motion.div>
        </div>

        {/* A quiet cue to keep going, once the frame has opened */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: outroOpacity }}
          className="pointer-events-none absolute bottom-8 right-4 flex items-center gap-3 text-sm text-white/60 lg:right-20"
        >
          Scroll
          <span className="relative block h-10 w-px overflow-hidden bg-white/20">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-brand-soft-start"
              animate={{ y: ["-100%", "200%"] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/** One line on who he is, and the next steps. */
function Outro({ text }: { text: string }) {
  return (
    <>
      <p className="text-lg text-white/75 lg:text-xl">{text}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Magnetic>
          <Link
            href="/projects"
            className="block rounded-full bg-white px-7 py-3.5 text-base text-[#0c0a0a] transition hover:bg-brand hover:text-white active:scale-[0.98]"
          >
            See my work
          </Link>
        </Magnetic>
        <Link
          href="/about"
          className="group inline-flex items-center gap-2 border-b border-white/40 pb-1 text-base transition-colors hover:border-white"
        >
          More about me
          <ArrowRight
            aria-hidden="true"
            strokeWidth={1.5}
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </>
  );
}

/** Reduced motion: the headline, then the portrait beside the name, no pinning. */
function StillHero({ hero, profile }: Props) {
  return (
    <section aria-labelledby="hero-title">
      <div className="px-4 pt-28 pb-16 lg:px-20 lg:pt-32">
        <h1 id="hero-title" className={`${displaySerif.className} ${HEADLINE_SIZE}`}>
          <span className="sr-only">{profile.name}: </span>
          {hero.lines.map((line, i) => (
            <span key={line} className="block">
              {i === hero.lines.length - 1 ? <Dotted text={line} /> : line}{" "}
            </span>
          ))}
        </h1>
      </div>
      <div className="px-4 pb-8 lg:px-20">
        <div
          className="relative grid overflow-hidden rounded-3xl text-white lg:h-[85svh] lg:grid-cols-2"
          style={{ backgroundColor: PANEL_BG }}
        >
          <div className="flex flex-col justify-center gap-10 p-8 lg:p-16">
            <p className={`${displaySerif.className} text-5xl leading-[1.02] sm:text-6xl xl:text-8xl`}>
              <span className="mb-4 block text-2xl text-white/70 lg:text-4xl">I am</span>
              {profile.name.split(" ").map((part, i, all) => (
                <span key={part} className="block">
                  <span className="text-brand-soft-start">{part[0]}</span>
                  {part.slice(1)}
                  {i === all.length - 1 && <Dot />}
                </span>
              ))}
            </p>
            <div>
              <Outro text={hero.intro} />
            </div>
          </div>
          <div className="relative min-h-[24rem] max-lg:order-first">
            <Image
              src={PORTRAIT_TALL.src}
              alt={profile.headshot.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              unoptimized
              className="object-cover object-[50%_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a0a] via-transparent to-transparent lg:bg-gradient-to-r lg:via-[#0c0a0a]/20" />
          </div>
        </div>
      </div>
    </section>
  );
}
