"use client";

import { useState } from "react";
import LogoIsland, { type LogoStatus } from "@/experiences/logo/LogoIsland";
import type { LogoStats } from "@/experiences/logo/LogoScene";
import { displaySerif } from "@/lib/fonts";

function describe(status: LogoStatus) {
  switch (status.state) {
    case "poster":
      return `Poster (${status.reason})`;
    case "loading":
      return "Loading the 3D scene…";
    case "live":
      return "3D scene running";
    case "fallback":
      return `Poster fallback (${status.reason})`;
  }
}

export default function LogoPlaygroundView() {
  const [status, setStatus] = useState<LogoStatus>({ state: "poster", reason: "waiting to scroll into view" });
  const [stats, setStats] = useState<LogoStats | null>(null);
  const [forcePoster, setForcePoster] = useState(false);
  const [ignoreFpsFloor, setIgnoreFpsFloor] = useState(false);

  return (
    <div className="px-4 lg:px-20 pt-32 pb-24">
      <p className="uppercase text-sm text-muted-foreground">Playground · prototype</p>
      <h1 className={`${displaySerif.className} text-5xl lg:text-7xl mt-3`}>3D logo</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        The Devedem mark, extruded in the browser from its vector paths with three.js. Move the mouse to turn it, and
        click or tap it to spin. It never loads with reduced motion, data saver or on low-memory devices, and it returns
        to the flat mark if the frame rate drops below 30 fps.
      </p>

      <div className="mt-10 grid grid-cols-12 gap-6">
        <LogoIsland
          className="col-span-12 lg:col-span-8 aspect-square lg:aspect-[4/3] my-card bg-surface-soft overflow-hidden"
          forcePoster={forcePoster}
          ignoreFpsFloor={ignoreFpsFloor}
          onStatus={setStatus}
          onStats={setStats}
        />
        <div className="col-span-12 lg:col-span-4 my-card bg-surface-soft p-6 self-start">
          <h2 className="uppercase text-sm text-muted-foreground">Test readout</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-base" aria-live="polite">
            <dt className="text-muted-foreground">Mode</dt>
            <dd>{describe(status)}</dd>
            <dt className="text-muted-foreground">Frame rate</dt>
            <dd>{stats && status.state === "live" ? `${stats.fps} fps` : "–"}</dd>
            <dt className="text-muted-foreground">Pixel ratio</dt>
            <dd>{stats ? stats.dpr.toFixed(2) : "–"}</dd>
            <dt className="text-muted-foreground">Renderer</dt>
            <dd>{stats?.renderer ?? "–"}</dd>
          </dl>
          <label className="mt-6 flex items-center gap-3 text-base">
            <input type="checkbox" checked={forcePoster} onChange={(e) => setForcePoster(e.target.checked)} />
            Show the poster only
          </label>
          <label className="mt-3 flex items-center gap-3 text-base">
            <input type="checkbox" checked={ignoreFpsFloor} onChange={(e) => setIgnoreFpsFloor(e.target.checked)} />
            Ignore the 30 fps floor (testing only)
          </label>
          <p className="mt-6 text-sm text-muted-foreground">
            Budget: under 250 kB for the 3D chunk, first frame within 1 s, 30 fps floor on mobile. Mark designed by
            Governor.
          </p>
        </div>
      </div>
    </div>
  );
}
