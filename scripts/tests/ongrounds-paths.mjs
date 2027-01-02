/* Checks that every front door is joined to the drive, and the drive to the gate: for every ready home, for homes of every shape and size,
   turned every way and with things in the yard. A path never runs through the home, a pool or the wall.
   Run: node scripts/tests/ongrounds-paths.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "prices.js", "budget.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={Design,House,HOMES,Things,Budget,PlanMesh,NEW,standIn,crosses,paved,example,buildPlan}", c);
const { Design, House, HOMES, Things, Budget, standIn, crosses, example, buildPlan } = c.K;
const near = (a, b, d = 0.01) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d;
const joined = (w, g, y1, D, why) => { const e = w.l.at(-1); assert.ok(Math.abs(e[0] - g) <= 1.96 && e[1] >= y1 - 0.01 && e[1] <= D / 2, `ends on the drive: ${why} ${e}`); };
const shrink = (b, n) => ({ ...b, w: Math.max(0.02, b.w - n), d: Math.max(0.02, b.d - n) });

// Ready homes on an estate, on plots of every common size.
let estate = 0;
for (let style = 0; style < HOMES.length; style++) for (const [w, d] of [[12, 18], [15.2, 21.3], [18.3, 24.4], [21.3, 30.5], [24.4, 24.4], [30.5, 30.5], [40, 50]]) {
  const p = { w, d, style, home: "planned", c: [0, 0], f: [0, 1] }, s = standIn(p, 0), why = `${HOMES[style].name} on ${w} × ${d}`;
  assert.ok(s.way, why); joined(s.way, s.g, s.y1, d, why); estate++;
}

// Designed homes: in the middle, every way round, with and without things around them.
const plan = (w, d, o) => { const p = House.blank(), q = p.plots[0]; delete q.style; Object.assign(q, { w, d }, o); return p; };
let made = 0, none = 0, slowest = 0, cars = 0, garages = 0;
for (const [pw, pd] of [[15.2, 30.5], [21.3, 30.5], [30.5, 30.5], [60, 80]]) for (const [w, d] of [[7.4, 8.6], [11.8, 9.6], [9, 12]]) for (const shape of ["full", "ell", "court"]) for (const extras of [[], ["porch"], ["garage"], ["porch", "garage", "balcony"]]) for (const turn of [0, 15, 45, 90, 180, 270]) {
  const p = plan(pw, pd, { house: { x: 0, z: 0, turn, w, d, floors: 2 }, look: { shape, with: extras } }), q = p.plots[0], why = `${w} × ${d} ${shape} ${extras} turned ${turn} on ${pw} × ${pd}`;
  if (House.check(p).some((x) => x.has < 1.2)) continue;
  for (const type of ["pool", "hut"]) { const r = House.room(q, type, type === "pool" ? { shape: "rect", w: 6.5, d: 3.3 } : undefined); if (r) q.items = [...(q.items || []), r]; }
  const t = performance.now(), v = House.ways(q); slowest = Math.max(slowest, performance.now() - t);
  if (!v.path) { none++; assert.fail(`no path: ${why}`); }
  joined(v.path, v.g, v.y1, pd, why); made++;
  for (const it of q.items || []) assert.ok(!crosses({ ...v.path, half: v.path.half - 0.05 }, shrink(Things.box(it), 0.1)) || v.path.l.length < 2, `through the ${it.type}: ${why}`);
  // after it has left the door it stays off the home and inside the wall
  const home = House.outline(q).filter((o) => !o.porch).map((o) => { const a = o.l[0], b = o.l[1], e = o.l[2], W = Math.hypot(a[0] - b[0], a[1] - b[1]), D = Math.hypot(b[0] - e[0], b[1] - e[1]); return { c: [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], f: [(b[0] - e[0]) / D, (b[1] - e[1]) / D], w: W - 0.1, d: D - 0.1 }; });
  const after = { l: v.path.l.slice(1), half: v.path.half - 0.05 };
  if (after.l.length > 1) for (const b of home) assert.ok(!crosses({ ...after, half: 0.05 }, b), `through the home: ${why}`);
  for (const [x, z] of v.path.l.slice(1)) assert.ok(Math.abs(x) < pw / 2 && Math.abs(z) < pd / 2, `over the wall: ${why}`);
  if (Design.garage(w, d, 2, q.look)) { garages++; if (v.car) cars++; }
}
// The step is where the door is drawn: the shape drawn just there is paving, not a wall.
assert.ok(near(Design.door(11.8, 9.6, 1, {}), [Design.door(11.8, 9.6, 1, {})[0], 4.95], 0.3));

const big = example(); for (const p of big.plots) p.home = "planned"; const t = performance.now(), W = Budget.work(big), ms = performance.now() - t; assert.ok(W.lines.find((l) => l.k === "paving").n > 24 * 20 && ms < 600, `${ms} ms`);
assert.ok(buildPlan(big, "planned").mesh.v.every(Number.isFinite));
console.log(`${estate} ready homes and ${made} designed homes joined to the gate, ${cars} of ${garages} garages too, slowest ${slowest.toFixed(1)} ms, 24 plots ${Math.round(ms)} ms`);
