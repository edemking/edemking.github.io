/* project.js: what an OnGrounds project is, in one place.
   Everything that comes from outside (this browser's storage, a file, pasted text, a shared link) goes through Project.read,
   which brings older projects up to date, checks every value and returns a fresh project, or says in plain words what is wrong.

   To add something new to a project: give it a home here, in read(), then raise VERSION if older copies need changing.

   {v, name, money, phases:[{id,name,due}], roads:[{id,name,a,b,w,built,bend?,phase?}],
    plots:[{id,name,c,f,w,d,home,phase?,style?,sale?,price?,house?,look?,items?}], marks:[{type,c,turn?,built?,phase?}], gate:{c,f,road}|null, offer: a plot's id | null}
   offer is the plot a visit starts at. Whether a plot is for sale is its own sale: open, held or sold. No sale means nobody has said.
   A plan for one home is one road and one plot with a house on it (see house.js), the unit its owner thinks in, and
   gaps:{front,side,back}, the space they were told to leave, in metres.
   rooms is what is inside a home made from choices (see rooms.js).
   look is how that home and its ground are finished (see design.js). items are what is around it, and marks are an estate's shared places (see things.js).
   An estate's plots can have a designed home too. estate:true then says it is an estate, even with a single plot on it.
   prices:{grade,own} is what its budget uses (see budget.js). It stays with its owner: links leave it out.
   done is how many stages of a planned home already stand, and purse what its owner can spend (see stages.js). A purse is never put in a link.
   price is a whole number in the project's money. style is a place in HOMES; without one the app picks.
   due is '2028' or '2028-06'. A phase only means something for a road or home that is still planned. */
const Project=(()=>{
  const VERSION=3,MOST={roads:60,plots:80,marks:30,phases:12,items:12},LONG={name:40,road:40,plot:12,phase:40},REACH=5000;
  const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const SALES={open:'available',held:'reserved',sold:'sold'},MONEY={GHS:['GH₵','Ghana cedis'],USD:['$','US dollars'],EUR:['€','euros'],GBP:['£','pounds'],NGN:['₦','naira']},DEAREST=1e10;
  const wrong=say=>{const e=new Error(say);e.say=say;return e},need=(ok,say='That doesn’t look like an OnGrounds project.')=>{if(!ok)throw wrong(say)};
  const num=v=>{need(Number.isFinite(v)&&Math.abs(v)<=REACH);return v},pair=p=>{need(Array.isArray(p)&&p.length===2);return p.map(num)};
  const list=(l,most)=>{need(Array.isArray(l)&&l.length<=most);return l},ident=(v,k)=>{need(typeof v==='string'&&new RegExp(`^${k}\\d{1,6}$`).test(v));return v};
  /* names are words: no markup, no control characters, no runs of spaces */
  const words=(v,most)=>{if(v===undefined||v===null)return'';need(typeof v==='string');return v.replace(/[<>\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,most).trim()};
  const isDue=v=>/^20\d\d(-(0[1-9]|1[0-2]))?$/.test(v);
  const isTurn=n=>Number.isInteger(n)&&n>=0&&n<360;
  const isPrice=n=>Number.isInteger(n)&&n>0&&n<=DEAREST;
  /* only choices that are in the lists. One that is left out is the first in its list */
  const looks=l=>{need(l&&typeof l==='object'&&!Array.isArray(l));const q={};for(const k of Design.KEYS)if(l[k]!==undefined){need(typeof l[k]==='string'&&Object.hasOwn(Design.LISTS[k],l[k]));q[k]=l[k]}if(l.with!==undefined){const w=list(l.with,Design.EXTRAS.length);need(w.every(k=>Design.EXTRAS.includes(k)));const s=Design.EXTRAS.filter(k=>w.includes(k));if(s.length)q.with=s}return q};
  /* only kinds of room that are in the list, in places that exist */
  const rooms=r=>{need(r&&typeof r==='object'&&!Array.isArray(r));const q={};if(r.split!==undefined){need(num(r.split)>=.3&&r.split<=.7);q.split=r.split}if(r.stairs!==undefined){need(r.stairs==='right');q.stairs='right'}const l=list(r.floors,2);need(l.length);
    q.floors=l.map(f=>{need(f&&typeof f==='object');const o={};for(const s of Rooms.SEGS)if(f[s]!==undefined){const l=list(f[s],Rooms.MOST);need(l.length);o[s]=l.map(t=>{need(t&&typeof t.type==='string'&&(Rooms.PICK.includes(t.type)||t.type==='garage')&&num(t.size)>=.5&&t.size<=40);return{type:t.type,size:t.size,...(t.open===true?{open:true}:{}),...(t.suite===true?{suite:true}:{})}})}need(o.back);return o});return q};
  const single=l=>need(new Set(l.map(x=>x.id)).size===l.length);
  /* each step takes a project from one version to the next */
  const STEPS={1:p=>({...p,v:2,name:['My estate','Example estate','Shared estate'].includes(p.name)?'':p.name,phases:[],
    roads:list(p.roads,MOST.roads).map((r,i)=>({...r,name:`Road ${i+1}`})),plots:list(p.plots,MOST.plots).map((o,i)=>({...o,name:String(i+1)}))}),
    /* the one plot on offer used to be the only thing said about a sale */
    2:p=>({...p,v:3,plots:list(p.plots,MOST.plots).map(o=>o&&o.id===p.offer?{...o,sale:'open'}:o)})};
  function read(from){
    let p=from;if(typeof p==='string'){try{p=JSON.parse(p)}catch{throw wrong('That doesn’t look like an OnGrounds project.')}}
    need(p&&typeof p==='object'&&!Array.isArray(p));
    let v=p.v===undefined?1:p.v;need(Number.isInteger(v)&&v>=1);need(v<=VERSION,'This project was made with a newer OnGrounds. Refresh the page and try again.');
    for(;v<VERSION;v++)p=STEPS[v](p);
    const phases=list(p.phases,MOST.phases).map((f,i)=>{need(f&&typeof f==='object');const due=f.due||'';need(due===''||isDue(due));return{id:ident(f.id,'F'),name:words(f.name,LONG.phase)||`Phase ${i+1}`,due}});single(phases);
    const phase=x=>{if(x.phase===undefined||x.phase===null)return{};need(phases.some(f=>f.id===x.phase));return{phase:x.phase}};
    const roads=list(p.roads,MOST.roads).map((r,i)=>{need(r&&typeof r==='object');const o={id:ident(r.id,'R'),name:words(r.name,LONG.road)||`Road ${i+1}`,a:pair(r.a),b:pair(r.b),w:num(r.w),built:r.built===true};
      need(chord(o)>=1&&o.w>=2&&o.w<=40);if(r.bend){need(Math.abs(num(r.bend))<=maxBend(o)+.05);o.bend=r.bend}return o.built?o:{...o,...phase(r)}});single(roads);
    const plots=list(p.plots,MOST.plots).map((o,i)=>{need(o&&typeof o==='object'&&['none','built','planned'].includes(o.home));const f=pair(o.f),l=Math.hypot(...f);need(l>.9&&l<1.1&&num(o.w)>=5&&o.w<=200&&num(o.d)>=5&&o.d<=200);
      const q={id:ident(o.id,'P'),name:words(o.name,LONG.plot)||String(i+1),c:pair(o.c),f:f.map(n=>n/l),w:o.w,d:o.d,home:o.home};
      if(o.sale){need(typeof o.sale==='string'&&Object.hasOwn(SALES,o.sale));q.sale=o.sale}if(o.price){need(isPrice(o.price));q.price=o.price}
      if(q.home!=='none'&&o.style!==undefined&&o.style!==null){need(Number.isInteger(o.style)&&!!HOMES[o.style]);q.style=o.style}
      if(q.home!=='none'&&o.house){const h=o.house;need(typeof h==='object'&&Math.abs(num(h.x))<=q.w/2&&Math.abs(num(h.z))<=q.d/2&&Number.isInteger(h.turn)&&h.turn>=0&&h.turn<360&&h.turn%15===0);q.house={x:h.x,z:h.z,turn:h.turn};if(h.w!==undefined){need([h.w,h.d].every(v=>num(v)>=3&&v<=40)&&(h.floors===1||h.floors===2));Object.assign(q.house,{w:h.w,d:h.d,floors:h.floors})}
        if(o.look!==undefined){const l=looks(o.look);if(Object.keys(l).length)q.look=l}
        if(o.rooms!==undefined&&h.w!==undefined)q.rooms=rooms(o.rooms);if(o.done){need(Number.isInteger(o.done)&&o.done>=1&&o.done<=5);if(h.w!==undefined&&q.home==='planned')q.done=o.done}
        if(o.items!==undefined){const l=list(o.items,MOST.items).map(t=>{need(t&&Things.PLOT.includes(t.type)&&Math.abs(num(t.x))<=q.w/2&&Math.abs(num(t.z))<=q.d/2&&isTurn(t.turn)&&t.turn%15===0);need(t.pool===undefined||t.type==='pool'&&Things.isPool(t.pool));return{type:t.type,x:t.x,z:t.z,turn:t.turn,...(t.pool?{pool:{shape:t.pool.shape,w:t.pool.w,d:t.pool.d}}:{})}});if(l.length)q.items=l}}return q.home==='planned'?{...q,...phase(o)}:q});single(plots);
    const marks=list(p.marks,MOST.marks).map(m=>{need(m&&Things.ESTATE.includes(m.type));const q={type:m.type,c:pair(m.c)};if(Things.plain(q.type))return q;need(isTurn(m.turn)&&typeof m.built==='boolean');Object.assign(q,{turn:m.turn,built:m.built});return q.built?q:{...q,...phase(m)}});
    const road=p.gate&&roads.find(r=>r.id===p.gate.road);
    const money=p.money||'GHS';need(typeof money==='string'&&Object.hasOwn(MONEY,money));
    need(p.unit===undefined||p.unit==='ft'||p.unit==='m');const gaps={};if(p.gaps){need(typeof p.gaps==='object');for(const k of['front','side','back'])if(p.gaps[k]){need(num(p.gaps[k])>0&&p.gaps[k]<=50);gaps[k]=p.gaps[k]}}
    const prices={};if(p.prices!==undefined){const q=p.prices;need(q&&typeof q==='object'&&!Array.isArray(q));if(q.grade!==undefined){need(typeof q.grade==='string'&&Object.hasOwn(Budget.GRADES,q.grade));if(q.grade!=='standard')prices.grade=q.grade}if(q.own!==undefined){need(q.own&&typeof q.own==='object'&&!Array.isArray(q.own));const all=Budget.KEYS(),o={};for(const k of Object.keys(q.own)){need(all.includes(k)&&isPrice(q.own[k]));o[k]=q.own[k]}if(Object.keys(o).length)prices.own=o}}
    const purse={};if(p.purse!==undefined){need(p.purse&&typeof p.purse==='object'&&!Array.isArray(p.purse));for(const k of['have','month'])if(p.purse[k]){need(isPrice(p.purse[k]));purse[k]=p.purse[k]}}
    return{v:VERSION,name:words(p.name,LONG.name),money,...(p.estate===true?{estate:true}:{}),...(p.unit?{unit:p.unit}:{}),...(Object.keys(gaps).length?{gaps}:{}),...(Object.keys(prices).length?{prices}:{}),...(Object.keys(purse).length?{purse}:{}),phases,roads,plots,marks,gate:road?{c:pair(p.gate.c),f:pair(p.gate.f),road:road.id}:null,offer:plots.some(o=>o.id===p.offer)?p.offer:null}}
  const isPlanned=x=>x.built===false||x.home==='planned';
  const phaseOf=(p,x)=>isPlanned(x)&&x.phase&&(p.phases||[]).find(f=>f.id===x.phase)||null;
  return{VERSION,LONG,MOST,MONTHS,SALES,MONEY,read,words,isDue,isPlanned,phaseOf,
    blank:()=>({v:VERSION,name:'',money:'GHS',phases:[],roads:[],plots:[],marks:[],gate:null,offer:null}),
    dueText:due=>{const[y,m]=(due||'').split('-');return!y?'':m?`${MONTHS[m-1]} ${y}`:y},
    /* when something planned should be there, and whether that day has already gone */
    dueOf(p,x,now=new Date()){const f=phaseOf(p,x);if(!f||!f.due)return null;const[y,m]=f.due.split('-').map(Number);return{text:this.dueText(f.due),phase:f.name,late:now>=(m?new Date(y,m,1):new Date(y+1,0,1))}},
    cash:(p,n)=>n?MONEY[p.money||'GHS'][0]+n.toLocaleString('en-GB'):'',
    /* what someone typed as a price: a number, null for nothing, undefined if it can't be read */
    typed(t){const q=String(t).replace(/[\s,]|GH₵|GHS|USD|[$€£₦]/gi,'');if(!q)return null;const n=/^\d{1,11}$/.test(q)?+q:0;return isPrice(n)?n:undefined},
    /* a sold plot's price is nobody else's business, so it is never shown or sent */
    asking:(p,o)=>o.sale==='open'||o.sale==='held'?Project.cash(p,o.price):'',
    saleText:(p,o)=>o.sale?[SALES[o.sale],Project.asking(p,o)].filter(Boolean).join(', '):'',
    slug:t=>t.normalize('NFKD').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase(),
    fileName:p=>(Project.slug(p.name)||'my-estate')+'.ongrounds.json'}
})();
