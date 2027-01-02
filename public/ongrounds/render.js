/* render.js: a small WebGL 2 renderer. Low sun, soft shadows, sky light, painted materials. */
const SUN=(v=>{const l=Math.hypot(...v);return v.map(a=>a/l)})([-.74,.47,.5]);
/* LK is the time of day: 0 is the low sun the estate has always had, 1 is just after sunset with the lamps on */
const NOISE=`uniform float LK;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 sky(vec3 d){float h=max(d.y,0.),s=max(dot(d,S),0.),a=.5+.5*dot(normalize(d.xz+1e-4),normalize(S.xz));
vec3 lo=mix(vec3(.50,.55,.68),vec3(1.05,.66,.36),a*a),c=mix(lo,mix(vec3(.36,.52,.80),vec3(.62,.66,.74),a*.6),smoothstep(0.,.3,h));c=mix(c,vec3(.12,.27,.58),smoothstep(.15,.95,h));
c+=vec3(1.,.55,.2)*pow(s,7.)*.42+vec3(1.,.75,.4)*pow(s,60.)*.8*(1.-LK);
return LK>0.?mix(c,mix(mix(vec3(.17,.20,.34),vec3(.62,.32,.22),a*a),vec3(.05,.09,.22),smoothstep(0.,.55,h)),LK):c;}
vec3 tone(vec3 x){x*=.92;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=pow(x,vec3(1./2.2));float l=dot(x,vec3(.3,.59,.11));return mix(vec3(l),x,.93);}`;
const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 nn;layout(location=2) in vec3 c;layout(location=3) in float m;layout(location=4) in vec4 I;layout(location=5) in vec2 J;
uniform mat4 M,LA,LB,LZ;uniform float t,UP;out vec3 P,N,K;out vec4 a,b,z;flat out int id;
void main(){id=int(m);float w=fract(m);vec3 q=vec3(I.x+(p.x*I.w+p.z*I.z)*J.x,p.y*J.x*J.y*UP,I.y+(p.z*I.w-p.x*I.z)*J.x),n=vec3(nn.x*I.w+nn.z*I.z,nn.y,nn.z*I.w-nn.x*I.z);if((id==6||id==11)&&w>0.){float s=id==11?.16:.09;q.x+=s*w*sin(t*1.5+q.x*.6+q.z*.8)+s*.4*w*sin(t*4.1+q.z*3.);q.z+=s*.7*w*sin(t*1.2+q.z*.5+q.x);}
P=q;N=n;K=c;vec3 o=q+n*.05;a=LA*vec4(q+n*.22,1.);b=LB*vec4(o,1.);z=LZ*vec4(q+n*.7+vec3(0,.12,0),1.);gl_Position=M*vec4(q,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 P,N,K;in vec4 a,b,z;flat in int id;out vec4 O;
uniform vec3 S,E,RM;uniform float t,G,fogk;uniform float LH;uniform vec2 HQ;uniform sampler2D lm;uniform sampler2DShadow sa,sb,sz;
${NOISE}
const vec2 D[8]=vec2[](vec2(-.33,.94),vec2(.77,.41),vec2(-.86,.28),vec2(.21,-.95),vec2(-.6,-.55),vec2(.52,-.32),vec2(.08,.35),vec2(-.18,-.12));
float pcf(sampler2DShadow m,vec4 q,float r,float bi,mat2 ro){vec3 u=q.xyz/q.w*.5+.5;float s=0.;for(int i=0;i<8;i++)s+=texture(m,vec3(u.xy+ro*D[i]*r,u.z-bi));return s/8.;}
void main(){
 if(id==9){if(N.x>G)discard;O=vec4(pow(K,vec3(1./2.2)),1.);return;}
 vec3 n=normalize(N),V=E-P;float d=length(V);V/=d;vec3 al=K;float sp=0.,gl=20.,dt=1.-smoothstep(25.,110.,d),wr=0.;
 vec2 uv=abs(n.y)>.7?P.xz:abs(n.x)>abs(n.z)?P.zy:P.xy;
 if(id==1){float f=fb(uv*vec2(.9,.5)),g=ns(uv*38.);al*=.86+.26*f+(g-.5)*.07*dt;al=mix(al,vec3(.42,.17,.08),(1.-smoothstep(0.,.75,P.y+f*.4-.15))*.45);al*=1.-.22*smoothstep(.62,.8,fb(vec2(uv.x*2.6,uv.y*.35)))*dt;}
 else if(id==2){float x=abs(n.x)>abs(n.z)?P.z:P.x,y=abs(n.x)>abs(n.z)?P.x:P.z;float r=fract(x*3.2),s=fract(P.y*2.7);al*=(.84+.3*fb(P.xz*.7))*(1.-.33*dt*smoothstep(.72,.98,s))*(1.-.2*dt*(1.-abs(r*2.-1.)));vec3 tg=abs(n.x)>abs(n.z)?vec3(0,0,1):vec3(1,0,0);n=normalize(n+tg*(r-.5)*.55*dt);sp=.16;gl=22.;}
 else if(id==3){float f=fb(P.xz*.45),g=ns(P.xz*26.),h=ns(P.xz*90.);al*=.66+.62*f+((g-.5)*.22+(h-.5)*.22)*dt;al=mix(al,al*vec3(1.35,1.3,1.2),smoothstep(.55,.75,ns(P.xz*1.7)));al*=1.-.3*smoothstep(.74,.86,ns(P.xz*17.+3.))*dt*dt;n=normalize(n+vec3(g-.5,0,h-.5)*.35*dt);}
 else if(id==4){float f=fb(P.xz*.06),g=fb(P.xz*1.3);al=mix(al,vec3(.40,.34,.12),smoothstep(.35,.7,f)*.62);al=mix(al,vec3(.36,.17,.075),smoothstep(.6,.72,g)*.5*dt);al*=.72+.55*g+(ns(P.xz*24.)-.5)*.3*dt;al*=1.-.35*smoothstep(150.,600.,d)*fb(P.xz*.02);al=mix(al,al*vec3(.58,.84,.66)+vec3(0.,.008,.002),HQ.x*.8);}
 else if(id==5){vec3 r=reflect(-V,n);float fr=.1+.75*pow(1.-max(dot(V,n),0.),4.);al*=.35;O.rgb=sky(vec3(r.x,abs(r.y)+.06,r.z))*fr;sp=.9;gl=180.;}
 else if(id==6){wr=.55;}
 else if(id==7){sp=.5;gl=46.;}
 else if(id==28){vec2 q=abs(fract(P.xz*vec2(3.2,2.4))-.5);al*=.8+.5*dt*smoothstep(.455,.475,max(q.x,q.y));sp=.3;gl=420.;}
 else if(id==8){vec2 q=P.xz*vec2(4.,2.5);q.x+=.5*step(1.,mod(q.y,2.));vec2 e=abs(fract(q)-.5);al*=(.78+.35*h1(floor(q)))*(1.-.45*dt*smoothstep(.42,.49,max(e.x,e.y)));}
 else if(id==10){al*=.72+.5*fb(vec2(uv.x*14.,uv.y*1.4));sp=.1;}
 else if(id==11){wr=.5;}
 else if(id==12){al*=.94+.1*fb(uv*1.5);if(n.y>.7){float q=ns(P.xz*55.),r=ns(P.xz*120.);al*=.9+.22*step(.72,q)-.18*step(.8,r);sp=.22;gl=50.;}}
 else if(id==13){al*=.86+.26*ns(uv*160.)*(1.-smoothstep(3.,9.,d))+.05;}
 else if(id==14){ // a room seen through glass: follow the line of sight to whichever wall, floor or ceiling it meets
  vec3 T=normalize(cross(vec3(0,1,0),n)),r=-V;vec2 w=vec2(K.z,3.);float u=mod(K.x,w.x),rx=dot(r,T),rz=max(dot(r,-n),.02),dp=4.2;
  float tx=(rx>0.?w.x-u:u)/max(abs(rx),1e-3),ty=(r.y>0.?w.y-K.y:K.y)/max(abs(r.y),1e-3),tz=dp/rz,q=min(tx,min(ty,tz));vec3 h=vec3(u+rx*q,K.y+r.y*q,rz*q);
  vec3 rm=vec3(.60,.50,.40);if(q==ty)rm=r.y>0.?vec3(.78,.70,.60):vec3(.34,.20,.11)*(.8+.3*step(.5,fract(h.x*2.5)));else if(q==tz){vec2 e=abs(vec2(h.x-w.x*.5,h.y-1.65));if(e.x<w.x*.2&&e.y<.42)rm=mix(vec3(.16,.2,.24),vec3(.55,.28,.14),step(.1,h.y-1.6+.3*sin(h.x*3.)));else if(h.y<.85&&e.x<w.x*.32)rm=vec3(.26,.24,.23);}
  float la=length(h-vec3(w.x*.5,2.6,2.2));rm*=vec3(1.5,1.08,.66)*(.28+1.25/(1.+la*la*.55));
  float ed=min(u,w.x-u),cu=1.-smoothstep(.34,.42,ed);rm=mix(rm,vec3(.66,.60,.52)*(.62+.3*sin(ed*46.)),cu*.85);
  float fr=.07+.8*pow(1.-max(dot(V,n),0.),4.);vec3 rf=reflect(-V,n);O.rgb=rm*(1.-fr)*(.8+1.1*LK)+sky(vec3(rf.x,abs(rf.y)+.06,rf.z))*fr;al=vec3(0.);sp=.7;gl=240.;}
 else if(id==15){float k=abs(n.y)>.7?P.x+P.z:uv.x,r=fract(k*7.5),e=min(r,1.-r),c=floor(k*7.5);al*=(.72+.5*h1(vec2(c,3.)))*(.8+.35*fb(vec2(k*9.,(abs(n.y)>.7?P.z:P.y)*1.1)));al*=mix(.74,mix(.22,1.,smoothstep(.05,.14,e)),dt);sp=.08;gl=24.;}
 else if(id==16){al*=.965+.05*fb(uv*1.3)+(ns(uv*70.)-.5)*.025*dt;al*=1.-.12*(1.-smoothstep(0.,.35,P.y))*step(abs(n.y),.5);}
 else if(id==17){vec2 q=uv*vec2(1.6,7.);float rw=floor(q.y);q.x+=h1(vec2(rw,1.))*3.;vec2 f=fract(q),c=vec2(floor(q.x),rw);al*=(.62+.62*h1(c))*(.82+.34*fb(uv*9.))*mix(.85,mix(.35,1.,smoothstep(.0,.13,min(f.y,1.-f.y))*smoothstep(0.,.03,min(f.x,1.-f.x))),dt);n=normalize(n+vec3(0,(h1(c+7.)-.5)*.5,0)*dt);}
 else if(id==18){vec2 q=P.xz*vec2(1.1,1.7),f=abs(fract(q)-.5);al*=(.92+.12*h1(floor(q)))*(.94+.1*fb(P.xz*3.))*(1.-.4*dt*smoothstep(.482,.494,max(f.x,f.y)));sp=.1;gl=40.;}
 else if(id==19){O.rgb=K*2.6;al=vec3(0.);}
 else if(id==20){al*=.74+.42*fb(P.xz*1.1)+(ns(P.xz*34.)-.5)*.36*dt+(ns(P.xz*90.)-.5)*.3*dt*dt;/* a mown lawn, in high definition */al*=1.+HQ.x*.11*smoothstep(-.25,.25,sin(dot(P.xz,vec2(.94,.34))*3.6))*(1.-smoothstep(90.,260.,d))-HQ.x*.04;}
 else if(id==21){vec2 q=P.xz,r=vec2(ns(q*1.7+t*.35)-ns(q*1.7+vec2(3.1,7.7)-t*.3),ns(q*1.9+vec2(9.,2.)+t*.32)-ns(q*1.9+vec2(5.,1.)-t*.28))*(.25+.75*dt);n=normalize(vec3(r.x*.16,1.,r.y*.16));
  vec2 w=q-V.xz/max(V.y,.25)*.9+r*.16,e=abs(fract(w*2.)-.5);float cs=pow(1.-abs(ns(w*2.3+t*.25)-ns(w*2.3-t*.22+4.)),9.);al*=(.9+.18*h1(floor(w*2.)))*(1.-.16*dt*smoothstep(.44,.49,max(e.x,e.y)))+cs*.35*dt;
  float fr=.03+.6*pow(1.-max(dot(V,n),0.),4.);vec3 rf=reflect(-V,n);O.rgb=sky(vec3(rf.x,abs(rf.y)+.04,rf.z))*fr+K*LK*vec3(.45,1.05,1.2)*(.55+.45*ns(q*.5)+2.2*cs);al*=1.-fr;sp=.6;gl=220.;}
 else if(id==22||id==29){dt*=1.-smoothstep(16.,42.,d);vec2 q=uv*(id==22?vec2(4.4,12.5):vec2(2.1,4.5));float rw=floor(q.y);q.x+=.5*mod(rw,2.);vec2 f=fract(q);float jo=smoothstep(0.,.07,min(f.x,1.-f.x))*smoothstep(0.,.16,min(f.y,1.-f.y));al*=.72+.5*h1(vec2(floor(q.x),rw));al=mix(al*.86+.03,mix(vec3(.46,.42,.37),al,jo),dt)*(.9+.2*fb(uv*2.));}
 else if(id==23){vec2 q=uv*1.35,g=floor(q),c0=vec2(0);float a1=9.,a2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=g+vec2(i,j);float l=length(k+.5+.72*(vec2(h1(k),h1(k+19.))-.5)-q);if(l<a1){a2=a1;a1=l;c0=k;}else a2=min(a2,l);}al*=(.74+.46*h1(c0+3.))*(.86+.26*fb(uv*6.))*mix(.9,mix(.4,1.,smoothstep(.02,.09,a2-a1)),dt);sp=.06;gl=30.;}
 else if(id==24){vec2 q=mat2(.8,.6,-.6,.8)*P.xz;dt*=1.-smoothstep(1.5,9.,d);float g=ns(q*38.),h=ns(mat2(.28,.96,-.96,.28)*q*85.+7.);al*=(.78+.3*fb(P.xz*.8))*(1.+((g-.5)*.75+(h-.5)*.7)*dt);n=normalize(n+vec3(g-.5,0,h-.5)*.6*dt);}
 else if(id==25){vec2 q=P.xz*2.6,f=min(fract(q),1.-fract(q));al*=(.8+.4*h1(floor(q)))*(.9+.18*fb(P.xz*4.))*mix(.95,mix(.5,1.,smoothstep(.015,.045,min(f.x,f.y))),dt);sp=.16;gl=46.;}
 else if(id==26){float g=ns(P.xz*44.),h=ns(P.xz*61.+11.);al=mix(al,vec3(.24,.17,.13),smoothstep(.74,.8,g)*.75*dt);al=mix(al,vec3(.36,.38,.36),smoothstep(.76,.82,h)*.8*dt);vec2 f=abs(fract(P.xz*.8)-.5);al*=1.-.25*dt*smoothstep(.488,.495,max(f.x,f.y));sp=.34;gl=80.;}
 else if(id==27){dt*=1.-smoothstep(14.,40.,d);float k=P.z*5.6,r=fract(k),c0=floor(k);al*=(.74+.45*h1(vec2(c0,floor(P.x*.45+h1(vec2(c0,5.))*3.))))*(.82+.32*fb(vec2(P.x*1.2,k*2.)))*mix(.85,mix(.25,1.,smoothstep(.04,.13,min(r,1.-r))),dt);sp=.08;gl=24.;}
 float an=6.283*h1(gl_FragCoord.xy);mat2 ro=mat2(cos(an),sin(an),-sin(an),cos(an));
 vec3 ub=b.xyz/b.w;float ib=step(max(abs(ub.x),abs(ub.y)),.96);
 float sh=ib>.5?pcf(sb,b,.0011,.0006,ro):mix(1.,pcf(sa,a,.0009,.0012,ro),1.-smoothstep(.9,.99,max(abs(a.x),abs(a.y))));
 float nl=dot(n,S),df=wr>0.?max((nl+wr)/(1.+wr),0.)*.85:max(nl,0.);
 vec3 L;float ao=1.;
 if(RM.z>0.){vec3 q=vec3(min(P.x+RM.x,RM.x-P.x),min(P.y,RM.y-P.y),min(P.z+RM.z,1.-P.z));vec3 k=1.-.42*exp(-max(q,0.)*3.6)*(1.-abs(n));ao=k.x*k.y*k.z;
  float near=.62+.5*exp(-abs(P.x+RM.x)*.45);L=vec3(.62,.53,.45)*ao*near*(.86+.14*n.y)+vec3(4.2,2.75,1.5)*df*sh+vec3(.30,.16,.08)*(.5-.5*n.y)*exp(-P.y*.7);}
 else{ao=mix(1.,pcf(sz,z,.011,.0004,ro)*.45+pcf(sz,z,.027,.0004,ro.d_())*.55,.72);
  vec3 up=mix(vec3(.42,.52,.74),vec3(.21,.26,.44),LK),dn=mix(vec3(.34,.22,.13),vec3(.15,.13,.15),LK);L=mix(dn,up,n.y*.5+.5)*ao*.98+mix(vec3(3.7,2.2,1.08),vec3(.30,.15,.09),LK)*df*sh;
  if(LK>0.&&max(abs(P.x),abs(P.z))<LH){vec2 l=texture(lm,P.xz/LH*.5+.5).rg;L+=LK*vec3(4.,2.35,1.05)*(l.r*(1.-smoothstep(2.7,4.3,P.y))+l.g*smoothstep(3.3,3.7,P.y)*(1.-smoothstep(5.9,7.6,P.y)))*(.62+.38*max(n.y,0.))*mix(1.,ao,.6);}if(wr>0.)L+=(1.-LK)*vec3(1.1,.85,.25)*pow(max(dot(-V,S),0.),3.)*sh;}
 vec3 c=al*L;vec3 H=normalize(V+S);c+=vec3(1.,.72,.42)*sp*pow(max(dot(n,H),0.),gl)*sh*2.2*(1.-.9*LK);
 if(id==5||id==14||id==19||id==21)c+=O.rgb;if(sp>0.&&id!=5&&id!=14&&id!=21&&RM.z==0.)c+=sky(reflect(-V,n))*sp*.14*ao;
 float f=(1.-exp(-pow(d*fogk,1.35)));vec3 fd=normalize(vec3(-V.x,max(-V.y,.0)*.35+.015,-V.z));if(RM.z==0.)c=mix(c,sky(fd)*.92,f);
 c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,HQ.y),0.);O=vec4(tone(c),1.);}`.replace('ro.d_()','ro*mat2(0.,1.,-1.,0.)');
const VQ=`#version 300 es
out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(u,.9999,1.);}`;
const FQ=`#version 300 es
precision highp float;in vec2 u;out vec4 O;uniform vec3 S,rx,ry,rz;uniform float t;
${NOISE}
void main(){vec3 d=normalize(rz+rx*u.x+ry*u.y);vec3 c=sky(d);if(d.y>.015){vec2 q=d.xz/(d.y+.12);float a=fb(q*.9+t*.004),b=fb(q*2.4+7.);float k=smoothstep(.5,.82,a*.75+b*.3)*smoothstep(.015,.2,d.y);float s=max(dot(d,S),0.);c=mix(c,mix(vec3(.72,.62,.66),vec3(1.5,1.02,.68),.35+.65*pow(s,2.))*(.8+.35*b),k*.72);}
c=mix(c,sky(d)*(.9+.2*fb(d.xz/(max(d.y,0.)+.3)*1.6)),LK);c+=(1.-LK)*vec3(1.,.86,.6)*smoothstep(.9994,.9998,dot(d,S))*5.;O=vec4(tone(c),1.);}`;
const VD=`#version 300 es
layout(location=0) in vec3 p;layout(location=4) in vec4 I;layout(location=5) in vec2 J;uniform mat4 M;uniform float UP;void main(){gl_Position=M*vec4(I.x+(p.x*I.w+p.z*I.z)*J.x,p.y*J.x*J.y*UP,I.y+(p.z*I.w-p.x*I.z)*J.x,1.);}`,FD=`#version 300 es
precision mediump float;void main(){}`;

const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)};
const ortho=(dir,at,half,depth)=>{const f=dir,r=unit(cross(Math.abs(f[1])>.99?[0,0,1]:[0,1,0],f)),u=cross(f,r),e=at;return new Float32Array([r[0]/half,u[0]/half,-f[0]/depth,0,r[1]/half,u[1]/half,-f[1]/depth,0,r[2]/half,u[2]/half,-f[2]/depth,0,-dot(r,e)/half,-dot(u,e)/half,dot(f,e)/depth,1])};

function Renderer(cv){
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const u={};return{p,u:n=>u[n]===undefined?u[n]=gl.getUniformLocation(p,n):u[n]}};
  const A=prog(VS,FS),Q=prog(VQ,FQ),D=prog(VD,FD);
  const depth=size=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{t,f,size}};
  gl.vertexAttrib4f(4,0,0,0,1);gl.vertexAttrib2f(5,1,1); /* anything drawn once stands where it was built */
  const maps=[depth(2048),depth(2048),depth(1024)],empty=gl.createVertexArray(),pool=gl.createTexture();let mats=[];
  gl.bindTexture(gl.TEXTURE_2D,pool);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  const upload=mesh=>{const vao=gl.createVertexArray(),b=gl.createBuffer(),v=new Float32Array(mesh.v);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);[3,3,3,1].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o);return o+n*4},0);gl.bindVertexArray(null);return{vao,b,n:v.length/10}};
  const drop=o=>{if(o){gl.deleteVertexArray(o.vao);gl.deleteBuffer(o.b)}};
  const S={scene:null,lines:null,tint:null,grass:null,room:[0,0,0],fog:.0016,grow:1,scale:1,dusk:0,reach:1,M:null};
  /* the planned parts of the scene, in the order they were built, can each stand at their own height: 0 is flat, 1 is finished. null is everything finished */
  S.parts=[];S.up=null;
  const everything=pr=>{gl.bindVertexArray(S.scene.vao);if(!S.up){gl.uniform1f(pr.u('UP'),1);gl.drawArrays(gl.TRIANGLES,0,S.scene.n);return}let at=0;S.parts.forEach(([a,b],i)=>{gl.uniform1f(pr.u('UP'),1);if(a>at)gl.drawArrays(gl.TRIANGLES,at,a-at);at=b;if(S.up[i]>0){gl.uniform1f(pr.u('UP'),S.up[i]);gl.drawArrays(gl.TRIANGLES,a,b-a)}});gl.uniform1f(pr.u('UP'),1);if(S.scene.n>at)gl.drawArrays(gl.TRIANGLES,at,S.scene.n-at)};
  S.raise=(up,shadows=true)=>{S.up=up;if(shadows)S.look(S.focus)};
  /* ---------- the things that stand in many places (see settlement.js) ---------- */
  let crowd=null;const small=matchMedia('(pointer:coarse)').matches;S.load=S.most=1;S.drawn={full:0,light:0,points:0};
  const copies=v=>{const o=upload({v}),b=gl.createBuffer();gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.FLOAT,false,24,0);gl.vertexAttribDivisor(4,1);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,2,gl.FLOAT,false,24,16);gl.vertexAttribDivisor(5,1);gl.bindVertexArray(null);return{...o,list:b,count:0,buf:new Float32Array(0)}};
  S.people=c=>{if(crowd)for(const k of crowd.kinds)for(const o of[k.hi,k.lo]){drop(o);if(o)gl.deleteBuffer(o.list)}crowd=c&&{items:c.items,kinds:c.kinds.map(k=>({r:k.r,lo:copies(k.lo),hi:null,full:k.hi,to:{hi:[],lo:[]}}))};S.seen=''};
  /* who is drawn, and how fully. eye: somebody looking, so what is behind them or too small to see is left out. No eye: a shadow, which the light copies cast.
     What looks biggest is drawn in full first, until the budget for this device is used up. S.load shrinks that budget when drawing gets slow */
  const muster=(eye,near)=>{if(!crowd)return;const up=S.up,pick=[],ks=crowd.kinds;for(const k of ks)k.to.hi.length=k.to.lo.length=0;
    for(const q of crowd.items){const k=ks[q[0]],u=q[6]<0||!up?1:up[q[6]];if(u<=.05||q[7]&&!S.hd)continue;const R=k.r*q[5];if(!eye){if(near&&Math.hypot(q[1]-near[0],q[2]-near[1])>near[2]+R)continue;if(!near&&R<2)continue;k.to.lo.push(q,u);continue}
      const x=q[1]-eye.e[0],y=1.5-eye.e[1],z=q[2]-eye.e[2],d=Math.hypot(x,y,z),a=x*eye.f[0]+y*eye.f[1]+z*eye.f[2];if(a<-R||d>R*3&&Math.sqrt(Math.max(0,d*d-a*a))>a*eye.wide*1.1+R*1.5+2)continue;const s=R*eye.k/Math.max(d,1);if(s<(q[7]?3.4:S.hd?1.1:2))continue;if(s>(S.hd?26:170))pick.push([s,k,q,u]);else k.to.lo.push(q,u)}
    let left=(S.hd?small?5e5:9e5:small?1.6e5:3e5)*S.load;pick.sort((a,b)=>b[0]-a[0]);for(const[,k,q,u]of pick){const n=k.full.length/10;if(left>n){left-=n;k.to.hi.push(q,u)}else k.to.lo.push(q,u)}
    S.drawn={full:0,light:0,points:0};for(const k of ks)for(const w of['hi','lo']){const l=k.to[w];if(w==='hi'&&l.length&&!k.hi)k.hi=copies(k.full);const o=k[w];if(!o)continue;o.count=l.length/2;if(!o.count)continue;if(o.buf.length<o.count*6)o.buf=new Float32Array(Math.ceil(o.count*1.5)*6);const B=o.buf;for(let i=0,j=0;i<l.length;i+=2){const q=l[i];B[j++]=q[1];B[j++]=q[2];B[j++]=q[3];B[j++]=q[4];B[j++]=q[5];B[j++]=l[i+1]}
      gl.bindBuffer(gl.ARRAY_BUFFER,o.list);gl.bufferData(gl.ARRAY_BUFFER,o.buf.subarray(0,o.count*6),gl.DYNAMIC_DRAW);S.drawn[w==='hi'?'full':'light']+=o.count;S.drawn.points+=o.count*o.n}};
  const everyone=pr=>{if(!crowd)return;gl.uniform1f(pr.u('UP'),1);for(const k of crowd.kinds)for(const o of[k.hi,k.lo])if(o?.count){gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.count)}};
  /* high definition: finer shadows, and a far larger budget for full copies */
  S.hd=false;S.fine=on=>{if(S.hd===on)return;S.hd=on;S.seen='';const size=on?small?3072:4096:2048;for(const i of[0,1]){gl.deleteTexture(maps[i].t);gl.deleteFramebuffer(maps[i].f);maps[i]=depth(size)}if(S.scene)S.look(S.focus)};
  S.near=24;
  S.set=(mesh,focus,rm,half=88)=>{S.near=24;S.half=half;S.parts=mesh.rise||[];S.up=null;drop(S.scene);S.scene=upload(mesh);S.room=rm||[0,0,0];S.look(focus)};
  /* every lamp on the estate painted into one picture from above: red for the ground floor, green for upstairs. However many homes there are, drawing costs the same */
  S.glow=(lamps,half)=>{const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);g.globalCompositeOperation='lighter';S.reach=half;
    for(const[x,z,r,up]of lamps){const k=n/2/half,X=(x+half)*k,Z=(z+half)*k,R=r*k,q=g.createRadialGradient(X,Z,0,X,Z,R);for(let i=0;i<=6;i++){const t=i/6,v=Math.round(215*(1-t)**2*(1+t*.6));q.addColorStop(t,up?`rgb(0,${v},0)`:`rgb(${v},0,0)`)}g.fillStyle=q;g.fillRect(X-R,Z-R,R*2,R*2)}
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,pool);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)};
  S.look=focus=>{S.focus=focus;mats=S.room[2]?[ortho(SUN,[0,1,-3],9,30),ortho(SUN,[0,1,-3],7,30),ortho([0,1,0],[0,0,0],20,30)]:[ortho(SUN,[0,0,0],S.half,S.half*2.6+60),ortho(SUN,[focus[0],0,focus[2]],S.near,S.near>24?S.near*2.6+60:120),ortho([0,1,0],[0,0,0],S.half,60)];
    gl.useProgram(D.p);gl.bindVertexArray(S.scene.vao);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    maps.forEach((m,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.size,m.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(D.u('M'),false,mats[i]);everything(D);if(crowd){muster(null,i===1?[focus[0],focus[2],S.near*1.5]:null);everyone(D)}if(S.grass){gl.bindVertexArray(S.grass.vao);gl.drawArrays(gl.TRIANGLES,0,S.grass.n)}});gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);S.seen=''};
  /* dress the ground around one spot, and sharpen the shadows there */
  S.stand=(mesh,focus)=>{drop(S.grass);S.grass=mesh&&mesh.v.length?upload(mesh):null;S.look(focus)};
  /* colour laid on the ground, which homes stand in front of */
  S.setTint=(m,wash=0)=>{drop(S.tint);S.tint=m&&m.v.length?{...upload(m),edge:m.edge??0,wash}:null};
  S.setLines=m=>{drop(S.lines);S.lines=m&&upload(m)};
  /* size is for a picture of a fixed shape. Copy it off the canvas straight away, before the next frame draws over it */
  S.draw=(cam,fov,t,size)=>{const k=Math.min(devicePixelRatio||1,2)*S.scale,[w,h]=size||[cv.clientWidth,cv.clientHeight].map(v=>Math.max(2,Math.round(v*k)));if(!S.scene||cv.clientWidth<2)return;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    const y=cam.yaw*Math.PI/180,p=cam.pitch*Math.PI/180,sy=Math.sin(y),cy=Math.cos(y),sp=Math.sin(p),cp=Math.cos(p),e=cam.p,r=[cy,0,sy],u=[-sy*sp,cp,cy*sp],b=[-sy*cp,-sp,cy*cp];
    const W=[r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,-dot(r,e),-dot(u,e),-dot(b,e),1],nr=e[1]>12?Math.max(2,S.far>1600?e[1]*.09:2):.12,fr=S.far||1600,f=1/Math.tan(fov/2),M=S.M=mul([f*h/w,0,0,0,0,f,0,0,0,0,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0],W);
    gl.useProgram(A.p);gl.uniformMatrix4fv(A.u('M'),false,M);['LA','LB','LZ'].forEach((n,i)=>gl.uniformMatrix4fv(A.u(n),false,mats[i]));['sa','sb','sz'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,maps[i].t);gl.uniform1i(A.u(n),i)});
    gl.uniform3fv(A.u('S'),SUN);gl.uniform3fv(A.u('E'),e);gl.uniform3fv(A.u('RM'),S.room);gl.uniform1f(A.u('t'),t);gl.uniform1f(A.u('G'),S.grow);gl.uniform1f(A.u('fogk'),S.fog);gl.uniform1f(A.u('LK'),S.dusk);gl.uniform1f(A.u('LH'),S.reach);gl.uniform2f(A.u('HQ'),crowd&&S.hd?1:0,crowd?S.hd?1.04:.84:1);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,pool);gl.uniform1i(A.u('lm'),3);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);if(crowd){/* only looked at again when the eye has moved */const see=[...e.map(v=>v.toFixed(2)),cam.yaw.toFixed(1),cam.pitch.toFixed(1),w,h,S.hd,S.load.toFixed(2),fov.toFixed(3)].join()+(S.up?Math.random():'');if(see!==S.seen&&(!S.seen||S.up||t-S.when>.066||t<S.when)){S.when=t;muster({e,f:b.map(v=>-v),wide:Math.tan(fov/2)*Math.hypot(1,w/h)*1.05,k:h*f/2});S.seen=see}everyone(A)}everything(A);if(S.tint){gl.bindVertexArray(S.tint.vao);gl.uniform1f(A.u('UP'),1);/* a clear wash over the whole plot, so its garden and shadows still show, then a solid edge */const t=S.tint;gl.enable(gl.BLEND);gl.blendColor(0,0,0,t.wash);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.ZERO,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,t.edge);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,t.edge,t.n-t.edge)}if(S.grass){gl.bindVertexArray(S.grass.vao);gl.drawArrays(gl.TRIANGLES,0,S.grass.n)}
    {gl.useProgram(Q.p);gl.bindVertexArray(empty);const a=w/h;gl.uniform3fv(Q.u('S'),SUN);gl.uniform3fv(Q.u('rx'),r.map(v=>v*a/f));gl.uniform3fv(Q.u('ry'),u.map(v=>v/f));gl.uniform3fv(Q.u('rz'),b.map(v=>-v));gl.uniform1f(Q.u('t'),t);gl.uniform1f(Q.u('LK'),S.dusk);gl.drawArrays(gl.TRIANGLES,0,3)}
    if(S.lines){gl.disable(gl.DEPTH_TEST);gl.useProgram(A.p);gl.bindVertexArray(S.lines.vao);gl.drawArrays(gl.TRIANGLES,0,S.lines.n)}};
  return S}
