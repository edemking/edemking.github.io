/* Checks reading a surveyor's plan: every plot is found at its real size, what the drawing leaves unclear is said out loud, the wrong kind of file is refused in a way the app can explain,
   and the result can be built in 3D with a road in front of each plot. It uses the made-up plan from scripts/make-sample-plan.mjs, whose mistakes are there on purpose.
   Run: node scripts/tests/ongrounds-survey.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const from = (f) => new URL(`../../public/ongrounds/${f}`, import.meta.url), page = readFileSync(from("index.html"), "utf8");
const files = [...page.matchAll(/src="\/ongrounds\/(\w+)\.js"/g)].map((m) => m[1]).filter((n) => !["app", "render", "edit", "blocks", "place"].includes(n));
for (const f of ["pdf", "survey", "site"]) assert.ok(files.includes(f), `${f}.js is on the page`);
const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, Response, CompressionStream, DecompressionStream, Uint8Array, Path2D: class {}, btoa, atob, location: { origin: "", pathname: "" }, matchMedia: () => ({ matches: false }), document: {} });
vm.runInContext(files.map((f) => readFileSync(from(`${f}.js`), "utf8")).join("\n;") + "\nglobalThis.K={Pdf,Survey,Site}", c);
const { Pdf, Survey, Site } = c.K, plain = (v) => JSON.parse(JSON.stringify(v));

// the plan is read: every plot, its number and its size
const pdf = new Uint8Array(readFileSync(from("sample-plan.pdf"))), found = Survey.find(await Pdf.read(pdf)), site = Site.read(JSON.stringify(found)), plot = (n) => site.plots.find((p) => p.n === String(n));
assert.equal(site.plots.length, 84); assert.equal(site.plots.filter((p) => p.n).length, 82); assert.equal(new Set(site.plots.map((p) => p.id)).size, 84);
assert.deepEqual(plain(site.open.map((o) => o.name)).filter(Boolean).sort(), ["Clinic", "Play Grounds", "School"]); assert.equal(site.islands.length, 1);
assert.ok(site.sure, "the scale comes from the file, it isn't guessed"); for (const p of site.plots) { assert.ok(p.a > 100 && p.a < 2000, `${p.n} is ${p.a} m²`); assert.ok(Math.abs(Survey.area(p.p)) > 0); }
assert.equal(site.written, 5); assert.equal(site.agree, 4);

// no plot lies on top of another
for (const p of site.plots) { const m = Survey.centre(p.p); assert.deepEqual(plain(site.plots.filter((q) => q !== p && Survey.holds(q.p, m[0], m[1])).map((q) => q.n)), [], `${p.n} is clear`); }

// the mistakes that were put in on purpose, and nothing said twice
const notes = Site.notes(site), note = (k) => notes.find((n) => n.k === k), ids = (k) => plain(note(k).ids.map((i) => site.plots.find((p) => p.id === i).n)).sort();
assert.deepEqual(ids("drawn"), ["45", "46", "46", "48", "49"], "the missing roadside line was closed, and 47 is the plot labelled 46 again");
assert.deepEqual(ids("area"), ["11"]); assert.deepEqual(ids("twice"), ["46", "46"]); assert.equal(note("blank").ids.length, 2); assert.match(note("missing").text, /31/); assert.equal(new Set(notes.map((n) => n.k)).size, notes.length);
for (const n of notes) { assert.ok(n.title && n.text); assert.doesNotMatch(n.title + n.text, /undefined|NaN|null/); }

// the list opens in a spreadsheet: a heading and a line for every plot, and nothing in it can run as a formula
const rows = Site.table(site).trim().split(/\r?\n/); assert.equal(rows.length, 85); const odd = Site.read(JSON.stringify(found)); odd.plots[0].n = "=1+1"; assert.doesNotMatch(Site.table(odd), /(^|[\n,"])=1\+1/);

// kept as a file and opened again, it is the same plan. Anything else is refused in plain words
assert.deepEqual(plain(Site.read(JSON.stringify(site))), plain(site));
for (const junk of ["", "{}", "[]", '{"v":1}', JSON.stringify({ ...found, plots: [{ id: "S1", n: "1", p: [[0, 0], [1, "x"]], a: 1 }] }), JSON.stringify({ ...found, plots: [] })]) assert.throws(() => Site.read(junk), (e) => /\.$/.test(e.say || ""), junk.slice(0, 40));

// the wrong kind of file, with a reason the app has words for
const why = async (bytes) => { try { Survey.find(await Pdf.read(bytes)); return "fine"; } catch (e) { return e.message; } }, text = (s) => new TextEncoder().encode(s), app = readFileSync(from("app.js"), "utf8");
assert.equal(await why(text("just some words")), "notpdf"); assert.equal(await why(new Uint8Array()), "notpdf");
const tiny = (content, res = "") => text(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R${res}>>endobj\n4 0 obj<</Length ${content.length}>>stream\n${content}\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF`);
assert.equal(await why(tiny("")), "empty"); assert.equal(await why(tiny("10 10 m 200 10 l 200 200 l 10 200 l h S")), "plots");
for (const cut of [0.2, 0.5, 0.8, 0.97]) { const w = await why(pdf.slice(0, Math.round(pdf.length * cut))); assert.ok(w === "fine" || /^(notpdf|old|locked|broken|big|deep|picture|empty|plots)$/.test(w), `cut at ${cut}: ${w}`); }
for (const w of ["notpdf", "picture", "empty", "plots", "locked", "big", "old"]) assert.match(app, new RegExp(`\\b${w}:'`), `the app explains "${w}"`);

// in 3D: the same plots, a home on those with room, a road in front, and nothing that can't be drawn
const plan = Site.plan(site), today = Site.build(plan, "today"), planned = Site.build(plan, "planned");
assert.equal(plan.plots.length, 84); for (const w of [today, planned]) { assert.ok(w.mesh.v.length > 1000); assert.ok(!w.mesh.v.some((v) => !Number.isFinite(v))); }
assert.ok(planned.mesh.v.length > today.mesh.v.length); assert.ok(planned.rise.length > 1, "the homes rise in turn"); assert.equal(plan.plots.filter((p) => !p.front?.road).length, 0);
for (const p of plan.plots) { const m = Survey.centre(p.p), [fx, fz] = p.f; assert.ok(Math.abs(Math.hypot(fx, fz) - 1) < 0.01); const d = Math.sqrt(p.a) * 2; assert.ok(!Survey.holds(p.p, m[0] + fx * d, m[1] + fz * d), "it faces out of the plot"); }
const near = Site.build(plan, "planned", plan.plots[10].id); assert.ok(near.mesh.v.length > planned.mesh.v.length, "the homes around you are drawn in full"); assert.ok(near.mesh.v.length / 10 < 1.5e6);

// the surveyor's own files never belong in this public project
assert.match(page, /never uploaded/);
console.log(`84 plots read from the sample at their real size, its ${notes.length} kinds of mistake found, other files refused with a reason, and ${Math.round(planned.mesh.v.length / 10000)},000 points built in 3D`);
