"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { modnodDemo } from "@/content/demo-data/modnod";
import { SimulatorFrame, btnPrimary, btnSecondary, usePersistentState } from "./shared";

type State = {
  shiftOpen: boolean;
  cart: Record<string, number>;
  payment: "cash" | "momo";
  shopStock: Record<string, number>;
  confirmedLow: string[];
  receipts: { id: number; total: number; payment: "cash" | "momo"; items: number; lowStock?: boolean }[];
  /** Products the visitor tried to sell from the warehouse. */
  triedWarehouse: string[];
};

type ChallengeId = "warehouse" | "low" | "momo";

/** Guided challenges. Each is detected from what the visitor does, never ticked by hand. */
const CHALLENGES: { id: ChallengeId; ask: string; learned: string }[] = [
  {
    id: "warehouse",
    ask: "Try selling an item that is only in the warehouse.",
    learned: "The counter sells from the shop. Goods in the warehouse have to be moved first, and it says so in a sentence.",
  },
  {
    id: "low",
    ask: "Try adding a low-stock product.",
    learned: "Low stock asks for a confirmation first, so the teller knows before the shelf runs out, not after.",
  },
  {
    id: "momo",
    ask: "Open a shift and complete a sale using mobile money.",
    learned: "No sale without an open shift, and MoMo is recorded as its own payment, so the shift balance adds up by method.",
  },
];

const initial: State = {
  shiftOpen: false,
  cart: {},
  payment: "cash",
  shopStock: Object.fromEntries(modnodDemo.products.map((p) => [p.id, p.stock.shop])),
  confirmedLow: [],
  receipts: [],
  triedWarehouse: [],
};

const cedis = (n: number) => `GH₵ ${n.toLocaleString("en-GH", { minimumFractionDigits: 2 })}`;

/** A model of ModNod's counter: tiles, quantities, Cash/MoMo, and its guardrails. */
export default function ModnodCounter() {
  const [state, setState, reset] = usePersistentState<State>("modnod-counter-v2", initial);
  const products = modnodDemo.products;

  const lines = useMemo(
    () => products.filter((p) => state.cart[p.id]).map((p) => ({ product: p, qty: state.cart[p.id] })),
    [products, state.cart],
  );
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  const done: Record<ChallengeId, boolean> = {
    warehouse: state.triedWarehouse.length > 0,
    low: products.some((p) => state.confirmedLow.includes(p.id) && (state.cart[p.id] ?? 0) > 0) || state.receipts.some((r) => r.lowStock),
    momo: state.receipts.some((r) => r.payment === "momo"),
  };

  const setQty = (id: string, qty: number) =>
    setState((s) => {
      const cart = { ...s.cart };
      if (qty <= 0) delete cart[id];
      else cart[id] = Math.min(qty, s.shopStock[id] ?? 0);
      return { ...s, cart };
    });

  const complete = () =>
    setState((s) => {
      const shopStock = { ...s.shopStock };
      let items = 0;
      const lowStock = Object.keys(s.cart).some((id) => s.confirmedLow.includes(id));
      for (const [id, qty] of Object.entries(s.cart)) {
        shopStock[id] = (shopStock[id] ?? 0) - qty;
        items += qty;
      }
      const receipt = { id: s.receipts.length + 1, total, payment: s.payment, items, lowStock };
      return { ...s, shopStock, cart: {}, confirmedLow: [], receipts: [receipt, ...s.receipts].slice(0, 3) };
    });

  return (
    <SimulatorFrame
      title={`Counter at ${modnodDemo.business}`}
      description="Take on the three challenges, or explore freely. The guardrails are the point."
      onReset={reset}
    >
      <ol className="mb-6 grid gap-2 md:grid-cols-3" aria-label="Challenges">
        {CHALLENGES.map((c, i) => (
          <li key={c.id} className={`rounded-2xl border p-3 text-sm transition-colors ${done[c.id] ? "border-brand bg-card" : "border-border"}`}>
            <p className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${done[c.id] ? "bg-brand text-white" : "border border-border"}`}
              >
                {done[c.id] ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
              </span>
              <span className={done[c.id] ? "font-bold" : ""}>
                {c.ask}
                {done[c.id] && <span className="sr-only"> Done.</span>}
              </span>
            </p>
            <AnimatePresence initial={false}>
              {done[c.id] && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden pl-7 text-muted-foreground"
                  role="status"
                >
                  <span className="block pt-2">{c.learned}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Products">
          {products.map((p) => {
            const shop = state.shopStock[p.id] ?? 0;
            const low = shop > 0 && shop <= p.lowStockAt;
            const needsConfirm = low && !state.confirmedLow.includes(p.id);
            const inCart = state.cart[p.id] ?? 0;
            return (
              <li key={p.id} className="rounded-2xl bg-surface p-4">
                <p className="font-bold">{p.name}</p>
                <p className="mt-1 text-lg">{cedis(p.price)}</p>
                <p className="mt-2 text-sm">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${shop === 0 ? "bg-red-200 text-red-950" : low ? "bg-[#ffe27a] text-black" : "bg-emerald-200 text-emerald-950"}`}>
                    {shop === 0 ? "None in the shop" : low ? `Low stock: ${shop} in the shop` : `${shop} in the shop`}
                  </span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{p.stock.warehouse} in the warehouse</p>
                {shop === 0 ? (
                  state.triedWarehouse.includes(p.id) ? (
                    <p className="mt-3 rounded-xl bg-card p-2 text-sm" role="alert">
                      This can&apos;t be sold here yet. All {p.stock.warehouse} are in the warehouse, which is not a sales point. Move
                      some to the shop first.
                    </p>
                  ) : (
                    <button
                      type="button"
                      className={`${btnSecondary} mt-3 w-full`}
                      onClick={() => setState((s) => ({ ...s, triedWarehouse: [...s.triedWarehouse, p.id] }))}
                    >
                      Add
                    </button>
                  )
                ) : needsConfirm ? (
                  <button
                    type="button"
                    className={`${btnSecondary} mt-3 w-full`}
                    onClick={() => setState((s) => ({ ...s, confirmedLow: [...s.confirmedLow, p.id] }))}
                  >
                    Low stock, confirm before selling
                  </button>
                ) : inCart ? (
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button type="button" className={btnSecondary} onClick={() => setQty(p.id, inCart - 1)} aria-label={`One fewer ${p.name}`}>
                      −
                    </button>
                    <span className="text-xl font-bold tabular-nums" aria-live="polite" aria-label={`${inCart} ${p.name} in the sale`}>
                      {inCart}
                    </span>
                    <button
                      type="button"
                      className={btnSecondary}
                      onClick={() => setQty(p.id, inCart + 1)}
                      disabled={inCart >= shop}
                      aria-label={`One more ${p.name}`}
                    >
                      +1
                    </button>
                  </div>
                ) : (
                  <button type="button" className={`${btnPrimary} mt-3 w-full`} onClick={() => setQty(p.id, 1)}>
                    Add
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col rounded-2xl bg-surface p-4">
          <p className="text-sm text-muted-foreground">Customer</p>
          <p className="font-bold">Walk-in customer</p>
          <ul className="mt-4 space-y-1 text-sm" aria-label="This sale">
            {lines.length === 0 && <li className="text-muted-foreground">Nothing added yet.</li>}
            {lines.map((l) => (
              <li key={l.product.id} className="flex justify-between gap-2">
                <span>
                  {l.qty} × {l.product.name}
                </span>
                <span className="tabular-nums">{cedis(l.qty * l.product.price)}</span>
              </li>
            ))}
          </ul>
          <fieldset className="mt-5">
            <legend className="text-sm text-muted-foreground">Payment</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["cash", "momo"] as const).map((m) => (
                <label
                  key={m}
                  className={`cursor-pointer rounded-xl border-2 p-3 text-center font-bold ${state.payment === m ? "border-brand bg-card" : "border-transparent bg-card/50"}`}
                >
                  <input
                    type="radio"
                    name="modnod-payment"
                    value={m}
                    checked={state.payment === m}
                    onChange={() => setState((s) => ({ ...s, payment: m }))}
                    className="sr-only"
                  />
                  {m === "cash" ? "Cash" : "MoMo"}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-auto pt-5">
            <p className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Amount due</span>
              <span className="text-2xl font-bold tabular-nums">{cedis(total)}</span>
            </p>
            {!state.shiftOpen ? (
              <>
                <p className="mt-3 text-sm" role="note">
                  Open a shift to complete sales.
                </p>
                <button type="button" className={`${btnPrimary} mt-2 w-full`} onClick={() => setState((s) => ({ ...s, shiftOpen: true }))}>
                  Open shift
                </button>
              </>
            ) : (
              <button type="button" className={`${btnPrimary} mt-3 w-full`} disabled={total === 0} onClick={complete}>
                Complete sale
              </button>
            )}
          </div>
        </div>
      </div>

      {state.receipts.length > 0 && (
        <div className="mt-6" aria-live="polite">
          <p className="text-sm text-muted-foreground">Receipts this shift</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {state.receipts.map((r) => (
              <li key={r.id} className="rounded-xl bg-surface px-3 py-2 text-sm">
                Sale {r.id}: {r.items} items, {cedis(r.total)}, {r.payment === "cash" ? "Cash" : "MoMo"}. Shop stock updated.
              </li>
            ))}
          </ul>
        </div>
      )}
    </SimulatorFrame>
  );
}
