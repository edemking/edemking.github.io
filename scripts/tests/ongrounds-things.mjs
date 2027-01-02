/* Checks pools, playgrounds and the rest: that each is drawn inside its stated size, never lands on anything else, and survives a file and a link.
   Run: node scripts/tests/ongrounds-things.mjs */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
const at = (f) => new URL(`../../public/ongrounds/${f}`, import.meta.url);
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map((f) => readFileSync(at(f), "utf8")).join("\n") + "\nglobalThis.K={House,Project,Share,PlanMesh,buildPlan,landing,Things,example,hits,roadBoxes,fits,bendRoad,inside,walk};", c);
const { House, Project, Share, PlanMesh, buildPlan, landing, Things, example, hits, roadBoxes, bendRoad, inside } = c.K;
const plain = (v) => JSON.parse(JSON.stringify(v));

const all = [...Things.PLOT, ...Things.ESTATE], sizes = [];
for (const t of all) {
  const k = Things.KIND[t], m = new PlanMesh();
  Things.draw(m, t);
  let w = 0, d = 0, h = 0, low = 9;
  for (let j = 0; j < m.v.length; j += 10) {
    assert.ok(m.v.slice(j, j + 10).every(Number.isFinite), t);
    // leaves may reach over the edge, as they do over a real wall
    if (Math.floor(m.v[j + 9]) !== 6) { w = Math.max(w, Math.abs(m.v[j])); d = Math.max(d, Math.abs(m.v[j + 2])); }
    h = Math.max(h, m.v[j + 1]); low = Math.min(low, m.v[j + 1]);
  }
  assert.ok(w * 2 <= k.w + 0.06 && d * 2 <= k.d + 0.06, `${t} is drawn ${(w * 2).toFixed(2)} × ${(d * 2).toFixed(2)}, said ${k.w} × ${k.d}`);
  assert.ok(h <= k.h + 1.5 && low >= -0.05, `${t}: ${h.toFixed(1)} high, said ${k.h}`);
  assert.ok(m.solids.length, `${t} stops walkers`);
  assert.ok(existsSync(at(`things/${t}.webp`)), `${t} has a picture`);
  sizes.push(`${t} ${m.v.length / 30 | 0}`);
}

// One home: a new thing goes to a free spot by itself, and says so when there is none.
let added = 0, full = 0;
for (const [w, d] of [[21.34, 30.48], [15.24, 24.38], [30, 40], [9.14, 15]]) for (let style = 0; style < 4; style++) for (const turn of [0, 45, 90]) {
  const plan = House.blank(), p = plan.plots[0];
  Object.assign(p, { w, d, style }); p.house.turn = turn; House.lay(plan); p.items = [];
  if (House.check(plan).some((q) => q.over)) continue;
  for (const t of Things.PLOT) { const q = House.room(p, t); if (q) { p.items.push(q); added++; } else full++; }
  assert.equal(House.trouble(plan), "", "nothing it places is in the way of anything");
  if (!p.items.length) delete p.items;
  const file = Project.read(JSON.stringify(plan)), link = await Share.read(new URL(await Share.link(file)).hash);
  assert.deepEqual(plain(link.plots[0].items ?? null), plain(p.items ?? null));
  const W = buildPlan(file, "planned"), o = W.plan.plots[0], spot = landing(W.solids, o);
  assert.ok(W.mesh.v.every(Number.isFinite) && inside(o, spot));
  assert.ok(!W.solids.some((s) => s.from < 1.6 && inside(s, spot)), "the gateway stays clear to stand in");
}
assert.ok(added > 150 && full > 10, `${added} ${full}`);
{
  const plan = House.blank(), p = plan.plots[0], say = (...l) => { p.items = l.map(([type, x, z, turn = 0]) => ({ type, x, z, turn })); return House.trouble(plan); };
  assert.match(say(["pool", 0, 0]), /swimming pool overlaps the home/);
  assert.match(say(["hut", p.w * 0.22, p.d / 2 - 3]), /in the way of the gate/);
  assert.match(say(["pool", 9, -11]), /past the edge/);
  assert.match(say(["hut", -6, -11], ["veg", -5, -11]), /vegetable garden overlaps the summer hut/);
  assert.match(say(["hut", -6, -11], ["hut", -5, -11]), /Two summer huts overlap/);
  assert.equal(say(["hut", -6, -11], ["veg", 2, -11]), "");
  // a thing in the wrong place is left out of the 3D view, not drawn through the home
  const size = (l) => { p.items = l; return buildPlan(Project.read(plan), "planned").mesh.v.length; };
  assert.equal(size([{ type: "play", x: 0, z: 0, turn: 0 }]), size([]));
  const q = House.keepIn(p, { type: "pool", x: 90, z: -90, turn: 45 }); p.items = [q]; assert.doesNotMatch(House.trouble(plan), /edge/);
}

// An estate: every spot offered is open ground, whatever was tapped.
let placed = 0, none = 0;
for (let x = -110; x <= 110; x += 11) for (let z = -90; z <= 110; z += 10) for (const t of Things.ESTATE) {
  const plan = Project.read(example()), q = Things.spot(plan, t, [x, z]);
  if (q.bad) { none++; continue; }
  const o = Things.box(q);
  assert.ok(!plan.plots.some((p) => hits(o, p)) && !plan.roads.flatMap(roadBoxes).some((b) => hits(o, b)) && !plan.marks.some((m) => hits(o, Things.box(m))), `${t} at ${x}, ${z}`);
  placed++;
}
const ex = Project.read(example());
assert.equal(ex.plots.length, 24);
for (const m of ex.marks.filter((m) => !Things.plain(m.type))) assert.ok(Things.clear(ex, m), `the example's ${m.type} is on open ground`);
{
  const back = await Share.read(new URL(await Share.link(ex)).hash);
  assert.deepEqual(plain(back.marks), plain(ex.marks));
  // planned things are only there in the plan
  const has = (view, m) => { const w = buildPlan(ex, view), c0 = w.plan.marks[ex.marks.indexOf(m)].c; return w.solids.some((s) => Math.hypot(s.c[0] - c0[0], s.c[1] - c0[1]) < 7); };
  const [ground, swim] = ["ground", "swim"].map((t) => ex.marks.find((m) => m.type === t));
  assert.deepEqual([has("today", ground), has("planned", ground), has("today", swim), has("planned", swim)], [true, true, false, true]);
}
for (const r of ex.roads) for (const v of [-30, -12, 9, 25]) { const out = bendRoad(ex, r.id, v).plan; for (const m of out.marks.filter((m) => !Things.plain(m.type))) assert.ok(!out.plots.some((p) => hits(p, Things.box(m))) && !out.roads.flatMap(roadBoxes).some((b) => hits(b, Things.box(m)))); }

const mark = (q) => { const p = plain(ex); p.marks = [q]; return p; }, item = (q) => { const p = plain(House.blank()); p.plots[0].items = q; return p; };
const bad = [mark({ type: "moat", c: [0, 0] }), mark({ type: "pool", c: [0, 0], turn: 0, built: true }), mark({ type: "court", c: [0, 0] }), mark({ type: "court", c: [0, 0], turn: 3.5, built: true }), mark({ type: "court", c: [0, 0], turn: 0, built: "yes" }), mark({ type: "court", c: [0, 0], turn: 0, built: false, phase: "F9" }), item("x"), item([{ type: "court", x: 0, z: 0, turn: 0 }]), item([{ type: "pool", x: 99, z: 0, turn: 0 }]), item([{ type: "pool", x: 0, z: 0, turn: 7 }]), item(Array(13).fill({ type: "veg", x: 0, z: 0, turn: 0 })), item([{ type: "__proto__", x: 0, z: 0, turn: 0 }])];
for (const q of bad) assert.throws(() => Project.read(q), (e) => typeof e.say === "string");
console.log(`${all.length} things true to size, ${added} placed round homes (${full} had no room), ${placed} on open ground (${none} refused), ${bad.length} bad ones refused`);
console.log("triangles:", sizes.join(", "));
