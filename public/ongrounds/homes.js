/* homes.js: the homes that stand on the plots, and their yards.
   Every version keeps to the same footprint, with the front door facing +z and the garage on the right, where the drive is.
   To add a version: write its shape below, then give it a line in HOMES. */
const NEW={white:'#f0ede6',warm:'#e6dccb',char:'#2a2c2f',stone:'#6d675f',grey:'#9b9891',timber:'#7b5840',slab:'#cbc5ba',lawn:'#5f6f3c',lamp:'#ffd9a0',solar:'#172236',soil:'#4a3526'};for(const q in NEW)NEW[q]=lin(NEW[q]);
Object.assign(MAT,{room:14,slats:15,render:16,stone:17,slabs:18,glow:19,lawn:20});

/* the parts every version is made from */
function parts(m){
  const N=NEW,b=(x0,x1,y0,y1,z0,z1,col,mt)=>m.box((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,col,mt);
  /* a window wall with a lit room behind it. The pane carries its own position in metres, which the painter uses to draw the room */
  const glass=(side,at,mid,w,y,h,parts=1,room=3.6)=>{
    const P=(u,v,o)=>side==='f'?[mid+u,y+v,at+o]:side==='b'?[mid-u,y+v,at-o]:side==='r'?[at+o,y+v,mid-u]:[at-o,y+v,mid+u],n={f:[0,0,1],b:[0,0,-1],r:[1,0,0],l:[-1,0,0]}[side];
    for(const[u,v]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])m.put(P((u-.5)*w,v*h,.02),n,[u*w,v*h,room],MAT.room);
    const bar=(u,v,a,c,d=.12)=>{const q=P(u,v,d/2-.02);side==='f'||side==='b'?m.box(q[0],q[1],q[2],a,c,d,N.char,7):m.box(q[0],q[1],q[2],d,c,a,N.char,7)};
    bar(0,-.05,w+.1,.07);bar(0,h-.02,w+.1,.07);for(let i=0;i<=parts;i++)bar((i/parts-.5)*w,0,i%parts?.05:.08,h)};
  const rail=(x0,x1,z0,z1,y)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.3)),ax=Math.abs(x1-x0)>.1;for(let i=0;i<=n;i++)m.box(x0+(x1-x0)*i/n,y,z0+(z1-z0)*i/n,.045,1,.045,N.char,7);
    for(let i=1;i<=6;i++)m.box((x0+x1)/2,y+i*.165,(z0+z1)/2,ax?L:i>5?.06:.022,i>5?.045:.022,ax?(i>5?.06:.022):L,N.char,7)};

  const solar=(x0,z0,y,n=4)=>{for(let i=0;i<n;i++)for(let j=0;j<2;j++){const x=x0+i*1.12,z=z0+j*2.4,o=[x,0,z];m.quad([x,y,z+1.8],[x+1.02,y,z+1.8],[x+1.02,y+.16,z],[x,y+.16,z],N.solar,28,o);m.quad([x,y-.03,z],[x+1.02,y-.03,z],[x+1.02,y+.16,z],[x,y+.16,z],N.char,0,[x,y,z+1])}};
  const lamp=(x0,x1,y,z)=>b(x0,x1,y-.03,y,z-.05,z+.05,N.lamp,19),post=(x,z,y0,y1,col=N.char,mt=7)=>b(x-.07,x+.07,y0,y1,z-.07,z+.07,col,mt);
  const garage=(z,col=N.char)=>{b(2.4,5.45,.05,2.65,z,z+.07,col,15);b(2.15,5.9,0,.06,z,6.2,N.slab,18)},door=(x,z)=>{b(x,x+1.45,.35,3.1,z,z+.1,N.timber,15);b(x+1.22,x+1.27,1,2.1,z+.1,z+.2,N.char,7)};
  return{b,glass,rail,solar,lamp,post,garage,door,N}}

/* 1. a stone wall holds a timber room and a white room together */
function stoneWall(m){const{b,glass,rail,solar,N}=parts(m);
  /* ground floor: living room opening on to a shaded terrace */
  b(-5.8,1.75,0,.35,-3.9,5.5,N.slab,18);b(-2.4,1.2,0,.17,5.5,6,N.slab,18);
  b(-5.6,1.75,.35,3.35,-3.8,3.6,N.white,16);
  glass('f',3.6,-3.15,4.3,.38,2.72,4,4.3);glass('l',-5.6,1.2,3.6,.38,2.72,2,3.6);glass('l',-5.6,-2.3,1.3,1.5,1.1,1,2);
  glass('f',3.6,-.35,.42,.38,2.72,1,1.6);b(0,1.45,.35,3.1,3.6,3.7,N.timber,15);b(1.22,1.27,1,2.1,3.7,3.8,N.char,7);
  /* the long roof over the terrace, lit from below */
  b(-6,1.75,3.35,3.68,-4,5.45,N.white,16);b(-5.85,1.7,3.3,3.35,3.62,5.3,N.timber,15);
  for(let i=0;i<4;i++)b(-5.1+i*1.75,-4.95+i*1.75,3.275,3.3,4.4,4.55,N.lamp,19);
  b(-5.66,-5.5,.35,3.35,4.95,5.11,N.char,7);
  /* the stone wall that holds the two halves together */
  b(1.75,2.15,0,7.45,-1,5.5,N.stone,17);
  /* garage, and the white room that reaches out over it */
  b(2.15,5.7,0,3.35,-3.8,2.9,N.white,16);b(2.4,5.45,.05,2.65,2.9,2.97,N.char,15);b(2.15,5.9,.0,.06,2.9,6.2,N.slab,18);
  b(2.15,5.95,3.35,3.65,-3.9,5,N.white,16);b(2.15,5.95,6.45,6.85,-3.9,5,N.white,16);b(5.7,5.95,3.65,6.45,-3.9,5,N.white,16);b(2.15,5.7,3.65,6.45,-3.9,3.5,N.white,16);
  b(2.3,5.6,3.32,3.35,3,4.85,N.timber,15);b(3.1,4.8,3.29,3.32,3.9,3.98,N.lamp,19);
  glass('f',3.5,3.92,3.45,3.68,2.7,3,3.5);b(2.15,5.7,6.41,6.45,3.5,4.9,N.timber,15);b(3,4.9,6.38,6.41,4.1,4.18,N.lamp,19);rail(2.2,5.68,4.9,4.9,3.65);
  glass('r',5.95,-1.3,1.5,4.3,1.9,1,2.5);
  /* the timber room, set back behind its own terrace */
  b(-3,1.75,3.68,6.55,-3.8,2.5,N.timber,15);glass('f',2.5,-1.25,2.7,3.72,2.5,3,2.7);glass('f',2.5,1.05,.7,4.3,1.6,1,1.5);glass('l',-3,-.4,2.6,4.5,1.3,2,2.6);
  b(-3.55,1.75,6.55,6.8,-4.1,3.55,N.char,16);b(-3.4,1.7,6.51,6.55,2.52,3.4,N.timber,15);
  rail(-5.9,1.7,5.35,5.35,3.68);rail(-5.9,-5.9,-3.9,5.35,3.68);
  b(-5.5,-3.5,3.68,4.1,-3.4,-2.7,N.char,16);m.leaves(-4.5,4.4,-3.05,.55,90,.2,lin('#56792f'),.7);m.leaves(-5,4.35,-3.05,.45,60,.2,lin('#6b8a3a'),.7);
  /* windows and a door at the back */
  glass('b',-3.8,-3.5,2.2,1.2,1.4,2,2.6);glass('b',-3.8,-.4,2.4,.38,2.5,2,2.8);glass('b',-3.8,-.7,2.4,4.3,1.5,2,2.8);glass('b',-3.9,3.9,1.8,4.5,1.3,1,2.6);glass('b',-3.8,3.9,1.4,1.9,.8,1,2);
  solar(-2.9,-3.1,6.86);}

/* 2. one floor, under a single roof that lifts towards the garden */
function longRoof(m){const{b,glass,lamp,post,garage,door,N}=parts(m);
  b(-5.8,1.9,0,.35,-3.9,5.3,N.slab,18);b(-2.2,1.5,0,.17,5.3,5.85,N.slab,18);
  b(-5.6,1.9,.35,3.25,-3.8,3.4,N.warm,16);b(1.9,5.7,0,3.25,-3.8,2.6,N.warm,16);b(1.9,5.7,3.25,3.95,2.5,2.6,N.warm,16);
  for(const x of[-5.6,5.7]){const f=x<0?3.4:2.6;m.quad([x,3.25,-3.8],[x,3.25,f],[x,f*.1+3.7,f],[x,3.32,-3.8],N.warm,16,[0,3,0])}
  m.extrude(-.1,0,1,[[-4.5,3.27],[5.7,4.29],[5.7,4.5],[-4.5,3.48]],12.5,N.char,16);m.extrude(-.1,0,1,[[2.7,3.95],[5.5,4.23],[5.5,4.27],[2.7,3.99]],12.1,N.timber,15);
  glass('f',3.4,-3.2,4.4,.38,2.72,4,4.4);glass('f',3.38,-1.9,7.2,3.3,.66,6,3.6);glass('f',3.4,-.42,.42,.38,2.72,1,1.6);door(-.05,3.4);b(1.45,2.1,0,3.95,1.4,4.2,N.stone,17);
  garage(2.6,N.timber);for(const x of[-5.6,-1.9,2.2,5.9])post(x,5.1,x<2?.35:.06,4.2);
  for(let i=0;i<4;i++)lamp(-5+i*1.8,-4.8+i*1.8,4.03,3.9);
  glass('l',-5.6,1.3,3.2,.38,2.72,2,3.4);glass('l',-5.6,-2.2,1.5,1.5,1.1,1,2);glass('r',5.7,-1.8,1.6,1.5,1.1,1,2);
  glass('b',-3.8,-3.8,2,1.2,1.4,2,2.6);glass('b',-3.8,-.6,2.6,.38,2.5,2,2.8);glass('b',-3.8,3.8,1.6,1.4,1.1,1,2)}

/* 3. a white room reaches out over a dark one, and keeps the terrace in shade */
function whiteRoom(m){const{b,glass,rail,solar,lamp,post,garage,door,N}=parts(m);
  b(-5.8,1.9,0,.35,-3.9,5.3,N.slab,18);b(-2.4,1.5,0,.17,5.3,5.85,N.slab,18);
  b(-5.2,1.9,.35,3.35,-3.8,2.6,N.char,16);b(1.9,5.6,0,3.35,-3.8,2.6,N.white,16);
  glass('f',2.6,-2.95,4.1,.38,2.72,4,4.1);glass('f',2.6,-.35,.42,.38,2.72,1,1.6);door(.05,2.6);glass('l',-5.2,0,3.4,.38,2.72,2,3.4);
  b(-6,2.5,3.35,3.65,-3.7,5.2,N.white,16);b(-6,2.5,6.45,6.8,-3.7,5.2,N.white,16);b(-6,-5.75,3.65,6.45,-3.7,5.2,N.white,16);b(2.25,2.5,3.65,6.45,-3.7,5.2,N.white,16);b(-5.75,2.25,3.65,6.45,-3.7,3.8,N.white,16);
  b(-5.8,2.3,3.31,3.35,2.7,5,N.timber,15);b(-5.75,2.25,6.41,6.45,3.8,5.1,N.timber,15);for(let i=0;i<4;i++)lamp(-4.9+i*1.7,-4.7+i*1.7,3.31,3.9);lamp(-3.6,-1,6.41,4.4);
  glass('f',3.8,-2.6,6,3.68,2.7,5,3.6);rail(-5.72,.55,5.08,5.08,3.65);b(.6,2.25,3.65,6.45,4.95,5.05,N.timber,15);
  post(-5.6,4.9,.35,3.35);post(1.7,4.9,.35,3.35);garage(2.6,N.timber);
  /* a roof garden over the garage, under timber beams */
  b(2.5,5.75,3.35,3.55,-3.9,3.2,N.white,16);rail(2.55,5.68,3.1,3.1,3.55);rail(5.68,5.68,-3.8,3.1,3.55);for(const z of[-2.6,2.8])post(5.5,z,3.55,6,N.timber,10);b(5.42,5.58,6,6.18,-3,3.1,N.timber,10);for(let i=0;i<7;i++)b(2.5,5.75,6.18,6.32,-2.8+i*.92,-2.7+i*.92,N.timber,10);
  b(2.8,5.3,3.55,3.95,-3.6,-3,N.char,16);m.leaves(3.5,4.25,-3.3,.5,60,.2,lin('#56792f'),.7);m.leaves(4.6,4.2,-3.3,.5,60,.2,lin('#6b8a3a'),.7);
  solar(-4.9,-2.9,6.86);glass('l',-6,.6,2.4,4.4,1.3,2,2.6);glass('b',-3.7,-3.4,2.2,4.4,1.4,2,2.6);glass('b',-3.7,.4,2.2,4.4,1.4,2,2.6);glass('b',-3.8,-.8,2.6,.38,2.5,2,2.8);glass('b',-3.8,3.8,1.6,1.4,1.1,1,2)}

/* 4. a stair tower with a tall window, between a garden side and a street side */
function tower(m){const{b,glass,rail,solar,lamp,post,garage,door,N}=parts(m);
  b(-5.8,1.2,0,.35,-3.9,5.1,N.slab,18);b(-2.4,1,0,.17,5.1,5.65,N.slab,18);
  b(-5.6,1.2,.35,3.35,-3.8,3.2,N.white,16);b(1.2,2.5,0,7.6,-1.4,3.9,N.grey,16);b(1.1,2.6,7.6,7.72,-1.5,4,N.char,16);glass('f',3.9,1.85,.62,1,5.9,1,1.3);
  glass('f',3.2,-3.15,4.3,.38,2.72,4,4.3);door(-.5,3.2);
  b(-5.9,1.2,3.35,3.62,-4,5.05,N.char,16);b(-5.8,1.2,3.31,3.35,3.25,4.95,N.timber,15);for(let i=0;i<3;i++)lamp(-4.7+i*1.9,-4.5+i*1.9,3.31,4.2);for(const x of[-5.7,-3.5])post(x,4.8,.35,3.35,N.timber,10);
  /* street side: timber between the two floors of windows */
  b(2.5,5.7,0,6.5,-3.8,2.8,N.white,16);b(2.4,5.85,6.5,6.75,-3.95,3.5,N.char,16);b(2.5,5.7,3.1,6.5,2.8,2.86,N.timber,15);garage(2.8);glass('f',2.86,4.1,2.5,3.9,2,3,2.6);b(2.3,5.9,2.9,3.06,2.8,4.1,N.char,16);lamp(3.4,4.8,2.9,3.5);
  /* garden side: a room set back behind planting */
  b(-4.4,1.2,3.62,6.3,-3.8,1.4,N.white,16);b(-4.75,1.2,6.3,6.52,-4.1,2.5,N.char,16);glass('f',1.4,-2.3,3.4,3.66,2.45,3,3.4);glass('l',-4.4,-1.2,2.4,4.4,1.3,2,2.4);rail(-5.8,1.15,4.95,4.95,3.62);rail(-5.8,-5.8,-3.9,4.95,3.62);
  for(const x of[-5.3,-3.6])b(x,x+1.4,3.62,4.02,4.1,4.65,N.char,16);m.leaves(-4.6,4.3,4.4,.45,55,.2,lin('#56792f'),.6);m.leaves(-2.9,4.3,4.4,.45,55,.2,lin('#6b8a3a'),.6);
  solar(-4.2,-3.4,6.58);glass('l',-5.6,1,3,.38,2.72,2,3.2);glass('r',5.7,-1,1.5,4,1.7,1,2.4);glass('b',-3.8,-3.3,2.2,1.2,1.4,2,2.6);glass('b',-3.8,-.6,2.4,.38,2.5,2,2.8);glass('b',-3.8,-1.6,2.4,4.2,1.4,2,2.8);glass('b',-3.8,4.1,1.8,4.1,1.4,1,2.6)}

/* top: the highest point, for walking and for the camera. lamps: where light falls, [x, z, reach, upstairs?] in the home's own metres */
/* area: floor space inside the walls on every floor, in square metres, as drawn. panels: solar panels are drawn on it */
const HOMES=[
  {name:'Stone wall',build:stoneWall,area:137,panels:true,top:7.6,wall:'white',gate:'stone',panel:'timber',lamps:[[-3.2,4.6,4.6],[.7,4.6,3.6],[3.9,4.2,4],[3.9,4.2,3.4,1],[-1,3.4,3.6,1]]},
  {name:'Long roof',build:longRoof,area:78,top:4.7,wall:'warm',gate:'char',panel:'stone',lamps:[[-3.6,4.5,4.8],[.6,4.5,4],[3.9,4,3.8]]},
  {name:'White room',build:whiteRoom,area:129,panels:true,top:6.9,wall:'white',gate:'char',panel:'timber',lamps:[[-3.4,4,4.6],[.6,4,4],[3.8,3.6,3.2],[-2.4,4.6,4.4,1]]},
  {name:'Stair tower',build:tower,area:133,panels:true,top:7.8,wall:'white',gate:'grey',panel:'timber',lamps:[[-3.4,4.4,4.6],[.2,4.4,3.8],[4.1,3.9,3.8],[-2.2,2.6,4,1]]}];

/* plants with a shape of their own */
function agave(m,x,z,r){const g=lin('#7d9a86');for(let i=0;i<22;i++){const a=i*2.4,up=.25+.95*(i/22),c=Math.cos(a),s=Math.sin(a),L=r*(1.1-.35*i/22),w=r*.13,t=[x+c*L*(1.15-up*.7),.06+L*up,z+s*L*(1.15-up*.7)],h=[x+c*L*.45,.12+L*up*.3,z+s*L*.45],k=shade(g,.65+.4*i/22);for(const e of[-1,1])for(const v of[[x,.04,z],[h[0]-s*w*e,h[1]+.03,h[2]+c*w*e],t])m.put(v,[c*.35-s*e*.3,.85,s*.35+c*e*.3],k,6)}}
function reeds(m,x,z,r){const R=m.r;for(let i=0;i<46;i++){const a=R()*6.28,q=R()*r*.35,o=r*(.5+R()*.8),h=r*(1.3+R()*.8),c=Math.cos(a),s=Math.sin(a),p=[x+c*q,.02,z+s*q],t=[p[0]+c*o,h,p[2]+s*o],k=shade(lin(i%4?'#8a9a4a':'#c2ab6c'),.7+R()*.5);for(const v of[[p[0]-s*.025,p[1],p[2]+c*.025],[p[0]+s*.025,p[1],p[2]-c*.025],t])m.put(v,[c*.3,.9,s*.3],k,6.4)}}

/* the wall, the gateway and the lawn of a plot. The same for a home in an estate and a home on its own */
function yard(m,p,H){
  m.at(p.c,p.f);const W=p.w,D=p.d,N=NEW,coat=N[H.wall],post=[N[H.gate],H.gate==='stone'?17:16],panel=[N[H.panel],H.panel==='stone'?17:15],w=W/2-.16,d=D/2-.16,h=1.7,L=-W/2+.2,E=W/2-.2,g=W*.22,a=g-2.1,e=g+2.1,cap=(x,z,A,B)=>{m.box(x,0,z,A,h,B,coat,16);m.box(x,h,z,A+.06,.05,B+.06,N.char,16);m.solid(x,z,A,B,h+.1)};
  cap(-w,0,.18,D-.3);cap(w,0,.18,D-.3);cap(0,-d,W-.3,.18);cap((L+a)/2,d,a-L,.18);cap((e+E)/2,d,E-e,.18);
  m.box(L+(a-L)*.45,.35,d+.07,(a-L)*.5,1.1,.08,...panel);for(const x of[a,e]){m.box(x,0,d,.5,2.3,.5,...post);m.box(x,1.75,d+.27,.1,.3,.05,N.lamp,19);m.lamp(x,d+.8,1.9)}
  m.flat(0,0,W-.5,D-.5,.015,...Design.yard(p.look));
  return{w,d,L,E,g,a,e}}
/* the design a plot's home follows: the one chosen for it, or the next in turn. Only the first few take turns, so an estate drawn earlier keeps its homes */
const PICKS=4,designOf=(p,k)=>HOMES[p.style??k%PICKS];
/* a home on its plot, inside its own wall. k is the plot's place in the estate, so neighbours are never the same version.
   m.many is set on a big estate, where lighter planting keeps phones quick */
function homeOn(m,p,k){
  const H=designOf(p,k),W=p.w,D=p.d,s=Math.min(1,(W-3)/11.9,(D-7)/12.5),bz=D/2-6.2-3.8*s,N=NEW,C0=p.c,F0=p.f;
  m.at(C0,F0);const at=m.W(0,bz);m.at(at,F0,s);H.build(m);m.box(-4.2,0,-5.4,1.4,.5,1.4,N.char,16);m.cyl(-4.2,.5,-5.4,.62,1.35,C.tank,7,16);m.cyl(-4.2,1.85,-5.4,.6,.18,C.tank,7,16,.22);
  m.solid(0,.9,12,11.6,H.top);m.solid(-4.2,-5.4,1.6,1.6,4);for(const[x,z,r,up]of H.lamps)m.lamp(x,z,r,up);
  const{w,d,L,E,g,a,e}=yard(m,p,H);
  const go=p.reach||2.7,y1=D/2-5.9;m.box(g,0,(y1+D/2+go)/2,3.9,.06,D/2+go-y1,N.slab,18);
  for(let i=0;i<5;i++)m.box(-.6+i*.62,0,D/2-5.5+Math.min(i,2)*.25,.5,.05,1.1,N.slab,18);
  /* planting: a bed along the front wall, a clipped hedge down one side, and a tree or a palm at the back */
  m.box((L+a)/2-.2,0,d-.75,a-L-.7,.07,1.05,N.soil,0);m.solid((L+a)/2-.2,d-.75,a-L-.7,1.05,1.2);
  for(let i=0,n=Math.floor((a-L-1)/1.15);i<n;i++)((i+k)%2?reeds:agave)(m,L+.9+i*1.15,d-.75,(i+k)%2?.62:.72);
  m.box(-w+.5,0,-.5,.7,1,D-3.9,lin('#33501f'),0);if(!m.many)for(let z=-d+1.2;z<d-2.2;z+=.8)m.leaves(-w+.55,.62,z,.55,18,.21,lin('#3f6426'),1);m.solid(-w+.55,-.5,1,D-3.4,1.3);
  if(k%2){m.palm(L+2.4,-d+2.6,7);m.solid(L+2.4,-d+2.6,.6,.6,6);m.solid(L+2.4,-d+2.6,7,7,9,4)}else{m.tree(W/2-3,-D/2+2.6,5,1.8,m.many?110:220,lin('#4f7a30'));m.solid(W/2-3,-D/2+2.6,.8,.8,3);m.solid(W/2-3,-D/2+2.6,4.6,4.6,8,3)}}
