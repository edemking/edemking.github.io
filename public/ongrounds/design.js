/* design.js: a home made from choices. Its shape, floors, roof, windows, colours and extras, and what the ground around it is made of.
   The choices are kept on the plot as look:{shape,roof,tone,win,wall,trim,floor,paving,yard,with:[...]}. Anything left out is the first in its list.
   Links store a choice by its place in these lists, so only ever add to the end.
   Everything is drawn inside w × d, which is the outer edge of the roof, with the front door towards +z. */
const Design=(()=>{
  MAT.brick=22;MAT.flag=23;MAT.gravel=24;MAT.tile=25;MAT.terrazzo=26;MAT.boards=27;
  const N=NEW,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),c=(name,hex,mat)=>({name,hex,col:lin(hex),mat});
  const LISTS={
    shape:{full:{name:'Simple'},ell:{name:'L shape'},court:{name:'Courtyard'}},
    roof:{flat:{name:'Flat'},hip:{name:'Four slopes'},gable:{name:'Two slopes'},shed:{name:'One slope'}},
    tone:{char:c('Charcoal','#33363a',2),red:c('Clay red','#762c1c',2),brown:c('Brown','#553828',2),green:c('Green','#41604c',2),blue:c('Blue','#3a5670',2),silver:c('Silver','#a7abad',2)},
    win:{wide:{name:'Wide'},tall:{name:'Floor to ceiling'},small:{name:'Small'}},
    wall:{white:c('White','#f0ede6',16),cream:c('Cream','#e6dccb',16),sand:c('Sand','#d0ad7f',16),clay:c('Terracotta','#a96c54',16),sage:c('Sage','#a2ab8c',16),grey:c('Grey','#9b9891',16),brick:c('Brick','#94503a',22),stone:c('Stone','#8f8578',17)},
    trim:{timber:c('Timber','#7b5840',15),pale:c('Pale wood','#b78f60',15),black:c('Black wood','#35322f',15),stone:c('Stone','#6d675f',17),brick:c('Brick','#94503a',22),white:c('White','#f0ede6',16)},
    floor:{slab:c('Stone slabs','#cbc5ba',18),boards:c('Timber deck','#94704e',27),tile:c('Clay tiles','#a2573f',25),terrazzo:c('Terrazzo','#d9d3c7',26),flag:c('Natural stone','#a59b8a',23)},
    paving:{slab:c('Stone slabs','#cbc5ba',18),grey:c('Grey blocks','#96928b',8),red:c('Red blocks','#87452f',8),flag:c('Natural stone','#a59b8a',23),gravel:c('Gravel','#bcae98',24),tile:c('Clay tiles','#a2573f',25),boards:c('Timber deck','#94704e',27)},
    yard:{grass:c('Grass','#5f6f3c',20),gravel:c('Gravel','#bcae98',24),sand:c('Sand','#c9ab7c',3),paved:{name:'Paved all over'}},
    with:{porch:{name:'Porch'},garage:{name:'Garage'},balcony:{name:'Balcony'},deck:{name:'Roof terrace'},solar:{name:'Solar panels'}}};
  const KEYS=Object.keys(LISTS).filter(k=>k!=='with'),EXTRAS=Object.keys(LISTS.with),first=k=>Object.keys(LISTS[k])[0];
  const full=look=>(look=look||{},{...Object.fromEntries(KEYS.map(k=>[k,look[k]||first(k)])),with:look.with||[]});
  /* what each choice needs, so it can be refused in words: a smallest size, two floors or a flat roof */
  const NEEDS={ell:{w:7.5,d:7},court:{w:9.5,d:8},porch:{w:0,d:6},garage:{w:8.5,d:6},balcony:{w:0,d:6,floors:2},deck:{w:6,d:7,roof:'flat'},solar:{w:4,d:6}};
  const lacks=(k,w,d,floors,look)=>{const n=NEEDS[k];return!n?null:n.roof&&full(look).roof!==n.roof?'roof':n.floors>floors?'floors':w<n.w-.005||d<n.d-.005?'size':null};
  /* where everything stands: the main block across the back, any wings that reach forward, and the open place between them */
  function lay(w,d,floors,look){const k=full(look),ok=q=>!lacks(q,w,d,floors,look),has=q=>k.with.includes(q)&&ok(q),shape=ok(k.shape)?k.shape:'full',e=k.roof==='flat'?.35:.55,X0=-w/2+e,X1=w/2-e,zb=-d/2+e,zf=d/2-e,garage=has('garage'),porch=has('porch'),balcony=has('balcony'),cover=porch||balcony;
    const back=shape==='ell'?clamp(d*.32,1.9,3.6):shape==='court'?clamp(d*.42,2.6,5):cover?clamp(d*.21,1.3,2.3):garage?1.3:0,zm=back?d/2-back:zf,ww=shape==='court'?clamp(w*.29,2.5,4.2):shape==='ell'?w*.4:0,right=garage?Math.max(3.7,ww):ww,wings=[];
    if(shape==='court')wings.push({x0:X0,x1:X0+ww});if(right)wings.push({x0:X1-right,x1:X1,garage});const o0=shape==='court'?X0+ww:X0,o1=right?X1-right:X1,pz=shape==='full'?d/2:Math.min(zm+2.3,d/2);
    return{...k,w,d,floors,shape,e,X0,X1,zb,zf,zm,wings,o0,o1,pz,back,garage,porch,balcony,cover,deck:has('deck'),solar:has('solar'),H:floors*3.1+.35}}
  const rise=(roof,W,D)=>roof==='flat'?.35:roof==='shed'?clamp(D*.14,.5,1.5):Math.min(W,D)/2*(roof==='hip'?.55:.6);
  const mainRoof=L=>({x0:-L.w/2,x1:L.w/2,z0:-L.d/2,z1:!L.back?L.d/2:L.floors===1&&L.porch?L.pz:L.shape==='full'&&(L.roof==='flat'||L.floors===1)?L.d/2:L.zm+L.e});
  const top=(w,d,floors,look)=>{const L=lay(w,d,floors,look),R=mainRoof(L);return L.H+rise(L.roof,R.x1-R.x0,R.z1-R.z0)+(L.roof==='flat'?L.deck?2.75:L.solar?.2:0:.2)};
  /* the ground it really covers, as boxes [x0,x1,z0,z1]: the blocks, then the covered porch */
  const ground=(w,d,floors,look)=>{const L=lay(w,d,floors,look);return[[-w/2,w/2,-d/2,L.back?L.zm:d/2],...L.wings.map(q=>[Math.max(-w/2,q.x0-L.e),Math.min(w/2,q.x1+L.e),L.zm,d/2]),...(L.cover?[[L.o0>L.X0?L.o0+L.e:-w/2,L.o1<L.X1?L.o1-L.e:w/2,L.zm,L.pz,1]]:[])]};
  const area=(w,d,floors,look)=>ground(w,d,floors,look).reduce((a,[x0,x1,z0,z1])=>a+(x1-x0)*(z1-z0),0);
  /* where the front door is along its wall, and where its step ends */
  const doorAt=L=>{const l=L.o1-L.o0,n=Math.max(1,Math.floor(l/2.7));return L.o0+((n-1>>1)+.5)*l/n};
  const door=(w,d,floors,look)=>{const L=lay(w,d,floors,look);return[doorAt(L),L.back?(L.cover?L.pz-.12:Math.min(L.pz,L.zf))+.24:L.zm+.5]};
  /* the middle of the garage door, if there is a garage */
  const garage=(w,d,floors,look)=>{const L=lay(w,d,floors,look),q=L.wings.find(q=>q.garage);return q?[(q.x0+q.x1)/2,L.zf]:null};
  /* floor space inside the walls, on every floor, garage included. Porches, terraces and balconies are not in it */
  const floor=(w,d,floors,look)=>{const L=lay(w,d,floors,look);return floors*((L.X1-L.X0)*(L.zm-L.zb)+L.wings.reduce((a,q)=>a+(q.x1-q.x0)*(L.zf-L.zm),0))};
  /* swaps the colours a shape was drawn in for the ones chosen. slab is what its floors or paving are made of */
  const paint=(look,slab)=>{const k=full(look),m=new Map(),w=LISTS.wall[look?.wall],t=LISTS.trim[look?.trim];if(w)for(const q of[N.white,N.warm])m.set(q,[w.col,w.mat,16]);if(t)m.set(N.timber,[t.col,t.mat,15]);const s=LISTS[slab][k[slab]];m.set(N.slab,[s.col,s.mat,18]);return m};
  const yard=look=>{const k=full(look),q=k.yard==='paved'?LISTS.paving[k.paving]:LISTS.yard[k.yard];return k.yard==='grass'?[N.lawn,20]:[q.col,q.mat]};

  /* own: parts to draw another way, for a home that is still being built (see stages.js) */
  /* wins: the windows its rooms ask for, floor by floor (see rooms.js). Without them the windows are spaced evenly */
  function build(m,w,d,floors,look,wins,own){
    const{b,glass,rail,solar,lamp,post}={...parts(m),...own},L=lay(w,d,floors,look),{e,X0,X1,zb,zf,zm,H,roof}=L,tone=LISTS.tone[L.tone].col,lamps=[],up=floors>1,wood=LISTS.trim[L.trim].mat===15?N.timber:N.char;
    /* a run of windows along one wall, with the front door in the middle bay of the run if it has one */
    const row=(side,at,a,z,f,{door,tall}={})=>{const l=z-a,n=Math.max(1,Math.floor(l/2.7)),g=l/n,y=.35+f*3.1,kind=tall?'tall':L.win;
      for(let i=0;i<n;i++){const mid=a+(i+.5)*g;if(door&&i===(n-1>>1)){const r=Math.min(1,g*.46);b(mid-r,mid+r,.35,3.3,at,at+.05,N.timber,15);const q=Math.min(.62,r*.72);b(mid-q,mid+q,.35,2.8,at+.05,at+.11,N.char,16);b(mid+q*.66,mid+q*.66+.05,1,2,at+.11,at+.2,N.grey,7);door.x=mid;continue}if(wins)continue;
        const[W,sill,h]=kind==='tall'?[Math.min(2.7,g*.76),.03,2.45]:kind==='wide'?[Math.min(2.1,g*.64),.9,1.4]:[Math.min(.95,g*.42),1.05,1.1];if(W>.45)glass(side,at,mid,W,y+sill,h,Math.max(1,Math.round(W/.95)),Math.min(3.4,(side==='f'||side==='b'?d:w)*.5))}};
    /* floors, then walls */
    b(X0-.08,X1+.08,0,.35,zb-.08,zm,N.slab,18);b(X0,X1,.35,H,zb,zm,N.white,16);
    for(const q of L.wings){b(q.x0,q.x1,0,H,zm,zf,N.white,16);if(q.x1===X1)b(X1-.1,X1+.08,0,.35,zm,zf,N.slab,18);if(q.x0===X0)b(X0-.08,X0+.1,0,.35,zm,zf,N.slab,18);const mid=(q.x0+q.x1)/2;if(q.garage){b(mid-1.5,mid+1.5,.05,2.6,zf,zf+.07,wood,15);b(mid-1.7,mid+1.7,2.72,2.84,zf,Math.min(d/2,zf+.5),tone,16);lamp(mid-.7,mid+.7,2.72,zf+.2);lamps.push([mid,zf+.9,3.8])}else row('f',zf,q.x0,q.x1,0);if(up)row('f',zf,q.x0,q.x1,1)}
    if(L.back>2.5&&L.shape!=='full')for(const q of L.wings)for(let f=0;f<floors;f++)if(q.x0>0)row('l',q.x0,zm+.2,zf-.2,f);else row('r',q.x1,zm+.2,zf-.2,f);
    if(up)for(const[x0,x1,z]of[[X0,X1,zm],...L.wings.map(q=>[q.x0,q.x1,zf])])b(x0+.01,x1-.01,3.36,3.48,z-.02,z+.03,tone,16);
    const door={};row('f',zm,L.o0,L.o1,0,{door});if(up)row('f',zm,L.o0,L.o1,1,{tall:L.balcony});
    for(let f=0;f<floors;f++){row('b',zb,X0,X1,f);row('l',X0,zb,L.shape==='court'?zf:zm,f);row('r',X1,zb,L.wings.some(q=>q.x1===X1)?zf:zm,f)}
    wins?.forEach((l,f)=>l.forEach(v=>glass(v.side,v.at,v.mid,v.w,.35+f*3.1+v.sill,v.h,v.n,3)));
    /* the open place in front of the door: a porch, a balcony over it, or an open terrace */
    const pz=L.pz,o0=L.o0,o1=L.o1;
    if(L.back){const ez=L.cover?pz-.12:Math.min(pz,zf);b(o0,o1,0,.3,zm,ez,N.slab,18);b(door.x-.9,door.x+.9,0,.16,ez,ez+.34,N.slab,18)}else b(door.x-.9,door.x+.9,0,.18,zm,zm+.6,N.slab,18);
    if(L.cover){const n=Math.max(1,Math.round((o1-o0)/3.6)),free0=!L.wings.some(q=>q.x1===o0)||pz<d/2,y=L.floors===1?H:3.2;for(let i=0;i<=n;i++){if(i===n&&L.wings.length&&zf>pz-.3)continue;if(i===0&&L.shape==='court'&&zf>pz-.3)continue;const x=clamp(o0+(o1-o0)*i/n,o0+.1,o1-.1);post(x,pz-.3,.3,y,N.timber,15)}
      if(up){if(L.balcony){b(o0,o1,3.2,3.45,zm,pz,N.slab,18);b(o0,o1,3.16,3.2,zm,pz-.05,N.timber,15);rail(o0+.04,o1-.04,pz-.07,pz-.07,3.45);if(L.shape==='full'||pz>zf)for(const x of[o0+.04,o1-.04])if(x<0||!L.wings.length)rail(x,x,zm,pz-.07,3.45);lamps.push([(o0+o1)/2,(zm+pz)/2,3.4,1])}
        else if(roof==='flat')b(o0,o1,3.2,3.45,zm,pz,tone,16);else m.extrude((o0+o1)/2,0,1,[[zm,3.95],[pz,3.2],[pz,3.34],[zm,4.09]],o1-o0,tone,2)}
      const k=Math.max(1,Math.round((o1-o0)/2.4));for(let i=0;i<k;i++)lamp(o0+(i+.5)*(o1-o0)/k-.2,o0+(i+.5)*(o1-o0)/k+.2,(up?3.16:roof==='flat'?H:H-.04)-.01,(zm+pz)/2);lamps.push([(o0+o1)/2,(zm+pz)/2+.4,Math.min(5,(o1-o0)*.6+1.6)])}else{lamp(door.x-.35,door.x+.35,3.22,zm+.14);lamps.push([door.x,zm+.9,3.6])}
    lamps.push([0,-d/2-.6,3]);
    /* the roof. Returns a way to lay panels on it */
    const R=mainRoof(L),W=R.x1-R.x0,D=R.z1-R.z0,rh=rise(roof,W,D),cx=0,cz=(R.z0+R.z1)/2;
    const gable=(x0,x1,z0,z1,y,h,along)=>{const A=along?z0:x0,B=along?z1:x1,C=(A+B)/2,l=along?x1-x0:z1-z0,X=(x0+x1)/2,Z=(z0+z1)/2,ax=along?1:0,px=along?X:0,pz=along?0:Z,i=e-.02,lift=h*i/((B-A)/2);
      for(const q of[A,B])m.extrude(px,pz,ax,[[q,y],[C,y+h],[C,y+h+.16],[q,y+.16]],l,tone,2);m.extrude(px,pz,ax,[[A+i,y-.02],[B-i,y-.02],[B-i,y+lift-.03],[C,y+h-.03],[A+i,y+lift-.03]],l-2*i,N.white,16)};
    const hip=(x0,x1,z0,z1,y,h)=>{m.box((x0+x1)/2,y-.02,(z0+z1)/2,x1-x0,.16,z1-z0,N.white,0);m.hip((x0+x1)/2,y+.12,(z0+z1)/2,x1-x0,z1-z0,h,tone)};
    const wide=W>=D;
    if(roof==='flat'){b(R.x0,R.x1,H,H+.35,R.z0,R.z1,tone,16);if(!L.deck)m.flat(cx,cz,W-.5,D-.5,H+.36,N.grey,24)}else if(roof==='hip')hip(R.x0,R.x1,R.z0,R.z1,H,rh);else if(roof==='gable')gable(R.x0,R.x1,R.z0,R.z1,H,rh,wide);
    else{m.extrude(0,0,1,[[R.z0,H],[R.z1,H+rh],[R.z1,H+rh+.2],[R.z0,H+.2]],W,tone,16);const q=Math.min(R.z1-.02,zm),s=z=>H+rh*(z-R.z0)/D-.01;m.extrude(0,0,1,[[zb,H-.02],[q,H-.02],[q,s(q)],[zb,s(zb)]],X1-X0,N.white,16);if(rh>.8){const n=Math.max(1,Math.floor((X1-X0)/2.4)),g=(X1-X0)/n;for(let i=0;i<n;i++)glass('f',q,X0+(i+.5)*g,g*.82,H+.14,Math.max(.3,s(q)-H-.32),2,3)}}
    if(R.z1<d/2-.01)for(const q of L.wings){const x0=Math.max(-w/2,q.x0-e),x1=Math.min(w/2,q.x1+e),V=x1-x0;if(roof==='flat'||roof==='shed')b(x0,x1,H,H+.35,roof==='shed'?zm:R.z1,d/2,tone,16);else{const z0=Math.min(cz,d/2-V);/* it dies into the main roof before the top, so nothing shows at the back */if(roof==='hip')hip(x0,x1,z0,d/2,H-.01,rise('hip',V,d/2-z0));else gable(x0,x1,z0,d/2,H-.01,V/2*.6,false)}}
    if(roof!=='flat'&&L.floors===1&&L.cover)b(o0+.02,o1-.02,H-.04,H-.02,zm,pz-.2,N.timber,15);
    if(L.deck){const y=H+.35,z1=Math.min(R.z1,d/2)-.2,x0=-w/2+.2,x1=w/2-.2,z0=-d/2+.2;b(x0+.1,x1-.1,y,y+.05,z0+.1,z1-.1,N.slab,18);rail(x0,x1,z1,z1,y);rail(x0,x1,z0,z0,y);rail(x0,x0,z0,z1,y);rail(x1,x1,z0,z1,y);b(x0+.4,x0+2.6,y,y+2.4,z0+.4,z0+2.7,N.white,16);b(x0+.3,x0+2.7,y+2.4,y+2.55,z0+.3,z0+2.8,tone,16);b(x0+1.05,x0+1.95,y+.05,y+2.1,z0+2.7,z0+2.76,wood,15);
      const px=x1-Math.min(3.4,w*.42),q0=z1-Math.min(3,(z1-z0)*.45),q1=z1-.35,qx=x1-.35;for(const x of[px,qx])for(const z of[q0,q1])post(x,z,y,y+2.3,N.timber,10);for(const z of[q0,q1])b(px-.1,qx+.1,y+2.3,y+2.44,z-.06,z+.06,N.timber,10);for(let x=px;x<=qx+.01;x+=.48)b(x-.04,x+.04,y+2.44,y+2.54,q0-.12,q1+.12,N.timber,10);b(px+.5,qx-.4,y+.05,y+.47,q0+.1,q0+.65,N.timber,15);lamp(px+.9,qx-.9,y+2.3,(q0+q1)/2);
      b(x0+.35,x0+2,y+.05,y+.5,z1-.75,z1-.3,N.char,16);m.leaves(x0+.8,y+.75,z1-.52,.42,46,.2,lin('#56792f'),.7);m.leaves(x0+1.55,y+.72,z1-.52,.42,46,.2,lin('#6b8a3a'),.7);lamps.push([(px+qx)/2,(q0+q1)/2,3,1])}
    if(L.solar){if(roof==='flat'){const n=Math.max(1,Math.min(5,Math.floor((w-(L.deck?4.2:1.6))/1.12)));if(!L.deck||d>=7)solar(L.deck?w/2-.7-Math.min(n,3)*1.12:-n*.56,-d/2+.7,H+.37,L.deck?Math.min(n,3):n)}
      else{/* panels lie on the slope that faces forward, or on the left when the ridge runs front to back */
        const alongX=wide||roof==='shed',half=roof==='shed'?D:(alongX?D:W)/2,run=roof==='hip'?Math.abs(W-D)+(half*.7):(alongX?W:D)-1.4,clear=alongX&&roof!=='shed'&&R.z1<d/2-.01?[L.o0+(L.o0>X0?e:-.3),L.o1-e]:null,mid=clear?(clear[0]+clear[1])/2:cx,n=clamp(Math.floor((clear?Math.min(run,clear[1]-clear[0]-.6):run)/1.1),1,6),base=roof==='shed'?H+.2:H+.17,P=(u,s)=>{const y=roof==='shed'?base+rh*(1-s)+.05:base+rh*s+.05,t=(1-s)*half;return alongX?[mid+u,y,roof==='shed'?R.z1-s*D:cz+t]:[cx-t,y,cz+u]};
        const a=.2,z=Math.min(.78,a+1.75/Math.hypot(half,rh)+(half>4?.0:.05));for(let i=0;i<n;i++){const u=(i-n/2)*1.08,o=[cx,H-3,cz];m.quad(P(u,a),P(u+1,a),P(u+1,z),P(u,z),N.solar,28,o)}}}
    return lamps}

  /* ready designs. Each is only a set of choices, so every one can be changed afterwards */
  const READY=[
    {name:'Family bungalow',w:11.8,d:9.4,floors:1,look:{roof:'hip',tone:'brown',wall:'cream',with:['porch','garage']}},
    {name:'Courtyard home',w:11.8,d:9.6,floors:1,look:{shape:'court',win:'tall',wall:'sand',trim:'pale',floor:'tile',with:['porch']}},
    {name:'Brick gables',w:11.6,d:9.4,floors:2,look:{shape:'ell',roof:'gable',wall:'brick',trim:'black',with:['porch']}},
    {name:'Compact starter',w:7.4,d:8.6,floors:1,look:{roof:'shed',win:'tall',trim:'pale',floor:'boards',with:['porch','solar']}},
    {name:'Sky terrace',w:11,d:9.4,floors:2,look:{win:'tall',trim:'stone',floor:'boards',with:['porch','garage','balcony','deck']}},
    {name:'Two-storey family',w:11.8,d:9.6,floors:2,look:{shape:'ell',roof:'hip',tone:'red',with:['porch','garage','balcony','solar']}}];
  /* they also join the list an estate picks from, standing where the other homes stand */
  for(const q of READY){const z=5.3-q.d/2,look={wall:'white',trim:'timber',...q.look};HOMES.push({name:q.name,ready:q,top:top(q.w,q.d,q.floors,look),wall:look.wall==='white'?'white':'warm',gate:'char',panel:'timber',get lamps(){const l=build(new PlanMesh(),q.w,q.d,q.floors,look).map(([x,l,r,u])=>[x,l+z,r,u]);Object.defineProperty(this,'lamps',{value:l});return l},
    build(m){const{c,f,s,paint:was}=m;m.at(m.W(0,z),f,s);m.paint=paint(look,'floor');build(m,q.w,q.d,q.floors,look);m.at(c,f,s);m.paint=was}})}
  /* the choices in words, leaving out any that don't fit */
  const words=(w,d,floors,look)=>{const L=lay(w,d,floors,look),has=EXTRAS.filter(k=>L[k]).map(k=>LISTS.with[k].name.toLowerCase());return[L.shape==='full'?'':LISTS.shape[L.shape].name,`${LISTS.roof[L.roof].name.toLowerCase()==='flat'?'flat roof':`roof with ${LISTS.roof[L.roof].name.toLowerCase()}`}`,`${LISTS.wall[L.wall].name.toLowerCase()} walls`,...has].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase())};
  return{words,LISTS,KEYS,EXTRAS,READY,NEEDS,full,lacks,lay,top,ground,area,floor,door,garage,paint,yard,build}
})();
