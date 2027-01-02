/* place.js: one plot from above, with the home on it and the space left on every side.
   paint() is used on the screen and on the printed sheet, so both show the same thing. The road is always at the bottom. */
const Place=(()=>{
  const INK='#1b1410',GOOD='#0b6b5e',BAD='#b3261e',NAMES={front:'Front',back:'Back',left:'Left',right:'Right'};
  function paint(g,plan,{x,y,w,h},px=15,lift=false,sel=-1,size=()=>1){
    const p=plan.plots[0],u=plan.unit||'m',mx=px*7.4,top=px*3.2,low=px*7,k=Math.min((w-mx*2)/p.w,(h-top-low)/p.d),cx=x+w/2,cy=y+top+(h-top-low)/2,S=q=>[cx+q[0]*k,cy+q[1]*k],R=plan.roads[0];
    const shape=(l,fill,line,wide=2)=>{g.beginPath();l.forEach((c,i)=>i?g.lineTo(...S(c)):g.moveTo(...S(c)));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=wide;g.stroke()}},rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
    const labels=[],text=(t,X,Y,col=INK,size=px,bg)=>{g.font=`700 ${size}px Figtree,sans-serif`;g.textAlign='center';g.textBaseline='middle';if(bg){const W=g.measureText(t).width+size*.9;if(size===px)labels.push([X-W/2,Y-size*.85,X+W/2,Y+size*.85]);g.fillStyle=bg;g.beginPath();g.roundRect(X-W/2,Y-size*.85,W,size*1.7,size*.4);g.fill()}g.fillStyle=col;g.fillText(t,X,Y)};
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#e9e2cf';g.fillRect(x,y,w,h);
    /* the road, drawn near the plot rather than to scale when the plot is small on the page */
    const ry=S([0,p.d/2])[1]+px*3.3,rh=px*2.2;g.fillStyle=R.built?'#b0623d':'#fffaf2';g.fillRect(x,ry,w,rh);if(!R.built){g.setLineDash([9,7]);g.strokeStyle='#8d5a3e';g.lineWidth=2;g.beginPath();g.moveTo(x,ry);g.lineTo(x+w,ry);g.moveTo(x,ry+rh);g.lineTo(x+w,ry+rh);g.stroke();g.setLineDash([])}
    text(R.built?'Road':'Road, only planned',cx,ry+rh/2,R.built?'#fffaf2':'#6b3319',px);
    shape(rect(-p.w/2,-p.d/2,p.w/2,p.d/2),{gravel:'#d6cbb5',sand:'#dfca9a',paved:'#cfc8bc'}[p.look?.yard]||'#c9d0a0','#7c6a4a',2.5);
    const n=plan.gaps||{},a=n.side||0,f=n.front||0,b=n.back||0;if((a||f||b)&&p.w>2*a&&p.d>f+b){shape(rect(-p.w/2+a,-p.d/2+b,p.w/2-a,p.d/2-f),'#dfe4c0');g.setLineDash([7,6]);shape(rect(-p.w/2+a,-p.d/2+b,p.w/2-a,p.d/2-f),null,GOOD,2);g.setLineDash([])}
    /* what is around the home: named where there is room for the name */
    const wrong=House.troubles(p),later=[];(p.items||[]).forEach((q,i)=>{const z0=size(q),b0=Things.box(q),o=z0===1?b0:{...b0,w:b0.w*z0,d:b0.d*z0},K=Things.KIND[q.type],l=corners(o);shape(l,wrong[i]?'#f0b9b1':K.tint,wrong[i]?BAD:'#4b5a33',wrong[i]?3:1.6);if(q.type==='pool'&&z0===1){if(!wrong[i])shape(l,'#e6ddcc','#4b5a33',1.6);shape(Things.shore(q),K.tint,'#3c8792',1.6)}if(i===sel)shape(corners({...o,w:o.w+.5,d:o.d+.5}),null,'#0b5fff',3);const X=l.map(S).map(s=>s[0]),Y=l.map(S).map(s=>s[1]),s=S(o.c),z=px*.78;g.font=`700 ${z}px Figtree,sans-serif`;const words=K.name.split(' '),W=Math.max(...words.map(t=>g.measureText(t).width));if(W<Math.max(...X)-Math.min(...X)-4&&z*words.length*1.1<Math.max(...Y)-Math.min(...Y)-2)later.push(()=>words.forEach((t,j)=>text(t,s[0],s[1]+(j-(words.length-1)/2)*z*1.2,INK,z,wrong[i]?'#f0b9b1':K.tint)))});
    const e=House.edges(p),c=House.check(plan),bad=c.some(q=>!q.ok);if(lift){g.shadowColor='#1b141066';g.shadowBlur=px}const real=House.outline(p),edge=bad?BAD:INK;if(real.length<2){shape(e,'#fffaf2',edge,3);g.shadowColor='transparent'}else{/* its real shape, inside the box the distances are measured from */shape(e,'#fffaf280',null);g.shadowColor='transparent';g.setLineDash([5,5]);shape(e,null,edge,1.5);g.setLineDash([]);for(const q of real)shape(q.l,null,edge,5);for(const q of real)shape(q.l,q.porch?'#e3d6c2':'#fffaf2')}if(sel===-2)shape(corners({c:[p.house.x,p.house.z],f:[Math.sin(p.house.turn*Math.PI/180),Math.cos(p.house.turn*Math.PI/180)],w:House.size(p).w+.6,d:House.size(p).d+.6}),null,'#0b5fff',3);
    /* the front of the home is the edge with the thick line and the word */
    g.strokeStyle=bad?BAD:INK;g.lineWidth=px*.45;g.beginPath();g.moveTo(...S(e[0]));g.lineTo(...S(e[1]));g.stroke();
    const sz=House.size(p),m=S([p.house.x,p.house.z]),fr=S([(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2]),away=Math.hypot(fr[0]-m[0],fr[1]-m[1])||1,t=Math.max(.2,1-px*1.25/away);
    if(Math.min(sz.w,sz.d)*k>px*5.2){text('front',m[0]+(fr[0]-m[0])*t,m[1]+(fr[1]-m[1])*t,INK,px*.85);text('Home',m[0]-(fr[0]-m[0])*.15,m[1]-(fr[1]-m[1])*.15-px*.3,INK,px)}
    /* a line from the home to each edge, with the distance just outside the plot where there is always room */
    const far={front:e.reduce((a,b)=>b[1]>a[1]+.01?b:a),back:e.reduce((a,b)=>b[1]<a[1]-.01?b:a),left:e.reduce((a,b)=>b[0]<a[0]-.01?b:a),right:e.reduce((a,b)=>b[0]>a[0]+.01?b:a)},square=p.house.turn%90===0;
    for(const q of c){const up=q.side==='front'||q.side==='back',s=q.side==='front'||q.side==='right'?1:-1,from=[...far[q.side]];if(square)from[up?0:1]=up?p.house.x:p.house.z;const to=up?[from[0],s*p.d/2]:[s*p.w/2,from[1]],A=S(from),B=S(to),col=q.ok?q.need?GOOD:INK:BAD;
      g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();
      const l=q.over?`over by ${House.show(q.has,u)}`:(q.ok&&q.need?'✓ ':q.ok?'':'✗ ')+House.show(q.has,u),X=up?B[0]:B[0]+s*mx/2,Y=up?B[1]+s*px*1.7:B[1];g.font=`700 ${px}px Figtree,sans-serif`;
      if(q.over&&!up){text('over by',X,Y-px*.95,'#fff',px,BAD);text(House.show(q.has,u),X,Y+px*.95,'#fff',px,BAD)}else text(l,X,Y,'#fff',px,col);if(!q.ok&&!q.over)text(`needs ${House.show(q.need,u)}`,X+(up?px*7.2*(X>x+w*.6?-1:1):0),Y+(up?0:px*1.75),BAD,px*.9,'#fffaf2')}
    for(const f of later)f();
    g.restore();return{S,k,cx,cy,labels}}

  /* drag the home, or move it with the arrow keys */
  function Board(cv,on){
    const g=cv.getContext('2d'),E={plan:null,sel:-1,hot:null};let W=0,H=0,V=null,grab=null,over=false,due=0,glad=0;const born=new Map(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,size=q=>{const t=born.get(q);return t===undefined?1:Math.max(0,spring(Math.min(1,(performance.now()-t)/340)))};
    const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-V.cx)/V.k,(e.clientY-r.top-V.cy)/V.k]},thing=()=>{const p=E.plan.plots[0];return p.items?.[E.sel]||p.house},over_=q=>{const l=E.plan.plots[0].items||[],pad=8/V.k;for(let i=l.length-1;i>=0;i--){const o=Things.box(l[i]);if(inside({...o,w:o.w+pad,d:o.d+pad},q))return i}return hit(q)?-1:null},hit=q=>{const p=E.plan.plots[0],h=p.house,s=House.size(p),a=h.turn*Math.PI/180,x=q[0]-h.x,z=q[1]-h.z,u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a),pad=10/V.k;return Math.abs(u)<=s.w/2+pad&&Math.abs(v)<=s.d/2+pad};
    E.draw=()=>{if(!E.plan||W<2)return;const D=Math.min(devicePixelRatio||1,2);g.setTransform(D,0,0,D,0,0);V=paint(g,E.plan,{x:0,y:0,w:W,h:H-(E.low||(W<500?86:58))},Math.min(W,H)<330?10.5:W<500?11.5:Math.min(W,H)<420?12:16,!!grab&&E.sel<0,(E.plan.plots[0].items||[]).length&&E.sel<0?-2:E.sel,size);sweep();const now=performance.now();for(const[q,t]of born)if(now-t>340)born.delete(q);on.drawn();if((born.size||glad)&&!due)due=requestAnimationFrame(()=>{due=0;E.draw()})};
    /* where a block is on the screen, for the controls that sit on it. -1 is the home */
    E.spot=i=>{const p=E.plan?.plots[0],q=p?.items?.[i];if(!V||i>=0&&!q)return null;return{id:i,box:Blocks.round((q?corners(Things.box(q)):House.edges(p)).map(V.S))}};E.labels=()=>V?.labels||[];E.busy=()=>!!grab&&grab[2];
    /* something new springs up where it lands */
    E.grow=q=>{if(!calm)born.set(q,performance.now());E.draw()};
    /* the home has just been made to fit: a line runs once round the plot */
    E.cheer=()=>{if(calm)return;glad=performance.now();E.draw()};
    const sweep=()=>{if(!glad)return;const u=(performance.now()-glad)/900,p=E.plan.plots[0],L=(p.w+p.d)*2*V.k;if(u>=1){glad=0;return}const e=1-(1-u)**3;g.save();g.globalAlpha=u<.6?1:(1-u)/.4;g.strokeStyle=GOOD;g.lineWidth=7;g.lineCap='round';g.setLineDash([L*e,L]);g.beginPath();[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](...V.S([a*p.w/2,b*p.d/2])));g.stroke();g.restore()};
    E.resize=()=>{const D=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;E.draw()};
    cv.onpointerdown=e=>{if(!V||!e.isPrimary)return;const q=at(e),i=over_(q);if(i===null)return;if(i!==E.sel){E.sel=i;on.pick()}const h=thing();E.hot=null;grab=[q[0]-h.x,q[1]-h.z,false,e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch{}cv.style.cursor='grabbing';E.draw()};
    cv.onpointermove=e=>{if(!V)return;const q=at(e);if(!grab){const u=over_(q),i=e.pointerType==='mouse'&&u>=0?u:null;over=u!==null;cv.style.cursor=over?'grab':'default';if(i!==E.hot){E.hot=i;on.drawn()}return}if(!e.isPrimary)return;/* a tap that shakes a little is still a tap */if(!grab[2]&&Math.hypot(e.clientX-grab[3],e.clientY-grab[4])<4)return;grab[2]=true;const h=thing();h.x=q[0]-grab[0];h.z=q[1]-grab[1];if(E.sel<0)House.settle(E.plan,Math.min(.5,9/V.k));else House.keepIn(E.plan.plots[0],h);E.draw();on.move()};
    cv.onpointerleave=e=>{if(!grab&&E.hot!==null&&!on.holds(e)){E.hot=null;on.drawn()}};
    const drop=()=>{if(!grab)return;const m=grab[2];grab=null;cv.style.cursor=over?'grab':'';E.draw();if(m)on.change()};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,drop);
    cv.onkeydown=e=>{if((e.key==='Delete'||e.key==='Backspace')&&E.sel>=0){e.preventDefault();return on.remove(E.sel)}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!E.plan)return;e.preventDefault();const h=thing(),s=E.plan.unit==='ft'?House.FT:.25;h.x+=d[0]*s;h.z+=d[1]*s;if(E.sel<0)House.settle(E.plan,0);else House.keepIn(E.plan.plots[0],h);E.draw();on.move();on.change()};
    return E}
  return{paint,Board,NAMES}
})();
