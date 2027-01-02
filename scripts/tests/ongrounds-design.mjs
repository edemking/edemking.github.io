/* Checks homes made from choices: each is drawn inside the size it says, every choice survives a file and a link, and pools of any shape are true to size.
   Run: node scripts/tests/ongrounds-design.mjs */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
const at = (f) => new URL(`../../public/ongrounds/${f}`, import.meta.url);
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map((f) => readFileSync(at(f), "utf8")).join("\n") + "\nglobalThis.K={Design,House,Project,Share,PlanMesh,buildPlan,landing,Things,HOMES,designOf,inside,example};", c);
const { Design, House, Project, Share, PlanMesh, buildPlan, landing, Things, HOMES, designOf, inside, example } = c.K;
const plain = (v) => JSON.parse(JSON.stringify(v)), keys = (k) => Object.keys(Design.LISTS[k]);
const leafy = (m) => Math.floor(m) === 6;

// Every shape, roof, number of floors and set of extras, at small, ordinary and very large sizes.
let drawn = 0, tallest = 0;
const sets = [[], ["porch"], ["garage"], ["balcony"], ["deck"], ["solar"], ["porch", "garage"], ["porch", "balcony", "deck", "solar"], [...Design.EXTRAS]];
for (const [w, d] of [[3.05, 3.05], [3.05, 12], [7.5, 7], [9.5, 8], [11.8, 9.4], [8, 16], [40, 40]]) for (const floors of [1, 2]) for (const shape of keys("shape")) for (const roof of keys("roof")) for (const extras of sets) {
  const look = { shape, roof, with: extras }, m = new PlanMesh(), lamps = Design.build(m, w, d, floors, look), why = `${w} × ${d}, ${floors}, ${JSON.stringify(look)}`;
  let lo = [9, 9], hi = [-9, -9], top = 0;
  for (let j = 0; j < m.v.length; j += 10) {
    const [x, y, z] = [m.v[j], m.v[j + 1], m.v[j + 2]];
    if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && y > -0.01)) assert.fail(why);
    if (leafy(m.v[j + 9])) continue;
    top = Math.max(top, y);
    if (y > 1.8) { lo = [Math.min(lo[0], x), Math.min(lo[1], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], z)]; }
  }
  for (const [got, said] of [[hi[0], w / 2], [-lo[0], w / 2], [hi[1], d / 2], [-lo[1], d / 2]]) assert.ok(Math.abs(got - said) < 0.07, `reaches ${got.toFixed(2)}, said ${said}: ${why}`);
  const said = Design.top(w, d, floors, look);
  assert.ok(top <= said + 0.35 && top > said - 0.5, `${top.toFixed(2)} high, said ${said.toFixed(2)}: ${why}`);
  assert.ok(lamps.length && lamps.flat().every(Number.isFinite));
  const a = Design.area(w, d, floors, look); assert.ok(a > 0 && a <= w * d + 0.01, `covers ${a} of ${w * d}: ${why}`);
  drawn++; tallest = Math.max(tallest, top);
}
// What doesn't fit is refused, and never drawn or mentioned.
assert.equal(Design.lacks("balcony", 12, 10, 1, {}), "floors");
assert.equal(Design.lacks("deck", 12, 10, 2, { roof: "hip" }), "roof");
assert.equal(Design.lacks("garage", 6, 10, 2, {}), "size");
assert.equal(Design.lacks("garage", 12, 10, 1, {}), null);
assert.equal(Design.words(12, 10, 1, { wall: "brick", roof: "hip", with: ["balcony", "deck", "garage"] }), "Roof with four slopes, brick walls, garage");

// Ready designs: a picture each, and the same home on an estate.
Design.READY.forEach((q, i) => {
  const k = HOMES.findIndex((h) => h.ready === q);
  assert.ok(k >= 4 && existsSync(at(`designs/${k + 1}.webp`)), `${q.name} has a picture`);
  for (const x of q.look.with || []) assert.equal(Design.lacks(x, q.w, q.d, q.floors, q.look), null, `${q.name} has room for its ${x}`);
  const s = House.size({ style: k, house: {} });
  assert.ok(Math.abs(s.w - q.w) < 0.07 && Math.abs(s.d - q.d) < 0.2, q.name);
  const plan = plain(example()); plan.plots[0].style = k; plan.plots[0].home = "planned";
  const W = buildPlan(Project.read(plan), "planned"); assert.ok(W.mesh.v.every(Number.isFinite));
  assert.ok(W.lamps.every((l) => l.every(Number.isFinite)) && inside(W.plan.plots[0], landing(W.solids, W.plan.plots[0])));
});
// Estates drawn before these designs existed keep the homes they had.
for (let k = 0; k < 30; k++) assert.equal(designOf({}, k), HOMES[k % 4]);

// Every single choice, through a file, a link and the 3D view.
const home = (look, more = {}) => { const p = House.blank(), o = p.plots[0]; delete o.style; o.house = { x: 0, z: 1, turn: 30, w: 11.8, d: 9.6, floors: 2 }; if (look) o.look = look; Object.assign(o, more); return p; };
const looks = [...Design.KEYS.flatMap((k) => keys(k).map((v) => ({ [k]: v }))), ...Design.READY.map((q) => q.look), { shape: "ell", roof: "gable", tone: "blue", win: "small", wall: "stone", trim: "white", floor: "terrazzo", paving: "gravel", yard: "paved", with: [...Design.EXTRAS] }];
for (const look of looks) {
  const p = Project.read(home(look)), link = await Share.read(new URL(await Share.link(p)).hash);
  assert.deepEqual(plain(link.plots[0].look), plain(p.plots[0].look)); assert.deepEqual(plain(link.plots[0].look), plain(look));
  const W = buildPlan(p, "planned"); assert.ok(W.mesh.v.every(Number.isFinite) && !W.mesh.paint);
}
{ // a home with a fixed shape takes new colours and nothing else changes
  const p = House.blank(), size = (q) => buildPlan(Project.read(q), "planned").mesh.v, a = size(p); p.plots[0].look = { wall: "brick", trim: "black", paving: "red" }; const b = size(p);
  assert.equal(a.length, b.length); let moved = 0, painted = 0; for (let j = 0; j < a.length; j += 10) { for (let k = 0; k < 6; k++) if (a[j + k] !== b[j + k]) moved++; if ([6, 7, 8, 9].some((k) => a[j + k] !== b[j + k])) painted++; }
  assert.equal(moved, 0); assert.ok(painted > 500);
}

// Pools: true to size, never outside their edge, and kept as they were.
let pools = 0;
for (const shape of Object.keys(Things.SHAPES)) for (const [w, d] of [[2.5, 2], [6.5, 3.3], [12, 2.5], [5, 8], [15, 8]]) {
  const q = { type: "pool", x: 0, z: 0, turn: 0, pool: { shape, w, d } }, b = Things.box(q), m = new PlanMesh(); Things.draw(m, "pool", q.pool);
  let water = 0, X = 0, Z = 0;
  for (let j = 0; j < m.v.length; j += 30) {
    const t = [0, 10, 20].map((o) => [m.v[j + o], m.v[j + o + 2]]);
    for (const [x, z] of t) { assert.ok(Number.isFinite(x) && Number.isFinite(z)); X = Math.max(X, Math.abs(x)); Z = Math.max(Z, Math.abs(z)); }
    if (m.v[j + 9] === 21) water += Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2;
  }
  assert.ok(X <= b.w / 2 + 0.03 && Z <= b.d / 2 + 0.03 && X > b.w / 2 - 0.03, `${shape} ${w} × ${d}: ${X} ${Z}`);
  const part = water / (w * d), [low, high] = { rect: [0.99, 1.01], ell: [0.74, 0.76], round: [0.76, 0.8], bean: [0.6, 0.8] }[shape];
  assert.ok(part >= low && part <= high, `${shape} ${w} × ${d} has ${part.toFixed(2)} of its box as water`);
  const shore = Things.shore(q); assert.ok(shore.every(([x, z]) => Math.abs(x) <= w / 2 + 0.01 && Math.abs(z - 0.5) <= d / 2 + 0.01));
  const plan = House.blank(); Object.assign(plan.plots[0], { w: 60, d: 60, items: [{ ...q, x: -12, z: -14, turn: 45 }, { type: "pool", x: 15, z: -15, turn: 0 }] }); House.lay(plan);
  assert.equal(House.trouble(plan), "");
  const file = Project.read(JSON.stringify(plan)), link = await Share.read(new URL(await Share.link(file)).hash);
  for (const r of [file, link]) assert.deepEqual(plain(r.plots[0].items), plain(plan.plots[0].items));
  pools++;
}
// A small plot gets a small pool, and a pool is never put where it doesn't fit.
{ const p = House.blank().plots[0]; assert.ok(House.room(p, "pool", { shape: "rect", w: 6.5, d: 3.3 })); Object.assign(p, { w: 15.24, d: 15 }); assert.equal(House.room(p, "pool", { shape: "rect", w: 12, d: 6 }), null); }

// Designed homes on an estate: every plot can have one, and a plan with a single plot is still an estate.
{
  const estate = plain(example()), look = looks.at(-1), items = [{ type: "pool", x: -5, z: -9, turn: 0, pool: { shape: "ell", w: 5, d: 2.5 } }];
  Object.assign(estate, { estate: true, unit: "ft", gaps: { front: 3 } });
  for (const p of estate.plots) { p.home = "planned"; delete p.style; Object.assign(p, { house: { x: 0, z: 1, turn: 0, w: 9, d: 8, floors: 2 }, look, items }); }
  const file = Project.read(JSON.stringify(estate)), url = await Share.link(file), link = await Share.read(new URL(url).hash);
  for (const r of [file, link]) { assert.ok(r.estate && !House.solo(r) && r.unit === "ft" && r.gaps.front === 3); r.plots.forEach((p) => assert.deepEqual(plain([p.house, p.look, p.items]), plain([estate.plots[0].house, look, items]))); }
  assert.ok(url.length < 3000, `a link for 24 designed homes is ${url.length} long`);
  const t0 = performance.now(), W = buildPlan(file, "planned"), ms = performance.now() - t0;
  assert.ok(W.mesh.v.every(Number.isFinite) && ms < 2500, `${ms} ms`);
  for (const p of W.plan.plots) assert.ok(inside(p, landing(W.solids, p)), `somewhere to stand on plot ${p.name}`);
  const alone = { ...plain(estate), plots: [plain(estate.plots[0])], offer: null }, back = await Share.read(new URL(await Share.link({ ...Project.read(alone), offer: alone.plots[0].id })).hash);
  assert.ok(!House.solo(Project.read(alone)) && !House.solo(back)); delete alone.estate; assert.ok(House.solo(Project.read(alone)));
  console.log(`estate of 24 designed homes: ${Math.round(ms)} ms to build, ${W.mesh.v.length / 30 | 0} triangles, link ${url.length} characters`);
}

const pool = (q) => home(null, { items: [{ type: "pool", x: 0, z: -12, turn: 0, pool: q }] });
const bad = [home("brick"), home([]), home({ wall: "gold" }), home({ wall: 3 }), home({ roof: "toString" }), home({ with: "porch" }), home({ with: ["moat"] }), home({ with: [["porch"]] }), home({ with: Array(9).fill("porch") }), pool("big"), pool({ shape: "star", w: 5, d: 3 }), pool({ shape: "rect", w: 50, d: 3 }), pool({ shape: "rect", w: "5", d: 3 }), pool({ shape: "rect", w: 5 }), home(null, { items: [{ type: "hut", x: 0, z: -12, turn: 0, pool: { shape: "rect", w: 5, d: 3 } }] })];
bad.forEach((q, i) => assert.throws(() => Project.read(q), (e) => typeof e.say === "string", `bad ${i}`));
console.log(`${drawn} homes inside the size they say, ${looks.length} sets of choices kept, ${pools} pools true to size, ${bad.length} bad ones refused`);
