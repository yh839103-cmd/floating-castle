/* 百層浮城：玩家、怪物、BOSS、機器人與戰鬥 */
const p={};let S=null,hitstop=0;const CHAT=[];

/* ---------- 訊息 ---------- */
function chat(who,msg,kind){CHAT.push({who,msg,kind:kind||'world',t:0});if(CHAT.length>5)CHAT.shift()}
function toast(s,c){S.toasts.push({s,c:c||'#fff',t:0});if(S.toasts.length>3)S.toasts.shift()}
function banner(a,b){S.banner={a,b,t:0,d:3}}
function say(b,msg){b.bubble={s:msg,t:3.2};chat(b.name,msg,b.party?'party':'near')}
function burst(x,y,c,n,sp){for(let i=0;i<n;i++){const a=R()*TAU,v=(sp||140)*(.4+R());S.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:.4+R()*.4,c,s:2+R()*4,rot:R()*TAU})}}
function num(x,y,v,c,big,small){if(!SET.num&&typeof v==='number')return;S.nums.push({x:x+(R()-.5)*14,y,v,c,big,small,t:0})}

/* ---------- 角色 ---------- */
function newChar(o){o=o||{};const cls=o.cls||'sword',C=CLASSES[cls];
 for(const k in p)delete p[k];
 Object.assign(p,{r:14,hp:0,max:0,lv:1,xp:0,pts:0,cls,name:o.name||'旅人',look:o.look||{hs:0,hc:'#e9d9b0',cloak:'#14706e'},base:{...C.base},
  eq:{weapon:C.start,armor:'armor0',acc:null},bag:[C.start,'armor0'],plus:{},
  mast:{atk:{lv:1,xp:0},s1:{lv:1,xp:0},s2:{lv:1,xp:0}},slots:null,skNew:null,gold:120,pot:3,unlocked:0,cleared:[],party:[],
  story:0,rel:{...REL0},partner:null,gifts:{flower:0,sweet:0,tea:0},talked:{},pending:null,partyKills:0,kc:{},kcBase:{},side:{rin:0,mika:0,dou:0},seen:[],flags:{},seenT:[],stat:{kills:0,bosses:0,parries:0,sos:0,invites:0,dailies:0,nopot:0},ach:[],title:null,daily:null,tut:0,bond:0,duel:{}});lifeInit();
 resetActor();recalc();p.hp=p.max}
function resetActor(){Object.assign(p,{face:-Math.PI/2,act:null,actT:0,actD:0,combo:0,comboT:0,stk:null,counter:0,plg:0,inv:0,buf:null,bufT:0,cd:{s1:0,s2:0,k3:0,k4:0,k5:0,k6:0,dg:0,pot:0},ward:0,skh:0,skd:null,vx:0,vy:0,swing:null,tick:0,hitset:null,moving:false,poison:0,ptick:0,rage:0,venom:0,slow:0,jz:0,jv:0,emote:null})}
/* 跳躍：只改變高度；離地時不會被貼地的震波掃到 */
function jump(){if(S.mode!=='play'||S.fish||p.jz>0||p.jv>0||p.act==='roll'||p.act==='leap'||p.act==='rush')return;p.jv=8.4;p.jn=(p.jn||0)+1;p.emote=null;snd('jump')}
function jumpUpdate(dt){if(p.jv||p.jz>0){p.jz+=p.jv*dt;p.jv-=(p.act==='plunge'?62:23)*dt;if(p.jz<=0){p.jz=0;p.jv=0;p.plg=0;if(p.act==='plunge')plungeLand();else snd('land');for(let i=0;i<5;i++){const a=i*1.257;S.fx.push({k:'p',x:p.x,y:p.y,vx:Math.cos(a)*70,vy:Math.sin(a)*70,t:0,d:.3,c:'#cdbb98',s:2.4,rot:0})}}}}
const classItem=id=>{const it=ITEMS[id];return it&&it.slot==='weapon'&&it.wt!==p.cls&&EQUIV[id]&&EQUIV[id][p.cls]?EQUIV[id][p.cls]:id};
const canEquip=id=>{const it=ITEMS[id];return it.slot!=='weapon'||it.wt===p.cls};
const partnerHere=()=>p.partner&&p.party&&p.party.includes(p.partner);
function recalc(){
 const g={atk:0,def:0,hp:0,crit:0,str:0,agi:0,vit:0,res:0};
 for(const s in p.eq){const id=p.eq[s],it=ITEMS[id];if(!it)continue;for(const k in g)g[k]+=it[k]||0;
  const pl=p.plus[id]||0;if(it.slot==='weapon')g.atk+=pl*2;else if(it.slot==='armor'){g.def+=pl;g.hp+=pl*6}else g.hp+=pl*5}
 const str=p.base.str+g.str,agi=p.base.agi+g.agi,vit=p.base.vit+g.vit;p.st={str,agi,vit};
 p.atk=Math.round(4+str*1.2+g.atk);p.def=Math.round(vit+g.def);p.res=g.res;
 const ratio=p.max?p.hp/p.max:1;p.max=60+vit*10+p.lv*8+g.hp+CLASSES[p.cls].hp;p.hp=Math.min(p.max,Math.round(p.max*ratio));
 p.crit=.05+agi*.01+g.crit+(p.cls==='dagger'?.1:0);p.spd=170+agi*5;
 if(p.buff){const v=buffV();if(v.hp){p.max=Math.round(p.max*(1+v.hp));p.hp=Math.min(p.max,Math.round(p.max*ratio))}if(v.spd)p.spd=Math.round(p.spd*(1+v.spd));if(v.crit)p.crit+=v.crit;if(v.def)p.def+=v.def}
 if(partnerHere()){p.def+=3;p.crit+=.03}}
const atkMul=()=>(p.rage>0?1.4:1)*(1+(p.buff?buffV().atk||0:0));
const mm=k=>1+(p.mast[k].lv-1)*.06;
const xpNeed=()=>p.lv*40+20;
function gainMast(k,v){const m=p.mast[k];if(m.lv>=10)return;m.xp+=v;if(m.xp>=m.lv*12){m.xp=0;m.lv++;toast(CLASSES[p.cls].sk[k].n+' 熟練度提升到 '+m.lv,'#7dffe0')}}
function gainXP(v){p.xp+=v;
 while(p.xp>=xpNeed()){p.xp-=xpNeed();p.lv++;p.pts+=3;skInit();setClassButtons();recalc();p.hp=p.max;
  toast('升級到 Lv '+p.lv+'！獲得 3 點屬性點','#7dffe0');S.fx.push({k:'lv',t:0,d:1.2});num(p.x,p.y-34,'LEVEL UP','#7dffe0',true);
  snd('level');
  for(const b of S.bots)if(b.party&&b.cid){b.lv=p.lv;const nb=partyBot(b.cid,0,b.x,b.y);b.max=nb.max;b.atk=nb.atk;b.hp=b.max}}}
function loot(id){id=classItem(id);if(p.bag.includes(id)){gainXP(15);return}
 p.bag.push(id);const it=ITEMS[id];toast('獲得 '+it.n+'（'+RN[it.r]+'）',RAR[it.r]);snd(it.r>1?'rare':'item');
 if(it.r>=1)chat('系統',p.name+' 獲得了 '+it.n,'sys');
 if(!p.eq[it.slot]&&canEquip(id)){p.eq[it.slot]=id;recalc()}}
function usePotion(){if(S.mode!=='play'||p.cd.pot>0)return;
 if(p.pot<=0){toast('沒有藥水了，去道具店買','#ff8a8a');return}
 if(p.hp>=p.max&&p.poison<=0){toast('HP 是滿的','#cfd6e4');return}
 p.pot--;S.potUsed=true;const h=Math.min(POTION.heal,p.max-p.hp);p.hp+=h;p.poison=0;p.cd.pot=1;
 num(p.x,p.y-28,'+'+h,'#7dff9b');S.fx.push({k:'heal',x:p.x,y:p.y,t:0,d:.6});snd('heal')}

/* ---------- 陣營 ---------- */
function allies(){if(S.duel)return S.mode==='play'?[p]:[];const a=S.bots.filter(b=>!b.down);if(S.mode==='play')a.push(p);if(S.decoy&&!S.decoy.down)a.push(S.decoy);return a}
function targets(){const t=S.foes.filter(e=>e.hp>0);if(S.boss&&S.boss.hp>0)t.push(S.boss);return t}
function nearAlly(e,range){const D=S.decoy;if(D&&!D.down&&dist(e,D)<range+80)return D;let best=null,bd=range;for(const a of allies()){const d=dist(e,a);if(d<bd){bd=d;best=a}}return best}
function nearest(range){let best=null,bd=range;for(const e of targets()){const d=dist(p,e)-e.r;if(d<bd){bd=d;best=e}}return best}

function arenaRules(e){if(WD.kind!=='field')return false;const A=WD.arena,d=dist(e,A);
 const push=rr=>{const a=angTo(A,e);e.x=A.x+Math.cos(a)*rr;e.y=A.y+Math.sin(a)*rr};
 if(e===p){if(!S.gate&&d<A.r+30)push(A.r+30);if(S.sealed&&d>A.r-e.r)push(A.r-e.r);if(S.boss&&S.boss.hp>0){const b=S.boss,m=b.r+e.r,bd=dist(e,b);if(bd<m&&bd>0){const a=angTo(b,e);e.x=b.x+Math.cos(a)*m;e.y=b.y+Math.sin(a)*m}}return false}
 if(e.k==='boss'||e.add){if(d>A.r-e.r){push(A.r-e.r);return true}return false}
 if(e.k==='bot'){if(!S.gate&&d<A.r+30)push(A.r+30);else if(S.sealed&&e.party&&d>A.r-e.r)push(A.r-e.r);else if(S.sealed&&!e.party&&d<A.r+30)push(A.r+30);return false}
 if(d<A.r+40)push(A.r+40);return false}

/* ---------- 傷害 ---------- */
function damageFoe(e,raw,dir,kb,src,o){
 if(e.hp<=0)return;if(e.duel){raw=duelHit(e,raw,dir);if(!raw)return}
 const isP=src===p,lk=isP&&e.k==='boss'&&!e.duel?learnHit(e,hitSk):1;raw*=lk;if(lk<1)HIT={...HIT,po:HIT.po*.3};const crit=isP&&((o&&o.crit)||R()<p.crit);
 const v=Math.max(1,Math.round(raw*(crit?1.8:1)*(e.brk>0?1.35:1)*(.9+R()*.2)*(1-(e.armor||0))));
 e.hp-=v;e.flash=.12;const m=e.k==='boss'?(e.type==='vine'?0:e.duel?.45:.12):e.k==='crab'?.5:1;e.kx+=Math.cos(dir)*kb*m;e.ky+=Math.sin(dir)*kb*m;
 if(isP){num(e.x,e.y-e.r-6,v,crit?'#ffd75e':'#ffffff',crit);burst(e.x,e.y,crit?'#ffe27a':'#dff8ff',crit?10:5);S.shake=Math.max(S.shake,crit?7:3);onHit(e,v,crit,dir)}
 else num(e.x,e.y-e.r-6,v,'#9fd0ff',false,true);
 if(isP&&p.rage>0){const h=Math.min(Math.ceil(v*.1),p.max-p.hp);if(h>0)p.hp+=h}
 if(isP&&p.venom>0){e.poison=3;e.ptick=e.ptick||.5}
 if(e.hp<=0){if(e.k==='boss')bossDefeated(e);else killFoe(e,src)}}

function hitArc(x,y,a,range,w,mult,kb,sk){let n=0;
 for(const e of targets()){const d=Math.hypot(e.x-x,e.y-y);if(d-e.r>range)continue;
  const ea=Math.atan2(e.y-y,e.x-x);if(w<6.2&&Math.abs(adiff(a,ea))>w/2&&d>e.r+12)continue;
  hitSk=sk;damageFoe(e,mult*p.atk*atkMul()*mm(sk),ea,kb,p);n++}
 if(n)gainMast(sk,1);return n}

function killFoe(e,src){
 burst(e.x,e.y,'#9fe8ff',20,220);burst(e.x,e.y,'#ffffff',8,160);snd('poof',{x:e.x,y:e.y});
 if(!e.add&&!e.sos&&!S.sealed)S.respawn.push(3+R()*3);
 const mine=src===p||(src&&src.party);if(!mine)return;
 const F=FOES[e.k];if(!e.add&&e.k!=='kaz')S.kills++;p.kc[e.k]=(p.kc[e.k]||0)+1;p.stat.kills++;dprog('kill',1,e.k);dprog('kills',1);
 if(e.k==='kaz'){toast('擊退了 銀狐 Kaz','#f2c66d');chat('kaz','……下次不會這麼簡單。','near')}
 if(p.party.length&&++p.partyKills%8===0)partyBond(1);
 gainXP(src===p?F.xp:Math.round(F.xp*.7));
 S.orbs.push({k:'gold',x:e.x,y:e.y,v:rint(F.gold[0],F.gold[1]),t:0});
 if(R()<.3)S.orbs.push({k:'heal',x:e.x+10,y:e.y+4,t:0});
 if(['rabbit','wolf','snowwolf','vulture','crab','scorp'].includes(e.k)&&R()<.28){addMat('meat',1);toast('獲得 獸肉','#e8b0a0')}
 if(R()<.16)loot(pick(F.drops));
 if(!S.gate&&S.kills>=S.need){S.gate=true;storyOnGate();banner('北方祭壇已開啟','沿著小路往北，挑戰 '+BOSSES[WD.F.boss].n);snd('gate');
  const pb=S.bots.find(b=>b.party);if(pb)say(pb,'祭壇開了，走吧！')}}
function foeStatus(e,dt){if(e.stun>0)e.stun-=dt;if(e.poison>0){e.poison-=dt;e.ptick-=dt;if(e.ptick<=0){e.ptick=.5;const v=Math.max(1,Math.round(p.atk*.3));e.hp-=v;e.flash=.06;num(e.x,e.y-e.r-6,v,'#c58cff',false,true);
  if(e.hp<=0){if(e.k==='boss')bossDefeated(e);else killFoe(e,p)}}}}

function hurtAlly(a,dmg,dir,o){if(a.decoy){if(a.t>.3)decoyPop();return true}return a===p?hurtP(dmg,dir,o||{}):hurtBot(a,dmg,dir)}
function hurtP(dmg,dir,o){
 if(p.act==='roll'&&S.mode==='play'){const pf=p.actD-p.actT<.2;learnDef(1,pf&&!p.pfd);if(pf)perfect()}
 if(p.inv>0||p.act==='roll'||p.act==='exec'||p.act==='duo'||S.mode!=='play')return false;
 if(p.act==='block'){const el=p.actD-p.actT;
  if(el<.22){p.inv=.4;num(p.x,p.y-30,'彈反！','#ffe27a',true);burst(p.x+Math.cos(p.face)*16,p.y+Math.sin(p.face)*16,'#ffe27a',14,200);S.shake=Math.max(S.shake,8);hitstop=.08;snd('parry');
   for(const e of targets())if(dist(e,p)<e.r+110){if(e.k==='boss'){e.t+=.9;e.flash=.2}else{e.stun=1.3;e.st='chase';e.cd=1.3}}p.stat.parries++;learnDef(1,1);parryBonus();return false}
  dmg*=.3;o={}}
 if(p.ward>0)dmg*=.55;dmg=Math.max(1,Math.round(dmg*(1-Math.min(.6,p.def*.015))));
 learnDef(0);if(S.cmb)S.cmb.n=0;p.hp-=dmg;p.inv=.6;S.hurt=.4;S.shake=Math.max(S.shake,10);p.vx=Math.cos(dir)*240;p.vy=Math.sin(dir)*240;
 num(p.x,p.y-26,dmg,'#ff6b6b',false);snd('hurt');
 if(o.slow){if(p.slow<=0)toast('被凍住了，移動變慢','#bfe8ff');p.slow=Math.max(p.slow,o.slow)}
 if(o.poison&&!p.res){if(p.poison<=0)toast('中毒了！喝藥水可以解毒','#c58cff');p.poison=Math.max(p.poison,o.poison)}
 if(p.hp<=0){if(S.duel){p.hp=1;duelEnd(false)}else die()}return true}
function hurtBot(b,dmg,dir){if(b.down)return false;
 const v=Math.round(dmg*(b.cls==='sword'?.7:1));b.hp-=v;b.flash=.12;b.kx+=Math.cos(dir)*160;b.ky+=Math.sin(dir)*160;
 num(b.x,b.y-24,v,'#ffb07a',false,true);
 if(b.hp<=0){b.down=true;burst(b.x,b.y,'#8ff7ea',20,200);
  if(b.party)chat('系統',b.name+' 倒下了，會回到起始之鎮等你','sys');else chat(b.name,'啊…先回城了','near')}
 return true}
function die(){learnEnd(S.boss);p.hp=0;S.mode='dead';S.endT=1.1;p.act=null;burst(p.x,p.y,'#8ff7ea',40,240);burst(p.x,p.y,'#ffffff',20,180)}

function shoot(x,y,a,spd,team,dmg,o){o=o||{};S.shots.push({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,a,team,dmg,r:o.r||5,c:o.c||'#fff',poison:o.poison||0,slow:o.slow||0,life:o.life||1.6,src:o.src||null,k:o.k||'orb',pierce:!!o.pierce,sk:o.sk||null})}

/* ---------- 玩家行動 ---------- */
function pshoot(mult,o){o=o||{};shoot(p.x+Math.cos(p.face)*12,p.y+Math.sin(p.face)*12,p.face,o.spd||720,'a',mult*p.atk*atkMul()*mm(o.sk||'atk'),{src:p,k:'arrow',c:o.c||'#fff3c8',r:o.r||4,life:o.life||.7,pierce:o.pierce,sk:o.sk||'atk'})}
function doAct(a,mx,my){
 if(SLOTK.includes(a)){const id=sidOf(a);if(!id){if(!p.act)toast('這一格還沒有技能','#c9c4d8');return}a=id}
 const C=CLASSES[p.cls].sk;
 if(a==='dg'){if(p.cd.dg>0)return;p.stk=null;p.pfd=0;p.counter=p.counter||0;p.cd.dg=C.dg.cd;
  if(p.cls==='sword'){p.act='block';p.actD=p.actT=.5;snd('guard');return}
  let d=(mx||my)?Math.atan2(my,mx):p.face;if(p.cls==='bow'&&!(mx||my))d=p.face+Math.PI;
  p.act='roll';p.actD=p.actT=p.cls==='dagger'?.22:.3;p.inv=Math.max(p.inv,p.actD+.06);const v=p.cls==='dagger'?620:540;
  p.vx=Math.cos(d)*v;p.vy=Math.sin(d)*v;snd('roll');return}
 p.stk=null;if(a==='atk')return comboAtk(mx,my);if(a[0]==='k')return doSkill(a,mx,my);
 if(p.cls==='great')return doGreat(a,mx,my);
 if(p.cls==='dagger')return doDagger(a,mx,my);
 if(p.cls==='bow')return doBow(a,mx,my);
 if(a==='s1'){
  if(p.cd.s1>0)return;p.cd.s1=5;aim(mx,my);
  p.act='rush';p.actD=p.actT=.26;p.hitset=new Set();
  p.vx=Math.cos(p.face)*780;p.vy=Math.sin(p.face)*780;p.inv=Math.max(p.inv,.2);
  S.fx.push({k:'trail',x:p.x,y:p.y,a:p.face,t:0,d:.4});snd('dash');
 }else if(a==='s2'){
  if(p.cd.s2>0)return;p.cd.s2=8;p.act='spin';p.actD=p.actT=.55;p.tick=0;snd('spin')}}
function doGreat(a,mx,my){
 if(a==='s1'){if(p.cd.s1>0)return;p.cd.s1=6;aim(mx,my);p.act='leap';p.actD=p.actT=.48;p.inv=Math.max(p.inv,.3);snd('leap')}
 else if(a==='s2'){if(p.cd.s2>0)return;p.cd.s2=14;p.rage=6;toast('狂怒！攻擊 +40%','#ff8a5a');burst(p.x,p.y,'#ff8a5a',20,180);snd('rage')}}
function doDagger(a,mx,my){
 if(a==='s1'){if(p.cd.s1>0)return;const t=nearest(260);p.cd.s1=5;
  if(t){const bk=(t.face!=null?t.face:angTo(t,p))+Math.PI;burst(p.x,p.y,'#6a5aa0',12,120);moveC(p,t.x+Math.cos(bk)*(t.r+16)-p.x,t.y+Math.sin(bk)*(t.r+16)-p.y);arenaRules(p);
   p.face=angTo(p,t);HIT={po:16,fin:1};hitSk='s1';damageFoe(t,3.5*p.atk*atkMul()*mm('s1'),p.face,160,p,{crit:true});HIT={po:4,fin:0};gainMast('s1',1);burst(p.x,p.y,'#b9a8ff',14,160);p.act='slash';p.actD=p.actT=.15}
  else{p.act='roll';p.actD=p.actT=.2;p.vx=Math.cos(p.face)*700;p.vy=Math.sin(p.face)*700}
  p.inv=Math.max(p.inv,.3);snd('blink')}
 else if(a==='s2'){if(p.cd.s2>0)return;p.cd.s2=12;p.venom=8;toast('淬毒！攻擊會讓敵人中毒','#c58cff');snd('venom')}}
function doBow(a,mx,my){
 if(a==='s1'){if(p.cd.s1>0)return;p.cd.s1=5;aim(mx,my);p.act='shot';p.actD=p.actT=.35;pshoot(3,{spd:950,pierce:true,r:6,c:'#8ff7ea',life:.8,sk:'s1'});S.fx.push({k:'trail',x:p.x,y:p.y,a:p.face,t:0,d:.3});snd('bow',{fin:1})}
 else if(a==='s2'){if(p.cd.s2>0)return;p.cd.s2=9;const t=aim(mx,my,460);
  const x=t?t.x:p.x+Math.cos(p.face)*220,y=t?t.y:p.y+Math.sin(p.face)*220;S.rains.push({x,y,r:105,t:0,n:0});p.act='shot';p.actD=p.actT=.3;snd('rain')}}
function moveP(dx,dy){moveC(p,dx,dy);arenaRules(p)}

function playerUpdate(dt,mx,my,ml){
 p.inv-=dt;p.comboT-=dt;p.bufT-=dt;for(const k in p.cd)p.cd[k]=Math.max(0,p.cd[k]-dt);
 if(p.rage>0)p.rage-=dt;if(p.venom>0)p.venom-=dt;if(p.slow>0)p.slow-=dt;
 if(p.poison>0){p.poison-=dt;p.ptick-=dt;if(p.ptick<=0){p.ptick=.6;if(p.hp>1){const v=Math.min(3+Math.floor(p.lv/3),p.hp-1);p.hp-=v;num(p.x,p.y-26,v,'#c58cff',false,true)}}}
 if(S.mode!=='play')return;
 if(!p.act&&(p.vx||p.vy)){moveP(p.vx*dt,p.vy*dt);const k=Math.pow(.0005,dt);p.vx*=k;p.vy*=k;if(Math.hypot(p.vx,p.vy)<5)p.vx=p.vy=0}
 if(!p.act){
  p.moving=ml>.05;p.swing=null;
  if(p.moving){p.face=Math.atan2(my,mx);const sp=p.spd*(p.rage>0?1.25:1)*(p.slow>0?.6:1);moveP(mx*sp*dt,my*sp*dt)}
  if(p.bufT>0&&p.buf){const a=p.buf;p.buf=null;p.bufT=0;doAct(a,mx,my)}
 }else{
  p.actT-=dt;const prog=1-p.actT/p.actD;
  /* 出招可以取消：閃避隨時、技能在命中後、下一段在收招尾段 */
  if(p.bufT>0&&p.buf&&(['slash','shot','land'].includes(p.act)||skDone())){const a=p.buf,hit=!p.stk||p.stk.done;if((a==='dg'&&!(p.cd.dg>0))||(hit&&SLOTK.includes(a)&&sidOf(a)&&!(p.cd[sidOf(a)]>0))||(a==='atk'&&hit&&prog>.72)){p.buf=null;p.bufT=0;p.act=null;p.vx=p.vy=0;p.swing=null;doAct(a,mx,my);return}}
  if(p.stk&&!p.stk.done&&(p.act==='slash'||p.act==='shot')){if(p.stk.v)moveP(Math.cos(p.face)*p.stk.v*dt,Math.sin(p.face)*p.stk.v*dt);if(p.actT<=p.stk.left)strikeNow()}
  if(p.act==='slash'){const w=p.stk?p.stk.w:2.1,dir=p.combo%2?-1:1;p.swing=p.face+dir*w/2*(2*prog-1)}
  else if(p.act==='exec')execUpdate(dt,prog);
  else if(p.act==='plunge'){if(!(p.jz>0||p.jv>0))p.actT=0;else if(p.jv>0)moveP(Math.cos(p.face)*150*dt,Math.sin(p.face)*150*dt)}
  else if(p.act==='rush'){p.swing=p.face;moveP(p.vx*dt,p.vy*dt);
   for(const e of targets()){if(!p.hitset.has(e)&&dist(p,e)<e.r+p.r+26){p.hitset.add(e);HIT={po:16,fin:1};hitSk='s1';damageFoe(e,3.1*p.atk*mm('s1'),p.face,220,p);HIT={po:4,fin:0};gainMast('s1',1)}}
   if(R()<.7)S.fx.push({k:'p',x:p.x,y:p.y,vx:0,vy:0,t:0,d:.3,c:'#8ff7ea',s:4,rot:0})}
  else if(p.act==='spin'){p.swing=p.face+prog*TAU*2;const ticks=[0,.2,.4],el=p.actD-p.actT;
   while(p.tick<3&&el>=ticks[p.tick]){HIT={po:7,fin:0};hitArc(p.x,p.y,0,84,TAU,1.3,170,'s2');HIT={po:4,fin:0};S.fx.push({k:'slash',x:p.x,y:p.y,a:p.face,w:TAU,r:80,t:0,d:.22,c:1,dir:1});p.tick++}}
  else if(p.act==='skl')sklUpdate(dt,mx,my,ml);
  else if(p.act==='roll')moveP(p.vx*dt,p.vy*dt);
  else if(p.act==='shot'){p.swing=null;if(ml>.05)moveP(mx*p.spd*.4*dt,my*p.spd*.4*dt)}
  else if(p.act==='leap'){if(p.actT>.12)moveP(Math.cos(p.face)*300*dt,Math.sin(p.face)*300*dt);
   if(p.actT<=0){HIT={po:26,fin:1};hitArc(p.x,p.y,0,112,TAU,3.2,260,'s1');HIT={po:4,fin:0};S.fx.push({k:'slash',x:p.x,y:p.y,a:0,w:TAU,r:110,t:0,d:.3,c:9,dir:1});burst(p.x,p.y,'#c9b08a',26,240);S.shake=Math.max(S.shake,12);snd('slam',{big:1})}}
  if(p.actT<=0){p.act=null;p.stk=null;p.vx=p.vy=0}}}

/* ---------- 怪物 ---------- */
function spawnFoe(k,x,y,o){
 if(x==null){for(let i=0;i<40;i++){const tx=150+R()*1700,ty=760+R()*1100;
   if(Math.hypot(tx-p.x,ty-p.y)<430)continue;if(WD.solids.some(s=>!s.rect&&Math.hypot(s.x-tx,s.y-ty)<s.r+24))continue;x=tx;y=ty;break}
  if(x==null)return}
 const F=FOES[k],sc=k==='kaz'?1+p.lv*.15:1;S.foes.push({k,x,y,r:F.r,hp:Math.round(F.hp*sc),max:Math.round(F.hp*sc),spd:F.spd,dmg:Math.round(F.dmg*(k==='kaz'?1+p.lv*.06:1)),armor:F.armor||0,ranged:!!F.ranged,add:!!(o&&o.add),sos:!!(o&&o.sos),
  face:R()*TAU,st:'roam',t:R()*2,cd:0,flash:0,kx:0,ky:0,wx:x,wy:y,la:0,hitp:false,tgt:null})}

function foeUpdate(e,dt){
 e.flash-=dt;const kd=Math.pow(.001,dt);moveC(e,e.kx*dt,e.ky*dt);e.kx*=kd;e.ky*=kd;
 foeStatus(e,dt);if(e.hp<=0||e.stun>0){arenaRules(e);return}
 const live=S.mode==='play'||S.bots.some(b=>!b.down);
 if(e.st==='roam'){
  e.t-=dt;if(e.t<=0){e.wx=clamp(e.x+(R()-.5)*260,80,WD.size-80);e.wy=clamp(e.y+(R()-.5)*260,700,WD.size-80);e.t=2+R()*2}
  const wa=Math.atan2(e.wy-e.y,e.wx-e.x);if(Math.hypot(e.wx-e.x,e.wy-e.y)>10){e.face=wa;moveC(e,Math.cos(wa)*e.spd*.33*dt,Math.sin(wa)*e.spd*.33*dt)}
  if(live){const t=nearAlly(e,e.add?900:320);if(t){e.tgt=t;e.st='chase'}}
 }else{
  const t=e.tgt;
  if(!t||t.down||(t===p&&S.mode!=='play')){e.st='roam';e.tgt=null}
  else{
   const d=dist(e,t),a=angTo(e,t);
   if(e.st==='chase'){
    e.face=a;e.cd-=dt;
    if(R()<dt*.5){const n=nearAlly(e,400);if(n)e.tgt=n}
    if(e.ranged){if(d>250)moveC(e,Math.cos(a)*e.spd*dt,Math.sin(a)*e.spd*dt);else if(d<120)moveC(e,-Math.cos(a)*e.spd*1.4*dt,-Math.sin(a)*e.spd*1.4*dt);
     if(d<330&&e.cd<=0){e.st='wind';e.t=.55}}
    else{if(e.k==='ink'&&d>170&&e.cd<=0&&R()<dt*1.5){const ba=angTo(t,e)+Math.PI*.8;burst(e.x,e.y,'#2a2040',10,120);e.x=t.x+Math.cos(ba)*70;e.y=t.y+Math.sin(ba)*70;burst(e.x,e.y,'#5a4a8a',10,120)}
     if(d>t.r+e.r+18)moveC(e,Math.cos(a)*e.spd*dt,Math.sin(a)*e.spd*dt);if(d<e.r+t.r+60&&e.cd<=0){e.st='wind';e.t=e.k==='crab'?.6:.42;if(/wolf/.test(e.k))snd('growl',{x:e.x,y:e.y})}}
    if(d>650&&!e.add){e.st='roam';e.tgt=null}
   }else if(e.st==='wind'){e.t-=dt;e.face=a;if(e.t<=0){
     if(e.ranged){const FF=FOES[e.k];shoot(e.x+Math.cos(a)*14,e.y+Math.sin(a)*14,a,FF.shot?340:300,'e',e.dmg,{poison:e.k==='frog'?3.5:0,slow:FF.slow?2:0,c:FF.shot||'#b46cff',r:FF.shot?6:7,life:1.4,k:e.k==='archer'?'arrow':'orb'});e.st='chase';e.cd=1.8+R()*.8;snd('shot',{x:e.x,y:e.y})}
     else{e.st='lunge';e.t=e.k==='crab'?.24:.2;e.la=a;e.hitp=false;snd(/wolf/.test(e.k)?'bark':/slime|frog/.test(e.k)?'squish':'swing',{x:e.x,y:e.y,c:'sword'})}}}
   else if(e.st==='lunge'){e.t-=dt;const v=e.k==='crab'?420:540;moveC(e,Math.cos(e.la)*v*dt,Math.sin(e.la)*v*dt);
    if(!e.hitp)for(const al of allies()){if(dist(e,al)<e.r+al.r+4){hurtAlly(al,e.dmg,e.la,{poison:FOES[e.k].psn||0});e.hitp=true;break}}
    if(e.t<=0){e.st='chase';e.cd=1.2+R()*.7}}
  }}
 arenaRules(e)}

/* ---------- 機器人 ---------- */
function makeBot(o){
 const lv=o.lv,cls=o.cls;
 const b={k:'bot',name:o.name,cls,party:!!o.party,cid:o.cid||null,lv,x:o.x,y:o.y,r:14,slot:o.slot||0,
  max:Math.round((90+lv*16)*(cls==='sword'?1.45:cls==='heal'?.9:1)),atk:Math.round((5+lv*2.2)*(cls==='bow'?1.1:cls==='heal'?.5:1)),
  cloak:o.cloak,hair:o.hair,hs:o.hs||0,face:R()*TAU,t:R()*3,cd:0,hcd:1,flash:0,kx:0,ky:0,wx:o.x,wy:o.y,bubble:null,chatT:4+R()*20,moving:false,swT:0,down:false};
 b.hp=b.max;return b}
function partyBot(cid,i,x,y){const c=COMP[cid],b=makeBot({name:c.n,cls:c.cls,party:true,cid,lv:p.lv,x,y,cloak:c.cloak,hair:c.hair,hs:c.hs,slot:[2.3,3.95][i]||3});
 if(p.partner===cid){b.max=Math.round(b.max*1.2);b.atk=Math.round(b.atk*1.2);b.hp=b.max}return b}
function wanderBot(x,y,lv){const cls=pick(['sword','sword','bow','heal']);return makeBot({name:pick(BOTNAMES),cls,lv,x,y,cloak:pick(BOTCLOAK),hair:pick(BOTHAIR)})}

function botUpdate(b,dt){
 if(b.spec)return specUpdate(b,dt);if(b.asst){if(b.bubble){b.bubble.t-=dt;if(b.bubble.t<=0)b.bubble=null}assistUpdate(b,dt);return}
 b.flash-=dt;b.cd-=dt;b.hcd-=dt;b.swT-=dt;if(b.bubble){b.bubble.t-=dt;if(b.bubble.t<=0)b.bubble=null}
 const kd=Math.pow(.001,dt);if(b.kx||b.ky){moveC(b,b.kx*dt,b.ky*dt);b.kx*=kd;b.ky*=kd}
 b.moving=false;const town=WD.kind==='town';
 b.chatT-=dt;if(b.chatT<=0){b.chatT=town?12+R()*25:20+R()*30;if(!b.party||R()<.4)say(b,pick(WD.village?VILLAGECHAT:town?TOWNCHAT:FIELDCHAT))}
 const goTo=(x,y,sp,stop)=>{const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d>stop){const a=Math.atan2(dy,dx);b.face=a;moveC(b,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt);b.moving=true;arenaRules(b)}return d};
 if(b.invite&&S.mode==='play'){const d=Math.hypot(p.x-b.x,p.y-b.y);if(d>70){const a=Math.atan2(p.y-b.y,p.x-b.x);b.face=a;moveC(b,Math.cos(a)*130*dt,Math.sin(a)*130*dt);b.moving=true}else if(!dlg){b.invite=false;inviteDialog(b)}return}
 const follow=()=>{const d=dist(b,p);if(d>520){b.x=p.x-Math.cos(p.face)*40;b.y=p.y-Math.sin(p.face)*40}
  goTo(p.x+Math.cos(b.slot)*58,p.y+Math.sin(b.slot)*58,d>140?p.spd*1.15:p.spd*.9,14)};
 if(town){if(b.party)follow();else if(WD.fi===0&&!WD.house)townBot(b,dt);else{b.t-=dt;if(b.t<=0){b.wx=180+R()*(WD.size-360);b.wy=360+R()*(WD.size-480);b.t=4+R()*7}goTo(b.wx,b.wy,70,8)}return}
 if(!b.party&&!b.sos&&b.hp<b.max*.3){say(b,'我先回城補給');b.down=true;burst(b.x,b.y,'#8ff7ea',12,120);S.botRespawn.push(25+R()*20);return}
 if(b.cls==='heal'&&b.hcd<=0){let low=null,lr=.8;for(const a of allies()){if(dist(a,b)<280){const r=a.hp/a.max;if(r<lr){lr=r;low=a}}}
  if(low){const h=Math.round(14+b.lv*3.5);low.hp=Math.min(low.max,low.hp+h);num(low.x,low.y-26,'+'+h,'#7dff9b');S.fx.push({k:'heal',x:low.x,y:low.y,t:0,d:.6});b.hcd=2.6;b.swT=.3}}
 if(mateDodge(b,dt))return;
 const anchor=b.party?p:b;let t=null,bd=b.party?340:300;
 for(const e of targets()){const d=dist(anchor,e);if(d<bd){bd=d;t=e}}
 if(t&&S.mode==='play'||t&&!b.party){
  const d=dist(b,t),a=angTo(b,t);b.face=a;
  const want=b.cls==='sword'?t.r+b.r+14:b.cls==='bow'?200:170;
  if(d>want+10)goTo(t.x,t.y,b.party?185:150,want);else if(d<want-70&&b.cls!=='sword')goTo(b.x-Math.cos(a)*60,b.y-Math.sin(a)*60,140,1);
  b.face=a;
  if(b.cd<=0){
   if(b.cls==='sword'&&d<t.r+b.r+30){damageFoe(t,b.atk,a,120,b);S.fx.push({k:'slash',x:b.x,y:b.y,a,w:2,r:44,t:0,d:.18,c:5,dir:1});b.cd=.8;b.swT=.2}
   else if(b.cls==='bow'&&d<380){shoot(b.x,b.y,a,580,'a',b.atk,{src:b,k:'arrow',c:'#f3e2b0',r:4});b.cd=1.1;b.swT=.2}
   else if(b.cls==='heal'&&d<320){shoot(b.x,b.y,a,400,'a',b.atk,{src:b,c:'#bfffd8',r:5});b.cd=1.5}}
 }else if(b.party)follow();
 else{b.t-=dt;if(b.t<=0){b.wx=clamp(b.x+(R()-.5)*500,100,WD.size-100);b.wy=clamp(b.y+(R()-.5)*500,700,WD.size-100);b.t=3+R()*4}goTo(b.wx,b.wy,90,10)}}

/* ---------- BOSS ---------- */
/* 第 2 層起玩家有更多技能，魔王血量跟著補 */
const bossHp=()=>1.5*(WD.fi>=3?1.3:WD.fi===2?1.18:1);
function startBoss(){
 const A=WD.arena,B=BOSSES[WD.F.boss];
 S.sealed=true;S.foes=S.foes.filter(e=>dist(e,A)>A.r+200);S.respawn=[];
 S.boss={k:'boss',type:WD.F.boss,ai:B.ai,dm:B.dm,sp:B.sp||1,psn:B.psn||0,addk:B.add||'frog',n:B.n,x:A.x,y:A.y-70,r:B.r,hp:Math.round(B.hp*bossHp()),max:Math.round(B.hp*bossHp()),st:'intro',t:1.6,wind:1,face:Math.PI/2,flash:0,kx:0,ky:0,ph:1,cdir:0,hitset:new Set(),tgt:p,spots:[]};
 learnInit(S.boss);for(const b of S.bots)if(b.party&&!b.down){b.x=p.x+(R()-.5)*60;b.y=p.y+20}
 banner(B.n,'地面亮紅光時就翻滾閃開');music('boss');S.shake=14;snd('roar',{rock:/golem|statue/.test(WD.F.boss)});
 const pb=S.bots.find(b=>b.party&&!b.down);if(pb)say(pb,'BOSS 來了，小心紅圈！')}

function bossTarget(b){if(S.decoy&&!S.decoy.down){b.tgt=S.decoy;return}const bs=S.bots.filter(x=>x.party&&!x.down);b.tgt=(bs.length&&R()<.3)?pick(bs):p}
function hitAllies(fn,dmg,dir,o){for(const al of allies())if(fn(al))hurtAlly(al,dmg,typeof dir==='function'?dir(al):dir,o)}

function golemUpdate(b,dt){
 b.x+=b.kx*dt;b.y+=b.ky*dt;const k=Math.pow(.002,dt);b.kx*=k;b.ky*=k;
 if(!b.tgt||b.tgt.down||(b.tgt===p&&S.mode!=='play'))bossTarget(b);
 const sp=(b.ph===2?1.35:1)*b.sp,t=b.tgt,a=angTo(b,t),d=dist(b,t),PO={poison:b.psn};
 if(b.ph===1&&b.hp<b.max*.5){b.ph=2;banner(b.n.split(' · ')[1]+' 狂暴化','攻擊變快，還會震地放出衝擊波');S.shake=16;snd('roar',{rock:b.type==='golem'})}
 const go=(st,tt)=>{b.st=st;b.t=b.wind=tt};
 switch(b.st){
  case 'intro':if(b.t<=0)go('walk',.8);break;
  case 'walk':
   b.face+=clamp(adiff(b.face,a),-dt*3,dt*3);
   if(d>95)moveC(b,Math.cos(b.face)*78*sp*dt,Math.sin(b.face)*78*sp*dt);
   if(b.t<=0){bossTarget(b);const r=R(),dd=dist(b,b.tgt);
    if(dd<150&&r<.6)go('swipeW',.65/sp);else if(b.ph===2&&r<.75)go('slamW',.9/sp);else{go('chargeW',.85/sp);b.cdir=angTo(b,learnAim(b,b.tgt))}}
   break;
  case 'swipeW':b.face+=clamp(adiff(b.face,a),-dt*1.2,dt*1.2);
   if(b.t<=0){hitAllies(al=>dist(b,al)<b.r+120+al.r&&Math.abs(adiff(b.face,angTo(b,al)))<1.1,22*b.dm,al=>angTo(b,al),PO);S.shake=Math.max(S.shake,6);snd('swing',{c:'great',fin:1});snd('rumble',{f:80,d:.25});
    S.fx.push({k:'slash',x:b.x,y:b.y,a:b.face,w:2.2,r:140,t:0,d:.25,c:9,dir:1});go('rec',.6)}break;
  case 'chargeW':b.cdir+=clamp(adiff(b.cdir,angTo(b,learnAim(b,t))),-dt*.6,dt*.6);b.face=b.cdir;
   if(b.t<=0){go('charge',.6);b.hitset=new Set();snd('rush')}break;
  case 'charge':{const v=660*sp;b.x+=Math.cos(b.cdir)*v*dt;b.y+=Math.sin(b.cdir)*v*dt;
   for(const al of allies())if(!b.hitset.has(al)&&dist(b,al)<b.r+al.r+6){b.hitset.add(al);hurtAlly(al,26*b.dm,b.cdir,PO)}
   if(b.t<=0)go('rec',.9);break}
  case 'slamW':if(b.t<=0){hitAllies(al=>dist(b,al)<135,30*b.dm,al=>angTo(b,al),PO);S.shake=20;snd('slam',{big:1});burst(b.x,b.y,'#c9b08a',30,260);
    S.rings.push({x:b.x,y:b.y,r:40,hit:new Set()});go('rec',1)}break;
  case 'rec':if(b.t<=0)go('walk',.5+R()*.6);break}
 if(arenaRules(b)&&b.st==='charge'){S.shake=Math.max(S.shake,10);go('rec',1.1)}}

function vineUpdate(b,dt){
 b.kx=b.ky=0;
 if(!b.tgt||b.tgt.down||(b.tgt===p&&S.mode!=='play'))bossTarget(b);
 const sp=b.ph===2?1.3:1,t=b.tgt;b.face+=clamp(adiff(b.face,angTo(b,t)),-dt*1.5,dt*1.5);
 if(b.ph===1&&b.hp<b.max*.5){b.ph=2;banner(b.n.split(' · ')[1]+' 覺醒','攻擊變快，還會灑下'+(b.type==='statue'?'石塵':b.type==='librarian'?'墨霧':'毒霧'));S.shake=16;snd('roar')}
 const go=(st,tt)=>{b.st=st;b.t=b.wind=tt};
 const A=WD.arena;
 switch(b.st){
  case 'intro':if(b.t<=0)go('idle',.8);break;
  case 'idle':if(b.t<=0){bossTarget(b);const r=R(),adds=S.foes.filter(e=>e.add).length;
    if(b.ph===2&&r<.22)go('cloudW',.7/sp);
    else if(r<.45){go('spikesW',.95/sp);const n=b.ph===2?5:3;b.spots=[];const lt=learnAim(b,b.tgt);for(let i=0;i<n;i++){const ang=R()*TAU,rr=i?40+R()*90:0;b.spots.push({x:clamp(lt.x+Math.cos(ang)*rr,A.x-A.r+40,A.x+A.r-40),y:clamp(lt.y+Math.sin(ang)*rr,A.y-A.r+40,A.y+A.r-40),r:54})}}
    else if(r<.8||adds>=3){go('sweepW',.8/sp);b.face=angTo(b,b.tgt)}
    else go('spawnW',.6)}
   break;
  case 'spikesW':if(b.t<=0){for(const s of b.spots){hitAllies(al=>dist(s,al)<s.r+al.r*.5,24*b.dm,al=>angTo(s,al),{poison:b.type==='vine'?3:0});burst(s.x,s.y,'#7bd36a',14,200)}
    S.shake=Math.max(S.shake,8);snd('slam');b.spots=[];go('idle',1/sp)}break;
  case 'sweepW':if(b.t<=0){hitAllies(al=>dist(b,al)<b.r+190+al.r&&Math.abs(adiff(b.face,angTo(b,al)))<1.4,22*b.dm,al=>angTo(b,al));
    S.fx.push({k:'slash',x:b.x,y:b.y,a:b.face,w:2.8,r:220,t:0,d:.3,c:8,dir:1});S.shake=Math.max(S.shake,7);snd('swing',{c:'great',fin:1});go('idle',.9/sp)}break;
  case 'spawnW':if(b.t<=0){for(let i=0;i<2;i++){const ang=b.face+(i?1:-1)*.9;spawnFoe(b.addk,b.x+Math.cos(ang)*90,b.y+Math.sin(ang)*90,{add:true})}
    burst(b.x,b.y,'#9fd36a',16,160);go('idle',1.1)}break;
  case 'cloudW':if(b.t<=0){for(let i=0;i<3;i++){const ang=R()*TAU,rr=R()*(A.r-80);const c=i===0?{x:b.tgt.x,y:b.tgt.y}:{x:A.x+Math.cos(ang)*rr,y:A.y+Math.sin(ang)*rr};S.clouds.push({x:c.x,y:c.y,r:70,t:0,d:6})}
    sfx(220,.5,'sine',.05);go('idle',1)}break}}

function bossDefeated(b){if(b.duel)return duelEnd(true);S.slow=1.1;hitstop=.16;
 if(b.dead)return;b.dead=true;b.hp=0;learnEnd(b,1);const B=BOSSES[b.type],fi=WD.fi,A=WD.arena;
 burst(b.x,b.y,'#ffcf7a',60,320);burst(b.x,b.y,'#ffffff',40,260);S.shake=18;
 snd('win');
 for(const e of S.foes)if(e.add){e.hp=0;burst(e.x,e.y,'#9fe8ff',10,160)}
 S.clouds=[];S.shots=S.shots.filter(s=>s.team!=='e');
 gainXP(B.xp);for(let i=0;i<6;i++)S.orbs.push({k:'gold',x:b.x+(R()-.5)*120,y:b.y+(R()-.5)*120,v:Math.round(B.gold/6),t:0});
 loot(B.drop);
 if(fi>0){if(!p.cleared.includes(fi))p.cleared.push(fi);p.unlocked=Math.max(p.unlocked,Math.min(MAXFLOOR,fi+1))}
 S.sealed=false;S.portal={x:A.x,y:A.y+40};sceneMusic();
 if(fi<0)banner('新手原野 突破！','走進傳送門回晨霧村，向村長報告');
 else banner('第 '+fi+' 層 突破！',fi<MAXFLOOR?'第 '+(fi+1)+' 層已開放，走進傳送門回城':'目前最高層！更多樓層製作中，走進傳送門回城');
 chat('系統',p.name+' 的隊伍擊倒了 '+B.n,'sys');p.stat.bosses++;if(!S.potUsed)p.stat.nopot++;dprog('boss',1);if(p.party.length){partyBond(4);toast('隊友好感 +4','#ff9ac8')}
 storyOnBoss(fi);
 for(const x of S.bots)if(x.party&&!x.down)say(x,pick(['贏了！！','太強了吧','下一層也一起去！']));
 save()}
