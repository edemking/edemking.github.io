"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { claimAudio, onAudioClaim } from "@/lib/audio";
import { figtreeBoldClass } from "@/lib/fonts";
import { useMotionOK } from "@/components/providers/MotionProvider";
import { usePersistentState } from "@/experiences/simulators/shared";

/** One octave and a bit, from middle C. Computer keys follow the usual piano-on-a-keyboard layout. */
const WHITE = [
  { note: "C4", freq: 261.63, key: "a" },
  { note: "D4", freq: 293.66, key: "s" },
  { note: "E4", freq: 329.63, key: "d" },
  { note: "F4", freq: 349.23, key: "f" },
  { note: "G4", freq: 392.0, key: "g" },
  { note: "A4", freq: 440.0, key: "h" },
  { note: "B4", freq: 493.88, key: "j" },
  { note: "C5", freq: 523.25, key: "k" },
  { note: "D5", freq: 587.33, key: "l" },
  { note: "E5", freq: 659.25, key: ";" },
];
/** Black keys, placed after the white key at `after`. */
const BLACK = [
  { note: "C♯4", freq: 277.18, key: "w", after: 0 },
  { note: "D♯4", freq: 311.13, key: "e", after: 1 },
  { note: "F♯4", freq: 369.99, key: "t", after: 3 },
  { note: "G♯4", freq: 415.3, key: "y", after: 4 },
  { note: "A♯4", freq: 466.16, key: "u", after: 5 },
  { note: "C♯5", freq: 554.37, key: "o", after: 7 },
  { note: "D♯5", freq: 622.25, key: "p", after: 8 },
];
const ALL = [...WHITE, ...BLACK];
const FREQ = Object.fromEntries(ALL.map((k) => [k.note, k.freq]));
const KEY_OF = Object.fromEntries(ALL.map((k) => [k.note, k.key]));
/** "C♯4" reads as "C♯": the octave matters to the sound, not to the player. */
const name = (note: string) => note.replace(/\d/, "");
const GAIN = 0.18;
const RELEASE_S = 1.4;

type SongNote = { note: string; beats: number };
type Song = { id: string; title: string; bpm: number; notes: SongNote[]; /** The flourish that answers the last note, in the song's own key. */ flourish: string[] };

/** "E4 D4:1.5" reads as E4 for one beat, then D4 for one and a half. */
const melody = (s: string): SongNote[] =>
  s.split(" ").map((token) => {
    const [note, beats] = token.split(":");
    return { note, beats: beats ? Number(beats) : 1 };
  });

/**
 * Tunes nearly everyone knows, all in the public domain, arranged to fit the
 * keys above. Chart songs would need a licence from their publishers.
 */
const SONGS: Song[] = [
  {
    id: "birthday",
    title: "Happy Birthday",
    bpm: 116,
    flourish: ["F4", "A4", "C5"],
    notes: melody(
      "C4:0.75 C4:0.25 D4 C4 F4 E4:2 C4:0.75 C4:0.25 D4 C4 G4 F4:2 C4:0.75 C4:0.25 C5 A4 F4 E4 D4:2 A♯4:0.75 A♯4:0.25 A4 F4 G4 F4:2",
    ),
  },
  {
    id: "elise",
    title: "Für Elise",
    bpm: 132,
    flourish: ["A4", "C5", "E5"],
    notes: melody(
      "E5:0.5 D♯5:0.5 E5:0.5 D♯5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 G♯4:0.5 B4:0.5 C5:1.5 E4:0.5 E5:0.5 D♯5:0.5 E5:0.5 D♯5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 C5:0.5 B4:0.5 A4:2",
    ),
  },
  {
    id: "jingle",
    title: "Jingle Bells",
    bpm: 176,
    flourish: ["C4", "E4", "G4", "C5"],
    notes: melody(
      "E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4 F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4 F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 G4 G4 F4 D4 C4:4",
    ),
  },
  {
    id: "mountain-king",
    title: "In the Hall of the Mountain King",
    bpm: 108,
    flourish: ["F4", "A4", "C5"],
    notes: melody(
      "D4:0.5 E4:0.5 F4:0.5 G4:0.5 A4:0.5 F4:0.5 A4 G♯4:0.5 E4:0.5 G♯4 G4:0.5 D♯4:0.5 G4 D4:0.5 E4:0.5 F4:0.5 G4:0.5 A4:0.5 F4:0.5 A4:0.5 D5:0.5 C5:0.5 A4:0.5 F4:0.5 A4:0.5 C5:2",
    ),
  },
  {
    id: "ode",
    title: "Ode to Joy",
    bpm: 112,
    flourish: ["C4", "E4", "G4", "C5"],
    notes: melody(
      "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2",
    ),
  },
];

/** Where a key sits across the keyboard (0 to 1), so its light can rise from it. */
const X_OF: Record<string, number> = Object.fromEntries([
  ...WHITE.map((k, i) => [k.note, (i + 0.5) / WHITE.length]),
  ...BLACK.map((k) => [k.note, (k.after + 1) / WHITE.length]),
]);
/** Low notes glow violet, high notes amber. */
const hueOf = (note: string) => 258 + 130 * X_OF[note];
/** Each note warms the stage a little; it cools this long after the last one. */
const WARM_UP = 0.12;
const COOL_AFTER_MS = 2600;
const MAX_BLOOMS = 10;
type Bloom = { id: number; note: string };

/** A run of right notes worth mentioning. */
const RUN_FROM = 5;
/** Playing someone's own performance back, long hesitations are trimmed to this. */
const LONGEST_PAUSE_MS = 1100;
const NONE_PLAYED: string[] = [];

/** Devedem dots thrown up from the keys when a song is finished. */
type Spark = { x: number; dx: number; up: number; size: number; colour: string; delay: number; seconds: number };
const SPARK_COLOURS = ["#ffffff", "#b998ff", "#7c3dfd", "#ff8a3d", "#e04fd0"];
const makeSparks = (): Spark[] =>
  Array.from({ length: 30 }, (_, i) => ({
    x: 8 + Math.random() * 84,
    dx: (Math.random() - 0.5) * 180,
    up: 110 + Math.random() * 170,
    size: 5 + Math.random() * 8,
    colour: SPARK_COLOURS[i % SPARK_COLOURS.length],
    delay: Math.random() * 0.25,
    seconds: 1.3 + Math.random() * 0.8,
  }));

/** Lane geometry in px: a note's chip grows with its length. */
const GAP = 6;
const chipWidth = (beats: number) => 22 + 22 * beats;

const TOUCH = "(pointer: coarse)";
/** A phone held either way up: too small for ten comfortable keys in the page. */
const PHONE = "(pointer: coarse) and (max-width: 639px), (pointer: coarse) and (max-height: 500px)";

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * A small piano, played with the pointer or, once it has focus, the
 * computer keyboard. Pick a song and it becomes a play-along: the next key
 * glows, the notes to come pass along a lane, and each one played turns
 * into a Devedem dot. It makes no sound until someone asks it to, and the
 * Spotify players step aside while it plays.
 *
 * The stage answers the player: light rises from each key, and the longer
 * someone keeps playing the warmer the background gets. It settles back to
 * black when they stop. Slow swells only, never flashes.
 *
 * Finishing a song is the high point, so it is answered: a flourish in the
 * song's key, a burst of dots, the visitor's own performance to hear back,
 * the next song, and then the invitation to work together. Songs finished
 * are remembered in this browser only.
 *
 * On a phone the page shows an invitation instead, and the piano opens full
 * screen and sideways so each key is wide enough to play. Phones cannot all
 * be made to rotate (iPhones never let a page do it), so while the screen is
 * upright the stage itself is turned. Touch screens name the notes on the
 * keys; computer-keyboard letters and instructions stay on the desktop.
 */
export default function Piano() {
  const motionOK = useMotionOK();
  const ctx = useRef<AudioContext | null>(null);
  const group = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useMedia(TOUCH);
  const phone = useMedia(PHONE);
  const [full, setFull] = useState(false);
  const timers = useRef<number[]>([]);
  const [down, setDown] = useState<Set<string>>(new Set());
  const [listening, setListening] = useState(false);
  const [songId, setSongId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [misses, setMisses] = useState(0);
  const [nudge, setNudge] = useState(0);
  const [demo, setDemo] = useState<number | null>(null);

  /** Right notes in a row, now and at best. */
  const [run, setRun] = useState(0);
  const [bestRun, setBestRun] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [replaying, setReplaying] = useState(false);
  const [played, setPlayed] = usePersistentState<string[]>("piano-played", NONE_PLAYED);
  const take = useRef<{ note: string; at: number }[]>([]);

  /** 0 is a dark stage, 1 is fully lit. */
  const [warmth, setWarmth] = useState(0);
  const [blooms, setBlooms] = useState<Bloom[]>([]);
  const bloomId = useRef(0);
  const coolTimer = useRef<number | undefined>(undefined);

  const song = SONGS.find((s) => s.id === songId) ?? null;
  const lit = warmth > 0;
  const done = !!song && step >= song.notes.length;
  const at = demo ?? step;
  const target = song && !done ? song.notes[at]?.note : undefined;

  /**
   * Starts or wakes the sound. iPhones only allow it from a finished tap, not
   * from a finger going down, so the opening button and key releases call it too.
   */
  const wake = useCallback(() => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx.current ??= new AC();
    if (ctx.current.state !== "running") void ctx.current.resume().catch(() => {});
    return ctx.current;
  }, []);

  const play = useCallback((freq: number, release = RELEASE_S) => {
    const ac = wake();
    if (!ac) return;
    claimAudio("piano");

    const t = ac.currentTime;
    const out = ac.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(GAIN, t + 0.01);
    out.gain.exponentialRampToValueAtTime(0.001, t + release);
    out.connect(ac.destination);
    // A soft tone: the fundamental with a quieter octave above.
    [
      { type: "triangle" as OscillatorType, mult: 1, level: 1 },
      { type: "sine" as OscillatorType, mult: 2, level: 0.25 },
    ].forEach(({ type, mult, level }) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq * mult;
      g.gain.value = level;
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + release + 0.05);
    });
  }, [wake]);

  const cool = useCallback(() => {
    window.clearTimeout(coolTimer.current);
    setWarmth(0);
  }, []);

  /** Lights the stage for one note and restarts the wait before it cools. */
  const warm = (note: string) => {
    setWarmth((w) => Math.min(1, Math.max(0.3, w + WARM_UP)));
    if (motionOK) setBlooms((b) => [...b.slice(1 - MAX_BLOOMS), { id: bloomId.current++, note }]);
    window.clearTimeout(coolTimer.current);
    coolTimer.current = window.setTimeout(() => setWarmth(0), COOL_AFTER_MS);
  };

  const stopDemo = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDemo(null);
    setReplaying(false);
  }, []);

  // Another source (Spotify) silences the piano.
  useEffect(
    () =>
      onAudioClaim("piano", () => {
        stopDemo();
        cool();
        void ctx.current?.suspend();
      }),
    [stopDemo, cool],
  );
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      window.clearTimeout(coolTimer.current);
      void ctx.current?.close();
    },
    [],
  );

  const light = (note: string) => {
    setDown((d) => new Set(d).add(note));
    warm(note);
  };
  const release = (note: string) =>
    setDown((d) => {
      const next = new Set(d);
      next.delete(note);
      return next;
    });

  const press = (note: string, freq: number) => {
    if (demo !== null || replaying) stopDemo();
    play(freq);
    light(note);
    if (!song || done) return;
    take.current.push({ note, at: performance.now() });
    if (note === song.notes[step].note) {
      setStep(step + 1);
      setRun(run + 1);
      setBestRun(Math.max(bestRun, run + 1));
      if (step + 1 === song.notes.length) finish(song);
      else buzz(8);
    } else {
      setMisses((m) => m + 1);
      setNudge((n) => n + 1);
      setRun(0);
    }
  };

  /** A tick under the finger, on the phones that allow it. */
  const buzz = (pattern: number | number[]) => {
    if (touch && motionOK) navigator.vibrate?.(pattern);
  };

  /** The last note has landed: let it ring a moment, then answer it. */
  const finish = (finished: Song) => {
    setPlayed((all) => (all.includes(finished.id) ? all : [...all, finished.id]));
    finished.flourish.forEach((note, i) =>
      timers.current.push(
        window.setTimeout(() => {
          play(FREQ[note], 2);
          light(note);
          if (i === 0) {
            if (motionOK) setSparks(makeSparks());
            buzz([14, 50, 14, 50, 30]);
          }
          timers.current.push(window.setTimeout(() => release(note), 420));
        }, 420 + i * 95),
      ),
    );
    timers.current.push(
      window.setTimeout(() => {
        window.clearTimeout(coolTimer.current);
        coolTimer.current = window.setTimeout(() => setWarmth(0), 7000);
      }, 900),
    );
  };

  /** Plays back what the visitor just played, wrong notes, timing and all. */
  const hearYours = () => {
    if (replaying) return stopDemo();
    stopDemo();
    setSparks([]);
    setReplaying(true);
    let t = 150;
    take.current.forEach((n, i, all) => {
      const gap = i + 1 < all.length ? Math.min(LONGEST_PAUSE_MS, all[i + 1].at - n.at) : 900;
      timers.current.push(
        window.setTimeout(() => {
          play(FREQ[n.note]);
          light(n.note);
          timers.current.push(window.setTimeout(() => release(n.note), Math.min(300, gap * 0.8)));
        }, t),
      );
      t += gap;
    });
    timers.current.push(window.setTimeout(() => setReplaying(false), t));
  };

  const choose = (id: string | null) => {
    stopDemo();
    setSongId(id);
    setStep(0);
    setMisses(0);
    setRun(0);
    setBestRun(0);
    setSparks([]);
    setDown(new Set());
    take.current = [];
    group.current?.focus({ preventScroll: true });
  };

  /** Plays the whole melody once, lighting each key, so the visitor hears what they are aiming for. */
  const listen = () => {
    if (!song) return;
    if (demo !== null) return stopDemo();
    setStep(0);
    setMisses(0);
    setRun(0);
    setBestRun(0);
    take.current = [];
    const beat = 60_000 / song.bpm;
    let t = 0;
    song.notes.forEach((n, i) => {
      const length = n.beats * beat;
      timers.current.push(
        window.setTimeout(() => {
          setDemo(i);
          play(FREQ[n.note], Math.min(RELEASE_S, Math.max(0.5, (length / 1000) * 1.3)));
          light(n.note);
          timers.current.push(window.setTimeout(() => release(n.note), length * 0.8));
        }, t),
      );
      t += length;
    });
    timers.current.push(window.setTimeout(() => setDemo(null), t + 200));
  };

  const open = () => {
    wake();
    if (!song) choose(SONGS[0].id);
    setFull(true);
    dialog.current?.showModal();
    // Where the browser allows it (Android, not iPhone), hide its bars and turn the screen as well.
    void document.documentElement
      .requestFullscreen?.()
      .then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.("landscape"))
      .catch(() => {});
  };
  const onClosed = () => {
    stopDemo();
    cool();
    setDown(new Set());
    setFull(false);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  };

  // The page stays still behind the full-screen piano, and leaving full screen closes it.
  useEffect(() => {
    if (!full) return;
    group.current?.focus({ preventScroll: true });
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    // iPhones paint the strips beside the notch in the page's own colour, so match the stage.
    document.body.style.backgroundColor = root.style.backgroundColor = "#0c0a0a";
    const onChange = () => !document.fullscreenElement && dialog.current?.close();
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      root.style.overflow = before;
      document.body.style.backgroundColor = root.style.backgroundColor = "";
      document.removeEventListener("fullscreenchange", onChange);
    };
  }, [full]);

  /** The song before or after this one, with free play in the same loop. */
  const turn = (by: number) => {
    const ids = [null, ...SONGS.map((s) => s.id)];
    choose(ids[(ids.indexOf(songId) + by + ids.length) % ids.length]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const hit = ALL.find((k) => k.key === e.key.toLowerCase());
    if (!hit) return;
    e.preventDefault();
    press(hit.note, hit.freq);
  };
  const onKeyUp = (e: React.KeyboardEvent) => {
    const hit = ALL.find((k) => k.key === e.key.toLowerCase());
    if (hit) release(hit.note);
  };

  const keyProps = (note: string, freq: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      // preventDefault also stops the browser focusing the piano, so focus it here: playing a key with the pointer turns the keyboard on.
      e.preventDefault();
      group.current?.focus({ preventScroll: true });
      press(note, freq);
    },
    onPointerUp: () => {
      wake();
      release(note);
    },
    onPointerCancel: () => release(note),
    onPointerLeave: () => release(note),
    tabIndex: -1,
    "aria-label": note,
  });

  // Where each chip starts along the lane; the lane slides so the current one sits at its anchor.
  const offsets: number[] = [];
  let laneEnd = 0;
  for (const n of song?.notes ?? []) {
    offsets.push(laneEnd);
    laneEnd += chipWidth(n.beats) + GAP;
  }
  const laneX = -(at < offsets.length ? offsets[at] : laneEnd);

  const action = "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-5 text-sm transition-[background-color,border-color,transform] active:scale-95";
  const chip = "cursor-pointer rounded-full px-3.5 py-1.5 text-sm transition-colors";
  let caption: React.ReactNode;
  if (demo !== null) caption = "Listen first. Your turn when it ends.";
  else if (song && step > 0 && song.notes.length - step <= 3)
    caption = song.notes.length - step === 1 ? "Last one." : "Nearly there.";
  else if (target)
    caption = (
      <>
        Next: <span className="font-medium text-white">{name(target)}</span>. Tap the glowing key
        {!touch && (
          <>
            {" "}
            or press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-sans text-white uppercase">{KEY_OF[target]}</kbd>
          </>
        )}
        .
      </>
    );
  else if (touch) caption = "Tap a key to play.";
  else if (listening)
    caption = (
      <>
        <span className="text-[#b998ff]">Keyboard on.</span> A to ; for white notes, W E T Y U O P for black.
      </>
    );
  else caption = "Tap a key, or click the piano and play with your keyboard.";

  // Drawn in the page and, on touch screens, again in the full-screen dialog.
  const glowLayer = (inDialog: boolean) => (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0 bg-[linear-gradient(100deg,#35108f,#7d0f86_55%,#a8333b)] transition-opacity duration-1000 ease-out"
          style={{ opacity: warmth }}
        />
        <div className="absolute inset-x-5 inset-y-0 sm:inset-x-8">
          <div className={`relative mx-auto h-full ${inDialog ? "" : "max-w-3xl"}`}>
            {blooms.map((b) => (
              <motion.span
                key={b.id}
                className="absolute bottom-0 h-72 w-72 rounded-full"
                style={{
                  left: `calc(${X_OF[b.note] * 100}% - 9rem)`,
                  background: `radial-gradient(circle, hsl(${hueOf(b.note)} 95% 62% / 0.6), transparent 68%)`,
                }}
                initial={{ opacity: 0, y: 60, scale: 0.5 }}
                animate={{ opacity: [0, 1, 0], y: -190, scale: 1.35 }}
                transition={{ duration: 2.2, ease: "easeOut", times: [0, 0.2, 1] }}
                onAnimationComplete={() => setBlooms((all) => all.filter((x) => x.id !== b.id))}
              />
            ))}
          </div>
        </div>
      </div>
  );
  const lane = (inDialog: boolean) => (
    <div aria-hidden="true" className={`relative ${inDialog ? "h-16 shrink-0" : "mt-6 h-20"} [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]`}>
        {song ? (
          <>
            <span className="absolute inset-y-2 left-[30%] w-px bg-white/10" />
            <motion.ol
              className="absolute inset-y-0 left-[30%] flex items-center"
              style={{ gap: GAP }}
              animate={{ x: laneX }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              {song.notes.map((n, i) => {
                const played = demo === null ? i < step : i < demo;
                const current = i === at && !done;
                return (
                  <li key={i} className="grid shrink-0 place-items-center" style={{ width: chipWidth(n.beats) }}>
                    {played ? (
                      <motion.span
                        className={`block h-2.5 w-2.5 rounded-full transition-colors duration-700 ${lit ? "bg-white" : "bg-brand"}`}
                        initial={motionOK && demo === null ? { scale: 2.4 } : false}
                        animate={done && motionOK ? { scale: [1, 1.9, 1] } : { scale: 1 }}
                        transition={{ duration: 0.5, delay: done ? i * 0.025 : 0 }}
                      />
                    ) : current ? (
                      <motion.span
                        key={nudge}
                        className="relative grid h-14 w-full place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-end text-lg font-medium uppercase ring-1 ring-white/40 shadow-[0_10px_40px_-10px_rgba(124,61,253,0.9)]"
                        initial={nudge && motionOK ? { x: 0 } : false}
                        animate={nudge && motionOK ? { x: [0, -6, 6, -3, 0] } : undefined}
                        transition={{ duration: 0.35 }}
                      >
                        {name(n.note)}
                        {!touch && <span className="absolute bottom-1 text-[9px] leading-none text-white">key {KEY_OF[n.note]}</span>}
                      </motion.span>
                    ) : (
                      <span className="grid h-10 w-full place-items-center rounded-xl border border-white/25 text-sm text-white/75">{name(n.note)}</span>
                    )}
                  </li>
                );
              })}
            </motion.ol>
            {done && (
              <motion.div
                className="absolute inset-y-0 left-[30%] flex items-center gap-4 pl-6"
                initial={motionOK ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <p className="text-lg sm:text-xl">
                  {song.title}, played
                  <motion.span
                    className="dd-dot"
                    style={{ background: "currentColor" }}
                    initial={motionOK ? { y: -28, opacity: 0 } : false}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 14, delay: 0.6 }}
                  />
                </p>
              </motion.div>
            )}
          </>
        ) : (
          <p className="flex h-full items-center justify-center text-center text-white/50">Play anything, or pick a song and follow the light.</p>
        )}
      </div>
  );
  const keyboard = (inDialog: boolean) => (
    <div
        ref={inDialog === full ? group : undefined}
        tabIndex={0}
        role="group"
        aria-label={touch ? "A small piano. Tap the keys to play." : "A small piano. Press keys A to semicolon for white notes, W E T Y U O P for black notes."}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onFocus={() => setListening(true)}
        onBlur={() => {
          setListening(false);
          setDown(new Set());
        }}
        className={`relative flex w-full touch-none select-none rounded-xl bg-black p-2 pt-4 outline-none ring-white/40 [-webkit-touch-callout:none] focus-visible:ring-2 ${
          inDialog ? "min-h-0 flex-1" : "mx-auto mt-4 h-44 max-w-3xl sm:h-52"
        }`}
      >
        {WHITE.map((k) => {
          const glow = target === k.note;
          return (
            <button
              key={k.note}
              type="button"
              {...keyProps(k.note, k.freq)}
              className={`${figtreeBoldClass} relative mx-px flex flex-1 items-end justify-center overflow-hidden rounded-b-md pb-2.5 text-lg uppercase transition-[background-color,color,transform] duration-100 sm:text-xl ${
                down.has(k.note) ? "translate-y-[3px] bg-brand-soft-start text-white" : "bg-white text-[#2a2630]"
              }`}
            >
              {glow && !down.has(k.note) && (
                <motion.span
                  className="absolute inset-0 bg-gradient-to-t from-[#b998ff] via-[#b998ff]/40 to-transparent"
                  initial={false}
                  animate={motionOK ? { opacity: [0.55, 1, 0.55] } : { opacity: 1 }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <span aria-hidden="true" className={`relative ${glow && !down.has(k.note) ? "text-brand-end" : ""}`}>
                {touch ? name(k.note) : k.key}
              </span>
            </button>
          );
        })}
        {BLACK.map((k) => (
          <button
            key={k.note}
            type="button"
            {...keyProps(k.note, k.freq)}
            style={{ left: `calc(0.5rem + (100% - 1rem) * ${(k.after + 1) / WHITE.length})` }}
            className={`${figtreeBoldClass} absolute top-4 z-10 flex h-[55%] -translate-x-1/2 items-end justify-center overflow-hidden rounded-b-md pb-2 text-base uppercase transition-[background-color,color,transform] duration-100 ${inDialog ? "w-[6%]" : "w-[1.6rem]"} ${
              down.has(k.note) ? "translate-y-[3px] bg-brand" : "bg-[#1c1a1f]"
            } ${target === k.note ? "text-white" : "text-white/90"}`}
          >
            {target === k.note && !down.has(k.note) && (
              <motion.span
                className="absolute inset-0 bg-gradient-to-t from-brand-soft-start via-brand-soft-start/60 to-transparent"
                initial={false}
                animate={motionOK ? { opacity: [0.55, 1, 0.55] } : { opacity: 1 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
            <span aria-hidden="true" className="relative">
              {touch ? name(k.note) : k.key}
            </span>
          </button>
        ))}
      </div>
  );

  const left = SONGS.filter((s) => !played.includes(s.id) && s.id !== songId);
  const at0 = SONGS.findIndex((s) => s.id === songId);
  const next = SONGS.map((_, i) => SONGS[(at0 + 1 + i) % SONGS.length]).find((s) => left.includes(s));
  const verdict = misses === 0 ? "Not a single wrong note." : misses <= 3 ? `Only ${misses} wrong ${misses === 1 ? "note" : "notes"}.` : "You got to the end, which is the hard part.";
  const progress = song ? at / song.notes.length : 0;

  const workWithMe = (e: React.MouseEvent) => {
    if (!full) return;
    // Close first, or the page behind cannot scroll to the invitation.
    e.preventDefault();
    dialog.current?.close();
    window.setTimeout(() => document.querySelector("#contact h2")?.scrollIntoView({ behavior: motionOK ? "smooth" : "auto", block: "center" }), 350);
  };
  const rise = (delay: number) => ({
    initial: motionOK ? { opacity: 0, y: 10 } : (false as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  /** After the flourish: how it went, something to keep, somewhere to go. */
  const finale = (
    <div key={songId} className="flex flex-col items-center gap-3 text-center">
      <motion.p {...rise(0.9)} className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-white/85">
        <span>
          {verdict}
          {misses > 0 && bestRun >= RUN_FROM && ` Longest run: ${bestRun}.`}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-flex gap-1">
            {SONGS.map((s) => (
              <span key={s.id} className={`h-2 w-2 rounded-full ${played.includes(s.id) ? "bg-white" : "border border-white/45"}`} />
            ))}
          </span>
          {played.length} of {SONGS.length} songs
        </span>
      </motion.p>
      <motion.div {...rise(1.05)} className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={hearYours} className={`${action} border border-white/40 hover:border-white`}>
          {replaying ? "Stop" : "Hear yours back"}
        </button>
        <button type="button" onClick={() => choose(next ? next.id : null)} className={`${action} bg-white text-black hover:bg-[#e4d8ff]`}>
          {next ? `Next: ${next.title}` : "Play freely"}
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
        {!full && (
          <button type="button" onClick={() => choose(songId)} className={`${action} hover:bg-white/10`}>
            Play again
          </button>
        )}
      </motion.div>
      <motion.p {...rise(1.9)} className="text-sm text-white/85">
        {left.length === 0 ? "All five. We'd probably get along. " : "That little lift at the end was designed. I'd enjoy building one with you. "}
        <a href="#contact" onClick={workWithMe} className="whitespace-nowrap border-b border-white/60 py-1 text-white hover:border-white">
          Work with me
        </a>
      </motion.p>
    </div>
  );

  const extras = (
    <>
      {/* How far through the song: a line along the top edge that fills as it is played */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1 origin-left bg-gradient-to-r from-[#b998ff] to-[#ff8a3d] transition-transform duration-300 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {sparks.map((s, i) => (
          <motion.span
            key={`${songId}-${i}`}
            className="absolute bottom-[30%] rounded-full"
            style={{ left: `${s.x}%`, width: s.size, height: s.size, background: s.colour }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: [0, s.dx * 0.6, s.dx], y: [0, -s.up, 60], opacity: [1, 1, 0], scale: [0.4, 1, 0.8] }}
            transition={{ duration: s.seconds, delay: s.delay, times: [0, 0.42, 1], ease: ["easeOut", "easeIn"] }}
          />
        ))}
      </div>
    </>
  );
  /** The run counter, which gives a small hop with every right note. */
  const runBadge = run >= RUN_FROM && !done && (
    <motion.span
      key={run}
      initial={motionOK ? { scale: 1.18 } : false}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 18 }}
      className="inline-block text-sm font-medium whitespace-nowrap tabular-nums text-white"
    >
      {run} in a row
    </motion.span>
  );

  const round = "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 text-white active:bg-white/25";

  return (
    <div className="relative isolate">
      {/* The light spilling past the stage onto the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-8 inset-x-0 -z-10 rounded-[3rem] bg-gradient-to-r from-[#7c3dfd] via-[#d122c4] to-[#ff8a3d] blur-3xl transition-opacity duration-1000 ease-out"
        style={{ opacity: warmth * 0.5 }}
      />
      {phone ? (
        <button
          type="button"
          onClick={open}
          className="block w-full cursor-pointer overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#35108f,#7d0f86_60%,#a8333b)] pt-7 text-center text-white"
        >
          <span className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-white px-6 text-lg text-black">
            <Maximize2 aria-hidden="true" className="h-5 w-5" />
            Play the piano
          </span>
          <span className="mt-3 block text-sm text-white/85">Opens full screen. Turn your phone sideways.</span>
          {/* A picture of the keys, running off both edges */}
          <span aria-hidden="true" className="relative -mx-6 mt-7 flex h-32 bg-black pt-2">
            {WHITE.map((k) => (
              <span key={k.note} className="mx-px flex-1 rounded-b-md bg-white" />
            ))}
            {BLACK.map((k) => (
              <span
                key={k.note}
                className="absolute top-2 h-[58%] w-[6%] -translate-x-1/2 rounded-b-md bg-[#1c1a1f]"
                style={{ left: `${((k.after + 1) / WHITE.length) * 100}%` }}
              />
            ))}
          </span>
        </button>
      ) : (
        <div data-lit={lit || undefined} className="relative isolate overflow-hidden rounded-3xl bg-[#0c0a0a] p-5 text-white sm:p-8">
          {/* The stage: colour that builds with the playing, and light rising from each key */}
          {glowLayer(false)}
          {extras}
          {/* What to play */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Choose what to play" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!song} onClick={() => choose(null)} className={`${chip} ${!song ? "bg-white text-black" : "bg-white/10 text-white/80 hover:bg-white/20"}`}>
            Free play
          </button>
          {SONGS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={songId === s.id}
              onClick={() => choose(s.id)}
              className={`${chip} ${songId === s.id ? "bg-white text-black" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
            >
              {s.title}
              {played.includes(s.id) && (
                <>
                  <span aria-hidden="true" className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-current align-middle" />
                  <span className="sr-only"> (played)</span>
                </>
              )}
            </button>
          ))}
        </div>
        {touch && (
          <button type="button" onClick={open} className={`${chip} inline-flex items-center gap-2 bg-white text-black`}>
            <Maximize2 aria-hidden="true" className="h-4 w-4" />
            Full screen
          </button>
        )}
        {song && (
          <div className="flex items-center gap-4 text-sm">
            {runBadge}
            <span className="tabular-nums text-white/80">
              {Math.min(step, song.notes.length)} / {song.notes.length}
            </span>
            <button type="button" onClick={listen} className={`${chip} border border-white/20 hover:border-white/50`}>
              {demo !== null ? "Stop" : "Listen first"}
            </button>
          </div>
        )}
      </div>
          {/* The lane: notes to come, the one to play, and dots for the ones played */}
          {lane(false)}
          {keyboard(false)}
    <div className={`mt-4 ${song ? "min-h-[9rem] sm:min-h-[8rem]" : "min-h-[1.5rem]"}`}>
            <div aria-live="polite">{done ? finale : <p className="text-center text-sm text-white/85">{caption}</p>}</div>
          </div>
        </div>
      )}

      {touch && (
        <dialog
          ref={dialog}
          aria-label="Piano, full screen"
          onClose={onClosed}
          className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none touch-none overflow-hidden overscroll-none bg-[#0c0a0a] text-white [container-type:size]"
        >
          {full && (
            <div className="absolute top-1/2 left-1/2 isolate flex h-[100cqh] w-[100cqw] -translate-x-1/2 -translate-y-1/2 flex-col gap-2 overflow-hidden p-3 select-none portrait:h-[100cqw] portrait:w-[100cqh] portrait:rotate-90">
              {glowLayer(true)}
              {extras}
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" onClick={() => turn(-1)} aria-label="Previous song" className={round}>
                  <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                </button>
                <p aria-live="polite" className="max-w-64 min-w-0 flex-1 truncate text-center text-base">
                  {song?.title ?? "Free play"}
                </p>
                <button type="button" onClick={() => turn(1)} aria-label="Next song" className={round}>
                  <ChevronRight aria-hidden="true" className="h-5 w-5" />
                </button>
                <span className="ml-auto text-sm whitespace-nowrap tabular-nums text-white/80">
                  {runBadge || (song && `${Math.min(step, song.notes.length)} / ${song.notes.length}`)}
                </span>
                {song && (
                  <button type="button" onClick={replaying ? stopDemo : done ? () => choose(songId) : listen} className="min-h-11 shrink-0 cursor-pointer rounded-full border border-white/30 px-4 text-sm active:bg-white/15">
                    {replaying ? "Stop" : done ? "Play again" : demo !== null ? "Stop" : "Listen first"}
                  </button>
                )}
                <button type="button" onClick={() => dialog.current?.close()} aria-label="Close the piano" className={round}>
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
              {lane(true)}
              {keyboard(true)}
              {done && !replaying && (
                <motion.div
                  key={songId}
                  aria-live="polite"
                  className="absolute inset-x-3 bottom-3 top-[8.25rem] z-20 grid place-items-center rounded-xl bg-black/[0.93] p-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.9 }}
                >
                  {finale}
                </motion.div>
              )}
            </div>
          )}
        </dialog>
      )}
    </div>
  );
}
