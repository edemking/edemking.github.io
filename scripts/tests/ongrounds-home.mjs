/* Checks the one-home tool: the space on each side, and that the home in 3D stands where the drawing says. Run: node scripts/tests/ongrounds-home.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={House,Project,Share,PlanMesh,buildPlan,landing,HOMES};", c);
const { House, Project, Share, PlanMesh, buildPlan, landing, HOMES } = c.K;
const plain = (v) => JSON.parse(JSON.stringify(v)), close = (a, b, e = 0.011) => Math.abs(a - b) <= e;

const plans = [];
for (let style = 0; style <= HOMES.length; style++) for (const turn of [0, 15, 90, 135, 180, 270, 345]) for (const [x, z] of [[0, 0], [2.5, -3], [-4, 5]]) {
  const p = House.blank(), o = p.plots[0];
  o.house = { x, z, turn, ...(style === HOMES.length ? { w: 9, d: 14, floors: 2 } : {}) };
  if (style < HOMES.length) o.style = style; else delete o.style;
  plans.push(p);
}
for (const p of plans) {
  // the walls and roofs that are really drawn, measured in the plot's own directions
  const o = p.plots[0], want = House.edges(o), at = [0, 1].map((i) => want.map((q) => q[i]));
  const only = new PlanMesh(), bare = { ...o }; House.build(only, bare);
  const solid = only.solids[0], [s, k] = [Math.sin((o.house.turn * Math.PI) / 180), Math.cos((o.house.turn * Math.PI) / 180)];
  assert.ok(close(solid.c[0], o.house.x) && close(solid.c[1], o.house.z), "walkers are stopped where the home is");
  assert.ok(close(solid.f[0], s) && close(solid.f[1], k), "and it is turned the same way");
  let lo = [9, 9], hi = [-9, -9];
  for (let j = 0; j < only.v.length; j += 10) {
    const [x, y, z] = [only.v[j], only.v[j + 1], only.v[j + 2]];
    assert.ok([x, y, z].every(Number.isFinite));
    const u = (x - o.house.x) * k - (z - o.house.z) * s, v = (x - o.house.x) * s + (z - o.house.z) * k, S = House.size(o);
    const own = !!o.house.w;
    if (y > 1.8 && (!own || only.v[j + 9] === 16) && Math.abs(u) < S.w / 2 + 0.3 && Math.abs(v) < S.d / 2 + 0.3 && !(only.v[j + 9] > 6 && only.v[j + 9] < 7)) { lo = [Math.min(lo[0], u), Math.min(lo[1], v)]; hi = [Math.max(hi[0], u), Math.max(hi[1], v)]; }
  }
  const S = House.size(o);
  assert.ok(close(hi[0] - lo[0], S.w, 0.07) && close(hi[1] - lo[1], S.d, 0.07), `drawn ${(hi[0] - lo[0]).toFixed(2)} × ${(hi[1] - lo[1]).toFixed(2)}, said ${S.w.toFixed(2)} × ${S.d.toFixed(2)}`);
  const gap = House.spaces(o);
  assert.ok(close(gap.right, o.w / 2 - Math.max(...at[0])) && close(gap.front, o.d / 2 - Math.max(...at[1])));
}
// A quarter turn swaps length and width, and left + home + right is always the whole plot.
{
  const o = House.blank().plots[0];
  o.house = { x: 1, z: 2, turn: 0, w: 8, d: 12, floors: 1 };
  assert.deepEqual(Object.values(plain(House.spaces(o))).map((v) => +v.toFixed(2)), [7.24, 11.24, 7.67, 5.67]);
  o.house.turn = 90;
  const s = House.spaces(o);
  assert.ok(close(s.left + s.right + 12, o.w) && close(s.front + s.back + 8, o.d));
}
// Verdicts. Nothing is called a fit until every side has been given and met.
{
  const p = House.blank(), o = p.plots[0], F = House.FT, say = () => House.verdict(p);
  delete o.style; o.house = { x: 0, z: 0, turn: 0, w: House.cm(40 * F), d: House.cm(50 * F), floors: 1 };
  assert.equal(say().ok, null);
  p.gaps = { front: 20 * F };
  assert.equal(say().ok, null); assert.match(say().text, /sides and back/);
  p.gaps = { front: 20 * F, side: 10 * F, back: 15 * F };
  assert.equal(say().ok, true);
  p.gaps.side = 15 * F; assert.equal(say().ok, true, "exactly enough is enough");
  p.gaps.side = 16 * F; assert.equal(say().ok, false); assert.match(say().text, /left \(1(\.\d)? ft short\) and right/);
  o.house.x = 6; assert.match(say().text, /past the edge of the plot at the right/);
  p.gaps = { front: 20 * F, side: 10 * F, back: 15 * F }; o.house.x = 1.4; House.settle(p);
  assert.ok(close(House.spaces(o).right, 10 * F, 0.002) && House.check(p).find((q) => q.side === "right").ok, "an edge settles on the line and then counts");
  House.middle(p); assert.ok(close(House.spaces(o).front - 20 * F, House.spaces(o).back - 15 * F));
  assert.equal(House.show(5.99, "m"), "5.9 m", "never rounded up");
  assert.equal(House.show(House.cm(20 * F), "ft"), "20 ft");
}
// Files and links keep it, and it opens in 3D at any allowed size.
for (const p of [plans[4], plans.at(-2), Object.assign(House.blank(), { name: "Ama’s house", gaps: { front: 6.096, side: 3 } })]) {
  p.gaps ||= { back: 4.5 };
  const file = Project.read(JSON.stringify(p)), link = await Share.read(new URL(await Share.link(p)).hash);
  for (const q of [file, link]) { assert.ok(House.solo(q)); for (const k of ["unit", "gaps", "name"]) assert.deepEqual(plain(q[k]), plain(p[k]), k); assert.deepEqual(plain(q.plots[0].house), plain(p.plots[0].house)); assert.equal(q.plots[0].sale, undefined); assert.equal(House.verdict(q).text, House.verdict(p).text); }
}
for (const [w, d] of [[9, 9], [9, 100], [100, 9], [21.34, 30.48], [100, 100]]) for (const built of [true, false]) for (const view of ["today", "planned"]) {
  const p = House.blank(); Object.assign(p.plots[0], { w, d }); p.roads[0].built = built; House.lay(p);
  const W = buildPlan(Project.read(p), view), at = landing(W.solids, W.plan.plots[0]);
  assert.ok(W.mesh.v.every(Number.isFinite) && at.every(Number.isFinite), `${w} × ${d} opens`);
}
const bad = (f) => { const p = plain(House.blank()); f(p, p.plots[0].house); return p; };
const refuse = [bad((p, h) => (h.x = 400)), bad((p, h) => (h.turn = 7)), bad((p, h) => (h.turn = "90")), bad((p, h) => (h.w = 5)), bad((p, h) => Object.assign(h, { w: 1, d: 5, floors: 1 })), bad((p, h) => Object.assign(h, { w: 5, d: 5, floors: 50 })), bad((p) => (p.unit = "miles")), bad((p) => (p.gaps = { front: -2 })), bad((p) => (p.gaps = { side: "3" })), bad((p) => (p.plots[0].house = "x"))];
for (const q of refuse) assert.throws(() => Project.read(q), (e) => typeof e.say === "string");
console.log(`${plans.length} placings drawn where they were put, verdicts right, ${refuse.length} bad ones refused`);
console.log("design sizes:", HOMES.map((h, i) => { const s = House.size({ style: i, house: {} }); return `${h.name} ${s.w.toFixed(2)} × ${s.d.toFixed(2)}`; }).join(", "));
