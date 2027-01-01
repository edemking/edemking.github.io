/* project.js: what an OnGrounds project is, in one place.
   Everything that comes from outside (this browser's storage, a file, pasted text, a shared link) goes through Project.read,
   which brings older projects up to date, checks every value and returns a fresh project, or says in plain words what is wrong.

   To add something new to a project: give it a home here, in read(), then raise VERSION if older copies need changing.

   {v, name, phases:[{id,name,due}], roads:[{id,name,a,b,w,built,bend?,phase?}], plots:[{id,name,c,f,w,d,home,phase?}],
    marks:[{type,c}], gate:{c,f,road}|null, offer: a plot's id | null}
   due is '2028' or '2028-06'. A phase only means something for a road or home that is still planned. */
const Project=(()=>{
  const VERSION=2,MOST={roads:60,plots:80,marks:30,phases:12},LONG={name:40,road:40,plot:12,phase:40},REACH=5000;
  const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const wrong=say=>{const e=new Error(say);e.say=say;return e},need=(ok,say='That doesn’t look like an OnGrounds project.')=>{if(!ok)throw wrong(say)};
  const num=v=>{need(Number.isFinite(v)&&Math.abs(v)<=REACH);return v},pair=p=>{need(Array.isArray(p)&&p.length===2);return p.map(num)};
  const list=(l,most)=>{need(Array.isArray(l)&&l.length<=most);return l},ident=(v,k)=>{need(typeof v==='string'&&new RegExp(`^${k}\\d{1,6}$`).test(v));return v};
  /* names are words: no markup, no control characters, no runs of spaces */
  const words=(v,most)=>{if(v===undefined||v===null)return'';need(typeof v==='string');return v.replace(/[<>\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,most).trim()};
  const isDue=v=>/^20\d\d(-(0[1-9]|1[0-2]))?$/.test(v);
  const single=l=>need(new Set(l.map(x=>x.id)).size===l.length);
  /* each step takes a project from one version to the next */
  const STEPS={1:p=>({...p,v:2,name:['My estate','Example estate','Shared estate'].includes(p.name)?'':p.name,phases:[],
    roads:list(p.roads,MOST.roads).map((r,i)=>({...r,name:`Road ${i+1}`})),plots:list(p.plots,MOST.plots).map((o,i)=>({...o,name:String(i+1)}))})};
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
      const q={id:ident(o.id,'P'),name:words(o.name,LONG.plot)||String(i+1),c:pair(o.c),f:f.map(n=>n/l),w:o.w,d:o.d,home:o.home};return q.home==='planned'?{...q,...phase(o)}:q});single(plots);
    const marks=list(p.marks,MOST.marks).map(m=>{need(m&&['tank','tree'].includes(m.type));return{type:m.type,c:pair(m.c)}});
    const road=p.gate&&roads.find(r=>r.id===p.gate.road);
    return{v:VERSION,name:words(p.name,LONG.name),phases,roads,plots,marks,gate:road?{c:pair(p.gate.c),f:pair(p.gate.f),road:road.id}:null,offer:plots.some(o=>o.id===p.offer)?p.offer:null}}
  const isPlanned=x=>x.built===false||x.home==='planned';
  const phaseOf=(p,x)=>isPlanned(x)&&x.phase&&(p.phases||[]).find(f=>f.id===x.phase)||null;
  return{VERSION,LONG,MOST,MONTHS,read,words,isDue,isPlanned,phaseOf,
    blank:()=>({v:VERSION,name:'',phases:[],roads:[],plots:[],marks:[],gate:null,offer:null}),
    dueText:due=>{const[y,m]=(due||'').split('-');return!y?'':m?`${MONTHS[m-1]} ${y}`:y},
    /* when something planned should be there, and whether that day has already gone */
    dueOf(p,x,now=new Date()){const f=phaseOf(p,x);if(!f||!f.due)return null;const[y,m]=f.due.split('-').map(Number);return{text:this.dueText(f.due),phase:f.name,late:now>=(m?new Date(y,m,1):new Date(y+1,0,1))}},
    fileName:p=>(p.name.normalize('NFKD').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'my-estate')+'.ongrounds.json'}
})();
