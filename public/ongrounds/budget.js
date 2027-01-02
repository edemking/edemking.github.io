/* budget.js: how much of everything a plan needs, and what that might cost.
   Amounts are measured from the plan. A price is the person's own, or a published one from prices.js, or missing, and a missing one is never counted as nothing.
   Kept in the project as prices:{grade, own:{line: whole number}}, in the project's money. It is never put in a shared link. */
const Budget=(()=>{
  const GRADES={basic:'Basic',standard:'Standard',premium:'Premium'},POOLS={poolsmall:'Small swimming pool',poolmedium:'Medium swimming pool',poollarge:'Large swimming pool'};
  const KEYS=()=>['home','solar','wall','paving','road',...Object.keys(POOLS),...Things.PLOT.filter(t=>t!=='pool'),...Things.ESTATE.filter(t=>!Things.plain(t))];
  /* what the pool prices call small, medium and large, by the size of the water */
  const poolOf=q=>{const a=q?q.w*q.d:6.5*3.3;return a<=20?'poolsmall':a<=50?'poolmedium':'poollarge'};
  /* the home on a plot as numbers. An undesigned one on an estate is the stand-in that is drawn there */
  function home(p,k){const h=p.house;
    if(h?.w){const L=Design.lay(h.w,h.d,h.floors,p.look);return{floor:Design.floor(h.w,h.d,h.floors,p.look),solar:L.solar,ground:Design.area(h.w,h.d,h.floors,p.look)}}
    const H=h?HOMES[p.style??0]:designOf(p,k),s=h?1:Math.min(1,(p.w-3)/11.9,(p.d-7)/12.5),q=H.ready;
    return q?{floor:Design.floor(q.w,q.d,q.floors,q.look)*s*s,solar:!!q.look.with?.includes('solar'),ground:Design.area(q.w,q.d,q.floors,q.look)*s*s}:{floor:H.area*s*s,solar:!!H.panels,ground:12*9.4*s*s}}
  /* the drive inside the wall, the path to the front door and the way in to the garage */
  const laid=(p,k)=>{const q=p.house?House.ways(p):standIn(p,k);return Math.max(0,p.d/2-q.y1)*3.9+paved(q.path||q.way)+paved(q.car)};
  /* everything still to be built, added up by kind. What is there today costs nothing more */
  function amounts(plan){let left=0;const n={},add=(k,v)=>{if(v>0)n[k]=(n[k]||0)+v};let homes=0;
    plan.plots.forEach((p,k)=>{if(p.home!=='planned')return;homes++;const h=home(p,k);add('home',h.floor);left+=h.floor*Stages.left(p);if(h.solar)add('solar',1);add('wall',2*(p.w+p.d)-4.2);add('paving',p.look?.yard==='paved'?Math.max(0,p.w*p.d-h.ground):laid(p,k));for(const q of p.items||[])add(q.type==='pool'?poolOf(q.pool):q.type,1)});
    if(!House.solo(plan)){for(const r of plan.roads)if(!r.built)add('road',len(r));for(const m of plan.marks)if(!Things.plain(m.type)&&!m.built)add(m.type,1)}
    for(const k of['home','wall','paving','road'])if(n[k])n[k]=Math.max(1,Math.round(n[k]));return{n,homes,left}}
  const LINE={home:{name:'The home',many:'The homes',unit:'m²',per:'per square metre'},solar:{name:'Solar panels',per:'per system'},wall:{name:'Boundary wall and gate',unit:'m',per:'per metre'},paving:{name:'Paving',unit:'m²',per:'per square metre'},road:{name:'Roads',unit:'m',per:'per metre'}};
  const about=(k,n,plan)=>k==='home'?`About ${n.toLocaleString('en-GB')} m² of floor${plan.unit==='ft'?` (${Math.round(n*10.764).toLocaleString('en-GB')} square feet)`:''}`:LINE[k]?.unit?`About ${n.toLocaleString('en-GB')} ${LINE[k].unit}`:k==='solar'?n>1?`${n} systems`:'One system':n>1?`${n} of them`:'One';
  const online=(plan,k)=>plan.money!==Prices.money?null:k==='home'?Prices.home[plan.prices?.grade||'standard']:Prices[k]&&Prices[k].lo?Prices[k]:null;
  /* a range is only a rough one, so it is shown in round numbers and the total is the sum of what is shown */
  const round=v=>{const s=v>=1e5?1000:v>=1e4?500:100;return Math.round(v/s)*s};
  function work(plan){const{n,homes,left}=amounts(plan),own=plan.prices?.own||{};
    /* stages that already stand are paid for */const due=k=>k==='home'&&left<n.home-.6?left:n[k];
    const lines=KEYS().filter(k=>n[k]&&due(k)>.5).map(k=>{const mine=own[k],o=mine?null:online(plan,k),L=LINE[k],base={k,n:n[k],name:k==='home'&&homes>1?L.many:L?.name||POOLS[k]||Things.KIND[k].name,per:L?.per||'for each',about:about(k,n[k],plan)+(due(k)<n[k]?'. What is already built is left out':''),mine:mine||null,online:online(plan,k)};
      return mine?{...base,lo:Math.round(mine*due(k)),hi:Math.round(mine*due(k))}:o?{...base,lo:round(o.lo*due(k)),hi:round(o.hi*due(k)),from:o.from}:{...base,lo:null,hi:null}});
    const has=lines.filter(l=>l.lo!==null);return{homes,lines,priced:has.length,missing:lines.filter(l=>l.lo===null),lo:has.reduce((a,l)=>a+l.lo,0),hi:has.reduce((a,l)=>a+l.hi,0)}}
  const cash=(plan,lo,hi)=>lo===hi?Project.cash(plan,lo):`${Project.cash(plan,lo)} to ${Project.cash(plan,hi)}`;
  const day=(d,full=true)=>{const[y,m,q]=d.split('-');return`${full?+q+' ':''}${Project.MONTHS[m-1]} ${y}`},age=(d,now)=>(now-new Date(d+'T00:00:00Z'))/864e5;
  /* a price that is getting old says so by itself */
  const old=(l,now=new Date())=>{const d=(l.from||[]).map(k=>Prices.from[k].date).sort()[0];return d&&age(d,now)>365?`From ${day(d,false)}, so it may cost more now.`:''};
  const checked=(now=new Date())=>{const a=age(Prices.checked,now);return`Online prices for ${Prices.country}, checked on ${day(Prices.checked)}.${a>90?` That was ${Math.floor(a/30.4)} months ago, so ask for new ones.`:''}`};
  return{GRADES,KEYS,amounts,work,cash,day,old,checked,poolOf}
})();
