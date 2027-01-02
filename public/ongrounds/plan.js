/* plan.js: a site plan as data, the geometry rules for drawing one, and the 3D estate made from it.
   Metres everywhere. x runs east, z runs south. A road or home is either there today (built:true) or only planned. */
const SIZES=[['80 × 80 ft',24.4,24.4],['70 × 100 ft',21.3,30.5],['50 × 80 ft',15.2,24.4]],VERGE=2.8;
const chord=r=>Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]),dirOf=r=>{const l=chord(r)||1;return[(r.b[0]-r.a[0])/l,(r.b[1]-r.a[1])/l]};
/* a road runs from a to b. bend is how far its middle is pushed sideways, in metres, which makes it part of a circle.
   No bend, or a very small one, is a straight road. TIGHT is the smallest circle a road may follow */
const TIGHT=25,maxBend=r=>{const c=chord(r);return Math.min(.45*c,c<TIGHT*2?TIGHT-Math.sqrt(TIGHT*TIGHT-c*c/4):Infinity)};
const arc=r=>{const s=r.bend||0,b=Math.abs(s);if(b<.25)return null;const c=chord(r);return{R:(c*c/4+b*b)/(2*b),h:2*Math.atan(2*b/c),s:Math.sign(s)}};
const len=r=>{const k=arc(r);return k?2*k.R*k.h:chord(r)};
/* the point t metres along a road, and the way the road is heading there */
const roadAt=(r,t)=>{const d=dirOf(r),k=arc(r);if(!k)return{p:[r.a[0]+d[0]*t,r.a[1]+d[1]*t],e:d};const q=k.h-t/k.R,x=k.R*(Math.sin(k.h)-Math.sin(q)),y=k.s*k.R*(Math.cos(q)-Math.cos(k.h)),c=Math.cos(q),s=k.s*Math.sin(q);return{p:[r.a[0]+d[0]*x-d[1]*y,r.a[1]+d[1]*x+d[0]*y],e:[d[0]*c-d[1]*s,d[1]*c+d[0]*s]}};
const near=(r,p)=>{const d=dirOf(r),k=arc(r),x=(p[0]-r.a[0])*d[0]+(p[1]-r.a[1])*d[1],y=-(p[0]-r.a[0])*d[1]+(p[1]-r.a[1])*d[0];
  const t=k?k.R*(k.h+Math.max(-k.h,Math.min(k.h,Math.atan2(x-k.R*Math.sin(k.h),k.s*y+k.R*Math.cos(k.h))))):Math.max(0,Math.min(len(r),x)),q=roadAt(r,t).p;return{t,q,dist:Math.hypot(p[0]-q[0],p[1]-q[1])}};
/* stops along a road, close enough together that a bend looks round */
const stops=r=>{const L=len(r),n=arc(r)?Math.max(4,Math.ceil(L/3)):1;return Array.from({length:n+1},(_,i)=>roadAt(r,L*i/n))};
const ribbon=(r,half)=>{const s=stops(r);return[...s.map(({p,e})=>[p[0]+e[1]*half,p[1]-e[0]*half]),...s.reverse().map(({p,e})=>[p[0]-e[1]*half,p[1]+e[0]*half])]};
/* oriented boxes: centre c, front direction f, width w across, depth d along f */
const axes=o=>[[o.f[1],-o.f[0]],o.f];
const corners=o=>{const[u,v]=axes(o);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[o.c[0]+u[0]*a*o.w/2+v[0]*b*o.d/2,o.c[1]+u[1]*a*o.w/2+v[1]*b*o.d/2])};
const hits=(a,b,gap=0)=>{const x=a.c[0]-b.c[0],z=a.c[1]-b.c[1],far=(Math.sqrt(a.w*a.w+a.d*a.d)+Math.sqrt(b.w*b.w+b.d*b.d))/2+gap;if(x*x+z*z>far*far)return false;const A=corners(a),B=corners(b);for(const n of[...axes(a),...axes(b)]){const p=A.map(q=>q[0]*n[0]+q[1]*n[1]),q=B.map(s=>s[0]*n[0]+s[1]*n[1]);if(Math.max(...p)+gap<=Math.min(...q)||Math.max(...q)+gap<=Math.min(...p))return false}return true};
/* a road as boxes: one when it is straight, a chain of short ones when it bends */
const roadBoxes=r=>{const s=stops(r),k=arc(r),grow=k?1+r.w/2/k.R:1;return s.slice(1).map((n,i)=>{const a=s[i].p,b=n.p,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{c:[(a[0]+b[0])/2,(a[1]+b[1])/2],f:[-(b[1]-a[1])/l,(b[0]-a[0])/l],w:l*grow,d:r.w}})};
const inside=(o,p)=>{const[u,v]=axes(o),x=p[0]-o.c[0],z=p[1]-o.c[1];return Math.abs(x*u[0]+z*u[1])<=o.w/2&&Math.abs(x*v[0]+z*v[1])<=o.d/2};
const fits=(plan,o,boxes=plan.roads.flatMap(roadBoxes))=>!boxes.some(b=>hits(o,b,.6))&&!plan.plots.some(p=>p!==o&&hits(o,p,.05))&&!(plan.marks||[]).some(m=>!Things.plain(m.type)&&hits(o,Things.box(m),.3));
/* where a plot lands beside a road: it faces the road and sits behind the verge */
/* on the inside of a bend the front corners would reach the road first, so the plot sits further back */
const setback=(r,side,w)=>{const k=arc(r),o=r.w/2+VERGE;return k&&side===-k.s?Math.max(o,k.R-Math.sqrt(Math.max(0,(k.R-r.w/2-1.4)**2-w*w/4))):o};
const sideOf=(r,p)=>{const{p:q,e}=roadAt(r,near(r,p).t);return-(p[0]-q[0])*e[1]+(p[1]-q[1])*e[0]>=0?1:-1};
const beside=(r,t,side,w,d)=>{const{p,e}=roadAt(r,t),n=[-e[1]*side,e[0]*side],o=setback(r,side,w)+d/2;return{c:[p[0]+n[0]*o,p[1]+n[1]*o],f:[-n[0],-n[1]],w,d}};
const newId=(plan,p)=>{let n=1;while(plan[p==='R'?'roads':'plots'].some(x=>x.id===p+n))n++;return p+n};
/* the road a plot faces, and where along it */
const facing=(plan,o)=>{const q=[o.c[0]+o.f[0]*o.d/2,o.c[1]+o.f[1]*o.d/2];let best=null;for(const r of plan.roads){const n=near(r,q),side=sideOf(r,o.c),off=Math.abs(n.dist-setback(r,side,o.w));if(off<.8&&(!best||off<best.off))best={r,side,off,at:n.t/len(r)}}return best};
function fillRoad(plan,r,size){const[,w,d]=SIZES[size],boxes=plan.roads.flatMap(roadBoxes);let n=0;for(const side of[1,-1])for(let t=w/2;t<=len(r)-w/2+.01&&plan.plots.length<70;){const o=beside(r,t,side,w,d);if(fits(plan,o,boxes)){plan.plots.push({id:newId(plan,'P'),name:nextPlot(plan),...o,home:'none'});t+=w+.5;n++}else t+=1}return n}
/* names belong to the road or plot itself, so taking one away never renumbers the rest */
const roadName=(plan,r)=>r.name||'Road '+(plan.roads.indexOf(r)+1),plotName=(plan,p)=>{const n=p.name||String(plan.plots.indexOf(p)+1);return'Plot '+(/^\d$/.test(n)?'0'+n:n)};
const nextNo=(l,say)=>{const used=l.map((x,i)=>+(/(\d+)$/.exec(x.name??String(i+1))?.[1]||0)).filter(n=>n<9999);let n=Math.max(0,...used)+1;while(l.some(x=>x.name===say(n)))n++;return say(n)};
const nextPlot=plan=>nextNo(plan.plots,String),nextRoad=plan=>nextNo(plan.roads,n=>'Road '+n);
function gateAt(plan,p){let best=null;for(const r of plan.roads){const n=near(r,p);if(!best||n.dist<best.dist)best={...n,r}}if(!best)return null;return gateOn(best.r,best.t<len(best.r)/2)}
const gateOn=(r,start)=>{const e=roadAt(r,start?0:len(r)).e;return{c:start?[...r.a]:[...r.b],f:start?[-e[0],-e[1]]:[...e],road:r.id}};
/* bend one road of a plan. Roads that end on it, the gate and the plots along them all follow.
   Returns a new plan, and how many plots and shared places no longer had room */
function bendRoad(was,id,bend){
  const plan=JSON.parse(JSON.stringify(was)),old=was.roads.find(r=>r.id===id),r=plan.roads.find(q=>q.id===id),top=maxBend(r),moved=new Set([id]);
  r.bend=Math.max(-top,Math.min(top,Math.round(bend*2)/2));if(Math.abs(r.bend)<.5)delete r.bend;
  for(const q of plan.roads)if(q!==r)for(const e of['a','b']){const n=near(old,q[e]);if(n.dist>1||n.t<1||n.t>len(old)-1)continue;const to=roadAt(r,n.t/len(old)*len(r)).p,other=e==='a'?q.b:q.a;if(Math.hypot(to[0]-other[0],to[1]-other[1])<8)continue;q[e]=to;moved.add(q.id);if(q.bend){const m=maxBend(q);q.bend=Math.max(-m,Math.min(m,q.bend))}}
  if(plan.gate&&moved.has(plan.gate.road)){const q=plan.roads.find(x=>x.id===plan.gate.road),o=was.roads.find(x=>x.id===q.id),g=was.gate.c;plan.gate=gateOn(q,Math.hypot(g[0]-o.a[0],g[1]-o.a[1])<Math.hypot(g[0]-o.b[0],g[1]-o.b[1]))}
  const boxes=plan.roads.flatMap(roadBoxes),follow=[],slots=was.plots.map((o,i)=>{const at=facing(was,o);if(at&&moved.has(at.r.id)){follow.push({i,o,...at});return null}return boxes.some(b=>hits(o,b,.6))?null:{...o}}),room={roads:[],plots:slots.filter(Boolean)};
  follow.sort((a,b)=>a.at-b.at);
  for(const{i,o,r:on,side,at}of follow){const q=plan.roads.find(x=>x.id===on.id),L=len(q),t=Math.max(o.w/2,Math.min(L-o.w/2,at*L));
    for(let k=0;k<=30&&!slots[i];k++)for(const s of k?[1,-1]:[1]){const u=t+s*k*.5;if(u<o.w/2-.01||u>L-o.w/2+.01)continue;const n={...o,...beside(q,u,side,o.w,o.d)};if(fits(room,n,boxes)){slots[i]=n;room.plots.push(n);break}}}
  plan.plots=slots.filter(Boolean);plan.marks=was.marks.filter(m=>!Things.plain(m.type)?!boxes.some(b=>hits(Things.box(m),b,1))&&!plan.plots.some(p=>hits(Things.box(m),p,.05)):!plan.roads.some(q=>moved.has(q.id)&&near(q,m.c).dist<q.w/2+2.5)&&!follow.some(({i})=>slots[i]&&inside({...slots[i],w:slots[i].w+3,d:slots[i].d+3},m.c)&&!inside({...was.plots[i],w:was.plots[i].w+3,d:was.plots[i].d+3},m.c)));
  if(!plan.plots.some(o=>o.id===plan.offer))plan.offer=null;
  return{plan,plots:was.plots.length-plan.plots.length,marks:was.marks.length-plan.marks.length}}
function example(){
  const plan={v:3,name:'',money:'GHS',phases:[{id:'F1',name:'Phase 2',due:'2028-06'}],roads:[{id:'R1',name:'Road 1',a:[0,96],b:[0,-68],w:8,built:true},{id:'R2',name:'Road 2',a:[-88,42],b:[88,42],w:8,built:true},{id:'R3',name:'Road 3',a:[-88,-30],b:[88,-30],w:8,built:false,phase:'F1'}],plots:[],gate:null,marks:[{type:'tank',c:[-14,2]},{type:'tree',c:[74,6]},{type:'ground',c:[15,84],turn:270,built:true},{type:'swim',c:[39,83],turn:0,built:false,phase:'F1'}],offer:null};
  fillRoad(plan,plan.roads[1],0);fillRoad(plan,plan.roads[2],0);
  plan.plots.forEach((p,i)=>{const back=p.c[1]<0;p.home=back?(i%3===1?'planned':'none'):(i%6===4?'none':'built');if(p.home==='planned')p.phase='F1'});
  plan.gate=gateAt(plan,[0,96]);const o=plan.plots.reduce((b,p)=>Math.hypot(p.c[0]+45,p.c[1]+11)<Math.hypot(b.c[0]+45,b.c[1]+11)?p:b);o.home='none';delete o.phase;plan.offer=o.id;
  /* made-up sales and prices, so every status can be seen */
  plan.plots.forEach((p,i)=>{const n=i+1,held=n===16||n===20,gone=p.home==='built'?n!==9:n===21||n===24;p.sale=gone?'sold':held?'held':'open';if(!gone)p.price=p.home==='none'?180000+n%5*5000:1450000+n%3*50000});return plan}
/* fill in what a drawing left out, so it can always be opened in 3D; says what it chose */
/* a ready layout to start from: one or two streets of plots off an entrance road, each with a home planned on it. n is 6, 12 or 24 */
function starter(n){const p=Project.blank(),side=n===6?[[0,0]]:n===12?[[0,0]]:[[0,-64],[0,0]],road=(a,b)=>{const r={id:newId(p,'R'),name:nextRoad(p),a,b,w:8,built:true};p.roads.push(r);return r};
  if(n===6)fillRoad(p,road([-38,0],[38,0]),0);else{road([0,side[0][1]-4],[0,62]);for(const[,z]of side){const r=road([-82,z],[82,z]);fillRoad(p,r,0)}}
  p.plots.length=Math.min(n,p.plots.length);/* numbered the way you would read them: row by row */p.plots.sort((a,b)=>Math.round(a.c[1]-b.c[1])||a.c[0]-b.c[0]).forEach((o,i)=>{o.name=String(i+1);o.home='planned'});const r=p.roads[0];p.gate=gateAt(p,n===6?r.a:r.b);p.offer=p.plots.at(-1).id;return p}
function complete(plan){const said=[];if(!plan.roads.length)return['Draw at least one road first.'];
  if(!plan.gate||!plan.roads.some(r=>r.id===plan.gate.road)){plan.gate=gateAt(plan,plan.roads[0].a);said.push('We put the gate at the start of road 1.')}
  if(!plan.plots.length&&!fillRoad(plan,plan.roads[0],0))return['There’s no room for a plot beside road 1. Make it longer.'];
  if(!plan.plots.some(p=>p.id===plan.offer)){plan.offer=(plan.plots.find(p=>p.sale==='open')||plan.plots.find(p=>p.home==='none')||plan.plots[0]).id;said.push(`Visits start at ${plotName(plan,plan.plots.find(p=>p.id===plan.offer))}.`)}
  return said}

/* ---------- 3D ---------- */
class PlanMesh extends Mesh{
  constructor(){super();this.solids=[];this.lamps=[];this.at([0,0],[0,1])}
  at(c,f,s=1){this.c=c;this.f=f;this.s=s;return this}
  W(x,z){const{c,f,s}=this;return[c[0]+(x*f[1]+z*f[0])*s,c[1]+(-x*f[0]+z*f[1])*s]}
  put(p,n,c,m){const k=this.paint&&this.paint.get(c);if(k&&m===k[2]){c=k[0];m=k[1]}const f=this.f,q=this.W(p[0],p[2]);this.v.push(q[0],p[1]*this.s,q[1],n[0]*f[1]+n[2]*f[0],n[1],-n[0]*f[0]+n[2]*f[1],c[0],c[1],c[2],m)}
  lamp(x,z,r,up=0){this.lamps.push([...this.W(x,z),r*this.s,up])}
  solid(x,z,w,d,top,from=0){this.solids.push({c:this.W(x,z),f:this.f,w:w*this.s,d:d*this.s,top:top*this.s,from:from*this.s})}}
function buildPlan(src,view,open=false){                   // view: 'today' or 'planned'. open leaves out the palms along the road, so they don't stand in front of a home being designed
  const plan=JSON.parse(JSON.stringify(src)),pts=[...plan.roads.flatMap(r=>stops(r).map(s=>s.p)),...plan.plots.flatMap(corners),...plan.marks.filter(k=>!Things.plain(k.type)).flatMap(k=>corners(Things.box(k)))],lo=[0,1].map(i=>Math.min(...pts.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...pts.map(p=>p[i]))),mid=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2],mv=p=>[p[0]-mid[0],p[1]-mid[1]];
  plan.roads.forEach(r=>{r.a=mv(r.a);r.b=mv(r.b)});plan.plots.forEach(p=>p.c=mv(p.c));plan.gate.c=mv(plan.gate.c);plan.marks.forEach(p=>p.c=mv(p.c));
  const half=Math.max(50,Math.hypot(hi[0]-lo[0],hi[1]-lo[1])/2+8),span=[(hi[0]-lo[0])/2,(hi[1]-lo[1])/2],m=new PlanMesh(),R=rng(21),here=r=>r.built||view==='planned',grass=C.grass;
  const home=()=>m.at([0,0],[0,1]);home();m.flat(0,0,6000,6000,-.02,grass,4);
  const H=72,hp=(i,t)=>{const a=i/H*6.2832,r=640+half+t*260,y=t?34+26*Math.sin(i*.7)+20*Math.sin(i*1.9+1):-4;return[Math.cos(a)*r,y,Math.sin(a)*r]};
  for(let i=0;i<H;i++)for(const v of[hp(i,0),hp(i+1,0),hp(i+1,1),hp(i,0),hp(i+1,1),hp(i,1)]){const l=Math.hypot(v[0],v[2]);m.put(v,[-v[0]/l*.5,.86,-v[2]/l*.5],lin('#5f7440'),0)}
  const boxes=plan.roads.map(roadBoxes),onRoad=(j,q,w,d)=>boxes[j].some(b=>inside({...b,w:b.w+w,d:b.d+d},q)),G=plan.gate,out=[G.c[0]+G.f[0]*300,G.c[1]+G.f[1]*300],drives=[];
  plan.plots.forEach(p=>{if(p.home!=='none'){m.at(p.c,p.f);const q=m.W(p.w*.22,p.d/2),gap=Math.min(...plan.roads.map(r=>near(r,q).dist-r.w/2));p.reach=gap>2.95&&gap<10?gap-.1:2.7;drives.push(m.W(p.w*.22,p.d/2+p.reach-1.7))}});
  /* an estate's road carries on past its gate. A single home has no gate, so its road carries on both ways */
  const one=House.solo(plan),way=s=>{m.at([G.c[0]+G.f[0]*s,G.c[1]+G.f[1]*s],[-G.f[1],G.f[0]]);m.flat(0,0,300,one?8:7.4,.008,C.earth,3)};if(!one||here(plan.roads[0])){way(150);if(one)way(-150-len(plan.roads[0]))}
  plan.roads.forEach((r,i)=>{const L=len(r),k=arc(r),on=x=>{const{p,e}=roadAt(r,x+L/2);m.at(p,[-e[1],e[0]])},wide=e=>k?1+e*k.s*(r.w/2)/k.R:1;
    if(!here(r)){const n=Math.max(2,Math.round(L/5));for(let k=0;k<n;k++){on(((k+.5)/n-.5)*L);for(const e of[-1,1])m.flat(0,e*r.w/2,L/n*.58*wide(e),.42,.05,[.9,.9,.88],0)}return}
    if(k){home();const y=.012+i*.004,s=stops(r),h=r.w/2;s.slice(1).forEach((n,j)=>{const c=(q,a)=>[q.p[0]-q.e[1]*h*a,y,q.p[1]+q.e[0]*h*a];m.quad(c(s[j],-1),c(n,-1),c(n,1),c(s[j],1),C.earth,3)})}else{on(0);m.flat(0,0,L,r.w,.012+i*.004,C.earth,3)}
    for(let k=0,n=Math.floor(L/2.5);k<n;k++)for(const e of[-1,1]){on(((k+.5)/n-.5)*L);const q=m.W(0,e*(r.w/2+.14));if(boxes.some((_,j)=>j!==i&&here(plan.roads[j])&&onRoad(j,q,1,1)))continue;if(drives.some(z=>Math.hypot(z[0]-q[0],z[1]-q[1])<4.4))continue;m.box(0,0,e*(r.w/2+.14),L/n*wide(e),.13,.28,C.conc,1)}});
  /* palms and power poles on the verge of roads that exist */
  let palms=0;const free=q=>!boxes.some((_,j)=>onRoad(j,q,2,1.6))&&!drives.some(z=>Math.hypot(z[0]-q[0],z[1]-q[1])<4.2)&&Math.hypot(q[0]-G.c[0],q[1]-G.c[1])>9;
  plan.roads.forEach((r,i)=>{if(!here(r))return;const L=len(r);let last=null;for(let x=-L/2+11,k=0;x<L/2-5;x+=12.3,k++){const{p:c,e:dir}=roadAt(r,x+L/2);m.at(c,[-dir[1],dir[0]]);const e=k%2?1:-1,q=m.W(0,e*(r.w/2+1.7));if(k%2===0&&palms<16&&!open&&free(q)){m.palm(0,e*(r.w/2+1.7),7+R()*2);m.solid(0,e*(r.w/2+1.7),.7,.7,9);m.solid(0,e*(r.w/2+1.7),8,8,11,4);palms++}
      else if(k%2){if(!free(m.W(0,r.w/2+1.7)))continue;const z=r.w/2+.95,top=[-.65,.65].map(u=>m.W(0,z+u));m.cyl(0,0,z,.13,8,C.trunk,10,8,.09);m.box(0,7.5,z,.1,.1,1.5,C.trunk,10);m.solid(0,z,.5,.5,8);home();if(last)for(const u of[0,1])for(let j=0;j<8;j++){const A0=last[u],B0=top[u],f=t=>[A0[0]+(B0[0]-A0[0])*t,7.65-4*t*(1-t),A0[1]+(B0[1]-A0[1])*t],A=f(j/8),B=f((j+1)/8);m.quad(A,B,[B[0],B[1]-.045,B[2]],[A[0],A[1]-.045,A[2]],C.dark,0)}if(last){const a=[0,1].map(i=>(last[0][i]+last[1][i])/2),b=[0,1].map(i=>(top[0][i]+top[1][i])/2),l=Math.hypot(b[0]-a[0],b[1]-a[1]);m.at([(a[0]+b[0])/2,(a[1]+b[1])/2],[-(b[1]-a[1])/l,(b[0]-a[0])/l]);m.solid(0,0,l,1.8,8,6)}last=top}}});
  /* where each planned part sits in the list of triangles, and where it stands, so it can rise on its own */
  m.rise=[];const part=(c,f)=>{const a=m.v.length;f();m.rise.push([a/10,m.v.length/10,c])};
  m.many=plan.plots.filter(p=>shown(p,view)).length>30;
  plan.plots.forEach((p,k)=>{const on=p.home==='built'||p.home==='planned'&&view==='planned';if(on){const f=()=>p.house?House.build(m,p):homeOn(m,p,k);p.home==='planned'?part(p.c,f):f();return}if(started(p))return House.build(m,p,p.done);
    m.at(p.c,p.f);const off=p.id===plan.offer;if(off)m.flat(0,0,p.w-.2,p.d-.2,.03,C.sand,3);else{const line=lin('#c9b48a'),e=.34;for(const a of[-1,1]){m.flat(a*(p.w/2-e/2),0,e,p.d,.035,line,0);m.flat(0,a*(p.d/2-e/2),p.w,e,.035,line,0)}}
    for(const a of[-1,1])for(const b of[-1,1]){const x=a*(p.w/2-.12),z=b*(p.d/2-.12),h=off?.85:.5;m.box(x,0,z,.2,h,.2,C.white);m.box(x,h,z,.21,.24,.21,off?C.red:C.conc);m.solid(x,z,.3,.3,1.1)}
    if(p.house){const e=House.edges(p);e.forEach((c,i)=>{const n=e[(i+1)%4],l=Math.hypot(n[0]-c[0],n[1]-c[1]),a=m.W(...c),b=m.W(...n);m.at([(a[0]+b[0])/2,(a[1]+b[1])/2],[-(b[1]-a[1])/l,(b[0]-a[0])/l]);m.flat(0,0,l+.3,.3,.05,[.9,.9,.88],0);m.at(p.c,p.f)})}
    else if(p.home==='planned')for(const[x,z,a,b]of[[0,p.d/2-10,11,.3],[0,p.d/2-19,11,.3],[-5.5,p.d/2-14.5,.3,9.3],[5.5,p.d/2-14.5,.3,9.3]])if(p.d>20)m.flat(x,z,a,b,.05,[.9,.9,.88],0)});
  /* gate */
  if(!one){m.at(G.c,G.f);m.lamp(0,0,9);const cream=lin('#ead6b4');for(const s of[-1,1]){m.box(s*5.4,0,0,1.7,.5,1.9,C.conc,1);m.box(s*5.4,.5,0,1.35,5.2,1.5,cream,1);m.box(s*5.4,5.7,0,1.8,.25,2,C.white);m.box(s*8.4,0,0,4.6,2,.3,cream,1);m.box(s*8.4,2,0,4.6,.12,.5,C.white);m.solid(s*7.9,0,6.6,2,7.5)}m.box(0,5.95,0,13.2,1.15,1.1,lin('#7a2f1c'),1);m.hip(0,7.1,0,14.6,2.8,1.1,lin('#7d4333'));m.solid(0,0,15,3.2,8.4,5.4);for(let i=0;i<13;i++)m.box(-5.7+i*.95,6.25,.56,.44,.5,.06,i%2?C.sun:C.white)}
  /* shared places. One that is only planned is marked out on the ground until then, the way a planned home is */
  for(const k of plan.marks){const o=Things.box(k);m.at(o.c,o.f);if(Things.here(k,view)){const f=()=>Things.draw(m,k.type);k.built===false?part(o.c,f):f()}else for(const a of[-1,1]){m.flat(a*(o.w/2-.15),0,.3,o.d,.05,[.9,.9,.88],0);m.flat(0,a*(o.d/2-.15),o.w,.3,.05,[.9,.9,.88],0)}}
  home();
  for(let i=0;i<130;i++){const a=R()*6.2832,q=Math.pow(R(),1.6)*330,X=Math.cos(a)*(span[0]+16+q),Z=Math.sin(a)*(span[1]+16+q),s=2.4+R()*2.4,p=[X,Z];
    const along=(X-G.c[0])*G.f[0]+(Z-G.c[1])*G.f[1],off=Math.abs((X-G.c[0])*G.f[1]-(Z-G.c[1])*G.f[0]);if((one||along>-6)&&off<9+s||boxes.some((_,j)=>onRoad(j,p,8,8))||plan.plots.some(o=>inside({...o,w:o.w+7,d:o.d+7},p))||plan.marks.some(k=>{const o=Things.box(k);return inside({...o,w:o.w+6,d:o.d+6},p)}))continue;
    m.cyl(X,0,Z,.25,s,C.bark,10,5,.15);m.leaves(X,s*1.2,Z,s*.9,64,1.05,lin(R()<.5?'#4f6b30':'#667a38'),.72);m.solid(X,Z,.9,.9,s);m.solid(X,Z,s*2.1,s*2.1,s*2.2,s*.5)}
  const O=plan.plots.find(p=>p.id===plan.offer);
  const over=m.solids.filter(s=>Math.hypot(...s.c)<half+30),top=Math.max(12,...over.map(s=>s.top));
  return{mesh:m,rise:m.rise,plan,half,span,offer:O,solids:m.solids,lamps:m.lamps,cruise:top+7}}
/* long grass around whichever plot someone is standing on. Kept apart from the estate, so choosing a plot doesn't rebuild everything */
/* a planned home with some of its stages already standing */
const started=o=>o.home==='planned'&&!!o.done&&!!o.house?.w;
const shown=(o,view)=>o.home==='built'||o.home==='planned'&&view==='planned';
function grassOn(plan,O,view){const m=new PlanMesh(),R=rng(33),boxes=plan.roads.filter(r=>r.built||view==='planned').flatMap(roadBoxes);if(shown(O,view)||started(O))return m;m.at(O.c,O.f);
  for(let i=0;i<620;i++){const e=i%5<3,x=(R()-.5)*(O.w+(e?0:7)),z=e?(R()-.5)*O.d:(R()<.5?-1:1)*(O.d/2+R()*2.4),wq=m.W(x,z);if(boxes.some(b=>inside({...b,w:b.w+.8,d:b.d+.8},wq))||plan.plots.some(p=>p!==O&&shown(p,view)&&inside(p,wq)))continue;
    for(let j=0,n=4+R()*7|0;j<n;j++){const h=.13+R()*.3,a=R()*6.28,w=.022+R()*.02,c=Math.cos(a)*w,s=Math.sin(a)*w,X=x+(R()-.5)*.28,Z=z+(R()-.5)*.28,g=shade(lin(R()<.35?'#a39a4a':'#6f8c38'),.7+R()*.6);m.put([X-c,0,Z-s],[0,1,0],shade(g,.5),11);m.put([X+c,0,Z+s],[0,1,0],shade(g,.5),11);m.put([X+(R()-.5)*h*.8,h,Z+(R()-.5)*h*.8],[0,1,0],g,11.8)}}
  return m}
/* the line around the plot somebody has chosen */
const ring=(m,o,w,d,e,y,c)=>{m.at(o.c,o.f);for(const a of[-1,1]){m.flat(a*(w-e)/2,0,e,d,y,c,0);m.flat(0,a*(d-e)/2,w-2*e,e,y,c,0)}};
/* available, reserved, sold: told apart by lightness as well as colour, and always said in words too */
const SALE={open:'#16b8a2',held:'#f4511e',sold:'#3d4250'};
/* seen from above: every plot's status along its edge, on top of the wall where there is a home */
function outline(o,plan,view){const m=new PlanMesh(),top=p=>shown(p,view)?1.84:.08;
  for(const p of plan.plots)if(p.sale)ring(m,p,p.w-.1,p.d-.1,1.3,top(p),lin(SALE[p.sale]));
  ring(m,o,o.w+1,o.d+1,1,top(o)+.05,lin('#ffc15a'));return m}
/* which plot a line of sight lands on. Homes stand up from the ground, so a tap on a roof counts as its own plot */
function plotSeen(plan,view,p,d){if(d[1]>-.02)return null;
  for(const y of[6,4.5,3,1.5,0]){const t=(y-p[1])/d[1];if(t<0)continue;const q=[p[0]+d[0]*t,p[2]+d[2]*t],o=plan.plots.find(o=>y?shown(o,view)&&inside({...o,w:o.w-4-y*.9,d:o.d-6-y*.9},q):inside(o,q));if(o)return o}return null}

/* ---------- moving without touching anything ---------- */
const EYE=1.65,BODY=.5;
/* push a walker out of every solid it overlaps, so walls stop you and you slide along them */
function walk(solids,p,to){let[x,z]=to;for(let n=0;n<4;n++){let moved=false;for(const s of solids){if(s.from>EYE+.4||s.top<.3)continue;const[u,v]=axes(s),dx=x-s.c[0],dz=z-s.c[1],a=dx*u[0]+dz*u[1],b=dx*v[0]+dz*v[1],ox=s.w/2+BODY-Math.abs(a),oz=s.d/2+BODY-Math.abs(b);if(ox<=1e-6||oz<=1e-6)continue;moved=true;if(ox<oz){const k=ox*(a<0?-1:1);x+=u[0]*k;z+=u[1]*k}else{const k=oz*(b<0?-1:1);x+=v[0]*k;z+=v[1]*k}}if(!moved)return[x,z]}return p}
/* a landing spot on the plot with open sky straight above it. An empty plot: near the middle. A plot with a home,
   there or planned: its gateway, which stays clear in both views */
function landing(solids,o){
  const[u,v]=axes(o),has=o.home!=='none',x=has?o.w*.22:0,z=has?o.d/2-.4:0,c=[o.c[0]+u[0]*x+v[0]*z,o.c[1]+u[1]*x+v[1]*z],edge=has?.2:2;
  for(const room of[3,2,1.2]){const ok=p=>!solids.some(s=>inside({...s,w:s.w+room,d:s.d+room},p));
    for(let r=0;r<Math.max(o.w,o.d)/2-1;r+=.75)for(let a=0;a<12;a++){const p=[c[0]+Math.cos(a/12*6.283)*r,c[1]+Math.sin(a/12*6.283)*r];if(inside({...o,w:o.w-edge,d:o.d-edge},p)&&ok(p))return p}}
  return c}
/* one flight between the air (a) and the ground (b): cross above everything, then come straight down */
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function flight(a,b,cruise,s){const k=ease(Math.min(1,s/.62)),q=ease(Math.max(0,(s-.5)/.5)),y=a[1]+(Math.max(cruise,b[1])-a[1])*k;return[a[0]+(b[0]-a[0])*k,y+(b[1]-Math.max(cruise,b[1]))*q,a[2]+(b[2]-a[2])*k]}
