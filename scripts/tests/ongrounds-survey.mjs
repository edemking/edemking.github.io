/* Checks reading a surveyor's plan: every plot is found at its real size, what the drawing leaves unclear is said out loud, the wrong kind of file is refused in a way the app can explain,
   and the result can be built in 3D with a road in front of each plot. It uses the made-up plan from scripts/make-sample-plan.mjs, whose mistakes are there on purpose.
   Run: node scripts/tests/ongrounds-survey.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const from = (f) => new URL(`../../public/ongrounds/${f}`, import.meta.url), page = readFileSync(from("index.html"), "utf8");
const files = [...page.matchAll(/src="\/ongrounds\/(\w+)\.js"/g)].map((m) => m[1]).filter((n) => !["app", "render", "edit", "blocks", "place"].includes(n));
for (const f of ["pdf", "survey", "places", "settlement", "site"]) assert.ok(files.includes(f), `${f}.js is on the page`);
const c = vm.createContext({ console, TextEncoder, TextDecoder, Blob, Response, CompressionStream, DecompressionStream, Uint8Array, Path2D: class {}, btoa, atob, location: { origin: "", pathname: "" }, matchMedia: () => ({ matches: false }), document: {} });
vm.runInContext(files.map((f) => readFileSync(from(`${f}.js`), "utf8")).join("\n;") + "\nglobalThis.K={Pdf,Survey,Site,Places,Settlement}", c);
const { Pdf, Survey, Site, Places, Settlement } = c.K, plain = (v) => JSON.parse(JSON.stringify(v));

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
assert.ok(planned.crowd.items.length > today.crowd.items.length * 3); assert.ok(planned.rise.length > 1, "the homes rise in turn"); assert.equal(plan.plots.filter((p) => !p.front?.road).length, 0);
for (const p of plan.plots) { const m = Survey.centre(p.p), [fx, fz] = p.f; assert.ok(Math.abs(Math.hypot(fx, fz) - 1) < 0.01); const d = Math.sqrt(p.a) * 2; assert.ok(!Survey.holds(p.p, m[0] + fx * d, m[1] + fz * d), "it faces out of the plot"); }
// everything that stands on it is drawn from a short list of shapes, each in full and in a light copy, so a large estate stays quick
const { kinds, items } = planned.crowd; assert.ok(kinds.length < 200); for (const k of kinds) { assert.ok(k.lo.length > 0 && k.hi.length > 0, k.key); assert.ok(k.lo.length <= k.hi.length * 1.2, `${k.key} is lighter far away`); for (const l of [k.hi, k.lo]) assert.ok(l.length % 30 === 0 && l.every(Number.isFinite), k.key); }
assert.ok(items.every((q) => kinds[q[0]] && q.every(Number.isFinite))); assert.ok(items.reduce((n, q) => n + kinds[q[0]].lo.length / 10, 0) < 4e5); assert.equal(Site.build(plan, "today").crowd.items.filter((q) => /^[HMT]\d/.test(kinds[q[0]]?.key) && q[6] >= 0).length, 0, "no home stands there today");
// high definition has to be plainly different: most of the neighbourhood is only there, and the plain view keeps every home
const always = items.filter((q) => !q[7]), rich = items.length - always.length, home = (q) => /^[HMT]\d/.test(kinds[q[0]].key); assert.ok(rich > always.length * 2, `only ${rich} of ${items.length} things are kept for high definition`); assert.equal(items.filter((q) => home(q) && q[7]).length, 0, "homes stand in both");
for (const k of [/^pool/, /^car/, /^hedge/, /^bloom/, /^person/, /^dash/]) assert.ok(items.some((q) => k.test(kinds[q[0]].key)) && items.every((q) => !k.test(kinds[q[0]].key) || q[7]), `${k} belongs to high definition`);
// each home is inside its own plot, with its gateway on the road side, and neighbours are not all the same
const homes = plan.plots.filter((p) => p.stand); assert.ok(homes.length >= 82); assert.ok(new Set(homes.map((p) => p.stand.i)).size >= 8);
for (const p of homes) { const { s, x, z } = p.stand, v = [p.f[1], -p.f[0]], at = (a, b) => [p.c[0] + v[0] * a + p.f[0] * b, p.c[1] + v[1] * a + p.f[1] * b]; for (const a of [-s.w / 2, s.w / 2]) for (const b of [s.zb, s.zf]) assert.ok(Survey.holds(p.p, ...at(x + a, z + b)), `the home on ${p.n} stays on its plot`); assert.ok(p.gate); const b = Site.before(p); assert.ok(!Survey.holds(p.p, ...b), `you stand outside ${p.n}`); }

// a name on the plan becomes a place with its own sign, colour and building
for (const [name, kind] of Object.entries({ School: "school", "Fire Station": "fire", "Police Station": "police", Market: "market", Clinic: "clinic", Pharmacy: "pharmacy", "Day Care": "care", "Play Grounds": "play", "Mini Mall": "mall", "Mixed Use": "mall", "Ware House": "ware", "Gym Arena": "gym", "Events Centre": "hall", "Utility Area": "utility", "Reserved Area": "green", Park: "park", Church: "worship", Shop: "shop", "Car park": "parking", "": "green" })) assert.equal(Places.of(name), kind, name);
for (const [k, q] of Object.entries(Places.KINDS)) { assert.ok(q.name && q.icon && /^#/.test(q.ink)); assert.equal(Places.of(q.name), k, `${q.name} is read back as itself`); for (const [w, d] of [[5, 5], [14, 20], [60, 45]]) { const s = Settlement.place(k, w, d); assert.ok(s.hi.every(Number.isFinite)); for (let i = 0; i < s.hi.length; i += 10) assert.ok(Math.abs(s.hi[i]) < w / 2 + 4 && Math.abs(s.hi[i + 2]) < d / 2 + 4, `${k} keeps to ${w} × ${d}`); } }

// sales: what somebody types finds the right plots, the totals are right, and anything odd in a file is dropped
const sell = Site.read(JSON.stringify(found)), set = (t, o) => { const r = Site.range(sell, t); for (const q of sell.plots) if (r.ids.has(q.id)) Object.assign(q, o); return r; };
assert.equal(set("plots 1-5, 8 and 9", { sale: "open", price: 120000 }).ids.size, 7); assert.equal(set("10 to 12", { sale: "sold", price: 90000, who: "Ama", note: "Paid in full" }).ids.size, 3); set("14", { sale: "held", until: "2027-03-31", price: 1000 }); set("15", { sale: "off", price: 5 }); assert.deepEqual(plain(Site.range(sell, "900, 1").lost), ["900"]); assert.equal(Site.range(sell, "all").ids.size, 84);
assert.deepEqual(plain(Site.sales(sell).count), { open: 7, sold: 3, held: 1, off: 1 }); assert.equal(Site.sales(sell).worth, 840000); const csv = Site.table(sell); assert.match(csv, /Available,120000/); assert.match(csv, /Reserved,1000,2027-03-31/); assert.match(csv, /Sold,90000,,Ama,Paid in full/);
const bent = Site.read(JSON.stringify({ ...sell, money: "constructor", plots: sell.plots.map((q, i) => (i ? q : { ...q, sale: "constructor", price: -4, until: "soon", style: 99, who: { a: 1 } })) })).plots[0]; for (const k of ["sale", "price", "until", "style", "who"]) assert.equal(bent[k], undefined, k);

// a link holds the whole site, and nothing private
sell.plots[0].style = 2; const url = await Site.link(Site.read(JSON.stringify(sell))), back = await Site.unlink(url); assert.ok(url.length < 2500, `${url.length} letters`); assert.equal(back.plots.length, 84);
back.plots.forEach((q, i) => { const a = sell.plots[i]; assert.equal(q.n, a.n); assert.equal(q.sale, a.sale); assert.ok(Math.abs(q.a - a.a) < 1); assert.equal(q.who, undefined); assert.equal(q.note, undefined); assert.equal(q.price, a.sale === "open" || a.sale === "held" ? a.price : undefined); }); assert.equal(back.plots[0].style, 2); assert.deepEqual(plain(back.open.map((o) => o.name)), plain(site.open.map((o) => o.name))); assert.doesNotMatch(JSON.stringify(back) + JSON.stringify(Site.shown(sell)), /Ama|Paid in full|90000/);
assert.equal(await Site.unlink("#plan=abc"), null); for (const cut of [30, 400, url.length - 6, url.length - 1]) await assert.rejects(Site.unlink(url.slice(0, cut)), undefined, `cut at ${cut}`);

// the surveyor's own files never belong in this public project
assert.match(page, /never uploaded/);
console.log(`84 plots read from the sample at their real size, its ${notes.length} kinds of mistake found, other files refused with a reason, ${homes.length} homes inside their plots, every kind of shared place drawn, sales added up, and a link of ${url.length} letters that leaves out anything private`);
