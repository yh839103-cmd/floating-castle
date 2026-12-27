/* 百層浮城：鎮民的一天。作息、走路、注意到主角、記得主角做過的事。只影響演出與閒聊，不動戰鬥與主線 */
/* 起始之鎮的時間：0 白天、1 傍晚。二十分鐘一輪，用真實時鐘算，連線的玩家看到同一個時間 */
function duskNow(mode){if(mode===1)return 0;if(mode===2)return 1;const u=Date.now()/1.2e6%1,s=(a,b)=>{const t=clamp((u-a)/(b-a),0,1);return t*t*(3-2*t)};return u<.6?0:u<.68?s(.6,.68):u<.93?1:1-s(.93,1)}

Object.assign(NPCS,{
 lotus:{n:'蓮姨',role:'旅店老闆娘',c:'#3f7a5a',like:'tea',folk:1},
 pepper:{n:'小椒',role:'道具店店員',c:'#b0563a',like:'sweet',folk:1},
 rock:{n:'老岩',role:'鐵匠',c:'#4d5260',like:'tea',folk:1},
 berry:{n:'阿莓',role:'水果攤',c:'#b8433a',like:'sweet',folk:1},
 bo:{n:'波叔',role:'藥水攤',c:'#3a6ab0',like:'tea',folk:1},
 silk:{n:'絲絲',role:'布料攤',c:'#3f8a54',like:'flower',folk:1},
 guard:{n:'阿鐵',role:'門口守衛',c:'#5a6480',like:'sweet',folk:1},
 bean:{n:'小豆',role:'鎮上的小孩',c:'#e0a03c',like:'sweet',folk:1},
 chest:{n:'小栗',role:'鎮上的小孩',c:'#6fa06a',like:'sweet',folk:1}});
Object.assign(PORT,{
 lotus:{hair:'#5a3526',hs:1,eye:'#4a6a3a',cloak:'#3f7a5a',skin:'#f0ceb0'},
 pepper:{hair:'#c8642c',hs:2,eye:'#6a4a2a',cloak:'#b0563a',skin:'#f6dcc4'},
 rock:{hair:'#3c3836',hs:3,eye:'#5a4632',cloak:'#4d5260',skin:'#c8946c',beard:1},
 berry:{hair:'#7a2f3a',hs:1,eye:'#7a3a3a',cloak:'#b8433a',skin:'#f4d4ba'},
 bo:{hair:'#8a8478',hs:0,eye:'#3a5a7a',cloak:'#3a6ab0',skin:'#e4bc98',glasses:1},
 silk:{hair:'#d8c078',hs:2,eye:'#3f7a54',cloak:'#3f8a54',skin:'#f8e0cc'},
 guard:{hair:'#4a4a52',hs:3,eye:'#4a5a7a',cloak:'#5a6480',skin:'#dcb090'},
 bean:{hair:'#4a2f1e',hs:0,eye:'#5a3a22',cloak:'#e0a03c',skin:'#f4d0b0'},
 chest:{hair:'#a86a3a',hs:1,eye:'#4a6a3a',cloak:'#6fa06a',skin:'#f8dcc4'}});

/* 平常會講的話：d 白天、e 傍晚、hi 看到主角、t 面對面聊天 */
const FL={
 lia:{hi:['啊，{name}，你來了。','需要委託的話，看看告示板。'],hf:['你平安回來了，太好了。','{name}！今天也辛苦了。'],e:['晚風好舒服……','今天的登記都整理完了。']},
 kaz:{hi:['……是你啊。','哼。'],hf:['來了？','……今天要去哪層？'],e:['燈亮了。']},
 judge:{hi:['要切磋就來找我！','手癢了嗎？'],hf:['喔，{name}！氣色不錯。'],e:['今天的比試就到這裡。','年輕人的步法越來越快囉。']},
 tao:{hi:['新鮮水果！欸，是你！'],hf:['{name}！吃顆蘋果再走！'],d:['新鮮的蘋果！剛從村子送來的！','橘子很甜喔，不甜不用錢！'],e:['今天賣得不錯。']},
 elder:{hi:['孩子，過來坐坐。','今天天氣不錯啊。'],hf:['{name}，回來啦。']},
 lotus:{hi:['歡迎，累了就進來睡一覺。','今天有熱湯喔。'],hf:['{name}，房間幫你留著呢。'],d:['床單都曬好了。'],e:['晚餐時間到囉，還有位子！','今天的湯很濃喔。']},
 pepper:{hi:['歡迎光臨！藥水剛到貨！','看看不用錢喔！'],hf:['{name}！老樣子嗎？'],d:['藥水、繃帶、解毒劑——通通都有！'],e:['再一下下就打烊囉。']},
 rock:{hi:['武器拿來我看看。','鈍了就別硬撐。'],hf:['喔，{name}。今天要敲哪一把？'],d:['火候……再等一下。'],e:['收工收工，手臂都痠了。']},
 berry:{hi:['水果很新鮮喔！'],hf:['是你啊！今天的莓果特別甜。'],d:['新鮮的蘋果！','早上才採的莓果喔！'],e:['賣完了，剛剛好！'],t:['葡萄是從北邊的棚子摘的，酸酸甜甜的。','以前在地面，我家後面就是果園呢。','冒險者都愛買蘋果，說帶著爬樓梯不會壞。']},
 bo:{hi:['來來，紅的補血、藍的提神。'],hf:['又見面啦，瓶子記得還我喔。'],d:['藥水喔——不苦的藥水喔——'],e:['來一杯，今天我請。'],t:['粉紅色這瓶是草莓味，不要跟補血的搞混了。','霧沼的蛙毒很麻煩，去之前多備幾瓶解毒的。','空瓶子拿回來，我都有洗乾淨。']},
 silk:{hi:['披風破了嗎？我幫你補。'],hf:['你今天這身配色我喜歡！'],d:['新染的布，顏色很正喔。'],e:['好香，今天的湯是什麼？'],t:['這卷藍色是用噴水池的水染的，別的地方染不出來。','要是有雪原的兔毛，我可以做一件超暖的披風。','鎮上那些旗子都是我縫的，漂亮吧？']},
 guard:{hi:['前面是迷宮，準備好再進去。'],hf:['{name}，路上小心。'],d:['……沒有異狀。'],e:['晚上風大，早點回來。'],t:['每天有幾個人進去，我就記幾個。出來的時候再劃掉。','門的光越亮，代表裡面越不安分。','我以前也想往上爬。現在覺得，總要有人守著大家回來的路。']},
 bean:{hi:['哇！是冒險者！','你的劍好大！'],hf:['{name}！你又打敗怪物了嗎？'],d:['抓不到我！','來追我呀！'],e:['我還不睏！'],t:['我長大也要爬到一百層！','小栗跑得比較慢，所以都是她當鬼。','你可以跳多高？跳給我看！']},
 chest:{hi:['等、等一下啦！','你好……'],hf:['{name}，陪我們玩！'],d:['小豆，等我啦！','這次換你當鬼！'],e:['蓮姨說可以多吃一塊餅乾。'],t:['小豆都不讓我。','蓮姨做的餅乾最好吃了。','噴水池裡有一條金色的魚，我看過喔。']}};
/* 兩個人聊天：[A, B, 台詞…] 依序輪流說 */
const DUET=[['bo','silk','今天那個旅人把整架藥水都買走了。','那你還不請客？'],['silk','bo','那面旗子又被風吹歪了。','明天我扛梯子去。'],['rock','judge','你那口破劍還在用？','老夥伴了，捨不得換。'],['judge','rock','今天有個小子連贏三場。','哦？手上功夫怎麼樣？'],['lotus','bo','湯還夠，要不要再一碗？','就等妳這句話。'],['bean','chest','明天我們去看迷宮的門！','阿鐵叔叔會罵人啦……'],['lia','tao','今天的橘子剩幾顆？','特地幫妳留了兩顆！'],['lia','berry','今天的莓果還有嗎？','有，最後一盒給妳。'],['bean','chest','你輸了，換你當鬼！','不算，你偷跑！']];

/* 記得的事：每件事對同一個人只會提一次，寫在 flags.said */
const NV={
 def:{f:'聽說你把第 {a} 層打下來了？整個鎮都在講這件事。',w:'那把「{a}」是新的吧？很適合你。',r:'換了「{a}」啊，看起來可靠多了。',d:'你跟{a}的那場決鬥，大家都在談。',l:'{a} 級了？難怪站姿都不一樣了。',t:'「{a}」……現在大家都這樣叫你呢。',q:'你跟{a}……恭喜你們。'},
 lia:{f:'第 {a} 層的突破紀錄，是我親手登記的。寫你名字的時候，手有點抖。',w:'新武器「{a}」，我幫你補進冒險者資料了。',d:'你和{a}的決鬥紀錄也送來公會了。請別受傷喔。'},
 kaz:{f:'第 {a} 層……算你有兩下子。',w:'「{a}」？別讓武器比你還強。',d:'你贏了{a}。哼，下次輪到我們。',l:'{a} 級。還不夠，繼續。'},
 judge:{d:'贏{a}那一場，最後那一下我到現在都還記得！',w:'「{a}」啊，重心不錯。找天來石陣試試手感。'},
 tao:{f:'你打贏第 {a} 層了！我跟客人都說，那是我朋友！'},
 elder:{f:'第 {a} 層啊……孩子，你走得比我想像的還要遠。',q:'你跟{a}的事我聽說了。要好好珍惜。'},
 rock:{w:'「{a}」？拿來……嗯，刃口漂亮。要強化就交給我。',r:'「{a}」的接縫打得不錯，就是扣環要常上油。'},
 bean:{f:'你真的打贏第 {a} 層的大怪物了嗎！牠有多大？',w:'「{a}」好帥！借我摸一下！'},
 guard:{f:'第 {a} 層回來的人，我在名冊上畫了一顆星。',l:'{a} 級了啊。那時候你進門，手還在抖呢。'}};
function newsList(){const o=[],top=Math.max(0,...(p.cleared||[]).filter(n=>n>0)),L=[];
 if(top)o.push(['f'+top,'f',top]);
 for(const k in p.duel||{}){const r=p.duel[k];if(r&&r.w>0&&NPCS[k])L.push(k)}if(L.length){const k=L.at(-1);o.push(['d'+k,'d',NPCS[k].n,k])}
 const w=ITEMS[p.eq.weapon],a=ITEMS[p.eq.armor];if(w&&p.eq.weapon!==CLASSES[p.cls].start)o.push(['w'+p.eq.weapon,'w',w.n]);if(a&&p.eq.armor!=='armor0')o.push(['r'+p.eq.armor,'r',a.n]);
 if(p.partner)o.push(['q'+p.partner,'q',NPCS[p.partner].n,p.partner]);const tt=typeof titleText==='function'&&titleText();if(tt)o.push(['t'+tt,'t',tt]);
 if(p.lv>=10)o.push(['l'+Math.floor(p.lv/10),'l',Math.floor(p.lv/10)*10]);return o}
function newsFor(id,keep){const F=p.flags=p.flags||{},sd=F.said&&typeof F.said==='object'?F.said:(F.said={}),me=Array.isArray(sd[id])?sd[id]:(sd[id]=[]);
 const n=newsList().find(q=>!me.includes(q[0])&&q[3]!==id);if(!n)return null;if(!keep){me.push(n[0]);if(me.length>24)me.shift()}
 return ((NV[id]&&NV[id][n[1]])||NV.def[n[1]]).replace('{a}',n[2]).replace(/([A-Za-z0-9])(的|那場)/g,'$1 $2')}
/* 同一個人不會連續講同一句 */
const lastT={};function pickN(id,L){let t=pick(L);for(let i=0;i<6&&t===lastT[id]&&L.length>1;i++)t=pick(L);return lastT[id]=t}
/* 對話開頭先提起最近的事 */
const newsLine=id=>{const t=p.rel[id]!==undefined&&p.rel[id]<-15?null:newsFor(id);return t?[{who:id,t,ex:'smile'}]:[]};

/* ---------- 站位 ---------- */
const BA_=[.45,1.05,2.09,2.69,3.6,5.82],seatOf=(i,s)=>{const a=BA_[i],x=650+Math.cos(a)*186,y=620+Math.sin(a)*186;return {x:x-Math.sin(a)*13*s,y:y+Math.cos(a)*13*s,f:a+Math.PI,a:'sit',h:.44}},S_=Math.PI/2;
const DAY={lia:[{x:1030,y:320,f:S_,a:'work'},{x:1195,y:428,f:-S_,a:'work'}],kaz:[{x:880,y:382,f:S_}],judge:[{x:850,y:887,f:S_},{x:915,y:905,f:Math.PI}],tao:[{x:430,y:784,f:S_,a:'work'}],
  lotus:[{x:322,y:340,f:S_},{x:215,y:342,f:S_,a:'work'}],pepper:[{x:285,y:740,f:S_},{x:205,y:752,f:-S_,a:'work'}],rock:[{x:1053,y:728,f:Math.PI,a:'forge'}],
  berry:[{x:499,y:779,f:S_,a:'work'}],bo:[{x:894,y:826,f:S_,a:'work'}],silk:[{x:514,y:466,f:S_,a:'work'}],guard:[{x:588,y:290,f:S_}],bean:[{a:'play',x:650,y:480,f:0}],chest:[{a:'play',x:650,y:760,f:0}]};
const EVE={lia:[seatOf(5,1)],kaz:[{x:905,y:480,f:2.4}],judge:[seatOf(0,-1)],rock:[seatOf(0,1)],tao:[seatOf(5,-1)],berry:[seatOf(5,-1)],lotus:[{x:322,y:340,f:S_},{x:262,y:372,f:S_}],pepper:[{x:285,y:740,f:S_}],
  bo:[{x:205,y:392,f:.35}],silk:[{x:248,y:408,f:-2.8}],guard:[{x:588,y:290,f:S_}],bean:[{x:385,y:398,f:2.6,a:'sit',h:0}],chest:[{x:352,y:418,f:-.5,a:'sit',h:0}]};

/* ---------- 尋路：把鎮上切成小格，繞開房子與陳設 ---------- */
const GS=26;
function navOf(){if(WD.nav)return WD.nav;const n=Math.ceil(WD.size/GS),g=new Uint8Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)*GS,y=(j+.5)*GS;if(x<50||y<50||x>WD.size-50||y>WD.size-50){g[j*n+i]=1;continue}
  for(const s of WD.solids){const d=s.rect?Math.hypot(x-clamp(x,s.x,s.x+s.w),y-clamp(y,s.y,s.y+s.h))-15:Math.hypot(x-s.x,y-s.y)-s.r*.8-15;if(d<0){g[j*n+i]=1;break}}}
 return WD.nav={n,g}}
function navFree(N,x,y){let bi=0,bj=0,bd=1e9;const ci=clamp(x/GS|0,0,N.n-1),cj=clamp(y/GS|0,0,N.n-1);for(let r=0;r<7;r++){for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(i<0||j<0||i>=N.n||j>=N.n||N.g[j*N.n+i])continue;const d=Math.hypot((i+.5)*GS-x,(j+.5)*GS-y);if(d<bd){bd=d;bi=i;bj=j}}if(bd<1e9)break}return bj*N.n+bi}
function navSee(N,a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),k=Math.ceil(d/9);for(let i=1;i<k;i++){const x=a.x+(b.x-a.x)*i/k,y=a.y+(b.y-a.y)*i/k;if(N.g[(y/GS|0)*N.n+(x/GS|0)])return false}return true}
function pathTo(x0,y0,x1,y1){const N=navOf(),n=N.n,s=navFree(N,x0,y0),e=navFree(N,x1,y1),G=new Float32Array(n*n).fill(1e9),P=new Int32Array(n*n).fill(-1),C=new Uint8Array(n*n),open=[s],ex=e%n,ey=e/n|0,F=new Float32Array(n*n);G[s]=0;
 while(open.length){let k=0;for(let i=1;i<open.length;i++)if(F[open[i]]<F[open[k]])k=i;const c=open[k];open[k]=open.at(-1);open.pop();if(c===e)break;if(C[c])continue;C[c]=1;const cx=c%n,cy=c/n|0;
  for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=cx+dx,Y=cy+dy;if(X<0||Y<0||X>=n||Y>=n)continue;const q=Y*n+X;if(N.g[q]||C[q]||dx&&dy&&(N.g[cy*n+X]||N.g[Y*n+cx]))continue;const g=G[c]+(dx&&dy?1.414:1);if(g<G[q]){G[q]=g;P[q]=c;F[q]=g+Math.hypot(X-ex,Y-ey);open.push(q)}}}
 const L=[];for(let c=e;c>=0&&c!==s;c=P[c])L.push({x:(c%n+.5)*GS,y:((c/n|0)+.5)*GS});L.reverse();
 const o=[];let cur={x:x0,y:y0},i=0;while(i<L.length){let k=L.length-1;while(k>i&&!navSee(N,cur,L[k]))k--;o.push(cur=L[k]);i=k+1}o.push({x:x1,y:y1});return o}
/* 沿路走；到了回傳 true */
function walkPath(f,sp,dt){f.moving=false;if(!f.path||!f.path.length)return true;const q=f.path[0],dx=q.x-f.x,dy=q.y-f.y,d=Math.hypot(dx,dy),s=sp*dt;if(d<=s+1){f.x=q.x;f.y=q.y;f.path.shift();f.moving=!!f.path.length;return !f.path.length}f.face=Math.atan2(dy,dx);f.x+=dx/d*s;f.y+=dy/d*s;f.moving=true;return false}

/* ---------- 建立 ---------- */
const FCLS={guard:'sword',rock:'great',judge:'great',kaz:'sword',tao:'dagger',bo:'bow',pepper:'dagger',berry:'bow',bean:'bow',chest:'dagger'};
const evening=f=>duskNow(SET.tod)>.35+(f.off||0);
function lifeSpawn(){WD.folk=[];talkF=null;duet=null;lastP=null;if(WD.house||WD.kind!=='town')return;const town=WD.fi===0,few=window.R3&&R3.low,mk=(id,a)=>{const P=PORT[id]||{},N=NPCS[id],f={id,si:-1,n:N.n,a:a||null,x:0,y:0,face:S_,h:0,off:R()*.3,t:0,wt:3+R()*8,sayT:6+R()*18,hi:0,jmp:0,moving:false,bubble:null,kid:id==='bean'||id==='chest'};
   f.d={cls:FCLS[id]||'heal',cloak:id==='guard'?N.c:P.cloak&&N.folk?P.cloak:N.c,hair:P.hair||'#444',hs:P.hs>4?0:P.hs||0,old:id==='elder',eye:P.eye,skin:P.skin,glasses:P.glasses,beard:P.beard&&id!=='elder',scar:P.scar};if(id!=='guard')f.d.nowpn=1;if(N.folk)f.name=N.n;
   f.post={x:a?a.x:0,y:a?a.y-18:0,f:S_};if(a)a.f=f;WD.folk.push(f);return f};
 for(const a of WD.acts)if(a.npc)mk(a.npc,a);
 if(town){const L=['lotus','pepper','rock'];if(!WD.folk.some(f=>f.id==='tao'))L.push('berry');L.push('bo','guard');if(!few)L.push('silk','bean','chest');
  for(const id of L){const own=!['lotus','pepper','rock'].includes(id);let a=null;if(own){a={k:'folk',n:NPCS[id].n,x:0,y:0,npc:id,folk:1};WD.acts.push(a)}mk(id,a)}}
 for(const f of WD.folk){f.ev=evening(f);f.st=stationOf(f);if(f.st.a==='play'){f.ang=f.id==='bean'?-1.6:-2.4;f.x=650+Math.cos(f.ang)*138;f.y=620+Math.sin(f.ang)*138}else{f.x=f.st.x;f.y=f.st.y;f.face=f.st.f;f.h=f.st.h||0}lifeSync(f)}}
function stationOf(f){if(WD.fi!==0||f.id==='lia'&&p.story<=4)return f.post;const L=(f.ev?EVE:DAY)[f.id];if(!L)return f.post;return L[f.si=L.length>1?((f.si||0)+1)%L.length:0]}
function lifeSync(f){if(f.a){f.a.x=f.x;f.a.y=f.y+18}}
const fsay=(f,s,t)=>{f.bubble={s:s.replace('{name}',p.name),t:t||3.4}};
const folkOf=id=>(WD.folk||[]).find(f=>f.id===id);

/* ---------- 每幀 ---------- */
let talkF=null,jumpN=0,jumpT=0,wasAir=false,clock=0,duet=null,duetT=9,atkT=0,lastP=null;
function townTick(dt){if(!WD||!WD.folk||!WD.folk.length)return;clock+=dt;if(!dlg)talkF=null;
 const air=p.jz>.05;if(air&&!wasAir){jumpN=jumpT>0?jumpN+1:1;jumpT=1.6}wasAir=air;jumpT-=dt;atkT-=dt;
 const spd=lastP?Math.hypot(p.x-lastP[0],p.y-lastP[1])/Math.max(dt,.001):0;lastP=[p.x,p.y];
 for(const f of WD.folk){if(f.bubble){f.bubble.t-=dt;if(f.bubble.t<=0)f.bubble=null}
  f.wave=Math.max(0,(f.wave||0)-dt);f.act=Math.max(0,(f.act||0)-dt);f.cheer=Math.max(0,(f.cheer||0)-dt);f.jmp=Math.max(0,(f.jmp||0)-dt);f.hi-=dt;f.busy=Math.max(0,(f.busy||0)-dt);
  const d=Math.hypot(p.x-f.x,p.y-f.y),ap=Math.atan2(p.y-f.y,p.x-f.x),see=d<150&&S.mode==='play';f.near=see;
  /* 正在跟主角說話：坐著的人會先站起來 */
  if(talkF===f){f.moving=false;const st=f.st;if(st.a==='sit'){const k=st.h?21:0,q=Math.min(1,dt*7);f.x+=(st.x+Math.cos(st.f)*k-f.x)*q;f.y+=(st.y+Math.sin(st.f)*k-f.y)*q}f.up=true;f.h+=(0-f.h)*Math.min(1,dt*8);f.face=ap;lifeSync(f);continue}
  if(f.up){f.up=false;if(f.st.a==='sit')f.path=null}
  /* 換班 */
  const ev=evening(f);if(ev!==f.ev){f.ev=ev;f.si=-1;go(f,stationOf(f));if(d<420&&f.id!=='kaz'&&f.id!=='guard'&&R()<.7)fsay(f,f.kid?(ev?'肚子餓了，去找蓮姨！':'出來玩囉！'):ev?pick(['收攤囉！','今天就到這裡吧。','天色暗了呢。']):pick(['早安！','開工開工。','又是新的一天。']))}
  if(f.kid&&!f.ev&&kidTick(f,dt,d)){lifeSync(f);react(f,d,ap,spd,dt);continue}
  if(f.path&&f.path.length){f.h+=(0-f.h)*Math.min(1,dt*8);
   if(d<46&&S.mode==='play'&&f.yield<5){f.yield+=dt;f.moving=false;f.face=ap}else{if(d>70)f.yield=0;if(walkPath(f,f.kid?92:62,dt)){f.path=null;f.wt=8+R()*14}}}
  else{f.moving=false;const st=f.st,k=Math.min(1,dt*5);f.x+=(st.x-f.x)*k;f.y+=(st.y-f.y)*k;f.h+=((st.h||0)-f.h)*k;
   /* 站著的人看到主角靠近，會慢慢轉過身；做事的人只轉頭 */
   const turn=see&&d<92&&st.a!=='sit'&&st.a!=='forge';f.face+=angDiff(f.face,turn?ap:st.f)*Math.min(1,dt*(turn?3.2:2));
   f.wt-=dt;if(f.wt<=0&&!see){f.wt=9+R()*15;const L=WD.fi===0&&!(f.id==='lia'&&p.story<=4)&&(f.ev?EVE:DAY)[f.id];if(L&&L.length>1&&R()<.45)go(f,stationOf(f));else if(st.a==='work'||R()<.3)f.act=1.3}
   if(st.a==='forge')forgeTick(f,dt,d);
   f.sayT-=dt;if(f.sayT<=0){f.sayT=16+R()*22;const L=FL[f.id]&&FL[f.id][f.ev?'e':'d'];if(L&&!f.bubble&&d<480&&d>60&&!duet){fsay(f,pick(L));if(st.a!=='sit')f.act=1.3}}}
  react(f,d,ap,spd,dt);lifeSync(f)}
 duetTick(dt);}
function angDiff(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
function go(f,st){f.st=st;f.yield=0;if(st.a==='play'){f.ang=Math.atan2(f.y-620,f.x-650);f.path=pathTo(f.x,f.y,650+Math.cos(f.ang)*138,620+Math.sin(f.ang)*138);return}f.path=pathTo(f.x,f.y,st.x,st.y)}
/* 敲鐵：每 1.05 秒一下，靠近才有火花與聲音 */
function forgeTick(f,dt,d){f.ft=(f.ft||0)+dt;if(f.near&&d<80&&f.ft>.5&&f.ft<.6)f.ft=.5;const o=f.ft%1.05,q=o>.42&&(f.fo||0)<=.42;f.fo=o;if(q&&d<560){burst(1024,727,'#ffb050',5,70);if(d<420)sfx(1650+R()*260,.07,'triangle',.02*(1-d/420))}}
/* 兩個小孩在噴水池邊追逐；主角靠近時會跟著跑一小段 */
function kidTick(f,dt,d){if(f.path&&f.path.length)return false;const st=f.st;if(st.a!=='play')return false;
 if(f.fol>0){f.fol-=dt;if(f.fol<=0||d>330){f.fol=0;f.fcd=26+R()*20;go(f,st);return true}if(d>58){const N=navOf(),s=105*dt,a=Math.atan2(p.y-f.y,p.x-f.x),x=f.x+Math.cos(a)*s,y=f.y+Math.sin(a)*s;if(!N.g[(y/GS|0)*N.n+(x/GS|0)]){f.x=x;f.y=y;f.moving=true}else f.moving=false;f.face=a}else{f.moving=false;f.face=Math.atan2(p.y-f.y,p.x-f.x)}return true}
 f.fcd=(f.fcd||0)-dt;if(d<110&&f.fcd<=0&&S.mode==='play'){f.fol=7+R()*4;return true}
 const o=folkOf(f.id==='bean'?'chest':'bean'),tg=f.id==='bean'?1:.93;f.rest=(f.rest||0)-dt;if(f.rest>0){f.moving=false;if(o)f.face=Math.atan2(o.y-f.y,o.x-f.x);return true}if(R()<dt*.05){f.rest=2+R()*2.5;if(R()<.6&&d<420)fsay(f,pick(FL[f.id].d))}
 f.ang+=.72*tg*dt;const rr=138+Math.sin(f.ang*3+(f.id==='bean'?0:2))*9,x=650+Math.cos(f.ang)*rr,y=620+Math.sin(f.ang)*rr;f.face=Math.atan2(y-f.y,x-f.x);f.x=x;f.y=y;f.moving=true;return true}
/* 注意到主角：招手、被嚇到、看到跳躍或揮劍 */
function react(f,d,ap,spd,dt){if(S.mode!=='play'||dlg||!FL[f.id])return;const bad=p.rel[f.id]!==undefined&&p.rel[f.id]<-15;
 if(d>260)f.met=false;f.rc=(f.rc||0)-dt;if(f.rc>0)return;
 const sit=f.st.a==='sit'&&!f.path;
 if(d<150&&p.act&&/atk|slash|s1|s2/.test(p.act)&&atkT<=0){atkT=9;f.rc=4;fsay(f,f.kid?'好厲害！再一次！':f.id==='judge'?'架式不錯！不過這裡是廣場。':pick(['鎮上別揮武器啦！','哇，小心點！']));if(f.kid)f.cheer=1.6;return}
 if(d<130&&jumpN>=3&&jumpT>0){jumpN=0;f.rc=5;fsay(f,f.kid?'我也要跳！':pick(['這麼有精神啊。','哈哈，跳這麼高做什麼？','小心別扭到腳。']));if(f.kid)f.jmp=.9;else f.wave=0;return}
 if(d<34&&spd>150&&!f.busy&&!sit){f.rc=7;f.act=0;fsay(f,pick(['哇！','走慢一點啦！','嚇我一跳！']));f.x-=Math.cos(ap)*7;f.y-=Math.sin(ap)*7;return}
 if(p.emote&&d<150){f.rc=6;if(!sit)f.cheer=1.4;return}
 if(d<125&&!f.met&&f.hi<=0){f.met=true;f.hi=50;f.rc=3;if(bad){fsay(f,'……');return}
  let s;if(p.hp<p.max*.35)s=pick(['你受傷了！快去旅店休息。','你流血了，還好嗎？']);else if(p.poison>0)s='你臉色好差，是中毒了嗎？';else if(R()<.5&&!f.a){s=newsFor(f.id)}
  if(!s){const L=FL[f.id],v=p.rel[f.id];s=pick((v!==undefined?v>=15:(p.flags.said&&(p.flags.said[f.id]||[]).length>0))&&L.hf?L.hf:L.hi)}
  fsay(f,s,s.length>18?5:3.4);if(!sit&&!f.path&&f.id!=='kaz')f.wave=1.7}}
/* 居民之間的閒聊 */
function duetTick(dt){if(duet){duet.t-=dt;if(duet.t<=0){const L=duet.L,i=duet.i++;if(i>=L.length-2){duet=null;duetT=16+R()*16;return}const f=folkOf(L[i%2]);if(!f){duet=null;return}fsay(f,L[i+2],2.8);f.talk=2.4;duet.t=3}for(const k of [0,1]){const f=duet&&folkOf(duet.L[k]);if(f)f.lookId=duet.L[1-k]}return}
 for(const f of WD.folk)f.lookId=null;duetT-=dt;if(duetT>0||dlg)return;duetT=5;const c=DUET.filter(([a,b])=>{const x=folkOf(a),y=folkOf(b);return x&&y&&!x.path&&!y.path&&!x.moving&&!y.moving&&Math.hypot(x.x-y.x,x.y-y.y)<95&&Math.hypot(x.x-p.x,x.y-p.y)<420});if(c.length)duet={L:pick(c),i:0,t:0}}

/* ---------- 路過的旅人：會逛攤位、看告示板、在水池邊休息 ---------- */
const POI=[[455,808,-S_],[425,812,-S_],[850,852,-S_],[470,494,-S_],[498,498,-S_],[1175,430,-S_],[205,752,-S_],[985,752,-S_],...[.75,1.6,2.4,3.14,4.1,5.2,0].map(a=>[650+Math.cos(a)*112,620+Math.sin(a)*112,a+Math.PI]),[700,300,-S_],[300,400,-S_],[1010,372,-S_]];
function townBot(b,dt){b.look=dist(b,p)<120;if(b.vis>0){b.vis-=dt;const q=b.poi;b.face+=angDiff(b.face,q[2])*Math.min(1,dt*4);b.itT=Math.max(0,(b.itT||0)-dt);if(R()<dt*.13)b.itT=1.3;return}
 if(!b.path){const u=S.bots.map(o=>o!==b&&o.poi),L=POI.filter(q=>!u.includes(q)&&q!==b.poi);b.poi=pick(L);b.path=pathTo(b.x,b.y,b.poi[0],b.poi[1])}
 if(dist(b,p)<30&&(b.yl||0)<2){b.yl=(b.yl||0)+dt;b.moving=false;return}if(dist(b,p)>60)b.yl=0;
 if(walkPath(b,70,dt)){b.path=null;b.vis=6+R()*12}}

/* ---------- 對話接點 ---------- */
const folkLine=id=>{const L=FL[id],n=newsLine(id);return n.length&&R()<.75?n.concat({who:id,t:pickN(id,L.t),ex:'smile'}):n.concat({who:id,t:pickN(id,L.t),ex:R()<.6?'smile':''})};
{const base=talkNPC;talkNPC=function(id){const f=folkOf(id);if(f){talkF=f;f.bubble=null;f.path=null;f.wave=0;if(f.st.a==='play')f.fol=.01;
  /* 站太近時主角退開半步，兩個人和鏡頭才擺得下 */
  const q=f.st.a==='sit'?21*(f.st.h?1:0):0,X=q?f.st.x+Math.cos(f.st.f)*q:f.x,Y=q?f.st.y+Math.sin(f.st.f)*q:f.y,d=Math.hypot(p.x-X,p.y-Y);if(d<52){const a=q?f.st.f:d>4?Math.atan2(p.y-Y,p.x-X):Math.PI/2;p.x=X;p.y=Y;for(let i=0;i<6;i++)moveC(p,Math.cos(a)*9,Math.sin(a)*9)}}if(NPCS[id].folk){dprog('talk',1);runDialog(folkLine(id));return}base(id)}}
