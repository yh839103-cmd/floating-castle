/* 百層浮城：建立角色（名字、職業、髮型、髮色、斗篷） */
const CF={name:'旅人',cls:'sword',hs:0,hc:HAIRCOLORS[3],cloak:CLOAKS[0],eye:EYECOLORS[0]};
let creating=false;
const pv=$('pv'),pvx=pv.getContext('2d');
function renderCreate(){
 $('cClass').innerHTML=Object.keys(CLASSES).map(k=>`<button data-c="${k}" class="${CF.cls===k?'on':''}">${CLASSES[k].n}</button>`).join('');
 $('cHair').innerHTML=HAIRSTYLES.map((n,i)=>`<button data-h="${i}" class="${CF.hs===i?'on':''}">${n}</button>`).join('');
 $('cHc').innerHTML=HAIRCOLORS.map(c=>`<button data-hc="${c}" class="${CF.hc===c?'on':''}" style="background:${c}" aria-label="髮色 ${c}"></button>`).join('');
 $('cCloak').innerHTML=CLOAKS.map(c=>`<button data-cl="${c}" class="${CF.cloak===c?'on':''}" style="background:${c}" aria-label="斗篷 ${c}"></button>`).join('');
 $('cEye').innerHTML=EYECOLORS.map(c=>`<button data-ey="${c}" class="${CF.eye===c?'on':''}" style="background:${c}" aria-label="眼睛 ${c}"></button>`).join('');
 const C=CLASSES[CF.cls];$('cInfo').innerHTML=`<b>${C.n}</b>${C.w} · ${C.d}<br><small>技能：${C.sk.s1.n}、${C.sk.s2.n}、${C.sk.dg.n}<br>升級後還能學會：${['k3','k4','k5','k6'].map(k=>C.sk[k].n).join('、')}</small>`}
$('create').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.c)CF.cls=d.c;else if(d.h)CF.hs=+d.h;else if(d.hc)CF.hc=d.hc;else if(d.cl)CF.cloak=d.cl;else if(d.ey)CF.eye=d.ey;else return;renderCreate()});
function openCreate(){creating=true;$('title').classList.remove('on');$('create').classList.add('on');renderCreate()}
$('cBack').addEventListener('click',()=>{creating=false;$('create').classList.remove('on');$('title').classList.add('on')});
$('cGo').addEventListener('click',()=>{if(document.activeElement)document.activeElement.blur();
 CF.name=($('cName').value||'').trim().slice(0,8)||'旅人';
 creating=false;$('create').classList.remove('on');initAudio();goFull();
 newChar({cls:CF.cls,name:CF.name,look:{hs:CF.hs,hc:CF.hc,cloak:CF.cloak,eye:CF.eye}});
 enterScene(-1);save();
 runDialog(chapterCard(CHAPTERS[0]).concat(DLG.intro),()=>{toast('主線：'+QUESTS[0],'#f2c66d');chat('系統','歡迎來到百層浮城，'+p.name,'sys')})});
function drawPreview(){
 if(window.R3&&R3.ready)return;
 const sv=ctx;ctx=pvx;pvx.setTransform(1,0,0,1,0,0);pvx.clearRect(0,0,pv.width,pv.height);pvx.translate(pv.width/2-120,pv.height/2-120);
 const g=pvx.createRadialGradient(120,130,10,120,130,110);g.addColorStop(0,'rgba(95,224,208,.25)');g.addColorStop(1,'rgba(95,224,208,0)');pvx.fillStyle=g;pvx.fillRect(0,0,240,240);
 pvx.setTransform(2.8,0,0,2.8,pv.width/2,pv.height/2);
 const o={x:0,y:0,face:S.t*.7,moving:true,act:null,swing:null,flash:0,swT:0};
 try{drawHuman(o,CF.cloak,CF.hc,CF.cls,CF.hs)}finally{ctx=sv}}
