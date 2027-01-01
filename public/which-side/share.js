/* share.js: an estate packed into a link, and unpacked again for whoever opens it.
   The plan sits after the # in the address, so it never reaches a server.
   Only numbers travel. Anyone can write a link, so everything in one is checked before it is used. */
const Share=(()=>{
  const HOMES=['none','built','planned'],MARKS=['tank','tree'],REACH=2000,MOST={roads:60,plots:80,marks:30},BYTES=60000;
  const cm=v=>Math.round(v*100)/100,fine=v=>Math.round(v*1e4)/1e4;
  const pack=p=>({
    r:p.roads.map(r=>[...r.a,...r.b,r.w].map(cm).concat(r.built?1:0,arc(r)?cm(r.bend):[])),
    p:p.plots.map(o=>[...o.c.map(cm),...o.f.map(fine),cm(o.w),cm(o.d),HOMES.indexOf(o.home)]),
    m:p.marks.map(m=>[MARKS.indexOf(m.type),...m.c.map(cm)]),
    g:gateOf(p),o:p.plots.findIndex(o=>o.id===p.offer)});
  /* the gate always sits at one end of a road, so which road and which end is enough */
  const gateOf=p=>{const i=p.roads.findIndex(r=>r.id===p.gate?.road);if(i<0)return[-1,0];const r=p.roads[i],c=p.gate.c,far=q=>Math.hypot(q[0]-c[0],q[1]-c[1]);return[i,far(r.a)<=far(r.b)?0:1]};
  const need=ok=>{if(!ok)throw new Error('not an estate')};
  const rows=(l,most,width,extra=0)=>{need(Array.isArray(l)&&l.length<=most);for(const q of l)need(Array.isArray(q)&&(q.length===width||q.length===width+extra)&&q.every(v=>Number.isFinite(v)&&Math.abs(v)<=REACH));return l};
  const unpack=d=>{
    need(d&&typeof d==='object');
    const plan={name:'Shared estate',gate:null,offer:null,
      roads:rows(d.r,MOST.roads,6,1).map((q,i)=>({id:'R'+(i+1),a:[q[0],q[1]],b:[q[2],q[3]],w:q[4],built:q[5]===1,...(q[6]?{bend:q[6]}:{})})),
      plots:rows(d.p,MOST.plots,7).map((q,i)=>({id:'P'+(i+1),c:[q[0],q[1]],f:[q[2],q[3]],w:q[4],d:q[5],home:HOMES[q[6]]})),
      marks:rows(d.m,MOST.marks,3).map(q=>({type:MARKS[q[0]],c:[q[1],q[2]]}))};
    need(plan.roads.length&&plan.plots.length);
    for(const r of plan.roads)need(chord(r)>=1&&r.w>=2&&r.w<=40&&Math.abs(r.bend||0)<=maxBend(r)+.05);
    for(const o of plan.plots){need(o.home&&o.w>=5&&o.w<=200&&o.d>=5&&o.d<=200);const l=Math.hypot(...o.f);need(l>.9&&l<1.1);o.f=o.f.map(v=>v/l)}
    for(const m of plan.marks)need(m.type);
    need(Array.isArray(d.g)&&Number.isInteger(d.g[0])&&Number.isInteger(d.o)&&plan.roads[d.g[0]]&&plan.plots[d.o]);
    plan.gate=gateOn(plan.roads[d.g[0]],d.g[1]===0);plan.offer=plan.plots[d.o].id;plan.plots[d.o].home='none';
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
