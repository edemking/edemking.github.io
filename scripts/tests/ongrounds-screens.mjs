/* Walks through the whole app on every size of screen, from a small phone to a big monitor, upright and on its side, and measures each page:
   nothing off the edge, nothing cut short, nothing on top of something else, nothing too small to tap, and room for both the drawing and the choices.
   Then plans the rooms of a home the way a person would. Needs Google Chrome, like ongrounds-waiting.mjs.
   Run: node scripts/tests/ongrounds-screens.mjs */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const chrome = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
if (!chrome) { console.log("SKIPPED: Google Chrome wasn't found, so nothing was checked"); process.exit(0); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const root = fileURLToPath(new URL("../../public/", import.meta.url)), TYPES = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp" };

const server = http.createServer((q, r) => {
  const path = decodeURIComponent(q.url.split("?")[0]), file = join(root, normalize(path === "/ongrounds" ? "/ongrounds/index.html" : path));
  if (!file.startsWith(root) || !existsSync(file) || !extname(file)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }); r.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const site = `http://127.0.0.1:${server.address().port}/ongrounds`, profile = mkdtempSync(join(tmpdir(), "ongrounds-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", ...(process.platform === "darwin" ? ["--use-angle=metal"] : ["--enable-unsafe-swiftshader"]), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const closed = new Promise((r) => browser.on("exit", r)), late = setTimeout(() => { console.log("TIMED OUT"); browser.kill(); process.exit(1); }, 110000);
const AUDIT = `window.$$=q=>document.querySelector(q);window.W=ms=>new Promise(r=>setTimeout(r,ms));window.named=t=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&t.test(b.textContent));window.faults=[];addEventListener('error',e=>{if(e.message)faults.push(e.message)});addEventListener('unhandledrejection',e=>faults.push(String(e.reason)));
window.shut=e=>{for(let d=e.closest('details:not([open])');d;d=d.parentElement.closest('details:not([open])'))if(e.closest('summary')?.parentElement!==d)return true;return false};
window.audit=()=>{const vis=e=>{if(!e.getClientRects().length||e.closest('[hidden],#print,.sr,[inert]')||shut(e))return 0;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.opacity!=='0'},r=e=>e.getBoundingClientRect(),n=e=>(e.id?'#'+e.id:'')+'"'+(e.getAttribute('aria-label')||e.textContent).trim().slice(0,22)+'"',bad=[],VW=innerWidth,VH=innerHeight;
 if(document.documentElement.scrollWidth>VW+1)bad.push('page wider '+document.documentElement.scrollWidth);
 const cover=[...document.querySelectorAll('#board,#house')].find(vis),pool=cover||document.body,C=[...pool.querySelectorAll('button,a,select,input,textarea,summary,label.file')].filter(vis).filter(e=>!(e.type==='file'));
 const scroller=e=>{for(let p=e.parentElement;p;p=p.parentElement){const o=getComputedStyle(p);if(/auto|scroll/.test(o.overflowY)&&p.scrollHeight>p.clientHeight+1)return p}return null};
 for(const e of C){const b=r(e),sc=scroller(e);if(b.left<-1||b.right>VW+1)bad.push('off side '+n(e));if(!sc&&(b.top<-1||b.bottom>VH+1))bad.push('off screen '+n(e)+' '+Math.round(b.top)+'-'+Math.round(b.bottom));if(b.height<42.5&&e.tagName!=='A'&&e.type!=='range')bad.push('short '+n(e)+' '+Math.round(b.height));if(e.scrollWidth>e.clientWidth+2&&e.tagName==='BUTTON')bad.push('cut '+n(e)+' '+e.scrollWidth+'>'+e.clientWidth);if(b.width<42.5&&e.tagName==='BUTTON')bad.push('narrow '+n(e)+' '+Math.round(b.width))}
 const fixed=C.filter(e=>!scroller(e)).map(e=>[e,r(e)]);for(let i=0;i<fixed.length;i++)for(let j=i+1;j<fixed.length;j++){const[a,A]=fixed[i],[b,B]=fixed[j];if(a.contains(b)||b.contains(a))continue;if(Math.min(A.right,B.right)-Math.max(A.left,B.left)>2&&Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top)>2)bad.push('overlap '+n(a)+n(b))}
 const say=$$('#say');if(!cover&&say&&vis(say)){const t=Math.min(...[...say.children].filter(vis).map(e=>r(e).top)),tb=Math.max(...[...$$('#top').querySelectorAll('button,b,a')].filter(vis).map(e=>r(e).bottom));if(t<tb)bad.push('words under the top bar by '+Math.round(tb-t));const g=$$('#guide');if(g&&vis(g)&&t<r(g).bottom)bad.push('words over the guide by '+Math.round(r(g).bottom-t))}
 if(cover){const m=r(cover.querySelector('#bmap,#hmap')),s=r(cover.querySelector('aside'));if(m.width<260||m.height<180||s.height<180||s.width<290)bad.push('no room: drawing '+Math.round(m.width)+'x'+Math.round(m.height)+', choices '+Math.round(s.width)+'x'+Math.round(s.height))}
 return [...new Set(bad)]}`;
const port = await new Promise((r) => { let t = ""; browser.stderr.on("data", (d) => { t += d; const m = /127\.0\.0\.1:(\d+)/.exec(t); if (m) r(m[1]); }); });

/* a window of its own, with storage of its own */
async function open(w, h) {
  const top = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(), root = new WebSocket(top.webSocketDebuggerUrl); await new Promise((r) => (root.onopen = r));
  let id = 0; const asked = new Map(); root.onmessage = (e) => { const m = JSON.parse(e.data); asked.get(m.id)?.(m); asked.delete(m.id); }; let sessionId;
  const send = (method, params = {}) => new Promise((r, no) => { asked.set(++id, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : r(m.result))); root.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const { browserContextId } = await send("Target.createBrowserContext"), { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId, newWindow: true }); sessionId = (await send("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  const run = async (code) => { const r = await send("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`${w}×${h}: ${r.exceptionDetails.exception?.description} in ${code.slice(0, 120)}`); return r.result.value; };
  const until = async (code, most = 20000) => { for (const t = Date.now(); Date.now() - t < most; await wait(50)) if (await run(`return !!(${code})`).catch(() => false)) return; throw new Error(`${w}×${h}, never happened: ${code}`); };
  const touch = Math.min(w, h) < 800 && w < 1200; await send("Page.enable"); await send("Emulation.setFocusEmulationEnabled", { enabled: true }); /* without the long flights, which are the same at every size */ await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: touch }); if (touch) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: AUDIT }); const go = async () => { await send("Page.navigate", { url: site }); await until("named(/Place one home|Continue your home/)"); await run("await document.fonts.ready;await W(250)"); };
  const mouse = (type, x, y) => send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
  return { run, until, go, mouse, close: () => root.close() };
}
const wrong = []; let pages = 0;
async function walk([w, h]) {
  const { run, until, go, close } = await open(w, h), look = async (what) => { await wait(260); pages++; for (const b of await run("return audit()")) wrong.push(`${w}×${h}, ${what}: ${b}`); };
  await go(); await look("the start"); await run("named(/Place one home|Continue your home/).click()"); await until("$$('#hnext')"); await look("plot");
  await run("$$('[data-step=home]').click()"); await look("home"); await run("$$('[data-step=rooms]').click()"); await look("rooms, not started"); await run("$$('#rown').click()"); await until("$$('[data-rm]')"); await look("rooms"); await run("$$('[data-rm]').click()"); await look("one room"); await run("$$('[data-hv=\"3d\"]').click();await W(300)"); await look("rooms in 3D");
  await run("$$('[data-step=cost]').click();$$('[data-cv=stages]').click()"); await look("the stages"); await run("$$('[data-st=\"2\"]').click();await W(200);$$('#stages .on').scrollIntoView({block:'center'})"); await look("one stage"); await run("$$('[data-cv=all]').click()");
  for (const s of ["outside", "cost", "save"]) { await run(`$$('[data-step=${s}]').click()`); await look(s); }
  await run("$$('#hsee').click()"); await until("named(/Save a picture/)"); await look("the home in 3D"); await run("named(/Back to start/).click()"); await until("named(/Draw your own estate/)"); await run("await W(300);named(/Draw your own estate/).click()"); await until("$$('.starts button')"); await look("an empty drawing"); await run("$$('.starts button').click()"); await look("the drawing board");
  await run("$$('#see').click()"); await until("named(/^Stand on/)"); await look("the estate"); await run("$$('#down').click()"); await until("named(/What to check here/)"); await look("a plot"); await run("named(/What to check here/).click()"); await until("named(/Copy the checklist/)"); await look("the checklist"); await run("named(/Back to the plot/).click()"); await until("named(/Back to the air/)"); await run("named(/Back to the air/).click()"); await until("named(/^Stand on/)"); await run("named(/Plot sheet/).click()"); await until("named(/Print or save/)"); await look("a plot sheet");
  const f = await run("return faults"); if (f.length) wrong.push(`${w}×${h}: ${f}`); close();
}
/* planning rooms: a press, a drag, a swap, undo, and it is all there tomorrow */
async function plan() {
  const { run, until, go, mouse, close } = await open(1100, 760), rooms = () => run("return JSON.parse(localStorage.getItem('ongrounds.home.v1')).plots[0].rooms"), names = () => run("return [...document.querySelectorAll('[data-rm] span')].map(s=>s.textContent)");
  await go(); await run("named(/Place one home|Continue your home/).click()"); await until("$$('#hnext')"); await run("$$('[data-step=rooms]').click();$$('#rown').click()"); await until("$$('[data-rm]')"); const first = await rooms(); assert.equal(first.floors.length, 2); assert.match(await run("return $$('#hnote').innerText"), /3 bedrooms.*Everything fits/s);
  // drag the first wall that will move, looking for its handle the way a hand does
  const b = await run("const b=$$('#fp').getBoundingClientRect();return[b.left,b.top,b.width,b.height]"); let grip = null; for (let y = b[1] + 40; y < b[1] + b[3] * 0.6 && !grip; y += 12) for (let x = b[0] + 60; x < b[0] + b[2] - 60 && !grip; x += 14) { await mouse("mouseMoved", x, y); if ((await run("return $$('#fp').style.cursor")) === "ew-resize") grip = [x, y]; }
  assert.ok(grip, "a wall can be taken hold of"); await mouse("mousePressed", ...grip); for (let i = 1; i <= 6; i++) await mouse("mouseMoved", grip[0] + i * 4, grip[1]); await mouse("mouseReleased", grip[0] + 24, grip[1]); await wait(150); const dragged = await rooms(); assert.notDeepEqual(dragged, first, "dragging a wall changes the rooms");
  await run("$$('#hundo').click()"); await wait(150); assert.deepEqual(await rooms(), first, "undo brings them back");
  const was = await names(); await run("const l=[...document.querySelectorAll('[data-rm]')];l.find(b=>/Study/.test(b.textContent)).click();$$('#rswap').click()"); assert.match(await run("return $$('#hnote').innerText"), /Tap the room to swap/); await run("[...document.querySelectorAll('[data-rm]')].find(b=>/Kitchen/.test(b.textContent)).click()"); await wait(120); const now = await names(); assert.notDeepEqual(now, was); assert.deepEqual([...now].sort(), [...was].sort(), "a swap loses nothing");
  await run("$$('[data-lv=\"1\"]').click()"); await wait(120); assert.ok((await names()).some((n) => /Bedroom/.test(n)), "bedrooms upstairs"); await run("$$('[data-n=\"2\"]').click()"); await wait(120); assert.match(await run("return $$('#hnote').innerText"), /2 bedrooms/);
  await run("window.files=[];HTMLAnchorElement.prototype.click=function(){files.push(this.download)};$$('#rpic').click();$$('#rpic').click()"); await until("/Saved/.test($$('#rpic').textContent)"); assert.deepEqual(await run("return files"), ["my-home-floor-plan.png"]);
  // a new shape sets them out again and says so, and everything is still there after closing the page
  await run("$$('[data-step=home]').click();$$('[data-fl=\"1\"]').click()"); await wait(120); assert.equal((await rooms()).floors.length, 1); await run("$$('[data-step=rooms]').click()"); const kept = await rooms(); await go(); await run("named(/Place one home|Continue your home/).click()"); await until("$$('#hnext')"); assert.deepEqual(await rooms(), kept); assert.deepEqual(await run("return faults"), []); close();
}
/* building in stages: money typed, a stage marked as built, the whole thing played and stopped, and undone */
async function stages() {
  const { run, until, go, close } = await open(1100, 760), saved = () => run("return JSON.parse(localStorage.getItem('ongrounds.home.v1'))"), type = (id, v) => run(`const b=$$('#${id}');b.value='${v}';b.dispatchEvent(new Event('change'));await W(60)`), answer = () => run("return $$('#answer').innerText");
  await go(); await run("named(/Place one home/).click()"); await until("$$('#hnext')"); await run("$$('[data-step=cost]').click();$$('[data-cv=stages]').click()"); assert.ok(await run("return !!$$('#sown')&&!$$('#splay')"), "a home with a fixed shape says so"); await run("$$('#sown').click()"); await until("$$('#splay')");
  assert.match(await answer(), /Type what you have/); await type("phave", "lots"); assert.match(await run("return $$('#pbad').innerText"), /whole number/); assert.equal((await saved()).purse, undefined); await type("phave", "300 000"); await type("pmonth", "9,000"); assert.deepEqual((await saved()).purse, { have: 300000, month: 9000 }); assert.match(await answer(), /GH₵300,000 .*pay.* for the foundation.*GH₵9,000 a month/s); assert.ok(await run("return $$('#pbad').hidden"));
  await run("$$('[data-st=\"2\"]').click();await W(100);$$('[data-done=\"2\"]').click();await W(100)"); assert.equal((await saved()).plots[0].done, 2); assert.equal(await run("return document.querySelectorAll('.stage.done').length"), 2); assert.match(await run("return $$('#hnote').innerText"), /Already built/); await run("$$('[data-done=\"2\"]').click();await W(60)"); assert.equal((await saved()).plots[0].done, 1, "pressed again, it is not built after all"); await run("$$('#hundo').click();await W(100)"); assert.equal((await saved()).plots[0].done, 2);
  // it plays from the first stage, and a second press stops it
  await run("$$('#splay').click()"); await until("$$('.stage.on [data-st]').dataset.st==='3'"); assert.equal(await run("return $$('#splay').textContent"), "Stop"); await run("$$('#splay').click()"); await until("/Watch/.test($$('#splay').textContent)"); const at = await run("return $$('.stage.on [data-st]').dataset.st"); await wait(1400); assert.equal(await run("return $$('.stage.on [data-st]').dataset.st"), at, "stopped means stopped");
  await run("$$('#splay').click();$$('[data-step=save]').click()"); await wait(1200); assert.ok(await run("return !!$$('#hsave')"), "leaving the step leaves it");
  // what stands is there today, and the money is not in the link
  await run("$$('#hsee').click()"); await until("named(/Share this home/)"); assert.match(await run("return $$('#say').innerText"), /So far, the walls are up/); await run("named(/Share this home/).click()"); await until("$$('#link')?.value"); const back = await run("const u=$$('#link').value;const p=await Share.read(u.slice(u.indexOf('#')));return{done:p.plots[0].done,purse:p.purse||null}"); assert.deepEqual(back, { done: 2, purse: null }); assert.deepEqual(await run("return faults"), []); close();
}
/* rooms on one plot of an estate: kept with that plot only, and still there when someone else opens the link */
async function estate() {
  const { run, until, go, mouse, close } = await open(1280, 800), plots = () => run("return JSON.parse(localStorage.getItem('ongrounds.plan.v1')).plots");
  await go(); await run("named(/Draw your own estate/).click()"); await until("$$('.starts button')"); await run("$$('.starts button').click()"); await wait(300); await run("named(/^Select$/).click()");
  const b = await run("const b=$$('#b').getBoundingClientRect();return[b.left,b.top,b.width,b.height]"); let found = false;
  for (let y = b[1] + b[3] * 0.15; y < b[1] + b[3] * 0.9 && !found; y += 45) for (let x = b[0] + b[2] * 0.15; x < b[0] + b[2] * 0.85 && !found; x += 60) { await mouse("mousePressed", x, y); await mouse("mouseReleased", x, y); found = await run("return !!$$('#design')"); }
  assert.ok(found, "a plot can be chosen"); await run("$$('#design').click()"); await until("$$('[data-step=rooms]')"); await run("$$('[data-step=rooms]').click();if($$('#rown'))$$('#rown').click();else if(!$$('[data-rm]'))[...document.querySelectorAll('[data-n]')].filter(b=>!b.disabled).at(-1).click()"); await until("$$('[data-rm]')");
  await run("$$('#hsee').click()"); await wait(300); const with_ = (await plots()).filter((p) => p.rooms); assert.equal(with_.length, 1, "only that plot has rooms");
  await run("window.sent='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{sent=t}}});Object.defineProperty(navigator,'share',{configurable:true,value:undefined});$$('#see').click()"); await until("named(/Share this estate/)"); await run("named(/Share this estate/).click()"); await until("sent||document.querySelector('#say input')?.value||named(/Copy/)"); await run("if(!sent&&named(/Copy/))named(/Copy/).click();await W(300)");
  const link = await run("return sent||document.querySelector('#say input').value"); assert.match(link, /#/); const rooms = await run(`return (await Share.read(${JSON.stringify(link.slice(link.indexOf("#")))})).plots.filter(p=>p.rooms).map(p=>p.rooms)`); assert.deepEqual(rooms, [with_[0].rooms], "the link carries the rooms"); assert.deepEqual(await run("return faults"), []); close();
}
const SIZES = [[320, 568], [360, 640], [390, 844], [430, 932], [600, 900], [768, 1024], [568, 320], [667, 375], [844, 390], [1024, 768], [1280, 720], [1920, 1080]];
try {
  const todo = [plan, stages, estate, ...SIZES.map((s) => () => walk(s))]; await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await todo.shift()(); }));
  assert.deepEqual(wrong, []); console.log(`${pages} pages on ${SIZES.length} sizes of screen: nothing cut off, covered or too small. Rooms planned, undone, swapped, saved, kept, and shared from an estate. Stages paid for, built, played and undone`);
} finally { clearTimeout(late); server.close(); server.closeAllConnections?.(); browser.kill(); await Promise.race([closed, wait(3000)]); browser.kill("SIGKILL"); await closed; try { rmSync(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 }); } catch { /* the browser was still letting go of its temporary folder */ } }
