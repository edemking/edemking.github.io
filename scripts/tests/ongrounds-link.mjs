/* Checks the links OnGrounds makes for sharing. Run: node scripts/tests/ongrounds-link.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { deflateSync } from "node:zlib";

const src = (f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8");
const box = (extra = {}) => {
  const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" }, ...extra });
  vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map(src).join("\n") + "\nglobalThis.K={example,fillRoad,complete,buildPlan,Share};", c);
  return c.K;
};
const K = box();
const plain = (v) => JSON.parse(JSON.stringify(v));
const open = (url) => K.Share.read(new URL(url).hash);

async function roundTrip(plan, kit = K) {
  kit.complete(plan);
  const url = await kit.Share.link(plan);
  const back = await open(url);
  const offer = (p) => p.plots.findIndex((o) => o.id === p.offer);
  assert.equal(offer(back), offer(plan), "same plot on offer");
  const gate = (p) => [p.roads.findIndex((r) => r.id === p.gate.road), ...p.gate.c.map(Math.round), ...p.gate.f.map(Math.round)];
  assert.deepEqual(plain(gate(back)), plain(gate(plan)), "same gate");
  for (const list of ["roads", "plots", "marks"]) assert.equal(back[list].length, plan[list].length);
  plan.roads.forEach((r, i) => assert.equal(back.roads[i].built, r.built));
  plan.plots.forEach((o, i) => {
    for (const k of ["home", "sale", "style"]) assert.equal(back.plots[i][k], o[k], k);
    for (const k of ["c", "f"]) o[k].forEach((v, j) => assert.ok(Math.abs(back.plots[i][k][j] - v) < 0.011));
  });
  for (const view of ["today", "planned"]) assert.ok(K.buildPlan(back, view).mesh, "opens in 3D");
  return url;
}

console.log("example link:", (await roundTrip(K.example())).length, "characters");

const full = K.example();
for (let i = 0; full.plots.length < 70; i++) {
  const r = { id: `R${9 + i}`, a: [-150, -110 - i * 70], b: [150, -100 - i * 70], w: 8, built: i % 2 === 0 };
  full.roads.push(r);
  K.fillRoad(full, r, i % 3);
}
console.log("70-plot link:", (await roundTrip(full)).length, "characters");

await roundTrip(K.example(), box({ CompressionStream: undefined }));
assert.equal(await K.Share.read(""), null);
assert.equal(await K.Share.read("#board"), null);

// Damaged or made-up links must be refused, never half-opened.
const good = await K.Share.link(K.complete(full) && full);
const code = (d) => `#plan=1${deflateSync(JSON.stringify(d)).toString("base64url")}z`;
const road = [0, 0, 50, 0, 8, 1], plot = [20, 20, 0, -1, 20, 20, 0], ok = { r: [road], p: [plot], m: [], g: [0, 0], o: 0 };
await K.Share.read(code(ok));
const bad = {
  "cut short": new URL(good).hash.slice(0, -40),
  "cut short, same ending": new URL(good).hash.slice(0, -40) + "z",
  empty: "#plan=",
  nonsense: "#plan=hello",
  "one letter changed": new URL(good).hash.replace(/(.{60})(.)/, (_, a, b) => a + (b === "A" ? "B" : "A")),
  "no roads": code({ ...ok, r: [] }),
  "text instead of numbers": code({ ...ok, p: [["<img src=x onerror=alert(1)>", 20, 0, -1, 20, 20, 0]] }),
  "endless road": code({ ...ok, r: [[0, 0, 1e9, 0, 8, 1]] }),
  "road with no length": code({ ...ok, r: [[0, 0, 0, 0, 8, 1]] }),
  "unknown home": code({ ...ok, p: [[20, 20, 0, -1, 20, 20, 9]] }),
  "gate on a missing road": code({ ...ok, g: [4, 0] }),
  "offer on a missing plot": code({ ...ok, o: 7 }),
  "odd index names": code({ ...ok, o: "length" }),
  "too many plots": code({ ...ok, p: Array(81).fill(plot) }),
  "huge when unpacked": code({ ...ok, x: "a".repeat(5e6) }),
  "unknown status": code({ ...ok, s: [9] }),
  "price that is words": code({ ...ok, pr: ["<b>"] }),
  "unknown money": code({ ...ok, c: "XXX" }),
  null: code(null),
};
for (const [what, hash] of Object.entries(bad)) await assert.rejects(K.Share.read(hash), undefined, `should refuse: ${what}`);
console.log(`refused all ${Object.keys(bad).length} damaged or made-up links`);
