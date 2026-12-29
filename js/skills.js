/* 百層浮城：進階技能。每個職業 6 個技能（2 個原有＋4 個新的），升級解鎖，最多裝 4 個。
   時間軸寫法：ev 是 [秒, 動作]，ani 是 [開始秒, 動畫, 起, 迄]，mv(dt,經過秒數)，h(經過秒數)=離地高度 */
const SLOTK=['s1','s2','s3','s4'],SKIDS=['s1','s2','k3','k4','k5','k6'],SKLV={s1:1,s2:1,k3:3,k4:6,k5:10,k6:15};
const zn=()=>S.zn||(S.zn=[]),fx=(k,x,y,d,o)=>S.fx.push({k,x,y,t:0,d,...o});
const fwd=(d,a=p.face)=>[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d];
/* 技能傷害：id 用來算熟練度與魔王的學習 */
function skHit(id,e,m,o={}){HIT={po:o.po||6,fin:o.fin?1:0};hitSk=id;damageFoe(e,m*p.atk*atkMul()*mm(id)*(o.k||1),o.dir!=null?o.dir:angTo(p,e),o.kb||60,p,o.crit?{crit:true}:0);HIT={po:4,fin:0}}
function skArea(id,x,y,r,m,o={}){let n=0;for(const e of targets()){if(o.set&&o.set.has(e))continue;if(Math.hypot(e.x-x,e.y-y)-e.r>r)continue;if(o.set)o.set.add(e);skHit(id,e,m,{...o,dir:o.dir!=null?o.dir:Math.atan2(e.y-y,e.x-x)});n++}if(n)gainMast(id,1);return n}
function skArc(id,r,w,m,o={}){let n=0;for(const e of targets()){const d=dist(p,e);if(d-e.r>r||Math.abs(adiff(p.face,angTo(p,e)))>w/2&&d>e.r+14)continue;skHit(id,e,m,o);n++}if(n)gainMast(id,1);return n}
function freeze(e,t){if(e.k==='boss'){if(!e.duel){e.t+=.6;poise(e,12)}else e.t+=.3}else{e.stun=Math.max(e.stun||0,t);e.st='chase';e.cd=t}for(let i=0;i<5;i++){const a=i*1.257+R();fx('spk',e.x+Math.cos(a)*(e.r+6),e.y+Math.sin(a)*(e.r+6),e.k==='boss'?.8:t,{s:.5+R()*.5,c:1,a})}}
const slashF=(r,w,c,dir,a)=>fx('slash',p.x,p.y,.24,{a:a==null?p.face:a,w,r,c,dir:dir||1,own:1});
const track=t=>{if(t&&t.hp>0)p.face=angTo(p,t)};
const toT=(sp,gap)=>dt=>{const t=p.skt;if(t&&t.hp>0){const g=dist(p,t)-t.r-p.r-gap;track(t);if(g>0){const s=Math.min(g,sp*dt);moveP(Math.cos(p.face)*s,Math.sin(p.face)*s)}}};
const SKX={
 sword:{
  k3:{n:'月牙斬',cd:6,d:'揮出一道往前飛的月牙劍氣，貫穿沿路所有敵人。',D:.44,ani:[[0,'1H_Melee_Attack_Slice_Horizontal',.1,.55]],
   ev:[[.15,()=>{slashF(70,2.2,2);shoot(...fwd(20),p.face,600,'a',2.3*p.atk*atkMul()*mm('k3'),{src:p,k:'cres',c:'#6fe8ff',r:34,life:.72,pierce:true,sk:'k3'});const s=S.shots.at(-1);s.po=14;s.fin=1;snd('swing',{fin:1})}]]},
  k4:{n:'破空落斬',cd:8,d:'往上挑斬後躍起，再重重劈下，落點震開周圍的敵人。',D:.78,inv:.3,ani:[[0,'1H_Melee_Attack_Slice_Diagonal',.2,.6],[.26,'1H_Melee_Attack_Chop',.3,.42],[.54,'1H_Melee_Attack_Chop',.42,.74]],h:t=>t<.12?0:t<.56?Math.sin((t-.12)/.44*Math.PI)*2.6:0,mv:toT(420,0),
   ev:[[.1,()=>{slashF(84,2.4,1,-1);skArc('k4',88,2.4,1.5,{po:10});snd('swing',{fin:1})}],[.56,()=>{const [x,y]=fwd(26);fx('dome',x,y,.35,{r:108,c:'#8ff3ff'});fx('ring',x,y,.4,{r:118,c:'#8ff3ff'});burst(x,y,'#cdbb98',16,220);skArea('k4',x,y,104,2.4,{po:18,fin:1,kb:200});S.shake=Math.max(S.shake,10);snd('slam',{big:1})}]]},
  k5:{n:'星落連擊',cd:12,d:'追上目標連續斬出六劍，最後一劍特別重。',D:1.12,ani:[0,1,2,3,4].map(i=>[.06+i*.14,...[['1H_Melee_Attack_Slice_Horizontal',.12,.5],['1H_Melee_Attack_Slice_Diagonal',.26,.6],['1H_Melee_Attack_Stab',.12,.34]][i%3]]).concat([[.78,'1H_Melee_Attack_Chop',.3,.74]]),mv:toT(560,6),
   ev:[0,1,2,3,4].map(i=>[.1+i*.14,()=>{const a=p.face+(i%2?-.35:.35);slashF(88,2.3,i%2?1:2,i%2?-1:1,a);skArc('k5',94,2.8,.78,{po:5});snd('swing',{})}]).concat([[.94,()=>{slashF(104,2.6,2);fx('star',...fwd(50),.4,{r:90,c:'#bff6ff'});skArc('k5',112,2.6,2.5,{po:20,fin:1,kb:240});S.shake=Math.max(S.shake,11);snd('slam',{})}]])},
  k6:{n:'天光審判',cd:24,d:'舉劍召下一道巨大光柱，接著六道光柱落在四周。施放時不會受傷。',D:1.15,inv:1.15,ani:[[0,'1H_Melee_Attack_Chop',.12,.36],[.5,'1H_Melee_Attack_Chop',.38,.74]],
   st:()=>{const t=p.skt,[x,y]=t?[t.x,t.y]:fwd(110);p.skv={x,y};fx('ring',x,y,.55,{r:135,c:'#fff0b0',rev:1});fx('pil',p.x,p.y,.5,{r:20,c:'#ffe9a0'});snd('exec0')},
   ev:[[.55,()=>{const {x,y}=p.skv;fx('pil',x,y,.95,{r:104,c:'#ffe08a'});fx('dome',x,y,.5,{r:165,c:'#ffe9a8'});fx('ring',x,y,.6,{r:190,c:'#fff0b0'});burst(x,y,'#ffe9a8',30,320);skArea('k6',x,y,140,7.2,{po:42,fin:1,kb:180});S.shake=20;S.slow=.35;snd('exec');rumble(1,380);for(let i=0;i<6;i++)zn().push({k:'pil',x:x+Math.cos(i*1.047)*150,y:y+Math.sin(i*1.047)*150,t:-.12-i*.07,id:'k6'})}]]}},
 great:{
  k3:{n:'旋風巨刃',cd:10,d:'掄起巨劍旋轉一秒半，期間可以移動，把周圍的敵人一起捲進去。',D:1.5,spin:1,ani:[[0,'2H_Melee_Attack_Slice',.42,.42]],mvF:.85,
   ev:[0,1,2,3,4,5,6].map(i=>[.1+i*.2,()=>{fx('slash',p.x,p.y,.26,{a:p.face,w:TAU,r:112,c:i%2?9:5,dir:1});skArea('k3',p.x,p.y,112,i===6?1.7:.85,{po:i===6?14:6,fin:i===6,kb:i===6?260:-60});snd('swing',{fin:i===6})}])},
  k4:{n:'戰吼',cd:13,d:'震懾周圍的敵人讓他們僵住，之後 5 秒受到的傷害減少 45%。',D:.6,inv:.4,ani:[[0,'Cheer',.1,.42]],
   ev:[[.2,()=>{p.ward=5;fx('ring',p.x,p.y,.55,{r:215,c:'#ffb45a'});fx('dome',p.x,p.y,.4,{r:120,c:'#ffb45a'});skArea('k4',p.x,p.y,205,.7,{po:24,fin:1,kb:130});for(const e of targets())if(dist(p,e)<205+e.r&&e.k!=='boss')e.stun=Math.max(e.stun||0,1.6);S.shake=Math.max(S.shake,12);snd('roar',{});num(p.x,p.y-38,'戰吼','#ffc27a',true)}]]},
  k5:{n:'斷山',cd:12,d:'劈開地面，一道岩刺沿著直線往前衝出去。',D:.82,ani:[[0,'2H_Melee_Attack_Chop',.1,.34],[.3,'2H_Melee_Attack_Chop',.4,.72]],
   ev:[[.4,()=>{const a=p.face,set=new Set();for(let i=0;i<8;i++)zn().push({k:'rock',x:p.x+Math.cos(a)*(50+i*50),y:p.y+Math.sin(a)*(50+i*50),a,t:-i*.045,id:'k5',set});S.shake=Math.max(S.shake,13);fx('slash',...fwd(10),.3,{a,w:1.4,r:90,c:9,dir:1,own:1});snd('slam',{big:1});rumble(.8,200)}]]},
  k6:{n:'隕落',cd:25,d:'躍到高空，像隕石一樣砸向目標，再炸出一圈衝擊波。施放時不會受傷。',D:1.45,inv:1.45,ani:[[0,'2H_Melee_Attack_Chop',.1,.3],[.86,'2H_Melee_Attack_Chop',.36,.72]],h:t=>t<.15?0:t<.6?Math.sin((t-.15)/.45*1.571)*6.5:t<.8?6.5:t<.95?6.5*(1-((t-.8)/.15)**2):0,
   st:()=>{const t=p.skt;let [x,y]=t?[t.x,t.y]:fwd(170);if(t){x-=Math.cos(p.face)*(t.r+18);y-=Math.sin(p.face)*(t.r+18)}p.skv={x,y,x0:p.x,y0:p.y};zn().push({k:'mark',x,y,r:185,t:0,d:.95,c:'#ff9a4a'});snd('leap')},mv:(dt,t)=>{const v=p.skv,q=clamp((t-.15)/.6,0,1),x=v.x0+(v.x-v.x0)*q,y=v.y0+(v.y-v.y0)*q;if(t<.95)moveP(x-p.x,y-p.y)},
   ev:[[.95,()=>{fx('dome',p.x,p.y,.55,{r:200,c:'#ff9a4a'});fx('ring',p.x,p.y,.6,{r:230,c:'#ffb45a'});fx('pil',p.x,p.y,.45,{r:70,c:'#ff8a3a'});for(let i=0;i<11;i++){const a=i*.571;fx('spk',p.x+Math.cos(a)*105,p.y+Math.sin(a)*105,1.1,{s:.9+R()*.8,c:0,a})}burst(p.x,p.y,'#ffb45a',36,380);skArea('k6',p.x,p.y,185,7.4,{po:46,fin:1,kb:320});S.shake=26;S.slow=.35;snd('exec');snd('slam',{big:1});rumble(1,450)}],[1.2,()=>{fx('ring',p.x,p.y,.5,{r:290,c:'#ff8a3a'});skArea('k6',p.x,p.y,260,1.4,{po:8})}]]}},
 dagger:{
  k3:{n:'飛刃扇',cd:6,d:'往前甩出七把飛刀，靠得越近中越多把。淬毒時飛刀也帶毒。',D:.34,ani:[[0,'Dualwield_Melee_Attack_Slice',.36,.6]],
   ev:[[.1,()=>{for(let i=-3;i<=3;i++){shoot(...fwd(12),p.face+i*.15,760,'a',.72*p.atk*atkMul()*mm('k3'),{src:p,k:'knife',c:'#c9a8ff',r:6,life:.46,sk:'k3'});S.shots.at(-1).po=3}snd('swing',{fin:1})}]]},
  k4:{n:'殘影',cd:13,d:'留下一個假身引開敵人，自己往後撤。假身被打中或時間到會爆開。',D:.3,inv:.6,ani:[[0,'Dodge_Forward',.05,.95]],
   st:()=>{const d={x:p.x,y:p.y,r:13,decoy:1,hp:1,max:1,down:false,face:p.face,t:0,kx:0,ky:0};S.decoy=d;for(const e of S.foes)if(dist(e,d)<420){e.tgt=d;e.st='chase'}if(S.boss&&!S.boss.duel)S.boss.tgt=d;p.skv={a:p.face+Math.PI};fx('ring',p.x,p.y,.3,{r:50,c:'#a98cff'});snd('blink')},mv:dt=>moveP(Math.cos(p.skv.a)*560*dt,Math.sin(p.skv.a)*560*dt),ev:[]},
  k5:{n:'千刃亂舞',cd:14,d:'化成殘影在目標四周來回穿梭，連砍九刀。施放時不會受傷。',D:1.12,inv:1.15,ani:[0,1,2,3,4,5,6,7].map(i=>[i*.105,'Dualwield_Melee_Attack_Slice',i%2?.55:.38,i%2?.78:.55]).concat([[.86,'Dualwield_Melee_Attack_Chop',.24,.62]]),
   st:()=>{p.skv={a:p.face+Math.PI,x:p.x,y:p.y}},
   ev:[0,1,2,3,4,5,6,7].map(i=>[.05+i*.1,()=>{const t=p.skt,ox=p.x,oy=p.y;if(t&&t.hp>0){const a=p.skv.a+=2.35;moveP(t.x+Math.cos(a)*(t.r+24)-p.x,t.y+Math.sin(a)*(t.r+24)-p.y);p.face=angTo(p,t)}else moveP(Math.cos(p.face)*34,Math.sin(p.face)*34);fx('beam',ox,oy,.2,{a:Math.atan2(p.y-oy,p.x-ox),len:Math.hypot(p.x-ox,p.y-oy),w:7,c:'#a98cff'});slashF(66,2.2,i%2?1:2,i%2?1:-1);skArc('k5',74,3,.62,{po:4,kb:10});snd('swing',{})}]).concat([[.95,()=>{track(p.skt);slashF(92,2.6,2);fx('star',...fwd(40),.35,{r:80,c:'#d9c8ff'});skArc('k5',98,3,2.3,{po:18,fin:1,crit:1,kb:220});S.shake=Math.max(S.shake,9);snd('exec0')}]])},
  k6:{n:'血月印記',cd:24,d:'在目標身上刻下印記。5 秒內你造成的傷害會累積，時間到一次引爆。',D:.42,inv:.5,ani:[[0,'Dualwield_Melee_Attack_Chop',.2,.6]],need:1,mv:toT(700,10),
   ev:[[.24,()=>{const t=p.skt;if(!t||t.hp<=0)return;skHit('k6',t,1.6,{po:8,fin:1,crit:1});gainMast('k6',1);if(t.hp>0)zn().push({k:'moon',e:t,x:t.x,y:t.y,t:0,hp:t.hp,id:'k6'});slashF(70,2.4,2);snd('venom')}]]}},
 bow:{
  k3:{n:'散射',cd:6,d:'一次射出九支箭，近距離威力最大。',D:.36,ani:[[0,'1H_Ranged_Shoot',.05,.5]],
   ev:[[.12,()=>{for(let i=-4;i<=4;i++){shoot(...fwd(12),p.face+i*.12,760,'a',.72*p.atk*atkMul()*mm('k3'),{src:p,k:'arrow',c:'#ffe9a8',r:5,life:.52,sk:'k3'});S.shots.at(-1).po=3}snd('bow',{fin:1})}]]},
  k4:{n:'霜縛箭',cd:10,d:'射出寒冰箭，貫穿並凍住沿路的敵人 2 秒；魔王的動作會被拖慢。',D:.38,ani:[[0,'1H_Ranged_Shoot',.05,.5]],
   ev:[[.12,()=>{shoot(...fwd(14),p.face,820,'a',1.7*p.atk*atkMul()*mm('k4'),{src:p,k:'arrow',c:'#9fe4ff',r:15,life:.75,pierce:true,sk:'k4'});const s=S.shots.at(-1);s.fz=2;s.po=12;snd('bow',{fin:1});snd('blink')}]]},
  k5:{n:'爆炎陷阱',cd:9,d:'在腳下埋一個陷阱並往後跳開，敵人踩到就爆炸。最多同時兩個。',D:.36,inv:.4,ani:[[0,'Interact',.2,.5]],h:t=>Math.sin(clamp(t/.36,0,1)*Math.PI)*1.1,
   st:()=>{const L=zn().filter(z=>z.k==='trap');if(L.length>=2)L[0].t=99;zn().push({k:'trap',x:p.x,y:p.y,t:0,id:'k5'});p.skv={a:p.face+Math.PI};snd('jump')},mv:dt=>moveP(Math.cos(p.skv.a)*430*dt,Math.sin(p.skv.a)*430*dt),ev:[]},
  k6:{n:'流星矢',cd:25,d:'蓄力瞄準，射出一道貫穿全場的光矢。施放時不會受傷。',D:1.3,inv:1.3,ani:[[0,'1H_Ranged_Aiming',.3,.6],[.8,'1H_Ranged_Shoot',.1,.5]],mv:(dt,t)=>{if(t<.75){const q=p.skt;if(q&&q.hp>0)p.face+=clamp(adiff(p.face,angTo(p,q)),-6*dt,6*dt);if(R()<.6){const a=R()*TAU;fx('p',p.x+Math.cos(a)*60,p.y+Math.sin(a)*60,.3,{vx:-Math.cos(a)*190,vy:-Math.sin(a)*190,c:'#bff6ff',s:4,rot:0})}}else if(t<.95)moveP(-Math.cos(p.face)*150*dt,-Math.sin(p.face)*150*dt)},
   st:()=>{fx('ring',p.x,p.y,.8,{r:70,c:'#bff6ff',rev:1});snd('exec0')},
   ev:[[.8,()=>{const a=p.face,L=820;fx('beam',...fwd(16),.55,{a,len:L,w:34,c:'#8fe8ff'});fx('dome',...fwd(20),.3,{r:70,c:'#bff6ff'});let n=0;for(const e of targets()){const dx=e.x-p.x,dy=e.y-p.y,u=dx*Math.cos(a)+dy*Math.sin(a),v=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(u>-e.r&&u<L&&v<44+e.r){skHit('k6',e,7.6,{po:42,fin:1,dir:a,kb:300});n++}}if(n)gainMast('k6',1);S.shake=20;S.slow=.3;snd('exec');rumble(1,380)}]]}}};
for(const c in SKX)for(const k in SKX[c]){const d=SKX[c][k];d.lv=SKLV[k];CLASSES[c].sk[k]=d}

/* 解鎖與裝備 */
const skOpen=id=>p.lv>=SKLV[id];
function skInit(quiet){p.mast=p.mast||{};for(const k of ['atk',...SKIDS])if(!p.mast[k]||!(p.mast[k].lv>0))p.mast[k]={lv:1,xp:0};
 const old=Array.isArray(p.slots)?p.slots:['s1','s2'],u=new Set();p.slots=SLOTK.map((_,i)=>{const k=old[i];return SKIDS.includes(k)&&skOpen(k)&&!u.has(k)?(u.add(k),k):null});
 p.skNew=Array.isArray(p.skNew)?p.skNew:['s1','s2'];for(const k of SKIDS)if(skOpen(k)&&!p.skNew.includes(k)){p.skNew.push(k);const i=p.slots.indexOf(null);if(i>=0&&!p.slots.includes(k))p.slots[i]=k;if(!quiet)toast('學會新技能「'+CLASSES[p.cls].sk[k].n+'」'+(i>=0?'，按 '+keyN(BIND[SLOTK[i]])+' 使用':'，可以到技能頁裝備'),'#ffe27a')}}
const sidOf=a=>p.slots&&p.slots[SLOTK.indexOf(a)];
function skSlot(id,i){if(!skOpen(id)||!SKIDS.includes(id))return;const j=p.slots.indexOf(id),o=p.slots[i];if(j===i)return;p.slots[i]=id;if(j>=0)p.slots[j]=o;setClassButtons();save();snd('ui')}

/* 施放 */
function doSkill(id,mx,my){const d=SKX[p.cls][id];if(!d||p.cd[id]>0)return;const t=aim(mx,my,p.cls==='bow'?460:id==='k6'?360:260);if(d.need&&!t){toast('附近沒有目標','#ffb0a0');return}
 p.cd[id]=d.cd;p.act='skl';p.actD=p.actT=d.D;p.stk=null;p.swing=null;p.vx=p.vy=0;p.jz=p.jv=0;p.skd=d;p.ski=id;p.skn=0;p.skt=t;p.skv=null;if(d.inv)p.inv=Math.max(p.inv,d.inv);if(d.st)d.st()}
const skT=()=>p.actD-p.actT;
function sklUpdate(dt,mx,my,ml){const d=p.skd,t=skT();if(!d){p.actT=0;return}
 if(d.mv)d.mv(dt,t);else if(d.mvF&&ml>.05){moveP(mx*p.spd*d.mvF*dt,my*p.spd*d.mvF*dt)}
 while(p.act==='skl'&&p.skn<d.ev.length&&t>=d.ev[p.skn][0]-1e-6)d.ev[p.skn++][1]();
 p.skh=d.h?Math.max(0,d.h(t)):0;if(p.actT<=0)p.skh=0}
const skDone=()=>p.act==='skl'&&p.skd&&p.skn>=p.skd.ev.length&&!p.skh&&skT()>.25;

/* 持續存在的東西：陷阱、岩刺、光柱、印記、假身 */
function decoyPop(){const d=S.decoy;if(!d||d.down)return;d.down=true;S.decoy=null;fx('dome',d.x,d.y,.4,{r:110,c:'#a98cff'});fx('ring',d.x,d.y,.4,{r:125,c:'#c9b0ff'});burst(d.x,d.y,'#a98cff',22,260);skArea('k4',d.x,d.y,115,2.4,{po:14,fin:1,kb:200});snd('poof')}
function sklTick(dt){if(p.ward>0)p.ward-=dt;const D=S.decoy;if(D){D.t+=dt;D.x=clamp(D.x,20,WD.size-20);if(D.t>3.2||S.mode!=='play')decoyPop()}
 if(!S.zn||!S.zn.length)return;for(const z of S.zn){z.t+=dt;
  if(z.k==='pil'){if(z.t>=0&&!z.done){z.done=1;fx('pil',z.x,z.y,.6,{r:44,c:'#ffe9a0'});fx('ring',z.x,z.y,.35,{r:70,c:'#ffe9a0'});skArea(z.id,z.x,z.y,70,.9,{po:4});snd('hit',{x:z.x,y:z.y})}}
  else if(z.k==='rock'){if(z.t>=0&&!z.done){z.done=1;for(const o of [-1,0,1])fx('spk',z.x-Math.sin(z.a)*o*22,z.y+Math.cos(z.a)*o*22,.95,{s:(o?.75:1.25)+R()*.3,c:0,a:z.a+o*.5});burst(z.x,z.y,'#b59a78',5,160);skArea(z.id,z.x,z.y,52,3,{set:z.set,po:26,fin:1,dir:z.a,kb:180});snd('rock',{x:z.x,y:z.y})}}
  else if(z.k==='mark'){if(z.t>z.d)z.done=1}
  else if(z.k==='trap'){if(z.t>.35&&(z.t>14||targets().some(e=>dist(e,z)<e.r+42))){z.done=1;if(z.t<90){fx('dome',z.x,z.y,.45,{r:135,c:'#ff8a3a'});fx('pil',z.x,z.y,.4,{r:46,c:'#ff9a4a'});fx('ring',z.x,z.y,.45,{r:155,c:'#ffb45a'});burst(z.x,z.y,'#ffb45a',26,320);skArea(z.id,z.x,z.y,138,4,{po:22,fin:1,kb:260});S.shake=Math.max(S.shake,12);snd('slam',{big:1,x:z.x,y:z.y})}}}
  else if(z.k==='moon'){const e=z.e;z.x=e.x;z.y=e.y;if(e.hp<=0){z.done=1;continue}if(z.t>=5){z.done=1;const v=Math.max(0,z.hp-e.hp);fx('dome',z.x,z.y,.5,{r:130,c:'#ff5a7a'});fx('pil',z.x,z.y,.5,{r:46,c:'#ff4a6a'});fx('star',z.x,z.y,.45,{r:120,c:'#ff9ab0'});HIT={po:34,fin:1};hitSk='k6';damageFoe(e,Math.min(v*.45,p.atk*14)*mm('k6')+p.atk*2.4,angTo(p,e),120,p);HIT={po:4,fin:0};S.shake=Math.max(S.shake,14);snd('exec')}}}
 S.zn=S.zn.filter(z=>!z.done)}

/* 2D 樓層用的簡單畫法 */
function sklDraw2(f,pr){const c=f.c;ctx.save();ctx.globalAlpha=1-pr;
 if(f.k==='ring'||f.k==='dome'){const r=f.r*(f.rev?1-pr:Math.sqrt(pr));ctx.strokeStyle=c;ctx.lineWidth=f.k==='dome'?10*(1-pr)+1:5;ctx.beginPath();ctx.arc(f.x,f.y,Math.max(1,r),0,TAU);ctx.stroke()}
 else if(f.k==='pil'){const w=f.r*(1-pr*.5),g=ctx.createLinearGradient(0,f.y-260,0,f.y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,c);ctx.fillStyle=g;ctx.fillRect(f.x-w,f.y-260,w*2,260)}
 else if(f.k==='beam'){ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.fillStyle=c;ctx.fillRect(0,-f.w*(1-pr),f.len,f.w*2*(1-pr))}
 else if(f.k==='star'){ctx.translate(f.x,f.y);ctx.fillStyle=c;for(let i=0;i<4;i++){ctx.rotate(.785);ctx.fillRect(-f.r*(.4+pr),-2,f.r*2*(.4+pr),4)}}
 else if(f.k==='spk'){const h=34*f.s*Math.min(1,(1-pr)*3);ctx.globalAlpha=1;ctx.fillStyle=f.c?'#bfe9ff':'#8a7660';ctx.beginPath();ctx.moveTo(f.x-9*f.s,f.y);ctx.lineTo(f.x,f.y-h);ctx.lineTo(f.x+9*f.s,f.y);ctx.fill()}ctx.restore()}
function sklDrawZ2(){for(const z of S.zn||[]){if(z.k==='trap'){circ(z.x,z.y,11,'#7a3a1a');circ(z.x,z.y,6,'#ffb45a')}else if(z.k==='mark'){ctx.strokeStyle=z.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.stroke()}else if(z.k==='moon'){ctx.strokeStyle='#ff5a7a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(z.x,z.y,z.e.r+10,-1.57,-1.57+TAU*(1-z.t/5));ctx.stroke()}}if(S.decoy){ctx.globalAlpha=.6;circ(S.decoy.x,S.decoy.y,14,'#a98cff');ctx.globalAlpha=1}}

/* 技能頁 */
function sklPage(){const CS=CLASSES[p.cls].sk,cn=['1','2','3','4'],card=k=>{const s=CS[k],m=p.mast[k],ok=!SKLV[k]||skOpen(k),sl=p.slots.indexOf(k),sk=SKIDS.includes(k);
  return `<div class="sk${ok?'':' lock'}${sl>=0?' eqd':''}"><div class="skh"><strong>${s.n}</strong><span>${ok?(k==='atk'?'按鍵 '+keyN(BIND.atk):k==='dg'?'按鍵 '+keyN(BIND.dg):sl>=0?'技能欄 '+cn[sl]+' · 按鍵 '+keyN(BIND[SLOTK[sl]]):'未裝備')+(s.cd?' · 冷卻 '+s.cd+' 秒':''):'Lv '+SKLV[k]+' 解鎖'}</span></div><p>${s.d}</p>${ok&&m?`<div class="row"><span>熟練度 ${m.lv}${m.lv>=10?'（最高）':' / 10'}</span><b>傷害 +${Math.round((mm(k)-1)*100)}%</b></div><div class="xb"><i style="width:${m.lv>=10?100:m.xp/(m.lv*12)*100}%"></i></div>`:''}${ok&&sk?`<div class="sks"><small>裝到</small>${cn.map((c,i)=>`<button data-skl="${k}" data-si="${i}" class="${sl===i?'on':''}" aria-label="裝到技能欄 ${c}">${c}</button>`).join('')}</div>`:''}</div>`};
 return `<div class="skbar">${SLOTK.map((a,i)=>{const k=p.slots[i];return `<div class="${k?'':'no'}"><small>${keyN(BIND[a])}<i>或 ${i+1}</i></small><b>${k?CS[k].n:'空'}</b></div>`}).join('')}</div><div class="skl">${[...SKIDS,'atk','dg'].map(card).join('')}</div><p class="hint">最多同時裝四個技能。每次打中都會累積熟練度，熟練度越高傷害越高。魔王會看穿你常用的招式，記得輪流用。</p>`}
