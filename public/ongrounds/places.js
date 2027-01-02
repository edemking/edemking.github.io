/* places.js: the shared places on a surveyed estate. What a name on the plan means, its colour and sign on the drawing, and a building for it in 3D.
   Every shape is drawn in full around its own middle, inside w × d metres, with its front towards +z. */
const Places=(()=>{
  const N=NEW,K=(name,tint,ink,icon,test)=>({name,tint,ink,icon,test,col:lin(tint),deep:lin(ink)});
  const TREE='M12 22v-8M12 14a5.5 5.5 0 1 1 .01 0z',CROSS='M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',TOWN='M4 21V8h7M11 21V3h9v18M2 21h20M14.5 8h2M14.5 12h2M7 12h1M7 16h1';
  /* tried in this order, so "P. Ground/E. Center" is a place to play before it is a centre */
  const KINDS={
    parking:K('Car park','#b9c0cb','#4a5568','M7 21V3h6a5 5 0 0 1 0 10H7',/car ?park|parking/i),
    pharmacy:K('Pharmacy','#8fe0b0','#0f7a46',CROSS,/pharm|chemist/i),
    clinic:K('Clinic','#ffb3b8','#c0263a',CROSS,/clinic|hospital|health|medical/i),
    care:K('Day care','#ffd0ea','#b0307f','M12 3a9 9 0 1 0 .01 0zM9 10v.01M15 10v.01M8 14c2 3 6 3 8 0',/day ?care|nursery|cr[eè]che|kinder/i),
    school:K('School','#ffe27a','#8a5a00','M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',/school|college|academy/i),
    market:K('Market','#ffbf80','#b14a00','M3 9l2-5h14l2 5zM5 9v11h14V9M3 9c0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0',/market/i),
    police:K('Police station','#a9c4ff','#1f48b0','M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z',/police/i),
    fire:K('Fire station','#ff9d8a','#b3200e','M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 3 2 3-5z',/fire/i),
    worship:K('Place of worship','#dcc7ff','#6a3bb5','M5 21v-9a7 7 0 0 1 14 0v9zM10 21v-6a2 2 0 0 1 4 0v6',/church|chapel|mosque|worship|prayer/i),
    play:K('Play ground','#9be15d','#2f7a10','M12 3a9 9 0 1 0 .01 0zM3 12h18M12 3c4 5 4 13 0 18M12 3c-4 5-4 13 0 18',/play|pitch|ground|football|sport|recreat/i),
    gym:K('Gym and arena','#ffcf5c','#8a5200','M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',/gym|arena|stadium/i),
    hall:K('Events centre','#ffb8e6','#a8217f','M12 2l3 7 7 .6-5.3 4.7L18.3 22 12 18l-6.3 4 1.6-7.7L2 9.6 9 9z',/event|hall|community|cent(er|re)/i),
    ware:K('Warehouse','#cfd3c2','#555b41','M2 21V9l10-6 10 6v12zM7 21v-8h10v8',/ware|storage|depot/i),
    mall:K('Shops and offices','#9fe0f5','#0a6b8a',TOWN,/mall|commerc|mixed|office|plaza|business/i),
    shop:K('Shop','#ffd29e','#a84f00','M5 8h14l1 13H4zM9 8a3 3 0 0 1 6 0',/shop|store/i),
    utility:K('Utility area','#a8d8ea','#1f6f8b','M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z',/utilit|water|power|borehole/i),
    park:K('Park','#a5d977','#2f6b1a',TREE,/\bpark\b|garden/i),
    green:K('Open green','#bfe09a','#3f6b25',TREE,/reserv|green|open/i)};
  const of=name=>{const n=(name||'').trim();if(!n)return'green';for(const k in KINDS)if(KINDS[k].test.test(n))return k;return'mall'};
  const L=lin,sun=L('#ffb52e'),red=L('#d8331f'),blue=L('#2566c8'),leaf=L('#35a04a'),pink=L('#d23c8c'),sky_=L('#37a8d0'),cream=L('#f6ead2'),GAY=[red,sun,blue,leaf,pink,sky_];
  const home=m=>m.at([0,0],[0,1]);
  /* a small car or van, nose towards +z */
  function car(m,x,z,c,van){const s=van?1.15:1,h=van?2.1:1.42;m.extrude(x,z,1,van?[[-2.5,.35],[2.5,.35],[2.5,1.05],[2.05,2.1],[-2.5,2.1]]:[[-2.1,.3],[2.1,.3],[2.1,.78],[1.15,.92],[-2.1,.95]],1.78*s,c,7);
    if(!van){m.extrude(x,z,1,[[-1.85,.94],[1.1,.9],[.45,h],[-1.3,h]],1.58,C.glass,7);m.box(x,h-.02,z-.42,1.5,.06,1.8,c,7)}else m.extrude(x,z,1,[[2.08,1.1],[2.5,1.1],[2.12,1.95],[2.02,1.95]],1.7,C.glass,7);
    for(const a of[-1,1])for(const e of[-1,1])m.box(x+a*.8*s,0,z+e*1.35*s,.22,.62,.64,C.dark,0);m.box(x,.62,z+(van?2.5:2.1),1.5,.14,.05,N.lamp,19);m.box(x,.66,z-(van?2.5:2.1),1.5,.12,.05,red,7)}
  const truck=(m,x,z)=>{car(m,x,z+1.6,red,1);m.box(x,.5,z-2.4,2.1,1.9,4.6,red,7);m.box(x,1.1,z-2.4,2.16,.25,4.5,C.white,7);m.box(x-.3,2.4,z-1.4,.12,.12,6,N.grey,7);m.box(x+.3,2.4,z-1.4,.12,.12,6,N.grey,7);for(const a of[-1,1])m.box(x+a*.95,0,z-3.4,.24,.8,.8,C.dark,0)};
  const tree=(m,x,z,c='#4f8a30',r=1.5)=>m.tree(x,z,3.6+r,r,110,L(c)),bed=(m,x,z,w,d,c)=>{m.box(x,0,z,w,.16,d,N.soil,0);const n=Math.min(70,w*d*9|0);for(let i=0;i<n;i++){const a=x+(m.r()-.5)*w*.9,b=z+(m.r()-.5)*d*.85;m.leaves(a,.34,b,.14,3,.13,i%3?c:L('#4f8a30'),.8)}};
  const flag=(m,x,z)=>{m.cyl(x,0,z,.06,7,C.white,7,8);[red,sun,leaf].forEach((c,i)=>m.box(x+.95,6.45-i*.4,z,1.8,.4,.04,c,0))},cross=(m,x,y,z,s,c)=>{m.box(x,y-s/2,z,s*.34,s,.1,c,19);m.box(x,y-s*.17,z,s,s*.34,.1,c,19)};
  /* the block most of them are made from: rooms behind glass on every floor, a coloured band, an entrance under a canopy */
  function block(m,x,z,w,d,floors,o={}){m.at([x,z],[0,1]);const{b,glass,solar,N:_}=parts(m),wall=o.wall||N.white,band=o.band||blue,X=w/2,Z=d/2,F=3.4,H=.3+floors*F,bays=Math.max(1,Math.round(w/4.6)),bw=w/bays,door=o.door===false?-1:bays>>1;
    b(-X-.5,X+.5,0,.3,-Z-.5,Z+2.4,N.slab,18);b(-X,X,.3,H,-Z,Z,wall,o.mat||16);
    for(let f=0;f<floors;f++){const y=.3+f*F;for(let i=0;i<bays;i++){const u=-X+bw*(i+.5);if(!f&&i===door){glass('f',Z,u,bw*.8,y+.02,2.7,4,4);continue}glass('f',Z,u,bw*(o.open?.86:.7),y+(o.open?.1:.85),o.open?2.5:1.75,3,4);if(i%2===0)glass('b',-Z,-u,bw*.5,y+1.1,1.3,2,4)}
      for(const s of['l','r'])for(let i=0,n=Math.max(1,Math.round(d/5));i<n;i++)glass(s,s==='l'?-X:X,-Z+d/n*(i+.5),d/n*.5,y+1,1.5,2,4);b(-X-.08,X+.08,y+F-.45,y+F-.05,-Z-.08,Z+.12,band,16)}
    b(-X-.45,X+.45,H,H+.4,-Z-.45,Z+.6,o.roof||C.white,16);b(-X-.45,X+.45,H+.4,H+.8,Z+.45,Z+.6,band,16);
    if(door>=0){const u=-X+bw*(door+.5);b(u-bw*.52,u+bw*.52,3.05,3.28,Z,Z+2.5,band,16);for(const s of[-1,1])b(u+s*bw*.46-.08,u+s*bw*.46+.08,.3,3.05,Z+2.1,Z+2.26,N.char,7);m.lamp(u,Z+1.5,6)}
    if(o.solar!==false&&w>11&&d>7)solar(-Math.min(6,w*.3),-Math.min(2.4,d*.2),H+.42,Math.min(10,Math.floor(w*.5)));m.solid(0,0,w,d,H);home(m);return H}
  const awning=(m,x0,x1,z,y,c)=>{const n=Math.max(2,Math.round((x1-x0)/.6)),e=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*e,o=[a,0,z-1];m.quad([a,y,z],[a+e,y,z],[a+e,y-.55,z+1.5],[a,y-.55,z+1.5],i%2?C.white:c,13,o);m.quad([a,y-.55,z+1.5],[a+e,y-.55,z+1.5],[a+e,y-.8,z+1.5],[a,y-.8,z+1.5],i%2?C.white:c,13,o)}};
  const stall=(m,x,z,c)=>{for(const a of[-1,1])for(const e of[-1,1])m.box(x+a*1.25,0,z+e*1.25,.08,2.3,.08,N.timber,10);m.hip(x,2.25,z,3.3,3.3,1,c);m.box(x,.75,z+.5,2.3,.1,1.1,N.timber,15);m.box(x,0,z+.5,2.1,.75,.9,cream,13);for(let i=0;i<4;i++)m.box(x-.84+i*.56,.85,z+.5,.46,.2,.75,GAY[(i+Math.abs(Math.round(x+z)))%6],0)};
  const bays_=(m,w,z0,z1,seed)=>{const n=Math.floor((w-3)/2.8);if(n<2||z1-z0<5)return;m.flat(0,(z0+z1)/2,w-1.5,z1-z0,.07,L('#4b4f57'),24);for(let i=0;i<=n;i++)m.flat(-n*1.4+i*2.8,z0+2.5,.1,4.6,.1,C.white,0);for(let i=0;i<n;i++)if((i*7+seed)%5<3)car(m,-n*1.4+1.4+i*2.8,z0+2.6,[C.white,red,N.char,sky_,L('#c9ccd1'),sun][(i*3+seed)%6])};
  const thing=(m,t,x,z)=>{m.at([x,z],[0,1]);Things.draw(m,t);home(m)};
  /* as many things to do as there is room for, laid out in rows */
  function games(m,w,d,z0=-d/2){const all=['pitch','ground','court','park','ground'],left=[...all];let z=z0+1;for(let row=0;row<4&&left.length;row++){let x=-w/2+1,deep=0;const put=[];for(let i=0;i<left.length;i++){const t=left[i],q=Things.KIND[t];if(x+q.w<=w/2-1&&z+q.d<=d/2-1){put.push([t,x+q.w/2,q]);x+=q.w+2;deep=Math.max(deep,q.d);left.splice(i--,1)}}if(!put.length)break;const shift=(w/2-1-(x-2))/2;for(const[t,u,q]of put)thing(m,t,u+shift,z+deep/2);z+=deep+2}return z}
  const DRAW={
    school(m,w,d){const bw=Math.min(w-4,40),bd=Math.min(10,d*.36),z=-d/2+bd/2+1.2,f=z+bd/2+3;block(m,0,z,bw,bd,2,{wall:L('#ffd873'),band:L('#1e5fbf'),roof:L('#a63a24')});const room=d/2-f;flag(m,-w/2+2.5,f+1);if(w>32&&room>18)thing(m,'court',0,f+9);else if(w>19&&room>14.5)thing(m,'ground',0,f+7.4);else for(let i=0;i<4;i++)tree(m,-w*.36+i*w*.24,d/2-2.2,i%2?'#d8481f':'#4f8a30',1.3)},
    care(m,w,d){const bd=Math.min(9,d*.4),z=-d/2+bd/2+1.2;block(m,0,z,Math.min(w-4,24),bd,1,{wall:cream,band:pink,roof:sun});if(w>19&&d/2-z-bd/2>17)thing(m,'ground',0,d/2-7.6);else if(d/2-z-bd/2>7)thing(m,'play',0,d/2-3.4)},
    clinic(m,w,d){const bd=Math.min(13,d*.42),bw=Math.min(w-4,34),z=-d/2+bd/2+1.2,H=block(m,0,z,bw,bd,2,{band:L('#14907a')});cross(m,bw*.36,H-1.9,z+bd/2+.2,1.9,red);bays_(m,Math.min(w,30),z+bd/2+4,d/2-.8,2);if(d/2-z-bd/2>9)car(m,-bw/2+2,z+bd/2+5.8,C.white,1);for(const s of[-1,1])bed(m,s*bw*.3,z+bd/2+3,bw*.25,.9,pink)},
    pharmacy(m,w,d){const bw=Math.min(w-3,13),bd=Math.min(8,d*.42),z=-d/2+bd/2+1,H=block(m,0,z,bw,bd,1,{band:leaf,open:true});cross(m,bw*.32,H+1.4,z+bd/2+.4,1.5,leaf);bays_(m,w-1,z+bd/2+3.2,d/2-.5,1)},
    police(m,w,d){const bw=Math.min(w-4,26),bd=Math.min(11,d*.4),z=-d/2+bd/2+1.2;block(m,0,z,bw,bd,2,{band:blue,wall:L('#e6edf7')});flag(m,-bw/2-1,z+bd/2+4);bays_(m,Math.min(w,26),z+bd/2+4,d/2-.8,4)},
    fire(m,w,d){const bw=Math.min(w-4,26),bd=Math.min(13,d*.45),z=-d/2+bd/2+1,F=z+bd/2,{b,lamp}=parts(m);b(-bw/2,bw/2,0,5.4,z-bd/2,F,L('#c8301c'),22);b(-bw/2-.4,bw/2+.4,5.4,5.9,z-bd/2-.4,F+1,C.white,16);const n=Math.max(2,Math.floor(bw*.66/4.8));for(let i=0;i<n;i++){const u=-bw/2+1+i*4.8;b(u,u+4,.05,4.2,F,F+.08,i%2?sun:C.white,15);lamp(u+1,u+3,4.5,F+.12)}b(bw/2-4,bw/2,5.9,11,z-2,z+2.2,L('#c8301c'),22);b(bw/2-4.3,bw/2+.3,11,11.4,z-2.3,z+2.5,C.white,16);m.solid(0,z,bw,bd,6);m.lamp(0,F+2,8);if(d/2-F>10)truck(m,-bw/2+3,F+5.6)},
    market(m,w,d){m.flat(0,0,w-1,d-1,.06,L('#d9b48a'),8);const nx=Math.max(1,Math.floor((w-3)/4.6)),nz=Math.max(1,Math.floor((d-3)/5.4)),step=Math.max(1,Math.ceil(nx*nz/42));let k=0;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if(k++%step===0)stall(m,(i-(nx-1)/2)*4.6,(j-(nz-1)/2)*5.4,GAY[(i*2+j*3)%6]);m.lamp(0,0,Math.min(w,d)*.5)},
    shop(m,w,d){const bw=Math.max(4,w-1.6),bd=Math.min(9,d*.55),z=-d/2+bd/2+.6,c=GAY[Math.round(w*7+d*3)%6];block(m,0,z,bw,bd,1,{band:c,open:true,solar:false,door:false});awning(m,-bw/2,bw/2,z+bd/2+.1,3.1,c);m.lamp(0,z+bd/2+1,5)},
    mall(m,w,d){const bw=Math.min(w-3,44),bd=Math.min(17,d*.46),z=-d/2+bd/2+1.2,f=w*d>1000?3:2,F=z+bd/2;block(m,0,z,bw,bd,f,{band:sky_,open:true});for(let i=0,n=Math.max(2,Math.round(bw/8));i<n;i++)awning(m,-bw/2+.6+i*bw/n,-bw/2+(i+1)*bw/n-.6,F+.1,3.1,GAY[i%6]);bays_(m,Math.min(w,44),F+4.2,Math.min(d/2-.8,F+12),3);for(const s of[-1,1])tree(m,s*(w/2-2),d/2-2.2,'#e0a52a',1.3)},
    gym(m,w,d){const bw=Math.min(w-4,30),bd=Math.min(16,d*.5),z=-d/2+bd/2+1.2,{b}=parts(m);block(m,0,z,bw,bd,2,{band:sun,wall:L('#3a3f4c'),open:true,roof:N.char});b(-bw*.3,bw*.3,7.5,8.6,z+bd/2+.3,z+bd/2+.6,sun,19);bays_(m,Math.min(w,30),z+bd/2+4,d/2-.8,1)},
    hall(m,w,d){const bw=Math.min(w-4,34),bd=Math.min(17,d*.45),z=-d/2+bd/2+1.2;block(m,0,z,bw,bd,1,{band:pink,open:true,wall:cream,solar:false});m.hip(0,4.1,z,bw+1.6,bd+1.6,4,L('#8e2f6c'));bays_(m,Math.min(w,34),z+bd/2+5,d/2-3,2);for(let i=0;i<4;i++)tree(m,-w*.4+i*w*.266,d/2-1.8,i%2?'#c2337f':'#4f8a30',1.3)},
    ware(m,w,d){const bw=Math.min(w-4,36),bd=Math.min(18,d*.55),z=-d/2+bd/2+1,F=z+bd/2,{b}=parts(m);b(-bw/2,bw/2,0,5.5,z-bd/2,F,L('#b8c4cc'),15);m.hip(0,5.5,z,bw+1,bd+1,2.6,L('#3a6ea5'));for(let i=0,n=Math.max(1,Math.floor(bw/7));i<n;i++){const u=(i-(n-1)/2)*7;b(u-2,u+2,.05,4,F,F+.1,sun,15)}m.solid(0,z,bw,bd,6);m.lamp(0,F+2,8);if(d/2-F>8)car(m,-3,F+4.5,C.white,1)},
    worship(m,w,d){const bw=Math.min(w-5,16),bd=Math.min(22,d*.6),z=-d/2+bd/2+1.5,{b,glass}=parts(m);b(-bw/2-.5,bw/2+.5,0,.3,z-bd/2-.5,z+bd/2+2,N.slab,18);b(-bw/2,bw/2,.3,5.6,z-bd/2,z+bd/2,N.white,16);m.hip(0,5.6,z,bw+1.2,bd+1.2,4.2,L('#6a3bb5'));for(const s of['l','r'])for(let i=0;i<4;i++)glass(s,s==='l'?-bw/2:bw/2,z-bd/2+bd/4*(i+.5),1.5,1.5,3.2,1,4);b(-1.6,1.6,.3,3.5,z+bd/2,z+bd/2+.12,N.timber,15);glass('f',z+bd/2+.02,0,3,3.8,1.6,3,4);m.solid(0,z,bw,bd,7);m.lamp(0,z+bd/2+2,7);for(const s of[-1,1])tree(m,s*(w/2-2),d/2-3,'#c2337f',1.4)},
    play(m,w,d){games(m,w,d)},
    parking(m,w,d){for(let z=-d/2+1,i=0;z+6<d/2;z+=11,i++)bays_(m,w,z,z+5.6,i)},
    utility(m,w,d){if(w>6&&d>6)thing(m,'tank',-w/2+3.2,-d/2+3.2);const{solar}=parts(m),n=Math.floor((w-8)/1.12);if(n>1)for(let z=-d/2+2;z+5<d/2;z+=5.4)solar(-w/2+7,z,.9,Math.min(n,16))},
    park(m,w,d){const big=w>25&&d>17;if(big)thing(m,'park',0,0);for(let i=0;i<4;i++)bed(m,(i%2?1:-1)*w*.3,(i<2?1:-1)*d*.34,Math.min(5,w*.2),1.2,GAY[i%5]);if(!big){m.flat(0,0,w*.8,1.6,.07,N.slab,18);m.flat(0,0,1.6,d*.8,.07,N.slab,18)}},
    green(){}};
  const draw=(m,kind,w,d)=>{home(m);(DRAW[kind]||DRAW.mall)(m,w,d);home(m)};
  return{KINDS,of,draw,car,GAY}})();
if(typeof module!=='undefined')module.exports=Places;
