/* Uses the app in a real browser on a slow connection and a slow processor, and checks that it always answers:
   every press shows at once, can't be made twice, says when it is done and says when it failed.
   Needs Google Chrome. Set CHROME to its path if it isn't in the usual place.
   Run: node scripts/tests/ongrounds-waiting.mjs */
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

// The app's own files, with every script held back, or one of them missing.
let hold = 0, missing = "";
const server = http.createServer(async (q, r) => {
  const path = decodeURIComponent(q.url.split("?")[0]), file = join(root, normalize(path === "/ongrounds" ? "/ongrounds/index.html" : path));
  if (!file.startsWith(root) || !existsSync(file) || !extname(file) || (missing && path.endsWith(missing))) { r.writeHead(404); return r.end(); }
  if (file.endsWith(".js")) await wait(hold);
  r.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store" }); r.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const site = `http://127.0.0.1:${server.address().port}/ongrounds`, profile = mkdtempSync(join(tmpdir(), "ongrounds-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", ...(process.platform === "darwin" ? ["--use-angle=metal"] : ["--enable-unsafe-swiftshader"]), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const closed = new Promise((r) => browser.on("exit", r)), late = setTimeout(() => { console.log("TIMED OUT"); browser.kill(); process.exit(1); }, 90000);
try {
  const port = await new Promise((r) => { let t = ""; browser.stderr.on("data", (d) => { t += d; const m = /127\.0\.0\.1:(\d+)/.exec(t); if (m) r(m[1]); }); });
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r)); let id = 0; const asked = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); asked.get(m.id)?.(m); asked.delete(m.id); };
  const send = (method, params = {}) => new Promise((r) => { asked.set(++id, (m) => r(m.result)); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (code) => { const r = await send("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const until = async (code, most = 15000) => { for (const t = Date.now(); Date.now() - t < most; await wait(40)) if (await run(`return !!(${code})`).catch(() => false)) return; throw new Error(`never happened: ${code}`); };
  await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 760, deviceScaleFactor: 1, mobile: false });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.$$=q=>document.querySelector(q);window.named=t=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&t.test(b.textContent));window.W=ms=>new Promise(r=>setTimeout(r,ms));window.faults=[];addEventListener('error',e=>{if(e.message)faults.push(e.message)});
    window.twice=async b=>{const t=performance.now();b.click();b.click();await new Promise(r=>requestAnimationFrame(()=>r()));return{ms:performance.now()-t,busy:b.getAttribute('aria-busy'),spin:!!b.querySelector('.spin'),near:[...(b.closest('.row,#bhead,#hhead,#shead')||b.closest('aside')).querySelectorAll('button')].filter(x=>x!==b&&!x.disabled).length}}` });

  // 1. Every script takes 1.2 seconds: the page already says what it is doing.
  hold = 1200; await send("Page.navigate", { url: site }); await until("$$('#say')"); await wait(300);
  assert.match(await run("return $$('#say').innerText"), /Opening the estate/); assert.ok(await run("return $$('#say .spin').offsetWidth>0"));
  await until("named(/Draw your own estate/)", 25000); hold = 0;

  // 2. One file never arrives: it says so, and offers a way on that works.
  missing = "sheet.js"; await send("Page.navigate", { url: site }); await until("named(/Try again/)");
  assert.match(await run("return $$('#say').innerText"), /didn’t arrive/); missing = ""; await run("named(/Try again/).click()"); await until("named(/Draw your own estate/)");

  await send("Emulation.setCPUThrottlingRate", { rate: 3 });
  const pressed = (r, what) => { assert.equal(r.busy, "true", `${what} shows it is working`); assert.ok(r.spin, `${what} has a spinner`); assert.equal(r.near, 0, `${what} holds its neighbours`); assert.ok(r.ms < 100, `${what} answered after ${r.ms} ms`); };
  const pointers = async (where) => { const bad = await run("return [...document.querySelectorAll('button,select,.file')].filter(b=>b.offsetParent).filter(b=>getComputedStyle(b).cursor!==(b.disabled?'not-allowed':'pointer')).map(b=>b.outerHTML.slice(0,80))"); assert.deepEqual(bad, [], `cursors on ${where}`); };

  // 3. One home: a double press adds one thing, and every press is answered.
  await pointers("the start"); await run("named(/Place one home/).click()"); await until("$$('#hnext')"); await pointers("the plot step");
  await run("$$('[data-step=outside]').click();$$('[data-g=fire]').click();$$('[data-g=fire]').click()"); await wait(150);
  assert.equal(await run("return JSON.parse(localStorage.getItem('ongrounds.home.v1')).plots[0].items.length"), 1); assert.match(await run("return $$('#hadd').textContent"), /^Fire pit added/); await pointers("the outside step");
  await run("$$('#sofar').click()"); await pointers("the cost step");
  await run("window.type=(k,v)=>{const b=$$('[data-own='+k+']');b.value=v;b.dispatchEvent(new Event('change'))};type('wall','lots')"); assert.match(await run("return $$('[data-c=wall] .oops').innerText"), /whole number/);
  await run("type('wall','900')"); assert.match(await run("return $$('[data-c=wall] small').innerText"), /Your price: GH₵900/); assert.equal(await run("return $$('[data-c=wall] .oops').hidden"), true);
  pressed(await run("return twice($$('#hsee'))"), "See it in 3D"); await until("named(/Save a picture/)"); await pointers("the 3D view");

  // 4. A picture: one press or two, one file. Then one that fails, and works the next time.
  await run("window.files=[];HTMLAnchorElement.prototype.click=function(){files.push(this.download)}");
  pressed(await run("return twice($$('#snap'))"), "Save a picture"); await until("/Saved/.test($$('#snap').textContent)"); await wait(300); assert.equal(await run("return files.length"), 1);
  await until("/Save a picture/.test($$('#snap').textContent)"); await run("window.real=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(f){f(null)};$$('#snap').click()");
  await until("/didn’t work/.test($$('#snap').textContent)"); await run("HTMLCanvasElement.prototype.toBlob=real"); await until("/Save a picture/.test($$('#snap').textContent)");
  await run("$$('#snap').click()"); await until("files.length===2");

  // 5. An estate: the same for its own button, and for copying a home along the road.
  await run("named(/Back to start/).click()"); await until("named(/Draw your own estate/)"); await run("named(/Draw your own estate/).click()"); await until("$$('.starts button')"); await run("$$('.starts button').click()"); await pointers("the drawing board");
  pressed(await run("return twice($$('#see'))"), "See it in 3D on an estate"); await until("named(/Stand on/)");

  // 6. A surveyor's plan that never arrives, then the wrong file, then one that takes its time. Each is answered on the thing that was pressed.
  await send("Page.navigate", { url: site }); await until("named(/Open a site plan/)"); await run("named(/Open a site plan/).click()"); await until("$$('#sample')"); await pointers("no site plan yet");
  missing = "sample-plan.pdf"; pressed(await run("return twice($$('#sample'))"), "Try a made-up plan"); await until("!$$('#sbad').hidden"); assert.match(await run("return $$('#sbad').innerText"), /didn’t arrive.*try again/); assert.equal(await run("return $$('#sample').getAttribute('aria-busy')"), null); missing = "";
  await run("const d=new DataTransfer();d.items.add(new File(['hello'],'photo.pdf'));$$('#sfile').files=d.files;$$('#sfile').dispatchEvent(new Event('change',{bubbles:true}))"); await wait(60); assert.ok(await run("return !!$$('.file[aria-busy=true] .spin')")); await until("/isn’t a PDF/.test($$('#sbad').innerText)"); assert.ok(await run("return !!$$('#sfile')&&!$$('#sample').disabled"), "another file can be chosen");
  await run("window.reads=0;const f=Pdf.read;Pdf.read=b=>{reads++;return f(b)}"); pressed(await run("return twice($$('#sample'))"), "Try a made-up plan, again"); await until("$$('#sfound')", 25000); assert.equal(await run("return reads"), 1, "read once"); await pointers("the site plan"); await run("window.made=0;const l=Site.link;Site.link=async s=>{made++;await new Promise(r=>setTimeout(r,500));return l(s)}"); pressed(await run("return twice($$('#slink'))"), "Make a link"); await until("$$('#surl')"); assert.equal(await run("return made"), 1, "one link"); await pointers("the link for a site");
  pressed(await run("return twice($$('#ssee'))"), "See it in 3D on a site plan"); await until("$$('#sq3')", 25000); await pointers("the site in 3D");
  await run("$$('#hd').click()"); assert.ok(await run("return !!$$('#hd[aria-busy=true] .spin')"), "HD shows it is working"); await until("!$$('#hd').dataset.busy&&$$('#hd').textContent==='HD'");
  assert.deepEqual(await run("return faults"), []);
  console.log("slow files, a missing file, double presses, a failed save and every cursor: all answered");
} finally { clearTimeout(late); server.close(); server.closeAllConnections?.(); browser.kill(); await Promise.race([closed, wait(3000)]); browser.kill("SIGKILL"); await closed; try { rmSync(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 }); } catch { /* the browser was still letting go of its temporary folder, which says nothing about the app */ } }
