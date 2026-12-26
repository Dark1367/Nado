import {makeGL} from './gl.js';
import {makeScroll} from './scroll.js';
import {NAMES,LABELS,PARTS,TYPES,MOODS,CLOSED} from './data.js';
import './page.js';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],STILL=new URLSearchParams(location.search).has('still');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,io=t=>t*t*t*(t*(6*t-15)+10),hyp=Math.hypot,sg=(t,a,b)=>cl((t-a)/(b-a)),mv=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const MQ=matchMedia('(prefers-reduced-motion:reduce)');let calm=MQ.matches;MQ.addEventListener('change',e=>calm=e.matches);
const root=document.documentElement,nav=$('#nav'),stage=$('#stage'),track=$('#track'),sc=$$('.sc'),LAST=sc.length-1;
// сколько секунд идёт каждая смена сцены
const TURN=[2.0,2.0,1.9,2.3,2.3],INTRO=3.1;

// ---------- переключатели, подписи, фазы в шапке
const tabs=(el,list,cb)=>{el.innerHTML=list.map((x,i)=>`<button type="button" aria-pressed="${!i}">${x.n}</button>`).join('');const b=$$('button',el);b.forEach((x,i)=>x.onclick=()=>cb(i));return b},press=(b,i)=>b.forEach((y,j)=>y.setAttribute('aria-pressed',i==j));
const say=(el,x)=>{if(el._x===x)return;el._x=x;el.innerHTML=`<b>${x.t}</b><p>${x.d}</p>${x.p?`<p>${x.p}</p>`:''}`};
let type=0,mood=0,closed=false;const tsay=$('#tsay'),msay=$('#msay');
const setType=i=>{if(i==type&&tsay._x)return;type=i;press(bt,i);say(tsay,TYPES[i])},bt=tabs($('#types'),TYPES,i=>{setType(i);rail.goal=TYPES[i].v});
const bm=tabs($('#moods'),MOODS,i=>{forced=i;setMood(i,true)});
$('#lab').innerHTML=PARTS.map(([a,b])=>`<div class="ln"></div><div class="lb q"><b>${a}</b><span>${b}</span></div>`).join('')+'<p id="you">Посторонний видит <b>0%</b></p>';const lns=$$('.ln'),lbs=$$('.lb'),you=$('#you'),yn=$('#you b');
$('#ph').innerHTML=NAMES.map((n,i)=>{const x=[-12,-7.5,-3,0,4.5,10.5][i];return`<a href="#${n}" aria-label="${LABELS[i]}" title="${LABELS[i]}"><svg viewBox="0 0 16 16" aria-hidden="true"><mask id="m${i}"><rect x="-4" y="-4" width="24" height="24" fill="#fff"/><circle cx="${8+x}" cy="8" r="7.4" fill="#000"/></mask><circle cx="8" cy="8" r="7" fill="currentColor" mask="url(#m${i})"/><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>`}).join('');const phs=$$('#ph a');

// ---------- буквы заголовков: диск их раздвигает, потом они встают ровно
const heads=sc.map(s=>$$('.k',s).map(k=>{const L=[],walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType==3){const f=document.createDocumentFragment();c.data.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const z=document.createElement('span');z.className='w';[...w].forEach(l=>{const b=document.createElement('b');b.textContent=l;L.push({el:b});z.append(b)});f.append(z)});c.replaceWith(f)}else if(c.nodeType==1&&!c.className)walk(c)})};if(/^H/.test(k.tagName))k.setAttribute('aria-label',k.innerText.replace(/\s+/g,' ').trim());walk(k);return L}).flat());

// ---------- размеры. Все координаты в пикселях сцены, y идёт снизу вверх
let W=1,H=1,U=1,nar=false,L={},dot=[0,0,1],row6=0,topH=0,topR=0,logo=[0,0,9];const calmBox=$$('.q');
function layout(){W=stage.clientWidth;H=stage.clientHeight;nar=W/H<.95;U=nar?W/760:Math.min(W/1512,H/900);root.classList.toggle('nar',nar);root.classList.toggle('mid',!nar&&W<1080);root.style.setProperty('--u',U+'px');root.style.setProperty('--h',H+'px');const u=U;
 L=nar?{s1:[.5*W,.615*H,Math.min(.29*W,.165*H)],s2:[-.02*W,.60*H,Math.min(.33*W,.17*H)],d2:[.42*W,.60*H,Math.min(.165*W,.092*H)],pl:[.80*W,.60*H,9],s3:[.57*W,.55*H,Math.min(.29*W,.17*H)],s4:[.70*W,.56*H,.12*W],s5:[.5*W,.585*H,Math.min(.29*W,.18*H)]}
  :{s1:[.5*W,.593*H,214*u],s2:[.05*W,.5*H,270*u],d2:[.43*W,.5*H,116*u],pl:[.43*W+430*u,.5*H,12*u],s3:[.71*W,.5*H,240*u],s4:[.665*W,.60*H,100*u],s5:[.29*W,.55*H,248*u]};
 h6.style.transform=r5.style.transform='';const top=stage.getBoundingClientRect().top;heads.flat().forEach(l=>{l.el.style.transform='';l.el.style.opacity=''});heads.flat().forEach(l=>{const r=l.el.getBoundingClientRect();l.x=r.left+r.width/2;l.y=H-(r.top-top+r.height/2);l.s=r.height;l.k=''});
 const e=$('.end').getBoundingClientRect(),b=heads[5][0].el.getBoundingClientRect(),fs=parseFloat(getComputedStyle($('.s6 h2')).fontSize);dot=[e.left+e.width/2,H-(b.bottom-top-fs*.135)+fs*.092,fs*.098];row6=heads[5][0].x-fs*.22;
 topH=h6.getBoundingClientRect().top-top+18*U;topR=r5.getBoundingClientRect().top-top;const m=$('#mark').getBoundingClientRect();logo=[m.left+m.width/2,m.top+m.height/2,m.width/2];
 calmBox.forEach(x=>{x._b=null});r2._r=r2.getBoundingClientRect();lab._r={x:0,y:0}}
const boxOf=x=>{if(!x._b){const r=x.getBoundingClientRect(),t=stage.getBoundingClientRect().top;x._b=[r.left+r.width/2,H-(r.top-t+r.height/2),r.width/2,r.height/2]}return x._b};

// ---------- сцена и время
let P=0,pl={from:0,to:0,v:0,t:1,T:1,p:0},T=0,intro=STILL||calm?1:0,out=0;const ck=[0,0,0,0,0,0];
const pick=i=>{pl={from:P,to:i,v:pl.v,t:0,T:0,p:P};const n=Math.abs(i-P),a=Math.min(Math.floor(P+(i>P?1e-4:-1e-4)),LAST-1);pl.T=n<1e-3?.01:n<=1?Math.max(.75,TURN[cl(a,0,LAST-1)]*Math.pow(n,.6)):TURN[cl(a,0,LAST-1)]+.75*(n-1);if(P<.5&&i>0)intro=Math.max(intro,.98)};
const aim=i=>{pl.v=pl.t<1?cl(pl.now||0,-1.6,1.6):0;pick(i)},scr=makeScroll({track,stage,last:LAST,pick:aim,calm:()=>calm});
function play(dt){if(pl.t>=1)return;if(calm){P=pl.to;pl.t=1;pl.v=0;return}pl.t=Math.min(1,pl.t+dt/pl.T);const u=pl.t,p=pl.from+(pl.to-pl.from)*io(u)+pl.v*pl.T*u*Math.pow(1-u,3);pl.now=(p-P)/Math.max(dt,1e-3);P=cl(p,0,LAST);if(u==1){P=pl.to;pl.now=0}}

// ---------- состояние мыши и диска в каждой сцене
const ptr={x:0,y:0,on:false,mouse:false},tr=[...Array(8)].map(()=>({x:-9e3,y:0,vx:0,vy:0,k:0}));let tn=0;
const d1={x:0,y:0,vx:0,vy:0},d2={x:0,y:0,tx:0,ty:0},rail={v:TYPES[0].v,goal:TYPES[0].v,vel:0},d4={x:0,y:0,vx:0,vy:0,lock:false,set:false};let drag=null,keys=new Set(),t0=0,won=0,shock={x:0,y:0,r:9e4,a:0},sunX=.72;
const lin=c=>c.flat().map(v=>Math.pow(v,2.2)),PAL=MOODS.map(m=>lin(m.c));let palA=PAL[0],palB=PAL[0],waveT=-1,forced=0,heat=0;
const boom=(x,y,a)=>{if(!calm)shock={x,y,r:0,a}};
function setMood(i,wave){if(closed){closed=false}mood=i;press(bm,i);say(msay,MOODS[i]);if(wave&&!calm){palA=palNow();palB=PAL[i];waveT=0}heat=i;}
const palNow=()=>waveT>=0?palB:mv(PAL[Math.min(1,Math.floor(heat))],PAL[Math.min(2,Math.floor(heat)+1)],heat-Math.min(1,Math.floor(heat)));
const home4=()=>nar?[.30*W,.455*H]:[.43*W,.37*H];
const area=(R,r,d)=>{if(d>=R+r)return 0;if(d<=Math.abs(R-r))return Math.min(1,r*r/R/R);const a=Math.acos(cl((d*d+R*R-r*r)/(2*d*R),-1,1)),b=Math.acos(cl((d*d+r*r-R*R)/(2*d*r),-1,1));return(R*R*(a-Math.sin(2*a)/2)+r*r*(b-Math.sin(2*b)/2))/(Math.PI*R*R)};
// сколько звезды видно из точки за диском
const seen=(S,D,Q)=>{const g=(c)=>{const x=Q[0]-c[0],m=Math.atan2(c[1]-Q[1],x),h=Math.asin(cl(c[2]/hyp(x,c[1]-Q[1])));return[m-h,m+h]},a=g(S),b=g(D),o=Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]));return cl(1-o/(a[1]-a[0]))};

// ---------- мир как функция места P: вперёд и назад выглядит одинаково
const GOLD=[[1,.90,.70],[1,.62,.31],[1,.40,.36]],ICE=[[1,.985,.95],[.80,.86,1],[.46,.50,.95]],SILVER=[[1,.97,.92],[.92,.88,1],[.58,.52,.92]];
function world(){const i=Math.min(LAST-1,Math.floor(P)),t=P-i,big=hyp(W,H),near=n=>1-io(cl(Math.abs(P-n)/.5));
 const z={S:[...L.s1],D:[...L.s1],PL:[0,0,0],sky:1,hor:.098*H,cone:0,gold:0,min:0,front:0,xf:0,white:0,wr:1,dawn:0,tick:.62,lp:1,len:1,cols:ICE,cor:.95,inn:0,ray:0,grow:1,src:null,ax:[0,Math.PI*1.02,.62,.42],bend:1,night:0,fx:1,body:1,dotk:0};
 const k1=1.037;z.D[2]=L.s1[2]*k1;
 if(i==0){const a=io(intro),w=near(0);z.D[0]+=(1-a)*(W-L.s1[0]+z.D[2]*1.1)+d1.x*w;z.D[1]+=(1-a)*70*U+d1.y*w;
  if(t>0){const e=io(sg(t,.04,.92)),s=Math.sin(e*Math.PI/2),D2=[L.d2[0]+d2.x,L.d2[1]+d2.y,L.d2[2]];z.S=[mix(L.s1[0],L.s2[0],s),mix(L.s1[1],L.s2[1],e),mix(L.s1[2],L.s2[2],e)];z.D=mv(z.D,D2,e);z.sky=1-io(sg(t,0,.46));z.hor=mix(.098*H,-.25*H,io(sg(t,0,.62)));z.gold=io(sg(t,.04,.42));z.cone=io(sg(t,.42,.95));z.cols=ICE.map((c,j)=>mv(c,GOLD[j],z.gold));z.len=mix(1,.42,e);z.inn=z.gold;z.ray=z.cone;z.grow=z.cone;z.lp=mix(1,.35,e);z.PL=[L.pl[0]+(1-z.cone)*.3*W,L.pl[1],L.pl[2]*z.cone];z.min=0}}
 else if(i==1){z.sky=0;z.hor=-.3*H;z.gold=1;z.cols=GOLD;z.lp=.35;const D2=[L.d2[0]+d2.x,L.d2[1]+d2.y,L.d2[2]],full=big*.64;
  if(t<.46){const a=io(sg(t,0,.44));z.S=[...L.s2];z.S[0]-=a*.5*W;z.D=[mix(D2[0],W/2,a),mix(D2[1],H/2,a),D2[2]*Math.pow(full/D2[2],a)];z.PL=[L.pl[0]+a*.5*W,L.pl[1],L.pl[2]];z.cone=1-io(sg(t,.15,.42));z.ray=z.cone;z.len=.42;z.inn=1}
  else{const b=io(sg(t,.48,1)),q=scope();z.S=[...L.s3];z.D=[mix(W/2,q[0],b),mix(H/2,q[1],b),full*Math.pow(q[2]/full,b)];z.body=io(sg(t,.52,.85));z.inn=z.body;z.cor=.95*z.body;z.fx=-1;z.len=.72;scopeLook(z)}}
 else if(i==2){if(t<.5){z.sky=0;z.hor=-.3*H;z.gold=1;z.fx=-1;z.S=[...L.s3];const q=scope(),a=sg(t,0,.5),e=io(a)*.8,f=L.s3[2]*2.1;z.D=[mix(q[0],L.s3[0]-.88*f,e),mix(q[1],L.s3[1]-.47*f,e),q[2]];z.inn=1;z.len=.72;scopeLook(z);z.lp=.35;if(a>0){z.white=1;z.wr=Math.pow(a,1.7)*2.3*big;z.gold=1-io(sg(t,.0,.30))}}
  else{day(z);z.white=1-io(sg(t,.5,1));z.wr=9e4}}
 else if(i==3){day(z);const e=io(sg(t,.02,.95)),e1=io(sg(t,.02,.42));if(e>0||e1>0){const o=[d4.x-L.s4[0],d4.y-L.s4[1]],q=nar?[.9*W,.5*H]:[1.22*W,.60*H],B=j=>(1-e)**2*L.s4[j]+2*e*(1-e)*q[j]+e*e*L.s5[j];z.S=[B(0),B(1),mix(L.s4[2],L.s5[2],e)];z.D=[z.S[0]+o[0]*(1-e1),z.S[1]+o[1]*(1-e1),z.S[2]*mix(1.05,1.04,e)];z.front=1;z.xf=mix(1.2*W,-.2*W,sg(t,.14,.93));z.min=io(sg(t,.02,.18));z.len=mix(.8,1,e)}}
 else{z.S=[...L.s5];z.D=[L.s5[0],L.s5[1],L.s5[2]*1.04];const e=io(sg(t,0,.5)),f=io(sg(t,.5,.97));
  if(e>0){z.D=[mix(mix(L.s5[0],row6,e),dot[0],f),mix(L.s5[1],dot[1],e)+Math.sin(e*Math.PI)*.10*H,z.D[2]*Math.pow(dot[2]/z.D[2],e)];z.S=[z.D[0],z.D[1],z.D[2]/1.04];z.dawn=io(sg(t,.12,.97));z.tick=.62*(1-e);z.cor=mix(.95,.55,e);z.len=mix(1,.8,e);
   // точка-диск улетает к логотипу, когда начинается обычная страница
   if(out>0){const g=io(cl(out/(.42*H))),v=[mix(z.D[0],logo[0],io(cl(out/(.30*H)))),mix(H-z.D[1]-out*.55,logo[1],io(cl((out/H-.12)/.30)))];z.D=[v[0],H-(v[1]+out),mix(z.D[2],logo[2],g)];z.S=[z.D[0],z.D[1],z.D[2]/1.04];z.cor*=1-g;if(g>=1)z.D[2]=0}
   const sx=sunX*W;z.sunX=sx;z.src=[sx,z.hor-6*U,26*U];z.ax=[Math.PI/2,Math.PI*.98,1,.05];z.ray=io(sg(t,.55,1))*.26*(1-cl(out/H));z.grow=io(sg(t,.5,1))}}
 z.src??=z.S;
 const dx=z.S[0]-z.D[0],dy=z.S[1]-z.D[1],d=hyp(dx,dy);z.cov=area(z.S[2],z.D[2],d);if(i==0&&t>0)z.cov*=1-io(sg(t,0,.4));const vis=1-z.cov,ov=(d+z.S[2]-z.D[2])/z.S[2],n=d>.01?[dx/d,dy/d]:[-.72,.694],m=.985*Math.pow(z.cov,.75);
 z.beam=cl(ov/.022)*(1-z.gold)*(i==4&&t>0?0:1);z.g=[z.S[0]+n[0]*z.S[2]*m,z.S[1]+n[1]*z.S[2]*m];z.vis=vis;
 // корона видна, когда солнце закрыто целиком; за золотым фильтром видна всегда
 z.cvis=Math.max(1-cl(vis/.05),z.gold);z.day=z.sky*Math.max(Math.pow(cl(vis*1.02-.004),.36),z.min);if(i==0&&t>0)z.day*=.35*(1-sg(t,0,.4));if(P>=4)z.day=0;
 z.str=z.beam*mix(1,.55,cl(vis*1.3));z.spk=z.beam*(1-cl(vis*2.6))*.9+.10*z.beam;if(i==0&&t>0){const q=1-sg(t,.05,.4);z.str*=q;z.spk*=q}
 z.halo=(z.day>0?1:0)*z.sky*Math.sqrt(vis)*(1-z.gold)*cl(z.day*2)*(z.front?1-sg(P-3,.05,.4):1);z.night=(1-z.day)*(1-z.dawn);z.dayin=z.halo;
 z.ink=z.white>.5&&P>2.27||z.dawn>.5||z.day>.5&&(!z.front||z.xf>.5*W);return z}
const scope=()=>{const R=L.s3[2],v=rail.v,k=v<0?mix(.86,.98,cl(-v/.62)):mix(.86,1.045,cl(v/.5)),c=io(cl(ck[2]/1.35)),f=(R+R*k)*1.05,x=Math.min(v,0);return[L.s3[0]+mix(.88*f,x*R,c)+(v>.5?(v-.5)*30*U:0),L.s3[1]+mix(.47*f,-x*.39*R,c),R*k]};
const scopeLook=z=>{const f=cl(1-Math.abs(rail.v-.5)*4)*io(cl(ck[2]/1.35)*1);const q=f;z.sil=q;z.cols=GOLD.map((c,j)=>mv(c,SILVER[j],q));z.len=mix(.72,1.15,q);z.lp=mix(.35,.9,q)};
const day=z=>{z.S=[...L.s4];z.D=[d4.x,d4.y,L.s4[2]*1.05];z.len=.8;z.cols=ICE;z.tick=.75};

// ---------- буквы, блоки, маски
const setL=(l,tx,ty,s,op)=>{const k=`${tx.toFixed(1)},${ty.toFixed(1)},${s.toFixed(3)},${op.toFixed(2)}`;if(k==l.k)return;l.k=k;l.el.style.transform=tx||ty||s!=1?`translate(${tx.toFixed(1)}px,${(-ty).toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${(cl(tx/U/9,-14,14)).toFixed(1)}deg)`:'';l.el.style.opacity=op>=1?'':op.toFixed(2)};
const push=(l,c,pad)=>{const dx=l.x-c[0],dy=l.y-c[1],d=hyp(dx,dy)||1,R=c[2]+l.s*pad,F=R*1.25;if(d>=F)return[0,0];const n=R+d*(F-R)/F-d;return[dx/d*n,dy/d*n]};
const block=(e,o)=>{o=o<.004?0:o;if(e._o===o)return;e._o=o;e.style.opacity=o>=1?'':o.toFixed(3)};
const hole=(e,c)=>{const v=c?`radial-gradient(circle ${c[2].toFixed(1)}px at ${(c[0]-e._r.x).toFixed(1)}px ${(H-c[1]-e._r.y).toFixed(1)}px,transparent calc(100% - 1.5px),#000 100%)`:'';if(e._m!==v){e._m=v;e.style.maskImage=e.style.webkitMaskImage=v}};
const lab=$('#lab'),r2=$('.s3 .rest'),r3=$('.s4 .rest'),r4=$('.s5 .rest'),r5=$('.s6 .rest'),s0a=$('.s1 .sub'),s0b=$('.hint'),dk=$('#disc'),h6=$('.s6 h2'),mark=$('#mark'),tag=$('#tag');
const RG=[[0,.5],[.55,1.46],[1.46,2.45],[2.5,3.93],[3.2,4.48],[4.48,9]];
function labels(z){const y0=H*(U<.62?.27:.215),D=z.D,ox=d2.x,A=[[L.s2[0]+.80*L.s2[2],L.s2[1]-.44*L.s2[2]],[L.s2[0]+.78*L.s2[2],L.s2[1]+.80*L.s2[2]],[D[0],D[1]-D[2]*.97],[D[0]+225*U,D[1]-16*U],[D[0]+560*U,D[1]-150*U]],X=[A[0][0],A[1][0],D[0],D[0]+225*U,D[0]+560*U];
 X[2]=Math.max(X[2],X[0]+225*U);X[3]=Math.max(X[3],X[2]+225*U);X[4]=cl(Math.max(X[4],X[3]+225*U),0,W-230*U);
 lbs.forEach((b,i)=>{const o=io(cl((ck[1]-i*.16)/.35))*(P>1?1-io(sg(P-1,.30,.42)):1);block(b,o);if(nar)return;const up=i==1,ly=up?H*.90:y0;b.style.transform=`translate(${X[i].toFixed(1)}px,${(H-ly).toFixed(1)}px)`;const sx=X[i],sy=up?ly-b.offsetHeight-10*U:ly+10*U,dx=A[i][0]-sx,dy=A[i][1]-sy,l=hyp(dx,dy);lns[i].style.transform=`translate(${sx.toFixed(1)}px,${(H-sy).toFixed(1)}px) rotate(${Math.atan2(-dy,dx).toFixed(4)}rad)`;lns[i].style.width=Math.max(0,l*o).toFixed(1)+'px';block(lns[i],o>0?1:0)});
 const n=Math.round(seen(L.s2,D,L.pl)*100);if(yn._n!==n)yn.textContent=(yn._n=n)+'%';let yx;block(you,io(cl((ck[1]-.7)/.4))*(P>1?1-sg(P-1,.02,.2):1));you.style.transform=`translate(${(yx=nar?Math.min(L.pl[0]-you.offsetWidth/2,W-you.offsetWidth-14):L.pl[0]+Math.max(24*U,20)).toFixed(1)}px,${(H-L.pl[1]+(nar?22:-.5*you.offsetHeight)).toFixed(1)}px)`;if(nar)you.style.setProperty('--rx',(L.pl[0]-yx).toFixed(1)+'px')}
function dom(z){const D=z.D,i=Math.round(P),t=P-Math.floor(P);
 sc.forEach((s,j)=>{const on=P>=RG[j][0]&&P<RG[j][1],lv=Math.abs(P-j)<(j==3?.03:.12)&&(j?true:intro>.75);if(s._a!==on)s.classList.toggle('act',s._a=on);if(s._l!==lv){s._l=lv;s.classList.toggle('live',lv);s.inert=!lv}const ink=j==5||j==0&&z.ink||j==3&&(!!z.front||z.ink);if(s._i!==ink)s.classList.toggle('ink',!!(s._i=ink))});
 const past=out>H*.80,ink=z.ink&&!past;if(nav._i!==ink)nav.classList.toggle('ink',nav._i=ink);if(nav._p!==past)nav.classList.toggle('solid',nav._p=past);const wd=!z.ink&&z.day<.6;if(root._w!==wd)root.classList.toggle('wd',root._w=wd);
 const on=j=>sc[j]._a,fl=calm;
 if(on(0)){const o=1-io(sg(P,.03,.40)),w=sg(P,0,.2);heads[0].forEach(l=>{let[a,b]=fl?[0,0]:push(l,D,.22);if(w>0&&!fl){const[c,d]=push(l,[z.S[0],z.S[1],z.S[2]*1.1],.5);a+=c*w;b+=d*w}setL(l,a,b,1,o)});const q=(1-io(sg(P,0,.26)))*(intro<1?io(cl(intro*3-2)):1);block(s0a,q);block(s0b,q)}
 if(on(1)){const x=mix(.25*W,1.05*W,sg(P,.62,1));heads[1].forEach(l=>{const[a,b]=fl?[0,0]:push(l,D,.4);setL(l,a,b,1,cl((x-l.x)/(90*U))*(1-sg(P,1.14,1.30)))});labels(z);hole(lab,P>1.01?D:null)}
 if(on(2)){const o=1-io(sg(P,2.18,2.40));heads[2].forEach(l=>{const[a,b]=fl?[0,0]:push(l,D,.4);setL(l,a,b,1,o)});hole(r2,P<1.99?D:null);block(r2,o)}
 if(on(3)){const o=io(sg(P,2.55,2.95));heads[3].forEach(l=>{const[a,b]=fl?[0,0]:push(l,D,.3);setL(l,a,b,1,o*(z.front?cl((z.xf-l.x)/(120*U)+.3):1))});block(r3,o*(z.front?cl((z.xf-330*U)/(260*U)):1))}
 if(on(4)){const e=sg(P,4,4.42);heads[4].forEach(l=>{let a=0,b=0,s=1,o=P<3.95?(nar?sg(P,3.7,3.95):cl((l.x-D[0]-D[2]+10*U)/(70*U))*sg(P,3.36,3.46)):1;if(e>0){const q=io(cl(e*1.7-(l.x-D[0])/W*.9));a=(D[0]-l.x)*q;b=(D[1]-l.y)*q;s=1-q*.93;o=1-io(cl(q*1.4-.4))}else if(!fl&&P>3.99)[a,b]=push(l,D,.3);setL(l,a,b,fl?1:s,o)});block(r4,io(sg(P,3.75,4))*(1-io(sg(P,4,4.2))))}
 if(on(5)){const go=out/H;heads[5].forEach(l=>setL(l,0,0,1,P>=4.97?1:cl((D[0]-l.x)/(46*U)+.25)));block(r5,io(sg(P,4.92,5)));const y=`translateY(${(-go*70*U).toFixed(1)}px)`;h6.style.transform=r5.style.transform=out>0?y:'';const gone=y=>cl((y-out*(1+70*U/H)-Math.max(84*U,62))/(56*U));block(h6,out>0?gone(topH):1);if(out>0)block(r5,gone(topR));
  // тени букв смотрят от солнца
  const a=(heads[5][3].x-(z.sunX||W*.7))/W,k=sg(P,4.8,5),sh=`drop-shadow(${(a*34*U).toFixed(1)}px ${(-13*U).toFixed(1)}px ${(5*U).toFixed(1)}px rgb(44 40 96/${(.26*k).toFixed(3)}))`;if(h6._s!==sh)h6._s=h6.style.filter=sh}
 // диск можно взять рукой в первых четырёх сценах
 const hold=!nar?i<4&&Math.abs(P-i)<.03&&(i||intro>=1):i<4&&Math.abs(P-i)<.03&&(i||intro>=1);if(dk._on!==hold){dk._on=hold;dk.hidden=!hold;dk.setAttribute('aria-label',['Диск. Потяните, и на город вернётся день','Диск. Двигайте, тень перестроится','Диск. Тяните, чтобы сменить затмение','Диск. Закройте им солнце'][i])}if(hold)dk.style.cssText=`width:${D[2]*2}px;height:${D[2]*2}px;transform:translate(${D[0]-D[2]}px,${H-D[1]-D[2]}px)`;
 if(sc[3]._l)hand(z);const gp=out>.22*H;if(mark._g!==gp)mark.parentNode.classList.toggle('gap',mark._g=gp);const mk=out>=.42*H;if(mark._k!==mk)mark.classList.toggle('on',mark._k=mk);
 const tg=i==4&&Math.abs(P-4)<.1&&ptr.on&&ptr.mouse&&out<2;if(tag._k!==tg)tag.classList.toggle('on',tag._k=tg);if(tg){const lf=ptr.x>L.s5[0];if(tag._f!==lf)tag.classList.toggle('lf',tag._f=lf)}if(tg)tag.style.transform=`translate(${ptr.x}px,${H-ptr.y}px)`}
const pc=$('#pc'),ms=$('#ms'),ag=$('#again');
function hand(z){const tot=z.cov>=.9995,n=tot?100:Math.min(99,Math.floor(z.cov*100));if(pc._n!==n)pc.textContent=(pc._n=n)+'%';if(tot&&!won&&t0){won=Math.max(.1,(performance.now()-t0)/1000);ms.textContent=`Темно, город включил свет. Справились за ${won.toFixed(1).replace('.',',')} с`;boom(z.S[0],z.S[1],34)}else if(!tot&&won){won=0;t0=performance.now();ms.textContent='солнца закрыто'}const h=z.cov<.01;if(ag.hidden!==h)ag.hidden=h}

// ---------- мышь и касания
if(matchMedia('(pointer:coarse)').matches)$('.s4 .sub').textContent='Бросьте диск в солнце пальцем.';
const at=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left,H-(e.clientY-r.top)]};
addEventListener('pointermove',e=>{const[x,y]=at(e);ptr.mouse=e.pointerType!='touch';ptr.on=y>0&&y<H&&!e.target.closest?.('#nav');ptr.x=x;ptr.y=y;const a=tr[tn];if(ptr.on&&hyp(x-a.x,y-a.y)>13*U){const vx=cl((x-a.x),-46*U,46*U),vy=cl((y-a.y),-46*U,46*U),first=a.x<-5e3||hyp(x-a.x,y-a.y)>260*U;tn=(tn+1)%8;tr[tn]={x,y,vx:first?0:vx,vy:first?0:vy,k:1}}},{passive:true});
root.addEventListener('pointerleave',()=>ptr.on=false);
const cur=()=>Math.round(P),pos=()=>{const i=cur();return i==0?[d1.x,d1.y]:i==1?[d2.tx,d2.ty]:i==2?[rail.v*L.s3[2],0]:[d4.x,d4.y]};
dk.addEventListener('pointerdown',e=>{if(e.button)return;dk.setPointerCapture(e.pointerId);const p=at(e),q=pos();drag={i:cur(),o:[q[0]-p[0],q[1]-p[1]],p,l:p,v:[0,0],t:performance.now()};if(drag.i==3){d4.lock=false;t0||=performance.now()}root.classList.add('grab')});
dk.addEventListener('pointermove',e=>{if(!drag)return;const p=at(e),n=performance.now(),dt=Math.max(4,n-drag.t)/1000;drag.v=[mix(drag.v[0],(p[0]-drag.l[0])/dt,.45),mix(drag.v[1],(p[1]-drag.l[1])/dt,.45)];drag.l=drag.p=p;drag.t=n});
const drop=()=>{if(!drag)return;const g=drag;drag=null;root.classList.remove('grab');if(g.i==0){boomLater=true}else if(g.i==2){const v=rail.v+cl(g.v[0]/L.s3[2]*.06,-.2,.2),i=v<-.30?0:v<.24?1:2;setType(i);rail.goal=TYPES[i].v}else if(g.i==3&&performance.now()-g.t<90){const m=hyp(...g.v),k=Math.min(1,2600*U/Math.max(m,1));d4.vx=g.v[0]*k;d4.vy=g.v[1]*k}};let boomLater=false;
for(const n of['pointerup','pointercancel','lostpointercapture'])dk.addEventListener(n,drop);
// клик по небу: круг света расходится по нитям
stage.addEventListener('click',e=>{if(e.target.closest('a,button'))return;const p=at(e);boom(p[0],p[1],20)});
const AR={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
addEventListener('keydown',e=>{if(!AR[e.key]||e.ctrlKey||e.metaKey||e.altKey||out>2)return;const f=document.activeElement===dk&&!dk.hidden,i=cur();if(!f&&(i!=3||dk.hidden||e.key=='ArrowUp'||e.key=='ArrowDown'))return;e.preventDefault();e.stopImmediatePropagation();if(!f)dk.focus({preventScroll:true});if(i==2){if(e.repeat)return;const n=cl(type+(e.key=='ArrowRight'||e.key=='ArrowUp'?1:-1),0,2);setType(n);rail.goal=TYPES[n].v;return}keys.add(e.key);d4.lock=false;if(i==3)t0||=performance.now()},true);
addEventListener('keyup',e=>keys.delete(e.key));addEventListener('blur',()=>keys.clear());
ag.onclick=()=>{const h=home4();Object.assign(d4,{lock:false,vx:0,vy:0,back:h});t0=0;won=0;ms.textContent='солнца закрыто';dk.focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const h=a.hash.slice(1),i=NAMES.indexOf(h);if(i>=0){e.preventDefault();scr.go(i)}else{const el=document.getElementById(h);if(!el)return;e.preventDefault();scr.leave(el)}try{history.replaceState(null,'',a.hash)}catch{}});

// ---------- физика диска и света
function live(dt,z){const ex=k=>1-Math.exp(-dt*k),i=cur(),kv=[0,0];keys.forEach(k=>{kv[0]+=AR[k][0];kv[1]+=AR[k][1]});
 // старт: диск на пружине, сам чуть идёт к курсору
 {let tx=0,ty=0,k=150,c=13;if(drag?.i==0){tx=drag.p[0]+drag.o[0];ty=drag.p[1]+drag.o[1];k=420;c=36}else if(i==0&&kv.some(v=>v)){tx=d1.x+kv[0]*90*U;ty=d1.y+kv[1]*90*U;k=60}else{const a=ptr.on&&P<.5?[ptr.x-L.s1[0],ptr.y-L.s1[1]]:[Math.cos(T*.5)*170*U,Math.sin(T*.37)*170*U],m=hyp(...a)||1,q=Math.min(1,m/(330*U))*13*U*cl(intro*5-4);tx=a[0]/m*q;ty=a[1]/m*q}
  const n=3;for(let j=0;j<n;j++){d1.vx+=((tx-d1.x)*k-d1.vx*c)*dt/n;d1.vy+=((ty-d1.y)*k-d1.vy*c)*dt/n;d1.x+=d1.vx*dt/n;d1.y+=d1.vy*dt/n}if(calm){d1.x=drag?.i==0?tx:0;d1.y=drag?.i==0?ty:0}if(boomLater&&hyp(d1.x,d1.y)<20*U){boomLater=false;boom(L.s1[0],L.s1[1],40)}}
 // разбор: диск остаётся там, где его отпустили
 if(drag?.i==1){d2.tx=drag.p[0]+drag.o[0];d2.ty=drag.p[1]+drag.o[1]}else if(i==1){d2.tx+=kv[0]*dt*320*U;d2.ty+=kv[1]*dt*320*U}d2.tx=cl(d2.tx,nar?-.06*W:-90*U,nar?.12*W:230*U);d2.ty=cl(d2.ty,-(nar?.10*H:120*U),nar?.07*H:85*U);d2.x+=(d2.tx-d2.x)*ex(14);d2.y+=(d2.ty-d2.y)*ex(14);if(Math.abs(P-1)>.9)d2.x=d2.y=d2.tx=d2.ty=0;
 // три способа: рельс с тремя остановками
 if(drag?.i==2){rail.v=mix(rail.v,cl((drag.p[0]+drag.o[0])/L.s3[2],-1.05,.62),ex(20));rail.vel=0;const n=rail.v<-.30?0:rail.v<.24?1:2;if(n!=type)setType(n)}else{const[k,c]=[[70,14],[150,9],[260,30]][type];for(let j=0;j<4;j++){rail.vel+=((rail.goal-rail.v)*k-rail.vel*c)*dt/4;rail.v+=rail.vel*dt/4}if(calm)rail.v=rail.goal}
 // закройте сами: у диска есть вес, солнце его притягивает
 {const s=L.s4,r=s[2]*1.05;if(!d4.set){[d4.x,d4.y]=home4();d4.set=true}if(drag?.i==3){const tx=drag.p[0]+drag.o[0],ty=drag.p[1]+drag.o[1],h=hyp(tx-s[0],ty-s[1])<22*U;d4.x=mix(d4.x,h?s[0]:tx,ex(26));d4.y=mix(d4.y,h?s[1]:ty,ex(26));if(h&&hyp(d4.x-s[0],d4.y-s[1])<1.2*U){d4.x=s[0];d4.y=s[1]}d4.vx=d4.vy=0;d4.back=null}
  else if(d4.back){d4.x+=(d4.back[0]-d4.x)*ex(7);d4.y+=(d4.back[1]-d4.y)*ex(7);if(hyp(d4.x-d4.back[0],d4.y-d4.back[1])<1)d4.back=null}
  else if(d4.lock){d4.x+=(s[0]-d4.x)*ex(16);d4.y+=(s[1]-d4.y)*ex(16);if(hyp(d4.x-s[0],d4.y-s[1])<.4*U){d4.x=s[0];d4.y=s[1]}}
  else if(Math.abs(P-3)<.4){if(kv[0]||kv[1]){d4.vx=mix(d4.vx,kv[0]*430*U,ex(12));d4.vy=mix(d4.vy,kv[1]*430*U,ex(12))}const dx=s[0]-d4.x,dy=s[1]-d4.y,d=hyp(dx,dy),v=hyp(d4.vx,d4.vy),reach=s[2]*2.3;if(d<reach&&!(kv[0]||kv[1])&&(v>8*U||d<s[2]*1.1)){const f=1500*U*(1-d/reach)+260*U;d4.vx+=dx/Math.max(d,1)*f*dt;d4.vy+=dy/Math.max(d,1)*f*dt;d4.vx*=1-ex(2.6);d4.vy*=1-ex(2.6)}if(d<20*U&&v<520*U)d4.lock=true;
   const q=Math.exp(-dt*((kv[0]||kv[1])?0:1.15));d4.vx*=q;d4.vy*=q;d4.x+=d4.vx*dt;d4.y+=d4.vy*dt;const b=[r*.8,W-r*.8],c=[.16*H,H-r*.8];if(d4.x<b[0]||d4.x>b[1]){d4.x=cl(d4.x,...b);d4.vx*=-.62}if(d4.y<c[0]||d4.y>c[1]){d4.y=cl(d4.y,...c);d4.vy*=-.62}}
  if(calm&&!drag&&!d4.back&&!kv[0]&&!kv[1])d4.vx=d4.vy=0}
 // небо: курсор здесь чужой
 if(Math.abs(P-4)<.1&&out<2){const D=L.s5,d=hyp(ptr.x-D[0],ptr.y-D[1])-D[2]*1.04,rg=nar?.16*W:240*U,inz=ptr.on&&ptr.mouse&&d<rg&&waveT<0;if(inz)forced=-1;const goal=inz?2*(1-cl((d-12*U)/(rg*.86))):forced>=0?forced:0;heat+=(goal-heat)*ex(forced>=0&&!inz?9:7);
  if(inz&&d<7*U&&!closed){closed=true;press(bm,2);say(msay,CLOSED);const a=Math.atan2(ptr.y-D[1],ptr.x-D[0]);boom(D[0]+Math.cos(a)*D[2],D[1]+Math.sin(a)*D[2],64);tag.classList.add('shut')}
  if(closed&&(!inz||d>rg*.55)&&d>40*U){closed=false;tag.classList.remove('shut');mood=-1}
  if(!closed&&waveT<0){const m=mood>=0&&Math.abs(heat-mood)<.62?mood:Math.round(heat);if(m!==mood||msay._x!==MOODS[m]){mood=m;press(bm,m);say(msay,MOODS[m])}}}
 if(waveT>=0){waveT+=dt;if(waveT>1.9)waveT=-1}
 // утро: солнце идёт за курсором
 const sx=ptr.on&&ptr.mouse&&P>4.5?cl(ptr.x/W,.03,.97):.72+Math.sin(T*.16)*.05;sunX+=(sx-sunX)*ex(3.2);
 for(const a of tr)a.k*=Math.exp(-dt*(a===tr[tn]&&ptr.on?.0:2.4));if(ptr.on){const a=tr[tn];a.vx*=Math.exp(-dt*5);a.vy*=Math.exp(-dt*5);a.k=Math.min(1,a.k+dt*6)}else tr[tn].k*=Math.exp(-dt*3);
 shock.r+=dt*760*U;shock.a*=Math.exp(-dt*1.7)}

// ---------- кадр
let gl=null;const cv=$('#gl');try{gl=makeGL(cv,STILL)}catch(e){console.warn(e.message)}
const DM=Math.min(devicePixelRatio||1,2),LV=[{dpr:DM,sky:.5,n:1},{dpr:Math.min(DM,1.5),sky:.42,n:.8},{dpr:Math.min(DM,1.25),sky:.34,n:.6},{dpr:1,sky:.27,n:.42}];let lv=0;const lab3=c=>c.map(x=>[...x]);
const GR=[0x11,0x1f,0x3c].map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
function paint(){const z=world();dom(z);if(!gl)return z;const wr=waveT>=0?io(cl(waveT/1.6))*hyp(W,H)*1.1:0,wo=waveT>=0?cl(1.2-waveT/1.6,.001):0,pa=waveT>=0?palA:palNow(),cor=palNow().slice(15).map(v=>Math.pow(v,1/2.2)),cols=lab3(z.cols);
 if(P>3.3){const k=sg(P,3.3,3.6);cols[1]=mv(cols[1],cor,k);cols[2]=mv(cols[2],cor.map((v,j)=>v*[.62,.60,.95][j]),k)}
 const qs=[],qn=[];for(const x of calmBox){const s=x.closest('.sc');if(!s?._a||qs.length>=24)continue;const o=+(x._o??x.closest('.lb,.rest')?._o??1);if(o<.05)continue;let b=boxOf(x);if(x.classList.contains('lb')){const m=x.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/);if(m){const w=x.offsetWidth/2,h=x.offsetHeight/2;b=[+m[1]+w,H-(+m[2]+h),w,h]}}qs.push(...b);qn.push(o*.88)}while(qn.length<6){qs.push(0,0,0,0);qn.push(0)}
 const tq=tr.flatMap(a=>[a.x,a.y,a.k,86*U]),tv=tr.flatMap(a=>[a.vx*1.15,a.vy*1.15,0,0]);
 gl.draw({uR:[W,H],uU:U,uT:calm?3:T,S:z.S,D:z.D,PL:z.PL,uK:[z.sky,z.hor,z.day,z.cvis*z.body*(P>=4?1-z.dawn*.5:1)*(z.gold>0&&z.sky<.5?.55:1)],uF:[z.xf,z.front,0,0],uW:[wr,wo,z.dawn,z.sunX||0],uO:[z.gold*z.body*(1-.72*(z.sil||0)),z.halo,0,z.cone],uG:[z.g[0],z.g[1],z.str,z.spk],uC:[z.fx,z.lp,0,0],uRay:[0,0,0],A:pa,B:palB,uNight:z.night,
  amp:[Math.max(z.inn,z.halo*.55)*z.body,z.cor*z.cvis,z.ray],uLen:z.len,uGrow:z.grow,uBend:calm?0:z.bend*(drag?.35:1),uSrc:z.src,uAx:z.ax,uTr:tq,uTv:tv,uSh:[shock.x,shock.y,shock.r,shock.a],C0:cols[0],C1:cols[1],C2:cols[2],uQt:qs.slice(0,24),uQn:qn.slice(0,6),uTick:z.tick,uGold:z.gold,uLit:z.sky<.5?1:cl(z.halo+z.beam*.7),uDot:cl(z.dawn*2-1),uGround:GR,uV:[z.wr,z.white,0,0],uB:z.g},W,H,LV[lv]);return z}
let last=0,acc=0,fr=0,slow=0;
function step(dt,raw){if(!calm)T+=dt;out=scr.out();scr.tick(Math.min(raw,.3),pl.t<1);play(dt);if(intro<1)intro=Math.min(1,intro+dt/INTRO);ck.forEach((v,i)=>{const near=Math.abs(P-i);ck[i]=calm?(near<.3?9:0):near<.32&&scr.goal==i||near<.02?v+dt:near>.62?0:v});if(scr.goal==1&&P>1.5)ck[1]=9;live(dt)}
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(document.hidden||raw<=0)return;const dt=Math.min(raw,.05);step(dt,raw);
 const cu=scr.goal;if(nav._c!==cu||nav._z!==out>H*.6){nav._c=cu;nav._z=out>H*.6;phs.forEach((a,i)=>i==cu&&!nav._z?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
 if(out>H+2){if(!paint.off){paint.off=true;nav.classList.remove('ink');nav.classList.add('solid');nav._i=false;nav._p=true;mark.classList.add('on');mark._k=true;mark.parentNode.classList.add('gap');mark._g=true}return}paint.off=false;paint();
 // слабой видеокарте достаётся меньше нитей и более мягкое небо, края остаются резкими
 if(raw<.25){acc+=raw;if(++fr==30){const a=acc/30;acc=fr=0;if(a>.0215){if(++slow>=2&&lv<LV.length-1){lv++;slow=0}}else slow=0}}}
function size(){const k=[d4.x/W,d4.y/H];layout();if(d4.set){d4.x=k[0]*W;d4.y=k[1]*H;if(d4.lock){d4.x=L.s4[0];d4.y=L.s4[1]}}scr.measure();acc=fr=0}
if(!gl){root.classList.add('flat');sc.forEach(s=>{s.classList.add('act');s.inert=false})}
else{await Promise.all(['800 40px Geologica','500 20px Geologica'].map(f=>document.fonts.load(f,'Аб1₽'))).catch(()=>{});say(tsay,TYPES[0]);say(msay,MOODS[0]);size();
 let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const o=scr.out();size();if(o<2&&!STILL)scr.home()},60)});document.fonts.ready.then(size);
 document.addEventListener('visibilitychange',()=>last=performance.now());
 try{history.scrollRestoration='manual'}catch{}const h=location.hash.slice(1),hi=NAMES.indexOf(h),el=hi<0&&h?document.getElementById(h):null;if(hi>0){scr.go(hi);P=hi;pl.t=1;intro=1}else if(el){P=LAST;pl.t=1;intro=1;scr.goal=LAST;el.scrollIntoView()}else if(!STILL)scrollTo(0,0);
 root.classList.add('ready');
 if(STILL)window.shot=(p,o={})=>{P=p;intro=o.intro??1;T=o.t??3;out=o.out||0;for(let i=0;i<6;i++)ck[i]=Math.abs(p-i)<.5||p>i?o.ck??9:0;if(o.type!=null){setType(o.type);rail.v=rail.goal=TYPES[o.type].v}if(o.rail!=null)rail.v=o.rail;if(o.mood!=null){setMood(o.mood);waveT=-1}if(o.heat!=null)heat=o.heat;if(o.d1)Object.assign(d1,{x:o.d1[0]*U,y:o.d1[1]*U});else d1.x=d1.y=0;if(o.d2)Object.assign(d2,{x:o.d2[0]*U,y:o.d2[1]*U});else d2.x=d2.y=0;if(!d4.set){[d4.x,d4.y]=home4();d4.set=true}if(o.u){d4.x=o.u[0]*W;d4.y=o.u[1]*H}if(o.sun!=null)sunX=o.sun;tr.forEach((a,j)=>{const m=o.m?.[j];Object.assign(a,m?{x:m[0]*W,y:m[1]*H,vx:(m[2]||0)*U,vy:(m[3]||0)*U,k:m[4]??1}:{k:0,x:-9e3})});shock=o.sh?{x:o.sh[0]*W,y:o.sh[1]*H,r:o.sh[2]*U,a:o.sh[3]}:{x:0,y:0,r:9e4,a:0};LV[0].dpr=devicePixelRatio;const z=paint();return{cov:+z.cov.toFixed(3),day:+z.day.toFixed(2)}};
 else{window.dbg=()=>({P,goal:scr.goal,lv,out,closed,mood,type,rail:rail.v,d1:[d1.x,d1.y],d2:[d2.x,d2.y],d4:[d4.x/W,d4.y/H,d4.lock],L,W,H,U,end:scr.end});requestAnimationFrame(t=>{last=t;requestAnimationFrame(loop)})}}
