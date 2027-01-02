/* stages.js: a home built a stage at a time. What stands after each stage, what each one might cost, and how far somebody's money goes.
   plot.done is how many stages of a planned home already stand, 1 to 5, and only for a home made from choices.
   plan.purse is {have, month}: what its owner has and can add each month, in the plan's money. It stays with them: links leave it out.
   What a stage costs is its share of the price of the home. The shares come from published tables (see prices.js). */
MAT.block=29;
const Stages=(()=>{
  const LIST=[
    {name:'Foundation',has:'Digging, footings, the blocks below the floor and the concrete floor itself.',next:'Before the concrete is poured, ask your engineer to check the steel and the depth.',so:'the foundation is in'},
    {name:'Walls',has:'Blocks, columns and beams.',up:'Blocks, columns, beams and the upper floor.',next:'Mark where every pipe, socket and switch goes before the walls are plastered.',so:'the walls are up'},
    {name:'Roof',has:'The roof frame or slab, its covering and the gutters.',next:'With the roof on, rain stays off the inside. If you need to pause and save, here is better than at bare walls.',so:'the roof is on'},
    {name:'Doors, windows, pipes and wiring',short:'Doors and wiring',has:'Everything that closes the home and runs inside its walls.',next:'Have the pipes and the wiring tested before anything covers them.',so:'the doors, windows, pipes and wiring are in'},
    {name:'Finishing',has:'Plaster, tiles, ceilings, paint, the kitchen and the bathrooms.',next:'Walk through every room with your builder and write down what is left to put right.',so:'the home itself is finished'},
    {name:'Outside',has:'Everything around the home.',next:''}];
  const HOME=5,ALL=6,low=t=>t[0].toLowerCase()+t.slice(1),and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
  const floors=p=>p.house?.w?p.house.floors:p.style===1?1:2;
  /* each published table as shares of its own total, then the middle of the tables */
  const share=n=>{const T=Prices.stages[n>1?'two':'one'],s=T.map(({rows})=>{const m=rows.map(([a,b])=>(a+b)/2),all=m.reduce((a,b)=>a+b,0);return m.map(v=>v/all)});return s[0].map((_,i)=>s.reduce((a,l)=>a+l[i],0)/s.length)};
  /* how much of a home's price is still to be paid */
  const left=p=>!p.done||!p.house?.w?1:share(floors(p)).slice(p.done).reduce((a,b)=>a+b,0);
  const so=p=>p.done&&p.home==='planned'&&p.house?.w?LIST[p.done-1].so:'';

  const round=v=>{const s=v>=1e5?1000:v>=1e4?500:100;return Math.round(v/s)*s};
  /* every stage of one home with its range, as if nothing had been built. They add up to exactly what the budget says */
  function costs(plan){const p=plan.plots[0],w=Budget.work({...plan,plots:[{...p,done:0}]}),home=w.lines.find(l=>l.k==='home'),rest=w.lines.filter(l=>l.k!=='home'),s=share(floors(p)),done=p.house?.w&&p.done||0;
    const cut=v=>{if(v===null||v===undefined)return s.map(()=>null);const l=s.slice(0,-1).map(k=>round(v*k));return[...l,v-l.reduce((a,b)=>a+b,0)]},lo=cut(home?.lo),hi=cut(home?.hi),has=rest.filter(l=>l.lo!==null);
    const rows=s.map((k,i)=>({i,...LIST[i],has:floors(p)>1&&LIST[i].up||LIST[i].has,lo:lo[i],hi:hi[i],share:k,done:i<done,missing:[]}));
    if(rest.length)rows.push({i:HOME,...LIST[HOME],has:`${and(rest.map(l=>low(l.name))).replace(/^./,c=>c.toUpperCase())}.`,lo:has.length?has.reduce((a,l)=>a+l.lo,0):null,hi:has.length?has.reduce((a,l)=>a+l.hi,0):null,done:false,missing:rest.filter(l=>l.lo===null).map(l=>low(l.name))});
    return{rows,done,from:Prices.stages[floors(p)>1?'two':'one'].map(t=>t.from)}}
  /* when each stage could be paid for. Months are whole, and never fewer than the money needs */
  function reach(plan){const{rows,done,from}=costs(plan),q=plan.purse||{},have=q.have||0,month=q.month||0,any=have>0||month>0;let lo=0,hi=0;
    const wait=v=>v<=have?0:month?Math.ceil((v-have)/month):Infinity;
    const out=rows.map(r=>{if(r.done||r.lo===null)return{...r,when:null};lo+=r.lo;hi+=r.hi;return{...r,sumLo:lo,sumHi:hi,when:any?[wait(lo),wait(hi)]:null}});
    return{rows:out,done,from,have,month,any,lo,hi,last:any&&hi?[wait(lo),wait(hi)]:null}}
  const years=n=>{const y=Math.round(n/6)/2;return y},one=(n,s)=>`${n} ${s}${n===1?'':'s'}`;
  const span=([a,b])=>b>600?'more than 50 years':a===b?b<24?one(b,'month'):one(years(b),'year'):b<24?`${a} to ${b} months`:years(a)===years(b)?one(years(b),'year'):`${years(a)} to ${years(b)} years`;
  /* what one stage means for somebody with this much money */
  const said=(plan,r,R)=>!r.when?'':r.when[1]===0?'You have enough for this.':r.when[0]===0?`You may have enough for this.${R.month?` If not, it takes up to ${span([r.when[1],r.when[1]])}.`:''}`:R.month?`Enough saved in about ${span(r.when)}.`:`You need ${Budget.cash(plan,r.sumLo-R.have,r.sumHi-R.have)} more to finish this.`;
  /* the answer in a sentence or two */
  function answer(plan,R=reach(plan)){if(!R.any||!R.hi)return'';const o=R.rows.filter(r=>r.when),sure=o.filter(r=>r.when[1]===0),may=o.filter(r=>r.when[0]===0&&r.when[1]>0),n=r=>'the '+low(r.name),cash=v=>Project.cash(plan,v),t=[];
    if(R.have){if(sure.length===o.length)t.push(`${cash(R.have)} covers every stage that has a price.`);else{t.push(sure.length?`${cash(R.have)} pays for ${and(sure.map(n))}.`:may.length?`${cash(R.have)} may pay for ${and(may.map(n))}.`:`${cash(R.have)} isn’t enough yet to finish ${n(o[0])}.`);if(sure.length&&may.length)t.push(`It may stretch to ${and(may.map(n))} too.`)}}
    if(R.month&&R.last[1]>0)t.push(`${R.have?'Adding':'Saving'} ${cash(R.month)} a month, ${R.last[0]===0?`you could pay for everything here within ${span([R.last[1],R.last[1]])}`:`you could pay for everything here in about ${span(R.last)}`}.`);return t.join(' ')}
  /* the plan as plain words, to send to somebody */
  const words=plan=>{const R=reach(plan);return[`Building in stages${plan.name?`: ${plan.name}`:''}`,...R.rows.map(r=>`${r.i+1}. ${r.name}: ${r.done?'built':r.lo===null?'no price yet':'about '+Budget.cash(plan,r.lo,r.hi)}${r.missing.length&&r.lo!==null?` (not counted: ${and(r.missing)})`:''}`),'An early estimate at today’s prices, not a builder’s quote.'].join('\n')};

  /* ---------- what stands after each stage ---------- */
  const BLOCK=lin('#a9a59b'),CONC=lin('#b3ada2'),DARK=lin('#1d1b19'),STEEL=lin('#7c4a31'),EARTH=lin('#9a6a48');
  const raw=p=>{const m=Design.paint(p.look,'floor');for(const k of[NEW.white,NEW.warm])m.set(k,[BLOCK,MAT.block,16]);m.set(NEW.slab,[CONC,1,18]);return m};
  const plain=(look,...no)=>({...look,with:(look?.with||[]).filter(k=>!no.includes(k))});
  /* n: 1 to 5. The mesh already stands where the home stands */
  function draw(m,p,n){const{w,d,floors:F}=p.house,wins=p.rooms&&Rooms.windows(p),was=m.paint;
    if(n>=HOME){const l=Design.build(m,w,d,F,plain(p.look,'solar'),wins);return l}
    m.paint=raw(p);const{b}=parts(m),none=()=>{},post=(x,z,y0,y1)=>b(x-.11,x+.11,y0,y1,z-.11,z+.11,CONC,1),look=plain(p.look,'solar','deck');
    if(n>=3){if(n===3)m.paint.set(NEW.timber,[DARK,0,15]);
      const hole=(side,at,mid,w,y,h)=>{const o=side==='f'||side==='r'?[at-.02,at+.025]:[at-.025,at+.02];side==='f'||side==='b'?b(mid-w/2,mid+w/2,y,y+h,...o,DARK,0):b(...o,y,y+h,mid-w/2,mid+w/2,DARK,0)};
      Design.build(m,w,d,F,look,wins,{post,rail:none,lamp:none,solar:none,...(n===3?{glass:hole}:{})})}
    else{const L=Design.lay(w,d,F,look),{X0,X1,zb,zm,zf,o0,o1,H}=L,slab=q=>q.garage?.12:.35;
      b(X0-.08,X1+.08,0,.35,zb-.08,zm,NEW.slab,18);for(const q of L.wings)b(q.x0-.04,q.x1+.04,0,slab(q),zm,zf+.04,NEW.slab,18);if(L.back)b(o0,o1,0,.3,zm,L.cover?L.pz-.12:Math.min(L.pz,zf),NEW.slab,18);
      const spots=[];{const k=Math.max(1,Math.round((X1-X0)/3.4));for(let i=0;i<=k;i++)for(const z of[zb+.14,zm-.14])spots.push([X0+.14+(X1-X0-.28)*i/k,z]);for(const q of L.wings)for(const x of[q.x0+.14,q.x1-.14])spots.push([x,zf-.14])}
      if(n===1){for(const[x,z]of spots)for(const a of[-.07,.07])for(const c of[-.07,.07])b(x+a-.014,x+a+.014,.1,1.05,z+c-.014,z+c+.014,STEEL,0)}
      else{/* block walls with a hole left for every window and door the finished home has */
        const open=[];Design.build(new PlanMesh(),w,d,F,look,wins,{glass:(side,at,mid,w,y,h)=>open.push({side,at,a:mid-w/2,z:mid+w/2,y0:y,y1:y+h})});const dx=Design.door(w,d,F,look)[0],g=L.wings.find(q=>q.garage);open.push({side:'f',at:zm,a:dx-.7,z:dx+.7,y0:.35,y1:2.85});if(g){const c=(g.x0+g.x1)/2;open.push({side:'f',at:zf,a:c-1.5,z:c+1.5,y0:0,y1:2.6})}
        const wall=(up,c0,c1,a,z,y0,y1,holes)=>{const box=(s,e,l,h)=>{if(e-s<.005||h-l<.005)return;up?b(c0,c1,l,h,s,e,NEW.white,16):b(s,e,l,h,c0,c1,NEW.white,16)},cuts=[...new Set([a,z,...holes.flatMap(h=>[h.a,h.z])].map(v=>Math.max(a,Math.min(z,v))))].sort((q,r)=>q-r);
          for(let i=1;i<cuts.length;i++){const s=cuts[i-1],e=cuts[i],in_=holes.filter(h=>h.a<e-.001&&h.z>s+.001).sort((q,r)=>q.y0-r.y0);let y=y0;for(const h of in_){box(s,e,y,Math.max(y,Math.min(y1,h.y0)));y=Math.max(y,Math.min(y1,h.y1))}box(s,e,y,y1)}};
        const T=.2,has=x=>L.wings.some(q=>q.x1===x||q.x0===x),faces=[['b',zb,X0,X1],['l',X0,zb,has(X0)?zf:zm],['r',X1,zb,has(X1)?zf:zm],['f',zm,o0,o1],...L.wings.flatMap(q=>[['f',zf,q.x0,q.x1],...(q.x0>X0?[['l',q.x0,zm,zf]]:[]),...(q.x1<X1?[['r',q.x1,zm,zf]]:[])])];
        const inner=p.rooms&&Rooms.home(p);
        for(let f=0;f<F;f++){const y0=f?3.45:0,y1=f?H:3.25;
          for(const[side,at,a,z]of faces){const up=side==='l'||side==='r',c=side==='b'||side==='l'?[at,at+T]:[at-T,at];wall(up,...c,a,z,y0,y1-(f?.2:0),open.filter(o=>o.side===side&&Math.abs(o.at-at)<.02&&o.y0<y1));/* a concrete beam ties the top of the walls */const k=[c[0]-.01,c[1]+.01],h=f||F===1?[H-.2,H]:[3.25,3.45];up?b(...k,...h,a,z,CONC,1):b(a,z,...h,...k,CONC,1)}
          if(inner)for(const q of inner.floors[f].walls)wall(q.up,q.at-.06,q.at+.06,q.a,q.z,f?3.45:.35,f||F===1?H-.01:3.25,q.gaps.map(g=>({a:g.a,z:g.z,y0:0,y1:(f?3.45:.35)+2.1})))}
        for(const[x,z]of spots)b(x-.15,x+.15,0,H+.01,z-.15,z+.15,CONC,1);
        if(F>1){b(X0+.1,X1-.1,3.25,3.45,zb+.1,zm-.1,NEW.slab,18);for(const q of L.wings)b(q.x0+.1,q.x1-.1,3.25,3.45,zm-.2,zf-.1,NEW.slab,18)}
        if(L.cover){const k=Math.max(1,Math.round((o1-o0)/3.6)),y=F>1?3.2:2.9;for(let i=0;i<=k;i++){const x=Math.max(o0+.1,Math.min(o1-.1,o0+(o1-o0)*i/k));if(L.wings.length&&zf>L.pz-.3&&(i===k||i===0&&L.shape==='court'))continue;post(x,L.pz-.3,.3,y)}if(L.balcony)b(o0,o1,3.2,3.45,zm,L.pz,NEW.slab,18)}}}
    m.paint=was;return[]}
  /* the ground while it is a building site: bare earth, and what is waiting to be used where there is room for it. far: how far a point is from the home */
  function site(m,p,n,far){const W=p.w,D=p.d;m.flat(0,0,W-.3,D-.3,.03,EARTH,3);if(n>=HOME)return;
    const at=[];for(const z of[D/2-3,-D/2+3,0])for(const x of[-W/2+2.6,W/2-2.6])if(!(x>0&&z>D/2-6)&&far(x,z)>1.9)at.push([x,z]);
    const heap=([x,z],c)=>{m.cyl(x,0,z,1.5,.95,c,3,16,.12);m.solid(x,z,2.4,2.4,.95)},stack=([x,z])=>{for(const[a,c,h]of[[-.55,0,1.1],[.55,.1,.66]]){m.box(x+a,0,z+c,1,h,1.1,BLOCK,MAT.block)}m.solid(x,z,2.2,1.2,1.1)};
    if(at[0])n<HOME-1?heap(at[0],lin('#c6a374')):stack(at[0]);if(at[1]&&n<3)stack(at[1]);if(at[2]&&n<3)heap(at[2],lin('#8f8b84'))}
  return{LIST,HOME,ALL,share,left,so,costs,reach,said,answer,span,words,draw,site,at:null}
})();
