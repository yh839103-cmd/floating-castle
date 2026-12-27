/* 百層浮城：活著的浮城 —— 機器人事件、成就與稱號、每日任務（全部原創） */

/* ---------- 成就與稱號 ---------- */
const ACH=[
 {id:'first',n:'初陣',d:'擊倒第一隻怪物',title:'新手冒險者',c:()=>p.stat.kills>=1,pr:()=>[p.stat.kills,1]},
 {id:'k100',n:'百戰',d:'擊倒 100 隻怪物',title:'百戰者',c:()=>p.stat.kills>=100,pr:()=>[p.stat.kills,100]},
 {id:'k500',n:'千錘百鍊',d:'擊倒 500 隻怪物',title:'浮城獵人',c:()=>p.stat.kills>=500,pr:()=>[p.stat.kills,500]},
 {id:'boss3',n:'守門者剋星',d:'擊倒 3 隻 BOSS',title:'守門者剋星',c:()=>p.stat.bosses>=3,pr:()=>[p.stat.bosses,3]},
 {id:'nopot',n:'硬派',d:'不喝藥水打倒一隻 BOSS',title:'不喝藥的人',c:()=>p.stat.nopot>=1,pr:()=>[p.stat.nopot,1]},
 {id:'parry',n:'鐵壁',d:'彈反 10 次（劍士）',title:'鐵壁',c:()=>p.stat.parries>=10,pr:()=>[p.stat.parries,10]},
 {id:'rich',n:'小富翁',d:'身上有 2000 金幣',title:'小富翁',c:()=>p.gold>=2000,pr:()=>[p.gold,2000]},
 {id:'plus5',n:'鐵匠的朋友',d:'把任一裝備強化到 +5',title:'鐵匠的朋友',c:()=>Object.values(p.plus).some(v=>v>=5),pr:()=>[Math.max(0,...Object.values(p.plus)),5]},
 {id:'sos3',n:'救援者',d:'救援 3 次求救的冒險者',title:'救援者',c:()=>p.stat.sos>=3,pr:()=>[p.stat.sos,3]},
 {id:'inv5',n:'人緣好',d:'和路過的冒險者組隊 5 次',title:'人緣好',c:()=>p.stat.invites>=5,pr:()=>[p.stat.invites,5]},
 {id:'daily7',n:'勤勞的冒險者',d:'完成 7 個每日任務',title:'勤勞的冒險者',c:()=>p.stat.dailies>=7,pr:()=>[p.stat.dailies,7]},
 {id:'partner',n:'心有所屬',d:'和某人成為伴侶',title:'心有所屬',c:()=>!!p.partner,pr:()=>[p.partner?1:0,1]},
 {id:'side3',n:'最好的夥伴',d:'完成三位隊友的個人故事',title:'最好的夥伴',c:()=>['rin','mika','dou'].every(k=>p.side[k]===2),pr:()=>[['rin','mika','dou'].filter(k=>p.side[k]===2).length,3]},
 {id:'kazf',n:'銀狐的戰友',d:'和 Kaz 的好感達到 70',title:'銀狐的戰友',c:()=>p.rel.kaz>=70,pr:()=>[Math.max(0,p.rel.kaz),70]},
 {id:'kaze',n:'銀狐的宿敵',d:'和 Kaz 變成敵人',title:'銀狐的宿敵',c:()=>p.rel.kaz<=-50,pr:()=>[p.rel.kaz<=-50?1:0,1]},
 {id:'duel1',n:'點到為止',d:'贏得第一場決鬥',title:'挑戰者',c:()=>p.stat.duels>=1,pr:()=>[p.stat.duels||0,1]},
 {id:'duel3',n:'巨石陣的常勝者',d:'打贏凜、Mika 和 Kaz',title:'石陣之主',c:()=>['rin','mika','kaz'].every(k=>p.duel&&p.duel[k]&&p.duel[k].w),pr:()=>[['rin','mika','kaz'].filter(k=>p.duel&&p.duel[k]&&p.duel[k].w).length,3]},
 {id:'duo10',n:'心有靈犀',d:'和隊友放出 10 次合體技',title:'最佳搭檔',c:()=>p.stat.duo>=10,pr:()=>[p.stat.duo||0,10]},
 {id:'fish20',n:'釣魚高手',d:'釣到 20 條魚',title:'釣魚高手',c:()=>p.stat.fish>=20,pr:()=>[p.stat.fish,20]},
 {id:'cook10',n:'浮城廚師',d:'做出 10 道料理',title:'浮城廚師',c:()=>p.stat.cook>=10,pr:()=>[p.stat.cook,10]},
 {id:'farm',n:'小農夫',d:'收成 20 份作物',title:'小農夫',c:()=>p.stat.harvest>=20,pr:()=>[p.stat.harvest,20]},
 {id:'cozy',n:'溫暖的家',d:'家的舒適度達到 30',title:'有家的人',c:()=>comfort()>=30,pr:()=>[comfort(),30]},
 {id:'reso10',n:'眾人的希望',d:'鐘的共鳴達到 10',title:'眾人的希望',c:()=>p.story>=11&&reso()>=10,pr:()=>[Math.min(reso(),10),10]},
 {id:'part2a',n:'風暴的另一邊',d:'突破第 9 層',title:'看見地面的人',c:()=>p.story>=14,pr:()=>[Math.max(0,Math.min(p.story,14)-11),3]},
 {id:'roster8',n:'大家的朋友',d:'完成全部 8 個鎮民委託',title:'大家的朋友',c:()=>p.roster.length>=8,pr:()=>[p.roster.length,8]},
 {id:'part2',n:'第一聲鐘響',d:'看完第二部的結局',title:'敲響鐘的人',c:()=>p.story>=17,pr:()=>[Math.max(0,Math.min(p.story,17)-14),3]},
 {id:'part1',n:'書庫的見證者',d:'看完第一部的結局',title:'書庫的見證者',c:()=>p.story>=11,pr:()=>[Math.min(p.story,11),11]}];
let achT=1;
function checkAch(dt){achT-=dt;if(achT>0)return;achT=1;
 for(const a of ACH)if(!p.ach.includes(a.id)&&a.c()){p.ach.push(a.id);
  toast('成就解鎖：'+a.n+'　獲得稱號「'+a.title+'」','#ffd36b');chat('系統',p.name+' 解鎖了成就「'+a.n+'」','sys');
  sfx(660,.2,'triangle',.05);setTimeout(()=>sfx(880,.2,'triangle',.05),120);setTimeout(()=>sfx(1320,.35,'triangle',.05),240);
  if(!p.title)p.title=a.id;save()}}
const titleText=()=>{const a=ACH.find(x=>x.id===p.title);return a?a.title:''};

/* ---------- 每日任務 ---------- */
function todayStr(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dailyGen(){const d=todayStr();if(p.daily&&p.daily.date===d)return;
 const foes=p.story>=5?[...new Set(FLOORS.slice(1,Math.min(MAXFLOOR,Math.max(1,p.unlocked))+1).flatMap(F=>F.foes))]:MEADOW.foes.filter((v,i,a)=>a.indexOf(v)===i);
 const fk=pick(foes);
 const B=pick([{k:'boss',n:1,t:'擊倒任一隻 BOSS'},{k:'sos',n:1,t:'救援一位求救的冒險者'},p.story>=5?{k:'smith',n:1,t:'到鐵匠鋪強化一次裝備'}:{k:'kills',n:15,t:'擊倒任意 15 隻怪物'}]);
 const C=pick([{k:'fish',n:3,t:'釣到 3 條魚'},{k:'cook',n:1,t:'做一道料理'},{k:'harvest',n:3,t:'收成 3 份作物'},{k:'talk',n:2,t:'和夥伴或村鎮裡的人聊天 2 次'},{k:'gold',n:200+p.lv*20,t:'撿到 '+(200+p.lv*20)+' 金幣'},{k:'kills',n:20,t:'擊倒任意 20 隻怪物'}]);
 p.daily={date:d,list:[{k:'kill',foe:fk,n:8,t:'擊倒 8 隻'+FOES[fk].n},B,C].map(q=>({...q,prog:0,claimed:false}))}}
function dprog(k,v,foe){if(!p.daily)return;for(const q of p.daily.list){if(q.claimed||q.k!==k||(q.foe&&q.foe!==foe)||q.prog>=q.n)continue;
 q.prog=Math.min(q.n,q.prog+v);if(q.prog>=q.n)toast('每日任務完成：'+q.t+'（到告示板或選單領獎）','#7dffe0')}}
const dReward=()=>({gold:80+p.lv*15,xp:p.lv*20});
function claimDaily(i){const q=p.daily.list[i];if(!q||q.claimed||q.prog<q.n)return;q.claimed=true;const r=dReward();
 p.gold+=r.gold;p.pot+=1;gainXP(r.xp);p.stat.dailies++;toast('領取：'+r.gold+' 金幣、'+r.xp+' 經驗、藥水 ×1','#f2c66d');sfx(990,.25,'triangle',.05);save()}

/* ---------- 委託與鐘繩名冊 ---------- */
const REQS=[
 {id:'chen',who:'漁夫老陳',t:'漁網破了，這個月都沒魚吃。分我幾條魚吧。',need:{crucian:3},gold:120},
 {id:'martha',who:'孤兒院的瑪莎院長',t:'孩子們好久沒吃熱的東西了。',need:{food_grillfish:2},gold:180},
 {id:'qing',who:'藥師小青',t:'霧沼的毒越來越多，草藥完全不夠用。',need:{herb:4},gold:140},
 {id:'baker',who:'麵包店學徒阿麥',t:'凜姐教我做麵包，可是我沒有麥子。',need:{wheat:3},gold:140},
 {id:'hawk',who:'守衛隊長霍克',t:'城外的怪物越來越多了，幫我們清掉一些。',kill:15,gold:200},
 {id:'emma',who:'艾瑪奶奶',t:'我孫子最愛吃甜的……他已經不在了。我只是想再聞一次那個味道。',need:{gift_sweet:1},gold:100},
 {id:'note',who:'吟遊詩人諾特',t:'我想寫一首關於浮城的歌。給我看看最稀有的魚吧，我需要靈感。',need:{rare:1},gold:260},
 {id:'smithr',who:'鐵匠鋪老闆',t:'給我的狗一點肉吧，牠瘦得可憐。',need:{meat:3},gold:120}];
function reqHas(q){if(q.kill)return (p.stat.kills-(p.reqKill||0))>=q.kill;
 for(const k in q.need){const n=q.need[k];if(k==='rare'){if(Object.keys(p.mats).filter(m=>MATS[m]&&MATS[m].rare).reduce((s,m)=>s+p.mats[m],0)<n)return false}
  else if(k.startsWith('food_')){if((p.foods[k.slice(5)]||0)<n)return false}else if(k.startsWith('gift_')){if((p.gifts[k.slice(5)]||0)<n)return false}else if((p.mats[k]||0)<n)return false}return true}
function reqNeedText(q){if(q.kill)return '擊倒 '+q.kill+' 隻怪物（'+Math.min(q.kill,p.stat.kills-(p.reqKill||0))+'/'+q.kill+'）';
 return Object.entries(q.need).map(([k,n])=>(k==='rare'?'任意稀有魚':k.startsWith('food_')?RECIPES.find(r=>r.id===k.slice(5)).n:k.startsWith('gift_')?GIFTS[k.slice(5)].n:matN(k))+' ×'+n).join('、')}
function reqDone(id){const q=REQS.find(x=>x.id===id);if(!q||p.roster.includes(id)||!reqHas(q))return;
 if(q.need)for(const k in q.need){let n=q.need[k];if(k==='rare'){for(const m of Object.keys(p.mats))while(n>0&&MATS[m]&&MATS[m].rare&&p.mats[m]>0){p.mats[m]--;n--}}
  else if(k.startsWith('food_'))p.foods[k.slice(5)]-=n;else if(k.startsWith('gift_'))p.gifts[k.slice(5)]-=n;else p.mats[k]-=n}
 if(q.kill)p.reqKill=p.stat.kills;
 p.roster.push(id);p.gold+=q.gold;toast(q.who+' 把名字寫進了鐘繩名冊！（+'+q.gold+' 金幣）','#ffd36b');chat('系統',q.who+' 加入了鐘繩名冊','sys');sfx(880,.2,'triangle',.05);setTimeout(()=>sfx(1320,.3,'triangle',.05),140);save()}

/* ---------- 機器人事件 ---------- */
const INVITE=['嗨！一個人嗎？要不要一起走一段？','我也要往那邊，要組隊嗎？','缺一個打手，你來嗎？','看你很強的樣子，帶我一下好不好～'];
const BYE=['今天謝啦！下次再一起！','跟你組隊很開心，掰掰～','我先去補給了，保重！'];
function inviteDialog(b){
 runDialog([{who:'bot',name:'Lv'+b.lv+' '+b.name,t:pick(INVITE),mood:WD.kind==='town'?'warm':'cold',ch:[
  {t:'好啊，一起走吧。',do:()=>{b.party=true;b.temp=true;b.slot=3.1;b.lv=Math.max(b.lv,p.lv);const nb=makeBot({...b});b.max=nb.max;b.atk=nb.atk;b.hp=b.max;
    p.stat.invites++;say(b,'太好了！請多指教！');toast(b.name+' 暫時加入了隊伍（回城或換地圖時會離開）','#7dffb0')}},
  {t:'不了，謝謝。',do:()=>say(b,'好吧，下次再約！')}]}])}
function startInvite(){if(S.bots.some(b=>b.temp||b.invite))return false;
 const c=S.bots.filter(b=>!b.party&&!b.down&&!b.sos&&dist(b,p)<700);if(!c.length)return false;
 const b=pick(c);b.invite=true;say(b,'喂～等一下！');return true}
function startSOS(){if(WD.kind!=='field'||S.sos||S.sealed)return false;
 for(let k=0;k<30;k++){const x=200+R()*1600,y=760+R()*1100;if(Math.hypot(x-p.x,y-p.y)<520||Math.hypot(x-WD.arena.x,y-WD.arena.y)<WD.arena.r+200)continue;
  if(WD.solids.some(s=>!s.rect&&Math.hypot(s.x-x,s.y-y)<s.r+30))continue;
  const b=wanderBot(x,y,rint(WD.F.lv,WD.F.lv+3));b.sos=true;b.hp=Math.round(b.max*.55);S.bots.push(b);
  for(let i=0;i<3;i++)spawnFoe(pick(WD.F.foes),x+Math.cos(i*2.1)*90,y+Math.sin(i*2.1)*90,{sos:true});
  S.sos={b,t:70,x,y};const dir=Math.abs(x-p.x)>Math.abs(y-p.y)?(x>p.x?'東邊':'西邊'):(y>p.y?'南邊':'北邊');
  chat(b.name,'救命！我在'+dir+'被包圍了！','world');toast('求救訊號！'+b.name+' 在你的'+dir+'（小地圖上的黃點）','#ffd36b');sfx(880,.15,'square',.05);setTimeout(()=>sfx(880,.15,'square',.05),200);return true}
 return false}
function sosUpdate(dt){const s=S.sos;if(!s)return;s.t-=dt;const left=S.foes.filter(e=>e.sos&&e.hp>0).length;
 if(s.b.down||s.t<=0&&left){if(!s.b.down){s.b.down=true;burst(s.b.x,s.b.y,'#8ff7ea',16,160)}chat('系統',s.b.name+' 沒能撐到救援……','sys');S.sos=null;return}
 if(!left){const g=60+WD.F.lv*12;p.gold+=g;p.pot+=1;p.stat.sos++;dprog('sos',1);s.b.sos=false;s.b.hp=s.b.max;say(s.b,'得救了……真的謝謝你！');
  toast('救援成功！獲得 '+g+' 金幣、藥水 ×1','#7dff9b');chat('系統',p.name+' 救了 '+s.b.name,'sys');S.sos=null;save()}}
function liveUpdate(dt){checkAch(dt);
 if(S.mode!=='play'||dlg)return;
 S.evT=(S.evT==null?40+R()*40:S.evT)-dt;
 if(S.evT<=0){S.evT=60+R()*60;const ok=WD.kind==='field'&&!S.boss&&R()<.55?startSOS():startInvite();if(!ok)S.evT=20}
 sosUpdate(dt)}
function partTemps(old){const t=old?old.filter(b=>b.temp&&!b.down):[];for(const b of t){chat(b.name,pick(BYE),'party');p.gold+=15+b.lv*3}}
