/* edit.js: the drawing board. Draws a plan from above and changes it; knows nothing about 3D. */
function Editor(cv,on){
  const g=cv.getContext('2d'),E={plan:null,tool:'select',size:0,sel:null,view:{x:0,z:0,k:3},img:null,scale:null};let undo=[],start=null,hover=null,ptr=new Map(),pinch=null,pan=null,W=0,H=0;
  const S=p=>[(p[0]-E.view.x)*E.view.k+W/2,(p[1]-E.view.z)*E.view.k+H/2],P=(x,y)=>[(x-W/2)/E.view.k+E.view.x,(y-H/2)/E.view.k+E.view.z];
  const keep=()=>{undo.push(JSON.stringify(E.plan));if(undo.length>60)undo.shift()},changed=()=>{on.change();draw()};
  E.keep=keep;E.changed=changed;E.canUndo=()=>undo.length>0;E.undo=()=>{if(undo.length){E.plan=JSON.parse(undo.pop());E.sel=null;start=null;on.select();changed()}};
  E.load=(p,past)=>{if(E.plan&&past)keep();E.plan=p;E.sel=null;start=null;E.fit();on.select();changed()};
  E.setTool=t=>{E.tool=t;start=null;hover=null;if(t!=='select')E.sel=null;on.select();draw()};
  E.fit=()=>{const p=E.plan,pts=[...p.roads.flatMap(r=>stops(r).map(s=>s.p)),...p.plots.flatMap(corners)];if(!pts.length){E.view={x:0,z:0,k:Math.min(W,H)/160||3};return}
    const a=[0,1].map(i=>Math.min(...pts.map(q=>q[i]))),b=[0,1].map(i=>Math.max(...pts.map(q=>q[i])));E.view={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2+(b[1]-a[1])*.07,k:Math.min(6,.9*Math.min(W/(b[0]-a[0]+16),(H-70)/(b[1]-a[1]+16)))||3}};
  E.zoom=(f,x=W/2,y=H/2)=>{const a=P(x,y);E.view.k=Math.max(.6,Math.min(14,E.view.k*f));const b=P(x,y);E.view.x+=a[0]-b[0];E.view.z+=a[1]-b[1];draw()};
  const snap=(p,from)=>{const R=14/E.view.k;let best=null;for(const r of E.plan.roads){for(const e of[r.a,r.b]){const d=Math.hypot(e[0]-p[0],e[1]-p[1]);if(d<R&&(!best||d<best.d))best={d,p:[...e]}}if(!best){const n=near(r,p);if(n.dist<R*.8)best={d:n.dist+R*.5,p:n.q}}}
    if(best&&!(from&&Math.hypot(best.p[0]-from[0],best.p[1]-from[1])<4))return best.p;if(from){const a=Math.atan2(p[1]-from[1],p[0]-from[0]),q=Math.round(a/(Math.PI/12))*Math.PI/12,l=Math.round(Math.hypot(p[0]-from[0],p[1]-from[1]));return[from[0]+Math.cos(q)*l,from[1]+Math.sin(q)*l]}return p.map(Math.round)};
  const ghost=p=>{let b=null;for(const r of E.plan.roads){const n=near(r,p);if(!b||n.dist<b.dist)b={...n,r}}if(!b)return null;const boxes=E.plan.roads.flatMap(roadBoxes),side=sideOf(b.r,p),[,w,d]=SIZES[E.size],t=Math.max(w/2,Math.min(len(b.r)-w/2,b.t));
    for(let k=0;k<=24;k++)for(const s of[1,-1]){const u=t+s*k*.5,o=beside(b.r,u,side,w,d);if(u>=w/2-.01&&u<=len(b.r)-w/2+.01&&fits(E.plan,o,boxes))return o}return{...beside(b.r,t,side,w,d),bad:true}};
  const pick=p=>{const m=E.plan.marks.findIndex(q=>Math.hypot(q.c[0]-p[0],q.c[1]-p[1])<Math.max(3,14/E.view.k));if(m>=0)return{kind:'mark',i:m};const q=E.plan.plots.find(o=>inside(o,p));if(q)return{kind:'plot',id:q.id};let b=null;for(const r of E.plan.roads){const n=near(r,p);if(n.dist<Math.max(r.w/2,12/E.view.k)&&(!b||n.dist<b.d))b={d:n.dist,id:r.id}}return b?{kind:'road',id:b.id}:null};
  E.item=()=>{const s=E.sel;return!s?null:s.kind==='mark'?E.plan.marks[s.i]:E.plan[s.kind+'s'].find(q=>q.id===s.id)};
  E.remove=()=>{const s=E.sel;if(!s)return;keep();if(s.kind==='mark')E.plan.marks.splice(s.i,1);else{E.plan[s.kind+'s']=E.plan[s.kind+'s'].filter(q=>q.id!==s.id);if(s.kind==='road'&&E.plan.gate?.road===s.id)E.plan.gate=null;if(E.plan.offer===s.id)E.plan.offer=null}E.sel=null;on.select();changed()};
  /* bending a road: every step starts again from the plan as it was, so plots that lost their room come back */
  let bend=null;const middle=r=>roadAt(r,len(r)/2).p;
  E.bend=v=>{const r=E.sel?.kind==='road'&&E.item();if(!r)return;if(!bend){bend={id:r.id,was:JSON.parse(JSON.stringify(E.plan)),out:null};keep()}bend.v=v;bend.due||=requestAnimationFrame(step)};
  const step=()=>{if(!bend||bend.v===undefined)return;cancelAnimationFrame(bend.due);bend.due=0;bend.out=bendRoad(bend.was,bend.id,bend.v);bend.v=undefined;E.plan=bend.out.plan;on.bend(E.item());draw()};
  E.bent=()=>{if(!bend)return;step();const{was,out}=bend;bend=null;if(!out||JSON.stringify(was)===JSON.stringify(E.plan)){undo.pop();on.select();draw();return}on.select();changed();const lost=[out.plots&&`${out.plots} ${out.plots===1?'plot':'plots'}`,out.marks&&`${out.marks} ${out.marks===1?'landmark':'landmarks'}`].filter(Boolean).join(' and ');if(lost)on.say(`Removed ${lost} with no room on the bend. Undo brings ${out.plots+out.marks===1?'it':'them'} back.`)};
  const grip=q=>{const r=E.tool==='select'&&E.sel?.kind==='road'&&E.item();if(!r)return false;const s=S(middle(r));return Math.hypot(s[0]-q[0],s[1]-q[1])<24};
  const pull=q=>{const r=E.item(),p=P(...q),d=dirOf(r),v=-(p[0]-(r.a[0]+r.b[0])/2)*d[1]+(p[1]-(r.a[1]+r.b[1])/2)*d[0];E.bend(Math.abs(v)<Math.max(1,9/E.view.k)?0:v)};
  const tap=p=>{const t=E.tool;
    if(t==='select'){E.sel=pick(p);on.select();draw();return}
    if(t==='road'){if(!start){start=snap(p);hover=start}else{const q=snap(p,start);if(Math.hypot(q[0]-start[0],q[1]-start[1])<8){on.say('Make the road at least 8 m long.');return}
      const r={id:newId(E.plan,'R'),name:nextRoad(E.plan),a:start,b:q,w:8,built:true};keep();const before=E.plan.plots.length;E.plan.plots=E.plan.plots.filter(o=>!roadBoxes(r).some(b=>hits(o,b,.6)));const cut=before-E.plan.plots.length;if(!E.plan.plots.some(o=>o.id===E.plan.offer))E.plan.offer=null;E.plan.roads.push(r);start=null;E.tool='select';E.sel={kind:'road',id:r.id};on.tool();on.select();changed();if(cut)on.say(`Removed ${cut} ${cut===1?'plot':'plots'} in the way. Undo brings ${cut===1?'it':'them'} back.`)}draw();return}
    if(t==='scale'){if(!start){start=p}else{const d=Math.hypot(p[0]-start[0],p[1]-start[1]);if(d>0){E.scale=d;on.scale()}start=null}draw();return}
    if(t==='plot'){const o=ghost(p);if(!o)return on.say('Draw a road first. Plots sit beside roads.');if(o.bad)return on.say('There’s no room for a plot there.');if(E.plan.plots.length>=70)return on.say('This version holds up to 70 plots.');keep();E.plan.plots.push({id:newId(E.plan,'P'),name:nextPlot(E.plan),c:o.c,f:o.f,w:o.w,d:o.d,home:'none'});changed();return}
    if(t==='gate'){const q=gateAt(E.plan,p);if(!q)return on.say('Draw a road first. The gate sits at the end of a road.');keep();E.plan.gate=q;changed();return}
    if(t==='tank'||t==='tree'){if(E.plan.plots.some(o=>inside({...o,w:o.w+5,d:o.d+5},p))||E.plan.roads.some(r=>near(r,p).dist<r.w/2+3.5))return on.say('Place it on open ground, away from roads and plots.');keep();E.plan.marks.push({type:t,c:p.map(v=>Math.round(v*2)/2)});changed()}};
  const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  let held=false;
  cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,at(e));if(ptr.size===1&&grip(at(e))){held=true;cv.style.cursor='grabbing';return}if(held)return;if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);pan=null}else pan={from:at(e),v:{...E.view},moved:false}};
  cv.onpointermove=e=>{const q=at(e);if(held){if(ptr.keys().next().value===e.pointerId)pull(q);return}if(!ptr.size)cv.style.cursor=grip(q)?'grab':'';if(ptr.has(e.pointerId))ptr.set(e.pointerId,q);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);E.zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;return}
    if(pan){const dx=q[0]-pan.from[0],dy=q[1]-pan.from[1];if(Math.hypot(dx,dy)>7)pan.moved=true;if(pan.moved){E.view.x=pan.v.x-dx/E.view.k;E.view.z=pan.v.z-dy/E.view.k}}hover=P(...q);draw()};
  const up=e=>{if(held){ptr.delete(e.pointerId);if(!ptr.size){held=false;cv.style.cursor='';E.bent()}return}const one=ptr.size===1,q=at(e);ptr.delete(e.pointerId);if(one&&pan&&!pan.moved&&e.type==='pointerup')tap(P(...q));if(!ptr.size)pan=null};cv.onpointerup=up;cv.onpointercancel=up;cv.onpointerleave=()=>{if(!ptr.size){hover=null;draw()}};
  cv.addEventListener('wheel',e=>{e.preventDefault();E.zoom(Math.exp(-e.deltaY*.0016),...at(e))},{passive:false});
  E.setImage=(img)=>{E.img={img,k:Math.min(200/img.width,200/img.height),x:0,z:0};E.view={x:0,z:0,k:Math.min(W,H)/220};draw()};
  E.applyScale=m=>{const f=m/E.scale;E.img.k*=f;E.img.x*=f;E.img.z*=f;E.view.k/=f;E.scale=null;draw()};
  const poly=(o,fill,line,w=1.5)=>{g.beginPath();corners(o).forEach((c,i)=>{const s=S(c);i?g.lineTo(...s):g.moveTo(...s)});g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}};
  const road=(r,half,fill,line,w=1.5)=>{g.beginPath();ribbon(r,half).forEach((c,i)=>{const s=S(c);i?g.lineTo(...s):g.moveTo(...s)});g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}};
  const text=(t,p,c='#2b1d14',px=14,bg)=>{g.font=`700 ${px}px Figtree,sans-serif`;g.textAlign='center';g.textBaseline='middle';const s=S(p);if(bg){const w=g.measureText(t).width+12;g.fillStyle=bg;g.beginPath();g.roundRect(s[0]-w/2,s[1]-px*.85,w,px*1.7,6);g.fill()}g.fillStyle=c;g.fillText(t,...s)};
  function draw(){if(!E.plan||!W)return;const D=Math.min(devicePixelRatio||1,2),p=E.plan,k=E.view.k;g.setTransform(D,0,0,D,0,0);g.fillStyle='#e9e2cf';g.fillRect(0,0,W,H);
    if(E.img){const i=E.img,s=S([i.x-i.img.width*i.k/2,i.z-i.img.height*i.k/2]);g.globalAlpha=.55;g.drawImage(i.img,s[0],s[1],i.img.width*i.k*k,i.img.height*i.k*k);g.globalAlpha=1}
    const st=k>2.4?10:k>1?20:50,a=P(0,0),b=P(W,H);g.strokeStyle='#d6cdb5';g.lineWidth=1;g.beginPath();for(let x=Math.ceil(a[0]/st)*st;x<b[0];x+=st){const q=S([x,0])[0];g.moveTo(q,0);g.lineTo(q,H)}for(let z=Math.ceil(a[1]/st)*st;z<b[1];z+=st){const q=S([0,z])[1];g.moveTo(0,q);g.lineTo(W,q)}g.stroke();
    for(const r of p.roads.filter(r=>!r.built)){road(r,r.w/2,'#fffaf2aa');g.setLineDash([8,6]);road(r,r.w/2,null,'#8d5a3e',2);g.setLineDash([])}for(const r of p.roads.filter(r=>r.built))road(r,r.w/2,'#b0623d');
    p.plots.forEach((o,i)=>{const off=o.id===p.offer;poly(o,off?'#ffc15a':'#d8cba4','#7c6a4a');if(o.home!=='none'){const h={...o,w:Math.min(o.w-3,11),d:Math.min(o.d-6,8),c:[o.c[0]+o.f[0]*1.5,o.c[1]+o.f[1]*1.5]};if(o.home==='planned')g.setLineDash([5,4]);poly(h,o.home==='built'?'#7d4333':null,'#7d4333',1.6);g.setLineDash([])}if(k>1.5)text(o.name||String(i+1),o.home==='none'?o.c:[o.c[0]-o.f[0]*o.d*.36,o.c[1]-o.f[1]*o.d*.36],'#2b1d14',13)});
    p.roads.forEach((r,i)=>text(roadName(p,r),roadAt(r,len(r)*.38).p,'#fffaf2',13,r.built?'#6b3319':'#8d5a3e'));
    for(const m of p.marks){const s=S(m.c);g.beginPath();g.arc(...s,Math.max(8,(m.type==='tree'?6:2.6)*k),0,7);g.fillStyle=m.type==='tree'?'#5d7f3aaa':'#23272b';g.fill();text(m.type==='tree'?'Tree':'Tank',[m.c[0],m.c[1]+(m.type==='tree'?6:2.6)+11/k],'#2b1d14',13)}
    if(p.gate)text('Gate',p.gate.c,'#fffaf2',14,'#1b1410');
    const s=E.sel,it=E.item();if(it&&s.kind==='road'){road(it,it.w/2+.5,null,'#0b5fff',3.5);
      const m=middle(it),q=S(m),d=dirOf(it);g.beginPath();g.arc(...q,15,0,7);g.fillStyle='#fffaf2';g.fill();g.lineWidth=3;g.strokeStyle='#0b5fff';g.stroke();g.save();g.translate(...q);g.rotate(Math.atan2(d[0],-d[1]));g.beginPath();for(const a of[-1,1]){g.moveTo(a*2,0);g.lineTo(a*8,0);g.moveTo(a*4.5,-3.5);g.lineTo(a*8,0);g.lineTo(a*4.5,3.5)}g.lineWidth=2.2;g.lineCap=g.lineJoin='round';g.stroke();g.restore()}
    else if(it){const o=s.kind==='plot'?it:{c:it.c,f:[0,1],w:9,d:9};poly({...o,w:o.w+1,d:o.d+1},null,'#0b5fff',3.5)}
    if(hover&&E.tool==='plot'&&p.roads.length){const o=ghost(hover);if(o)poly(o,o.bad?'#c23a2255':'#ffc15a88',o.bad?'#c23a22':'#7c6a4a',2)}
    if(start&&hover){const q=E.tool==='road'?snap(hover,start):hover,x=S(start),y=S(q);g.strokeStyle=E.tool==='road'?'#b0623d':'#0b5fff';g.lineWidth=E.tool==='road'?Math.max(4,8*k):3;g.globalAlpha=.6;g.beginPath();g.moveTo(...x);g.lineTo(...y);g.stroke();g.globalAlpha=1;if(E.tool==='road')text(Math.round(Math.hypot(q[0]-start[0],q[1]-start[1]))+' m',[(start[0]+q[0])/2,(start[1]+q[1])/2],'#1b1410',15,'#ffc15a')}
    if(start){g.beginPath();g.arc(...S(start),7,0,7);g.fillStyle='#0b5fff';g.fill()}}
  E.draw=draw;E.resize=()=>{const D=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect(),first=!W;W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;if(first&&E.plan)E.fit();draw()};
  return E}
