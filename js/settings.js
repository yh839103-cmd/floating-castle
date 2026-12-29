/* 百層浮城：設定（聲音、畫面、操作）與按鍵綁定 */
const SET0={vM:.8,vMus:.6,vSfx:.9,vAmb:.7,bg:1,shake:1,hs:1,num:1,fps:0,cam:1,inv:0,rum:1,tod:0};
const BIND0={up:'w',down:'s',left:'a',right:'d',atk:'j',s1:'k',s2:'l',s3:'u',s4:'o',jump:' ',dg:'shift',pot:'q',act:'e',lock:'t',sw:'r',menu:'i',map:'m'};
const ALT={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',z:'atk',x:'s1',c:'s2',1:'s1',2:'s2',3:'s3',4:'s4',f:'act',tab:'menu'};
const ACTN={up:'往前',down:'往後',left:'往左',right:'往右',atk:'攻擊',s1:'技能一',s2:'技能二',s3:'技能三',s4:'技能四',jump:'跳躍',dg:'閃避／格擋',pot:'喝藥水',act:'互動',lock:'鎖定目標',sw:'換手／合體技',menu:'角色選單',map:'地圖'};
const SET={...SET0},BIND={...BIND0};
try{const o=JSON.parse(localStorage.getItem('fc.set')||'null');if(o&&typeof o==='object'){for(const k in SET0)if(Number.isFinite(o[k]))SET[k]=Math.min(2,Math.max(0,o[k]));if(o.keys)for(const k in BIND0)if(typeof o.keys[k]==='string'&&o.keys[k].length<14)BIND[k]=o.keys[k]}else if(localStorage.getItem('fc.music')==='0')SET.vMus=0}catch(e){}
function saveSet(){try{localStorage.setItem('fc.set',JSON.stringify({...SET,keys:BIND}))}catch(e){}}
const actOf=k=>{for(const a in BIND)if(BIND[a]===k)return a;return ALT[k]||null};
const heldA=a=>{if(keys[BIND[a]])return 1;for(const k in ALT)if(ALT[k]===a&&keys[k]&&actOf(k)===a)return 1;return 0};
const keyN=k=>({' ':'空白鍵',shift:'Shift',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',capslock:'Caps',backspace:'退格'})[k]||k.toUpperCase();
let optOpen=false,optTab='snd',waitKey=null;
const menuTabs=()=>(WD&&WD.house?['decor','bag','stat','eq','sk','party','rel','story','req','daily','ach']:['stat','eq','sk','bag','party','rel','story','req','daily','ach']).filter(t=>t!=='req'||p.story>=14);
function openOpt(t){optOpen=true;if(t)optTab=t;for(const k in keys)keys[k]=false;joy=null;$('opt').classList.add('on');renderOpt();snd('open')}
function closeOpt(){if(waitKey){waitKey=null;renderOpt();return}optOpen=false;$('opt').classList.remove('on');saveSet();snd('close')}
function keyHint(){$('kHint').innerHTML=`鍵盤：<b>${['up','left','down','right'].map(a=>keyN(BIND[a])).join(' ')}</b> 移動 `+['atk','s1','s2','s3','s4','jump','dg','pot','act','lock','menu','map'].map(a=>`<b>${keyN(BIND[a])}</b> ${ACTN[a]}`).join(' ')+'，滑鼠右鍵轉鏡頭、滾輪縮放、<b>Esc</b> 設定'}
function renderOpt(){
 const T=[['snd','聲音'],['gfx','畫面'],['key','操作']],B=$('oBody');$('oNav').innerHTML=T.map(([k,n])=>`<button data-tab="${k}" class="${k===optTab?'on':''}">${n}</button>`).join('');
 const sl=(k,n,d,max=1)=>`<label class="orow"><span>${n}${d?`<small>${d}</small>`:''}</span><input type="range" min="0" max="${max*100}" step="5" value="${Math.round(SET[k]*100)}" data-s="${k}"><output>${Math.round(SET[k]*100)}%</output></label>`;
 const tg=(k,n,d)=>`<div class="orow"><span>${n}${d?`<small>${d}</small>`:''}</span><button class="osw ${SET[k]?'on':''}" data-t="${k}" role="switch" aria-checked="${!!SET[k]}" aria-label="${n}"><i></i></button></div>`;
 const seg=(n,d,L,cur)=>`<div class="orow"><span>${n}${d?`<small>${d}</small>`:''}</span><div class="oseg">${L.map(([v,t])=>`<button data-g="${v}" class="${v===cur?'on':''}">${t}</button>`).join('')}</div></div>`;
 let h='';
 if(optTab==='snd')h=sl('vM','主音量')+sl('vMus','音樂')+sl('vSfx','音效')+sl('vAmb','環境音','風聲、水聲')+tg('bg','切到其他視窗時靜音');
 else if(optTab==='gfx'){const R=window.R3;h=(R&&R.ready?seg('畫質','每一檔太慢時都會自動降載；超高清給強顯卡',[[-1,'自動'],[0,'流暢'],[1,'中'],[2,'高'],[3,'極致'],[4,'超高清']],R.auto?-1:R.lv):'')+`<div class="orow"><span>城鎮時間<small>自動：白天與傍晚輪流</small></span><div class="oseg">${[[0,'自動'],[1,'白天'],[2,'傍晚']].map(([v,t])=>`<button data-tod="${v}" class="${v===SET.tod?'on':''}">${t}</button>`).join('')}</div></div>`+sl('shake','畫面震動')+tg('hs','打擊停頓','命中瞬間短暫停格')+tg('num','顯示傷害數字')+tg('fps','顯示每秒幀數')+(R&&R.gpu?`<div class="orow"><span>使用中的顯示卡<small>${R.gpu.replace(/[<>&]/g,'')}</small></span></div>`:'')+`<div class="orow"><span>全螢幕</span><button class="obtn" data-o="full">${document.fullscreenElement?'離開全螢幕':'進入全螢幕'}</button></div>`}
 else h=sl('cam','鏡頭靈敏度','',2)+tg('inv','鏡頭上下反轉')+tg('rum','手把震動')+`<h3>鍵盤按鍵<small>點一下再按新的鍵，重複時會互換</small></h3><div class="okeys">${Object.keys(BIND).map(a=>`<div><span>${ACTN[a]}</span><button data-k="${a}" class="${waitKey===a?'wait':''}">${waitKey===a?'請按鍵…':keyN(BIND[a])}</button></div>`).join('')}</div><p class="ohelp">固定按鍵：數字 1–4 也能放技能；滑鼠左鍵攻擊、中鍵鎖定、右鍵拖曳轉鏡頭；Enter 聊天；Esc 設定。<br>手把：A 跳躍／互動、X 攻擊、B 閃避、Y、RB、RT、十字鍵右 技能一到四、LB 藥水、LT 鎖定、R3 換手、右搖桿轉鏡頭。</p>`;
 B.innerHTML=h;$('oHome').style.display=S&&S.mode==='play'?'':'none';$('oHome').textContent='存檔並回到標題';$('oHome').dataset.c=''}
function bindKey(k){const a=waitKey;waitKey=null;if(k==='escape'){renderOpt();return}if(['enter','tab','control','alt','meta','process','unidentified','dead',''].includes(k)||k.length>12){toast2('這個鍵不能使用');renderOpt();return}
 for(const b in BIND)if(b!==a&&BIND[b]===k)BIND[b]=BIND[a];BIND[a]=k;saveSet();keyHint();renderOpt();snd('ui')}
function toast2(t){$('oMsg').textContent=t;clearTimeout(toast2.t);toast2.t=setTimeout(()=>$('oMsg').textContent='',2600)}
$('oBody').addEventListener('input',e=>{const k=e.target.dataset.s;if(!k)return;SET[k]=+e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%';initAudio();mix()});
$('oBody').addEventListener('change',e=>{if(e.target.dataset.s){saveSet();if(e.target.dataset.s==='vSfx'||e.target.dataset.s==='vM')snd('hit',{fin:1});if(e.target.dataset.s==='shake'&&S)S.shake=12}});
$('opt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){optTab=d.tab;waitKey=null;renderOpt();snd('ui')}
 else if(d.t){SET[d.t]=SET[d.t]?0:1;saveSet();renderOpt();snd('ui');if(d.t==='rum'&&SET.rum)rumble(.6,150)}
 else if(d.tod){SET.tod=+d.tod;saveSet();window.R3&&R3.ready&&R3.sky();renderOpt();snd('ui')}
 else if(d.g){R3.setGfx(+d.g);renderOpt();snd('ui')}
 else if(d.k){waitKey=d.k;renderOpt()}
 else if(d.o==='full'){const f=document.fullscreenElement;try{(f?document.exitFullscreen():document.documentElement.requestFullscreen()).then(()=>setTimeout(renderOpt,80)).catch(()=>toast2('這個環境不能切換全螢幕，可以改按 F11'))}catch(x){toast2('這個環境不能切換全螢幕，可以改按 F11')}}
 else if(b.id==='oClose')closeOpt();
 else if(b.id==='oReset'){if(optTab==='key'){Object.assign(BIND,BIND0);for(const k of ['cam','inv','rum'])SET[k]=SET0[k]}else for(const k of optTab==='snd'?['vM','vMus','vSfx','vAmb','bg']:['shake','hs','num','fps'])SET[k]=SET0[k];if(optTab==='gfx'&&window.R3&&R3.ready)R3.setGfx(-1);saveSet();mix();keyHint();renderOpt();toast2('這一頁已恢復預設值')}
 else if(b.id==='oHome'){if(!b.dataset.c){b.dataset.c='1';b.textContent='再按一次確定';return}save();optOpen=false;$('opt').classList.remove('on');newChar();enterScene(-2,true);S.foes=[];S.bots=[];refreshTitle();show('title');music('field')}});
$('optBtn').addEventListener('click',()=>{initAudio();openOpt('snd')});$('optBtn2').addEventListener('click',()=>{if(S&&S.mode==='play'&&!paused())openOpt()});
let fpsN=0,fpsT=0,fpsV=0;function fpsHud(){const n=performance.now();fpsN++;if(n-fpsT>500){fpsV=Math.round(fpsN*1000/(n-fpsT));fpsN=0;fpsT=n}if(!SET.fps)return;ctx.textAlign='left';ctx.font=`700 13px ${FONT}`;ctx.fillStyle=fpsV<30?'#ff9a8a':'#8ff7ea';const q=window.R3&&R3.ready&&R3.want()&&R3.perf();ctx.fillText(fpsV+' FPS'+(q?`　${q.name} ${q.w}×${q.h}${q.step?'（已降載）':''}`:''),16,H-12)}
if(/Electron/.test(navigator.userAgent)){$('quitBtn').hidden=false;$('quitBtn').addEventListener('click',()=>{save();window.close()})}
