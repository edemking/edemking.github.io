/* Checks curved roads in OnGrounds. Run: node scripts/tests/ongrounds-curves.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { deflateSync } from "node:zlib";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={example,fillRoad,complete,buildPlan,landing,inside,walk,plotSeen,roadAt,near,len,maxBend,roadBoxes,hits,fits,bendRoad,facing,stops,Share};", c);
const K = c.K;
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plain = (v) => JSON.parse(JSON.stringify(v));
const clear = (plan, what) => {
  const boxes = plan.roads.flatMap(K.roadBoxes);
  for (const o of plan.plots) assert.ok(K.fits(plan, o, boxes), `${what}: ${o.id} overlaps nothing`);
};

// The curve itself: both ends in place, evenly measured, and near() finds its way back.
let curves = 0;
for (const [a, b] of [[[0, 0], [100, 0]], [[20, -30], [-60, 45]], [[0, 0], [0, 30]], [[5, 5], [300, 90]]]) for (const share of [-1, -0.5, 0.1, 1]) {
  const r = { a, b, w: 8 };
  r.bend = K.maxBend(r) * share;
  const L = K.len(r);
  assert.ok(gap(K.roadAt(r, 0).p, a) < 1e-6 && gap(K.roadAt(r, L).p, b) < 1e-6, "ends stay put");
  let run = 0;
  for (let i = 0; i < 400; i++) run += gap(K.roadAt(r, (L * i) / 400).p, K.roadAt(r, (L * (i + 1)) / 400).p);
  assert.ok(Math.abs(run - L) < 0.02, "length is right");
  for (const t of [0.05, 0.4, 0.5, 0.93]) for (const off of [-9, 0, 9]) {
    const { p, e } = K.roadAt(r, L * t), n = K.near(r, [p[0] - e[1] * off, p[1] + e[0] * off]);
    assert.ok(Math.abs(n.t - L * t) < 1e-3 && Math.abs(n.dist - Math.abs(off)) < 1e-3, "near finds the same point");
  }
  curves++;
}

// Lining bent roads with plots, both ways, for every size: nothing overlaps, and every plot can be visited.
let filled = 0, stood = 0;
for (const size of [0, 1, 2]) for (const share of [-1, -0.4, 0.4, 1]) {
  const r = { id: "R1", a: [-90, 0], b: [90, 0], w: 8, built: true };
  r.bend = Math.round(K.maxBend(r) * share * 2) / 2;
  const plan = { name: "t", roads: [r], plots: [], marks: [], gate: null, offer: null };
  const n = K.fillRoad(plan, r, size);
  assert.ok(n >= 8, `room for plots on the bend, got ${n}`);
  clear(plan, `size ${size} bend ${r.bend}`);
  for (const o of plan.plots) assert.equal(K.facing(plan, o)?.r, r, "knows its road");
  plan.plots.forEach((o, i) => (o.home = ["none", "built", "planned"][i % 3]));
  K.complete(plan);
  filled += n;
  for (const view of ["today", "planned"]) {
    const w = K.buildPlan(plan, view);
    assert.ok(w.mesh.v.every(Number.isFinite), "every 3D point is a real number");
    for (const o of w.plan.plots) {
      const p = K.landing(w.solids, o), what = `size ${size} bend ${r.bend} ${o.id} ${o.home} ${view}`;
      assert.ok(K.inside(o, p) && !w.solids.some((s) => K.inside({ ...s, w: s.w + 1.1, d: s.d + 1.1 }, p)), `${what}: lands clear`);
      assert.equal(K.plotSeen(w.plan, view, [o.c[0], 150, o.c[1] + 1], [0, -150, -1])?.id, o.id, "a tap picks it");
      stood++;
    }
    // Walk the whole road: nothing stands in it.
    const road = w.plan.roads[0];
    for (let t = 6; t < K.len(road) - 6; t += 2) { const p = K.roadAt(road, t).p; assert.ok(gap(K.walk(w.solids, p, p), p) < 0.01, "the road is clear to walk"); }
  }
}

// Bending a road in the example: the rest of the estate follows.
const ex = K.example(), before = JSON.stringify(ex);
let bent = 0;
for (const id of ["R1", "R2", "R3"]) for (const v of [-60, -25, -8, 8, 25, 60]) {
  const out = K.bendRoad(ex, id, v);
  clear(out.plan, `example ${id} ${v}`);
  for (const m of out.plan.marks) assert.ok(!out.plan.plots.some((o) => K.inside(o, m.c)) && !out.plan.roads.some((r) => K.near(r, m.c).dist < r.w / 2), `${id} ${v}: landmarks stay on open ground`);
  assert.equal(out.plan.marks.length + out.marks, ex.marks.length);
  assert.equal(out.plan.plots.length + out.plots, ex.plots.length, "every lost plot is counted");
  const g = out.plan.gate, r = out.plan.roads.find((q) => q.id === g.road), e = K.roadAt(r, 0).e;
  assert.ok(Math.abs(g.f[0] + e[0]) < 1e-9 && Math.abs(g.f[1] + e[1]) < 1e-9, "the gate faces out of its road");
  bent++;
}
assert.equal(JSON.stringify(ex), before, "the plan it started from is untouched");
const same = K.bendRoad(ex, "R2", 0).plan;
same.plots.forEach((o, i) => assert.ok(gap(o.c, ex.plots[i].c) < 0.01 && o.id === ex.plots[i].id, "no bend, no change"));

// A road that ends on a bent road stays joined to it.
const tee = { name: "t", roads: [{ id: "R1", a: [-90, 0], b: [90, 0], w: 8, built: true }, { id: "R2", a: [20, 0], b: [20, 90], w: 8, built: true }], plots: [], marks: [], gate: null, offer: null };
const t2 = K.bendRoad(tee, "R1", -30).plan;
assert.ok(K.near(t2.roads[0], t2.roads[1].a).dist < 0.01, "the junction holds");

// Links: a bend travels, an estate without one keeps the old, shorter form, and impossible bends are refused.
const shared = K.bendRoad(ex, "R3", 30).plan;
K.complete(shared);
const url = await K.Share.link(shared), back = await K.Share.read(new URL(url).hash);
assert.equal(back.roads[2].bend, shared.roads[2].bend);
back.plots.forEach((o, i) => assert.ok(gap(o.c, shared.plots[i].c) < 0.02));
const code = (bend) => `#plan=1${deflateSync(JSON.stringify({ r: [[0, 0, 50, 0, 8, 1, ...bend]], p: [[25, 40, 0, -1, 20, 20, 0]], m: [], g: [0, 0], o: 0 })).toString("base64url")}z`;
assert.equal((await K.Share.read(code([]))).roads[0].bend, undefined, "links made before curves still open");
await K.Share.read(code([10]));
for (const bad of [[40], [-1e3], ["5"], [null], [5, 5]]) await assert.rejects(K.Share.read(code(bad)), undefined, `refuses bend ${bad}`);

const heavy = K.example();
for (let i = 0; heavy.plots.length < 70; i++) { const r = { id: `R${9 + i}`, a: [-150, -130 - i * 70], b: [150, -130 - i * 70], w: 8, built: true }; heavy.roads.push(r); K.fillRoad(heavy, r, 2); }
const t0 = performance.now();
for (let v = 1; v <= 20; v++) K.bendRoad(heavy, "R9", v * 2);
console.log(`${curves} curves true, ${filled} plots lined up, ${stood} landings clear, ${bent} bends of the example clean, ${((performance.now() - t0) / 20).toFixed(1)} ms per drag step with 70 plots`);
