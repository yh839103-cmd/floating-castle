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
 eq(){const SL=[['weapon','武器'],['armor','防具'],['acc','飾品']];if(!eqS||!p.bag.includes(eqS))eqS=p.eq.weapon||p.bag[0];const it=ITEMS[eqS],on=it&&p.eq[it.slot]===eqS;
  return `<div class="rich"><div class="left">${stage('hero')}<div class="slots">${SL.map(([s,n])=>{const id=p.eq[s];return `<button class="slotb ${id?RCLS[ITEMS[id].r]:''}" ${id?`data-eqs="${id}"`:'disabled'}>${id?ic('item',id):''}<small>${n}</small><strong>${id?nm(id):'未裝備'}</strong></button>`}).join('')}</div></div>
  <div class="right">${it?`<div class="detail ${RCLS[it.r]}">${ic('item',eqS,'lg')}<div><small>${RN[it.r]}</small><h3>${nm(eqS)}</h3><p>${desc(it,eqS)}</p>${btn(`data-eq="${eqS}"`,on?'已裝備':canEquip(eqS)?'裝備':'職業不符',on||!canEquip(eqS))}</div>${compare(eqS)}</div>`:''}<div class="grid" data-keep="eq">${p.bag.map(id=>{const t=ITEMS[id];return `<button class="card ${RCLS[t.r]} ${id===eqS?'on':''}" data-eqs="${id}">${ic('item',id)}<strong>${nm(id)}</strong>${p.eq[t.slot]===id?'<i class="cnt">裝備中</i>':''}</button>`}).join('')}</div></div></div>`},
 smith(){const S3=['weapon','armor','acc'].filter(s=>p.eq[s]);if(!S3.includes(smS))smS=S3[0];const id=p.eq[smS];if(!id)return '<p class="empty">先裝備一件武器、防具或飾品，才能強化。</p>';const it=ITEMS[id],pl=p.plus[id]||0,cost=Math.round(itemValue(it)*.5*(pl+1)),gain=smS==='weapon'?'攻擊 +2':smS==='armor'?'防禦 +1、HP +6':'HP +5',rt=Math.round((UPRATE[pl]||0)*100);
  return `<div class="rich forge"><div class="left">${stage('item:'+id)}</div><div class="right"><div class="slots">${S3.map(s=>{const i=p.eq[s];return `<button class="slotb ${RCLS[ITEMS[i].r]} ${s===smS?'on':''}" data-sms="${s}">${ic('item',i)}<strong>${nm(i)}</strong></button>`}).join('')}</div>
  <div class="info"><h3 class="${RCLS[it.r]}">${nm(id)}</h3><p>${desc(it,id)}</p><div class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<pl?'on':i===pl?'nx':''}"></i>`).join('')}</div>${pl>=10?'<p>已經強化到最高 +10。</p>':`<div class="odds"><div class="dial" style="--v:${rt}"><b>${rt}%</b><span>成功率</span></div><div><p>強化到 <b>+${pl+1}</b></p><p class="up">${gain}</p><p>費用 ${coin(cost)}</p></div></div><div class="acts">${btn(`data-up="${id}"`,'強化',p.gold<cost,'forgeb')}</div>`}<p class="hint">+3 以前一定成功，之後越來越難。失敗只會損失金幣，裝備不會壞。</p></div></div></div>`},
 stat:h=>`<div class="rich"><div class="left">${stage('hero')}</div><div class="right pad">${h}</div></div>`,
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
