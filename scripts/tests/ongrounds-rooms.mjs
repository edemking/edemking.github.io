/* Checks the rooms inside a home: for homes of every shape and size every room has a way in, living rooms and bedrooms have a window, nothing overlaps,
   furniture stands clear of doors and walls, and any change somebody makes keeps all of that true. Rooms survive being saved and shared.
   Run: node scripts/tests/ongrounds-rooms.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, btoa, atob, location: { origin: "", pathname: "" } });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js", "prices.js", "budget.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={Design,House,Rooms,Project,Share,buildPlan}", c);
const { Design, House, Rooms, Project, Share, buildPlan } = c.K;
const copy = (v) => JSON.parse(JSON.stringify(v)), over = (a, b, e = 0.03) => a[0] < b[1] - e && a[1] > b[0] + e && a[2] < b[3] - e && a[3] > b[2] + e;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = (l) => l[Math.floor(rnd() * l.length)];

function sound(p, why) {
  const H = Rooms.home(p); assert.ok(H, `no rooms: ${why}`);
  H.floors.forEach((q, f) => {
    const box = (r) => [r.x0, r.x1, r.z0, r.z1], area = q.cells.reduce((a, r) => a + (r.x1 - r.x0) * (r.z1 - r.z0), 0), L = q.f.L, all = (L.X1 - L.X0) * (L.zm - L.zb) + L.wings.reduce((a, w) => a + (w.x1 - w.x0) * (L.zf - L.zm), 0);
    assert.ok(Math.abs(area - all) < 0.05, `the rooms fill the floor: ${why} ${area} ${all}`);
    q.cells.forEach((a, i) => q.cells.slice(i + 1).forEach((b) => assert.ok(!over(box(a), box(b)), `${a.name} and ${b.name} overlap: ${why}`)));
    // walk from the front door, or from the stairs upstairs, through every opening
    const start = f ? q.cells.find((r) => r.type === "stairs") : q.doors.find((d) => d.front)?.c; assert.ok(start, `a way in: ${why}`);
    const seen = new Set([start]), todo = [start]; while (todo.length) { const at = todo.pop(); for (const w of q.walls) if (w.gaps.length && (w.c === at || w.d === at)) { const n = w.c === at ? w.d : w.c; if (!seen.has(n)) { seen.add(n); todo.push(n); } } }
    for (const r of q.cells) assert.ok(seen.has(r), `no way into ${r.name}: ${why}`);
for (const w of q.walls) for (const g of w.gaps) assert.ok(g.a >= w.a - 0.01 && g.z <= w.z + 0.01, `an opening fits its wall: ${why}`);
    for (const { g, c: r } of q.doors) assert.ok(g.z - g.a > 0.69, `wide enough to walk into ${r.name}, ${(g.z - g.a).toFixed(2)}: ${why}`);
    for (const r of q.cells) if (["living", "bed", "family", "dining", "kitchen", "study"].includes(r.type)) assert.ok(q.wins.some((v) => v.o.c === r) || r.x1 - r.x0 < 1.3 || q.doors.some((d) => d.front && d.c === r), `no window in ${r.name}: ${why}`);
    for (const r of q.cells) { const F = Rooms.furnish(q, r); F.forEach((t, i) => { assert.ok(t.r[0] >= r.in[0] - 0.01 && t.r[1] <= r.in[1] + 0.01 && t.r[2] >= r.in[2] - 0.01 && t.r[3] <= r.in[3] + 0.01, `${t.k} inside ${r.name}: ${why}`); F.slice(i + 1).forEach((u) => assert.ok(!over(t.r, u.r), `${t.k} on ${u.k}: ${why}`)); }); pieces += F.length; }
    rooms += q.cells.length;
  });
  const names = H.floors.flatMap((q) => q.cells.map((r) => r.name)).filter((n) => n !== "Hall" && n !== "Stairs"); assert.equal(new Set(names).size, names.length, `names differ: ${why}`);
  return H;
}

let homes = 0, edits = 0, rooms = 0, pieces = 0, bare = 0, tight = 0;
for (const [w, d] of [[7.4, 8.6], [9, 8], [9.6, 12], [11.8, 9.4], [12, 9.6], [14, 11], [18, 13], [26, 20]]) for (const shape of ["full", "ell", "court"]) for (const extras of [[], ["porch"], ["garage"], ["porch", "garage", "balcony"]]) for (const floors of [1, 2]) for (const win of ["wide", "small"]) {
  const p = { house: { x: 0, z: 0, turn: 0, w, d, floors }, look: { shape, win, with: extras } }, why = `${w} × ${d} ${shape} ${extras} ${floors}`, most = Rooms.most(p);
  if (most < 0) { bare++; continue; }
  for (let n = 0; n <= Math.min(most, 6); n++) {
    p.rooms = Rooms.suggest(p, n); assert.equal(Rooms.bedsIn(p.rooms), n, why); assert.ok(Rooms.fits(p), why);
    const H = sound(p, `${why}, ${n} bedrooms`); homes++; tight += Rooms.troubles(p).length;
    for (const q of H.floors) for (const r of q.cells) if (r.type === "bed") assert.ok(Rooms.furnish(q, r).some((t) => t.k === "bed"), `a bed fits in ${r.name}: ${why}, ${n}`);
  }
  // somebody changes things, in no particular order
  for (let k = 0; k < 14; k++) {
    const f = Math.floor(rnd() * floors), l = Rooms.home(p).floors[f].cells.filter((r) => !["hall", "stairs", "garage"].includes(r.type)), r = any(l), was = copy(p.rooms), what = any(["grow", "add", "remove", "swap", "type", "open", "suite", "hall", "stairs"]);
    if (what === "grow") Rooms.grow(p, f, r, rnd() * 4 - 2); else if (what === "add") Rooms.add(p, f, any(Rooms.PICK)); else if (what === "remove") Rooms.remove(p, f, r); else if (what === "swap") Rooms.swap(p, f, r, any(l)); else if (what === "type") Rooms.turnInto(p, f, r, any(Rooms.PICK)); else if (what === "hall") Rooms.moveHall(p, rnd() * 3 - 1.5); else if (what === "stairs") { if (p.rooms.stairs) delete p.rooms.stairs; else p.rooms.stairs = "right"; } else Rooms.flip(p.rooms.floors[f][r.seg][r.i], what);
    sound(p, `${why} after ${what} ${JSON.stringify(was)}`); edits++;
  }
}

// kept in a project and in a link, and drawn in 3D open and closed
for (const q of Design.READY) {
  const plan = House.blank(), o = plan.plots[0]; delete o.style; Object.assign(o, { look: q.look, house: { x: 0, z: 0, turn: 90, w: q.w, d: q.d, floors: q.floors } }); o.rooms = Rooms.suggest(o, 1);
  assert.equal(Rooms.troubles(o).length, 0, `${q.name}: ${Rooms.troubles(o).map((t) => t.text)}`);
  const kept = Project.read(JSON.stringify(plan)); assert.deepEqual(copy(kept.plots[0].rooms), copy(o.rooms), q.name);
  const link = await Share.link(kept), back = await Share.read(link.slice(link.indexOf("#"))); assert.deepEqual(copy(back.plots[0].rooms), copy(o.rooms), `${q.name} in a link`);
  for (const cut of [null, 0, 1]) { Rooms.cut = cut; const v = buildPlan(kept, "planned", true).mesh.v; assert.ok(v.length && v.every(Number.isFinite), q.name); } Rooms.cut = null;
  for (const bad of [{ floors: [] }, { floors: [{ back: [] }] }, { floors: [{ mid: o.rooms.floors[0].back }] }, { floors: [{ back: [{ type: "cellar", size: 3 }] }] }, { floors: [{ back: [{ type: "bed", size: -1 }] }] }, { floors: o.rooms.floors, split: 4 }, { floors: o.rooms.floors, stairs: "<b>" }, "rooms", { floors: [{ back: Array(40).fill({ type: "bed", size: 3 }) }] }]) assert.throws(() => Project.read({ ...plan, plots: [{ ...o, rooms: bad }] }), q.name);
  // a shape that changes afterwards still gets rooms
  for (const shape of ["full", "ell", "court"]) for (const floors of [1, 2]) { const p = copy(o); p.house.floors = floors; p.look = { ...p.look, shape }; if (Rooms.most(p) >= 0) sound(p, `${q.name} turned into ${shape}, ${floors}`); }
}
console.log(`${homes} layouts and ${edits} changes: ${rooms} rooms all with a way in, ${pieces} pieces of furniture clear, ${tight} tight rooms named, ${bare} homes too small`);
