/* 百層浮城：會學習的魔王。一直用同一招會被看穿，換招可以破解；總是準時閃避會遇到變招；一直繞圈跑會被預判。
   新手原野不學習；第 1 層只看招式；第 2 層起會變招；第 3 層起會預判走位。輸過的魔王會記得你的習慣。 */
const LMV=['atk','s1','s2','k3','k4','k5','k6','plg'],LGAIN={s1:24,s2:24,k3:24,k4:24,k5:20,k6:0,plg:20};
let hitSk='atk',actN=0;
const lvLearn=()=>S&&S.boss&&!S.boss.duel&&S.boss.hp>0&&WD.fi>0?Math.min(3,WD.fi):0;
const mvName=m=>m==='plg'?(p.cls==='bow'?'空中射擊':'空中下砸'):CLASSES[p.cls].sk[m].n;
function learnInit(b){b.L={rd:Object.fromEntries(LMV.map(k=>[k,0])),seen:null,bk:null,cd:0,ch:0,df:0,fe:0,run:0,ld:0,vx:0,vy:0,x:p.x,y:p.y,a:-1,fl:0};
 const m=p.learn&&p.learn[b.type];if(lvLearn()&&LMV.includes(m)){b.L.rd[m]=70;b.L.mem=1;setTimeout(()=>{if(S&&S.boss===b&&b.hp>0)toast('牠還記得你愛用「'+mvName(m)+'」','#c9a0ff')},2200)}}
/* 命中魔王時呼叫，回傳 [傷害倍率, 破勢倍率] */
function learnHit(b,sk){const L=b.L,lv=lvLearn();if(!L||!lv||HIT.ex||b.brk>0)return 1;const m=p.act==='land'?'plg':LMV.includes(sk)?sk:'atk',fresh=L.a!==actN+m;L.a=actN+m;
 if(L.seen){if(m!==L.seen){if(fresh)learnBreak(b,m);return 1}
  if(fresh){num(b.x,b.y-b.r-34,'被看穿','#c9a0ff',false,true);L.fl=.25;L.ch+=m==='atk'?1:3;if(L.ch>=6&&['walk','idle','rec'].includes(b.st)&&dist(b,p)<b.r+(b.ai==='vine'?190:120)){L.ch=0;b.face=angTo(b,p);b.st=b.ai==='vine'?'sweepW':'swipeW';b.t=b.wind=.55;L.wst=b.st;num(b.x,b.y-b.r-50,'反擊','#ff8a7a',true)}}
  return m==='atk'?.6:.35}
 if(fresh&&L.cd<=0){const g=m==='atk'?Math.min(16,(p.stk&&p.stk.d||p.actD||.3)*12):LGAIN[m];for(const k of LMV)L.rd[k]=clamp(L.rd[k]+(k===m?g:-g),0,100);
  if(L.rd[m]>=100){L.seen=m;L.bk=new Set();L.ch=0;num(b.x,b.y-b.r-40,'看穿了「'+mvName(m)+'」','#c9a0ff',true);sfx(300,.35,'triangle',.05);sfx(450,.4,'sine',.04);if(!p.tipLn){p.tipLn=1;toast('魔王看穿你的招式了！換兩種別的打法就能破解','#c9a0ff')}}}
 return 1}
/* 用別的招式、完美閃避或彈反各算一次；兩種不同的就破解 */
function learnBreak(b,w){const L=b.L;if(!L||!L.seen||w===L.seen||L.bk.has(w))return;L.bk.add(w);if(L.bk.size<2){num(b.x,b.y-b.r-34,'動搖','#8ff7ea',false);return}
 L.seen=null;L.cd=6;for(const k of LMV)L.rd[k]=0;num(b.x,b.y-b.r-40,'破解！','#8ff7ea',true);burst(b.x,b.y,'#8ff7ea',22,240);S.shake=Math.max(S.shake,8);snd('perfect');bondUp(8);poise(b,35)}
/* 準時躲過（翻滾或格擋）／被打中 */
function learnDef(ok,by){const b=S.boss,L=b&&b.L,lv=lvLearn();if(!L||!lv)return;if(!ok){L.df=0;L.fe=0;return}if(by)learnBreak(b,'def');if(lv<2||S.t-(L.dt||-9)<.4)return;L.dt=S.t;if(L.fe){if(by){poise(b,16);L.fe--}}else if(++L.df>=3){L.df=0;L.fe=5;num(b.x,b.y-b.r-40,'改變節奏','#c9a0ff',true);if(!p.tipFe){p.tipFe=1;toast('魔王抓到你的閃避節奏了，看紅圈填滿再躲','#c9a0ff')}}}
/* 每幀：出招變速、記錄玩家走位 */
function learnTick(b,dt){const L=b.L,lv=lvLearn();if(!L||!lv)return;L.fl-=dt;L.cd-=dt;
 if(b.st!==L.wst){L.wst=b.st;if(L.fe&&b.st.endsWith('W')){const k=R()<.55?1.5:.82;b.t*=k;b.wind=b.t;L.sl=1}else L.sl=0}
 const vx=(p.x-L.x)/dt,vy=(p.y-L.y)/dt,k=Math.min(1,dt*3);L.x=p.x;L.y=p.y;if(Math.hypot(vx,vy)<500){L.vx+=(vx-L.vx)*k;L.vy+=(vy-L.vy)*k}
 if(lv<3)return;const sp=Math.hypot(L.vx,L.vy),far=dist(b,p)>b.r+130;L.run=clamp(L.run+(sp>110&&far?dt:-dt*.8),0,9);if(L.run>=8&&!L.ld){L.ld=1;num(b.x,b.y-b.r-40,'預判你的走位','#c9a0ff',true);if(!p.tipLd){p.tipLd=1;toast('魔王會往你前進的方向攻擊，試著突然轉向','#c9a0ff')}}else if(L.run<=2)L.ld=0}
/* 預判位置：魔王瞄準時用這個點 */
function learnAim(b,t){const L=b.L;if(!L||!L.ld||t!==p)return t;const k=Math.min(.5,dist(b,p)/900);return {x:p.x+L.vx*k,y:p.y+L.vy*k}}
function learnEnd(b,win){if(!b||!b.L||b.duel)return;p.learn=p.learn&&typeof p.learn==='object'?p.learn:{};if(win){delete p.learn[b.type];return}const m=b.L.seen||LMV.reduce((x,k)=>b.L.rd[k]>b.L.rd[x]?k:x,'atk');if(b.L.seen||b.L.rd[m]>30)p.learn[b.type]=m}
/* 魔王血條下方的狀態列 */
function learnHud(b,x,y,w){const L=b.L;if(!L||!lvLearn())return;const o=[];if(L.seen)o.push(['看穿「'+mvName(L.seen)+'」','#c9a0ff',L.bk.size/2,'破解']);else{const m=LMV.reduce((x,k)=>L.rd[k]>L.rd[x]?k:x,'atk'),v=L.rd[m];if(v>35)o.push(['觀察「'+mvName(m)+'」',v>75?'#e6b0ff':'#b9b3cc',v/100])}
 if(L.fe)o.push(['變招','#ffb0d8']);if(L.ld)o.push(['預判走位','#ffb0d8']);let X=x;ctx.font=`700 12px ${FONT}`;ctx.textAlign='left';
 for(const [s,c,f,t] of o){const tw=ctx.measureText(s).width,bw=f==null?0:44,ew=t?ctx.measureText(t).width+6:0,ww=tw+16+(bw?bw+8:0)+ew;if(X+ww>x+w+8)break;ctx.fillStyle='rgba(16,10,32,.8)';ctx.fillRect(X-8,y,ww,20);ctx.fillStyle=c;ctx.fillRect(X-8,y,2,20);ctx.fillText(s,X,y+14.5);if(bw){const q=X+tw+8+ew;if(t){ctx.fillStyle='#8ff7ea';ctx.fillText(t,X+tw+8,y+14.5)}ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(q,y+8,bw-6,4);ctx.fillStyle=t?'#8ff7ea':c;ctx.fillRect(q,y+8,(bw-6)*clamp(f,0,1),4)}X+=ww+5}}
/* 每次真的出手算一個動作，同一招打中好幾下只算一次 */
{const f=doAct;doAct=function(a,x,y){actN++;return f(a,x,y)}}
