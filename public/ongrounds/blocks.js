/* blocks.js: the controls that sit on a drawing, right on the block they change. An X at its corner, and turn and middle beside it.
   Knows nothing about what a block is: it is told where the block stands on the screen and what can be done to it. */
function Blocks(map,on){
  const svg=d=>`<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
    DO={left:['Turn left',svg('<path d="M4.5 4v4.8h4.8M5 8.6a7 7 0 1 1-1 5"/>')],middle:['Put in the middle',svg('<path d="M11 2v4.6M11 20v-4.6M2 11h4.6M20 11h-4.6M9 4.8l2 2 2-2M9 17.2l2-2 2 2M4.8 9l2 2-2 2M17.2 9l-2 2 2 2"/>')],right:['Turn right',svg('<path d="M17.5 4v4.8h-4.8M17 8.6a7 7 0 1 0 1 5"/>')]},
    el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;e.hidden=true;map.append(e);return e},cross=svg('<path d="M6 6l10 10M16 6 6 16"/>'),
    near=el('button','bx small',`<i>${cross}</i>`),x=el('button','bx',`<i>${cross}</i>`),bar=el('div','bar',Object.entries(DO).map(([k,[t,i]])=>`<button data-b="${k}" title="${t}">${i}</button>`).join('')),told=el('div','gone','<span role="status"></span><button>Undo</button>'),
    B={},PAD=6,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  let now=null,hot=null,still_=null,gone=0,turned=0;
  bar.setAttribute('role','group');near.tabIndex=-1;near.title=x.title='Remove';
  const over=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),around=(c,w,h)=>[c[0]-w/2,c[1]-h/2,c[0]+w/2,c[1]+h/2],put=(e,c,w,h)=>{e.style.transform=`translate(${Math.round(c[0]-w/2)}px,${Math.round(c[1]-h/2)}px)`};
  /* what else is on the drawing and must not be covered */
  const others=()=>{const m=map.getBoundingClientRect();return[...map.children].filter(e=>e.tagName!=='CANVAS'&&e!==x&&e!==near&&e!==bar&&!e.hidden).map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-m.left-4,r.top-m.top-4,r.right-m.left+4,r.bottom-m.top+4])};
  /* the part of the drawing that is free, once a message along the top or the bottom has taken its share */
  const space=o=>{const W=map.clientWidth,H=map.clientHeight;let t=0,b=H;for(const r of o)if(r[2]-r[0]>W*.45){if(r[1]>H/2)b=Math.min(b,r[1]);else t=Math.max(t,r[3])}return[PAD,t+PAD,W-PAD,b-PAD]},into=(c,w,h,f)=>[Math.max(f[0]+w/2,Math.min(f[2]-w/2,c[0])),Math.max(f[1]+h/2,Math.min(f[3]-h/2,c[1]))];
  const best=(l,w,h,f,cost)=>l.map((c,i)=>{const q=into(c,w,h,f),r=around(q,w,h);return{q,n:i*30+Math.hypot(q[0]-c[0],q[1]-c[1])*6+cost(r)}}).sort((a,b)=>a.n-b.n)[0].q;
  const corner=(s,size,o,f)=>{const[l,t,r,b]=s.box,m=Math.min(r-l,b-t),d=s.inside?-Math.min(18,m*.2):m>=92?-20:7;return best(s.at?[s.at]:[[r+d,t-d],[l-d,t-d],[r+d,b+d],[l-d,b+d]],size,size,f,q=>o.reduce((n,e)=>n+over(q,e)*9,0)+(s.soft||[]).reduce((n,e)=>n+over(q,e)*.1,0))};
  /* a block that is behind a message keeps its controls. Only one that is off the map has none */
  const seen=s=>!!s&&s.box[2]>PAD&&s.box[0]<map.clientWidth-PAD&&s.box[3]>PAD&&s.box[1]<map.clientHeight-PAD;
  const place=()=>{const o=others(),f=space(o),s=now;let taken=null;
    if(s?.x&&seen(s)){const c=corner(s,44,o,f);x.hidden=false;x.setAttribute('aria-label',`Remove ${s.name}`);put(x,c,44,44);taken=around(c,48,48)}else x.hidden=true;
    const can=s&&seen(s)?s.can||[]:[];if(!can.length){bar.hidden=true;return}
    bar.querySelectorAll('button').forEach(b=>{b.hidden=!can.includes(b.dataset.b);b.setAttribute('aria-label',`${DO[b.dataset.b][0]}: ${s.name}`)});bar.setAttribute('aria-label',s.name);
    /* somebody turning a block presses the same button again and again, so it stays under their finger until they stop */
    if(!bar.hidden&&still_!==null&&still_===s.id)return;
    bar.hidden=false;const w=can.length*46+4,h=48,[l,t,r,b]=s.box,X=(l+r)/2,Y=(t+b)/2;put(bar,best([[X,b+8+h/2],[X,t-8-h/2],[r+8+w/2,Y],[l-8-w/2,Y],/* or out of the way at the side, when there is no room beside it */[f[0]+w/2,f[3]-h/2],[f[2]-w/2,f[3]-h/2]],w,h,f,q=>over(q,s.box)*.6+(taken?over(q,taken)*9:0)+o.reduce((n,e)=>n+over(q,e)*9,0)+(s.soft||[]).reduce((n,e)=>n+over(q,e)*.5,0)),w,h)};
  const rest=()=>{clearTimeout(turned);turned=setTimeout(()=>{if(mouse&&bar.matches(':hover'))return rest();still_=null;glide();place()},900)},glide=()=>{bar.classList.add('glide');setTimeout(()=>bar.classList.remove('glide'),220)};
  /* the block that is chosen. Nothing, or while it is being moved, hides them */
  B.show=s=>{if(still_!==s?.id)still_=null;now=s;place()};
  /* the block under the mouse: its X is there before it is chosen */
  B.hot=s=>{hot=mouse&&s&&s.id!==now?.id?s:null;if(!hot){near.hidden=true;return}const o=others(),f=space(o);if(!seen(hot)){near.hidden=true;return}if(!x.hidden){const m=map.getBoundingClientRect(),r=x.getBoundingClientRect();o.push([r.left-m.left,r.top-m.top,r.right-m.left,r.bottom-m.top])}near.hidden=false;near.setAttribute('aria-label',`Remove ${hot.name}`);put(near,corner(hot,44,o,f),44,44)};
  /* going from the block to its X must not take the X away */
  B.holds=e=>!!e.relatedTarget&&near.contains(e.relatedTarget);near.onpointerleave=e=>{if(e.relatedTarget?.tagName!=='CANVAS'){B.hot(null);on.left?.()}};
  const take=(s,b)=>{if(!s||performance.now()-gone<350)return;gone=performance.now();const key=b.matches(':focus-visible');near.hidden=true;on.remove(s.id);if(key&&!told.hidden)told.querySelector('button').focus({preventScroll:true})};
  x.onclick=()=>take(now,x);near.onclick=()=>take(hot,near);
  bar.onclick=e=>{const k=e.target.closest('button')?.dataset.b;if(!k||!now)return;if(k==='middle'){still_=null;glide()}else{still_=now.id;rest()}on[k==='middle'?'middle':'turn'](now.id,k==='left'?1:-1)};
  /* a short message on the drawing, with Undo beside it after something was taken away */
  let t=0;const later=()=>{clearTimeout(t);t=setTimeout(()=>told.matches(':hover,:focus-within')?later():B.quiet(),6000)};
  B.say=(text,undo)=>{told.hidden=false;told.firstChild.textContent=text;told.lastChild.hidden=!undo;place();later()};B.quiet=()=>{clearTimeout(t);if(told.hidden)return;told.hidden=true;place()};told.lastChild.onclick=()=>{B.quiet();on.undo();map.querySelector('canvas:not([hidden])')?.focus({preventScroll:true})};
  return B}
/* how far to move along one line to stand halfway between what is on either side. null when one side is open */
Blocks.gap=(ok,step,most)=>{const go=s=>{for(let d=step;d<=most;d+=step)if(!ok(s*d))return d-step;return null},a=go(1),b=go(-1);return a===null||b===null?null:(a-b)/2};
/* the box around some points on the screen */
Blocks.round=l=>{const X=l.map(q=>q[0]),Y=l.map(q=>q[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
