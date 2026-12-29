/* 百層浮城：決鬥——對手會格擋、翻滾、反擊、跳砸。血量依玩家實力調整，輸了不扣東西 */
const DUELS={
 rin:{need:5,sty:{g:.5,ro:.1,n:[3,4],dash:1,jump:.8,tw:.38,sp:178},say:['別因為是我就放水。','來吧，讓我看看你進步多少。'],hit:'還不錯嘛！',win:['……輸得很乾脆。下次我會贏回來。','你變強了，我放心多了。'],lose:['站得起來嗎？手給我。再練練，你差一點就贏了。']},
 mika:{need:5,sty:{g:0,ro:.45,n:[3,5],dash:0,jump:0,tw:.42,sp:185},say:['我不會讓你靠近的喔。'],hit:'哇，好快！',win:['被你追到了啦……下次我要站更遠！'],lose:['嘿嘿，我說過我射得很準吧！']},
 kaz:{need:5,tier:1.35,sty:{g:.22,ro:.4,n:[3,5],dash:1.7,jump:.7,tw:.29,sp:222},say:['……拔劍。別浪費我的時間。'],hit:'哼。',win:['……是我輸了。','這種感覺，好久沒有過了。'],lose:['太慢了。想活著爬上去，就再來找我。']}};
const DSTY={sword:{g:.35,ro:.15,n:[2,3],dash:.8,jump:.6,tw:.42,sp:165},great:{g:.15,ro:.05,n:[2,2],dash:.5,jump:1.4,tw:.56,sp:145},dagger:{g:0,ro:.4,n:[3,4],dash:1.3,jump:.4,tw:.32,sp:205},bow:{g:0,ro:.35,n:[2,3],dash:0,jump:0,tw:.46,sp:170}};
const stars=id=>{const w=(p.duel&&p.duel[id]&&p.duel[id].w)||0;return Math.min(5,w)};
function duelMenu(){if(!DLG_OK())return;const adv=duelAdv(),ids=['rin','mika','kaz'].filter(k=>k!=='kaz'||p.rel.kaz>-50);let pickId=null;
 const st=k=>{const n=stars(k);return n?'　'+'★'.repeat(n):''};
 runDialog([{who:'judge',t:p.duel.met?pick(['巨石陣空著。今天想找誰切磋？','點到為止，輸贏都不留怨。要挑戰誰？']):'我是鳴叔，管決鬥的。想切磋就來找我：不傷性命，輸了也不收你一毛錢。要挑戰誰？',ch:[...ids.map(k=>({t:NPCS[k].n+st(k),do:()=>{pickId=k}})),{t:adv.name+'（'+CLASSES[adv.cls].n+' Lv '+adv.lv+'）',do:()=>{pickId='adv'}},{t:'今天先不用',do:()=>{}}]}],()=>{p.duel.met=1;if(!pickId)return;
  if(pickId==='adv')return duelAsk('adv',adv);duelAsk(pickId)})}
const DLG_OK=()=>{p.duel=p.duel&&typeof p.duel==='object'?p.duel:{};return !S.duel};
let advC=null;function duelAdv(){if(!advC||advC.at!==p.lv){const cls=pick(['sword','great','dagger','bow']);advC={at:p.lv,name:pick(BOTNAMES),cls,lv:p.lv+rint(0,2),cloak:pick(CLOAKS),hair:pick(HAIRCOLORS),hs:rint(0,3)}}return advC}
function duelAsk(id,adv){const D=DUELS[id];let go=0;runDialog([D?{who:id,t:pick(D.say),ex:id==='kaz'?'angry':'smile',ch:[{t:'開始決鬥',do:()=>{go=1}},{t:'等我準備一下',do:()=>{}}]}:{who:'judge',t:adv.name+' 接受了挑戰。準備好就過去巨石陣。',ch:[{t:'開始決鬥',do:()=>{go=1}},{t:'等我準備一下',do:()=>{}}]}],()=>{if(go)duelStart(id,adv)})}
function duelStart(id,adv){const D=DUELS[id]||{},c=COMP[id],P=PORT[id]||{},cls=adv?adv.cls:id==='kaz'?'sword':c.cls,tier=(D.tier||(adv?.85:1))+stars(id)*.1,party=[...p.party];
 enterScene(1);const A=WD.arena,look=adv?{cls,cloak:adv.cloak,hair:adv.hair,hs:adv.hs}:{cls,cloak:P.cloak,hair:P.hair,hs:P.hs>4?0:P.hs||0,eye:P.eye,skin:P.skin,scar:P.scar};
 S.foes=[];S.respawn=[];S.botRespawn=[];S.portal=null;S.toasts=[];S.gate=true;S.sealed=true;S.duel={id,adv,name:adv?adv.name:NPCS[id].n,end:0,t:0};p.hp=p.max;p.poison=p.slow=0;p.cd={s1:0,s2:0,k3:0,k4:0,k5:0,k6:0,dg:0,pot:0};p.ward=0;S.zn=[];S.decoy=null;
 p.x=A.x;p.y=A.y+120;p.face=-Math.PI/2;cam.x=A.x;cam.y=A.y;if(window.R3&&R3.ready)R3.yaw=0;
 const hp=Math.round((p.atk*.6+(5+p.lv*2.6)*.4)*92*tier);
 S.boss={k:'boss',type:'duel',ai:'duel',duel:1,id,look,cls,sty:D.sty||DSTY[cls],n:S.duel.name,x:A.x,y:A.y-120,r:16,hp,max:hp,dmg:p.max*.2*tier,st:'intro',t:2.1,wind:2.1,face:Math.PI/2,flash:0,kx:0,ky:0,ph:1,po:0,h:0,sd:1,rx:0,sa:0,gh:0,hitset:new Set(),tgt:p,spots:[]};
 /* 觀眾：隊友和路過的人圍在石陣邊 */
 S.bots=S.bots.filter(b=>b.cid&&b.cid!==id);const spec=S.bots.slice();while(spec.length<6)spec.push(wanderBot(0,0,rint(2,14)));spec.forEach((b,i)=>{const a=-Math.PI/2+(i-(spec.length-1)/2)*.5236+.26;b.spec=1;b.x=A.x+Math.cos(a)*(A.r-20);b.y=A.y+Math.sin(a)*(A.r-20);b.bubble=null;b.chatT=3+R()*6});S.bots=spec;
 lockTo(S.boss);banner(p.name+' 對 '+S.duel.name,'打到對方認輸為止');S.banner.d=2.1;music('boss');snd('gate')}
const SPSAY=['加油！','打得好！','左邊左邊！','好快……','漂亮！','別分心！'];
function specUpdate(b,dt){b.flash-=dt;if(b.bubble){b.bubble.t-=dt;if(b.bubble.t<=0)b.bubble=null}b.face=angTo(b,S.boss||p);b.moving=false;if(b.cheer>0)b.cheer-=dt;b.chatT-=dt;if(b.chatT<=0){b.chatT=6+R()*10;say(b,pick(SPSAY));b.cheer=1.4}}
const crowd=n=>{for(const b of S.bots)if(b.spec&&R()<n)b.cheer=1.2+R()*.6};

/* 對手受擊：格擋、閃避、破防。回傳 0 表示沒打到 */
function duelHit(e,raw,dir){if(e.st==='intro'||e.st==='ko')return 0;if(HIT.ex||e.brk>0)return raw;
 if(e.st==='roll'&&e.wind-e.t<.3){num(e.x,e.y-34,'閃開','#cfd6e4',false,true);return 0}
 if(e.st==='guard'&&Math.abs(adiff(e.face,dir+Math.PI))<1.4){
  if(HIT.fin){e.st='stag';e.t=e.wind=1;num(e.x,e.y-40,'破防！','#ffe27a',true);snd('parry');S.slow=Math.max(S.slow||0,.3);poise(e,18);crowd(.6);return raw*.8}
  e.gh++;snd('guard');burst(e.x+Math.cos(e.face)*16,e.y+Math.sin(e.face)*16,'#c8e6ff',6,140);if(e.gh>=3){e.st='cutW';e.t=e.wind=.24;e.cn=1;e.ci=0;e.ctr=1;num(e.x,e.y-40,'反擊','#ff8a7a',true)}return raw*.1}
 if(HIT.fin&&e.sa<=0&&e.st!=='jump'&&e.st!=='dash'){e.st='stag';e.t=e.wind=.34;e.sa=3.6;e.h=0}
 return raw}
function duelUpdate(b,dt){const Y=b.sty,A=WD.arena,d=dist(b,p),a=angTo(b,p),bow=b.cls==='bow',hot=b.p2?1.25:1;b.rx-=dt;b.sa-=dt;const kd=Math.pow(.002,dt);moveC(b,b.kx*dt,b.ky*dt);b.kx*=kd;b.ky*=kd;b.moving=false;
 const go=(s,t)=>{b.st=s;b.t=b.wind=t},step=(x,y,v)=>{const l=Math.hypot(x,y)||1;moveC(b,x/l*v*dt,y/l*v*dt);b.moving=true},turn=k=>{b.face+=adiff(b.face,a)*Math.min(1,dt*k)};
 const live=S.mode==='play'&&!S.duel.end,hurt=(m,dir)=>{if(live&&hurtP(b.dmg*m,dir,{}))crowd(.35)};
 if(!b.p2&&b.hp<b.max*.5&&b.st!=='stag'){b.p2=1;b.hp=Math.max(1,b.hp);const D=DUELS[b.id];S.duel.say={t:2.2,s:D?D.hit:'認真了！'};snd('rage');burst(b.x,b.y,'#ffb07a',20,200);go('roll',.5);b.ra=a+Math.PI;crowd(.7)}
 if(!live&&b.st!=='ko'){turn(6);return}
 switch(b.st){
  case 'intro':turn(8);if(b.t<=0){go('walk',.5);snd('gate');S.shake=6}break;
  case 'rec':case 'walk':{turn(9);const want=bow?230:92,sd=b.sd;if(d>want+26)step(p.x-b.x,p.y-b.y,Y.sp*hot);else if(d<want-34)step(b.x-p.x,b.y-p.y,Y.sp*.8);else step(-Math.sin(a)*sd,Math.cos(a)*sd,Y.sp*.52);if(R()<dt*.6)b.sd*=-1;
   /* 看到你出手就反應 */
   if(b.rx<=0&&d<(bow?150:118)&&p.stk&&!p.stk.done&&(p.act==='slash')){b.rx=.9;const q=R();if(q<Y.g){go('guard',.75+R()*.5);b.gh=0;break}if(q<Y.g+Y.ro){go('roll',.46);b.ra=a+Math.PI+(R()-.5)*1.6;break}}
   if(b.t>0)break;
   if(bow){if(d<120&&R()<.6){go('roll',.46);b.ra=a+Math.PI+(R()-.5)*1.2}else{go('shotW',Y.tw/hot);b.cn=rint(...Y.n);b.ci=0}break}
   const w=[['cut',d<200?2.2:.3],['dash',d>110?Y.dash*1.6:Y.dash*.25],['jump',d>90&&d<330?Y.jump:.1],['guard',d<160?Y.g*.6:0]];let s=R()*w.reduce((x,q)=>x+q[1],0),k=w[0][0];for(const [n,v] of w){if((s-=v)<=0){k=n;break}}
   if(k==='cut'){if(d>125){b.t=.12;step(p.x-b.x,p.y-b.y,Y.sp*1.5*hot);break}go('cutW',Y.tw/hot);b.cn=rint(...Y.n)+(b.p2?1:0);b.ci=0;b.ctr=0}
   else if(k==='dash')go('dashW',.5/hot);else if(k==='jump'){go('jumpW',.34);}else{go('guard',.9+R()*.5);b.gh=0}break}
  case 'cutW':if(b.t>.1)turn(b.ci?7:11);if(b.t<=0){const f=b.face,last=b.ci>=b.cn-1;snd('swing',{x:b.x,y:b.y,c:b.cls,fin:last});S.fx.push({k:'slash',x:b.x,y:b.y,a:f,w:2,r:last?86:74,t:0,d:.2,c:7,dir:b.ci%2?-1:1});if(d<(last?92:80)+p.r&&Math.abs(adiff(f,a))<1.15)hurt(b.ctr?1.2:last?1.25:.8,f);b.kx+=Math.cos(f)*210;b.ky+=Math.sin(f)*210;b.ci++;go('cut',.16)}break;
  case 'cut':if(b.t<=0){if(b.ci<b.cn)go('cutW',(Y.tw*.62)/hot);else go('rest',(b.cls==='great'?.85:.62)/hot)}break;
  case 'rest':if(b.t<=0)go('walk',.35+R()*.55);break;
  case 'dashW':turn(b.t>.14?10:0);if(b.t<=0){go('dash',.3);b.hitset.clear();snd('dash',{x:b.x,y:b.y})}break;
  case 'dash':moveC(b,Math.cos(b.face)*820*dt,Math.sin(b.face)*820*dt);if(R()<.7)S.fx.push({k:'trail',x:b.x,y:b.y,a:b.face,t:0,d:.22});if(d<b.r+p.r+20&&!b.hitset.has(p)){b.hitset.add(p);hurt(1.15,b.face)}if(b.t<=0)go('rest',.6/hot);break;
  case 'jumpW':turn(10);if(b.t<=0){go('jump',.72);const L=Math.min(d,300);b.jx=b.x+Math.cos(a)*L;b.jy=b.y+Math.sin(a)*L;b.x0=b.x;b.y0=b.y;snd('leap',{x:b.x,y:b.y})}break;
  case 'jump':{const q=clamp(1-b.t/b.wind,0,1),e=Math.min(1,q/.86);b.x=b.x0+(b.jx-b.x0)*e;b.y=b.y0+(b.jy-b.y0)*e;b.h=Math.sin(Math.min(1,e)*Math.PI)*3;if(b.t<=0){b.h=0;S.shake=Math.max(S.shake,11);snd('slam',{big:b.cls==='great'});burst(b.x,b.y,'#c9b08a',18,220);S.fx.push({k:'slash',x:b.x,y:b.y,a:0,w:TAU,r:92,t:0,d:.28,c:7,dir:1});if(d<92+p.r&&p.jz<.6)hurt(1.45,a);go('rest',.8/hot)}break}
  case 'shotW':turn(12);if(b.t<=0){const last=b.ci>=b.cn-1;for(const o of last?[-.24,-.12,0,.12,.24]:[0])shoot(b.x,b.y,b.face+o,last?470:560,'e',b.dmg*(last?.9:.7),{k:'arrow',c:'#ffb0a0',r:6,src:b});snd('bow',{fin:last});b.ci++;if(b.ci<b.cn)go('shotW',Y.tw*.6/hot);else go('rest',.7/hot)}break;
  case 'guard':turn(9);if(b.t<=0)go(R()<.45&&!bow?'cutW':'walk',.3),b.cn=2,b.ci=0,b.ctr=0;break;
  case 'roll':moveC(b,Math.cos(b.ra)*(b.t>.12?430:160)*dt,Math.sin(b.ra)*(b.t>.12?430:160)*dt);if(b.t<=0)go('walk',R()<.4?.05:.4);break;
  case 'stag':b.h=0;if(b.t<=0){if(b.wind<.5&&R()<.6){if(R()<.5&&!bow){go('cutW',Y.tw*.8/hot);b.cn=2;b.ci=0;b.ctr=0}else{go('roll',.4);b.ra=a+Math.PI+(R()-.5)*1.8}}else go('walk',.2)}break}
 {const q=dist(b,A);if(q>A.r-34){const k=angTo(A,b);b.x=A.x+Math.cos(k)*(A.r-34);b.y=A.y+Math.sin(k)*(A.r-34)}}
 if(b.st!=='jump'&&b.st!=='dash'&&p.jz<1){const m=b.r+p.r,q=dist(b,p);if(q<m){const k=q?angTo(p,b):0;b.x=p.x+Math.cos(k)*m;b.y=p.y+Math.sin(k)*m}}}
function duelEnd(win){const D=S.duel,b=S.boss;if(D.end)return;D.end=1;D.win=win;D.t=0;S.shots=[];p.poison=p.slow=0;p.hp=Math.max(1,p.hp);b.hp=Math.max(1,b.hp);b.h=0;S.lock=null;S.slow=.9;hitstop=.14;S.cine=win?1.3:0;p.buf=null;if(!win){p.act=null;p.stk=null;p.vx=p.vy=0;S.cmb&&(S.cmb.n=0)}b.brk=0;b.st=win?'ko':'cheer';b.t=99;p.inv=99;crowd(1);snd(win?'win':'hurt');banner(win?'你贏了':S.duel.name+' 獲勝',win?'對方認輸了':'差一點，再來一次');S.banner.d=2.4;music('town')}
function duelTick(rt){const D=S.duel;if(!D)return;if(D.say&&(D.say.t-=rt)<=0)D.say=null;if(!D.end||D.done)return;D.t+=rt;p.inv=9;if(D.t<2.3)return;D.done=1;
 const id=D.id,L=DUELS[id],rec=p.duel[id==='adv'?'adv':id]||(p.duel[id]={w:0,l:0,d:''}),day=new Date().toISOString().slice(0,10),fresh=rec.d!==day,first=!rec.w&&D.win;D.win?rec.w++:rec.l++;let msg='';
 if(D.win){p.stat.duels=(p.stat.duels||0)+1;const g=Math.round((60+p.lv*18)*(first?3:fresh?1.5:.4));p.gold+=g;msg='獲得 '+g+' 金幣'+(first?'、藥水 ×3':'');if(first)p.pot+=3;if(fresh)rec.d=day;gainXP(Math.round((20+p.lv*8)*(fresh?1:.3)))}
 const t=pick(D.win?L?L.win:['你好強！下次教我幾招吧。']:L?L.lose:['哈哈，運氣好而已啦。']);
 const back=()=>{enterScene(0);p.inv=0;const j=WD.acts.find(q=>q.npc==='judge');if(j){p.x=j.x;p.y=j.y+52;cam.x=p.x;cam.y=p.y}if(L&&fresh)addAff(id,D.win?5:3);if(msg)toast(msg,'#f2c66d');save()};
 runDialog([L?{who:id,t,ex:D.win&&id!=='mika'?'':'smile'}:{who:'judge',t:D.name+'：「'+t+'」'}],back)}
function duelHud(){const D=S.duel;if(!D)return;const b=S.boss;if(D.say&&window.R3&&R3.active&&R3.talkAt)R3.talkAt(D.say,b)}
