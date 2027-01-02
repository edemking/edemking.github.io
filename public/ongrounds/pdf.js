/* pdf.js: the lines and words inside a PDF drawing, read in this browser. Nothing is sent anywhere.
   Plans saved from AutoCAD and similar programs keep their real lines, so they can be measured. A scan or a photo has none, and read() says so.
   Gives {w,h,scale,lines:[{c,p:[[x,y]…]}],words:[{s,x,y,c,box?}]} in page points, y upwards. scale is drawing units to a point when the file says, or null */
const Pdf=(()=>{
  class Name{constructor(s){this.s=s}}class Ref{constructor(n){this.n=n}}class Op{constructor(s){this.s=s}}
  const SPACE=/[\0\t\n\f\r ]/,END=/[\0\t\n\f\r ()<>[\]{}\/%]/,fail=m=>{throw Error(m)};
  const latin=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return s};
  /* one value at a time from PDF text. Words that are not values come back as Op */
  function Reader(s,i=0){
    const skip=()=>{for(;;){while(i<s.length&&SPACE.test(s[i]))i++;if(s[i]!=='%')return;while(i<s.length&&s[i]!=='\n'&&s[i]!=='\r')i++}};
    const next=(depth=0)=>{skip();if(i>=s.length)return undefined;if(depth>60)fail('deep');const c=s[i];
      if(c==='/'){let j=++i;while(j<s.length&&!END.test(s[j]))j++;const n=s.slice(i,j).replace(/#([0-9a-f]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)));i=j;return new Name(n)}
      if(c==='('){let o='',d=1;i++;while(i<s.length){let k=s[i++];if(k==='\\'){k=s[i++];const e={n:'\n',r:'\r',t:'\t',b:'\b',f:'\f'}[k];if(e)o+=e;else if(k>='0'&&k<='7'){let v=k;while(v.length<3&&s[i]>='0'&&s[i]<='7')v+=s[i++];o+=String.fromCharCode(parseInt(v,8)&255)}else if(k==='\r'){if(s[i]==='\n')i++}else if(k!=='\n')o+=k;continue}if(k==='(')d++;else if(k===')'&&!--d)break;o+=k}return o}
      if(c==='<'&&s[i+1]==='<'){i+=2;const d={};for(;;){skip();if(i>=s.length)return d;if(s[i]==='>'){i+=2;return d}const k=next(depth+1),v=next(depth+1);if(k instanceof Name)d[k.s]=v}}
      if(c==='<'){const j=s.indexOf('>',i),h=s.slice(i+1,j<0?s.length:j).replace(/[^0-9a-f]/gi,'');i=j<0?s.length:j+1;let o='';for(let k=0;k<h.length;k+=2)o+=String.fromCharCode(parseInt((h.slice(k,k+2)+'0').slice(0,2),16));return o}
      if(c==='['){i++;const a=[];for(;;){skip();if(i>=s.length)return a;if(s[i]===']'){i++;return a}a.push(next(depth+1))}}
      if(c===']'||c==='>'||c==='{'||c==='}'||c===')'){i++;return new Op(c)}
      let j=i;while(j<s.length&&!END.test(s[j]))j++;const w=s.slice(i,j);i=j;
      if(/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)){if(/^\d+$/.test(w)){const m=/^\s+\d+\s+R(?![A-Za-z])/.exec(s.slice(i,i+24));if(m){i+=m[0].length;return new Ref(+w)}}return+w}
      return w==='true'?true:w==='false'?false:w==='null'?null:new Op(w)};
    return{next,get at(){return i},set at(v){i=v}}}
  async function inflate(b){
    const d=new DecompressionStream('deflate'),w=d.writable.getWriter(),r=d.readable.getReader(),out=[];let n=0;w.write(b).catch(()=>{});w.close().catch(()=>{});
    /* some files have a few stray bytes after the squeezed part. What came out before them is still good */
    try{for(;;){const{done,value}=await r.read();if(done)break;out.push(value);n+=value.length;if(n>3e8)fail('big')}}catch(e){if(!n||e.message==='big')throw e}
    const a=new Uint8Array(n);let at=0;for(const c of out){a.set(c,at);at+=c.length}return a}
  /* some streams are stored as the difference from the row above */
  const unrow=(b,p)=>{if(!p||!(p.Predictor>=10))return b;const w=Math.ceil((p.Columns||1)*(p.Colors||1)*(p.BitsPerComponent||8)/8),q=Math.max(1,Math.ceil((p.Colors||1)*(p.BitsPerComponent||8)/8)),n=Math.floor(b.length/(w+1)),o=new Uint8Array(n*w);
    for(let y=0;y<n;y++){const f=b[y*(w+1)];for(let x=0;x<w;x++){const A=x>=q?o[y*w+x-q]:0,B=y?o[(y-1)*w+x]:0,C=x>=q&&y?o[(y-1)*w+x-q]:0,g=A+B-C,pa=Math.abs(g-A),pb=Math.abs(g-B),pc=Math.abs(g-C);o[y*w+x]=b[y*(w+1)+1+x]+[0,A,B,(A+B)>>1,pa<=pb&&pa<=pc?A:pb<=pc?B:C][f]}}return o};
  const mul=(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5]],on=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
  const hex=v=>'#'+v.map(x=>Math.round(Math.max(0,Math.min(1,+x||0))*255).toString(16).padStart(2,'0')).join('');
  const colour=a=>{a=a.filter(x=>typeof x==='number');return a.length===1?hex([a[0],a[0],a[0]]):a.length===3?hex(a):a.length===4?hex([0,1,2].map(i=>(1-a[i])*(1-a[3]))):null};
  const uni=s=>{if(s.startsWith('\xfe\xff')){let o='';for(let i=2;i+1<s.length;i+=2)o+=String.fromCharCode(s.charCodeAt(i)<<8|s.charCodeAt(i+1));return o}return s};
  const wide=s=>{let o='';for(let i=0;i+1<s.length;i+=2)o+=String.fromCharCode(s.charCodeAt(i)<<8|s.charCodeAt(i+1));return o};

  async function read(bytes){
    const s=latin(bytes);if(!s.slice(0,1100).includes('%PDF-'))fail('notpdf');if(typeof DecompressionStream==='undefined')fail('old');
    const objs=new Map(),find=/(\d+)\s+\d+\s+obj\b/g;let m;
    while(m=find.exec(s)){const r=Reader(s,m.index+m[0].length);let v;try{v=r.next()}catch{continue}const o={v};
      const k=/^\s*stream\r?\n?/.exec(s.slice(r.at,r.at+40));
      if(k&&v&&typeof v==='object'){const a=r.at+k[0].length,L=v.Length;let e=typeof L==='number'&&/^\s*endstream/.test(s.slice(a+L,a+L+14))?a+L:s.indexOf('endstream',a);if(e<0)e=s.length;o.raw=[a,e];find.lastIndex=e}else find.lastIndex=r.at;
      objs.set(+m[1],o)}
    if(/\/Encrypt\s+\d+\s+\d+\s+R/.test(s))fail('locked');
    const get=v=>{let n=0;while(v instanceof Ref&&n++<20)v=objs.get(v.n)?.v;return v instanceof Ref?undefined:v},list=v=>{v=get(v);return Array.isArray(v)?v:v===undefined||v===null?[]:[v]},nm=v=>{v=get(v);return v instanceof Name?v.s:undefined};
    const data=async o=>{if(!o?.raw)return'';let b=bytes.subarray(...o.raw);const F=list(o.v.Filter),P=list(o.v.DecodeParms);for(let i=0;i<F.length;i++){const f=nm(F[i]);if(f!=='FlateDecode'&&f!=='Fl')return'';const p=get(P[i]);b=unrow(await inflate(b),p&&Object.fromEntries(Object.entries(p).map(([k,x])=>[k,get(x)])))}return latin(b)};
    const ob=r=>r instanceof Ref?objs.get(r.n):undefined;
    for(const o of[...objs.values()])if(nm(o.v?.Type)==='ObjStm'){const t=await data(o),r=Reader(t),n=get(o.v.N),at=[];for(let i=0;i<n;i++)at.push([r.next(),r.next()]);for(const[id,p]of at)if(!objs.has(id))objs.set(id,{v:Reader(t,get(o.v.First)+p).next()})}
    /* the first page, by walking the page tree, so its inherited size and fonts come with it */
    const root=[...objs.values()].find(o=>nm(o.v?.Type)==='Catalog');let page=null,up={};
    const walk=(v,inh,d)=>{const p=get(v);if(page||!p||d>40)return;const q={...inh};for(const k of['MediaBox','Resources','Rotate'])if(p[k]!==undefined)q[k]=p[k];if(p.Kids)for(const k of list(p.Kids))walk(k,q,d+1);else{page=p;up=q}};
    if(root)walk(root.v.Pages,{},0);if(!page){page=[...objs.values()].find(o=>nm(o.v?.Type)==='Page')?.v;up=page||{}}if(!page)fail('broken');
    const B=list(up.MediaBox).map(get),box=B.length===4?B:[0,0,612,792],lines=[],words=[];let pictures=0,work=0;
    const fonts=new Map();
    const font=async ref=>{const key=ref instanceof Ref?ref.n:ref;if(fonts.has(key))return fonts.get(key);const f=get(ref)||{},two=nm(f.Subtype)==='Type0',map=new Map(),w=new Map();let dw=two?1000:500;
      const t=await data(ob(f.ToUnicode));
      for(const[,b]of t.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))for(const[,a,c]of b.matchAll(/<([^>]+)>\s*<([^>]+)>/g))map.set(parseInt(a,16),wide(Reader('<'+c+'>').next()));
      for(const[,b]of t.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)){const r=Reader(b);for(;;){const a=r.next(),z=r.next(),c=r.next();if(c===undefined)break;const n=x=>[...x].reduce((q,k)=>q*256+k.charCodeAt(0),0);for(let i=n(a),j=0;i<=n(z)&&j<65536;i++,j++){if(Array.isArray(c))map.set(i,wide(c[j]||''));else{const u=wide(c);map.set(i,u.slice(0,-1)+String.fromCharCode(u.charCodeAt(u.length-1)+j))}}}}
      if(two){const q=get(list(f.DescendantFonts)[0])||{},W=list(q.W).map(get);dw=get(q.DW)??1000;for(let i=0;i<W.length;){if(Array.isArray(W[i+1])){W[i+1].forEach((x,j)=>w.set(W[i]+j,get(x)));i+=2}else{for(let j=W[i];j<=W[i+1]&&j-W[i]<65536;j++)w.set(j,W[i+2]);i+=3}}}
      else list(f.Widths).forEach((x,i)=>w.set((get(f.FirstChar)||0)+i,get(x)));
      const o={say:b=>{let t='',n=0,k=0;for(let i=0;i<b.length;i+=two?2:1){const c=two?b.charCodeAt(i)<<8|b.charCodeAt(i+1):b.charCodeAt(i);t+=map.get(c)??(two?'':String.fromCharCode(c));n+=(w.get(c)??dw)/1000;k++}return{t,n,k}}};fonts.set(key,o);return o};
    async function run(text,res,base,deep){
      res=get(res)||{};const r=Reader(text),F=get(res.Font)||{},X=get(res.XObject)||{};let a=[],g={m:base,c:'#000000',f:'#000000',font:null,size:1,tc:0,tw:0,th:1,lead:0,rise:0};const stack=[];let sub=[],cur=null,tm=null,tl=null;
      const to=(x,y)=>{const p=on(g.m,x,y);if(!cur){cur=[p];sub.push(cur)}else cur.push(p)},paint=(stroke,fill)=>{if(stroke)for(const p of sub)if(p.length>1)lines.push({c:g.c,p,...(fill?{fill:true}:{})});sub=[];cur=null};
      const show=(l)=>{if(!tm||!g.font)return;const m=mul(tm,g.m);let t='',x=0;for(const q of l){if(typeof q==='number')x-=q/1000*g.size*g.th;else if(typeof q==='string'){const o=g.font.say(q);t+=o.t;x+=(o.n*g.size+o.k*g.tc+(q.split(' ').length-1)*g.tw)*g.th}}
        if(t.trim()){const p=on(m,x/2,g.size*.35+g.rise);words.push({s:t.trim(),x:p[0],y:p[1],c:g.f,size:g.size*Math.hypot(m[2],m[3])})}tm=mul([1,0,0,1,x,0],tm)};
      const line=(x,y)=>{if(tl)tm=tl=mul([1,0,0,1,x,y],tl)};
      for(;;){const v=r.next();if(v===undefined)break;if(!(v instanceof Op)){a.push(v);if(a.length>200)a=a.slice(-100);continue}
        if(++work>6e6)fail('big');
        switch(v.s){
          case'q':stack.push({...g});break;case'Q':if(stack.length)g=stack.pop();break;case'cm':if(a.length>=6)g.m=mul(a.slice(-6),g.m);break;
          case'm':cur=null;to(a[0],a[1]);break;case'l':to(a[0],a[1]);break;
          case'c':case'v':case'y':{if(!cur)break;const e=cur.at(-1),q=v.s==='v'?[e,on(g.m,a[0],a[1]),on(g.m,a[2],a[3])]:v.s==='y'?[on(g.m,a[0],a[1]),on(g.m,a[2],a[3]),on(g.m,a[2],a[3])]:[on(g.m,a[0],a[1]),on(g.m,a[2],a[3]),on(g.m,a[4],a[5])];for(let i=1;i<=8;i++){const t=i/8,u=1-t;cur.push([0,1].map(k=>u*u*u*e[k]+3*u*u*t*q[0][k]+3*u*t*t*q[1][k]+t*t*t*q[2][k]))}break}
          case'h':if(cur&&cur.length>1){const p=cur[0];cur.push([...p]);cur=null;sub.push(cur=[[...p]])}break;
          case're':{const[x,y,w,h]=a;cur=null;to(x,y);to(x+w,y);to(x+w,y+h);to(x,y+h);to(x,y);cur=null;break}
          case's':if(cur)cur.push([...cur[0]]);paint(true);break;case'S':paint(true);break;case'b':case'b*':if(cur)cur.push([...cur[0]]);paint(true,true);break;case'B':case'B*':paint(true,true);break;case'f':case'F':case'f*':case'n':paint(false);break;
          case'RG':case'G':case'K':case'SC':case'SCN':g.c=colour(a)||g.c;break;case'rg':case'g':case'k':case'sc':case'scn':g.f=colour(a)||g.f;break;
          case'BT':tm=tl=[1,0,0,1,0,0];break;case'ET':tm=tl=null;break;case'Tf':g.size=a.at(-1);g.font=a[0]instanceof Name&&F[a[0].s]!==undefined?await font(F[a[0].s]):null;break;
          case'Tc':g.tc=a[0];break;case'Tw':g.tw=a[0];break;case'Tz':g.th=a[0]/100;break;case'TL':g.lead=a[0];break;case'Ts':g.rise=a[0];break;
          case'Td':line(a[0],a[1]);break;case'TD':g.lead=-a[1];line(a[0],a[1]);break;case'Tm':if(a.length>=6)tm=tl=a.slice(-6);break;case'T*':line(0,-g.lead);break;
          case'Tj':show(a);break;case'TJ':show(a[0]||[]);break;case"'":line(0,-g.lead);show(a);break;case'"':g.tw=a[0];g.tc=a[1];line(0,-g.lead);show([a[2]]);break;
          case'Do':{const o=a[0]instanceof Name?ob(X[a[0].s]):null,t=nm(o?.v?.Subtype);if(t==='Image')pictures++;else if(t==='Form'&&deep<8){const M=list(o.v.Matrix).map(get);await run(await data(o),o.v.Resources??res,mul(M.length===6?M:[1,0,0,1,0,0],g.m),deep+1)}break}
          case'BI':{pictures++;const e=/\sEI(?=\s)/.exec(text.slice(r.at));r.at=e?r.at+e.index+3:text.length}}
        a=[]}}
    let text='';const whole=get(page.Contents);for(const c of Array.isArray(whole)?whole:[page.Contents])text+=await data(ob(c)||{})+'\n';
    await run(text,up.Resources,[1,0,0,1,-box[0],-box[1]],0);
    /* AutoCAD draws some lettering as lines, and leaves the words in a note over each one */
    for(const r of list(page.Annots)){const n=get(r),q=n&&list(n.Rect).map(get);if(!n||uni(get(n.T)||'')!=='AutoCAD SHX Text'||q.length!==4)continue;const b=[Math.min(q[0],q[2])-box[0],Math.min(q[1],q[3])-box[1],Math.max(q[0],q[2])-box[0],Math.max(q[1],q[3])-box[1]],t=uni(get(n.Contents)||'').trim();if(t)words.push({s:t,x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,c:null,box:b})}
    let scale=null;for(const v of list(page.VP)){const M=get(get(v)?.Measure),x=get(list(M?.X)[0]),k=get(x?.C);if(k>0){scale=k;break}}
    let w=box[2]-box[0],h=box[3]-box[1];const turn=((get(up.Rotate)||0)%360+360)%360;
    if(turn){const f=turn===90?([x,y])=>[y,w-x]:turn===180?([x,y])=>[w-x,h-y]:([x,y])=>[h-y,x];for(const l of lines)l.p=l.p.map(f);for(const t of words){[t.x,t.y]=f([t.x,t.y]);if(t.box){const a=f(t.box),b=f(t.box.slice(2));t.box=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}}if(turn!==180)[w,h]=[h,w]}
    return{w,h,scale,lines,words,pictures}}
  return{read}})();
if(typeof module!=='undefined')module.exports=Pdf;
