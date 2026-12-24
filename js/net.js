/* 百層浮城：村鎮裡的真人連線。用頁面提供的即時房間（room）交換位置與說話；沒有這項功能的環境就維持單人。
   訊息只在當下傳給同時在線的人，不會儲存。別人傳來的資料一律檢查後才使用，只當文字顯示。 */
const NET={on:false,shown:false,list:[],log:[],peers:new Map(),mute:new Set(),said:[],id:0,last:'',lastT:0,sayT:0,ok:null,tried:false,openChat:false,
 inTown(){return !!(WD&&S&&S.mode!=='title'&&(WD.fi===0||WD.fi===-1))},
 open(){if(!this.shown||!this.on)return false;this.openChat=true;$('chat').classList.add('on');$('cIn').focus();return true}};
const clean=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').trim().slice(0,n):'',hexC=(s,d)=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:d,numIn=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;

async function netStart(){if(NET.tried)return;NET.tried=true;try{const c=window.claude;if(!c||!c.use){NET.ok=false;return}const r=await c.use('room');if(!r){NET.ok=false;return}NET.room=r;NET.ok=true;
  const dead=()=>{NET.on=false;NET.ok=false;NET.peers.clear();NET.list=[];netUI()};r.onPeers(ch=>{for(const q of ch.left)netLeave(q);for(const q of ch.peers)if(!q.sameTab&&q.kind==='viewer')netPeer(q);netUI()},dead);
  r.onConnection(v=>{NET.on=v;if(v){NET.last='';netUI()}else{clearTimeout(NET.dt);NET.dt=setTimeout(()=>{if(!r.connected()){NET.list=[];netUI()}},2500)}},dead)}catch(e){NET.ok=false}}
function netLine(who,t,k,peer){NET.log.push({who,t,k,peer});if(NET.log.length>80)NET.log.shift();const L=$('cLog'),d=document.createElement('p');d.className=k||'';if(who){const b=document.createElement('b');b.textContent=who;d.append(b)}d.append(t);L.append(d);while(L.children.length>80)L.firstChild.remove();L.scrollTop=L.scrollHeight}
function netLeave(q){const o=NET.peers.get(q.peer);if(!o)return;NET.peers.delete(q.peer);if(o.here)netLine('',o.name+' 離開了','sys')}
function netPeer(q){const d=q.presence;if(!d||d.v!==1)return;let o=NET.peers.get(q.peer);const nu=!o;if(nu){if(NET.peers.size>=40)return;o={peer:q.peer,seen:new Set(),jz:0,jp:0,x:null};NET.peers.set(q.peer,o)}if(o.src===d)return;o.src=d;
 o.name=clean(d.n,8)||'旅人';o.title=clean(d.ti,10);o.cls=CLASSES[d.cls]?d.cls:'sword';o.hs=numIn(d.hs,0,3,0)|0;o.hair=hexC(d.hc,'#6a3a2a');o.cloak=hexC(d.cl,'#3b5fb0');o.lv=numIn(d.lv,1,99,1)|0;o.sc=d.sc;o.tx=numIn(d.x,40,1300,650);o.ty=numIn(d.y,40,1300,800);o.face=numIn(d.f,-10,10,0);o.run=!!d.m;o.emote=['cheer','hi','sit'].includes(d.e)?d.e:null;if(Number.isFinite(d.j)&&d.j!==o.jn){if(o.jn!=null)o.jt=0;o.jn=d.j}
 o.mute=NET.mute.has(q.peer);const was=o.here;o.here=!!WD&&o.sc===WD.fi;if(o.here&&!was){o.x=o.tx;o.y=o.ty;if(!nu||NET.greet)netLine('',o.name+' 來到這裡','sys')}
 const say=Array.isArray(d.say)?d.say.slice(-3):[];for(const m of say){if(!Array.isArray(m)||!Number.isFinite(m[0])||o.seen.has(m[0]))continue;o.seen.add(m[0]);if(o.seen.size>60)o.seen.delete(o.seen.values().next().value);const t=clean(m[1],60);if(!t||nu||!o.here||o.mute)continue;o.bubble={s:t,t:6+t.length*.07};netLine(o.name,t,'',q.peer);sfx(720,.05,'sine',.025)}}
function netSay(t){t=clean(t,60);if(!t)return;const n=performance.now();if(!NET.on){toast('目前沒有連線，訊息沒有送出','#ff9a8a');return}if(n-NET.sayT<900){toast('說太快了，等一下再說','#ffd36b');return false}NET.sayT=n;NET.said.push([++NET.id,t]);if(NET.said.length>3)NET.said.shift();p.bubble={s:t,t:6+t.length*.07};netLine(p.name,t,'me');NET.last='';netSend(true)}
function netSend(force){const n=performance.now();if(!NET.on||!NET.room||(!force&&n-NET.lastT<110))return;const st=NET.inTown()?{v:1,sc:WD.fi,x:Math.round(p.x),y:Math.round(p.y),f:Math.round(p.face*100)/100,m:!!p.moving&&!paused(),j:p.jn||0,e:p.emote?p.emote.k:null,n:p.name,ti:titleText()||'',cls:p.cls,hs:p.look.hs,hc:p.look.hc,cl:p.look.cloak,lv:p.lv,say:NET.said}:{v:1,sc:null,x:0,y:0,m:false,e:null,n:p.name};const k=JSON.stringify(st);if(k===NET.last)return;NET.last=k;NET.lastT=n;NET.room.presence(st).catch(()=>{})}
NET.tick=dt=>{if(!S)return;const t=NET.inTown();if(t&&!NET.tried)netStart();
 if(NET.sc!==(t?WD.fi:null)){NET.sc=t?WD.fi:null;NET.greet=false;setTimeout(()=>{NET.greet=true},1500);for(const o of NET.peers.values()){o.here=t&&o.sc===WD.fi;o.x=o.tx;o.y=o.ty}netUI()}
 if(p.bubble){p.bubble.t-=dt;if(p.bubble.t<=0)p.bubble=null}
 if(p.emote){p.emote.t-=dt;if(p.emote.t<=0)p.emote=null}
 netSend();NET.list=[];if(t&&NET.on)for(const o of NET.peers.values()){if(!o.here)continue;const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);if(d>320){o.x=o.tx;o.y=o.ty}else{const k=1-Math.exp(-dt*9);o.x+=dx*k;o.y+=dy*k}o.moving=o.run||d>14;if(o.jt!=null){o.jt+=dt;const u=o.jt/.73;if(u>=1){o.jt=null;o.jz=0}else{o.jz=8.4*o.jt-11.5*o.jt*o.jt;o.jp=u}}if(o.bubble){o.bubble.t-=dt;if(o.bubble.t<=0)o.bubble=null}NET.list.push(o)}};
function netUI(){const t=NET.inTown(),show=t&&NET.ok===true;NET.shown=show&&NET.on;$('chat').classList.toggle('show',show);$('cTog').classList.toggle('show',show);const H=[...NET.peers.values()].filter(o=>o.here);$('cWho').textContent=NET.on?`在線 ${H.length+1} 人`:'連線中';$('cIn').disabled=!NET.on;
 if(show&&NET.on&&!NET.told){NET.told=true;netLine('','同時在這裡的人會看到你的角色、名字和你說的話。訊息不會保存。','sys')}
 const P=$('cPpl');if(P.classList.contains('on')){P.textContent='';const me=document.createElement('div');me.append(p.name+'（你）');P.append(me);for(const o of H){const r=document.createElement('div'),b=document.createElement('button');b.textContent=o.mute?'取消靜音':'靜音';b.addEventListener('click',()=>{o.mute=!o.mute;NET.mute[o.mute?'add':'delete'](o.peer);if(o.mute)o.bubble=null;netUI()});r.append(o.name+' Lv'+o.lv,b);P.append(r)}}}
$('cWho').addEventListener('click',()=>{$('cPpl').classList.toggle('on');netUI()});
const netGo=()=>{const i=$('cIn');if(!i.value.trim()){i.blur();return}if(netSay(i.value)!==false)i.value=''};
$('cIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();const had=$('cIn').value.trim();netGo();if(had)$('cIn').blur()}else if(e.key==='Escape')$('cIn').blur()});
$('cIn').addEventListener('focus',()=>{for(const k in keys)keys[k]=false});
$('cSend').addEventListener('click',()=>{netGo();$('cIn').blur()});$('cTog').addEventListener('click',()=>{$('chat').classList.toggle('on')});
for(const b of document.querySelectorAll('.cemo button'))b.addEventListener('click',()=>{if(S.mode!=='play'||paused()||p.jz>0)return;const k=b.dataset.em;p.emote={k,t:k==='sit'?600:k==='cheer'?3.3:1.3};b.blur()});
