/* 百層浮城：主線劇情、對話、人際關係（全部原創） */
const QUESTS=[
 '和艾德村長說話',
 '在新手原野擊倒 6 隻野獸',
 '擊倒原野之主 · 角兔王',
 '回晨霧村向村長報告',
 '到起始之鎮的冒險者公會登記',
 '突破第 1 層',
 '突破第 2 層',
 '突破第 3 層 · 霜牙雪原',
 '突破第 4 層 · 沉眠遺跡',
 '突破第 5 層 · 赤砂斷崖',
 '第 6 層製作中：先練等級、完成隊友的個人故事吧'];

const DLG={
 intro:[
  {t:'那一夜，天空像玻璃一樣裂開。'},
  {t:'光柱落在大地上，碰到光的人，全都被拉上了雲端。'},
  {t:'醒來的時候，你躺在一座漂浮在雲海上的城的最底層。往下看，只有無盡的雲。'},
  {t:'這座城有一百層。傳說只有登上頂層、敲響「降落之鐘」，城才會回到地面。'},
  {t:'糧食有限，迷宮裡的守護者不會留情。被困在這裡的人，只能往上爬。'},
  {t:'……{name}，該起來了。'}],
 elder_1:[
  {who:'elder',t:'你終於醒了。這裡是晨霧村，浮城最底下的村子。'},
  {who:'elder',t:'跟你一樣被光拉上來的人，每個月都有。有人往上爬，也有人再也沒回來。'},
  {who:'elder',t:'你叫 {name}？好名字。',ch:[{t:'我要怎麼回到地面？',go:'elder_1b'},{t:'……我不想死在這裡。',aff:{elder:3},go:'elder_1b'}]}],
 elder_1b:[
  {who:'elder',t:'想活下去，就得先學會戰鬥。村子南邊的原野有野獸，去擊倒六隻，證明你能保護自己。'},
  {who:'elder',t:'原野深處住著角兔王。牠可不像外表那麼可愛，打不過就回來，在你的小屋休息。'}],
 elder_2:[
  {who:'elder',t:'角兔王都倒了？看來你真的有本事。'},
  {who:'rin',t:'……你就是那個新來的？我在原野看到你打架了。'},
  {who:'rin',t:'我叫凜，也是被光拉上來的，已經困在這裡半年了。',ch:[{t:'一起往上爬吧。',aff:{rin:10},go:'elder_2b'},{t:'我一個人也可以。',aff:{rin:-4},go:'elder_2b'}]}],
 elder_2b:[
  {who:'rin',t:'北邊的路通到起始之鎮。要先到冒險者公會登記，才能進迷宮。'},
  {who:'elder',t:'這些藥水帶著。記住，活著回來比什麼都重要。'}],
 guild_1:[
  {who:'lia',t:'歡迎來到冒險者公會。新來的要登記嗎？'},
  {who:'lia',t:'最近第一層的守門者特別兇，上週又有兩支隊伍沒回來……'},
  {who:'kaz',t:'又一個新人。別拖累別人，要死就自己死在迷宮裡。',ch:[{t:'你說什麼？',aff:{kaz:-15},go:'guild_1b'},{t:'我會證明給你看。',aff:{kaz:8},go:'guild_1b'},{t:'（不理他）',go:'guild_1b'}]}],
 guild_1b:[
  {who:'kaz',t:'……哼。'},
  {who:'lia',t:'別在意他。他以前的隊友，都留在第一層了。'},
  {who:'lia',t:'登記完成。迷宮之門在鎮的北邊，祝你好運，{name}。'}],
 floor1_clear:[
  {who:'lia',t:'你們真的打倒了守門者！第二層的門開了，聽說那裡整片都是毒沼。'},
  {who:'kaz',t:'……運氣不錯而已。',ch:[{t:'下次一起去吧。',aff:{kaz:8}},{t:'嫉妒嗎？',aff:{kaz:-10}}]},
  {who:'lia',t:'第二層的探索隊會分到更多糧食，大家都在看著你們喔。'}],
 floor2_clear:[
  {t:'藤后倒下的那一刻，整座城輕輕震了一下。'},
  {who:'lia',t:'大家都感覺到了嗎？城……好像往下降了一點點。'},
  {who:'lia',t:'也許傳說是真的。只要繼續往上爬，就有回家的路。'},
  {who:'lia',t:'對了……第三層是一片雪原。上一支去那裡的探索隊，帶走了鎮上最後一批禦寒的毛皮，然後就沒有消息了。'},
  {who:'lia',t:'如果你們找到他們留下的東西，請帶回來。'}],
 floor3_enter:[
  {t:'門一打開，冷風就灌了進來。'},
  {t:'眼前是一整片雪原，雪地上還留著好幾道被風吹得快看不見的腳印。'},
  {t:'腳印全都往北走。沒有一道是回頭的。'}],
 floor3_clear:[
  {t:'白鬃巨狼倒下的地方，雪裡露出一塊被咬得變形的金屬牌。'},
  {who:'lia',t:'這是……公會發的身分牌。上面刻的名字是「朔」。'},
  {who:'kaz',t:'……把它給我。'},
  {who:'kaz',t:'朔是我以前的隊長。第一層的那一戰，他把我推出門外，自己留了下來。'},
  {who:'kaz',t:'他的牌子，為什麼會在第三層的守護者肚子裡？',ch:[{t:'把牌子交給 Kaz。',aff:{kaz:15},go:'floor3_b'},{t:'先讓公會保管，調查清楚再說。',aff:{kaz:-8,lia:6},go:'floor3_b'}]}],
 floor3_b:[
  {who:'lia',t:'公會的紀錄裡……有好幾支隊伍，都是在打倒守護者之後，才發現前一支隊伍的遺物。'},
  {who:'kaz',t:'妳是說，那些怪物……'},
  {who:'lia',t:'我不知道。我只知道，這座城會把倒下的人「收走」。'},
  {t:'回到鎮上的時候，鎮民們分到了雪原帶回來的毛皮。可是沒有人笑得出來。'}],
 floor4_enter:[
  {t:'第四層很安靜，安靜到聽得見自己的心跳。'},
  {t:'牆上爬滿了發光的符文，還有一幅幅褪色的壁畫。'},
  {t:'其中一幅畫著一道從天而降的光，光的下面站著一群人。那些人的衣服，跟你醒來時穿的一模一樣。'}],
 floor4_clear:[
  {t:'雙面石像碎裂時，一邊的臉在笑，另一邊在哭。'},
  {who:'lia',t:'我們把壁畫抄回來了。你看這裡，同樣的光，每隔一段時間就會出現一次。'},
  {who:'lia',t:'我們不是第一批被拉上來的人。在我們之前，已經有過很多很多批。'},
  {who:'kaz',t:'那他們呢？他們爬到頂了嗎？還是……都變成了我們一路砍過來的東西？',ch:[{t:'不管怎樣，往上爬是唯一的路。',aff:{kaz:4},go:'floor4_b'},{t:'我們得找出別的方法，不能再讓人變成守護者。',aff:{lia:8,kaz:6},go:'floor4_b'}]}],
 floor4_b:[
  {who:'lia',t:'壁畫最後一幅，畫的是一口鐘。鐘的旁邊站著一個穿白衣的人。'},
  {who:'lia',t:'如果能找到那個人，也許就能知道真相。'}],
 floor5_enter:[
  {t:'熱風夾著紅色的沙打在臉上。'},
  {t:'斷崖的另一邊，什麼都沒有，只有雲。'},
  {t:'你第一次這麼清楚地感覺到，你們離地面有多遠。'}],
 floor5_clear:[
  {t:'沙蠍女王倒下的那一刻，整座城又往下沉了一點。'},
  {t:'沙塵散去時，傳送門旁邊站著一個穿白衣的少女。'},
  {who:'eve',t:'第五層了啊。這一批，比上一批快呢。'},
  {who:'eve',t:'我是伊芙，這座城的鐘守。我在這裡，看著一批又一批的人往上爬。'},
  {who:'eve',t:'你們想知道降落之鐘的事？好，我告訴你們一件事就好。'},
  {who:'eve',t:'敲響鐘的人，可以讓城回到地面。但是那個人，自己會留下來，成為下一個鐘守。',ch:[{t:'……那妳也是這樣留下來的？',go:'floor5_b'},{t:'一定還有別的辦法。',go:'floor5_b'}]}],
 floor5_b:[
  {who:'eve',t:'（她只是笑了笑，沒有回答。）'},
  {who:'eve',t:'第六層見。如果你們還想往上的話。'},
  {t:'少女消失在沙塵裡。第 6 層以後的故事，製作中。'}]};

/* 每個人依關係階段會說的話 */
const LINES={
 rin:{low:['……有事嗎？','別擋路。'],mid:['今天也要活著回來。','你的劍法進步了。','我以前在地面是開麵包店的，很好笑吧。'],high:['跟你一起出發，就不太害怕了。','要是回到地面，我請你吃我做的麵包。','你受傷的時候，我比自己受傷還緊張。'],partner:['……我喜歡你，這件事不會變。','等城落地，我們一起去看真正的海吧。']},
 mika:{low:['嗯。','我在忙。'],mid:['我射得比你準喔。','霧沼的霧會影響視線，小心點。','我的弓是自己做的！'],high:['有你在前面，我才敢放心瞄準。','你知道嗎，我很少跟人說這麼多話。'],partner:['不管多高的地方，我都會看著你的背影。','我們約好，一個都不能少。']},
 dou:{low:['……需要治療嗎？','嗯……'],mid:['受傷要記得說喔。','我以前是護理學校的學生。','藥草茶喝了會比較好睡。'],high:['只要我在，就不會讓你倒下。','跟你在一起，好像回到以前的日子。'],partner:['今天也平安回來了，真好。','我的魔法，第一個一定是給你的。']},
 elder:{low:['……'],mid:['孩子，記得吃飯。','村子能撐到現在，都是靠大家。'],high:['你是這個村子的驕傲。','我年輕時也想往上爬，可惜腿不行了。'],partner:['']},
 lia:{low:['登記事項請按規定辦理。'],mid:['今天的委託不多呢。','活著回來的人，我都記得名字。'],high:['你回來的時候，我都會偷偷鬆一口氣。','要是有一天城落地了，我想去開一間花店。'],partner:['今天也辛苦了，我等你回來。']},
 kaz:{low:['滾開。','下次在迷宮遇到，別怪我。'],mid:['……還活著啊。','別誤會，我只是剛好路過。'],high:['有你在，第一層的事……我好像能放下了。','下一層，我跟你一起去。'],partner:['……別讓我再失去一次。']}};

/* ---------- 對話系統 ---------- */
let dlg=null;
const nameOf=k=>k==='me'?p.name:k==='eve'?'伊芙':NPCS[k]?NPCS[k].n:'';
const fill=s=>s.replace(/\{name\}/g,p.name);
function runDialog(lines,done){if(!lines||!lines.length){done&&done();return}
 dlg={lines,i:0,done};$('dlg').classList.add('on');joy=null;for(const k in keys)keys[k]=false;showLine()}
function showLine(){const L=dlg.lines[dlg.i];
 $('dName').textContent=L.who?nameOf(L.who):'';$('dName').style.color=L.who==='eve'?'#e8f4ff':L.who&&NPCS[L.who]?NPCS[L.who].c:'#f2c66d';
 $('dText').textContent=fill(L.t);
 const ch=$('dCh');ch.innerHTML='';$('dHint').style.display=L.ch?'none':'';
 if(L.ch)L.ch.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.t;b.addEventListener('click',e=>{e.stopPropagation();pickChoice(i)});ch.appendChild(b)})}
function pickChoice(i){const c=dlg.lines[dlg.i].ch[i];if(c.aff)for(const k in c.aff)addAff(k,c.aff[k]);
 if(c.go){dlg.lines=DLG[c.go];dlg.i=0;showLine()}else advance()}
function nextLine(){if(!dlg||dlg.lines[dlg.i].ch)return;advance()}
function advance(){if(!dlg)return;dlg.i++;
 if(dlg.i>=dlg.lines.length){const d=dlg.done;dlg=null;$('dlg').classList.remove('on');d&&d()}else showLine()}
$('dlg').addEventListener('click',nextLine);

/* ---------- 主線 ---------- */
function setStory(n){if(p.story>=n)return;p.story=n;toast('主線：'+QUESTS[n],'#f2c66d');save()}
function joinParty(cid){if(p.party.includes(cid)||p.party.length>=MAXPARTY)return;p.party.push(cid);
 const nb=partyBot(cid,p.party.length-1,p.x+20,p.y+30);S.bots.push(nb);toast(COMP[cid].n+' 加入了隊伍','#7dffb0')}
function talkNPC(id){
 if(id==='elder'){
  if(p.story===0)return runDialog(DLG.elder_1,()=>setStory(1));
  if(p.story===3)return runDialog(DLG.elder_2,()=>{p.pot+=3;p.gold+=100;toast('獲得 藥水 ×3、100 金幣','#7dff9b');addAff('rin',5,true);joinParty('rin');setStory(4)});
  if(p.story===1||p.story===2)return runDialog([{who:'elder',t:'南邊的原野，先擊倒六隻野獸，再去挑戰角兔王。打不過就回小屋休息。'}])}
 if(id==='lia'&&p.story===4)return runDialog(DLG.guild_1,()=>{p.unlocked=Math.max(p.unlocked,1);setStory(5);toast('第 1 層已開放','#f2c66d')});
 chatWith(id)}
function storyOnGate(){if(WD.fi===-2&&p.story===1)setStory(2)}
function storyOnBoss(fi){
 if(fi===-2&&p.story===2)setStory(3);
 if(fi>=1&&p.story>=5&&p.story<=4+fi){p.pending='floor'+fi+'_clear';p.story=4+fi;setStory(5+fi)}}

/* ---------- 人際關係 ---------- */
const TIER={enemy:'敵人',cold:'不和',known:'認識',friend:'朋友',good:'好友',best:'摯友'};
const tierOf=v=>v<=-50?'enemy':v<-15?'cold':v<15?'known':v<40?'friend':v<70?'good':'best';
const relLabel=id=>p.partner===id?'伴侶':TIER[tierOf(p.rel[id])];
function addAff(id,v,quiet){const before=relLabel(id);p.rel[id]=clamp((p.rel[id]||0)+v,-100,100);
 if(!quiet&&v)toast(NPCS[id].n+' 好感 '+(v>0?'+':'')+v,v>0?'#ff9ac8':'#9aa6bd');
 const after=relLabel(id);if(after!==before){toast('你和 '+NPCS[id].n+' 的關係變成了「'+after+'」',after==='敵人'?'#ff6b6b':'#ffd1e6');
  if(after==='敵人')chat('系統',NPCS[id].n+' 把你當成敵人了，小心在迷宮遇到他','sys')}}
function lineFor(id){const L=LINES[id],t=tierOf(p.rel[id]);
 const arr=p.partner===id&&L.partner[0]?L.partner:(t==='enemy'||t==='cold')?L.low:(t==='good'||t==='best')?L.high:L.mid;return pick(arr)}
/* ---------- 隊友個人故事 ---------- */
const SIDE={
 rin:{n:'麵包的味道',need:30,story:7,goal:{k:'snowwolf',n:8},
  intro:[{who:'rin',t:'{name}，我想拜託你一件事。'},{who:'rin',t:'第三層的雪原下面長著雪麥。只要把附近的霜牙狼趕走，鎮上的人就能去採收。'},{who:'rin',t:'我想用雪麥烤麵包，分給鎮上的人。就像我在地面開店的時候一樣。','ch':[{t:'交給我吧。',aff:{rin:3}}]}],
  wait:'霜牙狼還在雪原上嗎？我們一起把牠們趕走吧。',
  done:[{who:'rin',t:'聞到了嗎？是剛出爐的麵包。'},{who:'rin',t:'鎮上的小孩吃第一口的時候哭了，說好像回到家了。'},{who:'rin',t:'這個香囊裡面裝著麥穗，送給你。謝謝你陪我做這件傻事。'}],reward:'rin_charm'},
 mika:{n:'完美的弓弦',need:30,story:6,goal:{k:'crab',n:8},
  intro:[{who:'mika',t:'我的弓弦又斷了。普通的線撐不住我拉弓的力道。'},{who:'mika',t:'泥甲蟹殼裡面的膠，曬乾以後比什麼都韌。可是要很多隻才夠。'},{who:'mika',t:'……你願意幫我嗎？我不太習慣拜託別人。','ch':[{t:'當然。',aff:{mika:3}}]}],
  wait:'甲蟹膠還不夠。霧沼那邊應該還有很多泥甲蟹。',
  done:[{who:'mika',t:'成功了！你聽，弦的聲音完全不一樣。'},{who:'mika',t:'剩下的膠，我編了一條手環。戴著它，你的手會跟我一樣穩。'},{who:'mika',t:'以後我射出去的每一箭，都會先確認你的位置。'}],reward:'mika_string'},
 dou:{n:'藥草園',need:30,story:6,goal:{k:'frog',n:10},
  intro:[{who:'dou',t:'鎮上有好多人在霧沼中毒，解毒藥一直不夠。'},{who:'dou',t:'毒沼蛙的毒囊可以拿來做解藥。我知道這聽起來很奇怪……'},{who:'dou',t:'我想在旅店後面開一小塊藥草園。你可以幫我收集毒囊嗎？','ch':[{t:'我們一起做。',aff:{dou:3}}]}],
  wait:'毒囊還差一些。霧沼的毒沼蛙要小心牠們的口水喔。',
  done:[{who:'dou',t:'第一批解藥做好了！今天有三個人退燒了。'},{who:'dou',t:'以前在學校，老師說護理師最重要的是不放棄。我好像，終於做到了一點點。'},{who:'dou',t:'這個護符裡縫了藥草，可以擋住毒。請你一定要平安。'}],reward:'dou_leaf'}};
function sideProg(id){const q=SIDE[id];return Math.min(q.goal.n,(p.kc[q.goal.k]||0)-(p.kcBase[id]||0))}
function sideStatus(id){const q=SIDE[id];if(!q)return '';const st=p.side[id]||0;
 if(st===2)return '個人故事「'+q.n+'」已完成';if(st===1)return '個人故事「'+q.n+'」：擊倒 '+FOES[q.goal.k].n+' '+sideProg(id)+'/'+q.goal.n;
 if(p.rel[id]>=q.need&&p.story>=q.story)return '有話想跟你說，去聊天吧';return '好感 '+q.need+' 以上、主線推進後會有個人故事'}
function sideTalk(id){const q=SIDE[id];if(!q)return false;const st=p.side[id]||0;
 if(st===0&&p.rel[id]>=q.need&&p.story>=q.story){runDialog(q.intro,()=>{p.side[id]=1;p.kcBase[id]=p.kc[q.goal.k]||0;toast('個人故事：'+q.n,'#ff9ac8');save()});return true}
 if(st===1){if(sideProg(id)>=q.goal.n){runDialog(q.done,()=>{p.side[id]=2;addAff(id,15);loot(q.reward);save()});}else runDialog([{who:id,t:q.wait+'（'+sideProg(id)+'/'+q.goal.n+'）'}]);return true}
 return false}
function chatWith(id){if(sideTalk(id))return;const first=!p.talked[id];p.talked[id]=1;
 runDialog([{who:id,t:lineFor(id)}],()=>{if(first&&p.rel[id]>-50)addAff(id,2)})}
function giveGift(id,g){if(!p.gifts[g])return;p.gifts[g]--;const like=NPCS[id].like;
 const v=like===g?10:like==='none'?2:4;
 runDialog([{who:id,t:like===g?'這個……我很喜歡，謝謝你。':like==='none'?'……我不需要這種東西。不過，收下了。':'謝謝，你有心了。'}],()=>addAff(id,v))}
function confess(id){if(p.partner||p.rel[id]<70)return;
 const ok=p.rel[id]>=80;
 runDialog(ok?[{who:'me',t:'我有話想跟你說……我喜歡你。'},{who:id,t:'……我也是。一直都是。'},{who:id,t:'從今天開始，我們一起往上爬，也一起回家。'}]
  :[{who:'me',t:'我有話想跟你說……我喜歡你。'},{who:id,t:'……謝謝你。可是我還沒準備好，再給我一點時間好嗎？'}],
  ()=>{if(ok){p.partner=id;addAff(id,10,true);toast('你和 '+NPCS[id].n+' 成為了伴侶','#ff9ac8');chat('系統',p.name+' 和 '+NPCS[id].n+' 成為了伴侶','sys');recalc();
   for(const b of S.bots)if(b.cid===id){const nb=partyBot(id,0,b.x,b.y);b.max=nb.max;b.atk=nb.atk;b.hp=b.max}}else addAff(id,-5);save()})}
function partyBond(n){for(const cid of p.party)addAff(cid,n,true)}
