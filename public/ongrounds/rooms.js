/* rooms.js: the rooms inside a home made from choices (see design.js).
   plot.rooms is {split?, stairs?:'right', floors:[{back:[...], mid:[...], left:[...], right:[...]}]}. Each room is {type, size, open?, suite?}.
   A hall runs across the home. Rooms stand behind it (back), in front of it (mid) and in the wings (left, right), side by side and sharing the width by size.
   Because of that every room meets the hall, so it gets a door, and has an outside wall, so it can have a window.
   Everything is worked out from that list in the home's own metres: x to the right, z towards the front door. Nothing here is a building drawing. */
const Rooms=(()=>{
  /* least: the smallest width and depth its furniture needs, in metres. wide: a comfortable width. why: what has to fit */
  const KIND={
    living:{name:'Living room',least:[3,2.6],wide:4.6,take:3,why:'a sofa and room to walk',tint:'#f3dfb4',day:1},
    kitchen:{name:'Kitchen',least:[1.8,2],wide:2.9,take:1.2,why:'a worktop and room to stand',tint:'#f0cdb0',day:1},
    dining:{name:'Dining',least:[2.2,2.1],wide:2.8,take:1.2,why:'a table and chairs',tint:'#f5e6c8',day:1},
    bed:{name:'Bedroom',least:[2.5,2.5],wide:3.4,take:2,why:'a double bed and room to walk',tint:'#cfdcc4'},
    bath:{name:'Bathroom',least:[1.1,1.9],wide:1.7,take:.25,why:'a toilet, basin and shower',tint:'#bddcdf',wet:1},
    family:{name:'Family lounge',least:[2.4,2.4],wide:3.6,take:2,why:'a sofa and room to walk',tint:'#f3dfb4',day:1},
    study:{name:'Study',least:[1.8,1.9],wide:2.4,take:.8,why:'a desk and chair',tint:'#dccfe0'},
    laundry:{name:'Laundry',least:[1.3,1.4],wide:1.7,take:.25,why:'a washing machine',tint:'#d0dde6',wet:1},
    store:{name:'Store',least:[1,1],wide:1.5,take:.25,why:'shelves',tint:'#ddd2c2'},
    garage:{name:'Garage',least:[2.5,3.9],wide:3.7,take:1,why:'a small car',tint:'#cfccc5'},
    stairs:{name:'Stairs',least:[1.8,2.4],wide:2.1,tint:'#e2d7c6'},
    hall:{name:'Hall',tint:'#efe6d6'}};
  const PICK=['living','kitchen','dining','bed','bath','family','study','laundry','store'],SEGS=['back','mid','left','right'],MOST=8,HALL=1.15,STAIR=2.1,OUT=.2,IN=.12,LEAST=1.1,CLEAR=.72,SHARE=[.35,.68],EDGE=.14;/* EDGE: what the thicker outside wall takes from the room at the end */
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),cm=v=>Math.round(v*100)/100,sum=(l,f)=>l.reduce((a,q)=>a+f(q),0),least=t=>KIND[t].least[0]+IN,copy=v=>JSON.parse(JSON.stringify(v));
  /* the lines everything is set out from */
  function frame(p){const h=p.house,L=Design.lay(h.w,h.d,h.floors,p.look),deep=L.zm-L.zb,two=deep>=5.6,free=deep-HALL,g=L.wings.some(q=>q.garage),share=clamp(p.rooms?.split||Math.max(g?.5:.55,2.85/free),...SHARE),h0=two?L.zb+free*share:L.zm-HALL,h1=h0+HALL;
    const left=L.wings.find(q=>q.x0===L.X0),right=L.wings.find(q=>q!==left),sx=h.floors>1?STAIR:0,r=p.rooms?.stairs==='right',segs={back:{x0:L.X0+(r?0:sx),x1:L.X1-(r?sx:0),z0:L.zb,z1:h0}};
    if(two)segs.mid={x0:L.o0,x1:L.o1,z0:h1,z1:L.zm};if(left)segs.left={x0:left.x0,x1:left.x1,z0:h1,z1:L.zf};if(right)segs.right={x0:right.x0,x1:right.x1,z0:h1,z1:L.zf};
    return{L,two,h0,h1,free,share,segs,door:Design.door(h.w,h.d,h.floors,p.look)[0],stairs:sx?{x0:r?L.X1-sx:L.X0,x1:r?L.X1:L.X0+sx,z0:L.zb,z1:h0}:null,garage:!!right?.garage}}
  const ordered=f=>SEGS.filter(s=>f.segs[s]);
  /* whether a list of rooms belongs to this shape. A home whose shape has changed needs its rooms set out again */
  const fits=p=>{const f=frame(p),R=p.rooms;return!!R&&R.floors.length===p.house.floors&&R.floors.every((q,i)=>SEGS.every(s=>!!q[s]?.length===!!f.segs[s])&&(q.right?.[0].type==='garage')===(f.garage&&i===0))};
  /* share a width out by size, with none narrower than the least. Those past what fits are left out */
  function widths(list,W){const l=list.slice(0,Math.max(1,Math.floor(W/LEAST+.001)));let w=l.map(q=>q.size),held=new Set();for(let n=0;n<=l.length;n++){const free=W-held.size*LEAST,s=sum(l.filter((_,i)=>!held.has(i)),q=>q.size)||1;w=l.map((q,i)=>held.has(i)?LEAST:q.size/s*free);const low=w.findIndex((v,i)=>!held.has(i)&&v<LEAST-1e-6);if(low<0||held.size+1>=l.length)break;held.add(low)}return w}
  /* where the walls between them stand. None may stand behind the front door, so one that comes too near goes to the side of it */
  function lines(l,x0,x1,door){const w=widths(l,x1-x0),n=w.length,b=[];let x=x0;for(let i=0;i<n-1;i++)b.push(x+=w[i]);if(door===undefined)return[x0,...b,x1];const k=b.filter(v=>v<door).length,L=b.map((v,i)=>i<k?Math.min(v,door-CLEAR):Math.max(v,door+CLEAR));
    for(let i=k-2;i>=0;i--)L[i]=Math.min(L[i],L[i+1]-LEAST);for(let i=k+1;i<L.length;i++)L[i]=Math.max(L[i],L[i-1]+LEAST);if(!L.length||L[0]>=x0+LEAST-.001&&L.at(-1)<=x1-LEAST+.001)return[x0,...L,x1];
    /* too near an end: the wall goes to the other side of the door, and if there is no room there either the last room is left out */
    const R=b.map((_,i)=>door+CLEAR+i*LEAST),Q=b.map((_,i)=>door-CLEAR-(b.length-1-i)*LEAST);if(R.at(-1)<=x1-LEAST+.001)return[x0,...R,x1];if(Q[0]>=x0+LEAST-.001)return[x0,...Q,x1];return lines(l.slice(0,-1),x0,x1,door)}
  /* sizes for a list: each gets what it needs, and what is left goes mostly to the rooms that use it best */
  const shareOut=(types,W)=>{const need=types.map((t,i)=>least(t)+(i?0:EDGE)+(i<types.length-1?0:EDGE)),spare=W-sum(need,v=>v),t=sum(types,k=>KIND[k].take);return spare<0?need.map(v=>cm(v*W/(W-spare))):need.map((v,i)=>cm(v+spare*KIND[types[i]].take/t))};

  /* a first layout with this many bedrooms, or null when they don't fit */
  function suggest(p,beds){const q={...p,rooms:p.rooms&&{split:p.rooms.split,stairs:p.rooms.stairs}},f=frame(q),n=p.house.floors,S=ordered(f),has=Array.from({length:n},()=>Object.fromEntries(S.map(s=>[s,[]]))),W=s=>f.segs[s].x1-f.segs[s].x0,D=s=>f.segs[s].z1-f.segs[s].z0;
    if(f.garage)has[0].right.push('garage');
    const room=(i,s,t)=>has[i][s]&&!has[i][s].includes('garage')&&sum(has[i][s],least)+least(t)+EDGE*2<=W(s)+1e-6&&has[i][s].length<MOST&&(D(s)+(KIND[t].day&&t!=='kitchen'&&s!=='left'&&s!=='right'?(f.two&&s==='mid'||!f.two)?HALL:0:0))-OUT-IN/2>=KIND[t].least[1];
    const ways={living:f.two?['mid']:['back'],family:f.two?['mid','back']:['back'],kitchen:['mid','back','left','right'],dining:['mid','back'],bed:['right','left','back','mid'],bath:['back','mid'],study:['back','mid','left','right'],store:['back','mid','left','right'],laundry:['back','mid']};
    const put=(i,t)=>{const s=ways[t].find(s=>!(t==='bed'&&s==='mid'&&i===0)&&room(i,s,t));if(!s)return false;has[i][s].push(t);return true};
    if(!put(0,'living')||!put(0,'kitchen')||!put(0,'bath'))return null;
    if(n>1&&f.two&&D('mid')-.26<KIND.bed.least[1])put(1,'family');let up=0;
    if(n>1&&!put(1,'bath'))return null;for(let b=0;b<beds;b++){if(n>1&&put(1,'bed')){up++;continue}if(!put(0,'bed'))return null}
    /* then what makes it easier to live in, where there is still room */
    if(beds>1)put(n-1,'bath');if(has[0].mid?.length===1)put(0,'dining');if(n>1&&!up)put(1,'family');
    for(let i=0;i<n;i++){for(const s of S){const l=has[i][s];if(l.length)continue;const t=(i&&s==='mid'?['family','study','store']:['study','store']).find(t=>room(i,s,t));l.push(t||'store')}for(const s of S){const spare=()=>W(s)-sum(has[i][s],t=>KIND[t].wide);if(spare()>2.6&&!has[i][s].includes('garage'))for(const t of i?['study','store']:['study','store','laundry'])if(spare()>KIND[t].wide&&room(i,s,t)&&!S.some(x=>has[i][x].includes(t)))has[i][s].push(t)}}
    /* bathrooms go between bedrooms. The second one on a floor belongs to the bedroom beside it */
    const floors=has.map((H,i)=>Object.fromEntries(S.map(s=>{let l=H[s];const b=l.filter(t=>t==='bed'),w=l.filter(t=>t==='bath'),rest=l.filter(t=>t!=='bed'&&t!=='bath');if(b.length||w.length>1){const mix=[];while(b.length||w.length){if(b.length)mix.push(b.pop());if(w.length)mix.push(w.pop())}l=[...mix,...rest]}
      if(s==='mid'&&i===0&&(f.door-f.segs.mid.x0)>W('mid')/2)l=l.reverse();if(s==='back'&&!f.two&&i===0){const day=l.filter(t=>KIND[t].day).sort((a,b)=>(a==='kitchen')-(b==='kitchen'));l=[...l.filter(t=>!KIND[t].day),...day]}
      const size=shareOut(l,W(s));let baths=0;return[s,l.map((t,k)=>({type:t,size:size[k],...(t==='bath'&&baths++&&l[k-1]==='bed'?{suite:true}:{}),...(KIND[t].day&&KIND[l[k+1]]?.day&&t!=='family'?{open:true}:{})}))]})));
    return{...(p.rooms?.split?{split:p.rooms.split}:{}),...(p.rooms?.stairs?{stairs:p.rooms.stairs}:{}),floors}}
  const most=p=>{let n=-1;while(n<8&&suggest(p,n+1))n++;return n},bedsIn=R=>sum(R.floors,q=>sum(SEGS,s=>(q[s]||[]).filter(r=>r.type==='bed').length));
  /* the rooms to draw: the ones chosen, or the nearest layout when the home's shape has changed since */
  const of=p=>fits(p)?p.rooms:suggest(p,Math.min(bedsIn(p.rooms),Math.max(0,most(p))));

  /* one floor, set out: cells with a place, the walls between them, and every opening */
  function floor(p,i,R=of(p)){const f=frame({...p,rooms:R}),{L,h0,h1,two}=f,cells=[];let left=0;
    for(const s of ordered(f)){const g=f.segs[s],l=R.floors[i][s],b=lines(l,g.x0,g.x1,two&&s==='mid'&&i===0?f.door:undefined),n=b.length-1;left+=l.length-n;l.slice(0,n).forEach((r,k)=>{const c={...r,seg:s,i:k,x0:b[k],x1:b[k+1],z0:g.z0,z1:g.z1,last:k===n-1};/* a living space takes in the hall beside it, so it isn't cut off by a corridor */if(KIND[r.type].day&&r.type!=='kitchen'&&(two?s==='mid':s==='back')){c.hall=1;if(two)c.z0=h0;else c.z1=h1}cells.push(c)})}
    if(f.stairs)cells.push({type:'stairs',seg:'stairs',i:0,...f.stairs});
    let a=L.X0;for(const c of cells.filter(c=>c.hall).sort((a,b)=>a.x0-b.x0).concat({x0:L.X1,x1:L.X1})){if(c.x0-a>.02)cells.push({type:'hall',seg:'hall',i:0,x0:a,x1:c.x0,z0:h0,z1:h1});a=Math.max(a,c.x1)}
    /* walls: where two cells meet, and what is left over is the outside */
    const walls=[],outer=[],same=(a,b)=>Math.abs(a-b)<.005,sides=c=>[['l',c.x0,c.z0,c.z1],['r',c.x1,c.z0,c.z1],['b',c.z0,c.x0,c.x1],['f',c.z1,c.x0,c.x1]],other={l:'r',r:'l',b:'f',f:'b'};
    cells.forEach((c,n)=>{for(const[s,at,a,z]of sides(c)){const met=[];cells.forEach((d,m)=>{if(m===n)return;const e=sides(d).find(q=>q[0]===other[s]);if(!same(e[1],at))return;const lo=Math.max(a,e[2]),hi=Math.min(z,e[3]);if(hi-lo<.01)return;met.push([lo,hi]);if(n<m)walls.push({up:s==='l'||s==='r',at,a:lo,z:hi,c,d,gaps:[]})});
      let from=a;for(const[lo,hi]of met.sort((a,b)=>a[0]-b[0]).concat([[z,z]])){if(lo-from>.01)outer.push({side:s,at,a:from,z:lo,c,gaps:[]});from=Math.max(from,hi)}}});
    const pass=c=>c.type==='hall'||c.hall,day=c=>KIND[c.type].day;
    for(const w of walls){const{c,d}=w;if(w.up&&pass(c)&&pass(d)){/* along the hall there is nothing in the way */if(w.a<h1-.01&&w.z>h0+.01)w.gaps.push({a:Math.max(w.a,h0),z:Math.min(w.z,h1),open:1})}
      const[l,r]=c.x0<d.x0?[c,d]:[d,c];if(w.up&&c.seg===d.seg&&l.open&&day(l)&&day(r)){w.gaps=[{a:w.a,z:w.z,open:1}]}}
    /* doors. An ensuite opens into the bedroom beside it, everything else on to the hall */
    const doors=[];for(const c of cells){if(c.type==='hall'||c.hall)continue;const mine=walls.filter(w=>w.c===c||w.d===c),to=w=>w.c===c?w.d:w.c,bed=c.type==='bath'&&c.suite&&(mine.find(w=>w.up&&to(w).type==='bed'&&to(w).i===c.i-1)||mine.find(w=>w.up&&to(w).type==='bed'));c.own=!!bed;
      /* the whole side that meets the hall, which can be more than one piece of wall */
      const face=bed?[bed]:mine.filter(w=>!w.up&&pass(to(w))).sort((a,b)=>a.a-b.a);if(!face.length)continue;const lo=face[0].a,hi=face.at(-1).z,wide=c.type==='stairs'?1:Math.min(day(c)?1.5:.85,hi-lo-.3),near=bed?(c.seg==='back'?hi:lo):Math.abs(lo-f.door)<Math.abs(hi-f.door)?lo:hi;
      const a=c.type==='stairs'?lo+.05:clamp(near===lo?lo+.2:hi-.2-wide,lo+.1,hi-.1-wide),g={a,z:a+wide,to:c,leaf:!day(c)&&c.type!=='stairs'};for(const w of face){const q={...g,a:Math.max(g.a,w.a),z:Math.min(g.z,w.z)};if(q.z-q.a>.001)w.gaps.push(q)}const w=face.find(w=>g.a<w.z-.01)||face[0];doors.push({w,g,c,d:to(w)})}
    /* outside: the front door, the garage door, and windows that belong to their own room */
    const wins=[];for(const o of outer){if(i===0&&o.side==='f'&&same(o.at,L.zm)&&f.door>=o.a-.001&&f.door<=o.z+.001&&!doors.some(d=>d.front)){const g={a:f.door-.62,z:f.door+.62,front:1};o.gaps.push(g);doors.push({w:o,g,c:o.c,front:1})}
      if(o.c.type==='garage'&&o.side==='f'){const mid=(f.segs.right.x0+f.segs.right.x1)/2;o.gaps.push({a:mid-1.5,z:mid+1.5,garage:1});continue}
      if(o.side==='l'&&o.at>L.X0+.1||o.side==='r'&&o.at<L.X1-.1){if(L.back<=2.5||L.shape==='full')continue}
      const t=o.c.type;if(t==='garage'||t==='store')continue;const balcony=i===1&&L.balcony&&o.side==='f'&&same(o.at,L.zm)&&!KIND[t].wet,free=o.gaps.length?[[o.a,f.door-1.05],[f.door+1.05,o.z]]:[[o.a,o.z]];
      for(const[a,z]of free){const l=z-a;if(l<.85)continue;if(KIND[t].wet||t==='stairs'||l<1.3){wins.push({side:o.side,at:o.at,mid:(a+z)/2,w:Math.min(.7,l-.4),sill:1.3,h:.85,n:1,o});continue}
        const n=Math.max(1,Math.floor(l/2.7)),g=l/n,kind=balcony?'tall':L.win,[W,sill,h]=kind==='tall'?[Math.min(2.7,g*.76),.03,2.45]:kind==='wide'?[Math.min(2.1,g*.64),.9,1.4]:[Math.min(.95,g*.42),1.05,1.1];if(W>.45)for(let k=0;k<n;k++)wins.push({side:o.side,at:o.at,mid:a+(k+.5)*g,w:W,sill,h,n:Math.max(1,Math.round(W/.95)),o})}}
    /* the space inside the walls */
    for(const c of cells){const out=(s)=>outer.some(o=>o.c===c&&o.side===s),t=s=>out(s)?OUT:IN/2;c.in=[c.x0+t('l'),c.x1-t('r'),c.z0+t('b'),c.z1-t('f')];c.w=c.in[1]-c.in[0];c.d=c.in[3]-c.in[2]}
    return{f,cells,walls,outer,doors,wins,left}}
  /* names, counted through the whole home so no two are the same */
  function home(p){const R=of(p);if(!R)return null;const floors=R.floors.map((_,i)=>floor(p,i,R)),n={},all={};floors.forEach(q=>q.cells.forEach(c=>{const k=c.own?'own':c.type;all[k]=(all[k]||0)+1}));
    floors.forEach((q,i)=>q.cells.forEach(c=>{const k=c.own?'own':c.type;n[k]=(n[k]||0)+1;c.floor=i;c.name=(c.own?'Ensuite':KIND[c.type].name)+(all[k]>1&&c.type!=='hall'&&c.type!=='stairs'?' '+n[k]:'')}));return{R,floors}}
  const snug=c=>{const k=KIND[c.type].least;return!k||c.type==='stairs'||Math.min(c.w,c.d)>=Math.min(...k)-.02&&Math.max(c.w,c.d)>=Math.max(...k)-.02};
  /* what to look at again, in words */
  function troubles(p){const H=home(p),l=[],u=p.unit_||'m';if(!H)return l;for(const q of H.floors){for(const c of q.cells)if(!snug(c)&&!(c.type==='hall'))l.push({c,text:`${c.name} is tight at ${House.both(c.w,c.d,u)}. It takes about ${House.both(...[...KIND[c.type].least].sort((a,b)=>c.w<c.d?a-b:b-a),u)} for ${KIND[c.type].why}.`});if(q.left)l.push({text:`${q.left} ${q.left>1?'rooms don’t':'room doesn’t'} fit at this size, so ${q.left>1?'they aren’t':'it isn’t'} shown.`});const d=q.doors.find(d=>d.front);if(d&&!['hall','living','dining','family'].includes(d.c.type))l.push({c:d.c,text:`The front door opens into ${d.c.name}.`})}
    const has=t=>H.floors.some(q=>q.cells.some(c=>c.type===t));if(!has('bath'))l.push({text:'There’s no bathroom yet.'});else if(!H.floors.some(q=>q.cells.some(c=>c.type==='bath'&&!c.own)))l.push({text:'Every bathroom is an ensuite, so visitors have none to use.'});if(!has('kitchen'))l.push({text:'There’s no kitchen yet.'});return l}
  const count=p=>{const H=home(p),n={};H?.floors.forEach(q=>q.cells.forEach(c=>n[c.type]=(n[c.type]||0)+1));return n};
  const words=p=>{if(!p.rooms||!p.house?.w)return'';const n=count(p),s=(k,a,b)=>n[k]?`${n[k]} ${n[k]>1?b:a}`:'';return[s('bed','bedroom','bedrooms'),s('bath','bathroom','bathrooms')].filter(Boolean).join(', ')||'No bedrooms yet'};
  const inside=p=>sum(home(p)?.floors||[],q=>sum(q.cells.filter(c=>c.type!=='garage'),c=>c.w*c.d));

  /* ---------- changes ---------- */
  const listOf=(R,i,c)=>R.floors[i][c.seg];
  /* write the widths that are shown back into the list, so a change moves only what it should */
  const fix=(p,i,s)=>{const f=frame(p),g=f.segs[s],l=p.rooms.floors[i][s],w=widths(l,g.x1-g.x0);l.length=w.length;l.forEach((r,k)=>r.size=cm(w[k]));return l};
  /* move the wall after room k by this much. It stops at the least width */
  const shift=(p,i,s,k,by)=>{const l=fix(p,i,s);if(!l[k]||!l[k+1])return 0;const v=clamp(by,LEAST-l[k].size,l[k+1].size-LEAST);l[k].size=cm(l[k].size+v);l[k+1].size=cm(l[k+1].size-v);return v};
  /* make one room wider or narrower, taking from a neighbour */
  const grow=(p,i,c,by)=>{const l=listOf(p.rooms,i,c),k=c.i;return l[k+1]?shift(p,i,c.seg,k,by):l[k-1]?-shift(p,i,c.seg,k-1,-by):0};
  const canGrow=(p,i,c,by)=>{const q=copy(p);return Math.abs(grow(q,i,c,by))>.02};
  const swap=(p,i,a,b)=>{const A=listOf(p.rooms,i,a)[a.i],B=listOf(p.rooms,i,b)[b.i];[A.type,B.type]=[B.type,A.type];for(const q of[A,B]){delete q.open;delete q.suite}};
  const flip=(r,k)=>{if(r[k])delete r[k];else r[k]=true};
  const turnInto=(p,i,c,t)=>{const r=listOf(p.rooms,i,c)[c.i];r.type=t;delete r.suite;if(!KIND[t].day)delete r.open};
  const remove=(p,i,c)=>{const l=fix(p,i,c.seg);if(l.length<2)return false;const[r]=l.splice(c.i,1),n=l[Math.min(c.i,l.length-1)];n.size=cm(n.size+r.size);return true};
  /* add one where it takes least from the others. Returns where it went, or null when there is no room */
  function add(p,i,t){const f=frame(p),L=p.rooms.floors[i];let best=null;for(const s of ordered(f)){const l=L[s];if(l[0].type==='garage'||l.length>=MOST)continue;const g=f.segs[s],W=g.x1-g.x0,deep=g.z1-g.z0+(KIND[t].day&&t!=='kitchen'&&(f.two?s==='mid':s==='back')?HALL:0)-.26;if(deep<KIND[t].least[1]-.02)continue;const spare=W-sum(l,r=>least(r.type))-least(t)-EDGE*2;if(spare>=-.01&&(!best||spare>best.spare))best={s,spare,W}}
    if(!best)return null;const l=fix(p,i,best.s),size=Math.min(KIND[t].wide,least(t)+best.spare),over=sum(l,r=>Math.max(0,r.size-least(r.type)))||1,cut=Math.min(1,size/over);for(const r of l)r.size=cm(r.size-Math.max(0,r.size-least(r.type))*cut);l.push({type:t,size:cm(size)});fix(p,i,best.s);return{seg:best.s,i:l.length-1}}
  const canAdd=(p,i,t)=>{const q=copy(p);return!!add(q,i,t)};
  /* move the hall, which gives depth to one side and takes it from the other */
  const moveHall=(p,by)=>{const f=frame(p);if(!f.two)return;p.rooms.split=Math.round(clamp(f.share+by/f.free,...SHARE)*1000)/1000};

  /* ---------- furniture, only where it really fits ---------- */
  /* each piece is {k, c:[x,z], w, d, f}: f is the way it faces, away from the wall behind it */
  function furnish(q,c){const out=[],strip=c.hall?(q.f.two?[q.f.h1,c.in[3]]:[c.in[2],q.f.h0]):[c.in[2],c.in[3]],B=[c.in[0],c.in[1],...strip],keep=[];if(c.type==='hall')return out;
    /* space to walk in through every door */
    for(const{w,g,c:a,d}of q.doors)if(a===c||d===c){const m=(g.a+g.z)/2,h=(g.z-g.a)/2+.05,r=.75;keep.push(w.up||w.side==='l'||w.side==='r'?[w.at-r,w.at+r,m-h,m+h]:[m-h,m+h,w.at-r,w.at+r])}
    const meets=(a,b,e=.02)=>a[0]<b[1]-e&&a[1]>b[0]+e&&a[2]<b[3]-e&&a[3]>b[2]+e,win=s=>q.wins.filter(w=>w.o.c===c&&w.side===s&&w.sill<1.2);
    const ok=r=>r[0]>=B[0]-.001&&r[1]<=B[1]+.001&&r[2]>=B[2]-.001&&r[3]<=B[3]+.001&&!keep.some(k=>meets(r,k))&&!out.some(o=>o.k!=='rug'&&meets(r,o.r));
    const F={b:[0,1],f:[0,-1],l:[1,0],r:[-1,0]};
    const open=s=>q.walls.some(w=>w.up&&(w.c===c||w.d===c)&&w.gaps.some(g=>g.open)&&Math.abs(w.at-(s==='l'?c.x0:c.x1))<.01)&&(s==='l'||s==='r')||c.hall&&s===(q.f.two?'b':'f');
    /* against a wall: w along it, d out from it. end: try the corners first */
    const put=(k,w,d,walls,{end,low,gap=0}={})=>{for(const s of walls){if(open(s)&&k!=='sofa')continue;const along=s==='b'||s==='f',[a,z]=along?[B[0],B[1]]:[B[2],B[3]],room=z-a-w;if(room<-.001)continue;const n=Math.floor(room/.1+.001),at=[];for(let j=0;j<=n;j++)at.push(a+j*.1+w/2);at.push(z-w/2);const mid=(a+z)/2;at.sort((x,y)=>end?Math.abs(y-mid)-Math.abs(x-mid):Math.abs(x-mid)-Math.abs(y-mid));
      for(const u of at){if(!low&&win(s).some(v=>u-w/2<v.mid+v.w/2&&u+w/2>v.mid-v.w/2))continue;const e=s==='b'?B[2]+gap+d/2:s==='f'?B[3]-gap-d/2:s==='l'?B[0]+gap+d/2:B[1]-gap-d/2,c0=along?[u,e]:[e,u],r=along?[u-w/2,u+w/2,e-d/2,e+d/2]:[e-d/2,e+d/2,u-w/2,u+w/2];if(ok(r)){const o={k,c:c0,w,d,f:F[s],r,s};out.push(o);return o}}}return null};
    const free=(k,w,d,x,z,f=[0,1])=>{const a=f[0]?[d,w]:[w,d],r=[x-a[0]/2,x+a[0]/2,z-a[1]/2,z+a[1]/2];if(!ok(r))return null;const o={k,c:[x,z],w,d,f,r};out.push(o);return o};
    const X=(B[0]+B[1])/2,Z=(B[2]+B[3])/2,W=B[1]-B[0],D=B[3]-B[2],back=q.f.segs[c.seg]&&c.seg==='back',far=back?['b','l','r','f']:['f','l','r','b'];
    if(c.type==='bed'){const big=W*D>12;(big&&put('bed',1.8,2.05,['l','r',...far],{low:1}))||put('bed',1.5,2,[...far.slice(1,3),far[0],far[3]],{low:1})||put('bed',1,1.95,['l','r','b','f'],{low:1,end:1});put('wardrobe',1.6,.6,['l','r','b','f'],{end:1})||put('wardrobe',1,.55,['l','r','b','f'],{end:1})}
    else if(c.type==='living'||c.type==='family'){const long=W>=D,s=put('sofa',W>3.6||D>3.6?2.3:1.9,.9,long?['f','b','l','r']:['l','r','f','b'],{low:1});if(s){const o={f:'b',b:'f',l:'r',r:'l'}[s.s];put('tv',1.5,.4,[o,'l','r'].filter(x=>x!==s.s),{low:1});const t=[s.c[0]+s.f[0]*1.05,s.c[1]+s.f[1]*1.05];free('table',.95,.5,...t,s.f);if(W*D>13)put('chair',.8,.8,['l','r','b','f'].filter(x=>x!==s.s&&x!==o),{low:1})}}
    else if(c.type==='dining'){const w=Math.min(1.8,Math.max(1,(W>D?W:D)-1.3)),f=W>=D?[0,1]:[1,0];free('dine',w,Math.min(1.9,(W>=D?D:W)-.3),X,Z,f)||free('dine',1,1.5,X,Z,f)||free('dine',1,1.5,X,Z+.2*(back?-1:1),f)}
    else if(c.type==='kitchen'){const run=s=>{const l=(s==='b'||s==='f'?W:D);for(let w=Math.min(3.6,l);w>=1;w-=.2){const o=put('counter',w,.6,[s],{low:1});if(o)return o}return null},a=run(far[0])||run('l')||run('r');for(const s of['l','r']){if(a&&a.s!==s&&W>1.9&&run(s))break}put('fridge',.65,.65,['l','r','b','f'],{end:1});if(W>3.4&&D>3)free('dine',1.1,1.5,X,Z+(back?.5:-.5))}
    else if(c.type==='bath'){(Math.max(W,D)>2.3&&Math.min(W,D)>1.6&&put('tub',1.6,.72,['l','r','b','f'],{low:1,end:1}))||put('shower',.85,.85,['b','f','l','r'],{low:1,end:1})||put('shower',.75,.75,['b','f','l','r'],{low:1,end:1});put('wc',.4,.65,['l','r','b','f'],{low:1,end:1});put('basin',.5,.42,['l','r','b','f'],{low:1})}
    else if(c.type==='study'){const d=put('desk',1.3,.6,['b','f','l','r'],{low:1});if(d)free('seat',.45,.45,d.c[0]+d.f[0]*.6,d.c[1]+d.f[1]*.6);put('shelf',1.1,.32,['l','r','b','f'],{end:1})}
    else if(c.type==='laundry'){put('washer',.6,.6,['l','r','b','f'],{low:1,end:1});put('counter',1,.6,['l','r','b','f'],{low:1,end:1})}
    else if(c.type==='store'){put('shelf',Math.min(2,Math.max(.8,D-.3)),.35,['l','r','b','f'],{end:1,low:1});put('shelf',.8,.35,['r','l','b','f'],{end:1,low:1})}
    else if(c.type==='garage'){keep.length=0;if(D>=3.8)free('car',1.75,Math.min(4.3,D-.15),X,B[3]-Math.min(4.3,D-.15)/2-.08);}
    return out}

  /* ---------- seen from above, on a canvas ---------- */
  const INK='#1b1410',HOT='#0b5fff';
  function paint(g,p,i,{x,y,w,h},o={}){const H=home(p);if(!H)return null;const q=H.floors[i],L=q.f.L,px=o.px||14,u=o.unit||'m',pad=[px*2.3,px*2.5],k=Math.min((w-pad[0]*2)/p.house.w,(h-pad[1]*2)/p.house.d),ox=x+w/2,oy=y+h/2,S=(a,b)=>[ox+a*k,oy+b*k],bad=new Set(troubles(p).map(t=>t.c&&t.c.name));
    const box=([a,b,c,d],fill,line,wide=1)=>{const[X,Y]=S(a,c),[X1,Y1]=S(b,d);if(fill){g.fillStyle=fill;g.fillRect(X,Y,X1-X,Y1-Y)}if(line){g.strokeStyle=line;g.lineWidth=wide;g.strokeRect(X,Y,X1-X,Y1-Y)}};
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#e9e2cf';g.fillRect(x,y,w,h);
    /* the porch or terrace outside the door */
    if(L.back)box([L.o0,L.o1,L.zm,L.pz],i?'#e0d6c3':'#ddd1bb',i&&L.balcony?'#a8957d':null);
    for(const c of q.cells)box([c.x0,c.x1,c.z0,c.z1],o.sel===c.name?'#ffe3ac':KIND[c.type].tint);
    /* furniture, drawn lightly so the names stay easy to read */
    g.lineJoin='round';for(const c of q.cells){for(const t of furnish(q,c)){const[X,Y]=S(...t.c);g.save();g.translate(X,Y);g.rotate(Math.atan2(-t.f[0],t.f[1]));g.strokeStyle='#1b141078';g.fillStyle='#fffaf2b0';g.lineWidth=1;const W=t.w*k,D=t.d*k,r=(a,b,c,d,e=2)=>{g.beginPath();g.roundRect(a*W,b*D,c*W,d*D,Math.min(e,Math.abs(c*W)/2,Math.abs(d*D)/2));g.fill();g.stroke()};
        if(t.k==='dine'){const s=Math.min(.42*k,W*.3),T=Math.min(.8/t.d,.5);for(const e of[-1,1])for(const a of t.w>1.3?[-.25,.25]:[0]){g.beginPath();g.roundRect(a*W-s/2,e*(T/2*D+s*.42)-s/2,s,s,3);g.fill();g.stroke()}r(-.5,-T/2,1,T,3)}
        else if(t.k==='wc'){r(-.5,-.5,1,.3);g.beginPath();g.ellipse(0,D*.16,W*.42,D*.32,0,0,7);g.fill();g.stroke()}
        else{r(-.5,-.5,1,1,t.k==='car'?9:3);if(t.k==='bed'){const n=t.w>1.2?2:1;for(let a=0;a<n;a++)r(-.5+.08+a/n,-.45,1/n-.14,.18);g.beginPath();g.moveTo(-W/2,-D*.16);g.lineTo(W/2,-D*.16);g.stroke()}if(t.k==='sofa'){r(-.5,-.5,1,.3);r(-.5,-.5,.1,1);r(.4,-.5,.1,1)}if(t.k==='car'){r(-.4,-.1,.8,.16);r(-.4,-.38,.8,.1)}if(t.k==='shower'){g.beginPath();g.moveTo(-W/2,-D/2);g.lineTo(W/2,D/2);g.moveTo(W/2,-D/2);g.lineTo(-W/2,D/2);g.stroke()}if(t.k==='tub')r(-.42,-.36,.84,.72,8);if(t.k==='basin'){g.beginPath();g.ellipse(0,0,W*.34,D*.3,0,0,7);g.stroke()}if(t.k==='counter'&&t.w>1.5){r(-.34,-.28,.2,.56);for(const a of[.18,.3])for(const b of[-.16,.18]){g.beginPath();g.arc(a*W,b*D,Math.min(D*.11,5),0,7);g.stroke()}}}g.restore()}
      if(c.type==='stairs'){const n=8,m=(c.in[0]+c.in[1])/2,z0=c.in[2],z1=Math.min(c.in[3]-.5,c.in[2]+3);g.strokeStyle='#1b141078';g.lineWidth=1;g.beginPath();for(let j=0;j<=n;j++){const z=z0+.7+(z1-z0-.7)*j/n;g.moveTo(...S(c.in[0],z));g.lineTo(...S(c.in[1],z))}g.moveTo(...S(m,z0+.7));g.lineTo(...S(m,z1));g.stroke()}}
    /* walls, with the doors and windows left open in them */
    const solid=(w0,t)=>{const gaps=[...w0.gaps].sort((a,b)=>a.a-b.a);let a=w0.a-(w0.side?0:t/2),e=w0.z+(w0.side?0:t/2);const bit=(a,z)=>{if(z-a>.01)box(w0.up||w0.side==='l'||w0.side==='r'?[w0.side==='r'?w0.at-t:w0.side==='l'?w0.at:w0.at-t/2,w0.side==='r'?w0.at:w0.side==='l'?w0.at+t:w0.at+t/2,a,z]:[a,z,w0.side==='f'?w0.at-t:w0.side==='b'?w0.at:w0.at-t/2,w0.side==='f'?w0.at:w0.side==='b'?w0.at+t:w0.at+t/2],INK)};for(const q of gaps){bit(a,q.a);a=q.z}bit(a,e)};
    for(const w0 of q.walls)solid(w0,IN);for(const w0 of q.outer)solid(w0,OUT);
    for(const v of q.wins){const a=v.mid-v.w/2,b=v.mid+v.w/2,t=OUT;box(v.side==='b'?[a,b,v.at,v.at+t]:v.side==='f'?[a,b,v.at-t,v.at]:v.side==='l'?[v.at,v.at+t,a,b]:[v.at-t,v.at,a,b],'#eaf6f8',INK,1)}
    for(const{w:W0,g:G0,c}of q.doors){if(!G0.leaf&&!G0.front)continue;const up=W0.up||W0.side==='l'||W0.side==='r',n=G0.z-G0.a,r=n*k;g.strokeStyle=G0.front?'#7d4333':'#1b1410a0';g.lineWidth=G0.front?3:1.5;const side=up?(c.x0>=W0.at-.01?1:-1):(c.z0>=W0.at-.01?1:-1),H0=up?S(W0.at,G0.a):S(G0.a,W0.at-(G0.front?OUT:0)),e=up?[H0[0]+side*r,H0[1]]:[H0[0],H0[1]+side*r];g.beginPath();g.moveTo(...H0);g.lineTo(...e);g.stroke();g.lineWidth=1;g.beginPath();const a0=up?(side>0?0:Math.PI):(side>0?Math.PI/2:-Math.PI/2),a1=up?Math.PI/2:0;g.arc(...H0,r,a0,a1,up?side<0:side>0);g.stroke()}
    /* names, and sizes where there is room for them */
    g.textAlign='center';g.textBaseline='middle';for(const c of q.cells){if(c.type==='hall'&&(c.w*k<px*3||c.d*k<px*.9))continue;const[X,Y]=S((c.in[0]+c.in[1])/2,(c.in[2]+c.in[3])/2),W=c.w*k-5,turn=c.w*k<px*3.2&&c.d*k>W*1.3,V=turn?c.d*k-6:W,D=turn?c.w*k-4:c.d*k-4;let z=px;const words=c.name.split(' ').reduce((l,t)=>/^\d+$/.test(t)?[...l.slice(0,-1),l.at(-1)+' '+t]:[...l,t],[]);g.font=`700 ${z}px Figtree,sans-serif`;let lines=g.measureText(c.name).width<V?[c.name]:words;const wide=()=>Math.max(...lines.map(t=>g.measureText(t).width));while(z>px*.66&&(wide()>V||lines.length*z*1.1>D)){z-=.5;g.font=`700 ${z}px Figtree,sans-serif`}if(wide()>V+4)continue;
      const size=House.both(c.w,c.d,u);g.font=`600 ${z*.82}px Figtree,sans-serif`;const more=c.type!=='hall'&&c.type!=='stairs'&&g.measureText(size).width<V&&(lines.length+1)*z*1.15<D,n=lines.length+(more?1:0),warn=bad.has(c.name);g.save();g.translate(X,Y);if(turn)g.rotate(-Math.PI/2);const lh=z*1.14,bw=Math.max((g.font=`700 ${z}px Figtree,sans-serif`,wide()),more?(g.font=`600 ${z*.82}px Figtree,sans-serif`,g.measureText(size).width):0)+z*.7;g.fillStyle=warn?'#9a1f18':o.sel===c.name?'#ffe3acf0':'#fffaf2dd';g.beginPath();g.roundRect(-bw/2,-n*lh/2-z*.18,bw,n*lh+z*.3,z*.35);g.fill();g.fillStyle=warn?'#fff':INK;lines.forEach((t,j)=>{g.font=`700 ${z}px Figtree,sans-serif`;g.fillText(t,0,(j-(n-1)/2)*lh)});if(more){g.font=`600 ${z*.82}px Figtree,sans-serif`;g.fillText(size,0,(n-1-(n-1)/2)*lh)}g.restore()}
    /* the chosen room, and the walls that can be dragged */
    const c=q.cells.find(c=>c.name===o.sel);if(c)box([c.x0,c.x1,c.z0,c.z1],null,HOT,3);
    if(o.grips)for(const t of grips(q)){const[X,Y]=S(...t.c),l=px*1.15;g.fillStyle=o.hot===t.id?HOT:'#fffaf2';g.strokeStyle=o.hot===t.id?HOT:INK;g.lineWidth=2;g.beginPath();t.up?g.roundRect(X-4.5,Y-l/1.2,9,l*1.7,4.5):g.roundRect(X-l/1.2,Y-4.5,l*1.7,9,4.5);g.fill();g.stroke()}
    g.fillStyle=INK;g.font=`700 ${px*.95}px Figtree,sans-serif`;if(i===0){const[X,Y]=S(q.f.door,p.house.d/2);g.fillText('Front',X,Math.min(y+h-px*.8,Y+px*1.3))}g.fillText(`${House.show(L.X1-L.X0,u)} wide`,ox,Math.max(y+px,oy-p.house.d/2*k-px*.9));g.restore();return{S,k,ox,oy,q}}
  /* the walls that move: between two rooms side by side, and the hall itself */
  const grips=q=>{const l=[];for(const c of q.cells)if(SEGS.includes(c.seg)&&!c.last){const z0=c.hall&&q.f.two?q.f.h1:c.z0,z1=c.hall&&!q.f.two?q.f.h0:c.z1;l.push({id:c.seg+c.i,up:true,seg:c.seg,i:c.i,c:[c.x1,z0+(z1-z0)*(c.seg==='back'?.22:.78)]})}if(q.f.two){const h=q.cells.find(c=>c.type==='hall'),w=h||{x0:q.f.L.X0,x1:q.f.L.X1};l.push({id:'hall',up:false,c:[w.x0+(w.x1-w.x0)*.5,q.f.h0]})}return l};

  /* the plan on screen: tap a room, or drag a wall */
  function Board(cv,on){const g=cv.getContext('2d'),E={plan:null,floor:0,sel:null,over:null};let W=0,H=0,V=null,drag=null,hot=null;
    const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-V.ox)/V.k,(e.clientY-r.top-V.oy)/V.k]},near=(e,q)=>{const r=(e.pointerType==='mouse'?11:22)/V.k;let b=null,d0=r;for(const t of grips(V.q)){const d=Math.hypot(t.c[0]-q[0],t.c[1]-q[1]);if(d<d0){d0=d;b=t}}return b},under=q=>V.q.cells.find(c=>q[0]>=c.x0&&q[0]<=c.x1&&q[1]>=c.z0&&q[1]<=c.z1&&c.type!=='hall');
    E.draw=()=>{if(!E.plan||W<2||cv.hidden)return;const D=Math.min(devicePixelRatio||1,2),p=E.plan.plots[0];g.setTransform(D,0,0,D,0,0);g.fillStyle='#e9e2cf';g.fillRect(0,0,W,H);V=p.rooms&&p.house.w?paint(g,p,Math.min(E.floor,p.house.floors-1),{x:0,y:E.top||0,w:W,h:H-(E.top||0)-(E.low||0)},{px:clamp(Math.min(W,H)/32,11,16),unit:E.plan.unit,sel:E.sel,grips:true,hot:drag?.id||hot}):null;on.drawn()};
    /* where a room is on the screen, for the X that sits on it */
    E.spot=name=>{const c=name&&V?.q.cells.find(c=>c.name===name);return c?{id:name,c,box:Blocks.round([V.S(c.x0,c.z0),V.S(c.x1,c.z1)])}:null};E.busy=()=>!!drag;cv.onpointerleave=e=>{if(!drag&&E.over&&!on.holds(e)){E.over=null;on.drawn()}};
    E.resize=()=>{const D=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;E.draw()};
    cv.onpointerdown=e=>{if(!V||!e.isPrimary)return;const q=at(e),t=near(e,q);if(t){drag={...t,from:q,start:copy(E.plan.plots[0].rooms)};try{cv.setPointerCapture(e.pointerId)}catch{}E.draw();return}const c=under(q);on.pick(c?c.name:null,c)};
    cv.onpointermove=e=>{if(!V||!e.isPrimary)return;const q=at(e);if(!drag){const t=near(e,q);if((t?.id||null)!==hot){hot=t?.id||null;E.draw()}const u=under(q),n=e.pointerType==='mouse'&&!t&&u?.name||null;cv.style.cursor=t?t.up?'ew-resize':'ns-resize':u?'pointer':'default';if(n!==E.over){E.over=n;on.drawn()}return}
      const p=E.plan.plots[0];p.rooms=copy(drag.start);if(drag.up)shift(p,E.floor,drag.seg,drag.i,q[0]-drag.from[0]);else moveHall(p,q[1]-drag.from[1]);drag.moved=true;E.draw();on.move()};
    const drop=()=>{if(!drag)return;const m=drag.moved;drag=null;E.draw();if(m)on.change()};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,drop);
    cv.onkeydown=e=>{if((e.key==='Delete'||e.key==='Backspace')&&E.sel){e.preventDefault();return on.remove(E.sel)}const by={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!by||!V)return;e.preventDefault();const l=V.q.cells.filter(c=>c.type!=='hall'),i=l.findIndex(c=>c.name===E.sel),c=l[(i+by+l.length)%l.length];on.pick(c.name,c)};
    return E}

  /* ---------- in 3D, with the roof and the floors above lifted off ---------- */
  const CUT=1.3,FL={bed:['#a98a63',27],living:['#a98a63',27],family:['#a98a63',27],dining:['#a98a63',27],study:['#a98a63',27],hall:['#cfc6b6',18],kitchen:['#d6d0c4',26],bath:['#bcd0d0',25],laundry:['#c5cfd2',25],store:['#b9afa0',18],garage:['#a5a19a',1],stairs:['#cfc6b6',18]};
  function build(m,p,i){const H=home(p),q=H.floors[i],L=q.f.L,{b,glass,post}=parts(m),N=NEW,y=.35+3.1*i,slab=()=>{b(L.X0-.08,L.X1+.08,0,.35,L.zb-.08,L.zm,N.slab,18);for(const w of L.wings)b(w.x0-(w.x0===L.X0?.08:0),w.x1+(w.x1===L.X1?.08:0),0,.35,L.zm,L.zf,N.slab,18);};slab();
    if(L.back){const ez=L.cover?L.pz-.12:Math.min(L.pz,L.zf);b(L.o0,L.o1,0,.3,L.zm,ez,N.slab,18);b(q.f.door-.9,q.f.door+.9,0,.16,ez,ez+.34,N.slab,18)}else b(q.f.door-.9,q.f.door+.9,0,.18,L.zm,L.zm+.6,N.slab,18);
    if(i){/* the floor below, closed */const e=H.floors[0];b(L.X0,L.X1,.35,y-.02,L.zb,L.zm,N.white,16);for(const w of L.wings)b(w.x0,w.x1,.35,y-.02,L.zm,L.zf,N.white,16);for(const v of e.wins)glass(v.side,v.at,v.mid,v.w,.35+v.sill,v.h,v.n,3);b(q.f.door-.62,q.f.door+.62,.35,2.8,L.zm,L.zm+.1,N.timber,15);const g=e.cells.find(c=>c.type==='garage');if(g){const a=(g.x0+g.x1)/2;b(a-1.5,a+1.5,.05,2.6,L.zf,L.zf+.07,N.timber,15)}
      if(L.cover){b(L.o0,L.o1,3.2,3.45,L.zm,L.pz,N.slab,18);const n=Math.max(1,Math.round((L.o1-L.o0)/3.6));for(let j=0;j<=n;j++)post(clamp(L.o0+(L.o1-L.o0)*j/n,L.o0+.1,L.o1-.1),L.pz-.3,.3,3.2,N.timber,15)}}
    for(const c of q.cells){const[hex,mt]=FL[c.type];b(c.x0,c.x1,y-.02,y+.02,c.z0,c.z1,lin(hex),mt)}
    const wall=(up,at,a,z,t,y0,y1,top=true)=>{if(z-a<.01)return;const r=up?[at-t/2,at+t/2,a,z]:[a,z,at-t/2,at+t/2];b(r[0],r[1],y0,y1,r[2],r[3],N.white,16);if(top)b(r[0],r[1],y1,y1+.03,r[2],r[3],N.char,16)};
    const run=(w,t)=>{const up=w.up||w.side==='l'||w.side==='r',at=w.side==='l'||w.side==='b'?w.at+t/2:w.side?w.at-t/2:w.at,holes=[...w.gaps.map(g=>({a:g.a,z:g.z,g})),...(w.side?q.wins.filter(v=>v.o===w&&v.sill<CUT-.05).map(v=>({a:v.mid-v.w/2,z:v.mid+v.w/2,v})):[])].sort((a,b)=>a.a-b.a);let a=w.a-(w.side?0:t/2);const e=w.z+(w.side?0:t/2);
      for(const h of holes){wall(up,at,a,h.a,t,y,y+CUT);a=h.z;if(h.v){wall(up,at,h.a,h.z,t,y,y+h.v.sill,false);const r=up?[at-.03,at+.03,h.a,h.z]:[h.a,h.z,at-.03,at+.03];b(r[0],r[1],y+h.v.sill,y+CUT,r[2],r[3],lin('#9dbcc4'),7)}else if(h.g.garage){const r=up?0:[h.a,h.z,at-.04,at+.04];if(r)b(r[0],r[1],y,y+.35,r[2],r[3],N.timber,15)}}wall(up,at,a,e,t,y,y+CUT)};
    for(const w of q.walls)run(w,IN);for(const w of q.outer)run(w,OUT);
    /* doors stand open, so the way in can be seen */
    for(const{w,g,c}of q.doors)if(g.leaf||g.front){const up=w.up||w.side==='l'||w.side==='r',n=g.z-g.a,s=up?(c.x0>=w.at-.01?1:-1):g.front?-1:(c.z0>=w.at-.01?1:-1),r=up?[Math.min(w.at,w.at+s*n),Math.max(w.at,w.at+s*n),g.a,g.a+.05]:[g.a,g.a+.05,Math.min(w.at,w.at+s*n),Math.max(w.at,w.at+s*n)];b(r[0],r[1],y,y+CUT-.08,r[2],r[3],N.timber,15)}
    const wood=lin('#8a6844'),pale=lin('#d9cdb8'),white=lin('#f4f2ec'),cloth=lin('#5d7f86'),warm=lin('#c98a4b'),grey=lin('#8d8f8c'),C=m.c,F0=m.f,sc=m.s;
    for(const c of q.cells){for(const t of furnish(q,c)){const at=m.W(...t.c),f=[F0[1]*t.f[0]+F0[0]*t.f[1],-F0[0]*t.f[0]+F0[1]*t.f[1]];m.at(at,f,sc);const w=t.w,d=t.d,B=(x,z,w,d,y0,y1,col,mt=0)=>m.box(x,y+y0,z,w,y1-y0,d,col,mt);
        if(t.k==='bed'){B(0,0,w,d,.02,.3,wood);B(0,.03,w-.06,d-.1,.3,.5,white);B(0,d*.17,w,d*.64,.5,.56,cloth);B(0,-d/2+.04,w,.08,.02,1,wood);for(const a of w>1.2?[-.25,.25]:[0])B(a*w,-d/2+.32,w>1.2?w*.4:w*.7,.36,.5,.62,white)}
        else if(t.k==='wardrobe')B(0,0,w,d,.02,CUT,wood);else if(t.k==='sofa'){B(0,0,w,d,.06,.42,cloth);B(0,-d/2+.12,w,.24,.42,.82,cloth);for(const e of[-1,1])B(e*(w/2-.1),0,.2,d,.42,.6,cloth)}
        else if(t.k==='chair'){B(0,0,w,d,.06,.42,warm);B(0,-d/2+.1,w,.2,.42,.8,warm)}else if(t.k==='tv'){B(0,0,w,d,.02,.45,wood);B(0,-.08,w*.8,.05,.5,1.15,N.char,7)}else if(t.k==='table')B(0,0,w,d,.3,.38,wood);
        else if(t.k==='dine'){const s=.8/2;B(0,0,w,.8,.68,.74,wood);B(0,0,.12,.12,.02,.68,N.char);for(const e of[-1,1])for(const a of w>1.3?[-.25,.25]:[0]){B(a*w,e*(s+.12),.42,.42,.4,.46,pale);B(a*w,e*(s+.32),.42,.05,.46,.9,pale)}}
        else if(t.k==='counter'){B(0,0,w,d,.02,.86,pale);B(0,0,w,d,.86,.9,N.char,7);if(w>1.5){B(-.24*w,0,.5,.38,.9,.905,grey,7);B(.24*w,0,.55,.46,.9,.91,lin('#111214'),7)}}else if(t.k==='fridge')B(0,0,w,d,.02,CUT,lin('#c7cbcc'),7);
        else if(t.k==='tub'){B(0,0,w,d,.02,.52,white);B(0,0,w-.16,d-.16,.52,.525,lin('#9fd0d6'))}else if(t.k==='shower'){B(0,0,w,d,.02,.08,white);B(0,d/2-.02,w,.03,.08,CUT,lin('#a9ccd2'),7)}else if(t.k==='wc'){B(0,-d/2+.1,w,.2,.02,.8,white);B(0,.1,w*.85,d*.62,.02,.42,white)}else if(t.k==='basin')B(0,0,w,d,.5,.85,white);
        else if(t.k==='desk'){B(0,0,w,d,.68,.73,wood);for(const e of[-1,1])B(e*(w/2-.05),0,.05,d-.1,.02,.68,N.char)}else if(t.k==='seat'){B(0,0,w,d,.38,.46,warm)}else if(t.k==='shelf')for(let j=0;j<4;j++)B(0,0,w,d,.02+j*.4,.07+j*.4,wood);else if(t.k==='washer'){B(0,0,w,d,.02,.85,white);B(0,d/2,.34,.02,.28,.62,N.char,7)}
        else if(t.k==='car'){const r=lin('#a33b2a');B(0,0,w,d,.28,.72,r,7);B(0,-d*.06,w*.86,d*.5,.72,1.22,lin('#22282c'),7);B(0,-d*.06,w*.8,d*.4,1.22,1.27,r,7);for(const a of[-1,1])for(const e of[-1,1])B(a*(w/2-.1),e*d*.31,.22,.6,.02,.56,lin('#16171a'))}
        m.at(C,F0,sc)}
      if(c.type==='stairs'){const n=7,x0=c.in[0],x1=c.in[1],mx=(x0+x1)/2,z1=Math.min(c.in[3]-.45,c.in[2]+3),z0=c.in[2]+.8,g=(z1-z0)/n;if(i===0){for(let j=0;j<n;j++)b(x0,mx-.03,y,y+Math.min(CUT,.19*(j+1)),z1-g*(j+1),z1-g*j,wood);b(x0,x1,y,y+CUT+.04,c.in[2],z0,wood);b(mx-.03,mx+.03,y,y+CUT,z0,z1,N.white,16)}else{b(x0,x1,y+.02,y+.03,z0,z1,lin('#3b2f26'),0);for(let j=0;j<n;j++)b(mx,x1,y+.03,y+.05+.02*j,z1-g*(j+.9),z1-g*j,wood)}}}
    return[]}
  const windows=p=>{const H=p.rooms&&home(p);return H?H.floors.map(q=>q.wins):null};
  /* which floor is open to look into. null: the whole home, closed */
  return{KIND,PICK,SEGS,MOST,frame,fits,suggest,most,bedsIn,of,floor,home,troubles,words,inside,shift,grow,canGrow,swap,flip,turnInto,remove,add,canAdd,moveHall,furnish,paint,Board,build,windows,snug,least,cut:null}
})();
