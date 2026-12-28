/* 百層浮城：主線劇情、分支、地點劇情、對話演出、人際關係（全部原創） */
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
 '突破第 6 層 · 沉默書庫',
 '突破第 7 層 · 鏽蝕工坊',
 '突破第 8 層 · 倒懸花園',
 '突破第 9 層 · 風暴迴廊',
 '突破第 10 層 · 沉沒港灣',
 '突破第 11 層 · 熔爐心臟',
 '突破第 12 層 · 寂靜鐘樓',
 '第二部完：第三部製作中，繼續完成委託、提高共鳴吧'];
const CHAPTERS=[
 {at:0,n:'序章',t:'光之夜',d:'天空裂開，你在浮城最底層的晨霧村醒來。'},
 {at:1,n:'第一章',t:'晨霧村',d:'在新手原野學會戰鬥，打倒角兔王。'},
 {at:4,n:'第二章',t:'起始之鎮',d:'來到起始之鎮，在冒險者公會登記，遇見銀狐 Kaz。'},
 {at:5,n:'第三章',t:'守門者',d:'挑戰第一層的守門者，看見朔留下的痕跡。'},
 {at:6,n:'第四章',t:'毒沼',d:'穿過霧沼濕地，城第一次往下沉。'},
 {at:7,n:'第五章',t:'雪原上的名字',d:'在雪原找到朔的身分牌，守護者的秘密開始浮現。'},
 {at:8,n:'第六章',t:'壁畫',d:'沉眠遺跡的壁畫說，我們不是第一批被拉上來的人。'},
 {at:9,n:'第七章',t:'鐘守',d:'赤砂斷崖上，白衣的鐘守伊芙現身。'},
 {at:10,n:'第八章',t:'沉默書庫',d:'在禁忌的書庫裡，尋找降落之鐘的真相。'},
 {at:11,n:'第二部 · 第九章',t:'鏽蝕工坊',d:'浮城是一台巨大的機器。老工程師葛蘭說，鐘有一百條繩子。'},
 {at:12,n:'第十章',t:'倒懸花園',d:'天空在腳下的花園裡，藏著所有被遺忘的記憶。'},
 {at:13,n:'第十一章',t:'風暴迴廊',d:'白鴉賽勒和留守者擋在迴廊上。城上，也有人不想回家。'},
 {at:14,n:'第十二章',t:'沉沒港灣',d:'被海水吞沒的港口，是伊芙出生的地方。'},
 {at:15,n:'第十三章',t:'熔爐心臟',d:'城的引擎在燃燒。燒的不是煤，是回憶。'},
 {at:16,n:'第十四章',t:'寂靜鐘樓',d:'一百條鐘繩垂在眼前。第二部的終點。'},
 {at:17,n:'第二部 完',t:'眾人之鐘',d:'鐘第一次響了。第三部，製作中。'}];
/* 鐘的共鳴：你一路上幫過的人、建立的關係，會變成願意一起拉鐘繩的人 */
function reso(){const f=fl;let r=0;
 if(f('tao')==='helped')r+=2;else if(f('tao')==='bandage')r+=1;
 if(f('he')==='helped')r+=2;if(f('letters')==='bring')r+=1;if(f('truthBook')==='share')r+=2;if(f('promise'))r+=2;if(f('names'))r+=1;if(f('rememberEve'))r+=1;if(f('selJoin'))r+=3;if(f('granTrust'))r+=1;if(f('eveDrawing'))r+=1;if(f('freed'))r+=2;if(f('toldSel'))r+=1;
 r+=(p.roster||[]).length;
 r+=['rin','mika','dou'].filter(k=>p.side[k]===2).length;
 r+=Object.keys(p.rel).filter(k=>p.rel[k]>=40).length;
 r+=Math.min(5,p.stat.sos||0)+Math.min(3,Math.floor((p.stat.invites||0)/2));
 if(p.partner)r+=1;return r}
const RESOMAX=35;
const chapterOf=st=>{let c=CHAPTERS[0];for(const x of CHAPTERS)if(st>=x.at)c=x;return c};
function chapterCard(c){return [{t:c.n,sub:c.t,title:1,mood:'dark'}]}
function recap(){const f=k=>fl(k),r=[];
 if(f('motive'))r.push({home:'你對村長說，你想回到地面。',survive:'你對村長說，你不想死在這裡。',truth:'你對村長說，你想知道真相。'}[f('motive')]);
 if(f('tao'))r.push({helped:'你把藥水給了受傷的阿陶。',bandage:'你幫阿陶包紮，但留下了藥水。',left:'你丟下了受傷的阿陶。'}[f('tao')]);
 if(f('rin'))r.push(f('rin')==='together'?'你邀請凜一起往上爬。':'你拒絕了凜的同行。');
 if(f('kazFirst'))r.push({angry:'第一次見面，你和 Kaz 吵了起來。',proud:'你對 Kaz 說，你會證明給他看。',ignore:'第一次見面，你沒理會 Kaz。'}[f('kazFirst')]);
 if(f('diary'))r.push(f('diaryTold')?'你讀了朔的日記，並把內容告訴了 Kaz。':'你讀了朔的日記。');
 if(f('he'))r.push(f('he')==='helped'?'你救了被藤蔓困住的小禾。':'你沒有救被藤蔓困住的冒險者。');
 if(f('letters'))r.push(f('letters')==='bring'?'你把雪原的信帶回了鎮上。':'你燒了雪原的信來取暖。');
 if(f('tag'))r.push(f('tag')==='kaz'?'你把朔的身分牌交給了 Kaz。':'你讓公會保管朔的身分牌。');
 if(f('vision'))r.push('你碰了北壁的壁畫，看見了伊芙。');
 if(f('route'))r.push(f('route')==='climb'?'你決定：往上爬是唯一的路。':'你決定：要找出別的方法。');
 if(f('promise'))r.push('你答應伊芙，要讓所有人都回家。');if(f('sacrifice'))r.push('你對伊芙說，要由你來敲鐘。');
 if(f('granTrust'))r.push('葛蘭決定賭在你們身上。');if(f('names'))r.push('你抄下了齒輪上三百一十二個名字。');
 if(f('shuoBye'))r.push('你讓 Kaz 和朔的殘影好好道別。');if(f('rememberEve'))r.push('你答應會記得伊芙。');if(f('inviteEve'))r.push('你邀請伊芙一起回到地面。');
 if(f('selJoin'))r.push('白鴉賽勒加入了眾人之鐘。');
 if(f('eveDrawing'))r.push('你把伊芙小時候的畫帶了回來。');if(f('toldSel'))r.push('你告訴賽勒，伊芙和他一樣。');if(f('freed'))r.push('你砍斷鎖鏈，放走了熔爐裡的魂。');
 if(f('selFinal'))r.push(f('selFinal')==='join'?'賽勒決定拉一條鐘繩。':'賽勒說他會在頂層等你。');
 if((p.roster||[]).length)r.push('鐘繩名冊上有 '+p.roster.length+' 個名字。');
 if(f('truthBook'))r.push({share:'你把書庫的真相告訴了所有人。',hide:'你把書庫的真相藏了起來。'}[f('truthBook')]);
 if(p.partner)r.push('你和 '+NPCS[p.partner].n+' 成為了伴侶。');
 return r}

const fl=k=>p.flags&&p.flags[k];
const inParty=id=>p.party.includes(id);

/* 對話格式：who 說話者（空白是旁白）、t 台詞、ex 表情、mood 色調、fx 特效、if 條件、ch 選項（set 旗標、aff 好感、go 下一段、do 動作） */
const DLG={
 intro:[
  {t:'那一夜，天空像玻璃一樣裂開。',mood:'dark'},
  {t:'光柱落在大地上，碰到光的人，全都被拉上了雲端。',mood:'dark',fx:'flash'},
  {t:'醒來的時候，你躺在一座漂浮在雲海上的城的最底層。往下看，只有無盡的雲。',mood:'cold'},
  {t:'這座城有一百層。傳說只有登上頂層、敲響「降落之鐘」，城才會回到地面。',mood:'cold'},
  {t:'糧食有限，迷宮裡的守護者不會留情。被困在這裡的人，只能往上爬。',mood:'dark'},
  {t:'……{name}，該起來了。',mood:'warm'}],
 elder_1:[
  {who:'elder',t:'你終於醒了。這裡是晨霧村，浮城最底下的村子。',mood:'warm'},
  {who:'elder',t:'跟你一樣被光拉上來的人，每個月都有。有人往上爬，也有人再也沒回來。',ex:'sad'},
  {who:'elder',t:'你叫 {name}？好名字。你現在最想做的是什麼？',ch:[
   {t:'我要回到地面。',set:{motive:'home'},go:'elder_1h'},
   {t:'……我不想死在這裡。',set:{motive:'survive'},aff:{elder:3},go:'elder_1s'},
   {t:'先弄清楚這裡是怎麼回事。',set:{motive:'truth'},go:'elder_1t'}]}],
 elder_1h:[{who:'elder',t:'回家啊……每個人都這麼說。回去的路只有一條：往上。',ex:'smile'},{go:'elder_1b'}],
 elder_1s:[{who:'elder',t:'怕死是好事。怕死的人才會小心，小心的人才活得久。',ex:'smile'},{go:'elder_1b'}],
 elder_1t:[{who:'elder',t:'……你跟村裡其他人不太一樣。真相這種東西，越往上越多，也越重。',ex:'sad'},{go:'elder_1b'}],
 elder_1b:[
  {who:'elder',t:'不管為了什麼，想活下去，就得先學會戰鬥。村子南邊的原野有野獸，去擊倒六隻，證明你能保護自己。'},
  {who:'elder',t:'原野深處住著角兔王。牠可不像外表那麼可愛，打不過就回來，在你的小屋休息。'}],
 elder_2:[
  {who:'elder',t:'角兔王都倒了？看來你真的有本事。',ex:'smile',mood:'warm'},
  {who:'elder',if:()=>fl('tao')==='helped',t:'阿陶那孩子拖著腿回來了，一直說是你救了他。',ex:'smile'},
  {who:'elder',if:()=>fl('tao')==='left',t:'……原野那邊，有個叫阿陶的孩子沒回來。這裡就是這樣的地方。',ex:'sad',mood:'dark'},
  {who:'rin',t:'……你就是那個新來的？我在原野看到你打架了。'},
  {who:'rin',t:'我叫凜，也是被光拉上來的，已經困在這裡半年了。要不要……一起走？',ch:[
   {t:'一起往上爬吧。',aff:{rin:10},set:{rin:'together'},go:'elder_2a'},
   {t:'我一個人也可以。',aff:{rin:-4},set:{rin:'alone'},go:'elder_2c'}]}],
 elder_2a:[{who:'rin',t:'好。那就說定了，誰都不准先倒下。',ex:'smile'},{go:'elder_2b'}],
 elder_2c:[{who:'rin',t:'……是嗎。那我先去起始之鎮。想通了，旅店找得到我。',ex:'sad'},{go:'elder_2b'}],
 elder_2b:[
  {who:'elder',t:'北邊的路通到起始之鎮。要先到冒險者公會登記，才能進迷宮。'},
  {who:'elder',t:'這些藥水帶著。記住，活著回來比什麼都重要。',ex:'smile',mood:'warm'}],
 guild_1:[
  {who:'lia',t:'歡迎來到冒險者公會。新來的要登記嗎？',ex:'smile',mood:'warm'},
  {who:'lia',t:'最近第一層的守門者特別兇，上週又有兩支隊伍沒回來……',ex:'sad'},
  {who:'kaz',t:'又一個新人。別拖累別人，要死就自己死在迷宮裡。',ex:'angry',mood:'cold',ch:[
   {t:'你說什麼？',aff:{kaz:-15},set:{kazFirst:'angry'},go:'guild_1a'},
   {t:'我會證明給你看。',aff:{kaz:8},set:{kazFirst:'proud'},go:'guild_1p'},
   {t:'（不理他）',set:{kazFirst:'ignore'},go:'guild_1i'}]}],
 guild_1a:[{who:'kaz',t:'想打架？迷宮裡多的是機會。',ex:'angry',fx:'shake'},{who:'lia',t:'兩位！這裡是公會！',ex:'angry'},{go:'guild_1b'}],
 guild_1p:[{who:'kaz',t:'……嘴巴說說誰都會。我等著看。'},{go:'guild_1b'}],
 guild_1i:[{who:'kaz',t:'……哼。至少不吵。'},{go:'guild_1b'}],
 guild_1b:[
  {who:'lia',t:'別在意他。他以前的隊友，都留在第一層了。',ex:'sad'},
  {who:'lia',t:'登記完成。迷宮之門在鎮的北邊，祝你好運，{name}。',ex:'smile'}],
 floor1_clear:[
  {who:'lia',t:'你們真的打倒了守門者！第二層的門開了，聽說那裡整片都是毒沼。',ex:'smile',mood:'warm'},
  {who:'kaz',if:()=>fl('kazFirst')==='angry',t:'……運氣好而已。別以為這樣就能對我大小聲。',ex:'angry'},
  {who:'kaz',if:()=>fl('kazFirst')==='proud',t:'……你真的做到了。我收回「拖累別人」那句話。'},
  {who:'kaz',if:()=>fl('kazFirst')!=='angry'&&fl('kazFirst')!=='proud',t:'……運氣不錯。'},
  {who:'me',if:()=>fl('diary'),t:'我在第一層的營地找到一本日記。署名是「朔」。'},
  {who:'kaz',if:()=>fl('diary'),t:'……！你讀了？他寫了什麼？',ex:'sad',ch:[
   {t:'他說，讓你先走，是因為你還年輕。',aff:{kaz:12},set:{diaryTold:1},go:'f1_told'},
   {t:'那是他留給你的，你自己去看吧。',aff:{kaz:5},go:'f1_keep'}]},
  {who:'kaz',if:()=>!fl('diary'),t:'下一層……算了，跟你無關。',ch:[{t:'下次一起去吧。',aff:{kaz:8},go:'f1_inv'},{t:'嫉妒嗎？',aff:{kaz:-10},go:'f1_tease'}]}],
 f1_told:[{who:'kaz',t:'……那個笨蛋。',ex:'sad',mood:'dark'},{who:'kaz',t:'謝了。我欠你一次。'},{go:'f1_end'}],
 f1_keep:[{who:'kaz',t:'……嗯。我會去拿。'},{go:'f1_end'}],
 f1_inv:[{who:'kaz',t:'……我考慮。'},{go:'f1_end'}],
 f1_tease:[{who:'kaz',t:'你再說一次？',ex:'angry',fx:'shake'},{go:'f1_end'}],
 f1_end:[{who:'lia',t:'第二層的探索隊會分到更多糧食，大家都在看著你們喔。',ex:'smile'}],
 floor2_clear:[
  {t:'藤后倒下的那一刻，整座城輕輕震了一下。',fx:'shake',mood:'dream'},
  {who:'lia',t:'大家都感覺到了嗎？城……好像往下降了一點點。'},
  {who:'lia',t:'也許傳說是真的。只要繼續往上爬，就有回家的路。',ex:'smile'},
  {who:'lia',t:'對了……第三層是一片雪原。上一支去那裡的探索隊，帶走了鎮上最後一批禦寒的毛皮，然後就沒有消息了。',ex:'sad'},
  {who:'lia',t:'如果你們找到他們留下的東西，請帶回來。'}],
 floor3_enter:[
  {t:'門一打開，冷風就灌了進來。',mood:'cold'},
  {t:'眼前是一整片雪原，雪地上還留著好幾道被風吹得快看不見的腳印。',mood:'cold'},
  {t:'腳印全都往北走。沒有一道是回頭的。',mood:'dark'}],
 floor3_clear:[
  {t:'白鬃巨狼倒下的地方，雪裡露出一塊被咬得變形的金屬牌。',mood:'cold'},
  {who:'lia',t:'這是……公會發的身分牌。上面刻的名字是「朔」。',ex:'sad'},
  {who:'kaz',t:'……把它給我。',ex:'angry'},
  {who:'kaz',if:()=>!fl('diaryTold'),t:'朔是我以前的隊長。第一層的那一戰，他把我推出門外，自己留了下來。',ex:'sad',mood:'dark'},
  {who:'kaz',if:()=>fl('diaryTold'),t:'你跟我說過他日記寫的話。所以他是……故意留下來的。',ex:'sad',mood:'dark'},
  {who:'kaz',t:'他的牌子，為什麼會在第三層的守護者肚子裡？',ch:[
   {t:'把牌子交給 Kaz。',aff:{kaz:15},set:{tag:'kaz'},go:'floor3_k'},
   {t:'先讓公會保管，調查清楚再說。',aff:{kaz:-8,lia:6},set:{tag:'guild'},go:'floor3_g'}]}],
 floor3_k:[{who:'kaz',t:'……謝謝。',ex:'sad'},{t:'Kaz 把牌子握在手心，握得指節都白了。',mood:'dark'},{go:'floor3_b'}],
 floor3_g:[{who:'kaz',t:'……隨便你們。',ex:'angry'},{who:'lia',t:'我會好好保管。牌子背面好像刻了什麼，我再仔細看看。'},{go:'floor3_b'}],
 floor3_b:[
  {who:'lia',t:'公會的紀錄裡……有好幾支隊伍，都是在打倒守護者之後，才發現前一支隊伍的遺物。',mood:'dark'},
  {who:'kaz',t:'妳是說，那些怪物……'},
  {who:'lia',t:'我不知道。我只知道，這座城會把倒下的人「收走」。',ex:'sad'},
  {if:()=>fl('letters')==='bring',t:'你們帶回的信，被一封封交到了等待的人手上。鎮上有人哭了，也有人笑了。',mood:'warm'},
  {if:()=>fl('letters')==='burn',t:'你們靠那些信燒起的火，撐過了雪夜。這件事，你沒有告訴任何人。',mood:'dark'},
  {if:()=>!fl('letters'),t:'回到鎮上的時候，鎮民們分到了雪原帶回來的毛皮。可是沒有人笑得出來。',mood:'cold'}],
 floor4_enter:[
  {t:'第四層很安靜，安靜到聽得見自己的心跳。',mood:'dark'},
  {t:'牆上爬滿了發光的符文，還有一幅幅褪色的壁畫。',mood:'dream'},
  {t:'其中一幅畫著一道從天而降的光，光的下面站著一群人。那些人的衣服，跟你醒來時穿的一模一樣。',mood:'dream'}],
 floor4_clear:[
  {t:'雙面石像碎裂時，一邊的臉在笑，另一邊在哭。',mood:'dream',fx:'shake'},
  {who:'lia',t:'我們把壁畫抄回來了。你看這裡，同樣的光，每隔一段時間就會出現一次。'},
  {who:'lia',t:'我們不是第一批被拉上來的人。在我們之前，已經有過很多很多批。',ex:'sad'},
  {who:'lia',if:()=>fl('tag')==='guild',t:'還有，朔的身分牌背面刻著「四 · 北壁」。就是那幅畫著鐘的壁畫的位置。他早就發現了。'},
  {who:'kaz',if:()=>fl('tag')==='kaz',t:'朔的牌子背面刻著「四 · 北壁」……我今天才看懂。他早就知道了。',ex:'sad'},
  {who:'kaz',t:'那他們呢？他們爬到頂了嗎？還是……都變成了我們一路砍過來的東西？',ex:'angry',mood:'dark',ch:[
   {t:'不管怎樣，往上爬是唯一的路。',set:{route:'climb'},aff:{kaz:4},go:'floor4_c'},
   {t:'我們得找出別的方法，不能再讓人變成守護者。',set:{route:'seek'},aff:{lia:8,kaz:6},go:'floor4_s'}]}],
 floor4_c:[{who:'kaz',t:'……我同意。停下來，就會死。'},{who:'lia',t:'……我明白。但請你們答應我，一定要回來。',ex:'sad'},{go:'floor4_b'}],
 floor4_s:[{who:'lia',t:'我會翻遍公會的每一份紀錄。一定有人留下過什麼。',ex:'smile'},{who:'kaz',t:'……天真。不過，我陪你找。'},{go:'floor4_b'}],
 floor4_b:[
  {who:'lia',t:'壁畫最後一幅，畫的是一口鐘。鐘的旁邊站著一個穿白衣的人。'},
  {who:'lia',t:'如果能找到那個人，也許就能知道真相。',mood:'dream'}],
 floor5_enter:[
  {t:'熱風夾著紅色的沙打在臉上。',mood:'warm'},
  {t:'斷崖的另一邊，什麼都沒有，只有雲。'},
  {t:'你第一次這麼清楚地感覺到，你們離地面有多遠。',mood:'dark'}],
 floor5_clear:[
  {t:'沙蠍女王倒下的那一刻，整座城又往下沉了一點。',fx:'shake',mood:'warm'},
  {t:'沙塵散去時，傳送門旁邊站著一個穿白衣的少女。',mood:'dream',fx:'flash'},
  {who:'eve',t:'第五層了啊。這一批，比上一批快呢。',mood:'dream',ex:'smile'},
  {who:'eve',if:()=>fl('vision'),t:'……你碰過北壁的畫吧？我在畫裡看見你了。',ex:'sad'},
  {who:'eve',t:'我是伊芙，這座城的鐘守。我在這裡，看著一批又一批的人往上爬。'},
  {who:'eve',t:'敲響鐘的人，可以讓城回到地面。但是那個人，自己會留下來，成為下一個鐘守。',mood:'dark'},
  {who:'eve',if:()=>fl('route')==='climb',t:'你們選了往上爬，對吧？那就爬吧。看看到了頂端，誰願意留下來。'},
  {who:'eve',if:()=>fl('route')==='seek',t:'你們想找別的路？……好久沒聽到有人這麼說了。',ex:'smile'},
  {who:'eve',if:()=>fl('route')==='seek',t:'第六層有一座沒人敢進去的書庫。也許，答案還在那裡。'},
  {who:'eve',t:'你呢，{name}？如果只能有一個人留下，你會怎麼做？',ch:[
   {t:'……那妳也是這樣留下來的？',go:'f5_ask'},
   {t:'我會找到讓所有人都回家的方法。',set:{promise:1},go:'f5_promise'},
   {t:'那就由我來敲鐘。',set:{sacrifice:1},go:'f5_self'}]}],
 f5_ask:[{who:'eve',t:'（她只是笑了笑，沒有回答。）',ex:'smile',mood:'dream'},{go:'f5_end'}],
 f5_promise:[{who:'eve',t:'……所有人啊。',ex:'sad'},{who:'eve',t:'好。那我等著。等了這麼久，再多等一下也沒關係。',ex:'smile',mood:'warm'},{go:'f5_end'}],
 f5_self:[{who:'eve',t:'不要說得這麼輕鬆。',ex:'angry',fx:'shake'},{who:'eve',if:()=>p.partner,t:'你身邊的那個人，會恨你一輩子的。'},{go:'f5_end'}],
 f5_end:[{who:'eve',t:'第六層見。如果你們還想往上的話。',mood:'dream'},{t:'少女消失在沙塵裡。',mood:'dark'}],

 floor6_enter:[
  {t:'第六層沒有風，也沒有聲音。',mood:'dark'},
  {t:'一排排書架高得看不見頂端，書頁在空中慢慢飄著，像在呼吸。',mood:'dream'},
  {who:'lia',if:()=>fl('route')==='seek',t:'（臨走前莉亞說）伊芙說的書庫就是這裡。答案一定在某本書裡。'},
  {who:'kaz',if:()=>fl('route')==='climb',t:'別被這些書分心。我們是來往上爬的。'}],
 floor6_clear:[
  {t:'無面司書倒下時，它的臉第一次浮現出來——那是一張很普通、很疲倦的人臉。',mood:'dream',fx:'flash'},
  {who:'eve',t:'它以前也是鐘守。在我之前的那一個。',mood:'dream',ex:'sad'},
  {who:'eve',t:'沒有人來接替的鐘守，最後就會變成守護者。這座城，就是這樣一直轉下去的。',mood:'dark'},
  {who:'eve',if:()=>fl('truthBook')==='share',t:'你把書上的事告訴大家了吧？鎮上現在很吵。很久沒有這麼吵了。',ex:'smile'},
  {who:'eve',if:()=>fl('truthBook')==='hide',t:'你把書藏起來了。我懂。有些真相，說出來只會讓人害怕。'},
  {who:'eve',if:()=>fl('promise'),t:'你說過，要讓所有人都回家。……書上寫著「眾人之鐘」，你看到了嗎？'},
  {who:'eve',if:()=>fl('promise'),t:'一個人敲，城會落下，那個人會留下。可是如果所有人一起敲……沒有人試過。',ex:'smile',mood:'warm'},
  {who:'eve',if:()=>fl('sacrifice'),t:'你還是想一個人去敲鐘嗎？',ex:'sad'},
  {who:()=>p.partner,if:()=>fl('sacrifice')&&partnerHere(),t:'不准。你答應過要一起回家的。',ex:'angry',fx:'shake'},
  {who:'kaz',t:'……如果朔也是這樣，在某一層變成了某個東西。',ex:'sad'},
  {who:'kaz',if:()=>p.rel.kaz>=40,t:'那我更要爬到頂。我要親眼看看，這座城到底想要什麼。我跟你一起。',ex:'smile'},
  {who:'kaz',if:()=>p.rel.kaz<40,t:'我會自己爬到頂。你們別擋我的路。',ex:'angry'},
  {who:'eve',t:'第一部分的路，就到這裡了。往上還有九十四層。',mood:'dream'},
  {who:'eve',t:'{name}，你要怎麼結束這個故事呢？',ch:[
   {t:'所有人一起回家。',set:{ending:'all'},go:'f6_all'},
   {t:'我會守護身邊的人。',set:{ending:'guard'},go:'f6_guard'},
   {t:'我想知道這座城是誰造的。',set:{ending:'maker'},go:'f6_maker'}]}],
 f6_all:[{who:'eve',t:'……好。那我也想看看，那樣的結局。',ex:'smile',mood:'warm'},{go:'f6_end'}],
 f6_guard:[{who:'eve',t:'那就別放開他們的手。這裡的人，常常就是在放手的那一刻消失的。',ex:'sad'},{go:'f6_end'}],
 f6_maker:[{who:'eve',t:'……你是第一個問這個問題的人。',ex:'sad',mood:'dream',fx:'flash'},{who:'eve',t:'答案在第一百層。我也不知道。'},{go:'f6_end'}],
 f6_end:[{t:'書頁停止了飄動。整座城，又往下沉了一點。',mood:'dream',fx:'shake'},{t:'—— 百層浮城 · 第一部 完 ——',title:1,sub:'謝謝你玩到這裡。故事還沒結束。',mood:'dark'}],
 f6_book:[
  {t:'書庫最深處，有一本被鎖鏈綁住的厚書。封面上寫著：「鐘守名錄」。',mood:'dream'},
  {t:'裡面寫滿了名字。每一個名字後面，都寫著同一句話：「城已落地，鐘守留下。」',mood:'dark'},
  {t:'最後一頁的名字，是「伊芙」。再往後，是一頁空白。',mood:'dark',fx:'flash'},
  {t:'空白頁的角落，有人用很小的字寫著：「若眾人同敲，鐘守亦得歸。」',mood:'dream'},
  {who:()=>p.party[0]||'me',if:()=>p.party.length>0,t:'……這是什麼意思？大家一起敲的話，就沒有人要留下來？',ex:'sad'},
  {t:'你闔上書。',ch:[
   {t:'把這件事告訴鎮上所有人。',set:{truthBook:'share'},aff:{lia:8},go:'f6_share'},
   {t:'先藏起來，免得大家恐慌。',set:{truthBook:'hide'},aff:{kaz:4},go:'f6_hide'}]}],
 f6_share:[{t:'你把書抱在懷裡。這麼重的東西，一個人拿不動。',mood:'warm'}],
 f6_hide:[{t:'你把書塞回書架最深處。有些話，還不是說出來的時候。',mood:'dark'}],

 t_gran:[
  {t:'迷宮之門前，一個戴著護目鏡的老人正把耳朵貼在門上。',mood:'warm'},
  {who:'gran',t:'噓——你聽。門的另一邊，有齒輪在轉。'},
  {who:'gran',t:'我是葛蘭，以前在地面修鐘樓。被拉上來以後，我一直在聽這座城的聲音。'},
  {who:'gran',t:'書庫的事我聽說了。「眾人之鐘」……如果真的有這種東西，答案一定在第七層的工坊裡。',ch:[
   {t:'帶我去看。',aff:{gran:5},go:'t_gran_a'},
   {t:'你為什麼相信我們？',go:'t_gran_b'}]}],
 t_gran_a:[{who:'gran',t:'哈！好，年輕人就是要這樣。我老了爬不動，你們先去，我隨後就到。',ex:'smile'}],
 t_gran_b:[{who:'gran',t:'因為整座鎮上，只有你們從書庫活著回來，還把真相帶了下來。',ex:'smile'},{who:'gran',t:'這種人，值得賭一把。',set:{granTrust:1}}],
 floor7_enter:[
  {t:'第七層的空氣裡有鐵鏽和機油的味道。',mood:'warm'},
  {t:'牆壁、地板、天花板，全都是巨大的齒輪，正一格一格地轉動著。',mood:'dream'},
  {t:'你終於明白了：這座城不是建築。它是一台機器。',mood:'dark',fx:'shake'}],
 f7_gear:[
  {t:'一個停止轉動的巨大齒輪上，刻滿了密密麻麻的名字。',mood:'dark'},
  {t:'有些名字很新，有些已經被鏽蝕得看不清楚。最下面一行刻著：「零件已更換」。',mood:'dark'},
  {who:'kaz',if:()=>p.rel.kaz>=0,t:'……這些人，就是被城「收走」的人嗎？',ex:'angry'},
  {t:'你看著那些名字。',ch:[
   {t:'把名字抄下來，帶回鎮上。',set:{names:1},go:'f7_g_a'},
   {t:'不要看了，往前走。',go:'f7_g_b'}]}],
 f7_g_a:[{t:'你抄到手痠。一共是三百一十二個名字。',mood:'warm'},{t:'他們不應該被當成零件。',mood:'warm'}],
 f7_g_b:[{t:'你轉過頭。齒輪後面傳來很輕的「喀」一聲，像是有人嘆了口氣。',mood:'dark'}],
 floor7_clear:[
  {t:'發條巨偶倒下時，胸口彈開，裡面是一個小小的音樂盒。',mood:'dream'},
  {t:'音樂盒轉了幾圈，響起一段很慢、很溫柔的旋律。',mood:'dream'},
  {who:'gran',t:'這是……鐘聲的旋律。我在地面修了四十年鐘，不會聽錯。',ex:'sad'},
  {who:'gran',t:'工坊的設計圖我看懂了。降落之鐘有一百條鐘繩，每一條都要有人拉。'},
  {who:'gran',t:'一個人拉一百條，人就會被鐘「綁住」，變成鐘守。可是如果一百個人各拉一條……',ex:'smile'},
  {who:'lia',t:'就沒有人需要留下來了！',ex:'smile',mood:'warm'},
  {who:'gran',if:()=>reso()>=8,t:'鎮上已經有不少人說，願意跟你們一起上去拉繩子。你們這一路，幫了很多人啊。',ex:'smile'},
  {who:'gran',if:()=>reso()<8,t:'問題是，要找到一百個願意爬上頂層的人。現在願意相信你們的，還太少了。',ex:'sad'},
  {t:'公會的門被推開，一個披著白色羽毛斗篷的男人走了進來。',mood:'cold'},
  {who:'sel',t:'眾人之鐘？好動聽的故事。',mood:'cold'},
  {who:'sel',t:'我是賽勒。大家叫我白鴉。我和我的同伴，不打算回地面。',ex:'smile'},
  {who:'sel',t:'地面上已經沒有我們的位置了。這座城至少公平：只要往上爬，就能活下去。',ch:[
   {t:'可是城會把倒下的人變成零件。',aff:{sel:4},go:'f7_sel_a'},
   {t:'你想留下是你的事，別擋其他人回家。',aff:{sel:-8},go:'f7_sel_b'},
   {t:'……你在地面發生過什麼事？',aff:{sel:10},go:'f7_sel_c'}]}],
 f7_sel_a:[{who:'sel',t:'那又怎樣？地面也會把人變成零件。只是比較慢而已。',ex:'sad'},{go:'f7_sel_end'}],
 f7_sel_b:[{who:'sel',t:'擋？不，我只是會比你們先到頂層。',ex:'angry'},{go:'f7_sel_end'}],
 f7_sel_c:[{who:'sel',t:'……你是第一個這樣問的人。',ex:'sad',mood:'dark'},{who:'sel',t:'等你爬到風暴迴廊，如果還想聽，我再告訴你。'},{go:'f7_sel_end'}],
 f7_sel_end:[{who:'sel',t:'風暴迴廊見。',mood:'cold'},{t:'白鴉離開時，一片白色的羽毛落在地上。',mood:'dark'}],
 floor8_enter:[
  {t:'一走進第八層，你差點摔倒。',mood:'dream'},
  {t:'天空在腳下，花園在頭頂。花瓣往上飄，像在往天空掉落。',mood:'dream'},
  {t:'空氣裡有一種很熟悉的味道。像是小時候的家。',mood:'warm'}],
 f8_echo:[
  {t:'花叢中站著一個人影，半透明的，像是用光做成的。',mood:'dream',fx:'flash'},
  {who:'shuo',t:'……Kaz？你長高了。',ex:'smile',mood:'dream'},
  {who:'kaz',if:()=>p.rel.kaz>=0,t:'朔……？不可能，你已經……',ex:'sad'},
  {who:'shuo',t:'這座花園會留下每個人的回憶。我只是回憶而已。'},
  {who:'shuo',t:'所以，有什麼想說的，現在說吧。',ch:[
   {t:'（退後一步，讓 Kaz 說完想說的話）',set:{shuoBye:1},aff:{kaz:10},go:'f8_e_a'},
   {t:'提醒 Kaz：這只是幻影，別被困住。',aff:{kaz:-5},go:'f8_e_b'}]}],
 f8_e_a:[{who:'kaz',if:()=>p.rel.kaz>=0,t:'……對不起，那天我沒回頭。我一直、一直都……',ex:'sad',mood:'dark'},{who:'shuo',t:'笨蛋。我推你出去，就是要你別回頭啊。',ex:'smile',mood:'warm'},{who:'shuo',t:'往上走吧。替我看看頂層長什麼樣子。'},{t:'人影化成了光，散進花瓣裡。',mood:'dream'}],
 f8_e_b:[{who:'kaz',if:()=>p.rel.kaz>=0,t:'……我知道。我知道。',ex:'angry'},{who:'shuo',t:'他說得對。別被我困住。',ex:'sad'},{t:'人影慢慢淡去。Kaz 一句話都沒說。',mood:'dark'}],
 floor8_clear:[
  {t:'記憶之樹倒下時，滿樹的花一起綻開，每一朵裡都映著一段回憶。',mood:'dream',fx:'flash'},
  {t:'其中一朵花裡，是一個在海邊補漁網的小女孩。她的頭髮是白色的。',mood:'warm'},
  {who:'eve',t:'……不要看。那是很久以前的我。',ex:'sad',mood:'dream'},
  {who:'eve',t:'當鐘守最可怕的不是孤單。是有一天，再也沒有人記得你是誰。',mood:'dark'},
  {who:'eve',t:'城落地以後，下面的人會忘記城上發生過的一切。也會忘記我。',ch:[
   {t:'我會記得妳。不管發生什麼事。',set:{rememberEve:1},go:'f8_c_a'},
   {t:'那就跟我們一起下去。',set:{inviteEve:1},go:'f8_c_b'}]}],
 f8_c_a:[{who:'eve',t:'……說好了喔。',ex:'smile',mood:'warm'},{go:'f8_c_end'}],
 f8_c_b:[{who:'eve',t:'一起……？鐘守是不能離開鐘的。除非……',ex:'sad'},{who:'eve',t:'除非，有一百個人一起拉繩子。',ex:'smile',mood:'warm'},{go:'f8_c_end'}],
 f8_c_end:[{who:'eve',t:'第九層，賽勒在等你們。小心。他也……曾經是個很溫柔的人。',mood:'dream'}],
 floor9_enter:[
  {t:'雷聲在腳下翻滾，迴廊兩側是看不見底的風暴。',mood:'cold',fx:'flash'},
  {t:'每一道閃電，都照亮遠處一排白色的羽毛旗。',mood:'dark'}],
 f9_sel:[
  {t:'迴廊中段，白鴉賽勒和十幾個留守者擋住了去路。',mood:'cold'},
  {who:'sel',t:'你們真的來了。'},
  {who:'sel',if:()=>p.rel.sel>=0,t:'上次你問我，在地面發生過什麼。……我的村子被大水淹了。我在屋頂上等了三天，沒有人來。',ex:'sad',mood:'dark'},
  {who:'sel',if:()=>p.rel.sel>=0,t:'然後光來了。是這座城救了我，不是地面。'},
  {who:'sel',t:'眾人之鐘需要一百個人。你覺得，有一百個人會為了你爬到頂層嗎？',ch:[
   {t:'不是為了我。是為了他們自己回家。',go:'f9_s_try'},
   {t:'那就讓開，我們自己去證明。',aff:{sel:-6},go:'f9_s_fight'}]}],
 f9_s_try:[
  {who:'gran',if:()=>reso()>=12,t:'（遠處傳來葛蘭的聲音）賽勒！你回頭看看！',mood:'warm'},
  {t:'迴廊的入口，擠滿了從鎮上跟來的人。阿陶、小禾、雪原那些信的收信人……還有更多你不認識的臉。',if:()=>reso()>=12,mood:'warm',fx:'flash'},
  {who:'sel',if:()=>reso()>=12,t:'……這麼多人。',ex:'sad'},
  {who:'sel',if:()=>reso()>=12,t:'好吧。我加入。但是到了頂層，如果你們失敗了，我會親手把鐘守的位置搶過來。',ex:'smile',set:{selJoin:1}},
  {who:'sel',if:()=>reso()<12,t:'……空話。等你帶著一百個人來，再跟我說這些吧。',ex:'angry'},
  {t:'留守者們讓出了一條路。',if:()=>reso()<12,mood:'cold'}],
 f9_s_fight:[{who:'sel',t:'證明？好啊。打倒迴廊的守護者，我就承認你們有資格。',ex:'angry',fx:'shake'},{t:'留守者們冷冷地讓出了一條路。',mood:'cold'}],
 floor9_clear:[
  {t:'雷鳴雙騎倒下，風暴第一次停了。',mood:'warm',fx:'flash'},
  {t:'雲層裂開一道縫。從縫裡往下看，你第一次看見了地面。很小，很遠，但是綠色的。',mood:'warm'},
  {who:'sel',if:()=>fl('selJoin'),t:'……原來從這裡看得到啊。我還以為，再也看不到了。',ex:'sad',mood:'warm'},
  {who:'sel',if:()=>!fl('selJoin'),t:'……哼。運氣不錯。',ex:'angry'},
  {who:'gran',t:'鎮上願意一起拉鐘繩的人，現在大約有……'},
  {t:'鐘的共鳴：{reso} / 25',mood:'dream'},
  {who:'gran',if:()=>reso()>=15,t:'夠多了！照這樣下去，一百個人一定湊得齊！',ex:'smile',mood:'warm'},
  {who:'gran',if:()=>reso()<15,t:'還不夠……去幫更多人吧。救人、交朋友、把你知道的真相告訴大家。',ex:'sad'},
  {who:'eve',t:'離頂層還有九十一層。但這是第一次，我覺得頂層好像沒那麼遠。',ex:'smile',mood:'dream'},
  {t:'—— 第十一章 完 ——',title:1,sub:'往鐘樓去。',mood:'dark'}],
 t_lia2:[
  {who:'lia',t:'{name}，你回來啦。鎮上……變得有點不一樣了。',ex:'smile',mood:'warm'},
  {who:'lia',t:'自從你們看到地面的消息傳開，很多人跑來公會問：「我能幫什麼忙？」'},
  {who:'lia',t:'可是大家也都有自己的難處。老陳的漁網破了、孤兒院沒有東西吃、藥師的草藥用完了……'},
  {who:'lia',t:'所以我在告示板上開了「委託」。你幫他們一把，他們就願意把名字寫進「鐘繩名冊」，跟你一起上去拉繩子。',ex:'smile'},
  {who:'eve',t:'（風裡傳來伊芙的聲音）……第十層是港灣。如果你們要去的話……幫我看看那裡，還在不在。',mood:'dream',ex:'sad'}],
 floor10_enter:[
  {t:'第十層一半泡在海水裡。倒塌的碼頭、翻覆的漁船、長滿藤壺的燈塔。',mood:'cold'},
  {t:'海浪拍上來的時候，你好像聽見有人在唱歌。很輕，很舊的歌。',mood:'dream'}],
 f10_house:[
  {t:'碼頭邊有一間半塌的小屋。門口掛著一張破掉的漁網。',mood:'dream'},
  {t:'屋裡的牆上，貼著一張褪色的蠟筆畫。畫著一個白頭髮的女孩，和一個牽著她的大人。',mood:'warm'},
  {t:'畫的角落，歪歪扭扭地寫著：「伊芙和媽媽」。',mood:'warm',ch:[
   {t:'小心地把畫帶走。',set:{eveDrawing:1},go:'f10_h_a'},
   {t:'把畫留在原地。',go:'f10_h_b'}]}],
 f10_h_a:[{t:'你把畫捲起來收好。紙很脆，像是一碰就會碎。',mood:'warm'}],
 f10_h_b:[{t:'這是她的家。畫就應該留在家裡。',mood:'dream'}],
 floor10_clear:[
  {t:'巨鯨的幽影沉進海底時，海面浮起一大片光。光裡映著一段回憶：大水淹過整座漁村。',mood:'dark',fx:'flash'},
  {who:'eve',t:'……那一年，海漲上來，再也沒有退下去。',ex:'sad',mood:'dark'},
  {who:'eve',t:'我在屋頂上等了三天。然後，光來了。',ex:'sad'},
  {who:'eve',if:()=>fl('eveDrawing'),t:'那張畫……你帶回來了？媽媽說我畫得很醜，可是她每天都會看。',ex:'smile',mood:'warm'},
  {t:'屋頂上等了三天，然後光來了——你想起白鴉賽勒說過一模一樣的話。',mood:'dream'},
  {t:'該不該把這件事告訴賽勒？',ch:[
   {t:'告訴賽勒。他應該知道，伊芙和他一樣。',set:{toldSel:1},aff:{sel:15},go:'f10_c_a'},
   {t:'這是伊芙的秘密，不該由我說出去。',aff:{sel:-3},go:'f10_c_b'}]}],
 f10_c_a:[{who:'sel',t:'……她也是？那個鐘守……也是在屋頂上等了三天？',ex:'sad',mood:'dark'},{who:'sel',t:'原來城救的，從來不是幸運的人。是被丟下的人。'},{t:'賽勒很久都沒有說話。',mood:'dark'}],
 f10_c_b:[{t:'你把話吞了回去。有些傷口，不是別人可以替她打開的。',mood:'dream'}],
 floor11_enter:[
  {t:'熱浪撲面而來。第十一層的中央，是一座巨大的熔爐，正在轟隆隆地燃燒。',mood:'warm',fx:'shake'},
  {who:'gran',t:'（葛蘭的聲音從通訊石傳來）小心！那是整座城的引擎。它燒的……不是煤。',ex:'sad'}],
 f11_core:[
  {t:'熔爐的爐口前，鎖鏈綁著一團一團發光的霧。每一團霧裡，都有一張模糊的臉。',mood:'dark'},
  {t:'城用回憶當燃料。被收走的人，最後都在這裡燒掉。',mood:'dark'},
  {who:'dou',if:()=>inParty('dou'),t:'好燙……可是他們看起來好痛苦。我們不能就這樣走掉吧？',ex:'sad'},
  {t:'砍斷鎖鏈需要靠近爐口，會被燙傷。',ch:[
   {t:'砍斷鎖鏈，放他們走。',set:{freed:1},do:()=>{p.hp=Math.max(1,Math.round(p.hp*.5));S.shake=12},go:'f11_c_a'},
   {t:'太危險了，先去打倒守護者。',go:'f11_c_b'}]}],
 f11_c_a:[{t:'鎖鏈斷開的瞬間，一團團光霧飛了起來，在你身邊繞了一圈，然後往天空飄去。',mood:'warm',fx:'flash'},{t:'你的手燙傷了，但好像有人在耳邊說了聲「謝謝」。',mood:'warm'}],
 f11_c_b:[{t:'你轉過身。背後的火光，好像燒得更旺了一點。',mood:'dark'}],
 floor11_clear:[
  {t:'鍛造巨人倒下，熔爐的火變小了。整座城輕輕晃了一下。',mood:'warm',fx:'shake'},
  {who:'gran',t:'我終於弄懂了。鐘繩不是隨便誰拉都會動。'},
  {who:'gran',t:'只有真心想回家的人，拉得動它。一個人的心意，只能讓一條繩子發光。'},
  {who:'gran',t:'所以名冊上的每一個名字，都是一條繩子。',ex:'smile'},
  {who:'kaz',if:()=>p.rel.kaz>=70,t:'……{name}。等城落地以後，你有什麼打算？',mood:'warm'},
  {who:'kaz',if:()=>p.rel.kaz>=70,t:'我想去朔的故鄉看看。如果你不嫌麻煩……要不要一起去？',ex:'smile',ch:[{t:'好啊，一起去。',aff:{kaz:8}},{t:'到時候再說吧。'}]},
  {who:'lia',t:'名冊上現在有 {roster} 個名字。鐘的共鳴是 {reso}。再加油一點！',ex:'smile',mood:'warm'}],
 floor12_enter:[
  {t:'第十二層靜得可怕。連腳步聲都被吸走了。',mood:'dark'},
  {t:'抬頭看，一口巨大的鐘的下半部懸在天花板上，大到看不見邊緣。',mood:'dream'}],
 f12_ropes:[
  {t:'一百條粗粗的鐘繩，從天花板垂下來，排成一個圓。',mood:'dream'},
  {t:'你伸手碰了其中一條。繩子微微發光——然後，旁邊的繩子也一條接一條亮了起來。',mood:'warm',fx:'flash'},
  {t:'亮起來的繩子，一共有 {reso} 條。',mood:'warm'},
  {who:'eve',t:'……我在這裡站了好久，從來沒看過這麼多條同時亮著。',ex:'smile',mood:'dream'}],
 floor12_clear:[
  {t:'初代鐘守的盔甲碎裂，裡面什麼都沒有。只有一陣很輕的風。',mood:'dream'},
  {who:'eve',t:'他守了這座鐘一千年。現在，終於可以休息了。',ex:'sad',mood:'dream'},
  {who:'sel',if:()=>fl('selJoin')||fl('toldSel')||reso()>=18,t:'……我決定了。我會拉一條繩子。',mood:'warm'},
  {who:'sel',if:()=>fl('selJoin')||fl('toldSel')||reso()>=18,t:'不是為了地面。是為了那個在屋頂上等了三天的女孩。也是為了我自己。',ex:'smile',set:{selFinal:'join'}},
  {who:'sel',if:()=>!(fl('selJoin')||fl('toldSel')||reso()>=18),t:'你們的鐘聲還太小了。我在頂層等你們。到時候，我們再決定誰對。',ex:'angry',set:{selFinal:'wait'}},
  {t:'鐘樓裡，所有發光的鐘繩忽然一起動了。',mood:'warm',fx:'shake'},
  {t:'噹——',mood:'dream',fx:'flash'},
  {t:'那是這座城一千年來，第一次響起的鐘聲。',mood:'warm'},
  {t:'整座城往下沉了好大一段。雲層散開，地面清楚得可以看見河流和田。',mood:'warm'},
  {who:'eve',t:'聽見了嗎？那是你們的聲音。',ex:'smile',mood:'warm'},
  {t:'然而，在第一百層的最頂端，某個沉睡了很久的東西，睜開了眼睛。',mood:'dark',fx:'shake'},
  {t:'—— 第二部 · 眾人之鐘 完 ——',title:1,sub:'第三部，製作中。謝謝你玩到這裡。',mood:'dark'}],

 /* ---------- 地點劇情 ---------- */
 v_well:[{t:'井裡映出的天空，比真正的天空還要藍。',mood:'dream'},{t:'地面上的井，是往下挖的。那這座浮城的井，水是從哪裡來的？',mood:'dream'}],
 m_hurt:[
  {t:'草叢裡傳來呻吟聲。一個少年抱著腿倒在地上。',mood:'cold'},
  {who:'tao',t:'救、救命……我被角兔撞斷了腳……',ex:'sad',ch:[
   {t:'給他一瓶藥水。',set:{tao:'helped'},do:()=>{if(p.pot>0)p.pot--},go:'m_hurt_a'},
   {t:'幫他包紮，但藥水要留著。',set:{tao:'bandage'},go:'m_hurt_b'},
   {t:'我自己都顧不了了。',set:{tao:'left'},go:'m_hurt_c'}]}],
 m_hurt_a:[{who:'tao',t:'謝、謝謝你……我叫阿陶。有一天，我一定會報答你！',ex:'smile',mood:'warm'}],
 m_hurt_b:[{who:'tao',t:'……謝謝。我自己慢慢爬回村子。'}],
 m_hurt_c:[{who:'tao',t:'……也是。這裡的人，都只顧得了自己。',ex:'sad',mood:'dark'},{t:'你走開的時候，沒有回頭。',mood:'dark'}],
 t_tao_gone:[{who:'lia',t:'新手原野那邊，前幾天找到一個叫阿陶的少年……沒能救回來。',ex:'sad',mood:'dark'},{t:'你想起草叢裡那個聲音。',mood:'dark'}],
 f1_camp:[
  {t:'一處被遺棄的營地。帳篷被撕成碎片，旁邊有一本被雨水泡皺的日記。',mood:'cold',ch:[
   {t:'打開日記。',set:{diary:1},go:'f1_diary'},
   {t:'放回原處。',go:'f1_leave'}]}],
 f1_diary:[{t:'「守門者比傳聞強太多了。明天我會讓 Kaz 先走。他一定會生氣，但他還年輕，還有很多路要走。」',mood:'dark'},{t:'「—— 朔」',mood:'dark'}],
 f1_leave:[{t:'你把日記闔上，放回原處。有些東西，不屬於你。'}],
 f2_help:[
  {t:'前方的藤蔓纏住了一個冒險者，好幾隻毒沼蛙正圍著他。',mood:'cold',fx:'shake'},
  {who:'he',t:'拜託！幫我把那些蛙引開！',ex:'sad',ch:[
   {t:'撐住，我來了！',set:{he:'helped'},do:()=>{for(let i=0;i<3;i++)spawnFoe('frog',p.x+Math.cos(i*2.1)*160,p.y+Math.sin(i*2.1)*160)},go:'f2_a'},
   {t:'（繞過去）',set:{he:'left'},go:'f2_b'}]}],
 f2_a:[{who:'he',t:'我叫小禾！我、我會記住你的！',ex:'smile'}],
 f2_b:[{t:'你走過去時，背後傳來他的喊聲。然後，就安靜了。',mood:'dark'}],
 f3_tent:[
  {t:'雪堆裡半埋著一頂帳篷。裡面沒有人，只剩幾件結冰的外套，和一疊信。',mood:'cold'},
  {t:'信封上寫著：「給在起始之鎮等我的人」。',mood:'cold'},
  {who:'dou',if:()=>inParty('dou'),t:'……我們會把他們的話帶回去的，對吧？',ex:'sad'},
  {who:'rin',if:()=>inParty('rin'),t:'好冷……手指都沒感覺了。'},
  {t:'夜快要來了，風越來越大。',mood:'dark',ch:[
   {t:'把信帶回鎮上。',set:{letters:'bring'},aff:{dou:4},go:'f3_bring'},
   {t:'用信生火取暖。',set:{letters:'burn'},aff:{rin:2,dou:-4},go:'f3_burn'}]}],
 f3_bring:[{t:'你把信小心地收進懷裡。它們很輕，卻好像有點重。',mood:'warm'}],
 f3_burn:[{t:'火光很暖。信紙一張張捲起來，變成灰。',mood:'warm'},{t:'你沒有讀上面寫了什麼。',mood:'dark'}],
 f4_mural:[
  {t:'北邊的牆上，是一整面巨大的壁畫。',mood:'dream'},
  {t:'光從天空落下。人們往上爬。一層，又一層。',mood:'dream'},
  {t:'最上面畫著一口鐘，鐘旁站著一個白衣的人。她的臉被刮掉了。',mood:'dark',ch:[
   {t:'伸手碰壁畫。',set:{vision:1},go:'f4_v'},
   {t:'轉身離開。',go:'f4_n'}]}],
 f4_v:[{t:'指尖碰到牆的瞬間，眼前一白。',fx:'flash',mood:'dream'},{who:'eve',t:'……又來了一批啊。這次，會有人記得我嗎？',mood:'dream',ex:'sad'},{t:'回過神時，你還站在原地。手心是冰的。',mood:'cold'}],
 f4_n:[{t:'你轉身離開。壁畫上的人，好像在看著你的背影。',mood:'dark'}],
 f5_cliff:[
  {t:'斷崖邊。往下看，雲海翻湧，看不見地面。',mood:'warm'},
  {who:()=>p.partner,if:()=>partnerHere(),t:'……要是你掉下去，我會跟著跳。所以，你不准掉下去。',ex:'smile',mood:'warm'},
  {who:'rin',if:()=>!partnerHere()&&inParty('rin'),t:'我爸媽應該還在地面上，等我回去開店吧。',ex:'sad'},
  {who:'mika',if:()=>!partnerHere()&&inParty('mika'),t:'從這裡射一箭，不知道會不會落到地面上。'},
  {who:'dou',if:()=>!partnerHere()&&inParty('dou'),t:'好高……可以牽一下你的手嗎？就一下。',ex:'smile'},
  {t:'風很大，吹得人站不穩。',ch:[{t:'我們一定會回去的。',do:()=>partyBond(3),go:'f5c_a'},{t:'（安靜地看著雲）',go:'f5c_b'}]}],
 f5c_a:[{t:'沒有人回答，但每個人都往你身邊靠了一點。',mood:'warm'}],
 f5c_b:[{t:'雲很美。美得讓人忘記，下面什麼都沒有。',mood:'dream'}],
 t_fount:[
  {t:'噴水池邊，Kaz 一個人坐著，盯著水面發呆。',mood:'cold',ch:[
   {t:'坐到他旁邊。',aff:{kaz:6},go:'t_fount_a'},
   {t:'不打擾他。',go:'t_fount_b'}]}],
 t_fount_a:[{who:'kaz',t:'……幹嘛。'},{who:'kaz',t:'第一層的事，你聽說了吧。我那時候，什麼都做不到。',ex:'sad',mood:'dark'},{who:'kaz',t:'……算了。謝謝你沒說話。'}],
 t_fount_b:[{t:'你從他身後走過。水聲蓋過了腳步聲。'}]};

/* 地點劇情：場景編號 → 劇情點 */
const TRIG={
 '-1':[{id:'v_well',x:550,y:470,r:85,cond:()=>p.story>=1}],
 '-2':[{id:'m_hurt',x:760,y:1250,r:110,cond:()=>p.story>=1&&p.story<=3}],
 '0':[{id:'t_fount',x:650,y:700,r:120,cond:()=>p.story>=6&&p.rel.kaz>-50},{id:'t_tao_gone',x:650,y:950,r:200,cond:()=>fl('tao')==='left'&&p.story>=5}],
 '1':[{id:'f1_camp',x:560,y:1180,r:100}],
 '2':[{id:'f2_help',x:1400,y:1150,r:110}],
 '3':[{id:'f3_tent',x:700,y:1050,r:110}],
 '4':[{id:'f4_mural',x:1420,y:760,r:120}],
 '5':[{id:'f5_cliff',x:1600,y:1650,r:120}],
 '6':[{id:'f6_book',x:450,y:820,r:120}],
 '7':[{id:'f7_gear',x:1450,y:1150,r:120}],
 '8':[{id:'f8_echo',x:600,y:1000,r:120}],
 '9':[{id:'f9_sel',x:1000,y:1050,r:160}],
 '10':[{id:'f10_house',x:600,y:1150,r:120}],
 '11':[{id:'f11_core',x:1400,y:1000,r:130}],
 '12':[{id:'f12_ropes',x:1000,y:1050,r:150}]};
TRIG['0'].push({id:'t_lia2',x:1030,y:400,r:140,cond:()=>p.story>=14});
TRIG['0'].push({id:'t_gran',x:650,y:330,r:130,cond:()=>p.story>=11});
function activeTrigs(){return (TRIG[WD.fi]||[]).filter(t=>!p.seenT.includes(t.id)&&(!t.cond||t.cond()))}
function checkTriggers(){
 if(dlg||S.mode!=='play')return;
 for(const t of activeTrigs())if(dist(p,t)<t.r){p.seenT.push(t.id);runDialog(DLG[t.id]);save();return}
 if(WD.kind==='field'&&S.gate&&!S.boss&&!S.pre&&dist(p,WD.arena)<WD.arena.r+150){S.pre=1;runDialog(preBoss())}}
function preBoss(){const b=BOSSES[WD.F.boss],tip={golem:'衝撞前會先瞄準，看到紅色長條就往旁邊閃。',vine:'它不會動，但腳下的紅圈會長出刺，紅圈出現就離開。'}[b.ai];
 const c=p.party.find(x=>S.bots.some(y=>y.cid===x&&!y.down));
 if(!c)return [{t:'祭壇前的空氣很重。你握緊了武器。',mood:'dark'},{t:'聽說 '+b.n+' 的'+tip,mood:'dark'}];
 const L={rin:'我在前面擋著，你找機會砍。',mika:'我會從後面掩護你，別擋住我的箭。',dou:'有我在，不會讓你倒下的。'}[c];
 return [{who:c,t:L,ex:'smile'},{who:c,t:'還有，'+tip,ch:[{t:'上吧！',do:()=>partyBond(1)},{t:'先等我補個血。'}]}]}

/* ---------- 立繪（原創角色，程式繪製） ---------- */
const PORT={
 judge:{hair:'#8c8a90',hs:3,eye:'#6a5030',cloak:'#7a3f34',skin:'#d8a988',scar:1},
 rin:{hair:'#2a2224',hs:2,eye:'#b03040',cloak:'#a8324a',skin:'#f2d2b6'},
 mika:{hair:'#e8b04a',hs:1,eye:'#3a6ad0',cloak:'#4a6fd1',skin:'#f6dcc4'},
 dou:{hair:'#c98a5a',hs:4,eye:'#3a8a5a',cloak:'#e8e2d6',skin:'#f4d8c0'},
 elder:{hair:'#d8d8e0',hs:5,eye:'#5a4a3a',cloak:'#8a6a4a',skin:'#e0bea0',beard:1},
 lia:{hair:'#6a3a2a',hs:1,eye:'#6b4a8f',cloak:'#6b4a8f',skin:'#f4d8c0',glasses:1},
 kaz:{hair:'#d8d8e0',hs:3,eye:'#7a8aa0',cloak:'#4e5566',skin:'#e8c8aa',scar:1},
 eve:{hair:'#f4f6ff',hs:1,eye:'#8fe8ff',cloak:'#f4f6ff',skin:'#f8e8e0',glow:1},
 gran:{hair:'#8a6a4a',hs:5,eye:'#5a4a3a',cloak:'#8a6a3a',skin:'#e0b896',beard:1,glasses:1},
 sel:{hair:'#1a1a22',hs:1,eye:'#6a7a8a',cloak:'#e8e8f0',skin:'#ecd0b8',scar:1},
 shuo:{hair:'#4a5a7a',hs:0,eye:'#8ab0e0',cloak:'#6a8ab0',skin:'#e8d0c0',glow:1},
 tao:{hair:'#3a2a1a',hs:3,eye:'#6a4a2a',cloak:'#7a8a3a',skin:'#e0b896'},
 he:{hair:'#2f5a3a',hs:0,eye:'#3a6a4a',cloak:'#5a7a5a',skin:'#f0d0b0'}};
const PNAME={tao:'阿陶',he:'小禾',eve:'伊芙',shuo:'朔（殘影）'};
function portOf(w){if(w==='me')return {hair:p.look.hc,hs:p.look.hs,eye:'#3a3a4a',cloak:p.look.cloak,skin:'#f0d0b4'};return PORT[w]}
function drawPortrait(c,w,ex){const P=portOf(w),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);if(!P)return;
 g.setTransform(c.width/240,0,0,c.width/240,0,0);
 const cx=120,cy=118,o=(x,y,rx,ry,col,r)=>{g.fillStyle=col;g.beginPath();g.ellipse(cx+x,cy+y,rx,ry,r||0,0,TAU);g.fill()};
 if(P.glow){const gr=g.createRadialGradient(cx,cy,20,cx,cy,130);gr.addColorStop(0,'rgba(180,235,255,.55)');gr.addColorStop(1,'rgba(180,235,255,0)');g.fillStyle=gr;g.fillRect(0,0,240,280)}
 if(P.hs===1)o(0,40,70,96,P.hair);
 if(P.hs===2){o(58,-20,20,24,P.hair);g.fillStyle=P.hair;g.beginPath();g.moveTo(cx+66,cy-10);g.quadraticCurveTo(cx+98,cy+50,cx+70,cy+110);g.lineTo(cx+56,cy+20);g.fill()}
 g.fillStyle=P.cloak;g.beginPath();g.moveTo(cx-100,280);g.quadraticCurveTo(cx-92,cy+92,cx-30,cy+82);g.lineTo(cx+30,cy+82);g.quadraticCurveTo(cx+92,cy+92,cx+100,280);g.fill();
 g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(cx-30,cy+82);g.lineTo(cx,cy+130);g.lineTo(cx+30,cy+82);g.fill();
 o(0,70,17,22,P.skin);o(0,0,52,62,P.skin);
 const ey=-2,dx=21,sad=ex==='sad',ang=ex==='angry',sm=ex==='smile';
 for(const s of [-1,1]){
  if(sm&&!P.beard){g.strokeStyle='#2a2028';g.lineWidth=3.5;g.beginPath();g.arc(cx+s*dx,cy+ey+4,10,Math.PI*1.15,Math.PI*1.85);g.stroke()}
  else{o(s*dx,ey,11,P.beard?7:13,'#fff');o(s*dx,ey+1,7.5,P.beard?6:10,P.eye);o(s*dx,ey+2,4,P.beard?4:6,'#151018');o(s*dx-3,ey-4,2.6,2.6,'#fff');if(P.glow)o(s*dx,ey+1,7.5,10,'rgba(200,250,255,.35)')}
  g.strokeStyle=P.beard?'#d8d8e0':'#3a2a2a';g.lineWidth=3.5;g.beginPath();
  const by=ey-19,tilt=ang?-6:sad?6:0;g.moveTo(cx+s*(dx-11),by+(s>0?tilt:-tilt)*-1+ (ang?3:0));g.lineTo(cx+s*(dx+10),by-(s>0?tilt:-tilt)*-1);g.stroke()}
 if(P.glasses){g.strokeStyle='#3a2a3a';g.lineWidth=2.5;for(const s of [-1,1]){g.beginPath();g.ellipse(cx+s*dx,cy+ey,15,13,0,0,TAU);g.stroke()}g.beginPath();g.moveTo(cx-6,cy+ey);g.lineTo(cx+6,cy+ey);g.stroke()}
 g.strokeStyle='#8a4a4a';g.lineWidth=3;g.beginPath();
 if(sm)g.arc(cx,cy+28,10,.2,Math.PI-.2);else if(sad)g.arc(cx,cy+40,9,Math.PI+.4,-.4);else if(ang){g.moveTo(cx-9,cy+34);g.lineTo(cx+9,cy+31)}else{g.moveTo(cx-7,cy+33);g.lineTo(cx+7,cy+33)}g.stroke();
 if(P.scar){g.strokeStyle='#b07a6a';g.lineWidth=2.5;g.beginPath();g.moveTo(cx+30,cy-20);g.lineTo(cx+40,cy+14);g.stroke()}
 if(P.beard){g.fillStyle=P.hair;g.beginPath();g.moveTo(cx-42,cy+14);g.quadraticCurveTo(cx,cy+100,cx+42,cy+14);g.quadraticCurveTo(cx,cy+46,cx-42,cy+14);g.fill()}
 g.fillStyle=P.hair;
 if(P.hs===5){g.beginPath();g.ellipse(cx-46,cy-14,10,20,0,0,TAU);g.ellipse(cx+46,cy-14,10,20,0,0,TAU);g.fill()}
 else if(P.hs===3){g.beginPath();g.moveTo(cx-58,cy-6);for(let i=0;i<=8;i++){const a=Math.PI*(1.05+i*.1125),r=i%2?60:78;g.lineTo(cx+Math.cos(a)*r,cy-14+Math.sin(a)*r)}g.lineTo(cx+58,cy-6);g.quadraticCurveTo(cx+30,cy-30,cx,cy-24);g.quadraticCurveTo(cx-30,cy-30,cx-58,cy-6);g.fill()}
 else{g.beginPath();g.ellipse(cx,cy-30,58,44,0,Math.PI,0);g.fill();
  g.beginPath();g.moveTo(cx-58,cy-30);g.quadraticCurveTo(cx-40,cy-4,cx-24,cy-22);g.quadraticCurveTo(cx-8,cy-6,cx+4,cy-24);g.quadraticCurveTo(cx+20,cy-4,cx+34,cy-22);g.quadraticCurveTo(cx+50,cy-6,cx+58,cy-30);g.lineTo(cx+58,cy-40);g.lineTo(cx-58,cy-40);g.fill();
  if(P.hs===1||P.hs===4){g.beginPath();g.moveTo(cx-58,cy-30);g.quadraticCurveTo(cx-66,cy+(P.hs===4?20:50),cx-52,cy+(P.hs===4?36:90));g.lineTo(cx-44,cy-4);g.fill();g.beginPath();g.moveTo(cx+58,cy-30);g.quadraticCurveTo(cx+66,cy+(P.hs===4?20:50),cx+52,cy+(P.hs===4?36:90));g.lineTo(cx+44,cy-4);g.fill()}}
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(cx-18,cy-50,18,6,-.3,0,TAU);g.fill()}

/* ---------- 對話演出 ---------- */
let dlg=null,typer=null,dAuto=false,autoT=0;const dLog=[];
const nameOf=k=>k==='me'?p.name:PNAME[k]||(NPCS[k]?NPCS[k].n:'');
const fill=s=>s.replace(/\{name\}/g,p.name).replace(/\{reso\}/g,reso()).replace(/\{roster\}/g,(p.roster||[]).length);
const whoOf=L=>typeof L.who==='function'?L.who():L.who;
function runDialog(lines,done){if(!lines||!lines.length){done&&done();return}
 if(dlg){const prev=dlg.done;dlg.lines=dlg.lines.slice(0,dlg.i+1).concat(lines);dlg.done=()=>{prev&&prev();done&&done()};return}
 if(hubOpen)closeHub(1);dlg={lines,i:-1,done};const el=$('dlg');el.classList.add('on');requestAnimationFrame(()=>el.classList.add('in'));joy=null;for(const k in keys)keys[k]=false;advance()}
function advance(){if(!dlg)return;
 for(;;){dlg.i++;const L=dlg.lines[dlg.i];if(!L)break;if(L.if&&!L.if())continue;if(L.go&&!L.t){dlg.lines=DLG[L.go];dlg.i=-1;continue}break}
 if(dlg.i>=dlg.lines.length){const d=dlg.done;dlg=null;stopTyper();clearTimeout(autoT);if(window.R3&&R3.ready)R3.hush();const el=$('dlg');el.classList.remove('in','on','cine','p3','port','narr','left','right','title');d&&d();return}
 showLine()}
function stopTyper(){if(typer){clearInterval(typer.id);typer=null}}
function showLine(){const L=dlg.lines[dlg.i],el=$('dlg'),who=whoOf(L),narr=!who;
 if(L.set){p.flags=p.flags||{};Object.assign(p.flags,L.set)}
 el.dataset.mood=L.mood||(WD&&WD.kind==='town'?'warm':'cold');
 el.classList.toggle('narr',narr);el.classList.toggle('title',!!L.title);el.classList.toggle('long',!!L.title&&L.t.length>8);el.classList.toggle('port',!narr&&!!portOf(who));
 el.classList.toggle('right',who==='me');el.classList.toggle('left',!!who&&who!=='me');
 const mode3=window.R3&&R3.ready?R3.speak(who,L.ex):'';el.classList.toggle('cine',mode3==='cine');el.classList.toggle('p3',mode3==='port');
 if(L.t)dLog.push([narr?'':L.name||nameOf(who),fill(L.t)]);
 if(!narr){if(!mode3)drawPortrait($('dPort'),who,L.ex);$('dName').textContent=L.name||nameOf(who);$('dName').style.color=who==='me'?'#8ff7ea':who==='eve'?'#e8f4ff':(NPCS[who]&&NPCS[who].c!=='#e8e2d6'?`color-mix(in srgb,${NPCS[who].c} 38%,#ffe6b4)`:'#f2c66d')}
 if(L.fx){const f=L.fx;el.classList.remove('fx-shake','fx-flash');void el.offsetWidth;el.classList.add('fx-'+f);if(f==='shake')sfx(90,.3,'sawtooth',.05);if(f==='flash')sfx(1200,.4,'sine',.04)}
 const tgt=narr?$('dNarr'):$('dText'),full=fill(L.t);$('dSub').textContent=L.sub?fill(L.sub):'';if(L.title){sfx(110,1.2,'sine',.05);setTimeout(()=>sfx(165,1.4,'sine',.04),250)}$('dText').textContent='';$('dNarr').textContent='';$('dCh').innerHTML='';$('dHint').style.visibility='hidden';
 stopTyper();let n=0;typer={full,tgt,id:setInterval(()=>{n+=narr?1:2;tgt.textContent=full.slice(0,n);if(n>=full.length)finishType()},narr?45:28)};
 if(narr)sfx(220,.25,'sine',.015)}
function finishType(){if(!typer)return;typer.tgt.textContent=typer.full;stopTyper();const L=dlg&&dlg.lines[dlg.i];if(!L)return;
 const ch=$('dCh');clearTimeout(autoT);if(dAuto&&!L.ch)autoT=setTimeout(()=>{if(dAuto&&dlg&&!typer)nextLine()},900+(L.t||'').length*55);
 if(L.ch){L.ch.forEach((c,i)=>{const b=document.createElement('button');b.append(document.createElement('i'),c.t);b.addEventListener('click',e=>{e.stopPropagation();pickChoice(i)});ch.appendChild(b)})}
 else $('dHint').style.visibility='visible'}
function pickChoice(i){const c=dlg.lines[dlg.i].ch[i];sfx(660,.08,'sine',.04);
 if(c.set){p.flags=p.flags||{};Object.assign(p.flags,c.set)}if(c.aff)for(const k in c.aff)addAff(k,c.aff[k]);if(c.do)c.do();
 if(c.go){dlg.lines=DLG[c.go];dlg.i=-1}advance()}
function nextLine(){if(!dlg||$('dLogBox').classList.contains('on'))return;clearTimeout(autoT);if(typer){finishType();return}if(dlg.lines[dlg.i].ch)return;advance()}
$('dlg').addEventListener('click',nextLine);
$('dAuto').addEventListener('click',e=>{e.stopPropagation();dAuto=!dAuto;$('dAuto').classList.toggle('on',dAuto);if(dAuto&&dlg&&!typer&&!dlg.lines[dlg.i].ch)nextLine()});
$('dHist').addEventListener('click',e=>{e.stopPropagation();const b=$('dLogBox');b.textContent='';for(const [n,t] of dLog.slice(-60)){const r=document.createElement('p'),s=document.createElement('b');s.textContent=n;r.append(s,t);b.append(r)}b.classList.add('on');b.scrollTop=b.scrollHeight});
$('dLogBox').addEventListener('click',e=>{e.stopPropagation();$('dLogBox').classList.remove('on')});

/* ---------- 主線 ---------- */
function setStory(n){if(p.story>=n)return;const before=chapterOf(p.story);p.story=n;toast('主線：'+QUESTS[n],'#f2c66d');
 const c=chapterOf(n);if(c!==before){if(c.at<11)runDialog(chapterCard(c));else if(c.at<17)p.pendCard=c.at}save()}
function pendingCards(){if(!p.pendCard)return [];const c=CHAPTERS.find(x=>x.at===p.pendCard);p.pendCard=null;if(!c)return [];
 return (c.at===11?[{t:'第二部',sub:'眾人之鐘',title:1,mood:'dream'}]:[]).concat(chapterCard(c))}
function joinParty(cid){if(p.party.includes(cid)||p.party.length>=MAXPARTY)return;p.party.push(cid);
 const nb=partyBot(cid,p.party.length-1,p.x+20,p.y+30);S.bots.push(nb);toast(COMP[cid].n+' 加入了隊伍','#7dffb0')}
function talkNPC(id){
 if(id==='elder'){
  if(p.story===0)return runDialog(DLG.elder_1,()=>setStory(1));
  if(p.story===3)return runDialog(DLG.elder_2,()=>{p.pot+=3;p.gold+=100;toast('獲得 藥水 ×3、100 金幣','#7dff9b');if(fl('rin')!=='alone'){addAff('rin',5,true);joinParty('rin')}setStory(4)});
  if(p.story===1||p.story===2)return runDialog([{who:'elder',t:'南邊的原野，先擊倒六隻野獸，再去挑戰角兔王。打不過就回小屋休息。'}])}
 if(id==='lia'&&p.story===4)return runDialog(DLG.guild_1,()=>{p.unlocked=Math.max(p.unlocked,1);setStory(5);toast('第 1 層已開放','#f2c66d')});
 if(id==='tao'){if(!fl('taoGift')){p.flags.taoGift=1;const n=fl('tao')==='helped'?3:1;p.pot+=n;
   return runDialog([{who:'tao',t:'是你！我在鎮上開了個小攤。'+(n>1?'上次那瓶藥水，我一直記得。':'上次謝謝你幫我包紮。'),ex:'smile',mood:'warm'},{who:'tao',t:'這些藥水給你，算我請客！'}],()=>toast('獲得 藥水 ×'+n,'#7dff9b'))}
  return runDialog([...newsLine('tao'),{who:'tao',t:pick(['今天也要活著回來喔！','聽說第三層冷得要命，多穿點。','等城落地，我要回去種田。']),ex:'smile'}])}
 if(id==='judge')return duelMenu();
 chatWith(id)}
function storyOnGate(){if(WD.fi===-2&&p.story===1)setStory(2)}
function storyOnBoss(fi){
 if(fi===-2&&p.story===2)setStory(3);
 if(fi>=1&&p.story>=5&&p.story<=4+fi){p.pending='floor'+fi+'_clear';p.story=4+fi;setStory(5+fi)}}

/* ---------- 人際關係 ---------- */
const TIER={enemy:'敵人',cold:'不和',known:'認識',friend:'朋友',good:'好友',best:'摯友'};
const tierOf=v=>v<=-50?'enemy':v<-15?'cold':v<15?'known':v<40?'friend':v<70?'good':'best';
const relLabel=id=>p.partner===id?'伴侶':TIER[tierOf(p.rel[id])];
function addAff(id,v,quiet){if(p.rel[id]===undefined)return;const before=relLabel(id);p.rel[id]=clamp((p.rel[id]||0)+v,-100,100);
 if(!quiet&&v)toast(NPCS[id].n+' 好感 '+(v>0?'+':'')+v,v>0?'#ff9ac8':'#9aa6bd');
 const after=relLabel(id);if(after!==before){toast('你和 '+NPCS[id].n+' 的關係變成了「'+after+'」',after==='敵人'?'#ff6b6b':'#ffd1e6');
  if(after==='敵人')chat('系統',NPCS[id].n+' 把你當成敵人了，小心在迷宮遇到他','sys')}}
const LINES={
 rin:{low:['……有事嗎？','別擋路。'],mid:['今天也要活著回來。','你的劍法進步了。','我以前在地面是開麵包店的，很好笑吧。'],high:['跟你一起出發，就不太害怕了。','要是回到地面，我請你吃我做的麵包。','你受傷的時候，我比自己受傷還緊張。'],partner:['……我喜歡你，這件事不會變。','等城落地，我們一起去看真正的海吧。']},
 mika:{low:['嗯。','我在忙。'],mid:['我射得比你準喔。','霧沼的霧會影響視線，小心點。','我的弓是自己做的！'],high:['有你在前面，我才敢放心瞄準。','你知道嗎，我很少跟人說這麼多話。'],partner:['不管多高的地方，我都會看著你的背影。','我們約好，一個都不能少。']},
 dou:{low:['……需要治療嗎？','嗯……'],mid:['受傷要記得說喔。','我以前是護理學校的學生。','藥草茶喝了會比較好睡。'],high:['只要我在，就不會讓你倒下。','跟你在一起，好像回到以前的日子。'],partner:['今天也平安回來了，真好。','我的魔法，第一個一定是給你的。']},
 elder:{low:['……'],mid:['孩子，記得吃飯。','村子能撐到現在，都是靠大家。'],high:['你是這個村子的驕傲。','我年輕時也想往上爬，可惜腿不行了。'],partner:['']},
 lia:{low:['登記事項請按規定辦理。'],mid:['今天的委託不多呢。','活著回來的人，我都記得名字。'],high:['你回來的時候，我都會偷偷鬆一口氣。','要是有一天城落地了，我想去開一間花店。'],partner:['今天也辛苦了，我等你回來。']},
 kaz:{low:['滾開。','下次在迷宮遇到，別怪我。'],mid:['……還活著啊。','別誤會，我只是剛好路過。'],high:['有你在，第一層的事……我好像能放下了。','下一層，我跟你一起去。'],partner:['……別讓我再失去一次。']}};
function lineFor(id){const L=LINES[id],t=tierOf(p.rel[id]);
 const arr=p.partner===id&&L.partner[0]?L.partner:(t==='enemy'||t==='cold')?L.low:(t==='good'||t==='best')?L.high:L.mid;return pickN(id,arr)}
const exFor=id=>{const t=tierOf(p.rel[id]);return p.partner===id||t==='good'||t==='best'?'smile':t==='enemy'||t==='cold'?'angry':''};
function chatWith(id){dprog('talk',1);if(sideTalk(id))return;const first=!p.talked[id];p.talked[id]=1;
 runDialog(newsLine(id).concat({who:id,t:lineFor(id),ex:exFor(id)}),()=>{if(first&&p.rel[id]>-50)addAff(id,2)})}
function giveGift(id,g){if(!p.gifts[g])return;p.gifts[g]--;const like=NPCS[id].like;
 const v=like===g?10:like==='none'?2:4;
 runDialog([{who:id,t:like===g?'這個……我很喜歡，謝謝你。':like==='none'?'……我不需要這種東西。不過，收下了。':'謝謝，你有心了。',ex:like===g?'smile':''}],()=>addAff(id,v))}
function confess(id){if(p.partner||p.rel[id]<70)return;
 const ok=p.rel[id]>=80;
 runDialog(ok?[{who:'me',t:'我有話想跟你說……我喜歡你。',mood:'warm'},{who:id,t:'……我也是。一直都是。',ex:'smile',mood:'warm'},{who:id,t:'從今天開始，我們一起往上爬，也一起回家。',ex:'smile',mood:'warm'}]
  :[{who:'me',t:'我有話想跟你說……我喜歡你。',mood:'warm'},{who:id,t:'……謝謝你。可是我還沒準備好，再給我一點時間好嗎？',ex:'sad'}],
  ()=>{if(ok){p.partner=id;addAff(id,10,true);toast('你和 '+NPCS[id].n+' 成為了伴侶','#ff9ac8');chat('系統',p.name+' 和 '+NPCS[id].n+' 成為了伴侶','sys');recalc();
   for(const b of S.bots)if(b.cid===id){const nb=partyBot(id,0,b.x,b.y);b.max=nb.max;b.atk=nb.atk;b.hp=b.max}}else addAff(id,-5);save()})}
function partyBond(n){for(const cid of p.party)addAff(cid,n,true)}

/* ---------- 隊友個人故事 ---------- */
const SIDE={
 rin:{n:'麵包的味道',need:30,story:7,goal:{k:'snowwolf',n:8},
  intro:[{who:'rin',t:'{name}，我想拜託你一件事。'},{who:'rin',t:'第三層的雪原下面長著雪麥。只要把附近的霜牙狼趕走，鎮上的人就能去採收。'},{who:'rin',t:'我想用雪麥烤麵包，分給鎮上的人。就像我在地面開店的時候一樣。',ex:'smile',ch:[{t:'交給我吧。',aff:{rin:3}},{t:'……這種時候還烤麵包？',aff:{rin:-2},go:'rin_doubt'}]}],
  wait:'霜牙狼還在雪原上嗎？我們一起把牠們趕走吧。',
  done:[{who:'rin',t:'聞到了嗎？是剛出爐的麵包。',ex:'smile',mood:'warm'},{who:'rin',t:'鎮上的小孩吃第一口的時候哭了，說好像回到家了。',ex:'smile',mood:'warm'},{who:'rin',t:'這個香囊裡面裝著麥穗，送給你。謝謝你陪我做這件傻事。',ex:'smile',mood:'warm'}],reward:'rin_charm'},
 mika:{n:'完美的弓弦',need:30,story:6,goal:{k:'crab',n:8},
  intro:[{who:'mika',t:'我的弓弦又斷了。普通的線撐不住我拉弓的力道。'},{who:'mika',t:'泥甲蟹殼裡面的膠，曬乾以後比什麼都韌。可是要很多隻才夠。'},{who:'mika',t:'……你願意幫我嗎？我不太習慣拜託別人。',ex:'sad',ch:[{t:'當然。',aff:{mika:3}}]}],
  wait:'甲蟹膠還不夠。霧沼那邊應該還有很多泥甲蟹。',
  done:[{who:'mika',t:'成功了！你聽，弦的聲音完全不一樣。',ex:'smile'},{who:'mika',t:'剩下的膠，我編了一條手環。戴著它，你的手會跟我一樣穩。',ex:'smile'},{who:'mika',t:'以後我射出去的每一箭，都會先確認你的位置。',ex:'smile',mood:'warm'}],reward:'mika_string'},
 dou:{n:'藥草園',need:30,story:6,goal:{k:'frog',n:10},
  intro:[{who:'dou',t:'鎮上有好多人在霧沼中毒，解毒藥一直不夠。',ex:'sad'},{who:'dou',t:'毒沼蛙的毒囊可以拿來做解藥。我知道這聽起來很奇怪……'},{who:'dou',t:'我想在旅店後面開一小塊藥草園。你可以幫我收集毒囊嗎？',ch:[{t:'我們一起做。',aff:{dou:3}}]}],
  wait:'毒囊還差一些。霧沼的毒沼蛙要小心牠們的口水喔。',
  done:[{who:'dou',t:'第一批解藥做好了！今天有三個人退燒了。',ex:'smile',mood:'warm'},{who:'dou',t:'以前在學校，老師說護理師最重要的是不放棄。我好像，終於做到了一點點。',ex:'smile'},{who:'dou',t:'這個護符裡縫了藥草，可以擋住毒。請你一定要平安。',ex:'smile',mood:'warm'}],reward:'dou_leaf'}};
DLG.rin_doubt=[{who:'rin',t:'……就是這種時候，才更需要麵包啊。',ex:'sad'},{who:'rin',t:'不過，你還是會幫我吧？'}];
function sideProg(id){const q=SIDE[id];return Math.min(q.goal.n,(p.kc[q.goal.k]||0)-(p.kcBase[id]||0))}
function sideStatus(id){const q=SIDE[id];if(!q)return '';const st=p.side[id]||0;
 if(st===2)return '個人故事「'+q.n+'」已完成';if(st===1)return '個人故事「'+q.n+'」：擊倒 '+FOES[q.goal.k].n+' '+sideProg(id)+'/'+q.goal.n;
 if(p.rel[id]>=q.need&&p.story>=q.story)return '有話想跟你說，去聊天吧';return '好感 '+q.need+' 以上、主線推進後會有個人故事'}
function sideTalk(id){const q=SIDE[id];if(!q)return false;const st=p.side[id]||0;
 if(st===0&&p.rel[id]>=q.need&&p.story>=q.story){runDialog(q.intro,()=>{p.side[id]=1;p.kcBase[id]=p.kc[q.goal.k]||0;toast('個人故事：'+q.n,'#ff9ac8');save()});return true}
 if(st===1){if(sideProg(id)>=q.goal.n){runDialog(q.done,()=>{p.side[id]=2;addAff(id,15);loot(q.reward);save()})}else runDialog([{who:id,t:q.wait+'（'+sideProg(id)+'/'+q.goal.n+'）'}]);return true}
 return false}
