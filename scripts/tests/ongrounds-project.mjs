/* Checks OnGrounds projects: old ones open, everything survives a trip, bad ones are refused. Run: node scripts/tests/ongrounds-project.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, CompressionStream, DecompressionStream, atob, btoa, Uint8Array, location: { origin: "https://x.test", pathname: "/ongrounds" } });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "share.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={example,fillRoad,bendRoad,nextPlot,nextRoad,plotName,roadName,Project,Share};", c);
const { Project, Share, ...K } = c.K;
const plain = (v) => JSON.parse(JSON.stringify(v));
const open = (url) => Share.read(new URL(url).hash);

// Projects and links from before versions.
const old = JSON.parse(readFileSync(new URL("./fixtures/ongrounds-v1.json", import.meta.url), "utf8"));
const up = Project.read(old.plan);
assert.equal(up.v, 3);
assert.equal(up.name, "");
assert.deepEqual(plain(up.plots.map((o) => o.name)), old.plan.plots.map((_, i) => String(i + 1)), "plots keep the numbers people saw");
assert.deepEqual(plain(up.plots.map((o) => o.c)), old.plan.plots.map((o) => o.c));
assert.equal(up.offer, old.plan.offer);
const viaLink = await open(old.link);
assert.equal(viaLink.plots.length, old.plan.plots.length);
assert.equal(viaLink.roads[2].bend, -18);
assert.equal(K.roadName(viaLink, viaLink.roads[2]), "Road 3");

// Reading a project twice changes nothing, and the original is left alone.
const ex = K.example(), copy = JSON.stringify(ex), once = Project.read(ex);
assert.deepEqual(plain(Project.read(JSON.stringify(once))), plain(once));
assert.equal(JSON.stringify(ex), copy);

// Names, lasting numbers, phases and dates survive a file and a link.
const p = Project.read(ex);
p.name = "Nana’s Court & Gardens – Kɔkɔɔ";
p.roads[0].name = "Palm Avenue";
p.plots.splice(2, 1);
assert.equal(K.plotName(p, p.plots[2]), "Plot 04", "taking away plot 3 leaves plot 4 as plot 4");
assert.equal(K.nextPlot(p), "25");
p.plots[5].name = "B12";
assert.equal(K.nextRoad(p), "Road 4");
p.phases.push({ id: "F2", name: "Phase 3", due: "2031" });
p.plots.find((o) => o.home === "planned").phase = "F2";
for (const back of [Project.read(JSON.stringify(p)), await open(await Share.link(p))]) {
  for (const k of ["name", "phases"]) assert.deepEqual(plain(back[k]), plain(p[k]), k);
  for (const k of ["roads", "plots"]) {
    assert.deepEqual(plain(back[k].map((x) => x.name)), plain(p[k].map((x) => x.name)), `${k} names`);
    const due = (q) => q[k].map((x) => Project.dueOf(q, x, new Date(2027, 0, 1))?.text ?? null);
    assert.deepEqual(plain(due(back)), plain(due(p)), `${k} dates`);
  }
}
const bent = K.bendRoad(p, "R3", 20).plan;
assert.equal(bent.plots.find((o) => o.id === p.plots[5].id).name, "B12", "bending keeps names");

// Status, price and home design survive a file and a link. A sold plot's price stays at home.
{
  const s = Project.read(ex);
  s.money = "USD";
  const [a, b, d, e] = s.plots;
  Object.assign(a, { sale: "sold", price: 990001 }); Object.assign(b, { sale: "held", price: 42000, home: "built", style: 2 });
  Object.assign(d, { sale: "open", home: "planned", style: 0 }); delete d.price; delete e.sale;
  const file = Project.read(JSON.stringify(s)), link = await open(await Share.link(s));
  assert.deepEqual(plain(file), plain(Project.read(s)));
  assert.equal(file.plots[0].price, 990001, "your own file keeps it");
  assert.equal(link.plots[0].price, undefined, "a link never carries what a plot sold for");
  for (const q of [file, link]) {
    assert.deepEqual(q.plots.slice(0, 4).map((o) => Project.saleText(q, o)).join("|"), "sold|reserved, $42,000|available|");
    assert.deepEqual(q.plots.slice(1, 3).map((o) => o.style).join(), "2,0");
    assert.equal(q.offer, s.offer);
  }
  s.plots.find((o) => o.id === s.offer).home = "built";
  assert.equal((await open(await Share.link(s))).plots.find((o) => o.id === s.offer).home, "built", "a visit can start at a home");
}
// Before statuses, one plot was on offer. It becomes the one that is available.
for (const q of [up, viaLink]) assert.deepEqual(q.plots.filter((o) => o.sale).map((o) => `${o.id} ${o.sale}`).join(), `${q.offer} open`);
assert.deepEqual(["185,000", "GH₵ 185 000", "", "12.50", "185k", "-5", "0"].map((t) => String(Project.typed(t))).join(), "185000,185000,null,undefined,undefined,undefined,undefined");

// Dates: late only once the whole month or year has gone, and never for something already built.
const late = (due, y, m, d) => Project.dueOf({ phases: [{ id: "F1", name: "x", due }] }, { built: false, phase: "F1" }, new Date(y, m - 1, d)).late;
assert.deepEqual([late("2028-06", 2028, 6, 30), late("2028-06", 2028, 7, 1), late("2028", 2028, 12, 31), late("2028", 2029, 1, 1), late("2028-12", 2029, 1, 1)], [false, true, false, true, true]);
assert.equal(Project.dueOf({ phases: [{ id: "F1", name: "x", due: "2028" }] }, { built: true, phase: "F1" }), null);
assert.equal(Project.dueText("2028-06"), "June 2028");

// Words from strangers stay words.
const nasty = Project.read({ ...plain(ex), name: '<img src=x onerror=alert(1)>\u202e  hi\n\u0000', roads: ex.roads.map((r) => ({ ...r, name: "x".repeat(500) })) });
assert.ok(!/[<>\u202e\n\u0000]/.test(nasty.name) && nasty.roads[0].name.length === 40);
assert.equal(Project.read({ ...plain(ex), extra: "ignored", plots: ex.plots.map((o) => ({ ...o, onclick: "x" })) }).plots[0].onclick, undefined, "unknown fields are dropped");
assert.equal(Project.fileName({ name: "Palm Court / ../é" }), "palm-court-e.ongrounds.json");
assert.equal(Project.fileName({ name: "" }), "my-estate.ongrounds.json");

const bad = (change) => { const q = plain(ex); change(q); return q; };
const refuse = {
  "not JSON": "hello", nothing: null, list: [], "no roads list": bad((q) => delete q.roads),
  "text as a number": bad((q) => (q.plots[0].c[0] = "1")), "huge distance": bad((q) => (q.roads[0].a[0] = 1e9)),
  "strange id": bad((q) => (q.plots[0].id = '"><script>')), "same id twice": bad((q) => (q.plots[1].id = q.plots[0].id)),
  "unknown home": bad((q) => (q.plots[0].home = "castle")), "date that isn't": bad((q) => (q.phases[0].due = "2028-13")),
  "missing phase": bad((q) => (q.roads[2].phase = "F9")), "name that is a list": bad((q) => (q.name = ["x"])),
  "too many plots": bad((q) => (q.plots = Array.from({ length: 81 }, (_, i) => ({ ...q.plots[0], id: `P${i + 1}` })))),
  "unknown status": bad((q) => (q.plots[0].sale = "toString")), "price that is words": bad((q) => (q.plots[0].price = "lots")), "price below nothing": bad((q) => (q.plots[0].price = -1)),
  "unknown money": bad((q) => (q.money = "constructor")), "unknown design": bad((q) => Object.assign(q.plots[0], { home: "built", style: 99 })),
  "impossible bend": bad((q) => (q.roads[0].bend = 500)), "no version": bad((q) => (q.v = "two")), "null plot": bad((q) => (q.plots[0] = null)),
};
for (const [what, q] of Object.entries(refuse)) assert.throws(() => Project.read(q), (e) => typeof e.say === "string", `refuses, with a message: ${what}`);
assert.throws(() => Project.read(bad((q) => (q.v = 4))), (e) => /newer OnGrounds/.test(e.say));
console.log(`old project and link open, names and dates survive, ${Object.keys(refuse).length + 1} bad projects refused`);
