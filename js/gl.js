// Рисование. Небо считается в половинном размере, оно всё равно мягкое.
// Нити света, диск и город рисуются в полном размере экрана, поэтому края всегда резкие.
const H0=`#version 300 es
precision highp float;precision highp int;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s*1.066;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}vec3 enc(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));}
uniform vec2 uR;uniform float uU,uT;uniform vec3 S,D;uniform vec4 uK,uF,uW;
// фронт тени идёт справа налево
float front(vec2 p){return uF.y*smoothstep(-.11,.13,(p.x-uF.x)/uR.x+(p.y/uR.y-.5)*.10);}
`;
const FULL='#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
// uK: атмосфера, горизонт, день, видимость короны; uW: радиус волны, её сила, утро, x утреннего солнца
const SKY=H0+`uniform float uQ;uniform vec4 uO,uG,uC;uniform vec3 uRay;uniform vec3 A[6],B[6];out vec4 o;
void main(){vec2 p=gl_FragCoord.xy/uQ;float U=uU,H=uR.y,k=(p.y-uK.y)/H;
 float side=front(p+vec2((ns(vec3(p*.006,uT*.4))-.5)*50.,0.)),day=uK.z*(1.-side),cv=max(uK.w,side);
 float rw=length(p-D.xy),wm=uW.y>0.?smoothstep(26.*U,-26.*U,rw-uW.x):0.;vec3 P0=mix(A[0],B[0],wm),P1=mix(A[1],B[1],wm),P2=mix(A[2],B[2],wm),P3=mix(A[3],B[3],wm),P4=mix(A[4],B[4],wm),P5=mix(A[5],B[5],wm);
 vec3 c=mix(P1,P0,smoothstep(.12,.85,k));c=mix(c,P2,(1.-smoothstep(0.,.36,k))*.8);c=mix(c,P3,1.-smoothstep(-.02,.17,k));c=mix(c,P4,1.-smoothstep(-.03,.055,k));
 vec3 dc=mix(lin(vec3(.80,.92,.98)),lin(vec3(.36,.63,.94)),smoothstep(-.02,.42,k));dc=mix(dc,lin(vec3(.13,.38,.80)),smoothstep(.25,1.,k));
 if(day>.01){float cl=fb(vec3(p.x/U*.0021+uT*.006,p.y/U*.0062,1.))*.75+fb(vec3(p.x/U*.009+uT*.01,p.y/U*.021,4.))*.32;dc=mix(dc,vec3(.95,.97,1.),smoothstep(.58,.82,cl)*.7*smoothstep(.03,.2,k));}
 c=mix(c,dc,day);
 float dw=uW.z*1.5-k*.62,dn=smoothstep(0.,.5,dw);
 if(dn>0.){vec3 m=mix(lin(vec3(.72,.84,.96)),lin(vec3(.42,.63,.92)),smoothstep(.45,1.,k));m=mix(lin(vec3(1.,.86,.80)),m,smoothstep(.12,.62,k));m=mix(lin(vec3(1.,.80,.56)),m,smoothstep(-.02,.30,k));
  // утреннее солнце за городом, стоит под курсором
  float sd=length((p-vec2(uW.w,uK.y+6.*U))*vec2(1.,1.25))/U;m+=lin(vec3(1.,.90,.66))*(1.0*exp(-sd/80.)+.30*exp(-sd/300.));c=mix(c,m,dn);}
 // космос
 float fx=(p.x-uR.x*.5)/uR.x;vec3 sp=mix(lin(vec3(.052,.040,.165)),lin(vec3(.10,.046,.19)),clamp(.5+fx*uC.x,0.,1.));c=mix(sp,c,uK.x);
 vec2 q=p-S.xy;float R0=S.z,r=length(q)/R0;vec2 d=q/max(length(q),1e-3);float gold=uO.x;
 // мягкая часть короны, резкие нити рисуются отдельно
 if(cv>.003&&r<4.4){float r1=max(r,1.),lp=uC.y,w=fb(vec3(d*2.3,r1*.22+uT*.012)*2.+3.),ray=fb(vec3(d*7.+w*1.6,r1*.35-uT*.02)),eq=abs(dot(d,vec2(.952,.305)));
  float len=(.30+.95*pow(eq,3.)+.5*(w-.45))*(.25+.75*lp),cor=exp(-(r1-1.)/max(len*.42,.045))*(.30+1.15*pow(ray,1.5));cor*=smoothstep(3.8,1.4,r1);
  c+=cv*(cor*.62+exp(-(r1-1.)*13.)*1.15*lp)*mix(P5,vec3(1.),.25*exp(-(r1-1.)*4.))*smoothstep(.95,1.01,r);
  float pr=pow(max(fb(vec3(d*5.5+2.,1.+uT*.01))-.42,0.)*2.4,2.2);c+=cv*lp*exp(-(r1-1.)*(120.-90.*min(pr*2.,1.)))*(.25+1.8*pr)*lin(vec3(1.,.25,.34))*1.6;}
 if(gold>0.){float g=exp(-max(r-.6,0.)*2.7);c+=gold*(lin(vec3(1.,.50,.22))*g*.24+lin(vec3(.86,.28,.40))*exp(-r*.95)*.075)*(1.-.6*uO.w*smoothstep(1.,3.,r));}
 // вид сбоку: воздух светится, за диском темно
 if(uO.w>.002){vec2 v=p-D.xy;float x=v.x,y=abs(v.y),hu=max(D.z*(1.-x/(900.*U)),0.),hp=D.z*(1.+x/(430.*U)),l=x>0.?smoothstep(hu-2.,hp,y):1.,a=max(length(p-S.xy)-S.z,0.)/U;
  vec3 ar=mix(lin(vec3(.95,.45,.26))*.42*exp(-a/260.),lin(vec3(.40,.19,.50))*.36*exp(-a/900.),smoothstep(0.,420.,a));c+=uO.w*ar*l;c*=1.-uO.w*.62*(1.-l)*step(0.,x);}
 // днём солнце это просто свет без края
 if(uO.y>.001){float e=max(r-.86,0.);c+=vec3(1.,.965,.88)*uO.y*(3.2*smoothstep(1.04,.80,r)+1.5*exp(-e*5.5)+.55*exp(-e*1.9)+.16*exp(-e*.6));}
 // луч из-за края
 if(uG.z>.001){vec2 bv=p-uG.xy;float bd=length(bv)/U;vec2 e=bv/max(length(bv),1e-3);vec3 wc=lin(vec3(1.,.93,.82));float an=atan(e.y,e.x),s2=pow(abs(cos(an*3.+.4)),240.)+.6*pow(abs(cos(an*2.-.7)),420.);
  c+=wc*uG.z*(9.*exp(-bd*bd/300.)+3.2*exp(-bd/34.)+.70*exp(-bd/150.));c+=wc*s2*exp(-bd/210.)*1.1*uG.w;}
 if(uW.y>0.){float e=(rw-uW.x)/U;c+=B[5]*uW.y*(.55*exp(-abs(e)/12.)+.30*exp(-abs(e)/70.));}
 c=c/(1.+max(max(c.r,c.g),c.b)*.28)*1.10;o=vec4(enc(c),1.);}`;
const BLIT=H0+`uniform float uQ;uniform sampler2D t;uniform float uNight;out vec4 o;void main(){vec2 p=gl_FragCoord.xy/uQ;vec3 c=texture(t,p/uR).rgb;
 float side=front(p),nt=max(uNight,side*uF.y);if(nt>0.){vec2 g=floor(p/uU/3.),f=fract(p/uU/3.)-.5;float hs=h1(vec3(g,3.)),k=(p.y-uK.y)/uR.y;c+=step(.9966,hs)*smoothstep(.46,.12,length(f))*(.25+.6*h1(vec3(g,9.)))*(.7+.3*sin(uT*2.+hs*4e3))*nt*mix(1.,smoothstep(.16,.5,k)*.8,uK.x);}
 o=vec4(c+(h1(vec3(gl_FragCoord.xy,1.))-.5)/255.,1.);}`;
// нить: лента из отрезков; вид 0 тело звезды, 1 корона, 2 длинные лучи
const THREAD=H0+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform int uKind,uSeg;uniform float uQ,uLen,uGrow,uBend,uAmp;uniform vec3 PL,uSrc;uniform vec4 uAx;uniform vec4 uTr[8];uniform vec4 uTv[8];uniform vec4 uSh;
uniform vec3 C0,C1,C2;out vec4 vC;out float vS;out float vW;out vec2 vP;
vec2 dir(float t){return vec2(cos(t),sin(t));}
float hit(vec2 o,vec2 d,vec3 c){vec2 q=o-c.xy;float k=dot(q,d),e=k*k-dot(q,q)+c.z*c.z;if(e<0.||c.z<=0.)return 1e9;float t=-k-sqrt(e);return t>0.?t:1e9;}
float lobe(float t){return max(.5+.5*sin(t*7.+2.)*sin(t*3.1)+.25*sin(t*17.),0.);}
vec2 at(float t){vec2 p;float root;
 if(uKind<2){float an=a.x*6.28318,r0,r1;if(uKind==0){r0=S.z*a.y*.75;r1=S.z*(.80+a.z*.20);}else{r0=S.z*(.72+a.y*.26);r1=S.z*(1.02+pow(a.z,2.2)*(.35+1.05*lobe(an))*uLen*(1.+.10*sin(uT*.7+a.w*40.)));}
  float tw=(a.w-.5)*.10+.018*sin(uT*.45+an*5.+a.w*6.);p=S.xy+dir(an+tw*t)*mix(r0,r1,t);root=uKind==0?t*t*.35:smoothstep(.0,.9,(length(p-S.xy)/S.z-.93)*2.2);}
 else{float f=uAx.x+(a.x-.5)*uAx.y;vec2 q=uSrc.xy+dir(f)*uSrc.z;float g=uAx.x+(f-uAx.x)*uAx.z+(a.y+a.z+a.w-1.5)*uAx.w;vec2 d=dir(g);float L=uR.x*1.25*(.35+.65*b.y);if(uK.x<.5)L=min(L,min(hit(q,d,D),hit(q,d,PL)));float s=clamp(uGrow*1.5-b.z*.5,0.,1.);p=q+d*L*s*t;root=.55*smoothstep(0.,.10,t)*smoothstep(1.,.86,t);}
 // рука проводит по нитям: они расступаются и тянутся следом
 vec2 m=vec2(0.);if(uBend>0.){for(int i=0;i<8;i++){vec2 v=p-uTr[i].xy;float rr=uTr[i].w,q=dot(v,v)/(rr*rr);if(q<6.){float e=exp(-q)*uTr[i].z;m+=(v/max(length(v),1.)*rr*.52+uTv[i].xy)*e;}}m*=uBend*root;}
 if(uSh.w>0.){vec2 v=p-uSh.xy;float l=length(v),e=(l-uSh.z)/(46.*uU);m+=v/max(l,1.)*uSh.w*exp(-e*e)*uU*root;}
 return p+m;}
void main(){int i=gl_VertexID>>1;float t=float(i)/float(uSeg),sd=float(gl_VertexID&1)*2.-1.;vec2 p=at(t),q=at(min(t+.02,1.02)),e=q-p;if(dot(e,e)<1e-6)e=vec2(1,0);vec2 n=normalize(vec2(-e.y,e.x));
 float px=1./uQ,w=(.42+.62*b.x)*max(uU,.62),hw=w*.5+px;vS=sd;vW=hw/px;vP=p;p+=n*sd*hw;gl_Position=vec4(p/uR*2.-1.,0.,1.);
 float r=length(vP-S.xy)/S.z,al;vec3 c;
 if(uKind==0){al=.03+.095*b.y;c=b.w<.12?vec3(1.,.90,.68):b.w<.45?vec3(1.,.74,.34):b.w<.8?vec3(1.,.54,.17):vec3(1.,.34,.13);c=mix(c,C0,uK.x);al*=smoothstep(0.,.25,t)*.8+.2;}
 else if(uKind==1){al=.05+.19*b.y;float k=clamp((r-1.)/1.25,0.,1.);c=mix(mix(C0,C1,smoothstep(0.,.32,k)),C2,smoothstep(.25,1.,k));al*=smoothstep(1.02,.45,t)*smoothstep(.0,.2,t);}
 else{al=.03+.25*b.y*b.y;float k=length(vP-uSrc.xy)/(1500.*uU);c=k<.12?mix(vec3(1.,.90,.70),vec3(1.,.67,.31),k/.12):k<.34?mix(vec3(1.,.67,.31),vec3(1.,.38,.36),(k-.12)/.22):k<.62?mix(vec3(1.,.38,.36),vec3(.67,.28,.75),(k-.34)/.28):mix(vec3(.67,.28,.75),vec3(.32,.28,.86),min((k-.62)/.38,1.));c=mix(c,C0,uK.x);al*=mix(1.,smoothstep(1.,.15,t),uK.x);}
 al*=min(w/px,1.)*uAmp*(.82+.18*sin(uT*1.3+b.w*60.));if(uF.y>0.&&uKind==1)al*=front(vP);vC=vec4(c,al);}`;
const THREADF=`#version 300 es
precision highp float;in vec4 vC;in float vS;in float vW;in vec2 vP;uniform vec4 uQt[6];uniform float uQn[6];out vec4 o;
void main(){float e=clamp((1.-abs(vS))*vW,0.,1.),k=vC.a*e;
 // под мелким текстом нити гаснут
 for(int i=0;i<6;i++)if(uQn[i]>0.){vec2 q=max(abs(vP-uQt[i].xy)-uQt[i].zw,0.)/64.;k*=1.-uQn[i]*exp(-dot(q,q)*1.6);}
 o=vec4(vC.rgb*k,0.);}`;
const SPARK=THREAD.replace(/void main\(\)\{int i=[\s\S]*$/,`void main(){float f=uAx.x+(a.x-.5)*uAx.y;vec2 q=uSrc.xy+dir(f)*uSrc.z;float g=uAx.x+(f-uAx.x)*uAx.z+(a.y+a.z+a.w-1.5)*uAx.w;vec2 d=dir(g);float L=min(hit(q,d,D),hit(q,d,PL)),on=L<1e8?1.:0.;vP=q+d*L;gl_Position=on>0.?vec4(vP/uR*2.-1.,0.,1.):vec4(9.);gl_PointSize=(2.4+1.6*b.x)*uQ*max(uU,.7);vS=0.;vW=1.;vC=vec4(1.,.89,.70,uAmp*on*smoothstep(.85,1.,uGrow)*(.35+.65*b.y)*(.6+.4*sin(uT*3.+b.w*50.)));}`);
const SPARKF=`#version 300 es
precision highp float;in vec4 vC;in float vS;in float vW;in vec2 vP;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;o=vec4(vC.rgb*vC.a*smoothstep(.5,.12,length(q)),0.);}`;
// диск: чёрный круг и мерная шкала, никаких кратеров
const DISC=H0+`uniform float uQ,uTick,uGold,uLit,uDot;uniform vec4 uG;out vec4 o;void main(){vec2 p=gl_FragCoord.xy/uQ,q=(p-D.xy)/D.z;float r=length(q),px=1./(D.z*uQ),al=smoothstep(1.+px,1.-px,r);if(al<=0.)discard;
 float side=front(p),day=uK.z*(1.-side);vec3 c=mix(vec3(.024,.024,.10),vec3(.030,.034,.125),r*r);vec3 dy=mix(vec3(.105,.135,.31),vec3(.20,.27,.50),smoothstep(-1.,1.,q.y));c=mix(c,dy,min(day*1.15,1.)*.92);
 vec2 l=S.xy-D.xy;float ll=length(l);l=ll>D.z*.02?l/ll:vec2(0.);float fc=dot(q/max(r,1e-3),l);
 // кант на стороне света
 float rim=smoothstep(-.10,.55,fc)*smoothstep(1.-max(px*2.6,.017),1.-px*.6,r)*uLit;c=mix(c,mix(vec3(1.,.90,.74),vec3(1.),uK.z),rim*.95);c+=vec3(1.,.72,.42)*smoothstep(.0,1.,fc)*pow(r,9.)*.17*uLit;
 float a=atan(q.y,q.x)/6.28318*120.,id=floor(a+.5),f=abs(a-id),mj=step(abs(mod(id,10.)),.1),w=max(.0040,px*.55)*(1.+.65*mj),dx=f/120.*6.28318*r,lo=mj>.5?.872:.914;
 float tk=smoothstep(w+px,w-px*.5,dx)*smoothstep(lo-px,lo+px,r)*smoothstep(.957+px,.957-px,r);c=mix(c,mix(vec3(.72,.76,.94),vec3(1.,.86,.64),uGold),tk*uTick*smoothstep(24.,52.,D.z));
 if(uG.z>.001){float bd=length(p-uG.xy)/uU;c+=vec3(1.,.93,.82)*uG.z*(1.-uGold)*(.95*exp(-bd/30.)+.22*exp(-bd/140.));}
 c=mix(c,vec3(.055,.055,.17),uDot);o=vec4(c*al,al);}`;
const CITY=H0+`uniform float uQ;uniform vec3 A[6],B[6];uniform vec3 uGround;out vec4 o;
// x: высота дома, y: место внутри дома от -1 до 1
vec2 row(float x,float w,float s){float i=floor(x/w),f=fract(x/w),r=h(i+s),v=.55+.45*h(i*1.7+s);float b=step(f,v)*(.28+.72*r*r);b+=step(.55,r)*step(abs(f-v*.4),v*.17)*.10;b+=step(.86,r)*step(abs(f-v*.4),.018)*.34;return vec2(b,f/v*2.-1.);}
void main(){vec2 p=gl_FragCoord.xy/uQ;float U=uU,x=p.x/U,yy=(p.y-uK.y)/U,px=.75/uQ/U,side=front(p),day=uK.z*(1.-side),k=(p.y-uK.y)/uR.y,dn=smoothstep(0.,.5,uW.z*1.5-k*.62);
 float wm=uW.y>0.?smoothstep(26.*U,-26.*U,length(p-D.xy)-uW.x):0.;vec3 P3=mix(A[3],B[3],wm),P4=mix(A[4],B[4],wm),hz=mix(mix(P3,lin(vec3(.80,.90,.97)),day),lin(vec3(1.,.82,.62)),dn);
 vec3 n0=mix(lin(vec3(.055,.045,.14)),lin(vec3(.23,.33,.50)),max(day,dn*.55)),n1=mix(mix(lin(vec3(.03,.025,.085)),lin(vec3(.13,.19,.33)),day),uGround,dn);
 vec2 a0=row(x+31.,46.,3.),a1=row(x,64.,11.),a2=row(x+13.,92.,23.);float h0=a0.x*92.-18.,h1_=a1.x*78.-34.,h2=a2.x*50.-52.;float sx=(uW.w-p.x)/U,near=exp(-abs(sx)/420.)*dn;
 float al=0.;vec3 c=vec3(0.);
 float m=smoothstep(px,-px,yy-h0);c=mix(n0,hz,.42+.30*near);c+=lin(vec3(1.,.80,.50))*near*smoothstep(.55,1.,a0.y*sign(sx))*.55;al=m;
 float m1=smoothstep(px,-px,yy-h1_);vec3 c1=mix(n0,hz,.13+.16*near);c1+=lin(vec3(1.,.78,.46))*near*smoothstep(.62,1.,a1.y*sign(sx))*.55;
 float lt=smoothstep(.75,.15,day)*(1.-dn*.8);vec3 wc=mix(lin(vec3(1.,.74,.42)),P4,.55)*.95;vec2 wg=vec2(x/8.,yy/10.),wi=floor(wg),wf=fract(wg);float hh=h1(vec3(wi,5.));
 c1+=wc*(.4+.6*h1(vec3(wi,8.)))*step(1.-.17*lt,hh)*step(.32,wf.x)*step(wf.x,.86)*step(.36,wf.y)*step(wf.y,.86)*step(yy,h1_-5.)*step(-32.,yy);c=mix(c,c1,m1);al=max(al,m1);
 float m2=smoothstep(px,-px,yy-h2);vec3 c2=n1;wg=vec2(x/9.+.4,yy/11.);wi=floor(wg);wf=fract(wg);hh=h1(vec3(wi,15.));c2+=wc*.8*step(1.-.15*lt,hh)*step(.3,wf.x)*step(wf.x,.85)*step(.35,wf.y)*step(wf.y,.85)*step(yy,h2-6.)*step(-32.,yy);c=mix(c,c2,m2);al=max(al,m2);
 al*=uK.x;o=vec4(enc(c)*al,al);}`;
const VEIL=H0+`uniform float uQ;uniform vec4 uV;uniform vec2 uB;out vec4 o;void main(){vec2 p=gl_FragCoord.xy/uQ;float w=smoothstep(1.,.55,length(p-uB)/max(uV.x,1.))*uV.y;o=vec4(vec3(1.,.985,.955)*w,w);}`;

export function makeGL(cv,keep){
 const g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!keep});if(!g)return null;
 const N=[2600,4200,4600],SEG=[4,9,12],PR={};let tex,fbo,vao,sw=0,sh=0,half;
 const comp=(t,s,n)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(n+': '+g.getShaderInfoLog(x));return x};
 const prog=(n,v,f)=>{const p=g.createProgram();g.attachShader(p,comp(g.VERTEX_SHADER,v,n));g.attachShader(p,comp(g.FRAGMENT_SHADER,f,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw Error(n+': '+g.getProgramInfoLog(p));const u={},k=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<k;i++){const a=g.getActiveUniform(p,i);u[a.name.replace('[0]','')]={l:g.getUniformLocation(p,a.name),t:a.type}}PR[n]={p,u}};
 function init(){half=!!g.getExtension('EXT_color_buffer_float')||!!g.getExtension('EXT_color_buffer_half_float');prog('sky',FULL,SKY);prog('blit',FULL,BLIT);prog('thread',THREAD,THREADF);prog('spark',SPARK,SPARKF);prog('disc',FULL,DISC);prog('city',FULL,CITY);prog('veil',FULL,VEIL);
  let s=77;const R=()=>(s=(s*16807)%2147483647)/2147483647,n=Math.max(...N),d=new Float32Array(n*8);for(let i=0;i<d.length;i++)d[i]=R();vao=g.createVertexArray();g.bindVertexArray(vao);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);for(const i of[0,1]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,32,i*16);g.vertexAttribDivisor(i,1)}
  tex=g.createTexture();fbo=g.createFramebuffer();sw=0}
 init();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',init);
 const use=(n,v)=>{const{p,u}=PR[n];g.useProgram(p);for(const k in u){const x=v[k];if(x==null)continue;const{l,t}=u[k];if(t==g.FLOAT)typeof x=='number'?g.uniform1f(l,x):g.uniform1fv(l,x);else if(t==g.INT||t==g.SAMPLER_2D)g.uniform1i(l,x);else if(t==g.FLOAT_VEC2)g.uniform2fv(l,x);else if(t==g.FLOAT_VEC3)g.uniform3fv(l,x);else g.uniform4fv(l,x)}return u};
 return{draw(s,W,H,q){const w=Math.round(W*q.dpr),h=Math.round(H*q.dpr);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
  const fw=Math.ceil(W*q.sky),fh=Math.ceil(H*q.sky);if(fw!=sw||fh!=sh){sw=fw;sh=fh;g.bindTexture(g.TEXTURE_2D,tex);half?g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,fw,fh,0,g.RGBA,g.HALF_FLOAT,null):g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,fw,fh,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0)}
  const Q=w/W;g.bindVertexArray(vao);g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);
  g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.viewport(0,0,fw,fh);use('sky',{...s,uQ:fw/W});g.drawArrays(g.TRIANGLES,0,3);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);use('blit',{...s,uQ:Q,t:0});g.drawArrays(g.TRIANGLES,0,3);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);const fix=1/Math.pow(q.n,.8);
  s.amp.forEach((a,i)=>{if(a<.004)return;const u=use('thread',{...s,uQ:Q,uAmp:a*fix});g.uniform1i(u.uKind.l,i);g.uniform1i(u.uSeg.l,SEG[i]);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,(SEG[i]+1)*2,Math.round(N[i]*q.n))});
  if(s.amp[2]>.05&&s.uK[0]<.5){use('spark',{...s,uQ:Q,uAmp:s.amp[2]});g.drawArraysInstanced(g.POINTS,0,1,Math.round(1500*q.n))}
  g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.SCISSOR_TEST);
  const box=(x,y,a,b)=>{const X=Math.max(0,Math.floor(x*Q)),Y=Math.max(0,Math.floor(y*Q)),X1=Math.min(w,Math.ceil(a*Q)),Y1=Math.min(h,Math.ceil(b*Q));if(X1<=X||Y1<=Y)return false;g.scissor(X,Y,X1-X,Y1-Y);return true};
  const[x,y,r]=s.D;if(r>.3&&box(x-r-2,y-r-2,x+r+2,y+r+2)){use('disc',{...s,uQ:Q});g.drawArrays(g.TRIANGLES,0,3)}
  if(s.uK[0]>.01&&s.uK[1]>-H*.12&&box(0,0,W,s.uK[1]+130*s.uU)){use('city',{...s,uQ:Q});g.drawArrays(g.TRIANGLES,0,3)}
  g.disable(g.SCISSOR_TEST);if(s.uV[1]>.002){use('veil',{...s,uQ:Q});g.drawArrays(g.TRIANGLES,0,3)}}}}
