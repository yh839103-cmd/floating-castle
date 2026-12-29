/* 百層浮城：戰鬥手感——出招節奏、連段、下砸、完美閃避、破勢與處決、鎖定、手把 */
/* 每段：d 全長、at 命中時點(0~1)、w 角度、r 距離、m 倍率、kb 擊退、po 破勢值、go 前衝距離、fin 收尾重擊 */
const MOVES={
 sword:[{d:.27,at:.42,w:2.1,r:66,m:0.92,kb:80,po:4,go:26},{d:.27,at:.42,w:2.1,r:66,m:1.01,kb:80,po:4,go:26},{d:.3,at:.45,w:1.5,r:78,m:1.3,kb:110,po:5,go:38},{d:.46,at:.5,w:2.6,r:80,m:2.52,kb:300,po:14,go:34,fin:1}],
 great:[{d:.5,at:.5,w:2.7,r:86,m:1.58,kb:200,po:9,go:30},{d:.54,at:.5,w:2.7,r:90,m:1.88,kb:230,po:10,go:34},{d:.74,at:.54,w:3.1,r:102,m:3.45,kb:380,po:24,go:44,fin:1}],
 dagger:[{d:.15,at:.4,w:1.7,r:56,m:0.56,kb:30,po:2.5,go:22},{d:.15,at:.4,w:1.7,r:56,m:0.56,kb:30,po:2.5,go:18},{d:.15,at:.4,w:1.7,r:56,m:0.62,kb:30,po:2.5,go:18},{d:.17,at:.4,w:1.7,r:56,m:0.68,kb:40,po:3,go:18},{d:.3,at:.45,w:2,r:62,m:1.49,kb:220,po:9,go:34,fin:1}],
 bow:[{d:.24,at:.3,m:0.8,po:4},{d:.24,at:.3,m:0.8,po:4},{d:.34,at:.45,m:1.4,po:9,fin:1}]};
let HIT={po:4,fin:0};
const lockOk=t=>t&&t.hp>0&&S&&(t===S.boss||S.foes.includes(t))&&dist(p,t)<720;
function lockTo(t){if(!S)return;S.lock=t||null;if(t)snd('lock')}
/* 再按一次：改鎖下一個；沒有別的目標就解除 */
function lockKey(){const L=targets().filter(t=>dist(p,t)<560).sort((a,b)=>dist(p,a)-dist(p,b));if(!L.length){lockTo(null);return}
 if(!lockOk(S.lock)){lockTo(L[0]);return}S.seenL=S.seenL||new Set();S.seenL.add(S.lock);const n=L.find(t=>!S.seenL.has(t));if(n)lockTo(n);else{S.lock=null;S.seenL.clear();sfx(520,.06,'sine',.03)}}
function lockTick(){if(S.lock&&!lockOk(S.lock)){const dead=S.lock.hp<=0;S.lock=null;if(dead){let n=null,bd=330;for(const t of targets()){const d=dist(p,t);if(d<bd){bd=d;n=t}}S.lock=n}if(!S.lock&&S.seenL)S.seenL.clear()}}
/* 瞄準：鎖定優先，其次是移動方向前方的敵人，最後才是最近的 */
function aim(mx,my,range){const rg=range||(p.cls==='bow'?430:175);
 if(lockOk(S.lock)&&dist(p,S.lock)-S.lock.r<rg*1.25){p.face=angTo(p,S.lock);return S.lock}
 let best=null,bs=1e9;const mv=mx||my,ma=mv?Math.atan2(my,mx):0;for(const e of targets()){const d=dist(p,e)-e.r;if(d>rg)continue;const s=d+(mv?Math.abs(adiff(ma,angTo(p,e)))*70:0);if(s<bs){bs=s;best=e}}
 if(best)p.face=angTo(p,best);else if(mv)p.face=ma;return best}
const counterMul=()=>p.counter>0?1.6:1;
function strike(fn){HIT=p.stk||HIT;const c=counterMul();const n=fn(c);if(n&&c>1){p.counter=0;num(p.x,p.y-44,'反擊！','#8ff7ea',true)}HIT={po:4,fin:0};return n}

function comboAtk(mx,my){
 const B=S.boss;if(B&&B.hp>0&&B.brk>.25&&!B.exd&&dist(p,B)<B.r+(p.cls==='bow'?300:110))return execute(B);
 if((p.jz>.35||p.jv>2)&&!p.plg)return plunge(mx,my);
 const L=MOVES[p.cls];p.combo=p.comboT>0?(p.combo+1)%L.length:0;const c=p.combo,m=L[c],t=aim(mx,my);
 const bow=p.cls==='bow';p.act=bow?'shot':'slash';p.actD=p.actT=m.d;p.comboT=.5+m.d;p.cn=(p.cn||0)+1;
 let go=0;if(!bow){const gap=t?dist(p,t)-t.r-p.r-10:1e9;go=t?clamp(gap,0,m.go+(gap<95?gap*.55:0)):m.go*.7}
 p.stk={...m,left:m.d*(1-m.at),v:go/(m.d*m.at),c,done:false};
 if(!bow)snd('swing',{fin:m.fin})}
function strikeNow(){const m=p.stk;m.done=true;
 if(p.cls==='bow'){strike(k=>{pshoot(m.m*k,m.fin?{r:6,spd:860,pierce:true,c:'#ffe27a'}:{});if(k>1)return 1});const s=S.shots.at(-1);if(s){s.po=m.po;s.fin=m.fin}snd('bow',{fin:m.fin});p.vx=p.vy=0;return}
 const odd=m.c%2;S.fx.push({k:'slash',x:p.x,y:p.y,a:p.face,w:m.w,r:m.r-2,t:0,d:p.cls==='dagger'?.13:m.fin?.26:.19,c:m.fin?2:0,dir:odd?-1:1,own:1});
 const n=strike(k=>hitArc(p.x,p.y,p.face,m.r,m.w,m.m*k,m.kb,'atk'));
 if(m.fin){S.shake=Math.max(S.shake,n?9:4)}else if(p.cls==='great')S.shake=Math.max(S.shake,4)}

/* 空中攻擊：近戰下砸、弓手扇形箭 */
function plunge(mx,my){p.plg=1;aim(mx,my,260);
 if(p.cls==='bow'){const f=p.face;p.stk={po:4,fin:0};strike(k=>{for(const a of [-.16,0,.16]){p.face=f+a;pshoot(.95*k)}return k>1?1:0});p.face=f;p.jv=Math.max(p.jv,3.2);p.act='shot';p.actD=p.actT=.28;p.stk=null;snd('bow');return}
 p.act='plunge';p.actD=p.actT=1.2;p.jv=Math.max(2.4,Math.min(p.jv,4));p.stk=null;snd('swing',{fin:1})}
function plungeLand(){const g=p.cls==='great',r=g?104:84;p.act='land';p.actD=p.actT=g?.34:.26;p.stk={po:g?18:12,fin:1};
 S.fx.push({k:'slash',x:p.x,y:p.y,a:0,w:TAU,r,t:0,d:.28,c:9,dir:1,own:1});burst(p.x,p.y,'#c9b08a',18,220);strike(k=>hitArc(p.x,p.y,0,r,TAU,(g?2.9:p.cls==='dagger'?1.7:2.1)*k,240,'atk'));p.stk=null;S.shake=Math.max(S.shake,9);snd('slam',{big:g});rumble(.7,140)}

/* 破勢滿了以後的處決 */
function execute(B){B.exd=1;lockTo(B);p.face=angTo(p,B);p.act='exec';p.actD=p.actT=.95;p.inv=Math.max(p.inv,1.5);p.stk=null;p.exB=B;p.exN=0;B.brk=Math.max(B.brk,1.5);p.combo=0;S.cine=1.15;snd('exec0')}
function execUpdate(dt,prog){const B=p.exB;if(!B)return;p.face=angTo(p,B);const want=p.cls==='bow'?150:B.r+p.r+14,gap=dist(p,B)-want;
 if(prog<.5&&Math.abs(gap)>2)moveP(Math.cos(p.face)*clamp(gap,-400*dt,560*dt),Math.sin(p.face)*clamp(gap,-400*dt,560*dt));
 if(p.exN===0&&prog>=.56){p.exN=1;if(B.hp>0){HIT={po:0,fin:1,ex:1};damageFoe(B,4.5*p.atk*atkMul()*mm('atk'),p.face,60,p,{crit:true});HIT={po:4,fin:0}}
  S.fx.push({k:'slash',x:B.x,y:B.y,a:p.face,w:TAU,r:120,t:0,d:.4,c:9,dir:1,own:1});for(let i=0;i<3;i++)S.fx.push({k:'imp',x:B.x,y:B.y,a:p.face+(i-1)*.9,t:0,d:.3,s:2.4,c:'#ffe27a'});
  burst(B.x,B.y,'#ffe27a',34,320);S.shake=22;S.slow=.55;hitstop=.14;const h=Math.min(p.max-p.hp,Math.round(p.max*.15));if(h>0){p.hp+=h;num(p.x,p.y-26,'+'+h,'#7dff9b')}snd('exec');rumble(1,420);B.brk=Math.min(B.brk,.7)}}
function poise(B,v){if(B.brk>0||B.st==='intro')return;B.po=(B.po||0)+v;B.poT=3;
 if(B.po>=100){B.po=0;B.brk=3.4;B.exd=0;B.spots=[];B.st=B.ai==='vine'?'idle':'rec';B.t=B.wind=3.4;S.shake=Math.max(S.shake,14);S.slow=Math.max(S.slow||0,.35);hitstop=.1;num(B.x,B.y-B.r-20,'破勢！','#ffe27a',true);burst(B.x,B.y,'#ffe27a',26,260);snd('brk');rumble(1,300);if(!p.tipEx){p.tipEx=1;toast('破勢！靠近後按攻擊可以處決','#ffe27a')}}}
/* 回傳 true：這一幀王倒著不能動 */
function brokenTick(B,dt){if(B.poT>0)B.poT-=dt;else if(B.po>0)B.po=Math.max(0,B.po-dt*7);if(!(B.brk>0))return false;B.brk-=dt;B.kx=B.ky=0;if(B.brk<=0){B.st=B.ai==='vine'?'idle':'walk';B.t=B.wind=.5;return false}return true}

/* 傷害的附加效果：頓幀、受擊反應、連擊數 */
function onHit(e,v,crit,dir){const h=HIT;bondUp(h.ex?15:h.fin?2:.5);if(h.fin)swOpen(1.35);if(!h.ex)snd(e.type==='golem'||e.type==='statue'||(e.armor||0)>.3?'rock':'hit',{fin:h.fin,crit,x:e.x,y:e.y});
 e.hurtT=h.fin?.34:.2;e.hurtD=dir;e.hurtK=h.fin?.42:.22;
 S.fx.push({k:'imp',x:e.x-Math.cos(dir)*e.r*.5,y:e.y-Math.sin(dir)*e.r*.5,a:dir+(R()-.5)*1.4,t:0,d:h.fin?.24:.16,s:h.fin?1.7:1,c:crit?'#ffe27a':'#dffaff'});
 if(!h.ex)hitstop=Math.max(hitstop,h.fin?.095:crit?.07:p.cls==='great'?.06:p.cls==='dagger'?.028:.042);
 S.cmb=S.cmb||{n:0,t:0};S.cmb.n++;S.cmb.t=2.6;S.cmb.p=1;S.cmb.d=(S.cmb.n===1?0:S.cmb.d||0)+v;rumble(h.fin?.6:.25,h.fin?110:45);
 if(e.k==='boss'){if(e.hp>0)poise(e,h.po||3)}
 else if(e.hp>0){const tough=(e.armor||0)>.3;if(h.fin&&!tough){e.stun=Math.max(e.stun||0,.5);e.st='chase';e.cd=Math.max(e.cd,.7)}else if(e.st==='chase'&&!tough)e.stun=Math.max(e.stun||0,.1)}}
/* 完美閃避：翻滾剛開始的瞬間躲過攻擊 */
function perfect(){if(p.pfd)return;p.pfd=1;bondUp(10);swOpen(2);S.slow=Math.max(S.slow||0,1.1);p.counter=3;p.cd.dg=0;p.inv=Math.max(p.inv,.5);num(p.x,p.y-34,'完美閃避','#8ff7ea',true);S.fx.push({k:'heal',x:p.x,y:p.y,t:0,d:.5});snd('perfect');rumble(.4,160)}
function parryBonus(){bondUp(10);swOpen(2);S.slow=Math.max(S.slow||0,.7);p.counter=3;p.act=null;p.actT=0;p.cd.dg=0;rumble(.9,180);if(S.boss&&S.boss.hp>0&&dist(S.boss,p)<S.boss.r+110)poise(S.boss,34)}
function combatTick(rt){duoTick(rt);duelTick(rt);if(p.counter>0)p.counter-=rt;if(S.cine>0)S.cine-=rt;if(S.cmb&&S.cmb.t>0){S.cmb.t-=rt;S.cmb.p=Math.max(0,S.cmb.p-rt*6);if(S.cmb.t<=0)S.cmb.n=0}lockTick();
 for(const e of S.foes)if(e.hurtT>0)e.hurtT-=rt;if(S.boss&&S.boss.hurtT>0)S.boss.hurtT-=rt;if(S.slow>0){for(const e of S.foes)e.flash-=rt;if(S.boss)S.boss.flash-=rt}}

/* 畫面：連擊數、慢動作邊框、反擊提示 */
function combatHud(){duoHud();duelHud();const c=S.cmb;
 if(S.slow>0||p.counter>0&&S.mode==='play'){const a=S.slow>0?Math.min(1,S.slow*3):.35,g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.68);g.addColorStop(0,'rgba(60,220,220,0)');g.addColorStop(1,`rgba(40,190,210,${.42*a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 if(c&&c.n>1){const a=clamp(c.t*2,0,1),big=H>520,x=big?W-24:W/2+60,y=big?285:H-64,k=1+c.p*.35;ctx.save();ctx.globalAlpha=a;ctx.textAlign='right';ctx.lineJoin='round';ctx.translate(x,y);ctx.scale(k,k);ctx.font='900 40px "Noto Serif TC",serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.strokeText(c.n,-46,0);ctx.fillStyle=c.n>=30?'#ffb04a':c.n>=12?'#ffe27a':'#ffffff';ctx.fillText(c.n,-46,0);ctx.font=`900 17px ${FONT}`;ctx.lineWidth=4;ctx.strokeText('連擊',0,-1);ctx.fillText('連擊',0,-1);ctx.scale(1/k,1/k);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(-120,11,120,3);ctx.fillStyle='#8ff7ea';ctx.fillRect(-120*c.t/2.6,11,120*c.t/2.6,3);ctx.restore()}}

/* ---------- 手把 ---------- */
const PAD={on:false,x:0,y:0,b:[],nav:0,used:false};
function rumble(k,ms){if(!PAD.used||!SET.rum)return;const g=PAD.gp;try{g&&g.vibrationActuator&&g.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,k),weakMagnitude:Math.min(1,k*.7)}).catch(()=>{})}catch(e){}}
const padEls=()=>{const top=optOpen?$('opt'):dlg?$('dCh'):hubOpen?$('hList'):mapOpen?$('map'):['create','menu','over','title'].map($).find(o=>o.classList.contains('on'));return top?[...top.querySelectorAll('button,input,select,[data-go],[tabindex]')].filter(e=>!e.disabled&&e.getClientRects().length>0):[]};
function padMove(dx,dy){const L=padEls();if(!L.length)return;const cur=L.includes(document.activeElement)?document.activeElement:null;let best=null;
 if(!cur)best=L[0];else{const a=cur.getBoundingClientRect(),ax=a.x+a.width/2,ay=a.y+a.height/2;let bs=1e9;for(const e of L){if(e===cur)continue;const b=e.getBoundingClientRect(),x=b.x+b.width/2-ax,y=b.y+b.height/2-ay,f=x*dx+y*dy;if(f<4)continue;const s=f+Math.abs(x*dy)+Math.abs(y*dx)*2.4;if(s<bs){bs=s;best=e}}}
 if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest'});document.body.classList.add('pad')}}
function padTick(dt){let g=null;try{g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(o=>o&&o.connected&&o.mapping==='standard')}catch(e){}
 PAD.gp=g;if(!g){PAD.on=false;PAD.x=PAD.y=0;return}if(!PAD.on){PAD.on=true;if(S)toast('已接上手把','#7dffe0')}
 const dz=(x,y)=>{const l=Math.hypot(x,y);if(l<.2)return [0,0];const k=Math.min(1,(l-.2)/.72)/l;return [x*k,y*k]},[lx,ly]=dz(g.axes[0]||0,g.axes[1]||0),[rx,ry]=dz(g.axes[2]||0,g.axes[3]||0);
 const now=g.buttons.map(b=>b.pressed||b.value>.5),hit=i=>now[i]&&!PAD.b[i];if(lx||ly||now.some(Boolean))PAD.used=true;
 const ui=!S||S.mode!=='play'||paused();PAD.x=ui?0:lx;PAD.y=ui?0:ly;
 if(ui){PAD.nav-=dt;const dx=now[15]?1:now[14]?-1:Math.abs(lx)>.6?Math.sign(lx):0,dy=now[13]?1:now[12]?-1:Math.abs(ly)>.6?Math.sign(ly):0;if(dx||dy){if(PAD.nav<=0){const R=document.activeElement;if(dx&&!dy&&R&&R.type==='range'){R.value=+R.value+dx*5;for(const n of ['input','change'])R.dispatchEvent(new Event(n,{bubbles:true}))}else padMove(dy?0:dx,dy);PAD.nav=PAD.held?.12:.32;PAD.held=true}}else{PAD.nav=0;PAD.held=false}
  if(hit(0)){const L=!optOpen&&dlg&&dlg.lines[dlg.i],e=document.activeElement;if(dlg&&!optOpen&&!(L&&L.ch&&!typer))nextLine();else if(padEls().includes(e))e.click();else padMove(0,1)}
  if(hit(1)||hit(9)&&optOpen){if(optOpen)closeOpt();else if(hubOpen){closeHub();PAD.b=now;return}else if(mapOpen)closeMap();else if(menuOpen){backMenu();PAD.b=now;return}}if(hit(8)&&mapOpen)closeMap();if(hit(9)){if(menuOpen)closeMenu();else if(hubOpen)closeHub()}}
 else{if((rx||ry)&&window.R3&&R3.active)R3.turn(rx*430*dt,ry*330*dt);
  if(hit(0))press(S.near||S.fish||S.placing?'act':'jump');if(hit(2))press('atk');if(hit(7))press('s3');if(hit(15))press('s4');if(hit(1))press('dg');if(hit(3))press('s1');if(hit(5))press('s2');if(hit(4)||hit(12))press('pot');if(hit(6))press('lock');if(hit(11))press('sw');
  if(hit(9))openHub();if(hit(8))openMap()}
 PAD.b=now}
