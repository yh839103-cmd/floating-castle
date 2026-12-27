/* 百層浮城：商店、鐵匠、裝備、角色等選單的進階版面，以及地圖介面。買賣規則仍由 ui.js 處理，這裡只負責呈現 */
const ic=(k,id,c)=>`<canvas class="ic ${c||''}" width="160" height="160" data-ic="${k}:${id}"></canvas>`;
let shC='sup',shS=null,eqS=null,smS='weapon';
const RCLS=['r0','r1','r2'];
const stage=(k,cap)=>`<div class="stage"><div class="halo"></div><canvas id="stage" width="720" height="720" data-item="${k}"></canvas>${cap||''}<small class="spin">拖曳可旋轉</small></div>`;
function statOf(it,id){const pl=id?p.plus[id]||0:0;return {攻擊:(it.atk||0)+(it.slot==='weapon'?pl*2:0),防禦:(it.def||0)+(it.slot==='armor'?pl:0),HP:(it.hp||0)+(it.slot==='armor'?pl*6:it.slot==='acc'?pl*5:0),力量:it.str||0,敏捷:it.agi||0,體質:it.vit||0,暴擊:Math.round((it.crit||0)*100)}}
function compare(id){const it=ITEMS[id],c=p.eq[it.slot],a=statOf(it,id),b=c?statOf(ITEMS[c],c):{};if(c===id)return '';
 return `<div class="cmp"><h4>和目前裝備比較</h4>${Object.keys(a).filter(k=>a[k]||b[k]).map(k=>{const d=a[k]-(b[k]||0);return `<div><span>${k}</span><b>${a[k]}${k==='暴擊'?'%':''}</b><em class="${d>0?'up':d<0?'dn':''}">${d>0?'+'+d:d<0?d:'相同'}</em></div>`}).join('')}</div>`}
const btn=(a,t,dis,c)=>`<button class="buy ${c||''}" ${a} ${dis?'disabled':''}>${t}</button>`,coin=n=>`<span class="coin">${n}</span>`;
const SHC={sup:['補給',()=>['pot:1']],gear:['裝備',()=>SHOP.map(classItem).map(i=>'item:'+i)],gift:['禮物',()=>Object.keys(GIFTS).map(i=>'gift:'+i)],seed:['種子',()=>Object.keys(SEEDS).map(i=>'seed:'+i)],furn:['家具',()=>Object.keys(FURN).map(i=>'furn:'+i)],sm:['賣素材',()=>Object.keys(p.mats).filter(k=>p.mats[k]>0&&MATS[k]).map(i=>'mat:'+i)],se:['賣裝備',()=>p.bag.filter(id=>!Object.values(p.eq).includes(id)).map(i=>'item:'+i)]};
const split=k=>{const i=k.indexOf(':');return [k.slice(0,i),k.slice(i+1)]};
/* 一件商品的名稱、說明、價格、數量與按鈕 */
function goods(k){const [t,id]=split(k),G=p.gold,sell=shC==='se';
 if(t==='pot')return {n:POTION.n,d:`回復 ${POTION.heal} HP，並解除中毒。`,pr:POTION.price,own:p.pot,b:btn('data-pot="1"','買 1 瓶',G<POTION.price)+btn('data-pot="5"',`買 5 瓶（${POTION.price*5}）`,G<POTION.price*5)};
 if(t==='gift')return {n:GIFTS[id].n,d:'送給喜歡它的人，好感會增加更多。',pr:GIFTS[id].price,own:p.gifts[id],b:btn(`data-gift="${id}"`,'購買',G<GIFTS[id].price)};
 if(t==='seed'){const s=SEEDS[id];return {n:s.n,d:`種在晨霧村的菜園，約 ${Math.round(s.grow/60)} 分鐘成熟，收成 ${s.yield[0]}～${s.yield[1]} 個。`,pr:s.price,own:p.seeds[id]||0,b:btn(`data-seed="${id}"`,'購買',G<s.price)}}
 if(t==='furn'){const f=FURN[id];return {n:f.n,d:`擺在小屋裡，舒適度 +${f.cf}。`,pr:f.price,own:p.furn[id]||0,b:btn(`data-furn="${id}"`,'購買',G<f.price)}}
 if(t==='mat')return {n:matN(id),d:MATS[id].rare?'稀有素材，也可以拿來做菜。':'可以拿來做菜，也可以賣掉。',pr:MATS[id].v,own:p.mats[id],b:btn(`data-sellm="${id}"`,'賣出 1 個',0,'sell')};
 const it=ITEMS[id],own=p.bag.includes(id);if(sell){const v=Math.round(itemValue(it)*.4);return {n:nm(id),r:it.r,d:desc(it,id),pr:v,b:btn(`data-sell="${id}"`,'賣出',0,'sell'),x:compare(id)}}
 return {n:it.n,r:it.r,d:desc(it),pr:it.price,b:btn(`data-buy="${id}"`,own?'已擁有':'購買',own||G<it.price),x:compare(id)}}
const RICH={
 shop(){const L=SHC[shC][1]();if(!L.includes(shS))shS=L[0]||null;const g=shS&&goods(shS),sell=shC==='sm'||shC==='se';
  return `<div class="rich"><div class="left">${g?stage(shS)+`<div class="info"><h3 class="${RCLS[g.r||0]}">${g.n}</h3><p>${g.d}</p>${g.x||''}<div class="price"><span>${sell?'賣價':'價格'}</span>${coin(g.pr)}${g.own!=null?`<span class="own">持有 ${g.own}</span>`:''}</div><div class="acts">${g.b}</div>${!sell&&p.gold<g.pr?'<p class="poor">金幣不夠</p>':''}</div>`:'<p class="empty">目前沒有可以賣的東西。</p>'}</div>
  <div class="right"><div class="cats">${Object.keys(SHC).map(c=>`<button data-shc="${c}" class="${c===shC?'on':''} ${c[0]==='s'&&c.length===2?'sellc':''}">${SHC[c][0]}</button>`).join('')}</div><div class="grid" data-keep="g${shC}">${L.map(k=>{const [t,id]=split(k),q=goods(k);return `<button class="card ${RCLS[q.r||0]} ${k===shS?'on':''} ${!sell&&p.gold<q.pr?'poor':''}" data-shs="${k}">${ic(t,id)}<strong>${q.n}</strong>${coin(q.pr)}${q.own?`<i class="cnt">${q.own}</i>`:''}</button>`}).join('')}</div></div></div>`},
 eq(){const SL=[['weapon','武器'],['armor','防具'],['acc','飾品']];if(!eqS||!p.bag.includes(eqS))eqS=p.eq.weapon||p.bag[0];const it=ITEMS[eqS],on=it&&p.eq[it.slot]===eqS;if(window.R3)R3.try=eqS;
  return `<div class="rich"><div class="left">${stage('hero')}<div class="slots">${SL.map(([s,n])=>{const id=p.eq[s];return `<button class="slotb ${id?RCLS[ITEMS[id].r]:''}" ${id?`data-eqs="${id}"`:'disabled'}>${id?ic('item',id):''}<small>${n}</small><strong>${id?nm(id):'未裝備'}</strong></button>`}).join('')}</div></div>
  <div class="right">${it?`<div class="detail ${RCLS[it.r]}">${ic('item',eqS,'lg')}<div><small>${RN[it.r]}</small><h3>${nm(eqS)}</h3><p>${desc(it,eqS)}</p>${btn(`data-eq="${eqS}"`,on?'已裝備':canEquip(eqS)?'裝備':'職業不符',on||!canEquip(eqS))}</div>${compare(eqS)}</div>`:''}<div class="grid" data-keep="eq">${p.bag.map(id=>{const t=ITEMS[id];return `<button class="card ${RCLS[t.r]} ${id===eqS?'on':''}" data-eqs="${id}">${ic('item',id)}<strong>${nm(id)}</strong>${p.eq[t.slot]===id?'<i class="cnt">裝備中</i>':''}</button>`}).join('')}</div></div></div>`},
 smith(){const S3=['weapon','armor','acc'].filter(s=>p.eq[s]);if(!S3.includes(smS))smS=S3[0];const id=p.eq[smS];if(!id)return '<p class="empty">先裝備一件武器、防具或飾品，才能強化。</p>';const it=ITEMS[id],pl=p.plus[id]||0,cost=Math.round(itemValue(it)*.5*(pl+1)),gain=smS==='weapon'?'攻擊 +2':smS==='armor'?'防禦 +1、HP +6':'HP +5',rt=Math.round((UPRATE[pl]||0)*100);
  return `<div class="rich forge"><div class="left">${stage('item:'+id)}</div><div class="right"><div class="slots">${S3.map(s=>{const i=p.eq[s];return `<button class="slotb ${RCLS[ITEMS[i].r]} ${s===smS?'on':''}" data-sms="${s}">${ic('item',i)}<strong>${nm(i)}</strong></button>`}).join('')}</div>
  <div class="info"><h3 class="${RCLS[it.r]}">${nm(id)}</h3><p>${desc(it,id)}</p><div class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<pl?'on':i===pl?'nx':''}"></i>`).join('')}</div>${pl>=10?'<p>已經強化到最高 +10。</p>':`<div class="odds"><div class="dial" style="--v:${rt}"><b>${rt}%</b><span>成功率</span></div><div><p>強化到 <b>+${pl+1}</b></p><p class="up">${gain}</p><p>費用 ${coin(cost)}</p></div></div><div class="acts">${btn(`data-up="${id}"`,'強化',p.gold<cost,'forgeb')}</div>`}<p class="hint">+3 以前一定成功，之後越來越難。失敗只會損失金幣，裝備不會壞。</p></div></div></div>`},
 stat:h=>(window.R3&&(R3.try=''),1)&&`<div class="rich"><div class="left">${stage('hero')}</div><div class="right pad">${h}</div></div>`,
 inn:h=>`<div class="pad">${h}</div>`};
/* 其他頁面：替每一列補上 3D 圖示 */
const ICMAP={eat:'food',cook:'food',plant:'seed',place:'furn',rec:'npc'};
function enrich(){if(!(window.R3&&R3.ready)){return}const B=$('mBody'),NN={};for(const k in NPCS)NN[NPCS[k].n]=k;for(const k in COMP)NN[COMP[k].n]=k;
 for(const el of B.querySelectorAll('.item,.sk')){if(el.querySelector('.ic'))continue;let key=null;for(const b of el.querySelectorAll('button'))for(const a in ICMAP)if(b.dataset[a])key=ICMAP[a]+':'+b.dataset[a];if(!key&&(mTab==='rel'||mTab==='party')){const s=el.querySelector('strong'),n=s&&NN[s.textContent.trim()];if(n)key='npc:'+n}if(key){const [t,id]=split(key);el.insertAdjacentHTML('afterbegin',ic(t,id,t==='npc'?'face':''));el.classList.add('hasic')}}
 if(mTab==='bag')for(const el of B.querySelectorAll('.row')){const t=(el.firstElementChild||el).textContent.replace('（稀有）','').trim();const k=Object.keys(MATS).find(k=>MATS[k].n===t),s=Object.keys(SEEDS).find(k=>SEEDS[k].n===t);if(k||s){el.insertAdjacentHTML('afterbegin',ic(k?'mat':'seed',k||s,'sm'));el.classList.add('hasic')}}
 for(const c of B.querySelectorAll('canvas[data-ic]')){const [k,id]=split(c.dataset.ic);R3.icon(c,k,id)}}
let upFx=0;
function richClick(d){if(d.shc){shC=d.shc;shS=null;sfx(520,.06,'sine',.03);renderMenu();return true}if(d.shs){shS=d.shs;sfx(620,.05,'sine',.03);renderMenu();return true}if(d.eqs){eqS=d.eqs;sfx(620,.05,'sine',.03);renderMenu();return true}if(d.sms){smS=d.sms;sfx(620,.05,'sine',.03);renderMenu();return true}
 if(d.up){const a=p.plus[d.up]||0,g=p.gold;setTimeout(()=>{if(p.gold===g)return;const s=document.querySelector('.stage');if(s)s.classList.add((p.plus[d.up]||0)>a?'win':'lose')},0)}return false}
/* 展示台拖曳旋轉 */
let spin=null;$('mBody').addEventListener('pointerdown',e=>{if(e.target.id==='stage'){spin=e.clientX;e.target.setPointerCapture(e.pointerId)}});$('mBody').addEventListener('pointermove',e=>{if(spin!=null){R3.spin((e.clientX-spin)*.012);spin=e.clientX}});for(const t of ['pointerup','pointercancel'])$('mBody').addEventListener(t,()=>{spin=null});

/* ---------- 地圖 ---------- */
let mapOpen=false;const MP=new Map();let pin0=0;
function openMap(){if(mapOpen)return;if(!(window.R3&&R3.ready)){toast('地圖還在載入','#9aa6bd');return}if(WD.house){toast('小屋裡用不到地圖','#9aa6bd');return}
 mapOpen=true;joy=null;look=null;for(const k in keys)keys[k]=false;R3.openMap();$('map').classList.add('on');document.body.classList.add('mapping');sfx(330,.25,'sine',.04);
 $('mapN').textContent=WD.village?'晨霧村':WD.kind==='town'?'起始之鎮':WD.fi===-2?'新手原野':'第 '+WD.fi+' 層 · '+WD.F.n;$('mapD').textContent=WD.kind==='town'?'主線：'+QUESTS[p.story]:S.portal?'傳送門已開啟':S.gate?'祭壇已開啟':`擊倒怪物 ${Math.min(S.kills,S.need)} / ${S.need}，祭壇才會開啟`;
 const L=R3.places().filter(o=>!o.minor&&o.k!=='foe');$('mapL').innerHTML='';for(const o of L){const b=document.createElement('button'),i=document.createElement('i');i.className='pk '+o.k;b.append(i,o.n);b.addEventListener('click',()=>{for(const x of $('mapL').children)x.classList.remove('on');b.classList.add('on');R3.mapGo(o.x,o.y,o.k);sfx(620,.05,'sine',.03)});$('mapL').append(b)}
 const a=document.createElement('button');a.className='all';a.textContent='看整張地圖';a.addEventListener('click',()=>{for(const x of $('mapL').children)x.classList.remove('on');const q=WD.size/2;R3.mapGo(q,q);R3.map.td=WD.size/25*1.75});$('mapL').append(a)}
function closeMap(){if(!mapOpen)return;mapOpen=false;MP.clear();R3.closeMap();$('map').classList.remove('on');document.body.classList.remove('mapping');sfx(260,.15,'sine',.03)}
$('mapX').addEventListener('click',closeMap);
{const m=$('map');m.addEventListener('contextmenu',e=>e.preventDefault());m.addEventListener('wheel',e=>{if(e.target.closest('aside'))return;R3.mapZoom(Math.exp(clamp(e.deltaY,-240,240)*.0013))},{passive:true});
 m.addEventListener('pointerdown',e=>{if(e.target.closest('button,aside'))return;m.setPointerCapture(e.pointerId);MP.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.button===1||e.shiftKey});pin0=0});
 m.addEventListener('pointermove',e=>{const q=MP.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;if(MP.size===2){const [a,b]=[...MP.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pin0)R3.mapZoom(pin0/d);pin0=d;R3.mapDrag(dx/2,dy/2,true)}else R3.mapDrag(dx,dy,q.pan)});
 for(const t of ['pointerup','pointercancel'])m.addEventListener(t,e=>{MP.delete(e.pointerId);pin0=0})}

/* ---------- 小地圖：俯瞰底圖＋徽章圖示，跟著鏡頭轉 ---------- */
const miniR=()=>H<520?46:Math.min(96,H*.115),miniC=()=>{const r=miniR();return [W-20-r,54+r,r]};
function miniHit(x,y){const [cx,cy,r]=miniC();return Math.hypot(x-cx,y-cy)<r+10||(Math.abs(x-cx)<r&&y>cy&&y<cy+r+30)}
/* 徽章圖案，畫在 -1～1 的範圍 */
const GLY={shop:g=>{g.moveTo(-.62,-.2);g.lineTo(.62,-.2);g.lineTo(.5,.7);g.lineTo(-.5,.7);g.closePath();g.moveTo(-.3,-.2);g.bezierCurveTo(-.3,-.95,.3,-.95,.3,-.2)},home:g=>{g.moveTo(-.75,.02);g.lineTo(0,-.7);g.lineTo(.75,.02);g.moveTo(-.5,0);g.lineTo(-.5,.66);g.lineTo(.5,.66);g.lineTo(.5,0)},fish:g=>{g.moveTo(-.75,0);g.quadraticCurveTo(-.1,-.62,.4,0);g.quadraticCurveTo(-.1,.62,-.75,0);g.moveTo(.35,0);g.lineTo(.8,-.38);g.lineTo(.8,.38);g.closePath()},gather:g=>{g.moveTo(0,.75);g.lineTo(0,-.1);g.quadraticCurveTo(-.72,-.05,-.7,-.65);g.quadraticCurveTo(-.05,-.6,0,-.1);g.quadraticCurveTo(.1,-.5,.7,-.5);g.quadraticCurveTo(.65,.12,0,.1)},road:g=>{g.moveTo(-.5,.7);g.lineTo(-.5,-.1);g.arc(0,-.1,.5,Math.PI,0);g.lineTo(.5,.7)},npc:g=>{g.moveTo(.32,-.35);g.arc(0,-.35,.32,0,7);g.moveTo(-.62,.7);g.quadraticCurveTo(-.55,.12,0,.12);g.quadraticCurveTo(.55,.12,.62,.7)},boss:g=>{g.moveTo(-.7,.5);g.lineTo(-.75,-.45);g.lineTo(-.32,-.02);g.lineTo(0,-.65);g.lineTo(.32,-.02);g.lineTo(.75,-.45);g.lineTo(.7,.5);g.closePath()},quest:g=>{g.moveTo(0,-.72);g.lineTo(0,.2);g.moveTo(0,.62);g.lineTo(0,.64)}};
const MC={shop:'#ffb27a',home:'#d3b2ff',fish:'#8fdcff',gather:'#b6ec8c',road:'#a9d8ff',npc:'#ffd98a',boss:'#ff8a78',quest:'#ffe27a'};
function badge(g,k,x,y,r,hot){const c=MC[k]||'#fff';g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=hot?c:'rgba(14,18,34,.9)';g.fill();g.lineWidth=1.4;g.strokeStyle=hot?'#fff8e0':c;g.stroke();g.scale(r*.56,r*.56);g.beginPath();(GLY[k]||GLY.npc)(g);g.lineWidth=k==='quest'?.42:.26;g.lineCap=g.lineJoin='round';g.strokeStyle=hot?'#241603':c;g.stroke();g.restore()}
let mRing=null,mRk='';
function ringArt(r){const k=r+'|'+DPR;if(mRk===k)return mRing;mRk=k;const s=(r+16)*2,c=mRing=document.createElement('canvas');c.width=c.height=Math.ceil(s*DPR);const g=c.getContext('2d');g.scale(DPR,DPR);g.translate(s/2,s/2);
 const v=g.createRadialGradient(0,0,r*.62,0,0,r);v.addColorStop(0,'rgba(6,9,20,0)');v.addColorStop(1,'rgba(6,9,20,.62)');g.fillStyle=v;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 const m=g.createLinearGradient(-r,-r,r,r);m.addColorStop(0,'#fff0c4');m.addColorStop(.3,'#d9a852');m.addColorStop(.55,'#7d5522');m.addColorStop(.8,'#e8bf70');m.addColorStop(1,'#8a5f28');g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=9;g.strokeStyle='#0d1326';g.lineWidth=9;g.beginPath();g.arc(0,0,r+3,0,7);g.stroke();g.shadowBlur=0;g.strokeStyle=m;g.lineWidth=2.6;for(const q of [r-.6,r+7]){g.beginPath();g.arc(0,0,q,0,7);g.stroke()}
 g.fillStyle=m;for(let i=0;i<24;i++){g.save();g.rotate(i*Math.PI/12);g.fillRect(-.6,-r-6,1.2,i%6?3:6);g.restore()}return c}
const mFoe=new Map();
function drawMini(){const M3=window.R3&&R3.ready&&R3.mini;if(!M3||WD.house)return !!WD.house;const [cx,cy,r]=miniC(),yaw=R3.active?R3.yaw:0,span=WD.kind==='town'?780:1050,k=r*2/span,c=Math.cos(yaw),s=Math.sin(yaw),g=ctx,big=r>60;
 const pt=(x,y)=>{const dx=(x-p.x)*k,dy=(y-p.y)*k;return [dx*c-dy*s,dx*s+dy*c]};
 g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle='#1a2338';g.fill();g.clip();g.translate(cx,cy);
 if(M3.wd===WD){g.save();g.rotate(yaw);g.scale(k,k);const q=WD.size*M3.pad;g.imageSmoothingQuality='high';g.drawImage(M3.cv,WD.size/2-q/2-p.x,WD.size/2-q/2-p.y,q,q);g.restore()}
 {const v=g.createRadialGradient(0,0,2,0,0,r*.72);v.addColorStop(0,'rgba(255,246,214,.42)');v.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=v;g.beginPath();g.moveTo(0,0);g.arc(0,0,r*.72,-Math.PI/2-.42,-Math.PI/2+.42);g.fill()}
 if(WD.arena){const [x,y]=pt(WD.arena.x,WD.arena.y);g.strokeStyle=S.portal?'#7ff4e4':S.gate?'#ffd27a':'#ff8a78';g.lineWidth=2;g.globalAlpha=.75;g.beginPath();g.arc(x,y,WD.arena.r*k,0,7);g.stroke();g.globalAlpha=1}
 /* 附近的怪物用柔和的紅光表示，愈近愈清楚；路人不再顯示 */
 for(const e of S.foes){if(e.hp<=0)continue;const [x,y]=pt(e.x,e.y),d=Math.hypot(x,y);if(d>r)continue;const a=clamp(1.25-d/r,0,1)*(e.st==='chase'||e.st==='wind'||e.st==='lunge'?1:.72),R=big?8:6,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(255,120,96,${a})`);q.addColorStop(.35,`rgba(255,70,60,${a*.75})`);q.addColorStop(1,'rgba(255,50,50,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,7);g.fill()}
 for(const o of NET.list){const [x,y]=pt(o.x,o.y);g.fillStyle='#7ff4ff';g.strokeStyle='rgba(4,20,30,.9)';g.lineWidth=2;g.beginPath();g.arc(x,y,big?5:4,0,7);g.stroke();g.fill()}
 for(const b of S.bots)if(b.party){const [x,y]=pt(b.x,b.y);g.save();g.translate(x,y);g.fillStyle='#7dffb0';g.strokeStyle='rgba(6,20,14,.9)';g.lineWidth=2;g.beginPath();g.arc(0,0,big?4.5:3.5,0,7);g.stroke();g.fill();g.restore()}
 g.restore();g.save();g.translate(cx,cy);
 const rg=ringArt(r),sz=(r+16)*2;g.drawImage(rg,-sz/2,-sz/2,sz,sz);
 /* 地點徽章：重要目標超出範圍時貼在邊框上 */
 const L=[];for(const n of WD.nodes||[])if(!n.used)L.push([n.k==='fish'?'fish':'gather',n.x,n.y,0]);for(const a of WD.acts){if(a.k==='plot'&&a.i||a.folk)continue;L.push([a.npc?'npc':/^road|^gate/.test(a.k)?'road':a.k==='fish'?'fish':a.k==='home'?'home':a.k==='plot'?'gather':'shop',a.x,a.y,/^road|^gate/.test(a.k)?1:0])}
 if(WD.arena&&!(S.boss&&S.boss.hp<=0&&!S.portal))L.push(['boss',WD.arena.x,WD.arena.y,1,S.gate]);if(S.sos)L.push(['quest',S.sos.x,S.sos.y,2,1]);for(const t of activeTrigs())L.push(['quest',t.x,t.y,2,1]);
 for(const [kd,x,y,edge,hot] of L){let [a,b]=pt(x,y);const d=Math.hypot(a,b),lim=r-(big?11:8);if(d>lim){if(!edge)continue;a*=(r+2)/d;b*=(r+2)/d}const br=(big?9.5:7.5)*(edge===2?1.12+Math.sin(S.t*5)*.07:1);badge(g,kd,a,b,br,hot)}
 /* 主角箭頭 */
 g.rotate(p.face+yaw+Math.PI/2);const q=big?1:.8;g.scale(q,q);g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=5;g.beginPath();g.moveTo(0,-10.5);g.lineTo(7.5,8);g.lineTo(0,4.2);g.lineTo(-7.5,8);g.closePath();g.fillStyle='#fffdf4';g.fill();g.shadowBlur=0;g.lineWidth=1.6;g.strokeStyle='#1f9d92';g.stroke();g.restore();
 /* 北方標記與展開提示 */
 {const a=-Math.PI/2+yaw,x=cx+Math.cos(a)*(r+3),y=cy+Math.sin(a)*(r+3);g.beginPath();g.arc(x,y,big?8.5:7,0,7);g.fillStyle='#0d1326';g.fill();g.lineWidth=1.3;g.strokeStyle='#e8bf70';g.stroke();g.fillStyle='#ffe6ae';g.textAlign='center';g.font=`900 ${big?11:9}px ${FONT}`;g.fillText('北',x,y+(big?4:3.2))}
 if(big){const t='展開地圖 '+keyN(BIND.map);g.font=`700 13px ${FONT}`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(6,9,20,.75)';g.strokeText(t,cx,cy+r+28);g.fillStyle='#f6d9a0';g.fillText(t,cx,cy+r+28)}
 return true}
/* 遊戲沒有取得鍵盤時提醒（例如剛點過旁邊的聊天視窗） */
let noFocus=0;function focusHint(){if(matchMedia('(pointer:coarse)').matches||document.hasFocus()){noFocus=0;return}if(++noFocus<30)return;const t='點一下遊戲畫面，鍵盤才會有反應';ctx.textAlign='center';ctx.font=`700 16px ${FONT}`;const w=ctx.measureText(t).width+44,y=H*.2;ctx.fillStyle='rgba(10,14,28,.86)';ctx.fillRect((W-w)/2,y-26,w,42);ctx.fillStyle='#e8bf70';ctx.fillRect((W-w)/2,y+14,w,2);ctx.fillStyle='#fff';ctx.fillText(t,W/2,y+1)}
