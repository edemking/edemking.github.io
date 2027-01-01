/* things.js: what can be placed besides roads, plots and homes, its real size, its rules and its shape in 3D.
   PLOT things go around one home and are kept on its plot: items:[{type,x,z,turn}], in the plot's own metres, like the home itself.
   A pool also has pool:{shape,w,d}, the water's own shape and size. Without it, it is the one size pools used to be.
   ESTATE things are shared places and sit in plan.marks: {type,c,turn,built,phase?}. The tank and the big tree are only {type,c} and are always there.
   Links store a thing by its place in these lists, so only ever add to the end.
   Every shape is drawn around its own middle with its front towards +z, and stays inside w × d. */
const Things=(()=>{
  const col=Object.fromEntries(Object.entries({sea:'#1f7f8c',red:'#c8412b',sun:'#e3a92f',blue:'#2c6c98',leaf:'#4f8a52',straw:'#b18c4c',sand:'#c9ab7c',line:'#f1eee4',clay:'#a4523a',green:'#3c6a5c',turf:'#4f7a33',turf2:'#5b8a3b',cloth:'#efe6d2'}).map(([k,v])=>[k,lin(v)])),N=NEW;
  MAT.water=21;
  /* parts shared by several */
  const slab=(m,x0,x1,z0,z1,y=.14,c=N.slab,mt=18)=>m.box((x0+x1)/2,0,(z0+z1)/2,x1-x0,y,z1-z0,c,mt);
  const tree=(m,x,z,h,r,n=170)=>{m.tree(x,z,h,r,n,lin('#4f7a30'));m.solid(x,z,.8,.8,h*.6);m.solid(x,z,r*2.4,r*2.4,h*1.5,h*.5)};
  const bench=(m,x,z,along=true)=>{const w=along?1.7:.45,d=along?.45:1.7;m.box(x,.38,z,w,.09,d,N.timber,15);for(const s of[-1,1])m.box(x+(along?s*.6:0),0,z+(along?0:s*.6),along?.1:.38,.38,along?.38:.1,N.char,16);m.solid(x,z,w,d,.6)};
  const post=(m,x,z,h=3.6,reach=5)=>{m.cyl(x,0,z,.05,h,N.char,7,8);m.box(x,h,z,.42,.1,.42,N.char,7);m.box(x,h-.05,z,.32,.05,.32,N.lamp,19);m.lamp(x,z,reach);m.solid(x,z,.3,.3,h)};
  const flood=(m,x,z,h,to)=>{m.cyl(x,0,z,.11,h,N.grey,7,8,.07);m.box(x,h,z,1.5,.5,.22,N.char,7);m.box(x,h+.07,z+to*.13,1.3,.34,.05,N.lamp,19);m.lamp(x,z+to*5,10);m.solid(x,z,.5,.5,h)};
  const water=(m,x0,x1,z0,z1)=>{m.flat((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.06,col.sea,MAT.water);for(const[a,b,c,d]of[[x0-.28,x1+.28,z0-.28,z0],[x0-.28,x1+.28,z1,z1+.28],[x0-.28,x0,z0,z1],[x1,x1+.28,z0,z1]])m.box((a+b)/2,.1,(c+d)/2,b-a,.1,d-c,N.white,16);m.solid((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.5);m.lamp((x0+x1)/2,(z0+z1)/2,Math.min(x1-x0,z1-z0)*.8)};
  const ladder=(m,x,z)=>{for(const s of[-1,1]){m.box(x+s*.24,.14,z,.05,.85,.05,N.grey,7);m.box(x+s*.24,.94,z+.25,.05,.05,.55,N.grey,7)}};
  /* a sun bed with its head away from the water. way is where the water is: +1 or -1 along z */
  const lounger=(m,x,z,way)=>{const P=l=>l.map(([a,y])=>[a*way,y+.14]);m.extrude(x,z,1,P([[.95,.3],[-.35,.3],[-.35,.4],[.95,.4]]),.62,col.cloth,13);m.extrude(x,z,1,P([[-.33,.3],[-.95,.78],[-.89,.87],[-.3,.4]]),.62,col.cloth,13);for(const a of[-.25,.25])for(const b of[-.3,.75])m.box(x+a,.14,z+b*way,.05,.3,.05,N.timber,10);m.solid(x,z,.7,1.9,.6)};
  const parasol=(m,x,z,r,c)=>{m.cyl(x,.1,z,.04,2.3,N.timber,10,6);m.cyl(x,2.15,z,r,.5,c,13,12,.04);m.solid(x,z,.3,.3,2.2)};
  const lean=(m,x,z,h,c)=>{for(const s of[-1,1])m.cyl(x,0,z+s*.75,.05,h,c,7,8,.05,0,-s*.75)};
  const swings=(m,x0,x1,z,n,h,c)=>{lean(m,x0,z,h,c);lean(m,x1,z,h,c);m.box((x0+x1)/2,h-.05,z,x1-x0+.15,.1,.1,c,7);const g=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+g*(i+.5);for(const s of[-1,1])m.box(x+s*.22,.5,z,.02,h-.5,.02,N.grey,7);m.box(x,.45,z,.5,.05,.22,N.char,7)}m.solid((x0+x1)/2,z,x1-x0+.3,1.6,h)};
  const slide=(m,x,z,h,c,L=h*1.7)=>{m.extrude(x,z,1,[[0,h-.04],[L*.85,.28],[L,.24],[L,.3],[L*.85,.36],[0,h+.04]],.52,c,7);for(const s of[-1,1])m.extrude(x+s*.28,z,1,[[0,h-.06],[L*.85,.24],[L,.22],[L,.44],[L*.85,.52],[0,h+.24]],.05,c,7);m.solid(x,z+L/2,.7,L,h)};
  const deck=(m,x,z,h,c,roof)=>{m.box(x,h-.1,z,1.5,.1,1.5,N.timber,15);for(const a of[-1,1])for(const b of[-1,1])m.box(x+a*.7,0,z+b*.7,.11,roof?h+1.9:h+.9,.11,c,7);for(const s of[-1,1])for(const y of[.35,.8])m.box(x+s*.7,h+y,z,.05,.05,1.4,c,7);for(const y of[.35,.8])m.box(x,h+y,z-.7,1.4,.05,.05,c,7);if(roof)m.hip(x,h+1.9,z,1.9,1.9,.75,roof);m.solid(x,z,1.6,1.6,h+2.4)};
  const rungs=(m,x,z,h,c)=>{for(const s of[-1,1])m.box(x+s*.25,0,z,.05,h+.5,.05,c,7);for(let y=.3;y<h;y+=.3)m.box(x,y,z,.5,.045,.045,N.grey,7)};
  /* painted lines on a court or a pitch */
  const line=(m,x0,x1,z0,z1,y)=>m.flat((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y,col.line,0),frame=(m,x0,x1,z0,z1,y,e=.1)=>{line(m,x0,x1,z0,z0+e,y);line(m,x0,x1,z1-e,z1,y);line(m,x0,x0+e,z0,z1,y);line(m,x1-e,x1,z0,z1,y)};
  const round=(m,x,z,r,y,from=0,to=6.2832,e=.1)=>{const n=28;for(let i=0;i<n;i++){const P=(k,q)=>{const a=from+(to-from)*k/n;return[x+Math.cos(a)*q,y,z+Math.sin(a)*q]};m.quad(P(i,r-e),P(i+1,r-e),P(i+1,r),P(i,r),col.line,0)}};

  /* ---------- pools of any shape ---------- */
  /* the deck is 1 m each side, .8 m in front and 1.8 m behind, where the sun beds go */
  const SHAPES={rect:'Straight',round:'Oval',bean:'Curved',ell:'L shape'},POOL={w:[2.5,15],d:[2,8]},apron=q=>({w:q.w+2,d:q.d+2.6}),CZ=.5;
  /* the edge of the water, and a point inside it that can see all of that edge */
  const edge=q=>{const x=q.w/2,z=q.d/2,n=56;if(q.shape==='rect')return{c:[0,0],l:[[-x,-z],[x,-z],[x,z],[-x,z]]};if(q.shape==='ell')return{c:[-x/2,-z/2],l:[[-x,-z],[x,-z],[x,0],[0,0],[0,z],[-x,z]]};
    return{c:[0,0],l:Array.from({length:n},(_,i)=>{const a=i/n*6.2832,g=q.shape==='bean'?1-.3*Math.exp(-(((a-1.5708)/.62)**2)):1;return[Math.cos(a)*x*(q.shape==='bean'?1-.1*Math.sin(a):1)*(g+(1-g)*.6),Math.sin(a)*z*g]}).map(p=>[Math.max(-x,Math.min(x,p[0])),p[1]])}};
  const shaped=(m,q)=>{const D=apron(q),{c,l}=edge(q),o=[c[0],c[1]+CZ],far=[[-D.w/2,-D.d/2],[D.w/2,-D.d/2],[D.w/2,D.d/2],[-D.w/2,D.d/2]],rim=l.map(([x,z])=>[x,z+CZ]),X=q.w/2+.28,Z=q.d/2+.28,lip=(q.shape==='rect'?[[-X,-Z],[X,-Z],[X,Z],[-X,Z]]:q.shape==='ell'?[[-X,-Z],[X,-Z],[X,.28],[.28,.28],[.28,Z],[-X,Z]]:null)?.map(([x,z])=>[x,z+CZ]);
    /* how far a line from the middle goes before it meets an edge */
    const reach=(a,poly)=>{const u=[Math.cos(a),Math.sin(a)];let best=9e9;poly.forEach((p,i)=>{const r=poly[(i+1)%poly.length],ex=r[0]-p[0],ez=r[1]-p[1],k=u[0]*ez-u[1]*ex;if(Math.abs(k)<1e-9)return;const t=((p[0]-o[0])*ez-(p[1]-o[1])*ex)/k,s=((p[0]-o[0])*u[1]-(p[1]-o[1])*u[0])/k;if(t>0&&s>-1e-6&&s<1+1e-6)best=Math.min(best,t)});return best};
    const turns=[...Array.from({length:48},(_,i)=>i/48*6.2832),...[...far,...rim,...lip||[]].map(p=>(Math.atan2(p[1]-o[1],p[0]-o[0])+6.2832)%6.2832)].sort((a,b)=>a-b).filter((a,i,s)=>!i||a-s[i-1]>1e-4),at=(a,r,y)=>[o[0]+Math.cos(a)*r,y,o[1]+Math.sin(a)*r],mid=(y)=>[o[0],y,o[1]];
    turns.forEach((a,i)=>{const b=turns[(i+1)%turns.length],e=1e-5,a1=a+e,b1=b-e,r0=reach(a1,rim),r1=reach(b1,rim),f0=reach(a1,far),f1=reach(b1,far),k0=lip?reach(a1,lip):r0+.28,k1=lip?reach(b1,lip):r1+.28;
      m.tri(mid(.06),at(a,r0,.06),at(b,r1,.06),col.sea,MAT.water);m.quad(at(a,k0,.14),at(b,k1,.14),at(b,f1,.14),at(a,f0,.14),N.slab,18);m.quad(at(a,r0,.2),at(b,r1,.2),at(b,k1,.2),at(a,k0,.2),N.white,16);
      m.quad(at(a,k0,.14),at(b,k1,.14),at(b,k1,.2),at(a,k0,.2),N.white,16,mid(.1));m.quad(at(a,r0,.04),at(b,r1,.04),at(b,r1,.2),at(a,r0,.2),N.white,16,at((a+b)/2+(b<a?3.1416:0),r0+r1,.1));m.quad(at(a,f0,0),at(b,f1,0),at(b,f1,.14),at(a,f0,.14),N.slab,18,mid(.05))});
    m.solid(0,CZ+(q.shape==='ell'?-q.d/4:0),q.w*(q.shape==='rect'||q.shape==='ell'?1:.9),q.shape==='ell'?q.d/2:q.d*(q.shape==='rect'?1:.86),.5);if(q.shape==='ell')m.solid(-q.w/4,CZ+q.d/4,q.w/2,q.d/2,.5);m.lamp(o[0],o[1],Math.max(q.w,q.d)*.55);
    const back=-D.d/2+.72,n=Math.min(4,Math.floor((q.w+.4)/2.5)),x0=-q.w/2+.5;for(let i=0;i<n;i++)bed(m,x0+i*2.5,back);const px=x0+n*2.5-.55;if(px<D.w/2-.68)parasol(m,px,back,.64,col.sun);ladder(m,q.shape==='ell'?-q.w*.32:-q.w*.18,CZ-q.d/2-.2)};
  /* a sun bed lying along the edge, its head to the left */
  const bed=(m,x,z)=>{const P=l=>l.map(([a,y])=>[a,y+.14]);m.extrude(x,z,0,P([[.95,.3],[-.35,.3],[-.35,.4],[.95,.4]]),.62,col.cloth,13);m.extrude(x,z,0,P([[-.33,.3],[-.95,.78],[-.89,.87],[-.3,.4]]),.62,col.cloth,13);for(const a of[-.25,.25])for(const b of[-.3,.75])m.box(x+b,.14,z+a,.05,.3,.05,N.timber,10);m.solid(x,z,1.9,.7,.6)};

  /* ---------- around one home ---------- */
  const tub=m=>{m.cyl(0,0,0,1.2,.12,N.slab,18,28);m.cyl(0,.12,0,1.02,.72,N.timber,15,28);m.cyl(0,.84,0,1.05,.07,N.char,16,28);m.cyl(0,.9,0,.86,.02,col.sea,MAT.water,28);m.lamp(0,0,2.2);m.solid(0,0,2.1,2.1,1);m.box(0,.12,1.06,.7,.3,.26,N.timber,15)};
  const grill=m=>{const{b,lamp,post:p}=parts(m);b(-2,2,0,.12,-1.3,1.3,N.slab,18);b(-1.9,1.9,.12,.95,-1.2,-.55,N.stone,17);b(-1.95,1.95,.95,1.02,-1.25,-.5,N.grey,16);b(-1.25,-.25,1.02,1.14,-1.15,-.6,N.char,7);for(let i=0;i<7;i++)b(-1.2+i*.14,-1.16+i*.14,1.14,1.17,-1.12,-.63,N.grey,7);b(.7,1.3,1.02,1.03,-1.05,-.65,N.char,7);m.cyl(1,1.02,-1.1,.02,.3,N.grey,7,8);for(const x of[-1.9,1.9])for(const z of[-1.2,1.2]){p(x,z,.12,2.5,N.timber,10);m.solid(x,z,.2,.2,2.5)}for(const z of[-1.2,1.2])b(-2,2,2.5,2.64,z-.06,z+.06,N.timber,10);for(let i=0;i<9;i++)b(-1.96+i*.48,-1.88+i*.48,2.64,2.74,-1.3,1.3,N.timber,10);
    for(const x of[-1.1,0,1.1]){m.cyl(x,.12,.1,.18,.62,N.timber,10,12);m.cyl(x,.74,.1,.2,.05,N.char,16,12)}lamp(-.5,.5,2.5,-.9);m.lamp(0,0,3.2);m.solid(0,-.88,3.9,.75,1.1);m.solid(0,.1,2.8,.4,.8)};
  const fire=m=>{m.cyl(0,0,0,1.95,.05,N.slab,18,32);m.cyl(0,.05,0,.55,.38,N.stone,17,18);m.cyl(0,.43,0,.44,.02,N.char,0,18);for(let i=0;i<5;i++){const a=i*1.256;m.cyl(Math.cos(a)*.2,.43,Math.sin(a)*.2,.1,.34+i%2*.14,lin('#ff9c3c'),19,6,.01)}m.lamp(0,0,4.2);m.solid(0,0,1.1,1.1,.6);
    for(const a of[.55,1.57,2.6,3.9,5.5]){const x=Math.cos(a)*1.5,z=Math.sin(a)*1.5;m.cyl(x,.05,z,.3,.3,N.timber,15,14);m.cyl(x,.35,z,.31,.1,col.cloth,13,14);m.solid(x,z,.55,.55,.5)}};
  const fountain=m=>{m.cyl(0,0,0,1.3,.1,N.slab,18,30);m.cyl(0,.1,0,1.15,.42,N.stone,17,30);m.cyl(0,.5,0,1.02,.03,col.sea,MAT.water,28);m.cyl(0,.5,0,.14,.75,N.grey,16,12);m.cyl(0,1.2,0,.2,.14,N.grey,16,20,.58);m.cyl(0,1.33,0,.5,.02,col.sea,MAT.water,20);m.cyl(0,1.3,0,.06,.45,N.grey,16,10,.03);m.lamp(0,0,2.4);m.solid(0,0,2.3,2.3,1.2)};
  const drum=m=>{m.box(0,0,0,1.9,.1,1.9,N.slab,18);for(const a of[-1,1])for(const b of[-1,1])m.box(a*.75,.1,b*.75,.12,2.5,.12,N.char,7);for(const y of[1.2,2.5])for(const a of[-1,1]){m.box(0,y,a*.75,1.6,.1,.1,N.char,7);m.box(a*.75,y,0,.1,.1,1.6,N.char,7)}m.box(0,2.6,0,1.8,.08,1.8,N.char,7);m.cyl(0,2.68,0,.78,1.5,C.tank,7,24);for(const y of[2.95,3.35,3.75])m.cyl(0,y,0,.81,.09,C.tank,7,24);m.cyl(0,4.18,0,.76,.26,C.tank,7,24,.3);m.cyl(0,4.44,0,.25,.08,C.tank,7,14);m.cyl(.86,.1,.55,.035,2.7,N.grey,7,8);m.solid(0,0,1.8,1.8,4.4)};
  const pool=m=>{slab(m,-4.5,4.5,-2.75,-1.3);slab(m,-4.5,4.5,2,2.75);slab(m,-4.5,-3.6,-1.3,2);slab(m,2.9,4.5,-1.3,2);water(m,-3.6,2.9,-1.3,2);ladder(m,-2.9,-1.45);lounger(m,3.75,.9,-1);lounger(m,3.75,-1.35,-1);parasol(m,-.3,-2.1,1.15*.55,col.sun);m.box(.6,.14,-2.1,.9,.35,.5,N.timber,15)};
  const hut=m=>{slab(m,-1.9,1.9,-1.9,1.9,.2);for(const a of[-1,1])for(const b of[-1,1]){m.cyl(a*1.65,.2,b*1.65,.08,2.4,N.timber,10,8);m.solid(a*1.65,b*1.65,.25,.25,2.5)}m.hip(0,2.55,0,4.3,4.3,1.55,col.straw);m.box(0,2.46,0,3.5,.1,.12,N.timber,10);m.box(0,2.46,0,.12,.1,3.5,N.timber,10);m.box(0,2.4,0,.3,.06,.3,N.lamp,19);m.lamp(0,0,3.6);
    m.box(0,.2,-1.42,3,.42,.45,N.timber,15);m.solid(0,-1.42,3,.45,.7);m.box(-1.42,.2,.1,.45,.42,2.1,N.timber,15);m.solid(-1.42,.1,.45,2.1,.7);m.cyl(0,.2,0,.06,.6,N.char,7,8);m.cyl(0,.8,0,.5,.05,N.timber,15,16);m.solid(0,0,4.3,4.3,4.1,2.4)};
  const play=m=>{slab(m,-2.45,2.45,-1.95,1.95,.05,col.sand,3);for(const s of[-1,1]){m.box(0,0,s*1.95,5,.16,.1,N.timber,10);m.box(s*2.45,0,0,.1,.16,3.9,N.timber,10)}swings(m,-2.1,.1,-.85,2,2.1,col.red);deck(m,1.45,-1.05,1.05,col.blue);slide(m,1.45,-.3,1.05,col.sun,1.8);rungs(m,.55,-1.05,1.05,col.blue);m.soft(-1.3,.05,1.05,.45,.45,.45,col.red,7,1,10)};
  const veg=m=>{[-1.35,0,1.35].forEach((x,i)=>{m.box(x,0,0,1,.34,2.7,N.timber,15);m.box(x,.34,0,.86,.03,2.56,N.soil,0);for(let z=-1.1;z<1.2;z+=.44)for(const s of[-1,1]){if(i===1){m.box(x+s*.2,.36,z,.03,.75,.03,N.timber,10);m.leaves(x+s*.2,.75,z,.2,14,.12,lin('#5d8a34'),1.5)}else m.leaves(x+s*.2,.46,z,.2,12,.16,lin(i?'#7fa04a':'#4a7d33'),.7)}m.solid(x,0,1,2.7,.7)})};
  const annex=m=>{const{b,glass,lamp}=parts(m);b(-2.9,2.9,0,.2,-2.15,2.2,N.slab,18);b(-2.7,2.7,.2,2.95,-2,1.5,N.white,16);b(-3,3,2.95,3.2,-2.25,2.25,N.char,16);b(-2.8,2.8,2.91,2.95,1.5,2.15,N.timber,15);
    for(const x of[-1.1,1.1])b(x-.45,x+.45,.2,2.35,1.5,1.57,N.timber,15);glass('f',1.5,-2.1,.9,1.1,1.15,1,2);glass('f',1.5,2.1,.9,1.1,1.15,1,2);glass('b',-2,-1.3,1,1.4,.9,1,2);glass('b',-2,1.3,1,1.4,.9,1,2);lamp(-.3,.3,2.91,1.8);m.lamp(0,2,3.4);m.solid(0,-.25,5.5,3.6,3.2);m.solid(0,0,6,4.5,3.3,2.8)};
  const port=m=>{const{b,lamp,post:p}=parts(m);b(-2.9,2.9,0,.08,-2.7,2.7,N.slab,18);for(const x of[-2.6,2.6])for(const z of[-2.3,2.3]){p(x,z,.08,2.55);m.solid(x,z,.25,.25,2.6)}b(-3,3,2.55,2.75,-2.8,2.8,N.char,16);b(-2.85,2.85,2.51,2.55,-2.65,2.65,N.timber,15);lamp(-1.6,-.6,2.51,0);lamp(.6,1.6,2.51,0);b(-2.66,-2.58,.08,2.5,-2.2,-.4,N.timber,15);m.lamp(0,0,3.6);m.solid(0,0,6,5.6,2.9,2.4)};
  const shade=m=>{m.cyl(0,0,0,1,.3,N.grey,16,18);m.cyl(0,.3,0,.85,.03,N.soil,0,18);tree(m,0,0,4.9,1.65,260);m.solid(0,0,2,2,.6)};

  /* ---------- shared by an estate ---------- */
  const ground=m=>{slab(m,-9,9,-7,7,.05,col.sand,3);for(const s of[-1,1]){m.box(0,0,s*6.9,18,.2,.2,C.conc,1);m.box(s*8.9,0,0,.2,.2,13.6,C.conc,1)}for(const[x,z,r,c]of[[-3.2,-.9,3.6,'#3b7f86'],[4.9,-2.6,3.1,'#b4623f'],[5,3.4,2.1,'#3b7f86'],[-4.8,4.6,1.8,'#b4623f']])m.cyl(x,0,z,r,.08,lin(c),16,36);
    deck(m,-4.6,-2.4,1.5,col.blue,col.red);deck(m,-1.5,-2.4,1.5,col.blue,col.sun);m.box(-3.05,1.4,-2.4,1.6,.1,1,N.timber,15);for(const s of[-1,1])for(const y of[1.9,2.3])m.box(-3.05,y,-2.4+s*.5,1.6,.05,.05,col.blue,7);slide(m,-4.6,-1.65,1.5,col.sun);slide(m,-1.5,-1.65,1.5,col.red);rungs(m,-.7,-2.4,1.5,col.blue);rungs(m,-4.6,-3.3,1.5,col.blue);
    swings(m,3,7,-2.6,3,2.5,col.red);
    m.box(-4.8,.5,4.6,3.2,.1,.24,col.sun,7);m.box(-4.8,0,4.6,.25,.5,.3,N.char,7);for(const s of[-1,1])m.box(-4.8+s*1.3,.6,4.6,.05,.3,.3,N.char,7);m.solid(-4.8,4.6,3.2,.6,.9);
    m.cyl(5,.16,3.4,1.25,.1,col.leaf,7,24);m.cyl(5,.08,3.4,.2,.1,N.char,7,10);for(let i=0;i<5;i++){const a=i*1.2566;m.box(5+Math.cos(a)*.95,.26,3.4+Math.sin(a)*.95,.05,.75,.05,N.grey,7)}m.solid(5,3.4,2.4,2.4,1);
    bench(m,-1,6);bench(m,1.5,6);tree(m,-7.4,-5.4,4.6,1.45);tree(m,7.4,-5.5,4.2,1.35);post(m,-7.9,5.9);post(m,7.9,5.9)};
  const swim=m=>{for(const[a,b,c,d]of[[-11,-8.5,-7,7],[-8.5,4,-7,-2],[-8.5,4,4,7],[4,6,-7,7],[6,9,-7,1],[6,9,4,7],[9,11,-7,7]])slab(m,a,b,c,d);water(m,-8.5,4,-2,4);water(m,6,9,1,4);ladder(m,-7.6,-2.15);ladder(m,3.1,-2.15);
    for(let i=0;i<6;i++)lounger(m,-7.9+i*1.75,-4.3,1);for(const x of[-7,-3.5,0])parasol(m,x,-5,1.35,x===-3.5?col.sun:col.cloth);
    const{b,glass,lamp,rail}=parts(m);b(4.9,10.3,.14,3,-6.5,-3.6,N.white,16);b(4.6,10.6,3,3.25,-6.8,-2.6,N.char,16);b(4.7,10.5,2.96,3,-3.6,-2.7,N.timber,15);for(const x of[6.3,8.9])b(x-.45,x+.45,.14,2.3,-3.6,-3.54,N.timber,15);glass('f',-3.6,7.6,1,1.2,1,1,2);lamp(6.9,8.3,2.96,-3.1);m.lamp(7.6,-2.6,4);m.solid(7.6,-5,5.5,3,3.2);m.solid(7.6,-4.7,6,4.2,3.3,2.8);
    for(const[x0,x1,z0,z1]of[[-10.9,-1,6.9,6.9],[1,10.9,6.9,6.9],[-10.9,10.9,-6.9,-6.9],[-10.9,-10.9,-6.9,6.9],[10.9,10.9,-6.9,6.9]]){rail(x0,x1,z0,z1,.14);m.solid((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)+.1,Math.abs(z1-z0)+.1,1.3)}post(m,-10.3,6.3);post(m,10.3,6.3)};
  const court=m=>{slab(m,-15,15,-8.5,8.5,.05,col.green,16);m.flat(0,0,25,13.6,.07,col.clay,16);frame(m,-12.5,12.5,-6.8,6.8,.1);line(m,-.05,.05,-6.8,6.8,.1);round(m,0,0,1.8,.1);
    for(const s of[-1,1]){const x=a=>s*a;frame(m,Math.min(x(12.5),x(7)),Math.max(x(12.5),x(7)),-2.4,2.4,.1);round(m,x(7),0,1.8,.1,s>0?1.5708:-1.5708,s>0?4.7124:1.5708);round(m,x(11.2),0,6.1,.1,s>0?1.5708:-1.5708,s>0?4.7124:1.5708);
      m.box(x(13.3),0,0,.22,3.1,.22,N.char,7);m.box(x(12.3),3,0,2.1,.14,.14,N.char,7);m.box(x(11.3),2.9,0,.06,1.05,1.8,N.white,0);m.box(x(11.26),3.05,0,.06,.45,.6,col.red,0);for(let i=0;i<12;i++){const a=i/12*6.2832;m.box(x(10.95)+Math.cos(a)*.23,3.03,Math.sin(a)*.23,.13,.04,.13,col.red,7)}m.solid(x(13.3),0,.5,.5,3);
      for(let i=0;i<=8;i++)m.box(x(14.8),0,-8+i*2,.07,3,.07,N.grey,7);for(const y of[.5,1.3,2.1,2.95])m.box(x(14.8),y,0,.035,.035,16,N.grey,7);m.solid(x(14.8),0,.2,16.4,3);for(const z of[-8.1,8.1])flood(m,x(7.5),z,6.5,z<0?1:-1)}bench(m,-2,7.8);bench(m,2,7.8)};
  const pitch=m=>{for(let i=0;i<11;i++)m.flat(-20+i*4,0,4,26,.03,i%2?col.turf:col.turf2,20);frame(m,-20,20,-11.5,11.5,.07,.14);line(m,-.07,.07,-11.5,11.5,.07);round(m,0,0,3,.07,0,6.2832,.14);
    for(const s of[-1,1]){const x=a=>s*a;round(m,x(20),0,6,.07,s>0?1.5708:-1.5708,s>0?4.7124:1.5708,.14);for(const z of[-1.5,1.5]){m.box(x(20),0,z,.1,2.05,.1,N.white,7);m.box(x(20.9),0,z,.06,1.2,.06,N.white,7);m.extrude(x(20),z,0,[[0,2],[s*.9,1.16],[s*.9,1.1],[0,1.94]],.05,N.white,7)}m.box(x(20),2,0,.1,.1,3.1,N.white,7);m.box(x(20.9),1.15,0,.06,.06,3,N.white,7);for(let i=0;i<=10;i++)m.extrude(x(20),-1.5+i*.3,0,[[0,2],[s*.9,1.16],[s*.9,.02],[s*.88,.02],[s*.88,1.14],[0,1.97]],.018,N.white,0);m.solid(x(20.5),0,1.1,3.2,2.1);
      for(const z of[-12.5,12.5])flood(m,x(12),z,8,z<0?1:-1)}for(const x of[-4,0,4])bench(m,x,12.4)};
  const hall=m=>{const{b,glass,lamp,solar,post:p}=parts(m);solar(-1,-4.6,4.24,7);b(-8.8,8.8,0,.3,-5.7,5.7,N.slab,18);b(-3,3,0,.15,5.7,6,N.slab,18);b(-7,7.6,.3,3.6,-5,1.8,N.warm,16);b(-7.6,-7,0,4.7,-5.4,4.6,N.stone,17);b(-9,9,3.9,4.2,-6,6,N.char,16);b(-8.8,8.8,3.85,3.9,-5.8,5.8,N.timber,15);b(-6.9,7.5,3.6,3.85,-4.9,1.7,N.char,16);
    glass('f',1.8,-3.4,6.6,.34,2.9,5,6);glass('f',1.8,5.1,4.4,.34,2.9,3,4.4);b(.5,2.4,.3,3.1,1.8,1.88,N.timber,15);b(1.42,1.48,1,2.2,1.88,1.98,N.char,7);glass('r',7.6,-1.6,4,1,1.9,3,4);glass('b',-5,-3.5,4,1.4,1.5,3,4);glass('b',-5,3.5,4,1.4,1.5,3,4);
    for(const x of[-4.2,0,4.2,8.3])p(x,5.3,.3,3.9);for(let i=0;i<6;i++)lamp(-6+i*2.5,-5.6+i*2.5,3.85,3.6);for(const x of[-4.5,1,6])m.lamp(x,4,5);
    for(const x of[-4.6,4.6]){m.cyl(x,.3,3.9,.06,.7,N.char,7,8);m.cyl(x,1,3.9,.6,.05,N.timber,15,18);for(const a of[0,2.1,4.2]){m.cyl(x+Math.cos(a)*.95,.3,3.9+Math.sin(a)*.95,.2,.45,N.timber,10,10)}m.solid(x,3.9,2.3,2.3,1.1)}m.solid(0,-1.6,15.2,7.2,4.6);m.solid(-7.3,-.4,.8,10.2,4.7);m.solid(0,0,18,12,4.5,3.4)};
  const park=m=>{m.flat(0,0,24,16,.03,N.lawn,20);slab(m,-12,12,-1,1,.06);slab(m,-1,1,-8,-1,.06);slab(m,-1,1,1,8,.06);m.cyl(0,0,0,3.2,.08,N.slab,18,36);m.cyl(0,.08,0,1.5,.5,N.grey,16,28);m.cyl(0,.58,0,1.35,.03,N.soil,0,28);tree(m,0,0,5.6,2);m.solid(0,0,3,3,.8);
    for(const a of[-1,1])for(const c of[-1,1]){tree(m,a*8.6,c*5,4.4+(a+c)*.3,1.55);bench(m,a*4.6,c*1.55);post(m,a*6.6,c*1.5);m.box(a*4.6,0,c*6.9,5.4,.09,1,N.soil,0);for(let i=0;i<5;i++)(i%2?reeds:agave)(m,a*(2.5+i*1.05),c*6.9,i%2?.5:.6)}};
  const tank=m=>{for(const a of[-1,1])for(const b of[-1,1])m.cyl(a*1.7,0,b*1.7,.24,11.6,C.conc,1,8);for(const y of[3.8,7.7])for(const a of[-1,1]){m.box(0,y,a*1.7,3.4,.22,.22,C.conc,1);m.box(a*1.7,y,0,.22,.22,3.4,C.conc,1)}m.box(0,11.6,0,4.9,.35,4.9,C.conc,1);m.cyl(0,11.95,0,1.95,3.6,C.tank,7,28);m.cyl(0,15.55,0,1.9,.55,C.tank,7,28,.6);m.solid(0,0,5,5,16.2)};
  const big=m=>{m.cyl(0,0,0,1.1,8,C.bark,10,12,.6,.3,.2);for(let i=0;i<9;i++){const a=i*2.4,q=i?3.2:0;m.leaves(Math.cos(a)*q,11.4+Math.sin(i*1.7)*1.5,Math.sin(a)*q,2.6,210,.36,lin('#41652a'))}m.solid(0,0,2.4,2.4,8);m.solid(0,0,13,13,16,7)};

  /* name as a heading, what it is inside a sentence, its size on the ground, its colour on a drawing, its height */
  const KIND={
    pool:{name:'Swimming pool',w:9,d:5.5,h:2.7,tint:'#5fb3bd',build:pool},hut:{name:'Summer hut',w:4.3,d:4.3,h:4.1,tint:'#d3b071',build:hut},play:{name:'Play corner',w:5,d:4,h:2.2,tint:'#e8c987',build:play},
    veg:{name:'Vegetable garden',w:3.8,d:2.8,h:1.3,tint:'#9dbb6a',build:veg},annex:{name:'Outbuilding',w:6,d:4.5,h:3.2,tint:'#f3e8d6',build:annex},port:{name:'Car shade',w:6,d:5.6,h:2.8,tint:'#cfc8bb',build:port},shade:{name:'Shade tree',w:4,d:4,h:6.5,tint:'#8fb06a',build:shade},
    tub:{name:'Hot tub',w:2.4,d:2.4,h:1,tint:'#5fb3bd',build:tub},grill:{name:'Outdoor kitchen',w:4,d:2.6,h:2.8,tint:'#d8c3a0',build:grill},fire:{name:'Fire pit',w:3.9,d:3.9,h:1,tint:'#e5b184',build:fire},fountain:{name:'Fountain',w:2.6,d:2.6,h:1.8,tint:'#a9cdd0',build:fountain},drum:{name:'Raised tank',w:1.9,d:1.9,h:4.5,tint:'#8b9196',build:drum},
    tank:{name:'Water tank',w:5,d:5,h:16,tint:'#23272b',build:tank},tree:{name:'Big tree',w:6,d:6,h:15,tint:'#5d7f3a',build:big},
    ground:{name:'Playground',w:18,d:14,h:4.2,tint:'#e8c987',build:ground},swim:{name:'Community pool',w:22,d:14,h:3.3,tint:'#5fb3bd',build:swim},court:{name:'Sports court',w:30,d:17,h:7,tint:'#c98667',build:court},pitch:{name:'Football pitch',w:44,d:26,h:8.5,tint:'#86ad5c',build:pitch},hall:{name:'Clubhouse',w:18,d:12,h:4.7,tint:'#f3e8d6',build:hall},park:{name:'Park',w:24,d:16,h:7,tint:'#a9c27c',build:park}};
  for(const k in KIND)KIND[k].what=KIND[k].name.toLowerCase();
  const PLOT=['pool','hut','play','veg','annex','port','shade','tub','grill','fire','fountain','drum'],ESTATE=['tank','tree','ground','swim','court','pitch','hall','park'];
  const plain=t=>t==='tank'||t==='tree',way=t=>[Math.sin((t||0)*Math.PI/180),Math.cos((t||0)*Math.PI/180)];
  /* the ground a thing stands on, as the same kind of box a plot is */
  const box=q=>({c:q.c||[q.x,q.z],f:way(q.turn),...(q.pool?apron(q.pool):{w:KIND[q.type].w,d:KIND[q.type].d})});
  /* the water's edge on the ground, for a drawing from above */
  const shore=q=>{const f=way(q.turn),l=q.pool?edge(q.pool).l.map(([x,z])=>[x,z+CZ]):[[-3.6,-1.3],[2.9,-1.3],[2.9,2],[-3.6,2]];return l.map(([x,z])=>[q.x+x*f[1]+z*f[0],q.z-x*f[0]+z*f[1]])};
  const isPool=p=>!!p&&typeof p==='object'&&Object.hasOwn(SHAPES,p.shape)&&['w','d'].every(k=>Number.isFinite(p[k])&&p[k]>=POOL[k][0]-.005&&p[k]<=POOL[k][1]+.005);
  /* open ground: clear of roads and their verges, plots, the gateway and everything else already placed */
  const clear=(plan,q,boxes=plan.roads.flatMap(roadBoxes),verge=VERGE)=>{const o=box(q);return!boxes.some(b=>hits(o,b,verge))&&!plan.plots.some(p=>hits(o,p,.5))&&!plan.marks.some(m=>m!==q&&hits(o,box(m),.5))&&!(plan.gate&&hits(o,{c:plan.gate.c,f:plan.gate.f,w:22,d:4},.5))};
  /* the nearest open spot to where somebody tapped, turned to face the nearest road */
  const spot=(plan,type,p)=>{const r=plan.roads.map(r=>near(r,p)).sort((a,b)=>a.dist-b.dist)[0],snap=v=>Math.round(v*2)/2,turn=r&&!plain(type)?(Math.round(Math.atan2(r.q[0]-p[0],r.q[1]-p[1])*180/Math.PI)+360)%360:0,boxes=plan.roads.flatMap(roadBoxes),at=(c,t)=>({type,c,...(plain(type)?{}:{turn:t,built:false})});
    for(const t of plain(type)?[0]:[turn,(turn+90)%360])for(let k=0;k<=8;k++)for(let a=0;a<(k?12:1);a++){const q=at([snap(p[0]+Math.cos(a*.5236)*k),snap(p[1]+Math.sin(a*.5236)*k)],t);if(clear(plan,q,boxes))return q}return{...at(p.map(snap),turn),bad:true}};
  return{SHAPES,POOL,shore,isPool,KIND,PLOT,ESTATE,plain,box,clear,spot,
    here:(m,view)=>m.built!==false||view==='planned',size:t=>`${KIND[t].w} × ${KIND[t].d} m`,
    draw:(m,type,pool)=>pool?shaped(m,pool):KIND[type].build(m)}
})();
