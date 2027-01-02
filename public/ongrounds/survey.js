/* survey.js: a surveyor's site plan, turned into plots that can be measured and walked on.
   find() takes what pdf.js read: lines and words. It closes the lines into shapes, gives each shape the number written in it,
   and says plainly what it could not match. Metres from here on. x runs east, z runs south, and the middle of the site is 0,0. */
const Survey=(()=>{
  const FT=.3048,ACRE=4046.856,NUM=/^P?\d{1,4}\s?[A-Za-z]?$/,ACRES=/^\(?\s*(\d*[.,]\d{1,3})\s*\)?$/;
  const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
  const round=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=Math.hypot(p[i][0]-q[0],p[i][1]-q[1])}return a};
  const holds=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const centre=p=>{let a=0,x=0,y=0;const o=p[0];for(let i=0;i<p.length;i++){const u=[p[i][0]-o[0],p[i][1]-o[1]],q=p[(i+1)%p.length],v=[q[0]-o[0],q[1]-o[1]],k=u[0]*v[1]-v[0]*u[1];a+=k;x+=(u[0]+v[0])*k;y+=(u[1]+v[1])*k}return a?[o[0]+x/3/a,o[1]+y/3/a]:[...o]};
  /* the smallest box around a shape, turned to suit it: its size the way people say it, width by depth */
  const box=p=>{let b=null;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],l=Math.hypot(q[0]-p[i][0],q[1]-p[i][1]);if(l<1)continue;const u=[(q[0]-p[i][0])/l,(q[1]-p[i][1])/l],a=p.map(v=>v[0]*u[0]+v[1]*u[1]),c=p.map(v=>-v[0]*u[1]+v[1]*u[0]),x0=Math.min(...a),x1=Math.max(...a),y0=Math.min(...c),y1=Math.max(...c),s=(x1-x0)*(y1-y0);if(!b||s<b.s)b={s,u,w:x1-x0,d:y1-y0,c:[(x0+x1)/2*u[0]-(y0+y1)/2*u[1],(x0+x1)/2*u[1]+(y0+y1)/2*u[0]]}}return b};
  const median=l=>{const s=[...l].sort((a,b)=>a-b);return s.length?s[s.length>>1]:0};
  /* lines that meet, nearly meet or cross become one net of points and edges */
  function net(segs,tol){
    const cell=12,grid=new Map(),key=(x,y)=>x*73856093^y*19349663,cuts=segs.map(()=>[]);
    const over=(s,f)=>{const n=Math.max(1,Math.ceil(Math.hypot(s[2]-s[0],s[3]-s[1])/cell*1.5)),seen=new Set();for(let i=0;i<=n;i++){const X=Math.floor((s[0]+(s[2]-s[0])*i/n)/cell),Y=Math.floor((s[1]+(s[3]-s[1])*i/n)/cell);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=key(X+a,Y+b);if(!seen.has(k)){seen.add(k);f(k)}}}};
    const cellOf=(s,f)=>{const n=Math.max(1,Math.ceil(Math.hypot(s[2]-s[0],s[3]-s[1])/cell*2)),seen=new Set();for(let i=0;i<=n;i++){const k=key(Math.floor((s[0]+(s[2]-s[0])*i/n)/cell),Math.floor((s[1]+(s[3]-s[1])*i/n)/cell));if(!seen.has(k)){seen.add(k);f(k)}}};
    segs.forEach((s,i)=>cellOf(s,k=>{const g=grid.get(k);g?g.push(i):grid.set(k,[i])}));
    const done=new Int32Array(segs.length).fill(-1);
    segs.forEach((s,i)=>over(s,k=>{for(const j of grid.get(k)||[]){if(j<=i||done[j]===i)continue;done[j]=i;const t=segs[j];
      if(Math.max(s[0],s[2])+tol<Math.min(t[0],t[2])||Math.max(t[0],t[2])+tol<Math.min(s[0],s[2])||Math.max(s[1],s[3])+tol<Math.min(t[1],t[3])||Math.max(t[1],t[3])+tol<Math.min(s[1],s[3]))continue;
      let touch=false;for(const[p,q,at]of[[s,t,j],[t,s,i]])for(const e of[0,2]){const dx=q[2]-q[0],dy=q[3]-q[1],l=dx*dx+dy*dy,u=Math.max(0,Math.min(1,((p[e]-q[0])*dx+(p[e+1]-q[1])*dy)/l)),x=q[0]+dx*u,y=q[1]+dy*u;if(Math.hypot(x-p[e],y-p[e+1])<=tol){touch=true;cuts[at].push([u,p[e],p[e+1]])}}
      if(touch)continue;const a=s[2]-s[0],b=s[3]-s[1],c=t[2]-t[0],d=t[3]-t[1],D=a*d-b*c;if(Math.abs(D)<1e-9)continue;const u=((t[0]-s[0])*d-(t[1]-s[1])*c)/D,v=((t[0]-s[0])*b-(t[1]-s[1])*a)/D;if(u>0&&u<1&&v>0&&v<1){const x=s[0]+a*u,y=s[1]+b*u;cuts[i].push([u,x,y]);cuts[j].push([v,x,y])}}}));
    const pts=[],near=new Map(),node=(x,y)=>{const X=Math.floor(x/tol),Y=Math.floor(y/tol);let best=-1,bd=tol;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const n of near.get(key(X+a,Y+b))||[]){const d=Math.hypot(pts[n][0]-x,pts[n][1]-y);if(d<=bd){bd=d;best=n}}if(best>=0)return best;pts.push([x,y]);const k=key(X,Y),g=near.get(k);g?g.push(pts.length-1):near.set(k,[pts.length-1]);return pts.length-1};
    const adj=[],link=(a,b)=>{if(a===b)return;(adj[a]||=new Set()).add(b);(adj[b]||=new Set()).add(a)};
    segs.forEach((s,i)=>{const c=[[0,s[0],s[1]],...cuts[i],[1,s[2],s[3]]].sort((a,b)=>a[0]-b[0]).map(q=>node(q[1],q[2]));for(let k=1;k<c.length;k++)link(c[k-1],c[k])});
    return{pts,adj}}
  /* every closed shape in the net. Loose ends are not part of any */
  function shapes({pts,adj}){
    const loose=[];adj.forEach((s,i)=>{if(s.size===1)loose.push(i)});while(loose.length){const i=loose.pop(),s=adj[i];if(!s||s.size!==1)continue;const[j]=s;s.clear();adj[j].delete(i);if(adj[j].size===1)loose.push(j)}
    const turn=[],out=[];adj.forEach((s,i)=>{turn[i]=[...s].sort((a,b)=>Math.atan2(pts[a][1]-pts[i][1],pts[a][0]-pts[i][0])-Math.atan2(pts[b][1]-pts[i][1],pts[b][0]-pts[i][0]))});
    const seen=new Set(),id=(a,b)=>a*pts.length+b;
    turn.forEach((l,i)=>l&&l.forEach(j=>{if(seen.has(id(i,j)))return;let a=i,b=j;const f=[];while(!seen.has(id(a,b))){seen.add(id(a,b));f.push(a);const n=turn[b],k=n.indexOf(a),c=n[(k+n.length-1)%n.length];a=b;b=c}const p=f.map(n=>pts[n]),s=area(p);if(s>0)out.push({f,p,s})}));
    return out}
  /* corners that carry no shape are left out */
  const tidy=(p,e=.06)=>{let q=p.filter((v,i)=>{const o=p[(i+p.length-1)%p.length];return Math.hypot(v[0]-o[0],v[1]-o[1])>.02});for(let go=true;go&&q.length>3;){go=false;for(let i=0;i<q.length&&q.length>3;i++){const a=q[(i+q.length-1)%q.length],b=q[i],c=q[(i+1)%q.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.02||Math.abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/l<e){q.splice(i,1);go=true;i--}}}return q};

  /* metres to a page point. The file usually knows its scale but not its unit, and plots give that away: numbers sit 15 to 30 metres apart, or 50 to 100 feet */
  function measure(doc){const n=doc.words.filter(w=>NUM.test(w.s)),gaps=n.slice(0,600).map(a=>{let b=Infinity;for(const c of n)if(c!==a){const d=Math.hypot(a.x-c.x,a.y-c.y);if(d<b)b=d}return b});const g=median(gaps);
    if(!n.length||!g)return{k:doc.scale?doc.scale*FT:null,unit:null,sure:false};if(!doc.scale)return{k:21/g,unit:null,sure:false};const u=g*doc.scale;return{k:doc.scale*(u>34?FT:1),unit:u>34?'ft':'m',sure:u>10&&u<140}}
  function find(doc,to={}){
    if(!doc.lines.length)throw Error(doc.pictures?'picture':'empty');
    const M=to.k?{k:to.k,unit:null,sure:true}:measure(doc);if(!M.k)throw Error('plots');const k=M.k,W=doc.w*k/2,H=doc.h*k/2,put=(x,y)=>[x*k-W,H-y*k];
    const words=doc.words.map(w=>{const[x,y]=put(w.x,w.y);return{...w,x,y}}),inks=words.filter(w=>w.box).map(w=>{const a=put(w.box[0],w.box[3]),b=put(w.box[2],w.box[1]);return[a[0]-.6,a[1]-.6,b[0]+.6,b[1]+.6]});
    const cell=20,ink=new Map();inks.forEach(b=>{for(let X=Math.floor(b[0]/cell);X<=Math.floor(b[2]/cell);X++)for(let Y=Math.floor(b[1]/cell);Y<=Math.floor(b[3]/cell);Y++){const q=X+','+Y;(ink.get(q)||ink.set(q,[]).get(q)).push(b)}});
    const lettering=p=>{const l=ink.get(Math.floor(p[0][0]/cell)+','+Math.floor(p[0][1]/cell));return!!l&&l.some(b=>p.every(v=>v[0]>=b[0]&&v[0]<=b[2]&&v[1]>=b[1]&&v[1]<=b[3]))};
    /* lines that touch belong together. A group smaller than 4 m across is lettering, a dot or shading, never a boundary */
    const paths=[];for(const l of doc.lines){if(l.c==='#ffffff')continue;const p=l.p.map(v=>put(...v));if(!lettering(p))paths.push(p)}
    const up=[],top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},spot=new Map(),at=v=>{const q=Math.round(v[0]*5)+','+Math.round(v[1]*5);let i=spot.get(q);if(i===undefined){i=up.length;up.push(i);spot.set(q,i)}return i};
    const home=paths.map(p=>{const i=p.map(at);for(const j of i)up[top(j)]=top(i[0]);return i[0]}),ext=new Map();paths.forEach((p,i)=>{const r=top(home[i]),e=ext.get(r)||[1e9,1e9,-1e9,-1e9];for(const v of p){e[0]=Math.min(e[0],v[0]);e[1]=Math.min(e[1],v[1]);e[2]=Math.max(e[2],v[0]);e[3]=Math.max(e[3],v[1])}ext.set(r,e)});
    let segs=[];paths.forEach((p,i)=>{const e=ext.get(top(home[i]));if(Math.hypot(e[2]-e[0],e[3]-e[1])<4)return;for(let j=1;j<p.length;j++)if(Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1])>.02)segs.push([...p[j-1],...p[j]])});
    if(segs.length>60000)throw Error('big');const tol=.25;let n=net(segs,tol);
    /* an end that stops just short of the line it was drawn towards is carried on to meet it. One that meets nothing is left as drawn */
    const ends=()=>{const l=[];n.adj.forEach((s,i)=>{if(s.size!==1)return;const[j]=s,a=n.pts[i],b=n.pts[j],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;l.push({a,u:[(a[0]-b[0])/d,(a[1]-b[1])/d]})});return l};
    const more=ends().map(({a,u})=>[...a,a[0]+u[0]*1.5,a[1]+u[1]*1.5]);
    if(more.length){const t=net(segs.concat(more),tol),tip=new Set();t.adj.forEach((s,i)=>{if(s.size===1&&t.adj[[...s][0]].size===2)tip.add(t.pts[i].map(v=>v.toFixed(2)).join())});const good=more.filter(m=>!tip.has(m.slice(2).map(v=>v.toFixed(2)).join()));if(good.length){segs=segs.concat(good);n=net(segs,tol)}}
    const numbers=words.filter(w=>NUM.test(w.s)),gap=median(numbers.slice(0,500).map(a=>Math.min(...numbers.filter(c=>c!==a).map(c=>Math.hypot(a.x-c.x,a.y-c.y)))));
    const loose=ends();let all=shapes(n).filter(f=>f.s>3);
    /* a row of plots whose roadside line was never drawn: join the loose ends, but only where numbers are left without a plot of their own. These are marked, so somebody checks them */
    const inn=(l,x,y)=>{let b=null;for(const f of l)if((!b||f.s<b.s)&&holds(f.p,x,y))b=f;return b};
    const joins=[];{const own=new Map(),open=[];for(const w of numbers){const f=inn(all,w.x,w.y);if(!f)open.push(w);else(own.get(f)||own.set(f,[]).get(f)).push(w)}for(const l of own.values())if(l.length>1)open.push(...l);
      const near=loose.filter(e=>open.some(w=>Math.hypot(w.x-e.a[0],w.y-e.a[1])<gap*4));
      near.forEach((e,i)=>near.map((o,j)=>{const x=o.a[0]-e.a[0],y=o.a[1]-e.a[1],d=Math.hypot(x,y)||1;return{o,j,d,/* side by side, pointing the same way: the ends of two dividing lines */row:e.u[0]*o.u[0]+e.u[1]*o.u[1]>.94&&Math.abs(x*e.u[0]+y*e.u[1])/d<.6}}).filter(q=>q.j!==i&&q.d>.3&&(q.d<gap*.6||q.row&&q.d<gap*1.7)).sort((a,b)=>a.d-b.d).slice(0,2).forEach(({o,j})=>{if(!joins.some(q=>q.i===j&&q.j===i))joins.push({i,j,s:[...e.a,...o.a]})}));
      if(joins.length){const was=new Set([...own].filter(([,l])=>l.length===1).map(([,l])=>l[0])),t=net(segs.concat(joins.map(q=>q.s)),tol),next=shapes(t).filter(f=>f.s>3),got=new Map();for(const w of numbers){const f=inn(next,w.x,w.y);if(f)(got.get(f)||got.set(f,[]).get(f)).push(w)}
        const now=new Set([...got.values()].filter(l=>l.length===1).map(l=>l[0]));
        /* never at the price of a plot that was already whole */
        if([...was].every(w=>now.has(w))&&now.size>was.size){for(const[f,l]of got)if(l.length===1&&!was.has(l[0]))f.drawn=true;all=next}}}
    all.sort((a,b)=>a.s-b.s);all=merge(all);
    for(const f of all)f.t=f.t||[];for(const w of words){if(w.box&&!NUM.test(w.s)&&/EDGE|PLOTS$/i.test(w.s))continue;const f=all.find(f=>holds(f.p,w.x,w.y));if(f)f.t.push(w);else w.out=true}
    return sort(all,words,M,{W,H,gap})}
  /* coloured edging drawn just inside a boundary leaves a thin strip. It belongs to the plot beside it */
  function merge(all){const key=(a,b)=>a+'>'+b,at=new Map(),thin=f=>2*f.s/round(f.p)<2.5;all.forEach(f=>{f.f.forEach((a,i)=>at.set(key(a,f.f[(i+1)%f.f.length]),f))});const P=new Map();all.forEach(f=>f.f.forEach((a,i)=>P.set(a,f.p[i])));
    for(const s of all){if(!thin(s)||s.gone)continue;const share=new Map();s.f.forEach((a,i)=>{const b=s.f[(i+1)%s.f.length],o=at.get(key(b,a));if(o&&o!==s&&!o.gone&&!thin(o)&&o.s<6000)share.set(o,(share.get(o)||0)+Math.hypot(P.get(a)[0]-P.get(b)[0],P.get(a)[1]-P.get(b)[1]))});
      const[o,l]=[...share].sort((a,b)=>b[1]-a[1])[0]||[];if(!o||l<round(s.p)*.25)continue;
      const e=new Map(),put=(a,b)=>{const r=e.get(b);if(r?.includes(a)){r.splice(r.indexOf(a),1);if(!r.length)e.delete(b)}else(e.get(a)||e.set(a,[]).get(a)).push(b)};for(const q of[o,s])q.f.forEach((a,i)=>put(a,q.f[(i+1)%q.f.length]));
      let best=null;while(e.size){const a=e.keys().next().value,f=[];let c=a;do{f.push(c);const r=e.get(c);if(!r)break;const d=r.pop();if(!r.length)e.delete(c);c=d}while(c!==a);const p=f.map(i=>P.get(i)),z=area(p);if(!best||z>best.s)best={f,p,s:z}}
      if(!best||best.s<o.s)continue;s.gone=true;Object.assign(o,best);o.f.forEach((a,i)=>at.set(key(a,o.f[(i+1)%o.f.length]),o))}
    return all.filter(f=>!f.gone&&f.s>12)}
  const title=s=>s.replace(/\s+/g,' ').trim().replace(/[A-Za-z]+/g,w=>w.length>1&&w===w.toUpperCase()&&!/^(ICT|ATM)$/.test(w)?w[0]+w.slice(1).toLowerCase():w);
  /* what each shape is: a plot with its number, a named place, open land, or not land at all */
  function sort(all,words,M,{W,H,gap}){
    const typical=median(all.filter(f=>f.t.filter(w=>NUM.test(w.s)).length===1).map(f=>f.s))||300,plots=[],land=[],checks=[],lost=[],r2=v=>Math.round(v*100)/100,shape=f=>tidy(f.p).map(v=>v.map(r2));let agree=0,written=0;
    for(const f of all){const nums=f.t.filter(w=>NUM.test(w.s)&&!/^P\d/.test(w.s)),acres=f.t.map(w=>+ACRES.exec(w.s)?.[1].replace(',','.')).filter(v=>v>0&&v<9),say=f.t.filter(w=>!NUM.test(w.s)&&!ACRES.test(w.s)&&!/^\d+[.,]\d+$/.test(w.s)&&!/^(CNT|P)\s*\d+$/i.test(w.s)&&/[A-Za-z]{2}/.test(w.s)).sort((a,b)=>Math.abs(a.y-b.y)>2?a.y-b.y:a.x-b.x).map(w=>w.s),name=title(say.join(' '));
      if(nums.length&&(nums.length>6||f.s>typical*12&&all.filter(o=>{if(o===f||o.s>f.s)return false;const k=centre(o.p);return o.t.some(w=>NUM.test(w.s))&&holds(f.p,k[0],k[1])}).length>2)){lost.push(...nums);continue}
      if(nums.length){const q={n:nums.map(w=>w.s.replace(/\s/g,'')).sort((a,b)=>parseInt(a)-parseInt(b)).join(', '),p:shape(f),a:r2(f.s)};if(name)q.use=name;if(f.drawn)q.drawn=true;if(acres.length===1){written++;q.said=acres[0];if(Math.abs(acres[0]-f.s/ACRE)<=.0101)agree++}plots.push(q);continue}
      f.name=name;land.push(f)}
    /* shapes with no number count only when they stand among the plots. A north point or a key does not */
    const c0=plots.map(q=>centre(q.p)),kept=[],far=gap*1.9,close=f=>{const c=centre(f.p),r=Math.sqrt(f.s)*.75;return c0.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<r+far)};let rest=land.filter(f=>f.s>60&&2*f.s/round(f.p)>2.5);
    for(let go=true;go;){go=false;rest=rest.filter(f=>{if(!close(f))return true;kept.push(f);c0.push(centre(f.p));go=true;return false})}
    const open=[],islands=[],ways=[];for(const f of land)if(f.s>typical*4&&!kept.includes(f)&&plots.filter(q=>{const k=centre(q.p);return holds(f.p,k[0],k[1])}).length>2)ways.push({p:shape(f)});for(const f of kept){const c=centre(f.p),per=round(f.p),tight=12.566*f.s/per/per;
      /* the roads themselves often close into one great shape with every block standing inside it */
      const full=plots.filter(q=>{const k=centre(q.p);return holds(f.p,k[0],k[1])}).length;if(full>2){ways.push({p:shape(f)});continue}if(!f.name&&tight<.2)continue;
      if(!f.name&&tight>.93&&f.s<700){islands.push({c:c.map(r2),r:r2(Math.sqrt(f.s/3.1416))});continue}
      if(!f.name&&(plots.some(q=>q.a>f.s&&holds(q.p,c[0],c[1]))||kept.some(o=>o!==f&&o.name&&o.s>f.s&&holds(o.p,c[0],c[1]))))continue;
      if(!f.name&&([...plots,...kept].some(q=>{const z=q.a??q.s,k=centre(q.p);return q!==f&&z<f.s&&holds(f.p,k[0],k[1])})||f.s<typical*4&&tidy(f.p).length>24))continue;
      if(!f.name&&f.s>typical*.3&&f.s<typical*4)plots.push({n:'',p:shape(f),a:r2(f.s)});else if(f.name||f.s>typical)open.push({name:f.name,p:shape(f),a:r2(f.s)})}
    plots.sort((a,b)=>(a.n?0:1)-(b.n?0:1)||parseInt(a.n)-parseInt(b.n)||a.n.localeCompare(b.n));plots.forEach((q,i)=>q.id='S'+(i+1));
    /* numbers that found no plot. Small ones out by the edge are the surveyor's corner points */
    const on=[...plots,...open].flatMap(q=>q.p),L=[0,1].map(i=>Math.min(...on.map(v=>v[i]))),U=[0,1].map(i=>Math.max(...on.map(v=>v[i]))),has=new Set(plots.flatMap(q=>q.n.split(', ')));
    for(const w of words)if(w.out&&NUM.test(w.s)&&!/^P\d/.test(w.s)&&w.x>L[0]&&w.x<U[0]&&w.y>L[1]&&w.y<U[1]&&!has.has(w.s))lost.push(w);
    const mid=[(L[0]+U[0])/2,(L[1]+U[1])/2].map(r2),mv=v=>[r2(v[0]-mid[0]),r2(v[1]-mid[1])];for(const q of[...plots,...open,...ways])q.p=q.p.map(mv);for(const o of islands)o.c=mv(o.c);
    const ids=l=>l.map(q=>q.id),twice=new Map();for(const q of plots)for(const k of q.n.split(', '))if(k)(twice.get(k)||twice.set(k,[]).get(k)).push(q);
    const add=(k,l,more={})=>{if(l.length)checks.push({k,ids:ids(l),...more})};add('drawn',plots.filter(q=>q.drawn));if(lost.length)checks.push({k:'lost',ids:[],at:lost.map(w=>[w.s,...mv([w.x,w.y])])});add('area',plots.filter(q=>q.said&&Math.abs(q.said-q.a/ACRE)>.0101));add('shared',plots.filter(q=>q.n.includes(', ')));add('twice',[...twice.values()].filter(l=>l.length>1).flat());add('blank',plots.filter(q=>!q.n));
    const ns=[...new Set([...twice.keys(),...lost.map(w=>w.s)].map(k=>parseInt(k)||0).filter(Boolean))].sort((a,b)=>a-b),top=ns.at(-1)||0,miss=[];if(ns.length>top*.8)for(let i=1;i<top&&miss.length<60;i++)if(!ns.includes(i))miss.push(i);if(miss.length)checks.push({k:'missing',ids:[],list:miss});
    if(plots.length<2)throw Error('plots');
    return{v:1,name:'',unit:M.unit==='m'?'m':'ft',sure:M.sure,scale:M.k,plots,open,islands,ways:ways.map(q=>q.p).filter(p=>p.length<1500),checks,written,agree}}
  return{find,measure,area,round,holds,centre,box,tidy,median,NUM,ACRES,FT,ACRE}})();
if(typeof module!=='undefined')module.exports=Survey;
