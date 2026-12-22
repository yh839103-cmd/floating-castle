/* 百層浮城：生活玩法 —— 釣魚、採集、種田、料理、自己的家（全部原創） */
const MATS={meat:{n:'獸肉',v:8},berry:{n:'野莓',v:6},herb:{n:'香草',v:6},carrot:{n:'蘿蔔',v:10},wheat:{n:'麥子',v:10},
 crucian:{n:'鯽魚',v:12,fish:1},trout:{n:'晨霧鱒',v:22,fish:1},koi:{n:'金鱗鯉',v:90,fish:1,rare:1},goldfish:{n:'許願金魚',v:120,fish:1,rare:1},
 loach:{n:'泥鰍',v:18,fish:1},catfish:{n:'霧沼鯰魚',v:30,fish:1},stingfish:{n:'毒刺魚',v:110,fish:1,rare:1},
 cod:{n:'冰鱈',v:28,fish:1},frostfish:{n:'霜晶魚',v:150,fish:1,rare:1}};
const FISHT={village:[['crucian',60],['trout',30],['koi',10]],fountain:[['crucian',45],['goldfish',12],['coin',43]],
 swamp:[['loach',55],['catfish',35],['stingfish',10]],snow:[['cod',60],['trout',25],['frostfish',15]]};
const SEEDS={carrot:{n:'蘿蔔種子',price:20,grow:180,yield:[2,3],c:'#e8823a'},wheat:{n:'麥種',price:25,grow:300,yield:[2,4],c:'#e8c860'},berry:{n:'野莓苗',price:40,grow:480,yield:[3,5],c:'#c0304a'}};
const RECIPES=[
 {id:'grillfish',n:'烤魚串',need:{fish:1},eff:{heal:120},d:'立刻回復 120 HP'},
 {id:'stew',n:'香草燉肉',need:{meat:1,herb:1},eff:{buff:'atk',t:300},d:'5 分鐘內攻擊 +15%'},
 {id:'berrypie',n:'野莓派',need:{berry:2,wheat:1},eff:{buff:'swift',t:300},d:'5 分鐘內移動 +15%、暴擊 +5%'},
 {id:'fishsoup',n:'鮮魚蘿蔔湯',need:{fish:2,carrot:1},eff:{buff:'regen',t:300},d:'5 分鐘內每秒回復 1.5% HP'},
 {id:'feast',n:'浮城定食',need:{rare:1,carrot:1,wheat:1},eff:{buff:'feast',t:300},d:'5 分鐘內攻擊 +10%、防禦 +6、暴擊 +5%'},
 {id:'bread',n:'雪麥麵包',need:{wheat:2},eff:{heal:220},d:'立刻回復 220 HP。每個人都喜歡的禮物',cond:()=>p.side.rin===2}];
const BUFFN={atk:'力量',swift:'輕快',regen:'回復',feast:'飽足',home:'家的溫暖'};
const LIKEFOOD={rin:'berrypie',mika:'grillfish',dou:'fishsoup',elder:'stew',lia:'berrypie',kaz:'stew',tao:'grillfish'};
const FURN={table:{n:'木桌',price:120,cf:3,w:56,h:36,c:'#8a5a32'},chair:{n:'木椅',price:60,cf:2,w:24,h:24,c:'#a06a3a'},
 rug:{n:'編織地毯',price:150,cf:4,w:96,h:60,c:'#a8324a',flat:1},plant:{n:'盆栽',price:80,cf:3,w:24,h:24,c:'#3a7a3a'},
 shelf:{n:'書架',price:240,cf:5,w:66,h:22,c:'#6a4a2a'},lamp:{n:'立燈',price:200,cf:4,w:18,h:18,c:'#f2d27a'},
 tank:{n:'魚缸',price:350,cf:7,w:52,h:30,c:'#4a9ad0'},sofa:{n:'布沙發',price:420,cf:8,w:84,h:34,c:'#5a6fb0'}};
const matN=k=>MATS[k]?MATS[k].n:k;

/* ---------- 存檔欄位 ---------- */
function lifeInit(){p.roster=p.roster||[];p.reqKill=p.reqKill==null?(p.stat.kills||0):p.reqKill;p.mats=p.mats||{};p.foods=p.foods||{};p.seeds=p.seeds||{};p.furn=p.furn||{};p.home=p.home||{items:[]};p.garden=p.garden||[null,null,null,null];
 p.buff=p.buff||null;p.stat.fish=p.stat.fish||0;p.stat.cook=p.stat.cook||0;p.stat.harvest=p.stat.harvest||0}
const addMat=(k,n)=>{p.mats[k]=(p.mats[k]||0)+n};
const comfort=()=>5+p.home.items.reduce((s,i)=>s+(FURN[i.f]?FURN[i.f].cf:0),0);

/* ---------- 加成 ---------- */
function buffV(){const b=p.buff;if(!b||b.t<=0)return {};return {atk:{atk:.15},swift:{spd:.15,crit:.05},regen:{regen:.015},feast:{atk:.1,def:6,crit:.05},home:{hp:Math.min(.4,comfort()/100)}}[b.id]||{}}
function setBuff(id,t){p.buff={id,t};recalc();toast('獲得效果「'+BUFFN[id]+'」','#ffd36b')}
function buffTick(dt){const b=p.buff;if(!b)return;b.t-=dt;const v=buffV();
 if(v.regen&&S.mode==='play'&&p.hp<p.max){p.hp=Math.min(p.max,p.hp+p.max*v.regen*dt)}
 if(b.t<=0){p.buff=null;recalc();toast('效果「'+BUFFN[b.id]+'」結束了','#9aa6bd')}}

/* ---------- 料理 ---------- */
function pickIng(tag,used){const ks=Object.keys(p.mats).filter(k=>p.mats[k]-(used[k]||0)>0&&MATS[k]&&(tag==='fish'?MATS[k].fish&&!MATS[k].rare:tag==='rare'?MATS[k].rare:k===tag));
 if(!ks.length&&tag==='fish')return pickIng('rare',used);return ks.sort((a,b)=>MATS[a].v-MATS[b].v)[0]}
function plan(r){const used={};for(const tag in r.need){for(let i=0;i<r.need[tag];i++){const k=pickIng(tag,used);if(!k)return null;used[k]=(used[k]||0)+1}}return used}
function cook(id){const r=RECIPES.find(x=>x.id===id),u=plan(r);if(!u)return;for(const k in u)p.mats[k]-=u[k];
 p.foods[id]=(p.foods[id]||0)+1;p.stat.cook++;dprog('cook',1);toast('做好了：'+r.n,'#ffd36b');sfx(520,.15,'triangle',.04);setTimeout(()=>sfx(780,.2,'triangle',.04),120)}
function eat(id){if(!p.foods[id])return;const r=RECIPES.find(x=>x.id===id);p.foods[id]--;
 if(r.eff.heal){const h=Math.min(r.eff.heal,p.max-p.hp);p.hp+=h;num(p.x,p.y-28,'+'+h,'#7dff9b')}
 if(r.eff.buff)setBuff(r.eff.buff,r.eff.t);sfx(700,.15,'sine',.04)}
function giveFood(id,f){if(!p.foods[f])return;p.foods[f]--;const like=LIKEFOOD[id]===f||f==='bread';
 runDialog([{who:id,t:like?'這是我最喜歡的……你怎麼知道？謝謝你！':'聞起來好香，謝謝。',ex:'smile',mood:'warm'}],()=>addAff(id,like?12:5))}

/* ---------- 釣魚 ---------- */
function startFish(a){if(S.fish)return;p.face=Math.atan2(a.py-p.y,a.px-p.x);p.act=null;
 S.fish={st:'wait',t:2+R()*3.5,spot:a,bx:a.px+(R()-.5)*30,by:a.py+(R()-.5)*20};sfx(400,.12,'sine',.03);toast('拋竿了，看到「！」就按收竿','#bfe8ff')}
function fishPress(){const f=S.fish;if(!f)return;
 if(f.st==='wait'){S.fish=null;toast('太早拉竿了，魚嚇跑了','#9aa6bd');return}
 if(f.st==='bite'){const tbl=FISHT[f.spot.ft],tot=tbl.reduce((s,x)=>s+x[1],0);let r=R()*tot,k=tbl[0][0];for(const [id,w] of tbl){if((r-=w)<0){k=id;break}}
  const rare=MATS[k]&&MATS[k].rare;f.k=k;f.st='reel';f.need=rare?3:1;f.hits=0;f.m=0;f.dir=1;f.sp=rare?1.6:1.1;newZone(f);sfx(900,.1,'square',.04);return}
 if(f.st==='reel'){if(Math.abs(f.m-f.zc)<=f.zw/2){f.hits++;sfx(1000+f.hits*150,.08,'square',.04);if(f.hits>=f.need)return landFish(f);newZone(f);f.sp*=1.15}
  else{S.fish=null;toast('線斷了……魚跑掉了','#ff8a8a');sfx(150,.25,'sawtooth',.04)}}}
function newZone(f){f.zw=MATS[f.k]&&MATS[f.k].rare?.16:.24;f.zc=f.zw/2+R()*(1-f.zw)}
function landFish(f){S.fish=null;
 if(f.k==='coin'){const g=rint(15,40);p.gold+=g;toast('釣到了被丟進噴水池的金幣 '+g+' 枚！','#f2c66d');return}
 addMat(f.k,1);p.stat.fish++;dprog('fish',1);const M=MATS[f.k];toast('釣到了「'+M.n+'」'+(M.rare?'！稀有！':''),M.rare?'#ffb347':'#bfe8ff');
 if(M.rare)chat('系統',p.name+' 釣到了稀有的 '+M.n,'sys');sfx(660,.2,'triangle',.05);setTimeout(()=>sfx(990,.25,'triangle',.05),120)}
function fishUpdate(dt,ml){const f=S.fish;if(!f)return;if(ml>.3||p.act){S.fish=null;toast('收竿了','#9aa6bd');return}
 if(f.st==='wait'){f.t-=dt;if(f.t<=0){f.st='bite';f.t=.85;sfx(1200,.08,'square',.05)}}
 else if(f.st==='bite'){f.t-=dt;if(f.t<=0){S.fish=null;toast('魚跑了，下次快一點','#9aa6bd')}}
 else if(f.st==='reel'){f.m+=f.dir*f.sp*dt;if(f.m>1){f.m=1;f.dir=-1}if(f.m<0){f.m=0;f.dir=1}}}

/* ---------- 採集與菜園 ---------- */
function gather(a){a.used=true;const n=rint(1,2);addMat(a.mat,n);toast('採到 '+matN(a.mat)+' ×'+n,'#7dff9b');sfx(880,.08,'sine',.03);burst(a.x,a.y,a.mat==='berry'?'#e04a6a':'#7ad36a',8,100)}
const plotStage=g=>!g?-1:clamp((Date.now()-g.t0)/1000/SEEDS[g.s].grow,0,1);
function plotAct(a){const g=p.garden[a.i];
 if(!g){openMenu(['plant']);S.plot=a.i;return}
 if(plotStage(g)<1){const left=Math.ceil(SEEDS[g.s].grow*(1-plotStage(g)));toast(SEEDS[g.s].n.replace('種子','').replace('苗','')+'還在長，大約再 '+(left>60?Math.ceil(left/60)+' 分鐘':left+' 秒'),'#cfd6e4');return}
 const S2=SEEDS[g.s],n=rint(S2.yield[0],S2.yield[1]);addMat(g.s,n);p.garden[a.i]=null;p.stat.harvest+=n;dprog('harvest',n);
 toast('收成了 '+matN(g.s)+' ×'+n,'#7dff9b');sfx(780,.15,'triangle',.04);burst(a.x,a.y,S2.c,12,120);save()}
function plant(s){const i=S.plot;if(i==null||p.garden[i]||!p.seeds[s])return;p.seeds[s]--;p.garden[i]={s,t0:Date.now()};S.plot=null;closeMenu();toast('種下了 '+SEEDS[s].n+'，現實時間 '+Math.round(SEEDS[s].grow/60)+' 分鐘後可以收成','#7dff9b');save()}

/* ---------- 自己的家 ---------- */
function makeHouse(){const size=640;
 const acts=[{k:'bed',n:'床：休息存檔',x:150,y:170},{k:'stove',n:'爐灶：料理',x:490,y:160},{k:'door',n:'出門',x:320,y:590}];
 return {kind:'town',house:true,fi:-3,home:-1,size,start:{x:320,y:520},bld:[],acts,trees:[],rocks:[],pools:[],pillars:[],
  solids:[{x:90,y:100,w:120,h:60,rect:true},{x:450,y:100,w:80,h:50,rect:true}],pat:makeWood()}}
function makeWood(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 for(let y=0;y<128;y+=16){g.fillStyle=['#8a6440','#7e5a38','#946c46','#866040'][y/16%4];g.fillRect(0,y,128,16);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y+15,128,1);g.fillRect((y*37)%128,y,1,16)}
 return ctx.createPattern(c,'repeat')}
function houseActs(){if(!WD.house)return [];return p.home.items.map((it,i)=>({k:'furn',i,n:'收起'+FURN[it.f].n,x:it.x,y:it.y+FURN[it.f].h/2+14}))}
function placeSpot(){const g=40;return {x:clamp(Math.round((p.x+Math.cos(p.face)*50)/g)*g,90,550),y:clamp(Math.round((p.y+Math.sin(p.face)*50)/g)*g,200,540)}}
function placeFurn(){const f=S.placing,s=placeSpot();if(!f||!p.furn[f])return;p.furn[f]--;p.home.items.push({f,x:s.x,y:s.y});S.placing=null;toast('擺好了：'+FURN[f].n+'（舒適度 '+comfort()+'）','#ffd36b');sfx(500,.1,'sine',.04);save()}
function pickupFurn(a){const it=p.home.items[a.i];if(!it)return;p.home.items.splice(a.i,1);p.furn[it.f]=(p.furn[it.f]||0)+1;toast('收起了 '+FURN[it.f].n,'#cfd6e4');save()}
function homeRest(){rest();setBuff('home',600);toast('在家睡了一覺。舒適度 '+comfort()+'，HP 上限 +'+Math.round(Math.min(.4,comfort()/100)*100)+'%（10 分鐘）','#ffd36b');
 const pb=p.partner&&S.bots.find(b=>b.cid===p.partner);if(pb)say(pb,pick(['早安。今天也要平安回來喔。','這個家，越來越像家了。','我做了早餐，吃完再出門。']))}

/* ---------- 節點 ---------- */
function fieldNodes(F,id){const nodes=[];reseed((id+9)*131);
 for(let i=0;i<7;i++){const x=150+rnd()*1700,y=760+rnd()*1100;nodes.push({k:'gather',mat:rnd()<.5?'berry':'herb',x,y,n:'採集'})}
 return nodes}
function lifeNearList(){const L=(WD.acts||[]).concat(WD.nodes?WD.nodes.filter(n=>!n.used):[],houseActs());return L}

/* ---------- 繪圖 ---------- */
function drawPond(o){ctx.fillStyle='#6a6458';ctx.beginPath();ctx.ellipse(o.x,o.y,o.r+8,o.r*.66+8,0,0,TAU);ctx.fill();
 ctx.fillStyle=o.ice?'#cfe6f2':'#3f7fa8';ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,o.r*.66,0,0,TAU);ctx.fill();
 if(o.ice){circ(o.x,o.y-o.r*.66+26,16,'#2a5a7a')}
 ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(o.x+(i?-30:24),o.y+(i?10:-6),(S.t*14+i*20)%30,(S.t*14+i*20)%30*.5,0,0,TAU);ctx.stroke()}}
function drawNode(n){if(n.used)return;if(n.k==='gather'){ctx.fillStyle='rgba(0,0,0,.25)';ell(n.x+3,n.y+6,16,6);circ(n.x,n.y-4,14,n.mat==='berry'?'#2f5a2a':'#3a7a3a');circ(n.x-7,n.y-8,8,n.mat==='berry'?'#3a6a32':'#4f9a44');
  if(n.mat==='berry')for(let i=0;i<5;i++)circ(n.x-8+i*4,n.y-6+(i%2)*6,2.6,'#e04a6a');else{ctx.fillStyle='#9fe07a';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(n.x-6+i*6,n.y-14,2.5,6,-.4+i*.4,0,TAU);ctx.fill()}}
  ctx.globalAlpha=.5+Math.sin(S.t*4+n.x)*.4;circ(n.x+10,n.y-18,2,'#fff6d8');ctx.globalAlpha=1}
 else if(n.k==='fish'){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;const r=(S.t*16+n.x)%20;ctx.beginPath();ctx.ellipse(n.px,n.py,6+r,(6+r)*.5,0,0,TAU);ctx.stroke()}}
function drawPlot(a){const g=p.garden[a.i],st=plotStage(g);ctx.fillStyle='#5a3e26';ctx.fillRect(a.x-26,a.y-18,52,36);ctx.fillStyle='#6e4c2e';for(let i=0;i<3;i++)ctx.fillRect(a.x-24,a.y-14+i*12,48,5);
 if(g){const c=SEEDS[g.s].c;if(st<.34){circ(a.x-10,a.y-4,3,'#7ad36a');circ(a.x+10,a.y+6,3,'#7ad36a')}else if(st<1){ctx.fillStyle='#5aa84a';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(a.x-15+i*10,a.y-6,3,9,0,0,TAU);ctx.fill()}}
  else{ctx.fillStyle='#5aa84a';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(a.x-15+i*10,a.y-10,3,11,0,0,TAU);ctx.fill();circ(a.x-15+i*10,a.y-1,5,c)}ctx.globalAlpha=.6+Math.sin(S.t*5)*.4;circ(a.x+20,a.y-22,3,'#fff6d8');ctx.globalAlpha=1}}}
function drawFurn(it,ghost){const F=FURN[it.f],x=it.x,y=it.y;ctx.globalAlpha=ghost?.55:1;
 if(!F.flat){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-F.w/2+4,y-F.h/2+6,F.w,F.h)}
 ctx.fillStyle=F.c;ctx.fillRect(x-F.w/2,y-F.h/2,F.w,F.h);
 if(it.f==='rug'){ctx.strokeStyle='#f2d27a';ctx.lineWidth=3;ctx.strokeRect(x-F.w/2+6,y-F.h/2+6,F.w-12,F.h-12)}
 if(it.f==='plant'){circ(x,y-14,14,'#3f8a3a');circ(x-6,y-20,8,'#5aa84a')}
 if(it.f==='lamp'){const g=ctx.createRadialGradient(x,y-26,2,x,y-26,60);g.addColorStop(0,'rgba(255,220,140,.5)');g.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=g;ctx.fillRect(x-60,y-86,120,120);circ(x,y-26,10,'#ffe8a8')}
 if(it.f==='shelf'){for(let i=0;i<6;i++){ctx.fillStyle=['#a8324a','#3b5fb0','#2f7a3a','#b07a2a'][i%4];ctx.fillRect(x-F.w/2+4+i*10,y-F.h/2+3,7,F.h-6)}}
 if(it.f==='tank'){ctx.fillStyle='rgba(180,230,255,.6)';ctx.fillRect(x-F.w/2+3,y-F.h/2+3,F.w-6,F.h-6);circ(x-8+Math.sin(S.t*2)*10,y,3.5,'#ffb347')}
 if(it.f==='sofa'){ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x-F.w/2+6,y-F.h/2+4,F.w-12,10)}
 if(it.f==='table'){ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(x-F.w/2+3,y-F.h/2+3,F.w-6,6)}
 ctx.globalAlpha=1}
function lifeGroundHouse(){const Z=WD.size;ctx.fillStyle='#3a2e28';ctx.fillRect(0,0,Z,Z);ctx.fillStyle=WD.pat;ctx.fillRect(60,80,Z-120,Z-120);
 ctx.fillStyle='#c9b8a0';ctx.fillRect(60,40,Z-120,60);ctx.fillStyle='#a8967e';for(let x=80;x<Z-80;x+=60)ctx.fillRect(x,48,40,44);
 ctx.fillStyle='#5a3d26';ctx.fillRect(Z/2-40,Z-62,80,22)}
function lifeDraw(dr){
 if(WD.pond)drawPond(WD.pond);if(WD.lake)drawPond(WD.lake);
 for(const n of WD.nodes||[])if(n.k==='fish')drawNode(n);
 for(const a of WD.acts||[])if(a.k==='plot')drawPlot(a);
 for(const n of WD.nodes||[])if(n.k==='gather'&&!n.used)dr(n.y,()=>drawNode(n));
 if(WD.house){for(const it of p.home.items)if(FURN[it.f].flat)drawFurn(it);
  dr(160,()=>{ctx.fillStyle='#e8e0d0';ctx.fillRect(90,100,120,60);ctx.fillStyle='#5a7ab0';ctx.fillRect(90,124,120,36);ctx.fillStyle='#fff';ctx.fillRect(96,106,34,16)});
  dr(150,()=>{ctx.fillStyle='#4a4a52';ctx.fillRect(450,100,80,50);ctx.fillStyle=Math.sin(S.t*8)>0?'#ff8a3a':'#ffb347';ctx.fillRect(470,112,40,14)});
  for(const it of p.home.items)if(!FURN[it.f].flat)dr(it.y+FURN[it.f].h/2,()=>drawFurn(it));
  if(S.placing)dr(9999,()=>drawFurn({f:S.placing,...placeSpot()},true))}
 if(S.fish){const f=S.fish,hx=p.x+Math.cos(p.face)*14,hy=p.y+Math.sin(p.face)*14-10;dr(p.y+1,()=>{ctx.strokeStyle='#5a3d26';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,p.y-4);ctx.lineTo(hx+Math.cos(p.face)*20,hy+Math.sin(p.face)*20-16);ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx+Math.cos(p.face)*20,hy+Math.sin(p.face)*20-16);ctx.lineTo(f.bx,f.by);ctx.stroke();
   const bob=f.st==='bite'?Math.sin(S.t*40)*3+3:Math.sin(S.t*3)*1.5;circ(f.bx,f.by+bob,5,'#ff5a5a');circ(f.bx,f.by+bob-3,3,'#fff');
   if(f.st==='bite'){ctx.font=`900 26px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#ffd36b';ctx.fillText('！',p.x,p.y-40)}})}}
function lifeHUD(){
 const f=S.fish;if(f&&f.st==='reel'){const w=Math.min(360,W*.5),x=(W-w)/2,y=H-90;ctx.fillStyle='rgba(10,15,30,.85)';ctx.fillRect(x-12,y-30,w+24,58);
  ctx.textAlign='center';ctx.font=`700 13px ${FONT}`;ctx.fillStyle='#bfe8ff';ctx.fillText('標記在綠色區域時按「收竿」（'+f.hits+'/'+f.need+'）',W/2,y-12);
  ctx.fillStyle='#2a3448';ctx.fillRect(x,y,w,16);ctx.fillStyle='#58e07a';ctx.fillRect(x+w*(f.zc-f.zw/2),y,w*f.zw,16);ctx.fillStyle='#fff';ctx.fillRect(x+w*f.m-3,y-4,6,24)}
 if(S.placing){ctx.textAlign='center';ctx.font=`700 14px ${FONT}`;ctx.fillStyle='rgba(10,15,30,.8)';ctx.fillRect(W/2-170,H-60,340,30);ctx.fillStyle='#ffd36b';ctx.fillText('移動到想放的位置，按「放這裡」；打開選單可取消',W/2,H-40)}
 if(p.buff&&p.buff.t>0){ctx.textAlign='right';ctx.font=`700 12px ${FONT}`;ctx.fillStyle='#ffd36b';ctx.fillText(BUFFN[p.buff.id]+' '+Math.ceil(p.buff.t/60)+'分',14+Math.min(200,W*.3)+14,80)}}
