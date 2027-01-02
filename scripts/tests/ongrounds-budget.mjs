/* Checks the budget: amounts are true to the plan, a missing price is never counted as nothing, every online price says where it is from,
   and prices survive a file but never travel in a link.
   Run: node scripts/tests/ongrounds-budget.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js", "prices.js", "budget.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={Design,House,Project,Share,Things,HOMES,Prices,Budget,example}", c);
const { Design, House, Project, Share, Things, HOMES, Prices, Budget, example } = c.K, plain = (v) => JSON.parse(JSON.stringify(v));
const line = (p, k) => Budget.work(p).lines.find((l) => l.k === k);

// Every online price is a real range with a named, dated, linked source, and nothing is checked before it was published.
const ranges = [...Object.values(Prices.home), ...Object.values(Prices).filter((v) => v.lo)];
assert.equal(ranges.length, 7);
for (const r of ranges) { assert.ok(r.lo > 0 && r.hi > r.lo && r.from.length); for (const k of r.from) { const f = Prices.from[k]; assert.ok(f.who && /^https:\/\//.test(f.url) && f.date <= Prices.checked); } }

// Floor space: inside the walls, on both floors, and never more than the home's own size.
assert.ok(Math.abs(Design.floor(12, 10, 1, {}) - 11.3 * 9.3) < 0.01);
assert.ok(Math.abs(Design.floor(12, 10, 2, {}) - 2 * 11.3 * 9.3) < 0.01);
for (const shape of ["full", "ell", "court"]) for (const roof of ["flat", "hip"]) for (const extras of [[], ["porch"], ["garage"], ["porch", "garage", "balcony"]]) for (const [w, d] of [[3.05, 3.05], [8, 8], [12, 10], [40, 40]]) {
  const f = Design.floor(w, d, 1, { shape, roof, with: extras }); assert.ok(f > 0 && f < Design.area(w, d, 1, { shape, roof, with: extras }) + 0.01, `${f} in ${w} × ${d}`);
}
for (const h of HOMES) assert.ok(h.ready || h.area > 60);

// One home, worked out by hand.
const p = plain(House.blank()), o = p.plots[0]; delete o.style;
Object.assign(o, { w: 20, d: 30, house: { x: 0, z: 0, turn: 0, w: 12, d: 10, floors: 1 } });
assert.equal(line(p, "home").n, 105); assert.equal(line(p, "home").lo, 504000); assert.equal(line(p, "home").hi, 683000);
assert.equal(line(p, "wall").n, 96); assert.equal(line(p, "wall").lo, null);
let w = Budget.work(p); assert.equal(w.lo, 504000); assert.ok(w.missing.some((l) => l.k === "wall") && w.missing.some((l) => l.k === "paving"), "a missing price is named, not counted as nothing");
p.prices = { own: { wall: 900 } }; w = Budget.work(p); assert.equal(w.lo, 504000 + 86400); assert.ok(!w.missing.some((l) => l.k === "wall"));
p.prices = { own: { home: 5200 } }; w = Budget.work(p); assert.equal(w.lo, 546000); assert.equal(w.hi, 546000, "a price of your own is exact");
p.prices = { grade: "premium" }; assert.equal(line(p, "home").hi, 945000);
p.money = "USD"; assert.equal(Budget.work(p).priced, 0, "cedi prices are never shown as dollars"); p.money = "GHS"; delete p.prices;
o.look = { yard: "paved" }; assert.equal(line(p, "paving").n, 480); delete o.look;
o.look = { with: ["solar"] }; assert.equal(line(p, "solar").n, 1); delete o.look;
for (const [pool, k] of [[{ w: 5, d: 2.5 }, "poolsmall"], [{ w: 10, d: 5 }, "poolmedium"], [{ w: 12, d: 6 }, "poollarge"]]) assert.equal(Budget.poolOf(pool), k);

// An estate: only what is still to be built, and the total is the sum of its lines.
const e = plain(example()), planned = e.plots.filter((q) => q.home === "planned").length; w = Budget.work(e);
assert.equal(w.homes, planned); assert.equal(w.lo, w.lines.reduce((a, l) => a + (l.lo || 0), 0));
assert.ok(w.lines.every((l) => l.n > 0 && Number.isFinite(l.n)));
const there = plain(e); for (const q of there.plots) q.home = "built"; for (const r of there.roads) r.built = true; for (const m of there.marks) m.built = true; assert.equal(Budget.work(there).lines.length, 0);

// Prices are kept in a file, checked when it is opened, and left out of a link.
p.prices = { grade: "basic", own: { wall: 901, hut: 7007 } }; const kept = Project.read(JSON.stringify(p)); assert.deepEqual(plain(kept.prices), p.prices);
const back = await Share.read(new URL(await Share.link(kept)).hash); assert.equal(back.prices, undefined); assert.ok(!JSON.stringify(back).includes("901") && !JSON.stringify(back).includes("7007"));
let refused = 0; for (const bad of [[], 5, { grade: "gold" }, { grade: "constructor" }, { own: [] , grade: 3 }, { own: { castle: 5 } }, { own: { wall: -1 } }, { own: { wall: 1.5 } }, { own: { wall: "9" } }, { own: { tree: 5 } }, { own: null }]) { assert.throws(() => Project.read(JSON.stringify({ ...p, prices: bad })), undefined, JSON.stringify(bad)); refused++; }

// Prices that are getting old say so.
assert.match(Budget.old({ from: ["pools"] }, new Date("2027-01-02")), /May 2025/); assert.equal(Budget.old({ from: ["yen"] }, new Date("2027-01-02")), "");
assert.doesNotMatch(Budget.checked(new Date("2027-02-01")), /months ago/); assert.match(Budget.checked(new Date("2027-07-02")), /5 months ago|6 months ago/);
console.log(`one home ${Budget.cash(p, 504000, 683000)}, example estate of ${planned} planned homes ${Budget.cash(e, w.lo, w.hi)}, ${refused} bad price lists refused`);
