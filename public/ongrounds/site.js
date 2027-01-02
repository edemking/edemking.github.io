/* site.js: a surveyed estate, from the plots survey.js found. Kept and checked here, drawn from above, and built in 3D.
   {v,name,unit,sure,scale,plots:[{id,n,p,a,use?,said?,drawn?,sale?}],open:[{name,p,a}],islands:[{c,r}],checks,written,agree}
   n is the number on the plan, p the corners in metres, a the area in square metres, said the acres the surveyor wrote. */
const Site=(()=>{
  const MOST=4000,bad=()=>{throw Object.assign(Error('site'),{say:'That file isn’t a site plan saved from OnGrounds.'})},need=v=>{if(!v)bad();return v},num=(v,m=20000)=>{need(typeof v==='number'&&isFinite(v)&&Math.abs(v)<=m);return v},words=(v,n=60)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').slice(0,n).trim():'';
  const BUILT=/school|clinic|hospital|market|shop|mall|pharm|police|fire|centre|center|commerc|care|mixed|arena|gym|ware|church|mosque|office/i,PLAY=/play|pitch|ground|football|sport/i,GREEN=/reserv|utility|park|green|open/i;
  /* anything from a file or this browser's storage is checked before it is used */
  function read(t){let s;try{s=typeof t==='string'?JSON.parse(t):t}catch{bad()}need(s&&s.v===1&&Array.isArray(s.plots)&&s.plots.length>1&&s.plots.length<=MOST&&Array.isArray(s.open)&&s.open.length<=500);
    const poly=p=>{need(Array.isArray(p)&&p.length>2&&p.length<400);return p.map(v=>{need(Array.isArray(v)&&v.length===2);return[num(v[0]),num(v[1])]})},ids=new Set();
    const plots=s.plots.map(q=>{need(q&&/^S\d{1,5}$/.test(q.id)&&!ids.has(q.id));ids.add(q.id);const o={id:q.id,n:words(q.n,60),p:poly(q.p)};o.a=Math.round(Math.abs(Survey.area(o.p))*100)/100;if(words(q.use))o.use=words(q.use);if(q.said>0&&q.said<1000)o.said=q.said;if(q.drawn===true)o.drawn=true;if(['open','held','sold'].includes(q.sale))o.sale=q.sale;return o});
    const open=s.open.map(q=>{const o={name:words(q.name),p:poly(q.p)};o.a=Math.round(Math.abs(Survey.area(o.p))*100)/100;return o});
    const islands=(Array.isArray(s.islands)?s.islands:[]).slice(0,100).map(o=>({c:[num(o.c?.[0]),num(o.c?.[1])],r:num(o.r,60)})),ways=(Array.isArray(s.ways)?s.ways:[]).slice(0,20).map(p=>{need(Array.isArray(p)&&p.length>2&&p.length<1500);return p.map(v=>[num(v?.[0]),num(v?.[1])])}),KINDS=['drawn','lost','area','shared','twice','blank','missing'];
    const checks=(Array.isArray(s.checks)?s.checks:[]).filter(c=>KINDS.includes(c?.k)).slice(0,20).map(c=>({k:c.k,ids:(c.ids||[]).filter(i=>ids.has(i)),...(Array.isArray(c.at)?{at:c.at.slice(0,500).map(a=>[words(a[0],12),num(a[1]),num(a[2])])}:{}),...(Array.isArray(c.list)?{list:c.list.slice(0,100).map(v=>num(v))}:{})}));
    return{v:1,name:words(s.name,40),unit:s.unit==='m'?'m':'ft',sure:s.sure===true,scale:num(s.scale),plots,open,islands,ways,checks,written:num(s.written||0),agree:num(s.agree||0)}}

  const plotName=q=>q.n?(q.n.includes(', ')?'Plots ':'Plot ')+q.n:'Plot with no number';
  /* width by depth, to the nearest foot. A shape that isn't close to four square corners has no honest width and depth */
  const size=q=>{const b=Survey.box(q.p),[w,d]=[b.w,b.d].sort((x,y)=>x-y);return q.a/(b.w*b.d)>.93?`${Math.round(w/Survey.FT)} × ${Math.round(d/Survey.FT)} ft`:''};
  const acres=a=>(a/Survey.ACRE).toFixed(2),area=q=>`${Math.round(q.a).toLocaleString('en')} m², ${acres(q.a)} acres`;

  /* ---------- finding things by where they are ---------- */
  function lookup(s){const cell=30,g=new Map(),key=(x,y)=>x*100003+y,all=[...s.plots.map(q=>({q,plot:true})),...s.open.map(q=>({q}))];
    for(const o of all){const X=o.q.p.map(v=>v[0]),Y=o.q.p.map(v=>v[1]);o.b=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];for(let x=Math.floor(o.b[0]/cell);x<=Math.floor(o.b[2]/cell);x++)for(let y=Math.floor(o.b[1]/cell);y<=Math.floor(o.b[3]/cell);y++){const k=key(x,y);(g.get(k)||g.set(k,[]).get(k)).push(o)}}
    return(x,y,not)=>{let r=null;for(const o of g.get(key(Math.floor(x/cell),Math.floor(y/cell)))||[])if(o.q!==not&&x>=o.b[0]&&x<=o.b[2]&&y>=o.b[1]&&y<=o.b[3]&&Survey.holds(o.q.p,x,y)&&(!r||o.plot&&(!r.plot||o.q.a<r.q.a)))r=o;return r}}
  /* which side of each plot faces a road, and the largest upright space for a home there */
  function dress(s){const at=lookup(s),inWay=(x,y)=>s.ways.some(p=>Survey.holds(p,x,y));
    for(const q of s.plots){const n=q.p.length,out=Survey.area(q.p)>0?1:-1,free=[];
      for(let i=0;i<n;i++){const a=q.p[i],b=q.p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<3)continue;const u=[(b[1]-a[1])/l*out,-(b[0]-a[0])/l*out],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(at(m[0]+u[0]*1.2,m[1]+u[1]*1.2,q))continue;let road=0;for(let t=3;t<34&&!road;t+=1.5)if(at(m[0]+u[0]*t,m[1]+u[1]*t,q))road=t;if(!road&&inWay(m[0]+u[0]*3,m[1]+u[1]*3))road=6;free.push({a,b,l,u,road})}
      const long=Math.sqrt(q.a)*.38,good=free.filter(e=>e.road&&e.l>long),l=good.length?good:free.filter(e=>e.l>long).length?free.filter(e=>e.l>long):free;q.front=l.sort((x,y)=>x.l-y.l)[0]||null;
      let f=q.front?.u;if(!f){const b=Survey.box(q.p);f=b.w<b.d?[-b.u[1],b.u[0]]:b.u}
      const v=[f[1],-f[0]],c=Survey.centre(q.p),X=q.p.map(p=>(p[0]-c[0])*v[0]+(p[1]-c[1])*v[1]),Z=q.p.map(p=>(p[0]-c[0])*f[0]+(p[1]-c[1])*f[1]);let x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);const P=X.map((x,i)=>[x,Z[i]]),S=[.08,.25,.42,.58,.75,.92],out_=(x,z)=>Survey.holds(P,x,z)?0:1;
      /* take a little off whichever side lies outside the plot the most, until none does. Cut corners are forgiven */
      for(let i=0;i<120;i++){const w=x1-x0,d=z1-z0,e=.03,n=[0,0,0,0];for(const s of S){n[0]+=out_(x0+e,z0+d*s);n[1]+=out_(x1-e,z0+d*s);n[2]+=out_(x0+w*s,z0+e);n[3]+=out_(x0+w*s,z1-e)}const top=Math.max(...n);if(!top)break;const k=n.indexOf(top),c=.25+.012*(k<2?w:d);if(k===0)x0+=c;else if(k===1)x1-=c;else if(k===2)z0+=c;else z1-=c;if(x1-x0<1||z1-z0<1)break}const mx=(x0+x1)/2,mz=(z0+z1)/2;q.c=[c[0]+v[0]*mx+f[0]*mz,c[1]+v[1]*mx+f[1]*mz];q.f=[...f];q.w=x1-x0;q.d=z1-z0;q.edges=free}
    return s}
  /* the estate as the 3D visit knows one. Its plots keep their true corners beside the upright space inside them */
  function plan(site){const s=dress(JSON.parse(JSON.stringify(site)));for(const q of s.plots){q.name=q.n||'';q.home=q.use||q.n.includes(', ')||q.w<8.5||q.d<12?'none':'planned'}
    return{site:true,estate:true,v:3,name:s.name,money:'GHS',phases:[],roads:[],marks:[],gate:{c:[0,0],f:[0,1]},plots:s.plots,open:s.open,islands:s.islands,ways:s.ways,offer:(s.plots.find(q=>q.home==='planned'&&q.front?.road)||s.plots[0]).id}}

  /* ---------- the roads: what is left between the plots ---------- */
  function near2(src,w,h){const INF=1e9,f=new Float32Array(Math.max(w,h)),v=new Int32Array(f.length),z=new Float32Array(f.length+1),o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=src[i]?0:INF;
    const pass=(n,get,set)=>{for(let q=0;q<n;q++)f[q]=get(q);let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s;do{s=(f[q]+q*q-f[v[k]]-v[k]*v[k])/(2*q-2*v[k])}while(s<=z[k]&&--k>=0);k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;set(q,(q-v[k])**2+f[v[k]])}};
    for(let x=0;x<w;x++)pass(h,q=>o[q*w+x],(q,d)=>{o[q*w+x]=d});for(let y=0;y<h;y++)pass(w,q=>o[y*w+q],(q,d)=>{o[y*w+q]=d});return o}
  /* ground that lies between plots, up to 26 m across, is road. Edges are followed smoothly, not in steps */
  function roads(s,put){const pts=[...s.plots,...s.open].flatMap(q=>q.p),R=13,x0=Math.min(...pts.map(p=>p[0]))-R*2,y0=Math.min(...pts.map(p=>p[1]))-R*2,X=Math.max(...pts.map(p=>p[0]))+R*2-x0,Y=Math.max(...pts.map(p=>p[1]))+R*2-y0,c=Math.max(1,Math.sqrt(X*Y/9e5)),w=Math.ceil(X/c)+1,h=Math.ceil(Y/c)+1,solid=new Uint8Array(w*h);
    const way=new Uint8Array(w*h),fill=(p,o)=>{const ys=p.map(v=>(v[1]-y0)/c);for(let y=Math.max(0,Math.ceil(Math.min(...ys)));y<=Math.min(h-1,Math.floor(Math.max(...ys)));y++){const Yy=y*c+y0,cut=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length];if(a[1]>Yy!==b[1]>Yy)cut.push((b[0]-a[0])*(Yy-a[1])/(b[1]-a[1])+a[0])});cut.sort((a,b)=>a-b);for(let i=0;i+1<cut.length;i+=2)for(let x=Math.max(0,Math.ceil((cut[i]-x0)/c));x<=Math.min(w-1,(cut[i+1]-x0)/c);x++)o[y*w+x]=1}};for(const q of[...s.plots,...s.open]){fill(q.p,solid);fill(q.p,way)}for(const p of s.ways)fill(p,way);
    const r=R/c,A=near2(way,w,h),far=new Uint8Array(w*h);for(let i=0;i<far.length;i++)far[i]=A[i]>r*r?1:0;const B=near2(far,w,h),g=i=>Math.sqrt(B[i])-r-.35,at=(x,y)=>[x*c+x0,y*c+y0];
    for(let y=0;y<h-1;y++){let run=-1;const flush=x=>{if(run>=0){put([at(run,y),at(x,y),at(x,y+1),at(run,y+1)]);run=-1}};
      for(let x=0;x<w-1;x++){const k=[y*w+x,y*w+x+1,(y+1)*w+x+1,(y+1)*w+x],v=k.map(g);if(k.every(i=>solid[i])||v.every(t=>t<=0)){flush(x);continue}if(v.every(t=>t>0)){if(run<0)run=x;continue}flush(x);
        const P=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],o=[];for(let i=0;i<4;i++){const j=(i+1)%4;if(v[i]>0)o.push(at(...P[i]));if(v[i]>0!==v[j]>0){const t=v[i]/(v[i]-v[j]);o.push(at(P[i][0]+(P[j][0]-P[i][0])*t,P[i][1]+(P[j][1]-P[i][1])*t))}}if(o.length>2)put(o)}
      flush(w-1)}}
  /* a shape cut into triangles */
  function cut(p){const q=Survey.area(p)>0?p.slice():p.slice().reverse(),o=[];let miss=0;while(q.length>3&&miss<q.length){const a=q[q.length-1],b=q[0],c=q[1],t=(c[0]-b[0])*(b[1]-a[1])-(c[1]-b[1])*(b[0]-a[0]);if(t<=0&&!q.slice(2,-1).some(v=>{const s=(m,n)=>(n[0]-m[0])*(v[1]-m[1])-(n[1]-m[1])*(v[0]-m[0]);return s(a,b)>1e-6&&s(b,c)>1e-6&&s(c,a)>1e-6})){o.push([a,b,c]);q.shift();miss=0}else{q.push(q.shift());miss++}}if(q.length===3)o.push(q);return o}

  /* ---------- 3D ---------- */
  const WALLS=['#efe6d6','#e9d9bd','#d9c3a1','#f2eee6','#dcd5c8','#e6cdb0'].map(lin),ROOFS=['#7d4333','#5c4a40','#8a5a3c','#4d5358'].map(lin),PLOT=[lin('#b79a70'),lin('#ac8f66'),lin('#c0a47b')];
  /* a stand-in home: right size, right way round, few enough shapes for a thousand of them to stay quick */
  function hut(m,p,k){const two=k%5<2&&p.w>13,w=Math.min(12.5,p.w-3),d=Math.min(10.5,p.d-8.5),z=p.d/2-5.6-d/2,h=two?6.3:3.3,wall=WALLS[k*7%6],roof=ROOFS[k*5%4],flat=k%3===0,glass=C.glass,s=k%2?1:-1;if(w<5||d<5)return;m.at(p.c,p.f);
    m.box(0,0,z,w,h,d,wall,1);if(flat){m.box(0,h,z,w+.7,.35,d+.7,C.white,1)}else m.hip(0,h,z,w+1.3,d+1.3,Math.min(w,d)*.24,roof);m.solid(0,z,w,d,h+2);
    const f=z+d/2;for(let y=1;y<h;y+=3.1)for(const x of[-.3,.3])m.box(x*w,y,f+.03,w*.2,1.35,.08,glass,5);m.box(0,0,f+.04,1.2,2.3,.1,C.door,0);
    m.box(0,0,f+1.1,w*.5,.16,2.2,C.conc,1);m.box(0,2.75,f+1.1,w*.52,.2,2.3,C.white,1);for(const x of[-1,1])m.box(x*w*.24,.16,f+2,.24,2.6,.24,C.white,1);
    m.flat(s*w*.3,(f+p.d/2+2)/2,3,p.d/2+2-f,.075,C.pave,8);m.lamp(0,f+1,5);
    if(k%3===1){const x=-s*(p.w/2-2);m.cyl(x,0,-p.d/2+2.4,.12,2.6,C.bark,10,5,.09);m.leaves(x,3.4,-p.d/2+2.4,1.5,16,1.15,lin(k%2?'#4f6b30':'#5d7a35'),.8)}}
  const wallOn=(m,q)=>{const coat=WALLS[q.n.length%3];q.p.forEach((a,i)=>{const b=q.p[(i+1)%q.p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.6||q.front&&q.front.a===a)return;m.at([(a[0]+b[0])/2,(a[1]+b[1])/2],[-(b[1]-a[1])/l,(b[0]-a[0])/l]);m.box(0,0,0,l,1.5,.16,coat,1)})};
  /* a school, a clinic or a row of shops: a plain block, marked by its name */
  const block=(m,q,k)=>{const w=Math.min(34,q.w*.62),d=Math.min(18,q.d*.42),h=/school|clinic|hospital|police|centre|center|mall/i.test(q.use||q.name)?6.8:4.2;if(w<4||d<3)return;m.at(q.c,q.f);m.box(0,0,-q.d*.08,w,h,d,WALLS[k%6],1);m.box(0,h,-q.d*.08,w+.8,.5,d+.8,C.white,1);for(let y=1;y<h-1;y+=3.2)m.box(0,y,-q.d*.08+d/2+.05,w*.86,1.5,.1,C.glass,5);m.box(0,2.9,-q.d*.08+d/2+1.2,w*.4,.2,2.4,lin('#c2703a'),1);m.solid(0,-q.d*.08,w,d,h);m.lamp(0,d/2,9)};
  function build(plan,view,near){
    const P=plan.plots,pts=[...P,...plan.open].flatMap(q=>q.p),hi=[0,1].map(i=>Math.max(...pts.map(p=>Math.abs(p[i])))),half=Math.max(60,Math.hypot(...hi)+10),m=new PlanMesh(),R=rng(11),home=()=>m.at([0,0],[0,1]),sheet=(p,y,c,mat)=>{for(const[a,b,d]of cut(p))m.tri([a[0],y,a[1]],[b[0],y,b[1]],[d[0],y,d[1]],c,mat)};
    home();m.flat(0,0,9000,9000,-.06,C.grass,4);
    const H=72,hp=(i,t)=>{const a=i/H*6.2832,r=700+half*1.25+t*300,y=t?44+30*Math.sin(i*.7)+22*Math.sin(i*1.9+1):-4;return[Math.cos(a)*r,y,Math.sin(a)*r]};for(let i=0;i<H;i++)for(const v of[hp(i,0),hp(i+1,0),hp(i+1,1),hp(i,0),hp(i+1,1),hp(i,1)]){const l=Math.hypot(v[0],v[2]);m.put(v,[-v[0]/l*.5,.86,-v[2]/l*.5],lin('#5f7440'),0)}
    roads(plan,p=>{for(let i=2;i<p.length;i++)m.tri([p[0][0],0,p[0][1]],[p[i-1][0],0,p[i-1][1]],[p[i][0],0,p[i][1]],C.earth,3)});
    const green=q=>PLAY.test(q.use||q.name)||GREEN.test(q.use||q.name),line=lin('#efe2c8'),o0=plan.plots.find(q=>q.id===near),by=q=>o0&&Math.hypot(q.c[0]-o0.c[0],q.c[1]-o0.c[1])<42;
    for(const q of plan.open)sheet(q.p,.04,q.name&&!green(q)?C.pave:lin('#62783c'),q.name&&!green(q)?8:4);
    const planned=view==='planned';P.forEach((q,k)=>{home();const grown=planned&&q.home==='planned';sheet(q.p,.05,green(q)||grown?lin('#6d7f42'):q.use?C.pave:PLOT[k%3],green(q)||grown?4:q.use?8:3);
      q.p.forEach((a,i)=>{const b=q.p[(i+1)%q.p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.1)return;m.at([(a[0]+b[0])/2,(a[1]+b[1])/2],[-(b[1]-a[1])/l,(b[0]-a[0])/l]);m.flat(0,0,l,.3,.065,line,0)})});
    /* a kerb on every side that faces a road */
    for(const q of P)for(const e of q.edges){const l=Math.max(0,e.l-.2);m.at([(e.a[0]+e.b[0])/2+e.u[0]*.55,(e.a[1]+e.b[1])/2+e.u[1]*.55],e.u);m.flat(0,0,l,.9,.03,C.conc,1)}
    for(const o of plan.islands){home();m.cyl(o.c[0],0,o.c[1],o.r,.22,lin('#62783c'),4,26);m.palm(o.c[0],o.c[1],8)}
    /* street palms, spread over the estate however large it is */
    const step=Math.max(2,Math.round(P.length/70));P.forEach((q,k)=>{if(k%step!==1||!q.front?.road)return;const e=q.front;m.at([e.a[0]*.94+e.b[0]*.06+e.u[0]*1.5,e.a[1]*.94+e.b[1]*.06+e.u[1]*1.5],e.u);m.palm(0,0,6.5+R()*2)});
    for(const q of plan.open)if(!q.name||green(q)){const X=q.p.map(v=>v[0]),Y=q.p.map(v=>v[1]),n=Math.min(40,q.a/260);home();for(let i=0;i<n;i++){const x=Math.min(...X)+R()*(Math.max(...X)-Math.min(...X)),y=Math.min(...Y)+R()*(Math.max(...Y)-Math.min(...Y)),s=2+R()*2;if(!Survey.holds(q.p,x,y))continue;m.cyl(x,0,y,.2,s,C.bark,10,5,.12);m.leaves(x,s*1.2,y,s*.85,26,1.5,lin(R()<.5?'#4f6b30':'#667a38'),.75)}}
    /* everything planned, in groups, so it can rise across the estate like a wave */
    m.rise=[];m.many=true;
    if(planned){const side=Math.max(60,half/4),g=new Map();P.forEach((q,k)=>{const i=Math.floor(q.c[0]/side)+','+Math.floor(q.c[1]/side);(g.get(i)||g.set(i,[]).get(i)).push([q,k])});
      for(const l of g.values()){const a=m.v.length,c=[0,1].map(i=>l.reduce((t,[q])=>t+q.c[i],0)/l.length);for(const[q,k]of l){if(q.home==='planned'){if(by(q)&&q.w>10&&q.d>16)homeOn(m,q,k);else{hut(m,q,k);wallOn(m,q)}}else if(PLAY.test(q.use||'')){const t=q.w>46&&q.d>28?'pitch':q.w>20&&q.d>16?'ground':'';if(t){m.at(q.c,q.f);Things.draw(m,t)}}else if(BUILT.test(q.use||''))block(m,q,k)}if(m.v.length>a)m.rise.push([a/10,m.v.length/10,c])}}
    home();for(let i=0;i<110;i++){const a=R()*6.2832,q=Math.pow(R(),1.5)*360,x=Math.cos(a)*(hi[0]+26+q),z=Math.sin(a)*(hi[1]+26+q),s=3+R()*3;if([...P,...plan.open].some(o=>Math.hypot(o.p[0][0]-x,o.p[0][1]-z)<45))continue;m.cyl(x,0,z,.25,s,C.bark,10,5,.15);m.leaves(x,s*1.2,z,s*.9,40,1.5,lin(R()<.5?'#4f6b30':'#667a38'),.72)}
    const at=lookup(plan);return{mesh:m,rise:m.rise,plan,half,span:hi,offer:P.find(q=>q.id===plan.offer),solids:m.solids,lamps:m.lamps,cruise:24,at,ground:P.filter(q=>q.home==='planned').length}}
  /* which plot a line of sight lands on: roofs first, then the ground */
  function seen(w,p,d){if(d[1]>-.02)return null;for(const y of[4,2,0]){const t=(y-p[1])/d[1];if(t<0)continue;const x=p[0]+d[0]*t,z=p[2]+d[2]*t,o=w.at(x,z);if(o?.plot&&(!y||Math.abs(x-o.q.c[0])+Math.abs(z-o.q.c[1])<9))return o.q}return null}
  /* status colours, and the plot somebody chose, drawn along the true edges */
  function outline(plan,o,wide=1){const m=new PlanMesh(),ring=(q,e,y,c)=>q.p.forEach((a,i)=>{const b=q.p[(i+1)%q.p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.1)return;m.at([(a[0]+b[0])/2,(a[1]+b[1])/2],[-(b[1]-a[1])/l,(b[0]-a[0])/l]);m.flat(0,0,l+e*.8,e,y,c,0)});for(const q of plan.plots)if(q.sale)ring(q,1,1.6,lin(SALE[q.sale]));if(o)ring(o,Math.max(1.1,1.7*wide),1.65,lin('#ffc15a'));return m}

  /* ---------- from above ---------- */
  function Map2(cv,on){const g=cv.getContext('2d'),E={site:null,sel:null,mark:null,x:0,y:0,k:1};let W=0,H=0,shapes=[],find=null,moved=false,ptr=new Map(),was=0;
    E.set=s=>{E.site=s;shapes=[...s.plots,...s.open].map(q=>{const p=new Path2D();q.p.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath();const c=Survey.centre(q.p);return{q,p,c:Survey.holds(q.p,...c)?c:q.p[0],r:Math.sqrt(q.a)}});find=lookup(s);E.fit()};
    E.fit=()=>{if(!E.site||!W)return;const p=[...E.site.plots,...E.site.open].flatMap(q=>q.p),x=p.map(v=>v[0]),y=p.map(v=>v[1]),a=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];E.k=Math.min((W-36)/(a[2]-a[0]),(H-96)/(a[3]-a[1]));E.x=(a[0]+a[2])/2;E.y=(a[1]+a[3])/2+24/E.k;E.least=E.k*.7;E.draw()};
    E.resize=()=>{const r=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(!w||w===W&&h===H)return;const first=!W;W=w;H=h;cv.width=w*r;cv.height=h*r;g.setTransform(r,0,0,r,0,0);E.r=r;first?E.fit():E.draw()};
    E.zoom=(f,x=W/2,y=H/2)=>{const k=Math.max(E.least||.01,Math.min(14,E.k*f)),X=(x-W/2)/E.k+E.x,Y=(y-H/2)/E.k+E.y;E.x=X-(x-W/2)/k;E.y=Y-(y-H/2)/k;E.k=k;E.draw()};
    /* bring one plot to the middle, close enough to read, without jumping */
    E.go=(c,a=400)=>{const x0=E.x,y0=E.y,k0=E.k,k1=Math.max(E.k,Math.min(Math.min(W,H)*.2/Math.sqrt(a),9)),t0=performance.now(),me=E.trip={},ms=matchMedia('(prefers-reduced-motion:reduce)').matches?1:420;const step=()=>{if(E.trip!==me)return;const t=Math.min(1,(performance.now()-t0)/ms),e=1-(1-t)**3;E.x=x0+(c[0]-x0)*e;E.y=y0+(c[1]-y0)*e;E.k=k0+(k1-k0)*e;E.draw();if(t<1)requestAnimationFrame(step)};step()};
    let asked=false;E.draw=()=>{if(asked)return;asked=true;requestAnimationFrame(()=>{asked=false;paint()})};
    function paint(){if(!E.site||!W)return;const r=E.r,k=E.k;g.setTransform(r,0,0,r,0,0);g.fillStyle='#e9e2cf';g.fillRect(0,0,W,H);g.setTransform(r*k,0,0,r*k,r*(W/2-E.x*k),r*(H/2-E.y*k));g.lineJoin='round';
      for(const{q,p}of shapes){const land=!q.id;g.fillStyle=q.sale?{open:'#9fdcd2',held:'#ffc2a8',sold:'#b9bcc6'}[q.sale]:q.use||land&&q.name?'#c9dbe8':land?'#cfdcb5':q.n?'#fffaf2':'#f1e6d3';g.fill(p);g.strokeStyle=q.n||land?'#7c6a58':'#b09a80';g.lineWidth=Math.min(1.3/k,.9);g.stroke(p)}
      for(const o of E.site.islands){g.fillStyle='#8fa964';g.beginPath();g.arc(...o.c,o.r,0,7);g.fill()}
      const l=E.mark;if(l){g.fillStyle='#ffb02e99';g.strokeStyle='#8a4b00';g.lineWidth=2.2/k;for(const{q,p}of shapes)if(l.has(q.id)){g.fill(p);g.stroke(p)}}
      const s=shapes.find(o=>o.q.id&&o.q.id===E.sel);if(s){g.strokeStyle='#0b5fff';g.lineWidth=4/k;g.stroke(s.p);g.fillStyle='#0b5fff22';g.fill(s.p)}
      g.setTransform(r,0,0,r,0,0);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1b1410';
      for(const{q,c,r:size}of shapes){const X=(c[0]-E.x)*k+W/2,Y=(c[1]-E.y)*k+H/2;if(X<-60||Y<-40||X>W+60||Y>H+40)continue;const px=size*k,t=q.id?q.n.replace(/^(\S+), .*, (\S+)$/,'$1–$2'):'',name=q.use||q.name;
        if(t&&px>23){g.font=`700 ${Math.min(17,Math.max(10,px*.3))}px Figtree,sans-serif`;if(g.measureText(t).width<px*1.15)g.fillText(t,X,Y-(name&&px>52?8:0))}
        if(name&&px>(t?52:34)){g.font='600 12px Figtree,sans-serif';if(g.measureText(name).width<px*1.3)g.fillText(name,X,Y+(t?9:0))}}
      for(const[t,x,y]of E.pins||[]){const X=(x-E.x)*k+W/2,Y=(y-E.y)*k+H/2;g.font='700 13px Figtree,sans-serif';const w=g.measureText(t).width+14;g.fillStyle='#8a4b00';g.beginPath();g.roundRect(X-w/2,Y-12,w,24,8);g.fill();g.fillStyle='#fff';g.fillText(t,X,Y+1)}
      on.drawn?.()}
    const at=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},real=([x,y])=>[(x-W/2)/E.k+E.x,(y-H/2)/E.k+E.y];
    cv.addEventListener('pointerdown',e=>{if(e.button)return;E.trip=null;try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,at(e));if(ptr.size===1)moved=false;else{moved=true;const[a,b]=[...ptr.values()];was=Math.hypot(a[0]-b[0],a[1]-b[1])}});
    cv.addEventListener('pointermove',e=>{const p=at(e);if(!ptr.has(e.pointerId)){if(e.pointerType==='mouse')cv.style.cursor=find&&find(...real(p))?.plot?'pointer':'grab';return}const o=ptr.get(e.pointerId),dx=p[0]-o[0],dy=p[1]-o[1];if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;ptr.set(e.pointerId,p);const n=ptr.size;E.x-=dx/E.k/n;E.y-=dy/E.k/n;if(n===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(was>10)E.zoom(d/was,(a[0]+b[0])/2,(a[1]+b[1])/2);was=d}cv.style.cursor='grabbing';E.draw()});
    const up=e=>{if(!ptr.delete(e.pointerId))return;if(e.type==='pointerup'&&!moved&&!ptr.size){const o=find?.(...real(at(e)));on.pick(o?.plot?o.q.id:null)}cv.style.cursor=''};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('wheel',e=>{e.preventDefault();E.trip=null;E.zoom(Math.exp(-e.deltaY*.0016),...at(e))},{passive:false});
    cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(d){e.preventDefault();E.x+=d[0]/E.k;E.y+=d[1]/E.k;E.draw()}else if(e.key==='+'||e.key==='=')E.zoom(1.4);else if(e.key==='-')E.zoom(1/1.4)});
    return E}

  /* ---------- what to look at again, in plain words ---------- */
  const many=(n,w)=>`${n.toLocaleString('en')} ${n===1?w:w+'s'}`,some=(l,n=8)=>l.length>n?`${l.slice(0,n).join(', ')} and ${l.length-n} more`:l.length>1?`${l.slice(0,-1).join(', ')} and ${l.at(-1)}`:String(l[0]??'');
  const spans=l=>{const o=[];for(const n of l){const e=o.at(-1);if(e&&e[1]===n-1)e[1]=n;else o.push([n,n])}return o.map(([a,b])=>a===b?String(a):b===a+1?`${a}, ${b}`:`${a} to ${b}`)};
  function notes(s){const by=new Map(s.plots.map(q=>[q.id,q])),o=[];for(const c of s.checks){let q=c.ids.map(i=>by.get(i)).filter(Boolean);if(c.k==='blank')q=q.filter(x=>!x.n);if(c.k==='twice'){const n=new Map();for(const x of s.plots)for(const t of x.n.split(', '))if(t)n.set(t,(n.get(t)||0)+1);q=q.filter(x=>x.n.split(', ').some(t=>n.get(t)>1))}if(c.k==='area')q=q.filter(x=>x.said);if(!q.length&&!c.at&&!c.list)continue;const ns=q.map(x=>x.n||'?');
      const t={drawn:[`${many(q.length,'plot')} had a gap in the outline`,`A line is missing on the plan. We closed it straight across: ${some(ns)}.`],lost:[`${many(c.at?.length||0,'number')} without a plot`,`No closed shape was found around ${some((c.at||[]).map(a=>a[0]))}.`],area:[`${many(q.length,'written area')} ${q.length===1?'doesn’t':'don’t'} match the lines`,q.slice(0,4).map(x=>`Plot ${x.n}: the plan says ${x.said}, the lines measure ${acres(x.a)} acres.`).join(' ')],shared:[`${many(q.length,'shape')} with more than one number`,`No line divides them: ${some(ns,3)}.`],twice:[`${q.length===2?'A number is':'Some numbers are'} used twice`,`Look at ${some([...new Set(ns)])}.`],blank:[`${many(q.length,'plot')} with no number`,'They’re drawn on the plan, but nothing is written in them.'],missing:[`${c.list?.length>=60?'60 or more numbers are':c.list?.length===1?'1 number is':many(c.list?.length||0,'number')+' are'} missed out`,`The plan jumps over ${some(spans(c.list||[]),6)}.`]}[c.k];o.push({k:c.k,title:t[0],text:t[1],ids:q.map(x=>x.id),at:c.at||[]})}return o}
  const table=s=>{const cell=v=>/[",\n]/.test(v=String(v??''))?`"${v.replace(/"/g,'""')}"`:/^[=+@-]/.test(v)?"'"+v:v,w=notes(s),say={open:'Available',held:'Reserved',sold:'Sold'};return'\ufeff'+[['Plot','Use','Size in feet','Square metres','Acres','Acres on the plan','Status','Look at again'],...s.plots.map(q=>[q.n||'No number',q.use||'',size(q),q.a.toFixed(1),acres(q.a),q.said||'',say[q.sale]||'',w.filter(n=>n.ids.includes(q.id)).map(n=>({drawn:'Outline had a gap',area:'Written area differs',shared:'More than one number',twice:'Number used twice',blank:'No number'}[n.k])).filter(Boolean).join('; ')])].map(r=>r.map(cell).join(',')).join('\r\n')};
  /* how many of each usual size, to the nearest 5 ft */
  const sizes=s=>{const h=new Map();for(const q of s.plots){const b=Survey.box(q.p);if(q.a/(b.w*b.d)<.9)continue;const k=[b.w,b.d].map(v=>Math.round(v/Survey.FT/5)*5).sort((x,y)=>x-y).join(' × ')+' ft';h.set(k,(h.get(k)||0)+1)}return[...h].sort((a,b)=>b[1]-a[1])};
  return{read,plan,build,seen,outline,Map2,notes,table,sizes,size,area,acres,plotName,lookup,many}})();
if(typeof module!=='undefined')module.exports=Site;
