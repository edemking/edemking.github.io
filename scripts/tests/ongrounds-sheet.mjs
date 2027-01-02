/* Checks what an OnGrounds plot sheet says. Run: node scripts/tests/ongrounds-sheet.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const c = vm.createContext({ console });
vm.runInContext(["world.js", "homes.js", "design.js", "things.js", "plan.js", "house.js", "rooms.js", "stages.js", "project.js", "place.js", "sheet.js"].map((f) => readFileSync(new URL(`../../public/ongrounds/${f}`, import.meta.url), "utf8")).join("\n") + "\nglobalThis.K={example,Project,Sheet,HOMES,designOf};", c);
const { example, Project, Sheet, HOMES, designOf } = c.K;
const now = new Date(2027, 0, 1), p = Project.read(example());
const say = (o, at = now) => Sheet.words(p, o, at);

for (const o of p.plots) {
  const t = say(o);
  assert.ok(!/undefined|null|NaN|\b0 m/.test(t), t);
  assert.ok(t.includes(Project.SALES[o.sale][0].toUpperCase() + Project.SALES[o.sale].slice(1)), t);
  assert.equal(t.includes("planned home") || /Home: Planned/.test(t), o.home === "planned", "a planned home is always called planned");
}
const [a] = p.plots;
a.price = 987654;
assert.ok(!say(a).includes("987"), "never says what a sold plot went for");
a.sale = "open";
assert.ok(say(a).includes("GH₵987,654"));
delete a.price;
assert.ok(say(a).includes("Price not given"), "no price is never shown as zero");
delete a.sale;
assert.ok(say(a).includes("Status not given"));

const home = p.plots.find((o) => o.home === "planned");
assert.ok(say(home).includes("due June 2028") && say(home, new Date(2028, 6, 1)).includes("was due June 2028"));
delete home.phase;
assert.ok(say(home).includes("no date given"));
HOMES.forEach((h, i) => { home.style = i; assert.equal(designOf(home, 0), h); assert.ok(say(home).includes(h.name)); });
console.log(`${p.plots.length} plot sheets say what the plan says`);
