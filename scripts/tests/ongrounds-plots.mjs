/* Checks that every plot in OnGrounds can be chosen and stood on. Run: node scripts/tests/ongrounds-plots.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={example,fillRoad,buildPlan,landing,inside,walk,grassOn,plotSeen,SIZES,HOMES,PlanMesh,homeOn};", c);
const K = c.K;
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
let stood = 0, moved = 0, tapped = 0, hidden = 0;

// Every plot size, with a mix of empty plots, homes that are there and homes that are planned.
for (const size of [0, 1, 2]) for (const turn of [0, 1, 2]) {
  const plan = K.example();
  plan.plots = [];
  plan.roads[2].b = [88, -52]; // one road at an angle
  for (const r of plan.roads) K.fillRoad(plan, r, size);
  plan.plots.forEach((o, i) => (o.home = ["none", "built", "planned"][(i + turn) % 3]));
  plan.offer = plan.plots.find((o) => o.home === "none").id;
  const spots = {};
  for (const view of ["today", "planned"]) {
    const w = K.buildPlan(plan, view);
    for (const o of w.plan.plots) {
      const what = `${K.SIZES[size][0]} ${o.id} ${o.home} ${view}`;
      const p = K.landing(w.solids, o);
      assert.ok(K.inside(o, p), `${what}: lands on its own plot`);
      assert.ok(!w.solids.some((s) => K.inside({ ...s, w: s.w + 1.1, d: s.d + 1.1 }, p)), `${what}: lands clear, with open sky`);
      assert.ok(gap(K.walk(w.solids, p, p), p) < 0.01, `${what}: not pushed by a wall`);
      const step = [p[0] + o.f[0], p[1] + o.f[1]];
      assert.ok(gap(K.walk(w.solids, p, step), step) < 0.5, `${what}: can walk forward`);
      if (spots[o.id] && gap(spots[o.id], p) > 0.01) moved++;
      spots[o.id] = p;
      const grass = K.grassOn(w.plan, o, view).v.length;
      assert.equal(grass > 0, o.home === "none" || (o.home === "planned" && view === "today"), `${what}: grass only on open ground`);
      // Look straight at the middle of each plot from above, from four sides.
      for (const [x, z] of [[0, 130], [90, 110], [-110, 60], [20, -140]]) {
        const eye = [x, 120, z], y = o.home === "built" || (o.home === "planned" && view === "planned") ? 3 : 0;
        const got = K.plotSeen(w.plan, view, eye, [o.c[0] - x, y - 120, o.c[1] - z]);
        // A home next door can stand in front of an empty plot. Then the home is what was tapped.
        if (got?.id !== o.id && y === 0 && got && got.home !== "none" && gap(got.c, o.c) < 40) { hidden++; continue; }
        assert.equal(got?.id, o.id, `${what}: a tap picks it`);
        tapped++;
      }
      stood++;
    }
    assert.equal(K.plotSeen(w.plan, view, [0, 50, 0], [0, 1, 0]), null, "the sky is not a plot");
  }
}
// Every version of the home stays inside the space walkers and the camera keep clear of.
for (const [i, H] of K.HOMES.entries()) {
  const m = new K.PlanMesh();
  H.build(m);
  for (let j = 0; j < m.v.length; j += 10) {
    const [x, y, z] = [m.v[j], m.v[j + 1], m.v[j + 2]];
    assert.ok(m.v.slice(j, j + 10).every(Number.isFinite), `home ${i + 1}: every number is a number`);
    assert.ok(Math.abs(x) < 6.5 && z > -5 && z < 6.8 && y > -0.1 && y < H.top + 0.35, `home ${i + 1}: inside its footprint at ${[x, y, z].map((n) => n.toFixed(2))}`);
  }
  assert.ok(H.lamps.length, `home ${i + 1}: has lamps for the evening`);
}
assert.ok(hidden < tapped * 0.03, `too many plots hidden: ${hidden}`);
console.log(`${stood} landings clear, ${tapped} taps picked the right plot (${hidden} had a home in front), ${moved} spots differ between Today and As planned`);
