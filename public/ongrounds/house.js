/* house.js: one home on one plot. How big it is, where it sits, how much space is left on each side, and its shape in 3D.
   plot.house is {x, z, turn} for one of the designs, or {x, z, turn, w, d, floors} for one made from choices, which are in plot.look (see design.js).
   plot.items are the things around it (see things.js), placed the same way.
   x and z are metres from the middle of the plot to the middle of the home: x to the right and z towards the road, as you face the plot from the road. */
const House=(()=>{
  const FT=.3048,STEP=15,SIDES=['front','left','right','back'],LEAST={plot:9.14,home:3.05},MOST={plot:100,home:40},near0=.005,known=[];
  const mm=v=>Math.round(v*1000)/1000,cm=v=>Math.round(v*100)/100,needOf={front:'front',back:'back',left:'side',right:'side'};
  /* a design's own size, measured from its shape: the outer edge of its walls and roofs, not its paving */
  const design=i=>known[i]||=(()=>{const m=new PlanMesh();HOMES[i].build(m);let a=[9e9,9e9],b=[-9e9,-9e9];for(let j=0;j<m.v.length;j+=10)if(m.v[j+1]>.5)[m.v[j],m.v[j+2]].forEach((v,k)=>{a[k]=Math.min(a[k],v);b[k]=Math.max(b[k],v)});return{w:b[0]-a[0],d:b[1]-a[1],c:[(a[0]+b[0])/2,(a[1]+b[1])/2],top:HOMES[i].top}})();
  const size=p=>p.house.w?{w:p.house.w,d:p.house.d,c:[0,0],top:Design.top(p.house.w,p.house.d,p.house.floors,p.look)}:design(p.style??0);
  /* from the home's own directions to the plot's */
  const place=p=>{const{x,z,turn}=p.house,a=turn*Math.PI/180,s=Math.sin(a),c=Math.cos(a);return(u,v)=>[x+u*c+v*s,z-u*s+v*c]};
  const edges=p=>{const{w,d}=size(p),at=place(p);return[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>at(a*w/2,b*d/2))};
  function spaces(p){const q=edges(p),x=q.map(c=>c[0]),z=q.map(c=>c[1]);return{front:p.d/2-Math.max(...z),back:Math.min(...z)+p.d/2,left:Math.min(...x)+p.w/2,right:p.w/2-Math.max(...x)}}
  /* each side: the space there is, the space asked for (if any), and whether that is enough. Past the edge is never enough */
  function check(plan){const p=plan.plots[0],s=spaces(p),g=plan.gaps||{};return SIDES.map(side=>{const has=s[side],need=g[needOf[side]]||null;return{side,has,need,over:has<-near0,ok:has>=(need||0)-near0}})}
  const cover=p=>{const{w,d}=size(p);return(p.house.w?Design.area(w,d,p.house.floors,p.look):w*d)/(p.w*p.d)};
  /* the home's real outline as boxes on the plot, for a drawing from above. porch marks the part that is only covered */
  const outline=p=>{const h=p.house,at=place(p);return h.w?Design.ground(h.w,h.d,h.floors,p.look).map(([x0,x1,z0,z1,porch])=>({porch:!!porch,l:[[x0,z1],[x1,z1],[x1,z0],[x0,z0]].map(([u,v])=>at(u,v))})):[]};
  const solo=plan=>plan.plots.length===1&&!!plan.plots[0].house&&!plan.estate;
  /* where the drive runs from the gateway: nothing may stand on it. It stops short of a home that is in the way */
  const drive=p=>{const g=p.w*.22,h=p.house,S=size(p),a=h.turn*Math.PI/180,s=Math.sin(a),c=Math.cos(a),far=(x,z)=>{const u=x-h.x,v=z-h.z,q=[u*c-v*s,u*s+v*c];return Math.hypot(Math.max(0,Math.abs(q[0])-S.w/2),Math.max(0,Math.abs(q[1])-S.d/2))};let y1=p.d/2-.3;while(y1>p.d/2-11&&[-1.9,-.95,0,.95,1.9].every(x=>far(g+x,y1)>.15))y1-=.25;return{g,y1,far}};
  /* the paved ways on a plot: the drive from the gate, a path from the front door to it, and a way in to the garage */
  function ways(p){const h=p.house,S=size(p),at=place(p),a=h.turn*Math.PI/180,out=[Math.sin(a),Math.cos(a)],D=p.d,bad=troubles(p),items=(p.items||[]).filter((q,i)=>!bad[i]).map(q=>Things.box(q)),free=(x,z,w,d)=>!items.some(o=>hits({c:[x,z],f:[0,1],w,d},o)),{g,y1:end,far}=drive(p);
    let y1=end;while(y1<D/2-4.2&&!free(g,y1+.2,3.9,.4))y1+=.25;for(let z=y1;z<D/2-4;z+=.5)if(!free(g,z,3.9,.5))y1=z+.5;
    const own=!!h.w,L=own?[h.w,h.d,h.floors,p.look]:null,rect=([x0,x1,z0,z1])=>({c:at((x0+x1)/2,(z0+z1)/2),f:out,w:x1-x0,d:z1-z0}),home=own?Design.ground(...L).map(rect):[body(p)],blocks=[...home,...items],front=S.d/2;
    const way=(q,half,w)=>{if(!q)return null;const[x,z]=own?q:[q[0]-S.c[0],q[1]-S.c[1]];return wayTo(p,{from:at(x,z),out,ahead:Math.max(0,front-z),blocks,goal:[g-w,g+w,y1,D/2]},half)};
    return{g,y1,far,free,items,path:way(own?Design.door(...L):HOMES[p.style??0].door,FOOT,1.75),car:way(own?Design.garage(...L):[4,5.9],CAR,.5)}}
  const body=p=>{const{w,d}=size(p),a=p.house.turn*Math.PI/180;return{c:[p.house.x,p.house.z],f:[Math.sin(a),Math.cos(a)],w,d}},WALL=.35;
  const past=(p,o)=>corners(o).some(([x,z])=>Math.abs(x)>p.w/2-WALL+.01||Math.abs(z)>p.d/2-WALL+.01);
  /* only the first few metres inside the gate must stay open: the rest of the drive gives way to what is placed there */
  const way=p=>({c:[p.w*.22,p.d/2-2],f:[0,1],w:4.2,d:4});
  /* what is wrong with where one thing stands, in words, or nothing */
  const wrong=(p,q,others)=>{const o=Things.box(q),what=Things.KIND[q.type].what;if(past(p,o))return`The ${what} goes past the edge of the plot.`;if(hits(o,body(p)))return`The ${what} overlaps the home.`;if(hits(o,way(p)))return`The ${what} is in the way of the gate.`;const t=others.find(t=>hits(o,Things.box(t)));return t?t.type===q.type?`Two ${what}s overlap.`:`The ${what} overlaps the ${Things.KIND[t.type].what}.`:''};
  const troubles=p=>(p.items||[]).map((q,i,l)=>wrong(p,q,l.slice(0,i)));
  const trouble=plan=>troubles(plan.plots[0]).find(Boolean)||'';
  /* keep a thing inside the wall, however it is turned */
  const keepIn=(p,q)=>{const l=corners({...Things.box(q),c:[0,0]}),X=Math.max(...l.map(c=>c[0])),Z=Math.max(...l.map(c=>c[1])),a=Math.max(0,p.w/2-WALL-X),b=Math.max(0,p.d/2-WALL-Z);q.x=mm(Math.max(-a,Math.min(a,q.x)));q.z=mm(Math.max(-b,Math.min(b,q.z)));return q};
  /* the first free spot for a new thing: behind the home if there is room, then beside it, then in front */
  const room=(p,type,pool)=>spot(p,type,pool,doorway(p))||spot(p,type,pool);
  /* the ground just outside the front door, which a new thing keeps clear of if it can */
  const doorway=p=>{const h=p.house,S=size(p),[x,z]=h.w?Design.door(h.w,h.d,h.floors,p.look):HOMES[p.style??0].door.map((v,i)=>v-S.c[i]),a=h.turn*Math.PI/180,end=Math.max(z,S.d/2)+1.6;return{c:place(p)(x,(z+end)/2),f:[Math.sin(a),Math.cos(a)],w:1.8,d:end-z}};
  const spot=(p,type,pool,keep)=>{const more=pool?{pool}:{};const l=p.items||[];for(const turn of[0,90]){const t={type,x:0,z:0,turn,...more},A=corners(Things.box(t)),X=p.w/2-WALL-Math.max(...A.map(c=>c[0])),Z=p.d/2-WALL-Math.max(...A.map(c=>c[1]));if(X<0||Z<0)continue;for(let z=-Z;z<=Z+.001;z+=.5)for(let k=0;k*.5<=X+.001;k++)for(const s of k?[-1,1]:[1]){const q={type,x:mm(s*k*.5),z:mm(z),turn,...more};if(!(keep&&hits(Things.box(q),keep))&&!wrong(p,q,l))return q}}return null};
  /* the way round to look from, so the home hides as little as it can of what is around it. Degrees, like the camera; the front is 0 */
  const lookFrom=(p,el)=>{const l=(p.items||[]).map(q=>Things.box(q)),b=body(p),top=size(p).top,rise=Math.tan(el*Math.PI/180),seen=az=>{const d=[-Math.sin(az*Math.PI/180),Math.cos(az*Math.PI/180)];let n=0;for(const o of l)for(const c of[o.c,...corners(o)]){let ok=1;for(let s=.5;s<25&&ok;s+=.5)if(s*rise<top&&inside(b,[c[0]+d[0]*s,c[1]+d[1]*s]))ok=0;n+=ok}return n};let best=-24,most=seen(-24);for(const az of[24,-50,50,-75,75,-105,105,-140,140]){const n=seen(az);if(n>most){most=n;best=az}}return best};
  /* half way between the spaces asked for */
  const middle=plan=>{const g=plan.gaps||{},h=plan.plots[0].house;h.x=0;h.z=mm(((g.back||0)-(g.front||0))/2)};
  /* keep the middle of the home on the plot, and let an edge settle exactly on the space asked for when it is close */
  function settle(plan,pull=.3){const p=plan.plots[0],h=p.house;h.x=Math.max(-p.w/2,Math.min(p.w/2,h.x));h.z=Math.max(-p.d/2,Math.min(p.d/2,h.z));
    if(pull){const c=check(plan),by=Object.fromEntries(c.map(q=>[q.side,q.need?q.need-q.has:9]));const x=Math.abs(by.left)<Math.abs(by.right)?by.left:-by.right,z=Math.abs(by.back)<Math.abs(by.front)?by.back:-by.front;if(Math.abs(x)<=pull)h.x+=x;if(Math.abs(z)<=pull)h.z+=z}h.x=mm(h.x);h.z=mm(h.z)}
  /* the road always runs along the front of the plot, whatever size the plot is */
  function lay(plan){const p=plan.plots[0],r=plan.roads[0],L=Math.round(Math.max(p.w*.9,26)),z=cm(p.d/2+VERGE+r.w/2);p.c=[0,0];p.f=[0,1];r.a=[-L,z];r.b=[L,z];plan.gate=gateOn(r,true);plan.offer=p.id;return plan}
  const blank=()=>{const plan={...Project.blank(),unit:'ft',roads:[{id:'R1',name:'Road 1',a:[0,0],b:[1,0],w:8,built:true}],plots:[{id:'P1',name:'1',c:[0,0],f:[0,1],w:cm(70*FT),d:cm(100*FT),home:'planned',style:0,house:{x:0,z:0,turn:0}}]};return lay(plan)};
  /* lengths are shown rounded down, so a side is never said to have space it hasn't got */
  const show=(v,unit)=>{const f=unit==='ft',n=Math.floor(Math.abs(v)/(f?FT:1)*10+(f?.2:.06))/10;return`${n.toFixed(f&&n%1===0?0:1)} ${f?'ft':'m'}`},both=(w,d,unit)=>unit==='ft'?`${show(w,'ft').slice(0,-3)} × ${show(d,'ft')}`:`${show(w,'m').slice(0,-2)} × ${show(d,'m')}`;
  function verdict(plan){const c=check(plan),u=plan.unit,over=c.filter(q=>q.over),low=c.filter(q=>!q.ok&&!q.over),names={front:'front',back:'back',left:'left',right:'right'},and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
    if(over.length)return{ok:false,text:`It doesn’t fit. The home goes past the edge of the plot at the ${and(over.map(q=>names[q.side]))}.`};
    if(low.length)return{ok:false,text:`It doesn’t fit yet. Too close at the ${and(low.map(q=>`${names[q.side]} (${show(q.need-q.has+(u==='ft'?FT:1)*.0999-.005,u)} short)`))}.`};
    const g=plan.gaps||{},left=['front','side','back'].filter(k=>!g[k]);
    return left.length===3?{ok:null,text:'It’s inside the plot. Type the space you were told to leave and we’ll check it.'}:left.length?{ok:null,text:`So far so good. You haven’t said how much space to leave at the ${and(left.map(k=>k==='side'?'sides':k))}.`}:{ok:true,text:'It fits. Every side has the space you typed.'}}

  /* the home where it was put, inside the plot's wall, with planting only where there is room */
  /* n: how many stages stand, for a home that is still being built */
  function build(m,p,n=Stages.at){const h=p.house,own=!!h.w,S=size(p),H=own?{wall:'white',gate:'char',panel:'timber'}:HOMES[p.style??0],at=place(p),C=p.c,F=p.f,sp=spaces(p),a=h.turn*Math.PI/180,W=p.w,D=p.d;
    m.at(C,F);const mid=m.W(h.x,h.z),o=at(-S.c[0],-S.c[1]),from=m.W(o[0],o[1]),s=Math.sin(a),c=Math.cos(a),f=[F[1]*s+F[0]*c,-F[0]*s+F[1]*c];
    m.at(from,f);if(own&&n&&n<Stages.ALL){for(const[x,z,r,up]of Stages.draw(m,p,n))m.lamp(x,z,r,up);m.at(mid,f);m.solid(0,0,S.w,S.d,n===1?1:S.top);m.at(C,F);return Stages.site(m,p,n,drive(p).far)}m.paint=Design.paint(p.look,'floor');const open=own&&p.rooms&&Rooms.cut!=null,l=own?open?Rooms.build(m,p,Math.min(Rooms.cut,h.floors-1)):Design.build(m,S.w,S.d,h.floors,p.look,p.rooms&&Rooms.windows(p)):(H.build(m),H.lamps);m.paint=Design.paint(p.look,'paving');for(const[x,z,r,up]of l)m.lamp(x,z,r,up);m.at(mid,f);m.solid(0,0,S.w,S.d,S.top);
    const Y=yard(m,p,H),bad=troubles(p),on=(p.items||[]).filter((q,i)=>!bad[i]).map(q=>({q,o:Things.box(q)})),{y1,far,free:clear,path,car}=ways(p),free=(x,z,w,d)=>clear(x,z,w,d)&&![path,car].some(q=>crosses(q,{c:[x,z],f:[0,1],w,d}));
    for(const{q,o}of on){const k=m.at(C,F).W(...o.c),[u,v]=o.f;m.at(k,[F[1]*u+F[0]*v,-F[0]*u+F[1]*v]);Things.draw(m,q.type,q.pool)}m.at(C,F);const go=p.reach||2.7;m.box(Y.g,0,(y1+D/2+go)/2,3.9,.06,D/2+go-y1,NEW.slab,18);if(car)pave(m,p,car,.055);if(path)pave(m,p,path);
    if(sp.front>2.4&&Y.a-Y.L>2.4&&free((Y.L+Y.a)/2-.2,Y.d-.75,Y.a-Y.L-.7,1.3)){m.box((Y.L+Y.a)/2-.2,0,Y.d-.75,Y.a-Y.L-.7,.07,1.05,NEW.soil,0);m.solid((Y.L+Y.a)/2-.2,Y.d-.75,Y.a-Y.L-.7,1.05,1.2);for(let i=0,n=Math.floor((Y.a-Y.L-1)/1.15);i<n;i++)(i%2?reeds:agave)(m,Y.L+.9+i*1.15,Y.d-.75,i%2?.62:.72)}
    for(const x of[-1,1]){const px=x*(W/2-2.4),pz=-D/2+2.4,r=Math.min(1.8,far(px,pz)-.4);if(r>1&&free(px,pz,r*1.7,r*1.7)){m.tree(px,pz,3+r,r,180,lin('#4f7a30'));m.solid(px,pz,.8,.8,3);m.solid(px,pz,r*2.4,r*2.4,8,2.4)}}m.paint=null}
  return{outline,FT,STEP,SIDES,LEAST,MOST,mm,cm,size,edges,spaces,check,cover,solo,middle,settle,lay,blank,show,both,verdict,build,needOf,troubles,trouble,lookFrom,keepIn,room,ways}
})();
