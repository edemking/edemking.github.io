"use client";

import { useMemo, useRef } from "react";
import { claimsDemo, type ClaimsRegion } from "@/content/demo-data/claims";
import { SimulatorFrame, usePersistentState } from "./shared";

type Measure = "claims" | "amount" | "delay";
type State = { measure: Measure; region: string | null; view: "map" | "table" };
const initial: State = { measure: "claims", region: null, view: "map" };

const regions = claimsDemo.regions;
const visible = regions.filter((r) => !r.hidden);
const sum = (key: "claims" | "amount") => regions.reduce((n, r) => n + r[key], claimsDemo.unknown[key]);
const TOTAL = { claims: sum("claims"), amount: sum("amount") };

const cedis = (thousands: number) => `GH₵${(thousands * 1000).toLocaleString("en-GH")}`;

const measures: Record<Measure, { question: string; label: string; full: (n: number) => string; short: (n: number) => string; national: string; note: string }> = {
  claims: {
    question: "Where do claims come from?",
    label: "Claims",
    full: (n) => `${n.toLocaleString("en-GH")} claims`,
    short: String,
    national: `${TOTAL.claims.toLocaleString("en-GH")} claims`,
    note: "A claim is counted once, in the region of the school the borrower attended. It does not show where the borrower lived.",
  },
  amount: {
    question: "How much was claimed?",
    label: "Recorded amount",
    full: cedis,
    short: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}m` : `${n}k`),
    national: cedis(TOTAL.amount),
    note: "This is the amount written on each claim. It is not money approved or paid.",
  },
  delay: {
    question: "How long before a claim is reported?",
    label: "Reporting delay",
    full: (n) => `${n} days`,
    short: (n) => `${n}d`,
    national: `${claimsDemo.nationalDelay} days`,
    note: "This is the middle value: half the claims were reported sooner and half later.",
  },
};

const hiddenText = (r: ClaimsRegion) => (r.hidden === "small" ? "Fewer than 5 claims" : "Not shown");
const hiddenReason = (r: ClaimsRegion) =>
  r.hidden === "small"
    ? "A group this small could point to a person, so no figure is given."
    : "Another region has too few claims to show. With this figure and the total, you could work that one out.";

/** One sentence that puts a region's value in context. */
function context(r: ClaimsRegion, measure: Measure) {
  const rank = visible.filter((v) => v[measure] > r[measure]).length + 1;
  if (measure === "delay") {
    const diff = r.delay - claimsDemo.nationalDelay;
    return diff === 0 ? "The same as the national figure." : `${Math.abs(diff)} days ${diff > 0 ? "longer" : "shorter"} than the national figure of ${claimsDemo.nationalDelay} days.`;
  }
  const share = Math.round((r[measure] / TOTAL[measure]) * 100);
  return `${share}% of the national total${rank === 1 ? ", the most of any region shown" : ""}.`;
}

const press = "cursor-pointer transition active:scale-[0.97]";

/** A model of the product's map: pick a question, pick a region, read one answer. */
export default function ClaimsMap() {
  const [state, setState, reset] = usePersistentState<State>("claims-map", initial);
  const m = measures[state.measure];
  const selected = regions.find((r) => r.id === state.region) ?? null;
  const max = useMemo(() => Math.max(...visible.map((r) => r[state.measure])), [state.measure]);
  const select = (id: string | null) => setState((s) => ({ ...s, region: id }));
  const answerRef = useRef<HTMLDivElement>(null);
  // On a phone the answer sits under the map: bring it into view if the tap left it below the fold.
  const tapRegion = (id: string | null) => {
    select(id);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (id) requestAnimationFrame(() => answerRef.current?.scrollIntoView({ block: "nearest", behavior }));
  };
  // The chosen region is drawn last so its outline is not covered by its neighbours.
  const drawn = selected ? [...regions.filter((r) => r !== selected), selected] : regions;

  return (
    <SimulatorFrame
      title="Claims by region"
      description={`Choose a question, then a region on the map or in the list. Invented figures for ${claimsDemo.period}.`}
      onReset={reset}
    >
      <div role="group" aria-label="Choose a question" className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(measures) as Measure[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={state.measure === id}
            onClick={() => setState((s) => ({ ...s, measure: id }))}
            className={`${press} min-h-12 rounded-2xl border px-4 py-3 text-left ${state.measure === id ? "border-transparent bg-inverse text-inverse-foreground" : "border-border hover:bg-surface"}`}
          >
            {measures[id].question}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="text-sm">
              <span className="block text-muted-foreground">Region</span>
              <select
                value={state.region ?? ""}
                onChange={(e) => select(e.target.value || null)}
                className="mt-1 min-h-11 cursor-pointer rounded-xl border border-border bg-background px-3 text-base"
              >
                <option value="">All Ghana</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <div role="group" aria-label="View" className="flex rounded-full bg-surface p-1 text-sm">
              {(["map", "table"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={state.view === v}
                  onClick={() => setState((s) => ({ ...s, view: v }))}
                  className={`${press} min-h-9 rounded-full px-4 capitalize ${state.view === v ? "bg-inverse text-inverse-foreground" : "hover:bg-ghost"}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {state.view === "map" ? (
            // The list above and the table hold the same choices and figures for keyboards and screen readers.
            <svg aria-hidden="true" data-claims-map viewBox={`-6 -6 ${claimsDemo.width + 12} ${claimsDemo.height + 12}`} className="mx-auto mt-4 block w-full max-w-[26rem] select-none">
              {drawn.map((r) => {
                const on = r === selected;
                const strength = r.hidden ? 0 : 10 + Math.round((r[state.measure] / max) * 55);
                return (
                  <path
                    key={r.id}
                    data-region={r.id}
                    d={r.path}
                    onClick={() => tapRegion(on ? null : r.id)}
                    style={{ fill: r.hidden ? "var(--surface)" : `color-mix(in srgb, var(--brand) ${strength}%, var(--card))` }}
                    className={`cursor-pointer transition-[fill,stroke] duration-300 ${on ? "stroke-foreground" : "stroke-muted-foreground/60 hover:stroke-foreground"}`}
                    strokeWidth={on ? 3 : 1}
                    strokeLinejoin="round"
                  />
                );
              })}
              {regions.map((r) => {
                const text = r.hidden ? "–" : m.short(r[state.measure]);
                const w = 16 + text.length * 8.5;
                return (
                  <g key={r.id} className="pointer-events-none">
                    <rect x={r.x - w / 2} y={r.y - 11} width={w} height={22} rx={11} className={r === selected ? "fill-brand" : "fill-black"} />
                    <text x={r.x} y={r.y + 5} textAnchor="middle" className="fill-white text-[14px] tabular-nums">
                      {text}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <table className="mt-4 w-full text-left text-sm">
              <caption className="sr-only">
                {m.label} by region, {claimsDemo.period}
              </caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="py-2 font-normal">Region</th>
                  <th scope="col" className="py-2 text-right font-normal">{m.label}</th>
                </tr>
              </thead>
              <tbody>
                {[...regions]
                  .sort((a, b) => Number(!!a.hidden) - Number(!!b.hidden) || b[state.measure] - a[state.measure])
                  .map((r) => (
                    <tr key={r.id} className={`border-b border-border ${r === selected ? "bg-surface" : ""}`}>
                      <th scope="row" className="py-2 font-normal">{r.name}</th>
                      <td className="py-2 text-right tabular-nums">{r.hidden ? hiddenText(r) : m.full(r[state.measure])}</td>
                    </tr>
                  ))}
                {state.measure !== "delay" && (
                  <tr>
                    <th scope="row" className="py-2 font-normal">Region not recorded</th>
                    <td className="py-2 text-right tabular-nums">{m.full(claimsDemo.unknown[state.measure])}</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="h-fit rounded-2xl bg-surface p-5 sm:p-6 md:sticky md:top-28">
          <div ref={answerRef} aria-live="polite" data-claims-answer className="scroll-mb-6">
            <p className="text-sm text-muted-foreground">{m.question}</p>
            <p className="mt-4 text-xl">{selected?.name ?? "All Ghana"}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums sm:text-4xl">
              {!selected ? m.national : selected.hidden ? hiddenText(selected) : m.full(selected[state.measure])}
            </p>
            <p className="mt-3">
              {selected
                ? selected.hidden
                  ? hiddenReason(selected)
                  : context(selected, state.measure)
                : state.measure === "delay"
                  ? "Darker regions wait longer."
                  : `Includes ${m.full(claimsDemo.unknown[state.measure])} with no region recorded, which the map cannot show.`}
            </p>
          </div>
          <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">{m.note}</p>
          {selected && (
            <button type="button" onClick={() => select(null)} className={`${press} mt-5 min-h-11 rounded-full border border-border px-5 text-sm hover:bg-ghost`}>
              Back to all Ghana
            </button>
          )}
        </div>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Region outlines simplified from{" "}
        <a href="https://www.geoboundaries.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand">
          geoBoundaries<span className="sr-only"> (opens in a new tab)</span>
        </a>{" "}
        and OpenStreetMap contributors,{" "}
        <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand">
          CC BY-SA 2.0<span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </p>
    </SimulatorFrame>
  );
}
