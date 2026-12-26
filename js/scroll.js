// Прокрутка только выбирает сцену, сама смена идёт по своим часам.
// Одно движение колеса или пальца равно одной сцене. После последней сцены начинается обычная страница.
export function makeScroll({track,stage,last,pick,calm}){
 let goal=0,dir=0,end=1,lock=0,tail=false,mag=0,tw=-1e4,tp=0,finger=false,touchY=0,far=0,still=0,seen=0,was=0,free=0,aimY=0;
 const measure=()=>{end=Math.max(1,track.offsetTop+track.offsetHeight-stage.offsetHeight)};
 const y=()=>window.scrollY,to=v=>{if(Math.abs(y()-v)>.5)window.scrollTo({top:v,behavior:'instant'});seen=far=was=v},home=()=>goal/last*end;
 const step=i=>{i=Math.max(0,Math.min(last,i));if(i==goal)return;dir=Math.sign(i-goal);goal=i;lock=.55;tail=true;tp=performance.now();pick(i)};
 const go=i=>{free=0;step(i);lock=.2;tail=false;to(home())};
 // дальше сцен: якорь на обычную часть страницы
 const leave=el=>{free=2.5;goal=last;dir=1;pick(last);aimY=Math.min(el.getBoundingClientRect().top+y()-Math.min(90,innerHeight*.1),document.documentElement.scrollHeight-innerHeight);window.scrollTo({top:aimY,behavior:calm()?'instant':'smooth'})};
 addEventListener('wheel',e=>{const n=performance.now(),d=Math.abs(e.deltaY)*(e.deltaMode==1?32:e.deltaMode==2?400:1);if(e.deltaY&&Math.sign(e.deltaY)!=dir){lock=0;tail=false}
  // хвост инерции тачпада только затухает; новый щелчок колеса или новый взмах это уже следующая сцена
  else if(n-tw>140||d>mag*1.7+4||d>=50&&d>=mag*.98)tail=lock>0;mag=d;tw=n;free=0},{passive:true});
 addEventListener('touchstart',e=>{finger=true;tail=false;free=0;touchY=y()},{passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,e=>{finger=e.touches.length>0;if(!finger&&y()<end-1)tail=true;tw=tp=performance.now()},{passive:true});
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;const k=e.key,dn=k=='ArrowDown'||k=='PageDown'||k==' '&&!e.shiftKey,up=k=='ArrowUp'||k=='PageUp'||k==' '&&e.shiftKey;if(!dn&&!up||y()>end+2||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||k==' '&&e.target.closest?.('button,a,summary'))return;if(dn&&goal==last||up&&goal==0)return;e.preventDefault();if(lock<.2)go(goal+(dn?1:-1))});
 function tick(dt,busy){lock=Math.max(0,lock-dt);const p=y(),now=performance.now();if(free>0){free=Math.abs(p-aimY)<2?0:free-dt;was=p;return}
  // сверху обычной страницы возвращаемся к финалу и останавливаемся на нём
  if(was>end+1&&p<=end){was=p;if(goal==last){dir=-1;tail=true;tp=now;lock=.35;to(end)}return}
  // последнюю сцену нельзя проскочить, пока она не доиграла
  if(p>end+1){if(goal<last&&p-end<innerHeight*1.4){step(goal+1);to(home());return}if(goal<last){goal=last;pick(last)}else if(busy&&tail&&p-end<innerHeight*1.2)to(end);was=seen=far=p;return}
  was=p;if((lock>0||tail)&&!finger){to(home());if(lock<=0&&(now-tw>160||now-tp>1100))tail=false;return}
  if(finger&&lock>0){touchY=p;far=p;return}
  const need=finger?Math.min(70,innerHeight*.09):60,d=p-(finger?touchY:home());
  if(Math.abs(d)>end/last*1.6){goal=Math.round(p/end*last);pick(goal);seen=p}
  else if(Math.abs(d)>=need){step(goal+Math.sign(d));if(finger)touchY=p;else to(home())}
  if(Math.abs(p-seen)>.5){seen=p;still=0}else if((still+=dt)>.3&&!finger&&Math.abs(p-home())>1)to(home())}
 return{measure,go,leave,tick,get goal(){return goal},set goal(v){goal=v;seen=far=was=y()},get end(){return end},home:()=>to(home()),out:()=>Math.max(0,y()-end)}}
