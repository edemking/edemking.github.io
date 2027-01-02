/* settlement.js: everything that stands on a surveyed estate more than once. Each home, tree, car and shared place is built a single time, in full and in a light copy,
   and the renderer then draws it wherever it is needed: in full near the camera, light further away. That is what lets a thousand real homes stay quick.
   A kind is {hi,lo,r}: two triangle lists and how far it reaches. An item is [kind, x, z, fx, fz, size, group, tier]. Tier 0 is the plain version: homes, walls, drives and a few trees. Tier 1 is only there in high definition: gardens, pools, cars, people and the life of the street. */
const Settlement=(()=>{
  /* the same shape with its small parts left out. Leaves are thinned and grown, so a tree stays a tree */
  function lite(v,least=.25){const o=[];let leaf=0;for(let k=0;k<v.length;k+=30){const mt=Math.floor(v[k+9]);if(mt===6||mt===11){const n=leaf++;if((n>>1)%7)continue;const c=[0,1,2].map(j=>(v[k+j]+v[k+10+j]+v[k+20+j])/3);for(let q=0;q<30;q+=10)for(let j=0;j<10;j++)o.push(j<3?c[j]+(v[k+q+j]-c[j])*2.5:v[k+q+j]);continue}
      const u=[0,1,2].map(j=>v[k+10+j]-v[k+j]),w=[0,1,2].map(j=>v[k+20+j]-v[k+j]);if(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2>=least)for(let j=0;j<30;j++)o.push(v[k+j])}return o}
  const made=new Map();
  const make=(key,f,low,least)=>{let k=made.get(key);if(k)return k;const m=new PlanMesh();f(m);let r=1;for(let i=0;i<m.v.length;i+=10)r=Math.max(r,Math.hypot(m.v[i],m.v[i+1],m.v[i+2]));let l;if(low){l=new PlanMesh();low(l);l=l.v}else l=lite(m.v,least);k={key,hi:new Float32Array(m.v),lo:new Float32Array(l),r,solids:m.solids,lamps:m.lamps};made.set(key,k);return k};

  /* ---------- homes ---------- */
  /* three sizes, so a home fits its plot and is never squeezed. Every one is a real design from the home designer */
  const own=(w,d,floors,look)=>({w,d,floors,look});
  const MID=[own(8.8,9,2,{roof:'hip',tone:'char',with:['porch','garage','balcony']}),own(8.7,9,1,{roof:'gable',tone:'red',wall:'cream',with:['porch','garage']}),own(8.4,8.8,2,{win:'tall',with:['porch','balcony','solar']}),own(8.8,9,1,{shape:'ell',roof:'hip',tone:'green',win:'tall',with:['porch']}),own(8.6,8.8,2,{roof:'gable',tone:'blue',wall:'sand',trim:'white',with:['porch','garage']})];
  const TINY=[own(6.4,7.2,2,{roof:'gable',tone:'red',with:['porch','balcony']}),own(6.4,7.2,1,{roof:'hip',tone:'brown',wall:'sand',with:['porch']}),own(6.2,7,2,{win:'tall',wall:'sage',with:['porch','solar']})];
  const SHADES=[{},{wall:'sand',tone:'blue'},{wall:'white',tone:'red',trim:'pale'},{wall:'clay',tone:'brown',trim:'white'},{wall:'cream',tone:'green'},{wall:'sage',tone:'char',trim:'pale'}];
  const styles=[...HOMES.map((H,i)=>{const q=H.ready;return q?{id:'H'+i,...q,name:H.name,zb:-q.d/2,zf:q.d/2}:{id:'H'+i,home:H,name:H.name,w:12,zb:-4.5,zf:5.6}}),...MID.map((q,i)=>({id:'M'+i,...q,zb:-q.d/2,zf:q.d/2})),...TINY.map((q,i)=>({id:'T'+i,...q,zb:-q.d/2,zf:q.d/2}))];
  for(const s of styles){if(s.home){s.door=s.home.door;s.drive=3.95;s.top=s.home.top}else{const a=[s.w,s.d,s.floors,s.look];s.door=Design.door(...a);s.drive=Design.garage(...a)?.[0]??null;s.top=Design.top(...a)}s.need=[s.w+1.5,s.zf-s.zb+4.4]}
  const fits=(i,q)=>{const s=styles[i];return!!s&&q.w>=s.need[0]&&q.d>=s.need[1]},LARGE=HOMES.map((_,i)=>i).filter(i=>i!==7),M0=HOMES.length,MIDS=[...MID.keys()].map(i=>M0+i).concat(7),TINYS=[...TINY.keys()].map(i=>M0+MID.length+i);
  /* the design somebody chose, or one that fits, so neighbours differ and a street still looks the same tomorrow */
  const choose=(q,k)=>{if(q.style!==undefined&&fits(q.style,q))return{i:q.style,shade:0};const h=(k*2654435761>>>0)%9973;for(const l of[h%5?LARGE:MIDS,MIDS,TINYS]){const f=l.filter(i=>fits(i,q));if(f.length)return{i:f[(k+(h>>3))%f.length],shade:(h>>2)%SHADES.length}}return null};
  const kind=(i,shade)=>{const s=styles[i];return make(s.id+'/'+shade,m=>{const look={...s.look,...SHADES[shade]};if(s.home){if(shade)m.paint=Design.paint(look,'floor');s.home.build(m);m.paint=null}else{m.paint=Design.paint(look,'floor');Design.build(m,s.w,s.d,s.floors,look);m.paint=null}})};
  /* where a home stands on its plot: a front garden first, then whatever depth is left behind it */
  const stand=(q,k)=>{const c=choose(q,k);if(!c)return null;const s=styles[c.i],free=q.d-(s.zf-s.zb),front=Math.min(6.4,Math.max(3.2,free-1.2)),z=q.d/2-front-s.zf,x=q.w>s.w+7?-(q.w-s.w)*.12:0;return{...c,s,x,z,drive:x+(s.drive??Math.min(q.w/2-2.2-x,s.w*.3)),back:q.d/2-front-(s.zf-s.zb)+q.d/2}};

  /* ---------- what grows and stands beside them ---------- */
  /* a lumpy green shape inside the leaves, so a tree reads as full from any distance and needs few leaves */
  const OCT=(()=>{const v=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],o=[],n=p=>{const l=Math.hypot(...p);return p.map(q=>q/l)},mid=(a,b)=>n(a.map((q,i)=>q+b[i]));for(const a of[0,1])for(const b of[2,3])for(const c of[4,5]){const[A,B,D]=[v[a],v[b],v[c]],p=mid(A,B),q=mid(B,D),r=mid(A,D);o.push([A,p,r],[p,B,q],[r,q,D],[p,q,r])}return o})();
  const lump=(m,x,y,z,r,c,sq=.78)=>{const k=new Map(),far=p=>{const i=p.map(v=>v.toFixed(2)).join();return k.get(i)??k.set(i,.82+m.r()*.34).get(i)};for(const t of OCT)for(const p of t){const f=far(p)*r,g=(.5+.5*(p[1]*.5+.5))*(.85+(f/r-.82)*.7);m.put([x+p[0]*f,y+p[1]*f*sq,z+p[2]*f],[p[0]*.9,p[1]*.9+.25,p[2]*.9],c.map(v=>v*g),6)}};
  const T=(key,h,r,c)=>()=>make(key,m=>{for(let i=0;i<4;i++){const a=i*2.1,q=i?r*.46:0;lump(m,Math.cos(a)*q,h*(.74+(i%2)*.1),Math.sin(a)*q,r*(i?.4:.5),lin(c).map(v=>v*.55))}m.tree(0,0,h,r,460,lin(c))},m=>{m.cyl(0,0,0,.2,h*.6,C.bark,10,3,.12);lump(m,0,h*.82,0,r*1.02,lin(c));m.leaves(0,h*.84,0,r*1.08,7,r*.3,lin(c),.8)});
  const KIT={oak:T('oak',5.2,1.9,'#4c8a2c'),mango:T('mango',6.2,2.5,'#3f7427'),flame:T('flame',5.6,2.5,'#e0431a'),rosy:T('rosy',3.6,1.35,'#cf2f86'),gold:T('gold',4.8,1.8,'#e6a71f'),
    palm:()=>make('palm',m=>m.palm(0,0,7.2),m=>{m.cyl(0,0,0,.18,7.2,C.trunk,10,4,.12);for(let i=0;i<9;i++){const a=i*.698+.2,c=Math.cos(a),s=Math.sin(a),g=lin(i%2?'#5f8f2c':'#7aa23a');for(const[p,q]of[[0,.55],[.55,1]]){const P=t=>[c*3.5*t,7.3+1.3*t-2.6*t*t,s*3.5*t],A=P(p),B=P(q),w=p?.1:.62;for(const v of[[A[0]-s*.5,A[1]-.1,A[2]+c*.5],[A[0]+s*.5,A[1]-.1,A[2]-c*.5],[B[0]+s*w,B[1],B[2]-c*w]])m.put(v,[0,1,0],g,6.5)}}}),
    bush:()=>make('bush',m=>{m.leaves(0,.5,0,.62,70,.16,lin('#4f8a30'),.8);m.leaves(0,.66,0,.66,34,.13,lin('#e0458f'),.8)},m=>lump(m,0,.5,0,.72,lin('#5c9138'),.8)),
    flowers:()=>make('flowers',m=>{m.box(0,0,0,3.2,.14,.9,NEW.soil,0);for(let i=0;i<26;i++)m.leaves((m.r()-.5)*2.9,.3,(m.r()-.5)*.7,.13,3,.12,[lin('#ffbf2e'),lin('#e23b5a'),lin('#f6f1e6'),lin('#4f8a30')][i%4],.8)},m=>m.box(0,0,0,3.2,.32,.9,lin('#b0653a'),0)),
    lamp:()=>make('lamp',m=>{m.cyl(0,0,0,.08,5.4,NEW.char,7,8,.05);m.box(0,5.35,.6,.12,.08,1.4,NEW.char,7);m.box(0,5.26,1.05,.28,.09,.6,NEW.lamp,19)},m=>{m.box(0,0,0,.12,5.4,.12,NEW.char,7);m.box(0,5.26,.9,.3,.12,.8,NEW.lamp,19)}),
    bench:()=>make('bench',m=>{m.box(0,.4,0,1.7,.08,.45,NEW.timber,15);m.box(0,.48,-.2,1.7,.45,.06,NEW.timber,15);for(const a of[-1,1])m.box(a*.65,0,0,.08,.4,.4,NEW.char,7)}),
    pool:()=>make('pool',m=>Things.draw(m,'pool')),play:()=>make('play',m=>Things.draw(m,'play')),hut:()=>make('hut',m=>Things.draw(m,'hut'))};
  /* a clipped hedge, in a few lengths so a whole side needs only one or two */
  const HEDGE=[4,8,14,20],trim=lin('#3f7a2b');for(const l of HEDGE)KIT['hedge'+l]=()=>make('hedge'+l,m=>{m.box(0,0,0,l,.95,.62,trim,6);for(let i=0;i<l*26;i++)m.leaves((m.r()-.5)*l,.35+m.r()*.62,(m.r()-.5)*.6,.12,1,.11,lin(i%9?'#56942f':'#7db34a'),.9)},m=>m.box(0,0,0,l,1,.68,lin('#4c8a30'),6));
  /* bougainvillea, which looks over the front wall */
  ['#d62f8c','#f0642e','#f4f0ea'].forEach((c,i)=>KIT['bloom'+i]=()=>make('bloom'+i,m=>{for(let j=0;j<3;j++)m.soft(-1.35+j*1.35,.25,0,1.3,1.05+j%2*.12,.9,lin('#3a7029'),6,.8,7);for(let j=0;j<170;j++)m.leaves((m.r()-.5)*4,.4+m.r()*1.5,(m.r()-.5)*.9,.14,1,.12,lin(j%5<3?c:'#4f8a30'),.9)},m=>m.soft(0,0,0,3.9,1.6,.9,lin(c).map((v,k)=>v*.6+lin('#4f8a30')[k]*.4),6,.85,5)));
  /* somebody out walking, so the size of everything else is easy to read */
  const SHIRTS=['#e23b5a','#2566c8','#ffb52e','#f6ead2','#35a04a'];SHIRTS.forEach((c,i)=>KIT['person'+i]=()=>make('person'+i,m=>{const skin=lin('#5a3825'),s=lin(c),t=lin(i%2?'#27303f':'#8d7a5c');m.cyl(-.1,0,.1,.075,.84,t,13,7,.1);m.cyl(.1,0,-.1,.075,.84,t,13,7,.1);m.soft(0,.78,0,.44,.66,.28,s,13,.6,7);m.cyl(-.27,.8,-.06,.045,.58,skin,13,6,.055);m.cyl(.27,.8,.06,.045,.58,skin,13,6,.055);m.cyl(0,1.4,0,.06,.1,skin,13,6);m.soft(0,1.46,0,.22,.27,.23,skin,13,1,7)},m=>{m.box(0,0,0,.3,.85,.24,lin('#27303f'),0);m.box(0,.85,0,.46,.6,.28,lin(c),0);m.box(0,1.47,0,.2,.24,.2,lin('#5a3825'),0)}));
  KIT.dash=()=>make('dash',m=>m.flat(0,0,.16,2.6,.036,lin('#f3ead6'),0),null,.01);
  KIT.shade=()=>make('shade',m=>{m.cyl(0,0,0,.035,2.3,C.white,7,7);m.hip(0,2.1,0,2.5,2.5,.55,lin('#e2543b'));m.cyl(0,.68,0,.5,.05,C.white,15,12);for(const a of[-1,1])m.box(a*.85,.42,0,.5,.07,.5,lin('#f6ead2'),15);for(const a of[-1,1])m.box(a*1.08,.42,0,.06,.5,.5,lin('#f6ead2'),15)});
  const CARS=['#e9ebee','#c62f22','#2a2e35','#2c74b8','#b9bec6','#e0a11e'];CARS.forEach((c,i)=>KIT['car'+i]=()=>make('car'+i,m=>Places.car(m,0,0,lin(c)),null,.3));
  /* a building needs some room to look like itself. On a smaller plot the whole of it is drawn smaller, so it never spills over the edge */
  const ROOM={fire:[18,18],shop:[6,8],green:[1,1]},place=(k,w,d)=>{w=Math.max(4,Math.floor(w));d=Math.max(4,Math.floor(d));const[a,b]=ROOM[k]||[13,15],f=Math.min(1,w/a,d/b);return make(`${k}/${w}x${d}`,m=>{Places.draw(m,k,w/f,d/f);if(f<1){for(let i=0;i<m.v.length;i+=10)for(const j of[0,1,2])m.v[i+j]*=f;for(const s of m.solids){s.c=s.c.map(v=>v*f);s.w*=f;s.d*=f;s.top*=f;s.from*=f}m.lamps.forEach(l=>{l[0]*=f;l[1]*=f;l[2]*=f})}},null,.3)};

  /* gathers items for one estate. Lamps and solids are passed on to the world, in its own metres */
  function gather(world){const kinds=[],at=new Map(),items=[];return{kinds,items,add(k,x,z,f=[0,1],s=1,group=-1,tier=0,light=true){let i=at.get(k);if(i===undefined){i=kinds.push(k)-1;at.set(k,i)}items.push([i,x,z,f[0],f[1],s,group,tier]);
      if(!tier&&(k.solids.length||k.lamps.length)){const W=(a,b)=>[x+(a*f[1]+b*f[0])*s,z+(-a*f[0]+b*f[1])*s];for(const o of k.solids)world.solids.push({c:W(...o.c),f:[o.f[0]*f[1]+o.f[1]*f[0],-o.f[0]*f[0]+o.f[1]*f[1]],w:o.w*s,d:o.d*s,top:o.top*s,from:o.from*s});if(light)for(const[a,b,r,up]of k.lamps)world.lamps.push([...W(a,b),r*s,up])}}}}
  return{styles,fits,stand,kind,KIT,CARS,SHIRTS,HEDGE,place,gather,lite,MOST:HOMES.length}})();
if(typeof module!=='undefined')module.exports=Settlement;
