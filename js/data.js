/* 百層浮城：遊戲資料。新增樓層、怪物、道具時主要改這個檔案。 */
const TAU=Math.PI*2,FONT='"Noto Sans TC",system-ui,sans-serif';

const ITEMS={
 sword0:{n:'見習單手劍',slot:'weapon',r:0,atk:3},
 fang:{n:'狼牙短劍',slot:'weapon',r:1,atk:6,crit:.04},
 sword1:{n:'灰鋼長劍',slot:'weapon',r:1,atk:9},
 sword_s:{n:'鍛鐵單手劍',slot:'weapon',r:0,atk:7,price:320},
 reed:{n:'沼蘆細劍',slot:'weapon',r:1,atk:13,crit:.05},
 armor0:{n:'旅人布衣',slot:'armor',r:0,def:2},
 armor_s:{n:'鎖子甲',slot:'armor',r:0,def:6,hp:10,price:300},
 hide:{n:'灰狼皮甲',slot:'armor',r:1,def:5,hp:15},
 shell:{n:'甲蟹殼鎧',slot:'armor',r:1,def:10,hp:30},
 ring_s:{n:'銅製指環',slot:'acc',r:0,str:1,vit:1,price:200},
 charm:{n:'疾風護符',slot:'acc',r:1,agi:3},
 ring:{n:'力之指環',slot:'acc',r:1,str:3},
 toxring:{n:'淨沼指環',slot:'acc',r:1,vit:3,res:1},
 core:{n:'守門者之核',slot:'acc',r:2,str:4,vit:4,hp:40},
 crown:{n:'藤后之冠',slot:'acc',r:2,str:6,agi:4,hp:60,res:1}
};
const SHOP=['sword_s','armor_s','ring_s'];
const POTION={n:'回復藥水',price:30,heal:70};
const RAR=['#dfe6f2','#6fd3ff','#ffb347'],RN=['普通','稀有','傳說'];
const itemValue=it=>it.price||[60,180,500][it.r];
const UPRATE=[1,1,1,.85,.75,.65,.5,.4,.3,.2];

const SK={
 atk:{n:'三段連斬',key:'J',cd:'無',d:'普通攻擊。三下一組，第三下傷害最高，還會擊退敵人。'},
 s1:{n:'流光突刺',key:'K',cd:'5 秒',d:'往前高速衝刺，路線上的敵人全部會被貫穿。'},
 s2:{n:'迴旋斬',key:'L',cd:'8 秒',d:'原地轉三圈，打中身邊一整圈的敵人。'}};

const FOES={
 wolf:{n:'灰風狼',hp:60,r:16,spd:150,dmg:9,xp:26,gold:[6,12],drops:['fang','sword1','hide','charm','ring']},
 frog:{n:'毒沼蛙',hp:95,r:15,spd:95,dmg:12,xp:38,gold:[10,18],ranged:true,drops:['reed','toxring','charm']},
 crab:{n:'泥甲蟹',hp:170,r:20,spd:72,dmg:19,xp:50,gold:[14,24],armor:.35,drops:['shell','reed','ring']}};

const BOSSES={
 golem:{n:'守門者 · 石冠巨像',hp:900,r:40,xp:220,gold:300,drop:'core'},
 vine:{n:'霧沼之主 · 千觸藤后',hp:1700,r:48,xp:480,gold:650,drop:'crown'}};

const FLOORS=[
 {n:'起始之鎮',town:true},
 {n:'灰風原野',need:8,foes:['wolf'],boss:'golem',lv:1,
  pal:{g:'#3c5a33',d:['#466a3b','#34502d','#527645','#2e4729'],fl:['rgba(240,220,150,.6)','rgba(220,170,200,.5)'],tree:['#1f381c','#2b5225','#3f7034'],path:'rgba(150,124,84,.55)',rock:'#77746c'}},
 {n:'霧沼濕地',need:10,foes:['frog','frog','crab'],boss:'vine',lv:5,fog:true,
  pal:{g:'#38452f',d:['#435036','#303a28','#4b583a','#2a3324'],fl:['rgba(180,150,230,.5)','rgba(200,225,150,.4)'],tree:['#2a3023','#38412d','#525c3c'],path:'rgba(105,92,68,.6)',rock:'#66685e'}}];
const MAXFLOOR=FLOORS.length-1;

const COMP={
 rin:{n:'凜',cls:'sword',role:'劍士',d:'站在前排擋怪，血量最高。',cloak:'#a8324a',hair:'#2a2224'},
 mika:{n:'Mika',cls:'bow',role:'弓手',d:'保持距離射箭，傷害穩定。',cloak:'#4a6fd1',hair:'#e8b04a'},
 dou:{n:'豆花',cls:'heal',role:'治癒師',d:'幫血量最低的隊友補血。',cloak:'#e8e2d6',hair:'#c98a5a'}};
const MAXPARTY=2;

const BOTNAMES=['阿哲','KaiTW','夜鴉','白麻糬','小海','Yuna_7','鐵蛋','Lumi','老王不在','星屑','Nori','綠茶','阿布','Sora99','蘿蔔糕','黑貓'];
const BOTCLOAK=['#8a5a2b','#3b6e8f','#6b4a8f','#2f7a4a','#9a3d3d','#5a5f6e','#b07a2a'];
const BOTHAIR=['#2a2224','#e8b04a','#c98a5a','#f0f0f0','#6a3a2a','#3a4a8a'];
const TOWNCHAT=['有人要組隊打第二層嗎？','鐵匠今天手氣不錯，+5 一次過','藥水記得多帶幾瓶','第一層 BOSS 衝過來要往旁邊滾','求帶 Q_Q','霧沼的青蛙會吐毒，超煩','剛剛 +6 爆了…','旅店休息會存檔喔','有人看到狼牙短劍掉落嗎？','今天也要往上爬！','藤后的紅圈一定要躲','收灰狼皮甲，私訊','第三層到底什麼時候開'];
const FIELDCHAT=['這邊有一群','小心紅色區域！','補一下血','這隻好硬','有金幣～','衝啊！','我先回城補給','幫我拉一下怪','好險'];
const WORLDCHAT=['徵第二層隊友，缺補','鐵匠 +7 成功了！！','有人在霧沼嗎','新手請問突刺怎麼放','藤后打了三次都倒…','剛升到 10 級','起始之鎮噴水池集合','狼牙短劍賣 150'];
