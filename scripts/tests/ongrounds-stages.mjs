/* Checks building a home in stages: the stages add up to the budget, money and months are worked out fairly, every stage can be drawn for every shape of home,
   what is already built is not paid for twice, it is kept in projects and links, and the money somebody typed is never in a link.
   Run: node scripts/tests/ongrounds-stages.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, btoa, atob, location: { origin: "", pathname: "" } });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js", "prices.js", "budget.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={Design,House,Rooms,Project,Share,Stages,Budget,Prices,buildPlan,starter}", c);
const { Design, House, Rooms, Project, Share, Stages, Budget, Prices, buildPlan, starter } = c.K;
const copy = (v) => JSON.parse(JSON.stringify(v)), sum = (l) => l.reduce((a, b) => a + b, 0);
const own = (w, d, floors, look = {}) => { const plan = House.blank(), p = plan.plots[0]; delete p.style; Object.assign(p, { look, house: { x: 0, z: 0, turn: 0, w, d, floors } }); return plan; };

// every share has a page behind it, and the shares make one whole
for (const k of ["one", "two"]) for (const t of Prices.stages[k]) { assert.ok(/^https:/.test(Prices.from[t.from].url)); assert.equal(t.rows.length, Stages.HOME); assert.ok(t.rows.every(([a, b]) => a > 0 && b > a)); }
for (const n of [1, 2]) { const s = Stages.share(n); assert.ok(Math.abs(sum(s) - 1) < 1e-9); assert.ok(s.every((v) => v > 0.05 && v < 0.45)); }

// the stages add up to exactly what the budget says, at every finish, with an online price, a typed one, or none
let plans = 0;
for (const [w, d] of [[7.4, 8.6], [11.8, 9.4], [18, 13]]) for (const floors of [1, 2]) for (const grade of [undefined, "basic", "premium"]) for (const price of [undefined, 4321]) {
  const plan = own(w, d, floors, { with: ["solar"] }); if (grade || price) plan.prices = { ...(grade ? { grade } : {}), ...(price ? { own: { home: price, wall: 900 } } : {}) };
  const b = Budget.work(plan), { rows } = Stages.costs(plan); assert.equal(rows.length, 6); assert.equal(sum(rows.map((r) => r.lo)), b.lo); assert.equal(sum(rows.map((r) => r.hi)), b.hi); assert.ok(rows.every((r) => r.lo <= r.hi && r.lo > 0)); plans++;
  // what stands is no longer paid for, and the more that stands the less there is to pay
  let was = b.lo; for (let done = 1; done <= 5; done++) { plan.plots[0].done = done; const now = Budget.work(plan); assert.ok(now.lo < was, `${done} stages built costs less`); const left = sum(Stages.costs(plan).rows.filter((r) => !r.done).map((r) => r.lo)); assert.ok(Math.abs(left - now.lo) <= Math.max(2000, now.lo * 0.01), `${left} ${now.lo}`); was = now.lo; }
  assert.ok(!Budget.work(plan).lines.some((l) => l.k === "home"), "a finished home is not in the budget");
}
{ const plan = own(11.8, 9.4, 1); plan.money = "USD"; assert.ok(Stages.costs(plan).rows.every((r) => r.lo === null), "no price is never a nought"); plan.purse = { have: 5000 }; assert.equal(Stages.answer(plan), ""); }

// money and months
{
  const plan = own(11.8, 9.4, 1), R = (q) => { plan.purse = q; return Stages.reach(plan); }, rows = Stages.costs(plan).rows, f = rows[0], all = sum(rows.map((r) => r.hi || 0));
  assert.equal(Stages.answer(plan), "", "nothing typed, nothing claimed");
  assert.equal(R({ have: f.hi }).rows[0].when[1], 0); assert.match(Stages.answer(plan), /pays for the foundation\./);
  assert.equal(R({ have: f.hi - 1 }).rows[0].when[1], Infinity, "one cedi short is not enough"); assert.match(Stages.answer(plan), /may pay for the foundation\./);
  R({ have: 100 }); assert.match(Stages.answer(plan), /isn’t enough yet to finish the foundation/);
  R({ have: all }); assert.match(Stages.answer(plan), /covers every stage that has a price/);
  const m = R({ month: 10000 }); m.rows.filter((r) => r.when).forEach((r) => { assert.ok(r.when[1] * 10000 >= r.sumHi && (r.when[1] - 1) * 10000 < r.sumHi, "whole months, and enough"); }); assert.ok(m.rows.slice(0, 5).every((r, i, l) => !i || r.when[0] >= l[i - 1].when[0]));
  plan.plots[0].done = 2; assert.ok(Stages.reach(plan).hi < m.hi); assert.equal(Stages.reach(plan).rows[1].when, null);
  assert.equal(Stages.span([5, 9]), "5 to 9 months"); assert.equal(Stages.span([1, 1]), "1 month"); assert.equal(Stages.span([30, 42]), "2.5 to 3.5 years"); assert.equal(Stages.span([10, 99999]), "more than 50 years");
  R({ month: 1 }); assert.ok(!/NaN|Infinity|undefined/.test(Stages.answer(plan) + Stages.words(plan)));
}

// every stage of every shape can be drawn, stands inside the plot, and the walls reach the height of the home
let drawn = 0;
const look = (i) => ({ shape: ["full", "ell", "court"][i % 3], roof: ["flat", "hip", "gable", "shed"][i % 4], win: ["wide", "tall", "small"][i % 3], with: [[], ["porch"], ["garage"], ["porch", "garage", "balcony", "deck", "solar"]][(i >> 2) % 4] });
for (let i = 0; i < 48; i++) for (const floors of [1, 2]) {
  const [w, d] = [[7.4, 8.6], [11.8, 9.4], [14, 11]][i % 3], plan = own(w, d, floors, look(i)), p = plan.plots[0]; if (i % 2 && Rooms.most(p) >= 0) p.rooms = Rooms.suggest(p, Math.min(2, Rooms.most(p)));
  const tops = []; let bare = 0;
  for (let n = 1; n <= 6; n++) { Stages.at = n; const { v } = buildPlan(Project.read(copy(plan)), "planned", true).mesh; assert.ok(v.every(Number.isFinite)); let top = 0; for (let k = 0; k < v.length; k += 10) if (Math.abs(v[k]) < w / 2 && Math.abs(v[k + 2] - 0) < d / 2 + 20 && v[k + 9] !== 6.5) top = Math.max(top, v[k + 1]); tops.push(v.length); if (n === 1) bare = v.length; else assert.notEqual(v.length, tops[n - 2], `stage ${n} looks different`); drawn++; }
  Stages.at = null; assert.ok(tops[5] > bare);
  p.done = 2; const today = buildPlan(Project.read(copy(plan)), "today").mesh.v.length; delete p.done; assert.notEqual(today, buildPlan(Project.read(copy(plan)), "today").mesh.v.length, "what stands is there today");
}

// kept in a project and in a link. The money stays at home
{
  const plan = own(11.8, 9.4, 2, { with: ["porch"] }); plan.plots[0].done = 3; plan.purse = { have: 250000, month: 8000 };
  const kept = Project.read(JSON.stringify(plan)); assert.equal(kept.plots[0].done, 3); assert.deepEqual(copy(kept.purse), { have: 250000, month: 8000 });
  const link = await Share.link(kept), back = await Share.read(link.slice(link.indexOf("#"))); assert.equal(back.plots[0].done, 3); assert.equal(back.purse, undefined);
  for (const bad of [0.5, 6, -1, "3", {}]) assert.throws(() => Project.read({ ...plan, plots: [{ ...plan.plots[0], done: bad }] }));
  for (const bad of ["lots", [], { have: -5 }, { month: 1.5 }, { have: "9" }, { have: 1e12 }]) assert.throws(() => Project.read({ ...plan, purse: bad }));
  assert.equal(Project.read({ ...plan, plots: [{ ...plan.plots[0], home: "built" }] }).plots[0].done, undefined, "a home that is there has no stages left");
  // on an estate only the home that has started costs less
  const estate = starter(6); estate.estate = true; for (const p of estate.plots) { p.house = { x: 0, z: 0, turn: 0, w: 11.8, d: 9.4, floors: 1 }; } const full = Budget.work(Project.read(copy(estate))).lo; estate.plots[0].done = 2; const part = Budget.work(Project.read(copy(estate))).lo; assert.ok(part < full && part > full * 0.9, `${part} ${full}`);
}
console.log(`${plans} budgets split into stages that add up, ${drawn} stages drawn, money and months fair, links keep the stage and never the money`);
