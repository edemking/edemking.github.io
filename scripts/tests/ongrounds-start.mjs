/* Checks the ready layouts people can start from, and that only what is planned rises from the ground.
   Run: node scripts/tests/ongrounds-start.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
const at = (f) => new URL(`../../public/ongrounds/${f}`, import.meta.url);
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map((f) => readFileSync(at(f), "utf8")).join("\n") + "\nglobalThis.K={starter,complete,Project,buildPlan,example,facing,hits,roadBoxes,House,spring};", c);
const { starter, complete, Project, buildPlan, example, facing, hits, roadBoxes, House, spring } = c.K;

for (const n of [6, 12, 24]) {
  const p = Project.read(JSON.stringify(starter(n)));
  assert.equal(p.plots.length, n);
  assert.ok(p.gate && p.offer, `${n}: gate and first plot`);
  assert.equal(new Set(p.plots.map((o) => o.name)).size, n, `${n}: every plot has its own number`);
  const roads = p.roads.flatMap(roadBoxes);
  p.plots.forEach((o, i) => {
    assert.ok(facing(p, o), `${n}: plot ${o.name} faces a road`);
    assert.ok(!roads.some((b) => hits(o, b, 0.5)), `${n}: plot ${o.name} is off the road`);
    assert.ok(!p.plots.some((q, j) => j > i && hits(o, q, 0)), `${n}: plot ${o.name} has its own ground`);
  });
  assert.equal(complete(p).length, 0, `${n}: nothing left to fill in`);
  assert.deepEqual(p.plots.map((o) => o.name), p.plots.map((_, i) => String(i + 1)));
  assert.equal(buildPlan(p, "planned").rise.length, n, `${n}: every planned home can rise`);
}

const plans = [example(), House.blank()];
for (const p of plans) {
  const want = p.plots.filter((o) => o.home === "planned").length + p.marks.filter((m) => m.built === false).length;
  assert.equal(buildPlan(p, "today").rise.length, 0);
  const w = buildPlan(p, "planned"), total = w.mesh.v.length / 10;
  assert.equal(w.rise.length, want);
  let end = 0;
  for (const [a, b] of w.rise) {
    assert.ok(Number.isInteger(a) && Number.isInteger(b) && a % 3 === 0 && b % 3 === 0, "whole triangles");
    assert.ok(a >= end && b > a && b <= total, "in order, never overlapping");
    end = b;
  }
}
assert.ok(Math.abs(spring(0)) < 1e-9 && Math.abs(spring(1) - 1) < 1e-9);
console.log("3 ready layouts true, only planned parts rise");
