"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type SyntheticEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { onGroundsDemo, type OnGroundsView } from "@/content/demo-data/ongrounds";
import { SimulatorFrame, btnPrimary } from "./shared";

type Picture = "loading" | "ready" | "failed";
const WAITING: Record<OnGroundsView, Picture> = { today: "loading", planned: "loading" };
const FIRST_TRY: Record<OnGroundsView, number> = { today: 0, planned: 0 };

/** Waits shorter than this pass without a message; longer than the second one, we say it is slow. */
const SHOW_AFTER_MS = 250;
const SLOW_AFTER_MS = 8000;

/** The one switch in OnGrounds, on two captures taken from the same spot. The app itself opens on its own page. */
export default function OnGroundsViews() {
  const { views, appPath } = onGroundsDemo;
  const [view, setView] = useState<OnGroundsView>("today");
  const [pictures, setPictures] = useState(WAITING);
  const [attempts, setAttempts] = useState(FIRST_TRY);
  const [wait, setWait] = useState<"" | "waiting" | "slow">("");

  const current = views.find((v) => v.id === view)!;
  const status = pictures[view];

  useEffect(() => {
    setWait("");
    if (status !== "loading") return;
    const timers = [window.setTimeout(() => setWait("waiting"), SHOW_AFTER_MS), window.setTimeout(() => setWait("slow"), SLOW_AFTER_MS)];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [view, status]);

  const mark = useCallback((id: OnGroundsView, to: Picture) => setPictures((all) => ({ ...all, [id]: to })), []);
  // These must stay the same between renders: next/image requests the picture again when onError changes.
  const arrived = useCallback((e: SyntheticEvent<HTMLImageElement>) => mark(e.currentTarget.dataset.view as OnGroundsView, "ready"), [mark]);
  const failed = useCallback((e: SyntheticEvent<HTMLImageElement>) => mark(e.currentTarget.dataset.view as OnGroundsView, "failed"), [mark]);
  const retry = () => {
    mark(view, "loading");
    setAttempts((all) => ({ ...all, [view]: all[view] + 1 }));
  };

  return (
    <SimulatorFrame
      title="Standing on plot 14"
      description="Two real screenshots of the app's made-up example estate, taken from the same spot. Switch between them and watch the ground in front of you."
      onReset={() => setView("today")}
    >
      <div role="group" aria-label="Show the estate" className="inline-flex rounded-full bg-surface p-1">
        {views.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={() => setView(v.id)}
            className={`min-h-11 cursor-pointer rounded-full px-5 text-sm font-bold uppercase transition active:scale-[0.97] ${
              view === v.id ? "bg-inverse text-inverse-foreground" : "hover:bg-ghost"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-2xl bg-surface sm:aspect-[16/10]" aria-busy={status === "loading"}>
        {views.map((v) => (
          <Image
            key={`${v.id}-${attempts[v.id]}`}
            src={v.src}
            alt={v.alt}
            aria-hidden={view !== v.id}
            fill
            sizes="(max-width: 1100px) 100vw, 64rem"
            unoptimized
            loading="eager"
            data-view={v.id}
            onLoad={arrived}
            onError={failed}
            className={`object-cover transition-opacity duration-500 ${view === v.id && pictures[v.id] === "ready" ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        {status === "loading" && wait && (
          <p role="status" className="absolute inset-0 grid place-items-center p-6 text-center text-muted-foreground">
            {wait === "slow" ? "Still loading the picture. Your connection may be slow." : "Loading the picture…"}
          </p>
        )}
        {status === "failed" && (
          <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center gap-4 p-6 text-center">
            <p>This picture did not load. Check your connection, then try again.</p>
            <button type="button" onClick={retry} className={`${btnPrimary} min-h-11 cursor-pointer active:scale-[0.97]`}>
              Try again
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <p aria-live="polite" className="max-w-[48ch] sm:min-h-[3lh]">
          <span className="font-bold">{current.label}.</span> {current.note}
        </p>
        <a
          href={appPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-inverse px-6 py-3 text-inverse-foreground transition hover:bg-brand hover:text-white active:scale-[0.97]"
        >
          Open the full app
          <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </SimulatorFrame>
  );
}
