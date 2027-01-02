/* Makes public/ongrounds/sample-plan.pdf: an invented estate, saved the way a surveyor's program saves one, for people who have no plan to hand and for the tests.
   It has things worth checking on purpose: a roadside line left out, one written area that is wrong, a number used twice, a number missed and two plots with no number.
   Run: node scripts/make-sample-plan.mjs */
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const SCALE = 1.6, W = 1191, H = 842; // one point is 1.6 ft
const ink = { edge: "0 0 0", big: "1 0 0", mid: "0 0.55 0", small: "0 0 1" }, out = [], notes = [];
const turn = -0.16, c = Math.cos(turn), s = Math.sin(turn), at = ([x, y]) => [W / 2 + (x * c - y * s) / SCALE, H / 2 + 20 + (x * s + y * c) / SCALE], n = (v) => v.toFixed(3);
const path = (pts, colour, close) => out.push(`${ink[colour]} RG`, pts.map((p, i) => `${at(p).map(n).join(" ")} ${i ? "l" : "m"}`).join(" ") + (close ? " h S" : " S"));
// Helvetica's letter widths, from the space to ~
const WIDE = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const wide = (t) => [...t].reduce((a, k) => a + WIDE[k.charCodeAt(0) - 32], 0) / 1000;
const word = (t, [x, y], size = 12) => { const [X, Y] = at([x, y]), w = size / SCALE, l = wide(t) * w / 2; out.push("BT", `/F1 ${n(w)} Tf 0 g`, `${n(c)} ${n(s)} ${n(-s)} ${n(c)} ${n(X - l * c + w * 0.35 * s)} ${n(Y - l * s - w * 0.35 * c)} Tm`, `(${t.replace(/[()\\]/g, "\\$&")}) Tj`, "ET"); };
let no = 1; const skip = new Set([31]), blank = new Set([58, 59]);
/* a block of plots two deep, with cut corners. Feet, from its bottom left. said writes areas in some of them */
function block(x, y, across, w, d, { colour = "small", single = false, missing = false, said = [] } = {}) {
  const L = across * w, T = single ? d : 2 * d, k = 12, ring = [[x + k, y], [x + L - k, y], [x + L, y + k], [x + L, y + T - k], [x + L - k, y + T], [x + k, y + T], [x, y + T - k], [x, y + k]];
  if (missing) path([ring[1], ring[2], ring[3], ring[4], ring[5], ring[6], ring[7], ring[0]], colour); else path(ring, colour, true);
  for (let i = 1; i < across; i++) path([[x + i * w, y], [x + i * w, y + T]], colour); if (!single) path([[x, y + d], [x + L, y + d]], colour);
  for (let j = single ? 0 : 1; j >= 0; j--) for (let i = 0; i < across; i++) { while (skip.has(no)) no++; const at_ = [x + (i + 0.5) * w, y + (j + 0.5) * d], t = no === 47 ? 46 : no; if (!blank.has(no)) word(String(t), at_, 15); const a = said.find((q) => q[0] === no); if (a) word(`(${a[1]})`, [at_[0], at_[1] - 17], 8); no++; }
}
const R = 40, rows = [[-470, 7, 70, 100, "mid"], [-470 + 490 + R, 7, 70, 100, "mid"]];
for (const [x, k, w, d, col] of rows) { block(x, 130, k, w, d, { colour: col, said: x < 0 ? [[2, "0.16"], [9, "0.16"], [11, "0.19"]] : [] }); }
for (const [x, k] of [[-470, 5], [-180, 5], [150, 8]]) block(x, -50, k, 50, 70, { missing: x === -180, said: [[40, "0.08"]] });
/* the green, the school and the clinic */
const place = (x, y, w, h, t, area) => { path([[x + 12, y], [x + w - 12, y], [x + w, y + 12], [x + w, y + h - 12], [x + w - 12, y + h], [x + 12, y + h], [x, y + h - 12], [x, y + 12]], "edge", true); t.split("|").forEach((q, i) => word(q, [x + w / 2, y + h / 2 + 8 - i * 18], 14)); if (area) word(`(${area})`, [x + w / 2, y + h / 2 - 36], 10); };
place(-470, -240, 260, 150, "PLAY|GROUNDS", "0.89"); place(-170, -240, 190, 150, "SCHOOL", "0.65"); place(430, -240, 120, 150, "CLINIC", "0.41");
const ring = Array.from({ length: 49 }, (_, i) => [225 + Math.cos(i / 48 * 2 * Math.PI) * 24, -165 + Math.sin(i / 48 * 2 * Math.PI) * 24]); path(ring, "edge");
block(-470, -480, 10, 100, 100, { colour: "big", said: [[78, "0.23"]] });
path([[-510, 370], [590, 370], [590, -520], [-510, -520]], "edge", true);
/* the key and the north point sit outside the estate */
const key = (t, y, colour) => { const X = 20, Y = y, w = t.length * 7; out.push(`${ink[colour]} RG ${X + w + 20} ${Y + 4} m ${X + w + 60} ${Y + 4} l S`, `0 0 0 RG ${X} ${Y} m ${X + 4} ${Y + 8} l ${X + 8} ${Y} l S`); notes.push([t, [X, Y, X + w, Y + 9]]); };
key("100*100 EDGE RED", 44, "big"); key("70*100 EDGE GREEN", 28, "mid"); key("50*70 EDGE BLUE", 12, "small");
out.push("0 0 0 RG 1140 770 m 1147 800 l 1154 770 l h S BT /F1 13 Tf 1142 805 Td (N) Tj ET BT /F1 11 Tf 20 815 Td (PALM RIDGE, A MADE-UP ESTATE. NOT A REAL SURVEY) Tj ET");

const body = deflateSync(Buffer.from("0.72 w\n" + out.join("\n"), "latin1")), objs = [];
objs[1] = "<</Type/Catalog/Pages 2 0 R>>"; objs[2] = "<</Type/Pages/Kids[3 0 R]/Count 1>>";
objs[3] = `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>/Annots[${notes.map((_, i) => `${6 + i} 0 R`).join(" ")}]/VP[<</Type/Viewport/BBox[0 0 ${W} ${H}]/Measure<</Type/Measure/Subtype/RL/R( )/X[<</C ${SCALE}/U( )>>]/D[<</C 1/U( )>>]/A[<</C 1/U( )>>]>>>>]>>`;
objs[5] = "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/FirstChar 32/LastChar 126/Widths[" + WIDE.join(" ") + "]>>";
notes.forEach(([t, r], i) => { objs[6 + i] = `<</Type/Annot/Subtype/Square/F 2/T(AutoCAD SHX Text)/Contents(${t})/Rect[${r.join(" ")}]>>`; });
const parts = [Buffer.from("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n", "latin1")], offs = []; let size = parts[0].length; const put = (b) => { b = Buffer.isBuffer(b) ? b : Buffer.from(b, "latin1"); parts.push(b); size += b.length; };
for (let i = 1; i < objs.length; i++) { offs[i] = size; if (i === 4) { put(`4 0 obj\n<</Length ${body.length}/Filter/FlateDecode>>\nstream\n`); put(body); put("\nendstream\nendobj\n"); } else put(`${i} 0 obj\n${objs[i]}\nendobj\n`); }
const xref = size; put(`xref\n0 ${objs.length}\n0000000000 65535 f \n${offs.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<</Size ${objs.length}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`);
writeFileSync(new URL("../public/ongrounds/sample-plan.pdf", import.meta.url), Buffer.concat(parts));
console.log("sample-plan.pdf", Math.round(size / 1024) + " KB,", no - 1, "numbers");
