"use client";

import { AnimatePresence, motion } from "framer-motion";
import { flexaurineDemo, type DemoEvent } from "@/content/demo-data/flexaurine";
import { SimulatorFrame, btnSecondary, usePersistentState } from "./shared";

type TicketStatus = "registered" | "reserved" | "issued" | "checked-in";
type State = { city: string | null; tickets: Record<string, TicketStatus>; communities: string[] };
const initial: State = { city: null, tickets: {}, communities: [] };

/** The journey, in the order someone meets it. */
const STAGES = ["Discover", "Who runs it", "Register", "Ticket", "Check-in", "Stamp", "Community"] as const;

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
  const [state, setState, reset] = usePersistentState<State>("flexaurine-journey-v2", initial);
  const city = flexaurineDemo.cities.find((c) => c.id === state.city) ?? null;
  const allEvents = flexaurineDemo.cities.flatMap((c) => c.events);
  const stamps = allEvents.filter((e) => state.tickets[e.id] === "checked-in");

  const setTicket = (id: string, status: TicketStatus) => setState((s) => ({ ...s, tickets: { ...s.tickets, [id]: status } }));
  const statuses = Object.values(state.tickets);
  const communities = state.communities ?? [];
  // How far along the journey the visitor has come, across every event.
  const reached = [
    Boolean(city),
    Boolean(city),
    statuses.length > 0,
    statuses.some((t) => t === "issued" || t === "registered" || t === "checked-in"),
    stamps.length > 0,
    stamps.length > 0,
    communities.length > 0,
  ];
  const scenes = [...new Set(stamps.map((e) => e.scene))];

  return (
    <SimulatorFrame
      title="From discovering an event to being there"
      description="Pick a city, decide to go, and watch when the passport stamp actually appears. Payments and door checks are simulated."
      onReset={reset}
    >
      <ol className="mb-6 flex flex-wrap gap-1.5" aria-label="Your journey">
        {STAGES.map((stage, i) => (
          <li
            key={stage}
            className={`rounded-full px-3 py-1 text-xs transition-colors duration-500 ${reached[i] ? "bg-[#ff5fa2] font-bold text-black" : "bg-surface text-muted-foreground"}`}
          >
            {stage}
            <span className="sr-only">{reached[i] ? " (reached)" : " (not yet)"}</span>
          </li>
        ))}
      </ol>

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
                        <motion.span
                          key={status}
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 420, damping: 18 }}
                          className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusClass[status]}`}
                        >
                          {statusLabel[status]}
                        </motion.span>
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
                    <AnimatePresence>
                      {(status === "issued" || status === "registered") && (
                        <motion.div
                          initial={{ opacity: 0, y: 24, rotate: -3 }}
                          animate={{ opacity: 1, y: 0, rotate: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ type: "spring", stiffness: 260, damping: 20 }}
                          className="mt-4 flex items-center gap-4 rounded-xl bg-[#ffe27a] p-3 text-black"
                        >
                          <span aria-hidden="true" className="grid h-12 w-12 shrink-0 grid-cols-4 gap-0.5 rounded bg-black p-1">
                            {Array.from({ length: 16 }, (_, k) => (
                              <span key={k} className={(k * 7 + e.id.length) % 3 ? "bg-white" : "bg-black"} />
                            ))}
                          </span>
                          <span className="text-sm">
                            <span className="block font-bold uppercase">{status === "issued" ? "Ticket issued" : "You're on the list"}</span>
                            Show this at the door. Demo code, not a real ticket.
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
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
          <p className="mt-2 text-sm">Attendance begins at check-in: reserving or holding a ticket adds nothing.</p>
          {stamps.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              <AnimatePresence initial={false}>
                {stamps.map((e) => (
                  <motion.li
                    key={e.id}
                    initial={{ scale: 1.8, rotate: -12, opacity: 0 }}
                    animate={{ scale: 1, rotate: -2, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 14 }}
                    className="rounded-lg border-2 border-dashed border-[#c2185b] px-2 py-1 font-bold uppercase text-[#c2185b]"
                  >
                    {e.title}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
          {scenes.length > 0 && (
            <div className="mt-4 border-t border-black/15 pt-3">
              <p className="text-xs uppercase">Communities</p>
              <ul className="mt-2 space-y-2 text-sm">
                {scenes.map((scene) => {
                  const joined = communities.includes(scene);
                  return (
                    <li key={scene} className="flex items-center justify-between gap-2">
                      <span>{scene} community</span>
                      <button
                        type="button"
                        aria-pressed={joined}
                        onClick={() =>
                          setState((s) => ({
                            ...s,
                            communities: joined ? (s.communities ?? []).filter((c) => c !== scene) : [...(s.communities ?? []), scene],
                          }))
                        }
                        className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${joined ? "bg-black text-white" : "border border-black/40"}`}
                      >
                        {joined ? "Leave" : "Join"}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-black/70">Joining is reversible, and it is not a contact list.</p>
            </div>
          )}
          {Object.keys(state.tickets).length > 0 && (
            <button type="button" className={`${btnSecondary} mt-4 border-black/30`} onClick={() => setState((s) => ({ ...s, tickets: {}, communities: [] }))}>
              Clear tickets
            </button>
          )}
        </div>
      </div>
      {!city && <p className="mt-4 text-sm text-muted-foreground">Start by choosing a city.</p>}
    </SimulatorFrame>
  );
}
