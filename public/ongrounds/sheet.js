/* sheet.js: one plot on one page, to print or send. Drawn on a canvas at A4 shape, so paper and picture are the same thing. */
const Sheet=(()=>{
  const W=1654,H=2339,M=110,INK='#1b1410',SOFT='#6a594a',LINE='#dccfbd',DARK={open:'#0b6b5e',held:'#9c4a00',sold:'#3d4250'};
  const cap=t=>t[0].toUpperCase()+t.slice(1),metres=o=>`${o.w.toFixed(1)} × ${o.d.toFixed(1)} m`;
  /* everything the page says, in order, so it can be read aloud as well as drawn */
  function facts(p,o,now=new Date()){
    const due=x=>{const d=Project.dueOf(p,x,now);return d?`${d.late?'was due':'due'} ${d.text}`:'no date given'},k=p.plots.indexOf(o),r=p.roads.map(r=>({r,d:near(r,o.c).dist})).sort((a,b)=>a.d-b.d)[0].r,g=Math.round(Math.hypot(o.c[0]-p.gate.c[0],o.c[1]-p.gate.c[1]));
    return[['Size',`${metres(o)}, about ${Math.round(o.w*3.281)} × ${Math.round(o.d*3.281)} ft`],['Area',`${Math.round(o.w*o.d).toLocaleString('en-GB')} square metres`],
      ['Home',o.home==='none'?'No home on this plot':o.home==='built'?'A home is there today':`Planned, ${due(o)}`],...(o.home==='none'?[]:[['Shown as',`${designOf(o,k).name}, a stand-in design`]]),
      ['Road in front',`${roadName(p,r)}, ${r.built?'there today':`planned, ${due(r)}`}`],['Gate',`${g} m away in a straight line`]]}
  const status=(p,o)=>({word:o.sale?cap(Project.SALES[o.sale]):'Status not given',price:Project.asking(p,o)||(o.sale==='sold'?'':'Price not given')});
  const day=d=>`${d.getDate()} ${Project.MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const words=(p,o,now)=>{const s=status(p,o);return`${plotName(p,o)}${p.name?`, ${p.name}`:''}. ${s.word}${s.price?`, ${s.price}`:''}. ${facts(p,o,now).map(([a,b])=>`${a}: ${b}`).join('. ')}. Made on ${day(now)}.`};
  function wrap(g,t,w){const out=[];let l='';for(const x of t.split(' ')){const n=l?l+' '+x:x;if(l&&g.measureText(n).width>w){out.push(l);l=x}else l=n}out.push(l);return out}
  function map(g,p,o,x,y,w,h){
    const pts=[...p.roads.flatMap(r=>ribbon(r,r.w/2)),...p.plots.flatMap(corners)],a=[0,1].map(i=>Math.min(...pts.map(q=>q[i]))),b=[0,1].map(i=>Math.max(...pts.map(q=>q[i]))),k=Math.min((w-50)/(b[0]-a[0]),(h-80)/(b[1]-a[1])),S=q=>[x+w/2+(q[0]-(a[0]+b[0])/2)*k,y+h/2+(q[1]-(a[1]+b[1])/2)*k];
    const shape=(l,fill,line,wide=2)=>{g.beginPath();l.forEach((c,i)=>{const s=S(c);i?g.lineTo(...s):g.moveTo(...s)});g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=wide;g.stroke()}};
    g.save();g.beginPath();g.roundRect(x,y,w,h,22);g.fillStyle='#efe7d6';g.fill();g.clip();
    for(const r of p.roads.filter(r=>!r.built)){g.setLineDash([11,8]);shape(ribbon(r,r.w/2),'#fffaf2','#8d5a3e');g.setLineDash([])}for(const r of p.roads.filter(r=>r.built))shape(ribbon(r,r.w/2),'#b0623d');
    for(const q of p.plots)if(q!==o)shape(corners(q),'#dccfae','#8a7856');shape(corners(o),'#ffc15a',INK,5);
    const s=S(p.gate.c),t='Gate';g.font='700 26px Figtree,sans-serif';const tw=g.measureText(t).width+22;s[0]=Math.max(x+tw/2+8,Math.min(x+w-tw/2-8,s[0]));s[1]=Math.max(y+28,Math.min(y+h-28,s[1]));g.fillStyle=INK;g.beginPath();g.roundRect(s[0]-tw/2,s[1]-20,tw,40,9);g.fill();g.fillStyle='#fffaf2';g.textAlign='center';g.textBaseline='middle';g.fillText(t,...s);g.restore()}
  /* photo is a picture of the plot; planned says it shows the finished estate rather than today */
  function draw({plan:p,plot:o,photo,planned,example,now=new Date()}){
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),put=(t,x,y,font,col=INK,al='left')=>{g.font=font;g.fillStyle=col;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)},F=(n,px)=>`${n} ${px}px Figtree,sans-serif`,T=px=>`700 ${px}px Sora,Figtree,sans-serif`;
    g.fillStyle='#fff';g.fillRect(0,0,W,H);
    put(p.name||(example?'Example estate':'Plot sheet'),M,M+38,F(700,36));put(day(now),W-M,M+38,F(400,32),SOFT,'right');
    const s=status(p,o),title=plotName(p,o);let px=132;do{g.font=T(px);px-=6}while(g.measureText(title).width>W-2*M-430&&px>60);put(title,M-5,M+198,g.font);
    g.font=F(700,40);const sw=g.measureText(s.word).width+64;g.fillStyle=DARK[o.sale]||'#6a594a';g.beginPath();g.roundRect(W-M-sw,M+82,sw,72,18);g.fill();put(s.word,W-M-32,M+132,F(700,40),'#fff','right');if(s.price)put(s.price,W-M,M+202,s.price==='Price not given'?F(400,34):T(42),s.price==='Price not given'?SOFT:INK,'right');
    const py=M+250,ph=Math.round((W-2*M)*.56);g.save();g.beginPath();g.roundRect(M,py,W-2*M,ph,26);g.clip();g.drawImage(photo,M,py,W-2*M,ph);g.restore();
    put(planned?'A picture of the plan. This home is not built yet.':'A drawing of the plot as it is marked today. Not a photograph.',M,py+ph+48,F(400,30),SOFT);
    let y=py+ph+130;const x2=M+230,mw=600,mx=W-M-mw,tw=mx-60-x2,top=y-40;
    for(const[a,b]of facts(p,o,now)){put(a,M,y,F(400,32),SOFT);g.font=F(700,33);const l=wrap(g,b,tw);l.forEach((t,i)=>put(t,x2,y+i*42,F(700,33)));y+=l.length*42+20;g.fillStyle=LINE;g.fillRect(M,y-32,mx-60-M,2);y+=20}
    map(g,p,o,mx,top,mw,540);put('This plot has the dark outline',mx,top+588,F(400,30),SOFT);
    const end=[...(example?['This is an example. The estate, its prices and its dates are made up.']:[]),`Status, price and dates are what the plan said when this sheet was made, on ${day(now)}. Ask before you rely on them.`,'This is a visual guide, not a survey, a valuation or an offer. Have a licensed surveyor confirm the corners and search the title at the Lands Commission before you pay anything.'];
    g.font=F(400,29);const l=end.flatMap(t=>wrap(g,t,W-2*M));let fy=H-M-(l.length-1)*40-62;g.fillStyle=LINE;g.fillRect(M,fy-58,W-2*M,2);l.forEach((t,i)=>put(t,M,fy+i*40,F(400,29),example&&i===0?INK:SOFT));put('Made with OnGrounds',M,H-M+10,F(700,29));
    return{canvas:c,words:words(p,o,now),clear:fy-58-Math.max(y-32,top+600)}}
  return{draw,facts,status,words}
})();
