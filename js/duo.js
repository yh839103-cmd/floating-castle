/* 百層浮城：和隊友並肩作戰——換手連擊、合體技、隊友會閃王的招式 */
const DUO={rin:['雙鐘斬','凜','跟上我！'],mika:['流星弦','Mika','看準了！'],dou:['晨鐘庇護','豆花','大家靠過來！']};
const SWSAY={sword:['換我！','交給我！','後退！'],bow:['我掩護你！','低頭！'],heal:['先喘口氣！','我來擋一下！']};
const mates=()=>S.bots.filter(b=>b.party&&!b.down&&!b.asst&&!b.spec&&dist(b,p)<640);
const swReady=()=>mates().filter(b=>!(b.scd>0)).sort((a,b)=>(a.scd||0)-(b.scd||0)||dist(a,p)-dist(b,p));
const bondUp=v=>{if(!S.duel&&S.bots.some(b=>b.party&&!b.down)){const o=p.bond||0;p.bond=Math.min(100,o+v);if(o<100&&p.bond>=100){snd('level');num(p.x,p.y-50,'默契全滿','#ffb8e0',true)}}};
const swOpen=t=>{if(!S.duel)S.swT=Math.max(S.swT||0,t)};
const duoTgt=()=>lockOk(S.lock)?S.lock:S.boss&&S.boss.hp>0?S.boss:nearest(430);
const duoReady=()=>p.bond>=100&&mates().length>0&&!!duoTgt();
function swKey(){if(S.duel||S.mode!=='play'||p.act==='exec'||p.act==='duo')return;const t=duoTgt();if(!t)return;
 if(p.bond>=100&&mates().length)return duoStart(mates().sort((a,b)=>(b.cid?1:0)-(a.cid?1:0))[0],t);
 const b=swReady()[0];if(S.swT>0&&b)switchTo(b,t)}
function switchTo(b,t){const a=angTo(p,t),sd=(S.swn=(S.swT>0&&S.swc>0?S.swn||0:0)+1)%2?1:-1;S.swc=2.4;
 b.asst={t:0,hit:0,tgt:t,x0:p.x+Math.cos(a+sd*2.2)*70,y0:p.y+Math.sin(a+sd*2.2)*70};if(dist(b,p)>120){b.x=b.asst.x0;b.y=b.asst.y0}b.scd=5;b.kx=b.ky=0;say(b,pick(SWSAY[b.cls]||SWSAY.sword));
 p.act=null;p.stk=null;p.buf=null;p.swing=null;p.inv=Math.max(p.inv,.75);if(p.jz<=0){p.vx=-Math.cos(a)*300;p.vy=-Math.sin(a)*300}p.counter=2.4;p.cd.dg=0;
 S.swT=0;S.slow=Math.max(S.slow||0,.22);bondUp(20);num(p.x,p.y-46,S.swn>1?'換手 ×'+S.swn:'換手！','#ffd1e6',true);snd('dash');rumble(.4,100)}
/* 隊友打出的重擊：數字、頓幀、破勢都算 */
function mateHit(b,t,m,dir,po,big){if(!t||t.hp<=0)return;damageFoe(t,m*p.atk,dir,big?260:120,b);t.flash=.05;t.hurtT=.3;t.hurtD=dir;t.hurtK=.42;S.fx.push({k:'imp',x:t.x-Math.cos(dir)*t.r*.5,y:t.y-Math.sin(dir)*t.r*.5,a:dir+R()-.5,t:0,d:.24,s:big?2.2:1.5,c:'#ffd1e6'});snd('hit',{fin:1,x:t.x,y:t.y,c:'sword'});hitstop=Math.max(hitstop,big?.12:.07);S.shake=Math.max(S.shake,big?16:8);
 if(t.hp>0){if(t.k==='boss')poise(t,po);else{t.stun=Math.max(t.stun||0,.8);t.st='chase';t.cd=1}}}
function assistUpdate(b,dt){const a=b.asst;if(a.duo)return;a.t+=dt;let t=a.tgt;if(!t||t.hp<=0)t=a.tgt=duoTgt();if(!t){b.asst=null;return}
 const dir=angTo(b,t);b.face=dir;b.moving=false;
 if(b.cls==='bow'){for(const k of [.16,.28,.4])if(a.t>=k&&a.hit<k){a.hit=k;for(const o of k===.4?[-.12,0,.12]:[0])shoot(b.x,b.y,dir+o,820,'a',p.atk*(k===.4?.75:.8),{src:b,k:'arrow',c:'#ffd1e6',r:7});snd('bow',{fin:k===.4});if(k===.4&&t.k==='boss')poise(t,20)}}
 else if(b.cls==='heal'){if(a.t>=.32&&!a.hit){a.hit=1;S.fx.push({k:'slash',x:b.x,y:b.y,a:0,w:TAU,r:190,t:0,d:.45,c:9,dir:1});snd('heal');for(const q of allies()){const h=Math.round(Math.min(q.max-q.hp,q.max*.2));if(h>0){q.hp+=h;num(q.x,q.y-26,'+'+h,'#7dff9b')}S.fx.push({k:'heal',x:q.x,y:q.y,t:0,d:.6})}p.poison=0;p.slow=0;for(const e of targets())if(dist(e,b)<190+e.r)mateHit(b,e,.9,angTo(b,e),18)}}
 else{const g=dist(b,t)-t.r-b.r-8;if(a.t<.3&&g>0){const s=Math.min(g,900*dt);b.x+=Math.cos(dir)*s;b.y+=Math.sin(dir)*s;if(R()<.6)S.fx.push({k:'trail',x:b.x,y:b.y,a:dir,t:0,d:.22})}if(a.t>=.32&&!a.hit){a.hit=1;S.fx.push({k:'slash',x:b.x,y:b.y,a:dir,w:2.8,r:92,t:0,d:.28,c:2,dir:1});mateHit(b,t,2.2,dir,24,1)}}
 if(a.t>.62){b.asst=null;b.cd=.5;swOpen(1.1)}}
/* 合體技：兩人來回交叉斬三次，最後同時重擊 */
function duoStart(b,t){const D=DUO[b.cid]||['並肩一擊',b.name,'一起上！'];p.bond=0;p.act='duo';p.actD=p.actT=1.75;p.inv=2.3;p.stk=null;p.buf=null;p.swing=null;p.jz=p.jv=0;p.vx=p.vy=0;p.duoN=0;b.asst={duo:1,t:0};b.scd=5;S.swT=0;S.cine=1.9;S.duo={b,t:0,n:0,tgt:t,a:angTo(t,p),x:t.x,y:t.y};lockTo(t);banner(D[0],p.name+' × '+D[1]);S.banner.d=1.7;say(b,D[2]);snd('exec0');if(t.k==='boss'&&!(t.brk>0)&&t.st!=='intro'){t.st=t.ai==='vine'?'idle':'rec';t.t=t.wind=2}else if(t.k!=='boss')t.stun=2;rumble(.6,300)}
function duoUpdate(dt){const D=S.duo,b=D.b;D.t+=dt;b.asst=b.asst||{duo:1,t:0};b.asst.t=D.t;let t=D.tgt;if(t.hp>0){D.x=t.x;D.y=t.y;if(t.k!=='boss')t.stun=Math.max(t.stun||0,.5)}
 const T=[.38,.68,.98],n=T.filter(k=>D.t>=k).length,seg=n<3?(D.t-(n?T[n-1]:0))/(T[n]-(n?T[n-1]:0)):1,far=(t.r||30)+(n<3?74:46),e=seg*seg*(3-2*seg),s=n<3?(1-2*e)*(n%2?-1:1):1;
 const pos=(o,k,off)=>{const c=Math.cos(D.a+off),q=Math.sin(D.a+off);o.x=D.x+c*far*k;o.y=D.y+q*far*k;o.face=angTo(o,D);arenaRules(o)};pos(p,s,0);pos(b,s,n<3?1.57:Math.PI);b.moving=false;
 if(n>D.n){D.n=n;p.duoN=n;const all=targets().filter(q=>dist(q,D)<150+q.r),dir=D.a+n*2.1;for(const q of all)mateHit(p,q,1,dir,8);for(const o of [0,1.57])S.fx.push({k:'slash',x:D.x,y:D.y,a:dir+o,w:2.2,r:120,t:0,d:.24,c:2,dir:n%2?1:-1});S.fx.push({k:'trail',x:p.x,y:p.y,a:p.face,t:0,d:.3})}
 if(!D.end&&D.t>=1.36){D.end=1;for(const q of targets().filter(q=>dist(q,D)<190+q.r))mateHit(p,q,q===t?5:3,angTo(D,q),55,1);S.fx.push({k:'slash',x:D.x,y:D.y,a:0,w:TAU,r:200,t:0,d:.5,c:9,dir:1});for(let i=0;i<5;i++)S.fx.push({k:'imp',x:D.x,y:D.y,a:i*1.257,t:0,d:.4,s:3,c:i%2?'#ffd1e6':'#ffe27a'});burst(D.x,D.y,'#ffd1e6',40,340);S.shake=24;S.slow=.5;hitstop=.16;snd('exec');rumble(1,450);
  const hl=b.cid==='dou'?.35:.12;for(const q of allies()){const h=Math.round(Math.min(q.max-q.hp,q.max*hl));if(h>0){q.hp+=h;num(q.x,q.y-26,'+'+h,'#7dff9b')}}p.stat.duo=(p.stat.duo||0)+1}
 if(D.t>=1.75){S.duo=null;b.asst=null;p.act=null;p.actT=0;p.counter=2.5}}
/* 王要出招時，隊友先離開紅圈 */
function mateDodge(b,dt){const B=S.boss;if(!b.party||!B||B.hp<=0||!/W$/.test(B.st)||B.t>.7)return false;const d=dist(b,B);if(d>B.r+150)return false;const a=B.st==='chargeW'?B.face+(adiff(B.face,angTo(B,b))>0?1.4:-1.4):angTo(B,b);b.face=a;moveC(b,Math.cos(a)*250*dt,Math.sin(a)*250*dt);b.moving=true;arenaRules(b);return true}
function duoTick(rt){if(S.swT>0)S.swT-=rt;if(S.swc>0)S.swc-=rt;for(const b of S.bots)if(b.scd>0)b.scd-=rt;if(S.duo){if(!S.bots.includes(S.duo.b)){S.duo=null;p.act=null}else duoUpdate(rt)}
 const on=S.duel?0:duoReady()?2:S.swT>0&&swReady().length&&duoTgt()?1:0;S.swOn=on;const el=$('b-sw');if(el.dataset.on!==String(on)){el.dataset.on=on;el.firstChild.textContent=on===2?'合體技':'換手'}}
function duoHud(){if(S.duel||S.mode!=='play'||!S.bots.some(b=>b.party&&!b.down))return;const v=(p.bond||0)/100,big=H>520,w=big?190:140,x=W/2-w/2,y=H-(big?34:20),full=v>=1;
 ctx.fillStyle='rgba(8,12,26,.7)';ctx.fillRect(x-3,y-3,w+6,11);ctx.fillStyle=full&&Math.floor(S.t*6)%2?'#fff':'#ff9fd0';ctx.fillRect(x,y,w*v,5);ctx.textAlign='center';ctx.font=`700 13px ${FONT}`;ctx.lineWidth=4;ctx.strokeStyle='rgba(8,12,26,.8)';const s=full?'默契全滿':'默契';ctx.strokeText(s,W/2,y-9);ctx.fillStyle=full?'#ffd1e6':'#d9c6d4';ctx.fillText(s,W/2,y-9);
 if(S.swOn&&!TUTTOUCH()){const k=TUTPAD()?'R3':keyN(BIND.sw),t=S.swOn===2?'合體技':'換手',yy=H*.68,sc=1+Math.sin(S.t*12)*.03;ctx.save();ctx.translate(W/2,yy);ctx.scale(sc,sc);ctx.font=`900 20px ${FONT}`;const tw=ctx.measureText(t).width,kw=Math.max(34,ctx.measureText(k).width+18),L=tw+kw+38;ctx.fillStyle='rgba(12,14,30,.86)';ctx.fillRect(-L/2,-22,L,44);ctx.fillStyle=S.swOn===2?'#ff9fd0':'#8ff7ea';ctx.fillRect(-L/2,-22,3,44);ctx.fillRect(-L/2+14,-15,kw,30);ctx.fillStyle='#10142a';ctx.textAlign='center';ctx.fillText(k,-L/2+14+kw/2,7);ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(t,-L/2+24+kw,7);ctx.restore()}}
