/* 百層浮城：存檔、場景切換、輸入、主迴圈 */
const SKEY='floatingCastle.save.v1';
const ptsDot=$('ptsDot'),potLabel=$('potLabel'),actLabel=$('actLabel');
const btns={atk:$('b-atk'),s1:$('b-s1'),s2:$('b-s2'),s3:$('b-s3'),s4:$('b-s4'),dg:$('b-dg'),pot:$('b-pot'),jump:$('b-jp'),act:$('b-act'),lock:$('b-lk'),sw:$('b-sw')};
let worldT=8;
const SAVEKEYS=['slots','skNew','learn','tipLn','tipFe','tipLd','tut','bond','duel','name','cls','look','lv','xp','pts','base','eq','bag','plus','mast','gold','pot','unlocked','cleared','party','story','rel','partner','gifts','pending','partyKills','kc','kcBase','side','seen','flags','seenT','stat','ach','title','daily','mats','foods','seeds','furn','home','garden','buff','pendCard','roster','reqKill'];

function save(){if(!S||S.mode==='title'||!p.cls)return;try{const o={v:2,t:Date.now()};for(const k of SAVEKEYS)o[k]=p[k];localStorage.setItem(SKEY,JSON.stringify(o))}catch(e){}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');return s&&(s.v===1||s.v===2)?s:null}catch(e){return null}}
function applySave(s){
 newChar({cls:s.cls||'sword',name:s.name,look:s.look});
 for(const k of SAVEKEYS)if(s[k]!==undefined&&s[k]!==null)p[k]=s[k];
 if(s.v===1){p.story=Math.min(7,5+(s.cleared||[]).length);p.unlocked=Math.max(1,s.unlocked||1);p.rel={...REL0,rin:15}}
 p.rel={...REL0,...p.rel};p.duel=p.duel&&typeof p.duel==='object'?p.duel:{};p.bond=Number.isFinite(p.bond)?p.bond:0;if(s.tut===undefined)p.tut=(s.lv||1)>2||(s.story||0)>1?99:0;p.kc=p.kc||{};p.kcBase=p.kcBase||{};p.side={rin:0,mika:0,dou:0,...(p.side||{})};p.seen=p.seen||[];p.flags=p.flags||{};p.seenT=p.seenT||[];p.stat={kills:0,bosses:0,parries:0,sos:0,invites:0,dailies:0,nopot:0,...(p.stat||{})};p.ach=p.ach||[];lifeInit();p.gifts={flower:0,sweet:0,tea:0,...p.gifts};p.talked={};
 p.party=(p.party||[]).filter(c=>COMP[c]);p.bag=p.bag.filter(id=>ITEMS[id]);p.max=0;recalc();p.hp=p.max}

function enterScene(id,title){
 const oldBots=S&&S.mode!=='title'?S.bots:null;
 WD=id===0?makeTown():id===-1?makeVillage():id===-3?makeHouse():makeField(id);
 S={t:0,mode:title?'title':'play',kills:0,need:WD.F?WD.F.need:0,gate:false,sealed:false,boss:null,portal:null,shake:0,hurt:0,banner:null,
  fx:[],nums:[],orbs:[],foes:[],bots:[],shots:[],clouds:[],rings:[],rains:[],respawn:[],botRespawn:[],toasts:[],endT:0,saveT:30,near:null,shown:false};
 resetActor();p.x=WD.start.x;p.y=WD.start.y;cam.x=p.x;cam.y=p.y;
 if(!title){partTemps(oldBots);dailyGen();p.party.forEach((cid,i)=>S.bots.push(partyBot(cid,i,p.x+(i?34:-34),p.y+30)));recalc()}
 if(WD.kind==='town'){
  p.talked={};
  const n=WD.house?0:WD.village?4:5;for(let i=0;i<n;i++)S.bots.push(wanderBot(200+R()*(WD.size-400),300+R()*(WD.size-500),WD.village?rint(1,4):rint(2,14)));
  if(id===0&&p.story>=5)WD.acts.push({k:'judge',n:'鳴叔',x:850,y:905,npc:'judge'});
  if(id===0&&p.story>=5&&p.rel.kaz>-50)WD.acts.push({k:'kaz',n:'銀狐 Kaz',x:880,y:400,npc:'kaz'});
  if(id===0&&(fl('tao')==='helped'||fl('tao')==='bandage'))WD.acts.push({k:'tao',n:'阿陶',x:430,y:800,npc:'tao'});
  lifeSpawn();
  if(id===0&&fl('he')==='left'&&!fl('heNews')){p.flags.heNews=1;chat('系統','霧沼濕地又有一名冒險者失聯了','sys')}
  if(WD.house&&p.partner&&!p.party.includes(p.partner)&&COMP[p.partner]){const c=COMP[p.partner],b=makeBot({name:c.n,cls:c.cls,lv:p.lv,x:260,y:300,cloak:c.cloak,hair:c.hair,hs:c.hs});b.home=true;S.bots.push(b);setTimeout(()=>say(b,'歡迎回家。'),600)}
  if(!title){banner(id===0?'起始之鎮':id===-3?'你的小屋':'晨霧村',id===0?'旅店招募隊友、道具店買藥水，整備好就去北邊的迷宮之門':id===-3?'舒適度 '+comfort()+'。床可以休息存檔，爐灶可以料理':'浮城最底層的小村子');save();
   if(p.pending&&id===0){const k=p.pending;p.pending=null;setTimeout(()=>runDialog(DLG[k],()=>runDialog(pendingCards())),400)}
   else if(p.pendCard&&id===0)setTimeout(()=>runDialog(pendingCards()),400)}}
 else{const F=WD.F;for(let i=0;i<7;i++)spawnFoe(pick(F.foes));for(let i=0;i<2;i++)S.bots.push(wanderBot(300+R()*1400,900+R()*900,rint(F.lv,F.lv+4)));
  banner((id>0?'第 '+id+' 層 · ':'')+F.n,'擊倒 '+F.need+' 隻怪物，打開北方祭壇');
  if(id>0&&p.rel.kaz<=-50&&R()<.45){spawnFoe('kaz');chat('kaz','又是你。這次別想活著回去。','near')}
  if(id>=3&&!p.seen.includes(id)&&DLG['floor'+id+'_enter']){p.seen.push(id);setTimeout(()=>runDialog(DLG['floor'+id+'_enter']),300)}
  if(id>=3&&fl('he')==='helped'&&R()<.5){const h=makeBot({name:'小禾',cls:'bow',lv:p.lv,x:p.x-60,y:p.y,cloak:'#5a7a5a',hair:'#2f5a3a'});S.bots.push(h);say(h,'上次謝啦！這次換我幫你！')}
  else if(id>0&&p.rel.kaz>=40&&R()<.45){const k=makeBot({name:'銀狐 Kaz',cls:'sword',lv:p.lv+2,x:p.x+60,y:p.y,cloak:'#9aa3b5',hair:'#d8d8e0',hs:3});S.bots.push(k);say(k,'……我也來。別誤會。')}}
 if(!title){show(null);setClassButtons();sceneMusic()}}
function sceneMusic(){if(!WD||!S||S.mode==='title')return;music(WD.village?'village':WD.kind==='town'?'town':S.boss&&S.boss.hp>0?'boss':WD.F.ink?'ink':'field')}
function goTown(){enterScene(0)}
function goHome(){enterScene(WD?WD.home:0)}

function show(id){for(const o of ['title','over'])$(o).classList.toggle('on',o===id);$('pad').classList.toggle('on',!id);$('menuBtn').classList.toggle('on',!id)}
function setClassButtons(){skInit();const C=CLASSES[p.cls].sk;SLOTK.forEach((a,i)=>{const k=p.slots[i],b=btns[a];b.firstElementChild.textContent=k?C[k].n.slice(0,2):'－';b.classList.toggle('no',!k);b.dataset.k=i+1});btns.dg.firstElementChild.textContent=C.dg.n.slice(0,2);
 btns.atk.firstElementChild.textContent=p.cls==='bow'?'射擊':'攻擊'}

/* ---------- 輸入 ---------- */
const paused=()=>menuOpen||!!dlg||creating||mapOpen||optOpen||hubOpen;
function rest(){p.talked={};p.hp=p.max;p.poison=0;for(const x of S.bots)if(x.party){x.hp=x.max;x.down=false}save();toast('休息完畢，HP 全滿，已存檔','#7dff9b');sfx(660,.4,'sine',.05)}
function interact(a){
 if(a.npc)return talkNPC(a.npc);
 if(a.k==='fish')return startFish(a);
 if(a.k==='gather')return gather(a);
 if(a.k==='plot')return plotAct(a);
 if(a.k==='bed')return homeRest();
 if(a.k==='stove')return openMenu(['cook','bag']);
 if(a.k==='door')return enterScene(-1);
 if(a.k==='furn')return pickupFurn(a);
 if(a.k==='road_n'){if(p.story<4){runDialog([{who:'elder',t:'鎮上的迷宮現在還不是你能進去的地方。不過去逛逛、認識其他旅人倒是可以。',ch:[{t:'去起始之鎮逛逛',do:()=>setTimeout(()=>enterScene(0),30)},{t:'先留在村裡'}]}]);return}return enterScene(0)}
 if(a.k==='gate'&&p.story<4){toast('先完成晨霧村的主線，才能進入迷宮','#ffd36b');return}
 if(a.k==='road_s')return enterScene(-2);
 if(a.k==='road_v')return enterScene(-1);
 if(a.k==='home')return enterScene(-3);
 if(a.k==='inn')return openMenu(['inn','cook']);
 if(a.k==='board')return openMenu(p.story>=14?['req','daily','board']:['daily','board']);
 openMenu([a.k])}
function press(a){if(!S||S.mode!=='play'||paused())return;
 if(a==='jump'){jump();return}
 if(a==='lock'){lockKey();return}
 if(a==='sw'){swKey();return}
 if(a==='pot'){usePotion();return}
 if(a==='act'){if(S.fish)return fishPress();if(S.placing)return placeFurn();if(S.near)interact(S.near);return}
 p.buf=a;p.bufT=.32}
/* 用實體鍵位判斷，中文輸入法開著也能操作 */
const keyOf=e=>{const c=e.code||'',m=/^(?:Key|Digit|Numpad)([A-Z0-9])$/.exec(c);return m?m[1].toLowerCase():c==='Space'?' ':(e.key||'').toLowerCase()};
addEventListener('pointerdown',()=>{try{window.focus()}catch(e){}},true);
addEventListener('keydown',e=>{if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(e.ctrlKey||e.metaKey||e.altKey)return;const k=keyOf(e);
 if(waitKey){e.preventDefault();bindKey(k);return}
 if(optOpen){if(k==='escape'){e.preventDefault();closeOpt()}return}
 if(creating)return;
 const a=actOf(k);
 if(dlg){const L=dlg.lines[dlg.i];if(L&&L.ch&&!typer&&L.ch[+k-1]){e.preventDefault();pickChoice(+k-1);return}if([' ','enter'].includes(k)||['atk','act','jump'].includes(a)){e.preventDefault();nextLine()}return}
 if(mapOpen){if(k==='escape'||a==='map'){e.preventDefault();closeMap()}return}
 if(menuOpen){if(k==='escape'){e.preventDefault();backMenu()}else if(a==='menu'){e.preventDefault();closeMenu()}return}
 if(hubOpen){if(hubKey(k,a))e.preventDefault();return}
 if(k==='escape'){e.preventDefault();if(S&&S.mode==='play'&&S.placing){S.placing=null;return}openOpt();return}
 if(!S||S.mode!=='play')return;
 if(a==='map'){if(!e.repeat)openMap();return}
 if(a==='menu'){e.preventDefault();openHub();return}
 if(k==='enter'&&NET.open()){e.preventDefault();return}
 if(k==='g'&&!a&&!e.repeat&&window.R3&&R3.active){R3.gfx();return}
 keys[k]=true;if(a&&!['up','down','left','right'].includes(a)&&!e.repeat)press(a);if(k===' '||k.startsWith('arrow')||k==='tab')e.preventDefault()});
addEventListener('keyup',e=>{keys[keyOf(e)]=false;keys[(e.key||'').toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joy=null;look=null});
let look=null; // 轉鏡頭：手機右半邊拖曳、滑鼠右鍵拖曳
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(window.R3&&R3.active)R3.wheel(e.deltaY)},{passive:true});
cv.addEventListener('pointerdown',e=>{if(!S||S.mode!=='play'||paused())return;
 if(e.button!==2&&miniHit(e.clientX,e.clientY)){openMap();return}
 if(e.pointerType==='mouse'){if(e.button===2){look={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)}else if(e.button===1){e.preventDefault();press('lock')}else press('atk');return}
 if((e.clientX>=W*.5||joy)&&!look){look={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 if(e.clientX<W*.5&&!joy)joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(look&&e.pointerId===look.id){if(window.R3&&R3.active)R3.turn(e.clientX-look.x,e.clientY-look.y);look.x=e.clientX;look.y=e.clientY;return}if(joy&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY}});
const endJoy=e=>{if(look&&e.pointerId===look.id)look=null;if(joy&&e.pointerId===joy.id)joy=null};
cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);
for(const k in btns)btns[k].addEventListener('pointerdown',e=>{e.preventDefault();press(k)});
$('menuBtn').addEventListener('click',()=>{if(S&&S.mode==='play'&&!paused()){if(S.placing){S.placing=null;toast('取消擺放','#9aa6bd');return}openHub()}});
$('rotSkip').addEventListener('click',()=>$('rot').classList.remove('need'));

function goFull(){try{const el=document.documentElement;if(matchMedia('(pointer:coarse)').matches&&el.requestFullscreen&&!document.fullscreenElement&&!matchMedia('(display-mode: fullscreen)').matches)
 el.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function refreshTitle(){const s=loadSave();$('cont').style.display=s?'':'none';
 $('saveInfo').textContent=s?`存檔：${s.name||'旅人'} · ${CLASSES[s.cls||'sword'].n} Lv ${s.lv} · 已突破 ${s.cleared.length} 層`:'還沒有存檔，按「新的冒險」建立角色。';
 $('newg').textContent='新的冒險';$('newg').dataset.c=''}
$('cont').addEventListener('click',()=>{const s=loadSave();if(!s)return;initAudio();goFull();applySave(s);enterScene(p.story<4?-1:0);chat('系統','歡迎回來，'+p.name,'sys')});
$('newg').addEventListener('click',()=>{const b=$('newg');if(loadSave()&&!b.dataset.c){b.dataset.c='1';b.textContent='會覆蓋存檔，再按一次確定';return}openCreate()});
$('revive').addEventListener('click',()=>{const lost=Math.floor(p.gold*.3);p.gold-=lost;p.hp=p.max;goHome();toast('掉了 '+lost+' 金幣','#ff8a8a')});

/* ---------- 更新 ---------- */
function update(dt){
 const rt=dt;if(S.slow>0){S.slow-=dt;dt*=.24}S.t+=dt;S.shake*=Math.pow(.0008,dt);S.hurt=Math.max(0,S.hurt-dt);
 if(S.banner){S.banner.t+=dt;if(S.banner.t>S.banner.d)S.banner=null}
 let mx=heldA('right')-heldA('left'),my=heldA('down')-heldA('up');
 if(joy){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>8){mx=dx/Math.max(l,50);my=dy/Math.max(l,50)}}
 if(PAD.x||PAD.y){mx=PAD.x;my=PAD.y}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 if(window.R3&&R3.active)[mx,my]=R3.rot(mx,my);
 playerUpdate(rt,mx,my,ml);sklTick(rt);jumpUpdate(rt);combatTick(rt);if(p.emote&&(ml>.1||p.act))p.emote=null;
 checkTriggers();if(dlg)return;liveUpdate(dt);

 {let best=null,bd=75;for(const a of lifeNearList()){const d=dist(p,a);if(d<bd){bd=d;best=a}}S.near=S.mode==='play'&&!S.fish?best:null}
 fishUpdate(dt,ml);buffTick(dt);
 if(WD.kind==='field'){const A=WD.arena;if(S.mode==='play'&&S.gate&&!S.sealed&&!S.boss&&dist(p,A)<A.r-60)startBoss();
  if(S.portal&&!S.portal.ok&&dist(p,S.portal)>60)S.portal.ok=1;
  if(S.portal&&S.portal.ok&&S.mode==='play'&&dist(p,S.portal)<38){toast(WD.home===-1?'回到晨霧村':'回到起始之鎮');goHome();return}
  S.saveT-=dt;if(S.saveT<=0){S.saveT=30;save()}}

 for(const e of S.foes)foeUpdate(e,dt);
 for(let i=0;i<S.foes.length;i++)for(let j=i+1;j<S.foes.length;j++){const A=S.foes[i],B=S.foes[j],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy),m=A.r+B.r;if(d<m&&d>0){const o=(m-d)/2;A.x-=dx/d*o;A.y-=dy/d*o;B.x+=dx/d*o;B.y+=dy/d*o}}
 S.foes=S.foes.filter(e=>e.hp>0);
 for(const b of S.bots)botUpdate(b,dt);if(WD.folk)townTick(dt);
 S.bots=S.bots.filter(b=>!b.down||b.party);
 S.respawn=S.respawn.map(t=>t-dt).filter(t=>{if(t<=0){spawnFoe(pick(WD.F.foes));return false}return true});
 S.botRespawn=S.botRespawn.map(t=>t-dt).filter(t=>{if(t<=0){const F=WD.F;const nb=wanderBot(WD.start.x+(R()-.5)*80,WD.start.y-40,rint(F.lv,F.lv+4));S.bots.push(nb);say(nb,'我回來了');return false}return true});
 const B=S.boss;if(B&&B.hp>0&&S.mode==='play'){B.flash-=dt;B.t-=dt;foeStatus(B,dt);if(B.hp>0&&!brokenTick(B,dt)){if(B.duel)duelUpdate(B,dt);else if(B.ai==='vine')vineUpdate(B,dt);else golemUpdate(B,dt);learnTick(B,dt)}}

 for(const s of S.shots){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.team==='e'){for(const al of allies())if(dist(s,al)<al.r+s.r){const hit=hurtAlly(al,s.dmg,s.a,{poison:s.poison,slow:s.slow});if(hit||al!==p){s.life=0;break}}}
  else for(const e of targets()){if(s.hits&&s.hits.has(e))continue;if(dist(s,e)<e.r+s.r){{HIT={po:s.po||(s.sk==='s1'?14:4),fin:s.fin||(s.sk==='s1'?1:0)};hitSk=s.sk||'atk';damageFoe(e,s.dmg,s.a,s.src===p?90:60,s.src);HIT={po:4,fin:0}}if(s.fz&&e.hp>0)freeze(e,s.fz);if(s.src===p&&s.sk)gainMast(s.sk,1);
   if(s.pierce){(s.hits=s.hits||new Set()).add(e)}else{s.life=0;break}}}}
 S.shots=S.shots.filter(s=>s.life>0);
 for(const r of S.rains){r.t+=dt;if(r.t>=r.n*.28){r.n++;let hit=0;for(const e of targets())if(dist(e,r)<r.r+e.r){hitSk='s2';damageFoe(e,1.1*p.atk*atkMul()*mm('s2'),angTo(r,e),60,p);hit++}if(hit)gainMast('s2',1);sfx(500,.06,'triangle',.02)}}
 S.rains=S.rains.filter(r=>r.n<3);
 for(const c of S.clouds){c.t+=dt;for(const al of allies())if(dist(c,al)<c.r){if(al===p){if(!p.res&&S.mode==='play'){if(p.poison<=0)toast('吸到毒霧了！','#c58cff');p.poison=Math.max(p.poison,1.5)}}else al.hp-=6*dt}}
 S.clouds=S.clouds.filter(c=>c.t<c.d);
 for(const r of S.rings){r.r+=290*dt;for(const al of allies())if(!r.hit.has(al)&&Math.abs(dist(al,r)-r.r)<16&&!(al===p&&p.jz>.3)){r.hit.add(al);hurtAlly(al,14,angTo(r,al))}}
 S.rings=S.rings.filter(r=>r.r<380);
 for(const o of S.orbs){o.t+=dt;if(S.mode!=='play')continue;const d=dist(o,p);
  if(o.k==='gold'&&d<90){const a=angTo(o,p);o.x+=Math.cos(a)*420*dt;o.y+=Math.sin(a)*420*dt}
  if(d<28){o.t=99;if(o.k==='gold'){p.gold+=o.v;dprog('gold',o.v);num(p.x,p.y-30,'+'+o.v+' 金','#f2c66d',false,true);snd('coin')}
   else{const h=Math.min(18,p.max-p.hp);p.hp+=h;if(h)num(p.x,p.y-26,'+'+h,'#7dff9b')}}}
 S.orbs=S.orbs.filter(o=>o.t<25);
 for(const f of S.fx){f.t+=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.pow(.05,dt);f.vy*=Math.pow(.05,dt);f.rot+=dt*6}}
 S.fx=S.fx.filter(f=>f.t<f.d);
 for(const n of S.nums)n.t+=dt;S.nums=S.nums.filter(n=>n.t<.9);
 for(const t of S.toasts)t.t+=dt;S.toasts=S.toasts.filter(t=>t.t<3.5);
 for(const c of CHAT)c.t+=dt;
 worldT-=dt;if(worldT<=0){worldT=15+R()*25;chat(pick(BOTNAMES),pick(WORLDCHAT),'world')}

 if(S.mode==='dead'){S.endT-=dt;if(S.endT<=0&&!S.shown){S.shown=true;$('overText').textContent=`你被送回${WD.home===-1?'晨霧村':'起始之鎮'}，會掉 ${Math.floor(p.gold*.3)} 金幣。地面亮紅光時記得閃開或格擋。`;show('over')}}
 const ck=Math.min(1,dt*7),Bo=S.boss&&S.boss.hp>0?S.boss:null,tx=Bo?p.x+(Bo.x-p.x)*.45:p.x,ty=Bo?p.y+(Bo.y-p.y)*.5:p.y;cam.x+=(tx-cam.x)*ck;cam.y+=(ty-cam.y)*ck}

function titleUpdate(dt){S.t+=dt;for(const b of S.bots)botUpdate(b,dt);for(const c of CHAT)c.t+=dt;
 cam.x=550+Math.sin(S.t*.15)*200;cam.y=560+Math.cos(S.t*.12)*140}

/* ---------- 主迴圈 ---------- */
try{if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
newChar();enterScene(-2,true);S.foes=[];S.bots=[];refreshTitle();keyHint();addEventListener('pointerdown',()=>{if(!AC){initAudio();if(S.mode==='title')music('field')}},true);
let last=performance.now();
/* 遊戲時間跟著真實時間走：畫面慢的時候一格補算好幾小步，角色不會因為掉 FPS 而走慢 */
function loop(now){const real=clamp((now-last)/1000,0,.25),n=Math.max(1,Math.ceil(real/.0334)),dt=real/n;last=now;
 try{if(!SET.hs)hitstop=0;padTick(real);audioTick(real);
  for(let i=0;i<n;i++){tutTick(dt);if(S.mode==='title')titleUpdate(dt);else if(paused()){S.t+=dt*.3;if((dlg||hubOpen)&&WD.folk)townTick(dt)}else if(hitstop>0)hitstop-=dt;else update(dt)}
  NET.tick(real);draw();fpsHud();if(creating)drawPreview()}catch(err){console.error(err)}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
