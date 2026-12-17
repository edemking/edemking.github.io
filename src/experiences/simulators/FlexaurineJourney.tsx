"use client";

import { flexaurineDemo, type DemoEvent } from "@/content/demo-data/flexaurine";
import { SimulatorFrame, btnSecondary, usePersistentState } from "./shared";

type TicketStatus = "registered" | "reserved" | "issued" | "checked-in";
type State = { city: string | null; tickets: Record<string, TicketStatus> };
const initial: State = { city: null, tickets: {} };

const price = (e: DemoEvent) => (e.price === 0 ? "Free" : `€${e.price}`);
const statusLabel: Record<TicketStatus, string> = {
  registered: "Going",
  reserved: "Payment not verified",
  issued: "Ticket issued",
  "checked-in": "Checked in",
};
const statusClass: Record<TicketStatus, string> = {
  registered: "bg-emerald-200 text-emerald-950",
  reserved: "bg-[#ffe27a] text-black",
  issued: "bg-emerald-200 text-emerald-950",
  "checked-in": "bg-emerald-200 text-emerald-950",
};

/** A model of Flexaurine's journey: choose a city, decide to go, and a stamp follows the door. */
export default function FlexaurineJourney() {
  const [state, setState, reset] = usePersistentState<State>("flexaurine-journey", initial);
  const city = flexaurineDemo.cities.find((c) => c.id === state.city) ?? null;
  const allEvents = flexaurineDemo.cities.flatMap((c) => c.events);
  const stamps = allEvents.filter((e) => state.tickets[e.id] === "checked-in");

  const setTicket = (id: string, status: TicketStatus) => setState((s) => ({ ...s, tickets: { ...s.tickets, [id]: status } }));

  return (
    <SimulatorFrame
      title="From a city to a stamp"
      description="Pick a city, decide to go, and watch when the passport stamp actually appears."
      onReset={reset}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <div>
          <label className="block text-sm text-muted-foreground" htmlFor="flex-city">
            City (chosen from a list; your location is not used)
          </label>
          <select
            id="flex-city"
            value={state.city ?? ""}
            onChange={(e) => setState((s) => ({ ...s, city: e.target.value || null }))}
            className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2 sm:w-64"
          >
            <option value="">Choose a city</option>
            {flexaurineDemo.cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {city && (
            <ul className="mt-5 space-y-3" aria-label={`Coming up in ${city.name}`}>
              {city.events.map((e) => {
                const status = state.tickets[e.id];
                return (
                  <li key={e.id} className="rounded-2xl bg-[#1d1a20] p-4 text-white">
                    <div className="flex flex-wrap items-center gap-2 text-xs uppercase">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${e.ownership === "sold" ? "bg-[#ff5fa2] text-black" : "bg-white text-black"}`}>
                        {e.ownership === "sold" ? "Sold by Flexaurine" : "Promoted, run elsewhere"}
                      </span>
                      <span className="text-white/70">
                        {e.scene} · {e.when}
                      </span>
                    </div>
                    <p className="mt-2 text-2xl font-bold uppercase tracking-tight">{e.title}</p>
                    <p className="text-sm text-white/70">
                      Host: {e.host} · <span className="font-bold text-[#ffe27a]">{price(e)}</span>
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2" aria-live="polite">
                      {status && (
                        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusClass[status]}`}>{statusLabel[status]}</span>
                      )}
                      {!status && e.ownership === "promoted" && (
                        <p className="text-sm text-white/80">Tickets come from the host, not from Flexaurine.</p>
                      )}
                      {!status && e.ownership === "sold" && (
                        <button
                          type="button"
                          className="rounded-full bg-[#ff5fa2] px-4 py-2 text-sm font-bold uppercase text-black"
                          onClick={() => setTicket(e.id, e.price === 0 ? "registered" : "reserved")}
                        >
                          {e.price === 0 ? "I'm going" : "Reserve"}
                        </button>
                      )}
                      {status === "reserved" && (
                        <>
                          <p className="w-full text-sm text-white/80">A ticket is issued only after the payment is verified.</p>
                          <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-bold uppercase text-black" onClick={() => setTicket(e.id, "issued")}>
                            Simulate verified payment
                          </button>
                        </>
                      )}
                      {(status === "registered" || status === "issued") && (
                        <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-bold uppercase text-black" onClick={() => setTicket(e.id, "checked-in")}>
                          Simulate the door check
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="self-start rounded-2xl bg-[#f6efe2] p-4 text-black">
          <p className="text-xs uppercase">Passport</p>
          <p className="mt-1 text-4xl font-bold tabular-nums" aria-live="polite">
            {stamps.length} <span className="text-base font-normal">stamp{stamps.length === 1 ? "" : "s"}</span>
          </p>
          <p className="mt-2 text-sm">A stamp follows the door: reserving or holding a ticket adds nothing.</p>
          {stamps.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {stamps.map((e) => (
                <li key={e.id} className="rounded-lg border border-dashed border-black/40 px-2 py-1">
                  {e.title}
                </li>
              ))}
            </ul>
          )}
          {Object.keys(state.tickets).length > 0 && (
            <button type="button" className={`${btnSecondary} mt-4 border-black/30`} onClick={() => setState((s) => ({ ...s, tickets: {} }))}>
              Clear tickets
            </button>
          )}
        </div>
      </div>
      {!city && <p className="mt-4 text-sm text-muted-foreground">Start by choosing a city.</p>}
    </SimulatorFrame>
  );
}
