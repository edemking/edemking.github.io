/* share.js: an estate packed into a link, and unpacked again for whoever opens it.
   The plan sits after the # in the address, so it never reaches a server.
   Anyone can write a link, so Project.read checks everything in one before it is used. */
const Share=(()=>{
  const HOMES=['none','built','planned'],MARKS=['tank','tree'],SALES=['','open','held','sold'],REACH=2000,BYTES=60000;
  const cm=v=>Math.round(v*100)/100,fine=v=>Math.round(v*1e4)/1e4;
  const pack=p=>({
    r:p.roads.map(r=>[...r.a,...r.b,r.w].map(cm).concat(r.built?1:0,arc(r)?cm(r.bend):[])),
    p:p.plots.map(o=>[...o.c.map(cm),...o.f.map(fine),cm(o.w),cm(o.d),HOMES.indexOf(o.home)]),
    m:p.marks.map(m=>[MARKS.indexOf(m.type),...m.c.map(cm)]),
    g:gateOf(p),o:p.plots.findIndex(o=>o.id===p.offer),...extras(p)});
  /* the gate always sits at one end of a road, so which road and which end is enough */
  const gateOf=p=>{const i=p.roads.findIndex(r=>r.id===p.gate?.road);if(i<0)return[-1,0];const r=p.roads[i],c=p.gate.c,far=q=>Math.hypot(q[0]-c[0],q[1]-c[1]);return[i,far(r.a)<=far(r.b)?0:1]};
  /* names and dates travel only when there are some, so a plain estate keeps its short link */
  const extras=p=>{const at=x=>Project.isPlanned(x)&&x.phase?p.phases.findIndex(f=>f.id===x.phase)+1:0,d={},rn=p.roads.map((r,i)=>r.name===`Road ${i+1}`?0:r.name||0),pn=p.plots.map((o,i)=>o.name===String(i+1)?0:o.name||0),rh=p.roads.map(at),ph=p.plots.map(at);
    if(p.name)d.n=p.name;if(rn.some(Boolean))d.rn=rn;if(pn.some(Boolean))d.pn=pn;
    if(rh.some(Boolean)||ph.some(Boolean)){d.h=p.phases.map(f=>[f.name,f.due]);if(rh.some(Boolean))d.rh=rh;if(ph.some(Boolean))d.ph=ph}
    /* an estate where only the first plot is for sale needs no list: that is what older links mean */
    if(p.plots.some(o=>(o.sale||'')!==(o.id===p.offer?'open':'')))d.s=p.plots.map(o=>SALES.indexOf(o.sale||''));
    const pr=p.plots.map(o=>o.sale==='open'||o.sale==='held'?o.price||0:0),hs=p.plots.map(o=>o.home!=='none'&&o.style!==undefined?o.style+1:0);if(pr.some(Boolean)){d.pr=pr;d.c=p.money}if(hs.some(Boolean))d.hs=hs;return d};
  const need=ok=>{if(!ok)throw new Error('not an estate')};
  const rows=(l,width,extra=0)=>{need(Array.isArray(l)&&l.length<=100);for(const q of l)need(Array.isArray(q)&&(q.length===width||q.length===width+extra)&&q.every(v=>Number.isFinite(v)&&Math.abs(v)<=REACH));return l};
  const unpack=d=>{
    need(d&&typeof d==='object');for(const k of['rn','pn','rh','ph','h','s','pr','hs'])need(d[k]===undefined||Array.isArray(d[k])&&d[k].length<=100);
    const h=(d.h||[]).map((f,i)=>{need(Array.isArray(f));return{id:'F'+(i+1),name:f[0],due:f[1]}}),phase=n=>{if(!n)return{};need(Number.isInteger(n)&&h[n-1]);return{phase:h[n-1].id}};
    const sale=i=>{const n=d.s?.[i]||0;need(n===0||Number.isInteger(n)&&!!SALES[n]);return n?{sale:SALES[n]}:{}},extra=i=>({...sale(i),...(d.pr?.[i]?{price:d.pr[i]}:{}),...(d.hs?.[i]?{style:d.hs[i]-1}:{})});
    need(Number.isInteger(d.o));
    const plan=Project.read({v:d.s?3:2,name:d.n,money:d.c,phases:h,gate:null,offer:'P'+(d.o+1),
      roads:rows(d.r,6,1).map((q,i)=>({id:'R'+(i+1),name:d.rn?.[i]||`Road ${i+1}`,a:[q[0],q[1]],b:[q[2],q[3]],w:q[4],built:q[5]===1,...(q[6]?{bend:q[6]}:{}),...phase(d.rh?.[i])})),
      plots:rows(d.p,7).map((q,i)=>({id:'P'+(i+1),name:d.pn?.[i]||String(i+1),c:[q[0],q[1]],f:[q[2],q[3]],w:q[4],d:q[5],home:HOMES[q[6]],...phase(d.ph?.[i]),...extra(i)})),
      marks:rows(d.m,3).map(q=>({type:MARKS[q[0]],c:[q[1],q[2]]}))});
    need(plan.roads.length&&plan.plots.length&&Array.isArray(d.g)&&Number.isInteger(d.g[0])&&Number.isInteger(d.o)&&plan.roads[d.g[0]]&&plan.plots[d.o]);
    plan.gate=gateOn(plan.roads[d.g[0]],d.g[1]===0);const o=plan.plots[d.o];plan.offer=o.id;
    return plan};
  const through=async(bytes,stream,most=Infinity)=>{
    const out=[],reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();let n=0;
    for(;;){const{done,value}=await reader.read();if(done)break;n+=value.length;if(n>most){reader.cancel();throw new Error('too big')}out.push(value)}
    return new Uint8Array(await new Blob(out).arrayBuffer())};
  /* "1" is squeezed, "0" is plain, for browsers that can't squeeze. The last "z" is there because
     some chat apps drop a dash from the end of a link, and it shows when a link was cut short. */
  const encode=async plan=>{
    const raw=new TextEncoder().encode(JSON.stringify(pack(plan))),small=typeof CompressionStream==='function',b=small?await through(raw,new CompressionStream('deflate')):raw;
    return(small?'1':'0')+btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+'z'};
  const decode=async text=>{
    need(/^[01][\w-]+z$/.test(text)&&text.length<BYTES);
    const b=Uint8Array.from(atob(text.slice(1,-1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    return unpack(JSON.parse(new TextDecoder().decode(text[0]==='1'?await through(b,new DecompressionStream('deflate'),BYTES):b)))};
  return{
    /* the estate is opened again before the link is handed over, so a link that can't be read is never sent */
    async link(plan){const code=await encode(plan);await decode(code);return location.origin+location.pathname+'#plan='+code},
    /* null: an ordinary visit. Otherwise the estate, or an error if the link is damaged. */
    async read(hash){const m=/^#plan=(.*)$/.exec(hash);return m?decode(m[1].trim()):null}}
})();
