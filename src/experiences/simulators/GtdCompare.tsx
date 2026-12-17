"use client";

import { gtdDemo, type DemoUnit, type OfferMode } from "@/content/demo-data/gtd";
import { SimulatorFrame, btnPrimary, btnSecondary, usePersistentState } from "./shared";

type State = { mode: OfferMode; selected: string | null; shortlist: string[]; requested: string | null };
const initial: State = { mode: "buy", selected: null, shortlist: [], requested: null };

const money = (n: number) => `${gtdDemo.currency} ${n.toLocaleString("en-GH")}`;
const modes: { id: OfferMode; label: string }[] = [
  { id: "buy", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "lease", label: "Lease" },
];

function terms(unit: DemoUnit, mode: OfferMode): string[] | null {
  if (mode === "buy" && unit.offers.buy) return [`Price ${money(unit.offers.buy.price)}`];
  if (mode === "rent" && unit.offers.rent) {
    const r = unit.offers.rent;
    return [`${money(r.perMonth)} a month`, `Minimum ${r.minimumMonths} months`, `${r.upfrontMonths} months upfront (${money(r.perMonth * r.upfrontMonths)})`];
  }
  if (mode === "lease" && unit.offers.lease) {
    const l = unit.offers.lease;
    return [`${l.years}-year lease`, `${money(l.upfront)} upfront`, l.renewal];
  }
  return null;
}

const describe = (u: DemoUnit) => `${u.type}${u.bedrooms ? `, ${u.bedrooms} bedroom${u.bedrooms > 1 ? "s" : ""}` : ""}`;

/** A model of GTD's comparison: real terms per mode, one unit in the list and on the plan. */
export default function GtdCompare() {
  const [state, setState, reset] = usePersistentState<State>("gtd-compare", initial);
  const units = gtdDemo.units;
  const available = units.filter((u) => terms(u, state.mode));
  const selected = units.find((u) => u.id === state.selected) ?? null;

  const select = (id: string) => setState((s) => ({ ...s, selected: id, requested: null }));
  const toggleShortlist = (id: string) =>
    setState((s) => ({
      ...s,
      shortlist: s.shortlist.includes(id) ? s.shortlist.filter((x) => x !== id) : [...s.shortlist, id].slice(-3),
    }));

  return (
    <SimulatorFrame
      title={`${gtdDemo.development}, by ${gtdDemo.developer}`}
      description="Choose how you want to live there, then pick a unit in the list or on the plan: it is the same unit, with the same ID, in both."
      onReset={reset}
    >
      <div role="radiogroup" aria-label="How do you want to live there?" className="inline-flex rounded-full bg-surface p-1">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={state.mode === m.id}
            onClick={() => setState((s) => ({ ...s, mode: m.id }))}
            className={`rounded-full px-5 py-2 text-sm font-bold uppercase ${state.mode === m.id ? "bg-inverse text-inverse-foreground" : ""}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Site plan */}
        <div>
          <p className="text-sm text-muted-foreground">Site plan · {gtdDemo.location}</p>
          <div className="relative mt-2 rounded-2xl bg-[#e9e2d3] p-4 text-black">
            <svg aria-hidden="true" viewBox="0 0 600 260" className="absolute inset-0 h-full w-full">
              <path d="M0 140 C 200 120, 380 160, 600 128" stroke="#c9bfa9" strokeWidth="26" fill="none" />
              <circle cx="300" cy="112" r="14" fill="#8fae7a" />
            </svg>
            <div className="relative grid grid-cols-6 gap-2" style={{ gridTemplateRows: "repeat(2, 5.5rem)", rowGap: "3.5rem" }}>
              {units.map((u) => {
                const offered = Boolean(terms(u, state.mode));
                const isSelected = state.selected === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => select(u.id)}
                    aria-pressed={isSelected}
                    aria-label={`Unit ${u.id}, ${describe(u)}${offered ? "" : `, not offered to ${state.mode}`}`}
                    style={{ gridRow: u.row + 1, gridColumn: u.col + 1 }}
                    className={`rounded-lg border-2 text-sm font-bold transition ${
                      isSelected
                        ? "border-[#7c3dfd] bg-[#7c3dfd] text-white"
                        : offered
                          ? "border-black/30 bg-white hover:border-black"
                          : "border-dashed border-black/20 bg-white/40 text-black/40"
                    }`}
                  >
                    {u.id}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Solid units are offered to {state.mode}; dashed ones are not.</p>
        </div>

        {/* List */}
        <div>
          <p className="text-sm text-muted-foreground">
            {available.length} of {units.length} units offered to {state.mode}
          </p>
          <ul className="mt-2 max-h-[22rem] space-y-2 overflow-y-auto pr-1" aria-label="Units">
            {available.map((u) => {
              const t = terms(u, state.mode)!;
              const isSelected = state.selected === u.id;
              const listed = state.shortlist.includes(u.id);
              return (
                <li key={u.id} className={`rounded-2xl border-2 p-3 ${isSelected ? "border-brand" : "border-transparent bg-surface"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <button type="button" onClick={() => select(u.id)} className="text-left" aria-pressed={isSelected}>
                      <span className="font-bold">Unit {u.id}</span> <span className="text-muted-foreground">· {describe(u)}</span>
                    </button>
                    <button type="button" onClick={() => toggleShortlist(u.id)} aria-pressed={listed} className="shrink-0 text-xs uppercase underline-offset-4 hover:underline">
                      {listed ? "Shortlisted" : "Shortlist"}
                    </button>
                  </div>
                  <ul className="mt-1 text-sm">
                    {t.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2" aria-live="polite">
        <div className="rounded-2xl bg-surface p-4">
          {selected ? (
            <>
              <p className="font-bold">
                Unit {selected.id} · {describe(selected)}
              </p>
              {terms(selected, state.mode) ? (
                <>
                  <p className="mt-1 text-sm text-muted-foreground">Provider: {gtdDemo.developer}</p>
                  {state.requested === selected.id ? (
                    <p className="mt-3 text-sm">
                      Viewing request ready. In the product it goes to {gtdDemo.developer}, with no account needed. Here nothing is
                      sent.
                    </p>
                  ) : (
                    <button type="button" className={`${btnPrimary} mt-3`} onClick={() => setState((s) => ({ ...s, requested: selected.id }))}>
                      Request a viewing
                    </button>
                  )}
                </>
              ) : (
                <p className="mt-2 text-sm">This unit is not offered to {state.mode}. Try another way of living there.</p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Pick a unit in the list or on the plan.</p>
          )}
        </div>
        <div className="rounded-2xl bg-surface p-4">
          <p className="font-bold">Shortlist (on this device)</p>
          {state.shortlist.length === 0 ? (
            <p className="mt-1 text-sm text-muted-foreground">Up to three units, kept in this browser.</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {state.shortlist.map((id) => (
                <li key={id}>
                  <button type="button" className={btnSecondary} onClick={() => select(id)}>
                    {id}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </SimulatorFrame>
  );
}
