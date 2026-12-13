/* 百層浮城：存檔、場景切換、輸入、主迴圈 */
const SKEY='floatingCastle.save.v1';
const ptsDot=$('ptsDot'),potLabel=$('potLabel'),actLabel=$('actLabel');
const btns={atk:$('b-atk'),s1:$('b-s1'),s2:$('b-s2'),dg:$('b-dg'),pot:$('b-pot'),act:$('b-act')};
let worldT=8;

function save(){if(!S||S.mode==='title')return;try{localStorage.setItem(SKEY,JSON.stringify({v:1,lv:p.lv,xp:p.xp,pts:p.pts,base:p.base,eq:p.eq,bag:p.bag,plus:p.plus,mast:p.mast,gold:p.gold,pot:p.pot,unlocked:p.unlocked,cleared:p.cleared,party:p.party,t:Date.now()}))}catch(e){}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');return s&&s.v===1?s:null}catch(e){return null}}
function applySave(s){newChar();for(const k of ['lv','xp','pts','base','eq','bag','plus','mast','gold','pot','unlocked','cleared','party'])if(s[k]!==undefined)p[k]=s[k];
 p.party=(p.party||[]).filter(c=>COMP[c]);p.bag=p.bag.filter(id=>ITEMS[id]);p.max=0;recalc();p.hp=p.max}

function enterScene(fi,title){
 WD=fi===0?makeTown():makeField(fi);
 S={t:0,mode:title?'title':'play',kills:0,need:WD.F?WD.F.need:0,gate:false,sealed:false,boss:null,portal:null,shake:0,hurt:0,banner:null,
  fx:[],nums:[],orbs:[],foes:[],bots:[],shots:[],clouds:[],rings:[],respawn:[],botRespawn:[],toasts:[],endT:0,saveT:30,near:null,shown:false};
 resetActor();p.x=WD.start.x;p.y=WD.start.y;cam.x=p.x;cam.y=p.y;
 if(!title)p.party.forEach((cid,i)=>S.bots.push(partyBot(cid,i,p.x+(i?34:-34),p.y+30)));
 if(fi===0){for(let i=0;i<8;i++)S.bots.push(wanderBot(200+R()*900,400+R()*700,rint(1,14)));
  if(!title){banner('起始之鎮','旅店招募隊友、道具店買藥水，整備好就去北邊的迷宮之門');save()}}
 else{const F=WD.F;for(let i=0;i<7;i++)spawnFoe(pick(F.foes));for(let i=0;i<2;i++)S.bots.push(wanderBot(300+R()*1400,900+R()*900,rint(F.lv,F.lv+4)));
  banner('第 '+fi+' 層 · '+F.n,'擊倒 '+F.need+' 隻怪物，打開北方祭壇')}
 if(!title)show(null)}
function goTown(){enterScene(0)}

function show(id){for(const o of ['title','over'])$(o).classList.toggle('on',o===id);$('pad').classList.toggle('on',!id);$('menuBtn').classList.toggle('on',!id)}

/* ---------- 輸入 ---------- */
function press(a){if(!S||S.mode!=='play'||menuOpen)return;
 if(a==='pot'){usePotion();return}
 if(a==='act'){if(S.near)openMenu(S.near.k==='board'?['board']:[S.near.k]);return}
 p.buf=a;p.bufT=.28}
const keymap={j:'atk',z:'atk',k:'s1',x:'s1',l:'s2',c:'s2',' ':'dg',shift:'dg',q:'pot',e:'act',f:'act'};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(menuOpen){if(k==='escape'||k==='i'||k==='tab'){e.preventDefault();closeMenu()}return}
 if((k==='i'||k==='tab')&&S&&S.mode==='play'){e.preventDefault();openMenu(['stat','eq','sk','party']);return}
 keys[k]=true;if(keymap[k]&&!e.repeat)press(keymap[k]);if(k===' '||k.startsWith('arrow')||k==='tab')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joy=null});
cv.addEventListener('pointerdown',e=>{if(!S||S.mode!=='play'||menuOpen)return;
 if(e.pointerType==='mouse'){press('atk');return}
 if(e.clientX<W*.6&&!joy)joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY}});
const endJoy=e=>{if(joy&&e.pointerId===joy.id)joy=null};
cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);
for(const k in btns)btns[k].addEventListener('pointerdown',e=>{e.preventDefault();press(k)});
$('menuBtn').addEventListener('click',()=>{if(S&&S.mode==='play'&&!menuOpen)openMenu(['stat','eq','sk','party'])});
$('rotSkip').addEventListener('click',()=>$('rot').classList.remove('need'));

function goFull(){try{const el=document.documentElement;if(matchMedia('(pointer:coarse)').matches&&el.requestFullscreen&&!document.fullscreenElement&&!matchMedia('(display-mode: fullscreen)').matches)
 el.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function refreshTitle(){const s=loadSave();$('cont').style.display=s?'':'none';
 $('saveInfo').textContent=s?`存檔：Lv ${s.lv} · 已突破 ${s.cleared.length} 層 · 金幣 ${s.gold}`:'還沒有存檔，按「新的冒險」開始。';
 $('newg').textContent='新的冒險';$('newg').dataset.c=''}
$('cont').addEventListener('click',()=>{const s=loadSave();if(!s)return;initAudio();goFull();applySave(s);enterScene(0);chat('系統','歡迎回來，旅人','sys')});
$('newg').addEventListener('click',()=>{const b=$('newg');if(loadSave()&&!b.dataset.c){b.dataset.c='1';b.textContent='會覆蓋存檔，再按一次確定';return}
 initAudio();goFull();newChar();enterScene(0);chat('系統','歡迎來到百層浮城。先去旅店招募隊友吧','sys')});
$('revive').addEventListener('click',()=>{const lost=Math.floor(p.gold*.3);p.gold-=lost;p.hp=p.max;goTown();toast('掉了 '+lost+' 金幣','#ff8a8a')});

/* ---------- 更新 ---------- */
function update(dt){
 S.t+=dt;S.shake*=Math.pow(.0008,dt);S.hurt=Math.max(0,S.hurt-dt);
 if(S.banner){S.banner.t+=dt;if(S.banner.t>S.banner.d)S.banner=null}
 let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 if(joy){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>8){mx=dx/Math.max(l,50);my=dy/Math.max(l,50)}}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 playerUpdate(dt,mx,my,ml);

 if(WD.kind==='town'){let best=null,bd=75;for(const a of WD.acts){const d=dist(p,a);if(d<bd){bd=d;best=a}}S.near=S.mode==='play'?best:null}
 else{S.near=null;const A=WD.arena;if(S.mode==='play'&&S.gate&&!S.sealed&&!S.boss&&dist(p,A)<A.r-60)startBoss();
  if(S.portal&&S.mode==='play'&&dist(p,S.portal)<38){toast('回到起始之鎮');goTown();return}
  S.saveT-=dt;if(S.saveT<=0){S.saveT=30;save()}}

 for(const e of S.foes)foeUpdate(e,dt);
 for(let i=0;i<S.foes.length;i++)for(let j=i+1;j<S.foes.length;j++){const A=S.foes[i],B=S.foes[j],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy),m=A.r+B.r;if(d<m&&d>0){const o=(m-d)/2;A.x-=dx/d*o;A.y-=dy/d*o;B.x+=dx/d*o;B.y+=dy/d*o}}
 S.foes=S.foes.filter(e=>e.hp>0);
 for(const b of S.bots)botUpdate(b,dt);
 S.bots=S.bots.filter(b=>!b.down||b.party);
 S.respawn=S.respawn.map(t=>t-dt).filter(t=>{if(t<=0){spawnFoe(pick(WD.F.foes));return false}return true});
 S.botRespawn=S.botRespawn.map(t=>t-dt).filter(t=>{if(t<=0){const F=WD.F;const nb=wanderBot(WD.start.x+(R()-.5)*80,WD.start.y-40,rint(F.lv,F.lv+4));S.bots.push(nb);say(nb,'我回來了');return false}return true});
 const B=S.boss;if(B&&B.hp>0&&S.mode==='play'){B.flash-=dt;B.t-=dt;if(B.type==='vine')vineUpdate(B,dt);else golemUpdate(B,dt)}

 for(const s of S.shots){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.team==='e'){for(const al of allies())if(dist(s,al)<al.r+s.r){const hit=hurtAlly(al,s.dmg,s.a,{poison:s.poison});if(hit||al!==p){s.life=0;break}}}
  else for(const e of targets())if(dist(s,e)<e.r+s.r){damageFoe(e,s.dmg,s.a,60,s.src);s.life=0;break}}
 S.shots=S.shots.filter(s=>s.life>0);
 for(const c of S.clouds){c.t+=dt;for(const al of allies())if(dist(c,al)<c.r){if(al===p){if(!p.res&&S.mode==='play'){if(p.poison<=0)toast('吸到毒霧了！','#c58cff');p.poison=Math.max(p.poison,1.5)}}else al.hp-=6*dt}}
 S.clouds=S.clouds.filter(c=>c.t<c.d);
 for(const r of S.rings){r.r+=290*dt;for(const al of allies())if(!r.hit.has(al)&&Math.abs(dist(al,r)-r.r)<16){r.hit.add(al);hurtAlly(al,14,angTo(r,al))}}
 S.rings=S.rings.filter(r=>r.r<380);
 for(const o of S.orbs){o.t+=dt;if(S.mode!=='play')continue;const d=dist(o,p);
  if(o.k==='gold'&&d<90){const a=angTo(o,p);o.x+=Math.cos(a)*420*dt;o.y+=Math.sin(a)*420*dt}
  if(d<28){o.t=99;if(o.k==='gold'){p.gold+=o.v;num(p.x,p.y-30,'+'+o.v+' 金','#f2c66d',false,true);sfx(1200,.06,'square',.02)}
   else{const h=Math.min(18,p.max-p.hp);p.hp+=h;if(h)num(p.x,p.y-26,'+'+h,'#7dff9b')}}}
 S.orbs=S.orbs.filter(o=>o.t<25);
 for(const f of S.fx){f.t+=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.pow(.05,dt);f.vy*=Math.pow(.05,dt);f.rot+=dt*6}}
 S.fx=S.fx.filter(f=>f.t<f.d);
 for(const n of S.nums)n.t+=dt;S.nums=S.nums.filter(n=>n.t<.9);
 for(const t of S.toasts)t.t+=dt;S.toasts=S.toasts.filter(t=>t.t<3.5);
 for(const c of CHAT)c.t+=dt;
 worldT-=dt;if(worldT<=0){worldT=15+R()*25;chat(pick(BOTNAMES),pick(WORLDCHAT),'world')}

 if(S.mode==='dead'){S.endT-=dt;if(S.endT<=0&&!S.shown){S.shown=true;$('overText').textContent=`你被傳送回起始之鎮，會掉 ${Math.floor(p.gold*.3)} 金幣。地面亮紅光時記得翻滾閃開。`;show('over')}}
 const ck=Math.min(1,dt*7),Bo=S.boss&&S.boss.hp>0?S.boss:null,tx=Bo?p.x+(Bo.x-p.x)*.35:p.x,ty=Bo?p.y+(Bo.y-p.y)*.35-40:p.y;cam.x+=(tx-cam.x)*ck;cam.y+=(ty-cam.y)*ck}

function titleUpdate(dt){S.t+=dt;for(const b of S.bots)botUpdate(b,dt);for(const c of CHAT)c.t+=dt;
 cam.x=650+Math.sin(S.t*.15)*260;cam.y=640+Math.cos(S.t*.12)*220}

/* ---------- 主迴圈 ---------- */
try{if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
newChar();enterScene(0,true);refreshTitle();
let last=performance.now();
function loop(now){const dt=clamp((now-last)/1000,0,.033);last=now;
 try{if(S.mode==='title')titleUpdate(dt);else if(menuOpen){}else if(hitstop>0)hitstop-=dt;else update(dt);draw()}catch(err){console.error(err)}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
