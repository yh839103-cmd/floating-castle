/* 百層浮城：新手指引。一次一件事，做到就換下一個；按鍵名稱會跟著鍵盤設定、手把或觸控改變 */
const TB={up:'',atk:['攻擊','X'],s1:['技能鈕','Y'],s2:['技能鈕','RB'],jump:['跳','A'],dg:['閃避鈕','B'],lock:['鎖定','LT'],sw:['換手','R3'],act:['互動','A']};
const TUTPAD=()=>PAD.on&&PAD.used,TUTTOUCH=()=>!TUTPAD()&&matchMedia('(pointer:coarse)').matches;
const tk=a=>`<b>${TUTPAD()?TB[a][1]:TUTTOUCH()?TB[a][0]:keyN(BIND[a])}</b>`;
const nearFoe=()=>!!S.boss||S.foes.some(e=>dist(e,p)<460),inFight=()=>WD.kind==='field'&&nearFoe();
const TUT=[
 {t:()=>TUTPAD()?'推 <b>左搖桿</b> 移動':TUTTOUCH()?'拖曳畫面 <b>左半邊</b> 移動':`按 <b>${keyN(BIND.up)}</b><b>${keyN(BIND.left)}</b><b>${keyN(BIND.down)}</b><b>${keyN(BIND.right)}</b> 移動`,init:m=>{m.x=p.x;m.y=p.y;m.d=0},ok:m=>{const d=Math.hypot(p.x-m.x,p.y-m.y);m.x=p.x;m.y=p.y;if(d<60)m.d+=d;return m.d>120}},
 {t:()=>TUTPAD()?'推 <b>右搖桿</b> 轉動鏡頭':TUTTOUCH()?'拖曳畫面 <b>右半邊</b> 轉動鏡頭':'按住 <b>滑鼠右鍵</b> 拖曳，轉動鏡頭',when:()=>window.R3&&R3.active,init:m=>{m.y=R3.yaw;m.d=0},ok:m=>{m.d+=Math.abs(R3.yaw-m.y);m.y=R3.yaw;return m.d>.6}},
 {t:()=>`按 ${tk('jump')} 跳躍`,ok:()=>p.jz>.3},
 {t:()=>`走到艾德村長旁邊，按 ${tk('act')} 說話`,when:()=>WD.fi===-1,ok:()=>p.story>0||!!(dlg&&!WD.foes),skip:()=>p.story>0},
 {t:()=>`連按 ${tk('atk')}，最後一段是重擊`,when:inFight,ok:()=>!!(p.stk&&p.stk.fin&&p.stk.done)},
 {t:()=>p.cls==='sword'?`怪物快打到你時按 ${tk('dg')} 格擋，擋得準可以彈反`:`怪物快打到你時按 ${tk('dg')} 閃避，抓得準時間會變慢`,when:inFight,ok:()=>p.act==='roll'||p.act==='block'||p.counter>0},
 {t:()=>`按 ${tk('s1')} 或 ${tk('s2')} 使用技能`,when:inFight,ok:()=>SKIDS.some(k=>p.cd[k]>0)},
 {t:()=>p.cls==='bow'?`跳起來再按 ${tk('atk')}，射出三支箭`:`跳起來再按 ${tk('atk')}，往下重擊`,when:inFight,ok:()=>p.plg>0||p.act==='plunge'||p.act==='land'},
 {t:()=>`按 ${tk('lock')} 鎖定目標，再按一次換下一個`,when:inFight,ok:()=>!!S.lock},
 {t:()=>`打出重擊後按 ${tk('sw')}，讓隊友換手接招`,when:()=>inFight()&&S.bots.some(b=>b.party&&!b.down),ok:()=>S.swn>0||S.bots.some(b=>b.asst)}];
let tutM=null,tutI=-1,tutHold=0,tutTxt='';
function tutTick(dt){const el=$('tut'),i=p.tut|0;
 if(i>=TUT.length||S.mode!=='play'){if(tutTxt){tutTxt='';el.className=''}return}
 if(tutHold>0){tutHold-=dt;if(tutHold<=0){p.tut=i+1;tutI=-1;el.className='';tutTxt='';if(p.tut>=TUT.length){p.pot+=2;toast('完成新手指引，獲得藥水 ×2','#7dffe0');snd('rare');save()}}return}
 const q=TUT[i];if(q.skip&&q.skip()){p.tut=i+1;tutI=-1;return}
 const hide=paused()||!!S.near&&i>4||(q.when&&!q.when());
 if(tutI!==i){tutI=i;tutM={};q.init&&q.init(tutM)}
 if(hide&&!(dlg&&i===3)){if(tutTxt){tutTxt='';el.className=''}if(q.init)q.init(tutM);return}
 if(q.ok(tutM)){tutHold=.9;el.className='on ok';snd('item');return}
 const h=q.t();if(h!==tutTxt){tutTxt=h;$('tutT').innerHTML=h;$('tutN').textContent=`新手指引 ${i+1}／${TUT.length}`;el.className='on'}}
$('tutX').addEventListener('click',()=>{p.tut=99;tutHold=0;tutTxt='';$('tut').className='';toast('已關閉新手指引');save()});
