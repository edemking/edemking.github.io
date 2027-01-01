/* world.js: shapes and homes as plain triangle lists.
   Each vertex is position(3) normal(3) colour(3) material(1). Materials are painted in render.js. */
const MAT={plain:0,plaster:1,roof:2,laterite:3,ground:4,glass:5,leaf:6,gloss:7,paving:8,line:9,wood:10,blade:11,inside:12,cloth:13};
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const C=Object.fromEntries(Object.entries({white:'#efe9dd',conc:'#a9a196',dark:'#23272b',wood:'#6a3f22',door:'#5a2f1a',grass:'#67753f',earth:'#a0593a',sand:'#b3946a',pave:'#b7a896',trunk:'#6f5a45',tank:'#17191c',bark:'#7d6a55',steel:'#8d9194',glass:'#20303a',red:'#c23a22',sun:'#ffbe3d'}).map(([k,v])=>[k,lin(v)]));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* quick at first, a touch too far, then home */
const spring=u=>{const k=1.9,v=u-1;return 1+(k+1)*v*v*v+k*v*v};
const shade=(c,k)=>c.map(v=>v*k);
class Mesh{
  constructor(swap,mx){this.v=[];this.swap=swap;this.mx=mx||1;this.r=rng(7)}
  T(p){const x=p[0]*this.mx;return this.swap?[p[2],p[1],x]:[x,p[1],p[2]]}
  put(p,n,c,m){p=this.T(p);n=this.T(n);this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m)}
  tri(a,b,c,col,m,o){
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1,f=(o?n[0]*(a[0]-o[0])+n[1]*(a[1]-o[1])+n[2]*(a[2]-o[2]):n[1])<0?-l:l;
    n=[n[0]/f,n[1]/f,n[2]/f];this.put(a,n,col,m);this.put(b,n,col,m);this.put(c,n,col,m)}
  quad(a,b,c,d,col,m,o){this.tri(a,b,c,col,m,o);this.tri(a,c,d,col,m,o)}
  flat(x,z,w,d,y,col,m){w/=2;d/=2;this.quad([x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d],col,m)}
  box(x,y,z,w,h,d,col,m=0){w/=2;d/=2;const o=[x,y+h/2,z],p=(a,b,c)=>[x+a*w,y+(b>0?h:0),z+c*d];
    for(const s of[-1,1]){this.quad(p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),col,m,o);this.quad(p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),col,m,o);if(s>0||y>.3)this.quad(p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1),col,m,o)}}
  cyl(x,y,z,r,h,col,m=0,n=12,r2=r,dx=0,dz=0){
    for(let i=0;i<n;i++){const A=[i,i+1].map(k=>{const a=k/n*6.2832;return[Math.cos(a),Math.sin(a)]}),P=(q,t)=>[x+dx*t+q[0]*(t?r2:r),y+h*t,z+dz*t+q[1]*(t?r2:r)];
      for(const[q,t]of[[A[0],0],[A[1],0],[A[1],1],[A[0],0],[A[1],1],[A[0],1]])this.put(P(q,t),[q[0],0,q[1]],col,m);
      for(const p of[[x+dx,y+h,z+dz],P(A[0],1),P(A[1],1)])this.put(p,[0,1,0],col,m)}}
  soft(x,y,z,w,h,d,col,m=13,e=.35,N=14){          // rounded cushion shape
    const s=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k),P=(i,j)=>{const a=i/N*6.2832,b=(j/N-.5)*3.1416,cb=s(Math.cos(b),e),n=[s(Math.cos(a),2-e)*s(Math.cos(b),2-e),s(Math.sin(b),2-e),s(Math.sin(a),2-e)*s(Math.cos(b),2-e)],l=Math.hypot(...n)||1;
      return[[x+w/2*cb*s(Math.cos(a),e),y+h/2+h/2*s(Math.sin(b),e),z+d/2*cb*s(Math.sin(a),e)],n.map(v=>v/l)]};
    for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const q=P(i+a,j+b);this.put(q[0],q[1],col,m)}}
  hip(x,y,z,w,d,h,col){w/=2;d/=2;const o=[x,y,z],k=Math.min(w,d),A=[x-w,y,z-d],B=[x+w,y,z-d],D=[x+w,y,z+d],E=[x-w,y,z+d];
    if(w>=d){const P=[x-w+k,y+h,z],Q=[x+w-k,y+h,z];this.quad(A,B,Q,P,col,2,o);this.quad(E,D,Q,P,col,2,o);this.tri(A,E,P,col,2,o);this.tri(B,D,Q,col,2,o);this.box(x,y+h-.06,z,2*(w-k)+.3,.16,.3,shade(col,.8),0)}
    else{const P=[x,y+h,z-d+k],Q=[x,y+h,z+d-k];this.quad(A,E,Q,P,col,2,o);this.quad(B,D,Q,P,col,2,o);this.tri(A,B,P,col,2,o);this.tri(E,D,Q,col,2,o)}}
  leaves(x,y,z,r,n,size,col,sq=.8){const R=this.r;
    for(let i=0;i<n;i++){const u=R()*2-1,a=R()*6.2832,q=Math.sqrt(1-u*u),d=[q*Math.cos(a),u,q*Math.sin(a)],k=r*(.62+.42*R()),c=[x+d[0]*k,y+d[1]*k*sq,z+d[2]*k];
      const b=R()*6.2832,t=[Math.cos(b),(R()-.5)*1.1,Math.sin(b)],e=[-Math.sin(b)*.6,(R()-.3)*.9,Math.cos(b)*.6],s=size*(.6+R()*.8),nl=Math.hypot(d[0],d[1]+.35,d[2]),nn=[d[0]/nl,(d[1]+.35)/nl,d[2]/nl],g=shade(col,(.45+.55*(u*.5+.5))*(.75+R()*.5));
      const p=(f,h)=>[c[0]+t[0]*s*f+e[0]*s*h,c[1]+t[1]*s*f+e[1]*s*h,c[2]+t[2]*s*f+e[2]*s*h],A=p(-1,0),B=p(0,.55),D=p(1,0),E=p(0,-.55);
      for(const v of[A,B,D,A,D,E])this.put(v,nn,g,6.5)}}
  tree(x,z,h,r,n=300,col=lin('#4d7230')){const R=this.r;this.cyl(x,0,z,.09*r+.05,h*.62,C.bark,10,8,.05*r+.03,R()-.5,R()-.5);
    for(let i=0;i<5;i++){const a=i/5*6.28+R(),q=i?r*.52:0;this.leaves(x+Math.cos(a)*q,h*(.72+R()*.2),z+Math.sin(a)*q,r*(.6+R()*.15),n*.38|0,.12+r*.05,col)}}
  palm(x,z,h){const R=this.r,lx=(R()-.5)*1.8,lz=(R()-.5)*1.8;let px=x,pz=z;
    for(let i=0;i<5;i++){const t=(i+1)/5,nx=x+lx*t*t,nz=z+lz*t*t;this.cyl(px,h*i/5,pz,.2-.018*i,h/5,C.trunk,10,7,.18-.018*i,nx-px,nz-pz);px=nx;pz=nz}
    for(let f=0;f<17;f++){const a=f*2.4,up=1.1-f*.085,L=3.3+R()*.7,ca=Math.cos(a),sa=Math.sin(a),S=11,pt=t=>[px+ca*L*t*(1-.12*t),h+up*L*.5*t-L*.62*t*t,pz+sa*L*t*(1-.12*t)],g=shade(lin(f%3?'#557a2c':'#6d8a35'),.7+R()*.5);
      for(let i=0;i<S;i++){const t=i/S,p=pt(t),q=pt(t+.75/S),w=.75*Math.sin(Math.PI*Math.min(1,t*.86+.12));
        for(const s of[-1,1]){const e=[p[0]*.35+q[0]*.65+ca*.28-sa*w*s,q[1]-w*.42,p[2]*.35+q[2]*.65+sa*.28+ca*w*s];for(const v of[p,q,e])this.put(v,[-sa*s*.3,.9,ca*s*.3],g,6.6)}}}
    for(let i=0;i<5;i++)this.soft(px+Math.cos(i*1.3)*.25,h-.45,pz+Math.sin(i*1.3)*.25,.28,.32,.28,lin('#6b6a2a'),0,1,6)}
  extrude(x,z,ax,pts,w,col,m){                     // side profile pulled across the width; ax=0 points along x
    const P=(p,s)=>ax?[x+s*w/2,p[1],z+p[0]]:[x+p[0],p[1],z+s*w/2],cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length,o=P([cx,cy],0);
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];this.quad(P(p,-1),P(q,-1),P(q,1),P(p,1),col,m,o);for(const s of[-1,1])this.tri(P([cx,cy],s),P(p,s),P(q,s),col,m,o)})}
}
