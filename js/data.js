/* 百層浮城：遊戲資料。新增樓層、怪物、道具、劇情時主要改這個檔案和 story.js。 */
const TAU=Math.PI*2,FONT='"Noto Sans TC",system-ui,sans-serif';

/* ---------- 職業 ---------- */
const CLASSES={
 sword:{n:'劍士',w:'單手劍',d:'攻守平衡。翻滾換成格擋，剛好在被打中前按下會彈反，讓敵人僵住。',start:'sword0',base:{str:5,agi:5,vit:5},hp:0,
  sk:{atk:{n:'三段連斬',d:'三下一組，第三下最重並擊退敵人。'},s1:{n:'流光突刺',cd:5,d:'往前高速衝刺，貫穿路線上所有敵人。'},s2:{n:'迴旋斬',cd:8,d:'原地轉三圈，打中身邊一整圈。'},dg:{n:'格擋',cd:.7,d:'擋下攻擊只受三成傷害；剛按下就被打中會彈反，不受傷並讓附近敵人僵住。'}}},
 great:{n:'狂戰士',w:'雙手劍',d:'動作慢，但一下很重、範圍很大，HP 也比較高。',start:'great0',base:{str:7,agi:3,vit:6},hp:30,
  sk:{atk:{n:'重斬',d:'兩段大範圍重擊，第二下特別重。'},s1:{n:'裂地斬',cd:6,d:'往前躍起重砸地面，打中落點周圍一圈。'},s2:{n:'狂怒',cd:14,d:'6 秒內攻擊 +40%、移動變快，打中敵人會吸血。'},dg:{n:'翻滾',cd:.9,d:'翻滾閃避，期間無敵。'}}},
 dagger:{n:'刺客',w:'雙短刀',d:'出手快、暴擊高，閃避冷卻很短。HP 偏低。',start:'dag0',base:{str:4,agi:8,vit:4},hp:0,
  sk:{atk:{n:'四連刺',d:'很快的四段攻擊，最後一下最重。'},s1:{n:'影步',cd:5,d:'瞬間移動到最近敵人背後刺一刀，必定暴擊。'},s2:{n:'淬毒',cd:12,d:'8 秒內攻擊會讓敵人中毒，持續掉血。'},dg:{n:'疾閃',cd:.45,d:'冷卻很短的翻滾，可以連續閃。'}}},
 bow:{n:'弓手',w:'長弓',d:'遠距離射箭，自動瞄準最近的敵人。HP 比較低，要保持距離。',start:'bow0',base:{str:5,agi:6,vit:4},hp:-10,
  sk:{atk:{n:'速射',d:'射出一支箭，自動瞄準最近的敵人。'},s1:{n:'貫穿箭',cd:5,d:'一支會穿透所有敵人的重箭。'},s2:{n:'箭雨',cd:9,d:'在目標附近降下三波箭雨。'},dg:{n:'後跳',cd:.8,d:'往後跳開拉開距離，期間無敵。'}}}};
const HAIRSTYLES=['短髮','長髮','馬尾','刺蝟頭'];
const HAIRCOLORS=['#2a2224','#6a3a2a','#c98a5a','#e9d9b0','#d8d8e0','#c0392b','#3a6ad0','#7a4ac0'];
const EYECOLORS=['#2f9e97','#3f73c9','#8a5a2c','#4d8f4a','#8057b8','#c9862a','#b03040','#5b6b86'];
const CLOAKS=['#14706e','#a8324a','#3b5fb0','#2f7a3a','#6b4a8f','#b07a2a','#2a2a33','#d8d2c4'];

/* ---------- 道具 ---------- */
const ITEMS={
 sword0:{n:'見習單手劍',slot:'weapon',wt:'sword',r:0,atk:3},
 fang:{n:'狼牙短劍',slot:'weapon',wt:'sword',r:1,atk:6,crit:.04},
 sword1:{n:'灰鋼長劍',slot:'weapon',wt:'sword',r:1,atk:9},
 sword_s:{n:'鍛鐵單手劍',slot:'weapon',wt:'sword',r:0,atk:7,price:320},
 reed:{n:'沼蘆細劍',slot:'weapon',wt:'sword',r:1,atk:13,crit:.05},
 great0:{n:'練習雙手劍',slot:'weapon',wt:'great',r:0,atk:5},
 g_fang:{n:'狼骨大劍',slot:'weapon',wt:'great',r:1,atk:10},
 g_steel:{n:'灰鋼巨劍',slot:'weapon',wt:'great',r:1,atk:14},
 great_s:{n:'鍛鐵雙手劍',slot:'weapon',wt:'great',r:0,atk:10,price:340},
 g_reed:{n:'沼木重劍',slot:'weapon',wt:'great',r:1,atk:19},
 dag0:{n:'見習雙短刀',slot:'weapon',wt:'dagger',r:0,atk:2,crit:.05},
 d_fang:{n:'狼牙雙刃',slot:'weapon',wt:'dagger',r:1,atk:5,crit:.08},
 d_steel:{n:'灰鋼短刀',slot:'weapon',wt:'dagger',r:1,atk:7,crit:.05},
 dag_s:{n:'鍛鐵雙短刀',slot:'weapon',wt:'dagger',r:0,atk:5,crit:.05,price:320},
 d_reed:{n:'沼蘆刺刃',slot:'weapon',wt:'dagger',r:1,atk:10,crit:.1},
 bow0:{n:'獵人短弓',slot:'weapon',wt:'bow',r:0,atk:3},
 b_fang:{n:'狼筋長弓',slot:'weapon',wt:'bow',r:1,atk:6,crit:.04},
 b_steel:{n:'灰鋼複合弓',slot:'weapon',wt:'bow',r:1,atk:9},
 bow_s:{n:'鍛鐵長弓',slot:'weapon',wt:'bow',r:0,atk:7,price:320},
 b_reed:{n:'沼蘆獵弓',slot:'weapon',wt:'bow',r:1,atk:13,crit:.05},
 armor0:{n:'旅人布衣',slot:'armor',r:0,def:2},
 armor_s:{n:'鎖子甲',slot:'armor',r:0,def:6,hp:10,price:300},
 hide:{n:'灰狼皮甲',slot:'armor',r:1,def:5,hp:15},
 shell:{n:'甲蟹殼鎧',slot:'armor',r:1,def:10,hp:30},
 ring_s:{n:'銅製指環',slot:'acc',r:0,str:1,vit:1,price:200},
 charm:{n:'疾風護符',slot:'acc',r:1,agi:3},
 ring:{n:'力之指環',slot:'acc',r:1,str:3},
 toxring:{n:'淨沼指環',slot:'acc',r:1,vit:3,res:1},
 frost:{n:'霜刃長劍',slot:'weapon',wt:'sword',r:1,atk:17,crit:.03},
 g_frost:{n:'霜刃巨劍',slot:'weapon',wt:'great',r:1,atk:24},
 d_frost:{n:'霜刃雙刀',slot:'weapon',wt:'dagger',r:1,atk:13,crit:.1},
 b_frost:{n:'霜刃長弓',slot:'weapon',wt:'bow',r:1,atk:17,crit:.04},
 rune:{n:'符文劍',slot:'weapon',wt:'sword',r:1,atk:22,crit:.04},
 g_rune:{n:'符文巨劍',slot:'weapon',wt:'great',r:1,atk:31},
 d_rune:{n:'符文雙刃',slot:'weapon',wt:'dagger',r:1,atk:17,crit:.11},
 b_rune:{n:'符文長弓',slot:'weapon',wt:'bow',r:1,atk:22,crit:.05},
 sun:{n:'赤陽劍',slot:'weapon',wt:'sword',r:1,atk:28,crit:.05},
 g_sun:{n:'赤陽巨劍',slot:'weapon',wt:'great',r:1,atk:39},
 d_sun:{n:'赤陽雙刃',slot:'weapon',wt:'dagger',r:1,atk:22,crit:.12},
 b_sun:{n:'赤陽長弓',slot:'weapon',wt:'bow',r:1,atk:28,crit:.06},
 sting:{n:'女王毒針劍',slot:'weapon',wt:'sword',r:2,atk:36,crit:.08},
 g_sting:{n:'女王毒針巨劍',slot:'weapon',wt:'great',r:2,atk:50,crit:.04},
 d_sting:{n:'女王毒針雙刃',slot:'weapon',wt:'dagger',r:2,atk:29,crit:.15},
 b_sting:{n:'女王毒針長弓',slot:'weapon',wt:'bow',r:2,atk:36,crit:.08},
 furcoat:{n:'雪狼毛皮大衣',slot:'armor',r:1,def:14,hp:45},
 runeplate:{n:'符文石甲',slot:'armor',r:1,def:19,hp:60},
 sandscale:{n:'砂鱗輕甲',slot:'armor',r:1,def:24,hp:75,agi:2},
 frostring:{n:'霜晶耳環',slot:'acc',r:1,agi:5},
 whitefang:{n:'白鬃狼牙項鍊',slot:'acc',r:2,str:8,agi:6,hp:80},
 twinface:{n:'雙面石像之眼',slot:'acc',r:2,str:6,vit:10,hp:120,res:1},
 rin_charm:{n:'凜的麵包香囊',slot:'acc',r:2,str:5,vit:5,hp:60},
 mika_string:{n:'Mika 的弓弦手環',slot:'acc',r:2,agi:7,crit:.06},
 dou_leaf:{n:'豆花的藥草護符',slot:'acc',r:2,vit:7,hp:90,res:1},
 cog:{n:'齒輪劍',slot:'weapon',wt:'sword',r:1,atk:42,crit:.05},
 g_cog:{n:'齒輪巨劍',slot:'weapon',wt:'great',r:1,atk:58},
 d_cog:{n:'齒輪雙刃',slot:'weapon',wt:'dagger',r:1,atk:33,crit:.12},
 b_cog:{n:'齒輪連弩',slot:'weapon',wt:'bow',r:1,atk:42,crit:.06},
 storm:{n:'風暴劍',slot:'weapon',wt:'sword',r:1,atk:52,crit:.06},
 g_storm:{n:'風暴巨劍',slot:'weapon',wt:'great',r:1,atk:72,crit:.03},
 d_storm:{n:'風暴雙刃',slot:'weapon',wt:'dagger',r:1,atk:41,crit:.13},
 b_storm:{n:'風暴長弓',slot:'weapon',wt:'bow',r:1,atk:52,crit:.07},
 abyss:{n:'深淵劍',slot:'weapon',wt:'sword',r:1,atk:62,crit:.06},
 g_abyss:{n:'深淵巨劍',slot:'weapon',wt:'great',r:1,atk:86,crit:.03},
 d_abyss:{n:'深淵雙刃',slot:'weapon',wt:'dagger',r:1,atk:49,crit:.14},
 b_abyss:{n:'深淵長弓',slot:'weapon',wt:'bow',r:1,atk:62,crit:.07},
 forge:{n:'熔鑄劍',slot:'weapon',wt:'sword',r:1,atk:74,crit:.07},
 g_forge:{n:'熔鑄巨劍',slot:'weapon',wt:'great',r:1,atk:102,crit:.04},
 d_forge:{n:'熔鑄雙刃',slot:'weapon',wt:'dagger',r:1,atk:58,crit:.15},
 b_forge:{n:'熔鑄長弓',slot:'weapon',wt:'bow',r:1,atk:74,crit:.08},
 coral:{n:'珊瑚鱗甲',slot:'armor',r:1,def:52,hp:200},
 magmaplate:{n:'熔岩板甲',slot:'armor',r:1,def:59,hp:230},
 bellrobe:{n:'鐘守長袍',slot:'armor',r:1,def:66,hp:260,agi:4},
 pearl:{n:'鯨歌珍珠',slot:'acc',r:2,agi:14,vit:14,hp:260},
 ember:{n:'不熄之火',slot:'acc',r:2,str:20,vit:12,hp:240},
 bellheart:{n:'初代鐘守之心',slot:'acc',r:2,str:18,agi:16,vit:16,hp:320,res:1},
 cogmail:{n:'齒輪鎧',slot:'armor',r:1,def:34,hp:120},
 petal:{n:'花瓣披風',slot:'armor',r:1,def:38,hp:140,agi:3},
 stormplate:{n:'雷紋重甲',slot:'armor',r:1,def:45,hp:170},
 spring:{n:'發條心臟',slot:'acc',r:2,str:12,vit:10,hp:180},
 seed:{n:'記憶之種',slot:'acc',r:2,agi:12,vit:10,hp:200,res:1},
 thunder:{n:'雷鳴徽章',slot:'acc',r:2,str:16,agi:10,hp:220},
 inkrobe:{n:'墨紋法袍',slot:'armor',r:1,def:28,hp:95,agi:2},
 quill:{n:'銀羽筆墜',slot:'acc',r:1,str:4,agi:4},
 tome:{n:'無名者之書',slot:'acc',r:2,str:10,agi:8,vit:8,hp:150,res:1},
 earring:{n:'兔王角飾',slot:'acc',r:2,agi:2,vit:2,hp:20},
 core:{n:'守門者之核',slot:'acc',r:2,str:4,vit:4,hp:40},
 crown:{n:'藤后之冠',slot:'acc',r:2,str:6,agi:4,hp:60,res:1}};
const EQUIV={sword0:{great:'great0',dagger:'dag0',bow:'bow0'},fang:{great:'g_fang',dagger:'d_fang',bow:'b_fang'},sword1:{great:'g_steel',dagger:'d_steel',bow:'b_steel'},
 sword_s:{great:'great_s',dagger:'dag_s',bow:'bow_s'},reed:{great:'g_reed',dagger:'d_reed',bow:'b_reed'},
 frost:{great:'g_frost',dagger:'d_frost',bow:'b_frost'},rune:{great:'g_rune',dagger:'d_rune',bow:'b_rune'},sun:{great:'g_sun',dagger:'d_sun',bow:'b_sun'},sting:{great:'g_sting',dagger:'d_sting',bow:'b_sting'},
 cog:{great:'g_cog',dagger:'d_cog',bow:'b_cog'},storm:{great:'g_storm',dagger:'d_storm',bow:'b_storm'},
 abyss:{great:'g_abyss',dagger:'d_abyss',bow:'b_abyss'},forge:{great:'g_forge',dagger:'d_forge',bow:'b_forge'}};
const SHOP=['sword_s','armor_s','ring_s'];
const POTION={n:'回復藥水',price:30,heal:70};
const GIFTS={flower:{n:'野花束',price:40},sweet:{n:'蜂蜜點心',price:25},tea:{n:'高山茶葉',price:35}};
const RAR=['#dfe6f2','#6fd3ff','#ffb347'],RN=['普通','稀有','傳說'];
const itemValue=it=>it.price||[60,180,500][it.r];
const UPRATE=[1,1,1,.85,.75,.65,.5,.4,.3,.2];

/* ---------- 怪物與 BOSS ---------- */
const FOES={
 rabbit:{n:'蹦蹦兔',hp:32,r:13,spd:165,dmg:5,xp:14,gold:[3,6],drops:['charm','fang']},
 slime:{n:'綠史萊姆',hp:48,r:15,spd:70,dmg:6,xp:16,gold:[3,7],drops:['ring_s','hide']},
 wolf:{n:'灰風狼',hp:60,r:16,spd:150,dmg:9,xp:26,gold:[6,12],drops:['fang','sword1','hide','charm','ring']},
 frog:{n:'毒沼蛙',hp:95,r:15,spd:95,dmg:12,xp:38,gold:[10,18],ranged:true,drops:['reed','toxring','charm']},
 crab:{n:'泥甲蟹',hp:170,r:20,spd:72,dmg:19,xp:50,gold:[14,24],armor:.35,drops:['shell','reed','ring']},
 snowwolf:{n:'霜牙狼',hp:240,r:17,spd:175,dmg:26,xp:90,gold:[24,40],drops:['frost','furcoat','frostring']},
 wisp:{n:'冰晶靈',hp:200,r:14,spd:80,dmg:24,xp:95,gold:[24,40],ranged:true,slow:1,shot:'#bfe8ff',drops:['frost','frostring']},
 golemling:{n:'遺跡魔像',hp:520,r:20,spd:65,dmg:38,xp:150,gold:[40,60],armor:.4,drops:['rune','runeplate']},
 archer:{n:'白骨弓兵',hp:300,r:14,spd:100,dmg:34,xp:140,gold:[38,56],ranged:true,shot:'#efe4c8',drops:['rune','runeplate','ring']},
 scorp:{n:'赤砂蠍',hp:480,r:18,spd:120,dmg:44,xp:210,gold:[60,90],psn:3,drops:['sun','sandscale']},
 vulture:{n:'斷崖禿鷹',hp:360,r:16,spd:210,dmg:40,xp:190,gold:[55,85],drops:['sun','charm']},
 page:{n:'書頁怪',hp:420,r:15,spd:90,dmg:46,xp:260,gold:[70,100],ranged:true,shot:'#f4ecd8',drops:['sting','inkrobe','quill']},
 ink:{n:'墨影',hp:560,r:16,spd:200,dmg:54,xp:290,gold:[75,110],drops:['inkrobe','quill']},
 gear:{n:'齒輪蟲',hp:620,r:15,spd:175,dmg:62,xp:330,gold:[90,130],drops:['cog','cogmail']},
 steam:{n:'蒸汽守衛',hp:760,r:18,spd:80,dmg:60,xp:360,gold:[95,140],ranged:true,armor:.3,shot:'#e0e0e0',drops:['cog','cogmail']},
 moth:{n:'鏡蝶',hp:680,r:15,spd:110,dmg:64,xp:390,gold:[100,150],ranged:true,slow:1,shot:'#e8c8ff',drops:['petal','storm']},
 thorn:{n:'荊棘人偶',hp:950,r:16,spd:120,dmg:72,xp:420,gold:[110,160],psn:3,drops:['petal']},
 hawk:{n:'雷鷹',hp:860,r:16,spd:235,dmg:80,xp:470,gold:[120,170],drops:['storm','stormplate']},
 knight:{n:'風暴騎士',hp:1400,r:18,spd:110,dmg:94,xp:540,gold:[140,200],armor:.35,drops:['storm','stormplate']},
 jelly:{n:'深海水母',hp:1300,r:16,spd:70,dmg:96,xp:600,gold:[150,210],ranged:true,slow:1,shot:'#a8e8ff',drops:['abyss','coral']},
 anchor:{n:'鏽錨亡靈',hp:1900,r:18,spd:100,dmg:110,xp:660,gold:[160,230],armor:.35,drops:['abyss','coral']},
 magma:{n:'熔岩史萊姆',hp:1800,r:17,spd:90,dmg:116,xp:720,gold:[170,240],psn:3,drops:['forge','magmaplate']},
 flame:{n:'火焰精',hp:1500,r:14,spd:120,dmg:112,xp:740,gold:[170,250],ranged:true,shot:'#ffaa44',drops:['forge','magmaplate']},
 pend:{n:'鐘擺守衛',hp:2600,r:20,spd:90,dmg:134,xp:850,gold:[190,270],armor:.4,drops:['forge','bellrobe']},
 crow:{n:'銅鴉',hp:1700,r:15,spd:245,dmg:124,xp:820,gold:[180,260],drops:['bellrobe','abyss']},
 kaz:{n:'銀狐 Kaz',hp:300,r:14,spd:190,dmg:16,xp:140,gold:[90,130],drops:['ring','charm']}};
const BOSSES={
 hornking:{n:'原野之主 · 角兔王',hp:380,r:30,xp:90,gold:120,drop:'earring',ai:'golem',dm:.5},
 golem:{n:'守門者 · 石冠巨像',hp:900,r:40,xp:220,gold:300,drop:'core',ai:'golem',dm:1},
 vine:{n:'霧沼之主 · 千觸藤后',hp:1700,r:48,xp:480,gold:650,drop:'crown',ai:'vine',dm:1,add:'frog'},
 whitewolf:{n:'雪原之主 · 白鬃巨狼',hp:2600,r:42,xp:900,gold:900,drop:'whitefang',ai:'golem',dm:1.5,sp:1.3},
 statue:{n:'遺跡之主 · 雙面石像',hp:3600,r:46,xp:1300,gold:1200,drop:'twinface',ai:'vine',dm:1.8,add:'golemling'},
 whale:{n:'港灣之主 · 巨鯨幽影',hp:16000,r:52,xp:6200,gold:4600,drop:'pearl',ai:'vine',dm:4.2,add:'jelly'},
 smithg:{n:'熔爐之主 · 鍛造巨人',hp:19000,r:48,xp:7200,gold:5200,drop:'ember',ai:'golem',dm:4.6,sp:1.3,psn:3},
 keeper:{n:'鐘樓之主 · 初代鐘守',hp:23000,r:46,xp:8800,gold:6000,drop:'bellheart',ai:'golem',dm:5,sp:1.55},
 puppet:{n:'工坊之主 · 發條巨偶',hp:9000,r:44,xp:3400,gold:2800,drop:'spring',ai:'golem',dm:2.9,sp:1.25},
 mtree:{n:'花園之主 · 記憶之樹',hp:11000,r:50,xp:4200,gold:3300,drop:'seed',ai:'vine',dm:3.3,add:'moth'},
 twins:{n:'迴廊之主 · 雷鳴雙騎',hp:13500,r:46,xp:5200,gold:4000,drop:'thunder',ai:'golem',dm:3.7,sp:1.5},
 librarian:{n:'書庫之主 · 無面司書',hp:6500,r:46,xp:2600,gold:2200,drop:'tome',ai:'vine',dm:2.3,add:'ink'},
 scorpq:{n:'赤砂之主 · 沙蠍女王',hp:4800,r:44,xp:1800,gold:1600,drop:'sting',ai:'golem',dm:2,sp:1.15,psn:3}};

/* ---------- 地圖 ---------- */
const GRASS={g:'#3c5a33',d:['#466a3b','#34502d','#527645','#2e4729'],fl:['rgba(240,220,150,.6)','rgba(220,170,200,.5)'],tree:['#1f381c','#2b5225','#3f7034'],path:'rgba(150,124,84,.55)',rock:'#77746c'};
const MEADOW={n:'新手原野',need:6,foes:['rabbit','rabbit','slime'],boss:'hornking',lv:1,
 pal:{g:'#4a6a38',d:['#56783f','#40602f','#62844b','#3a5630'],fl:['rgba(255,240,160,.7)','rgba(255,190,210,.6)'],tree:['#2a4a22','#386a2c','#4f8a3c'],path:'rgba(170,140,95,.55)',rock:'#86827a'}};
const FLOORS=[
 {n:'起始之鎮',town:true},
 {n:'灰風原野',need:8,foes:['wolf'],boss:'golem',lv:3,pal:GRASS},
 {n:'霧沼濕地',need:10,foes:['frog','frog','crab'],boss:'vine',lv:6,fog:true,
  pal:{g:'#38452f',d:['#435036','#303a28','#4b583a','#2a3324'],fl:['rgba(180,150,230,.5)','rgba(200,225,150,.4)'],tree:['#2a3023','#38412d','#525c3c'],path:'rgba(105,92,68,.6)',rock:'#66685e'}}
 ,{n:'霜牙雪原',need:10,foes:['snowwolf','snowwolf','wisp'],boss:'whitewolf',lv:10,snow:true,
  pal:{g:'#d9e2e8',d:['#c9d4dc','#e8eef2','#bccad4','#f2f6f8'],fl:['rgba(160,200,230,.6)','rgba(255,255,255,.8)'],tree:['#3a5a4e','#c9dce4','#f2f8fa'],path:'rgba(140,160,175,.45)',rock:'#8a98a4'}},
 {n:'沉眠遺跡',need:10,foes:['golemling','archer','archer'],boss:'statue',lv:14,rocky:true,
  pal:{g:'#5a6055',d:['#646a5e','#50564c','#6e7466','#484e44'],fl:['rgba(140,200,170,.5)','rgba(200,190,150,.4)'],tree:['#2e4030','#3e5640','#567a58'],path:'rgba(150,150,140,.5)',rock:'#7e7a70'}},
 {n:'赤砂斷崖',need:10,foes:['scorp','vulture','scorp'],boss:'scorpq',lv:18,sand:true,
  pal:{g:'#d2a86a',d:['#c89a5c','#dcb47a','#be9050','#e4c08a'],fl:['rgba(170,90,50,.5)','rgba(240,220,170,.6)'],tree:['#6a7a3a','#8a9a4a','#a8b860'],path:'rgba(160,110,60,.45)',rock:'#9a6a48'}},
 {n:'沉默書庫',need:10,foes:['page','page','ink'],boss:'librarian',lv:22,rocky:true,ink:true,
  pal:{g:'#3a3448',d:['#443c54','#322c40','#4c445e','#2a2438'],fl:['rgba(200,180,255,.45)','rgba(255,240,200,.35)'],tree:['#2a2a3a','#4a3a5a','#6a5a8a'],path:'rgba(180,160,120,.35)',rock:'#5a4a3a'}},
 {n:'鏽蝕工坊',need:10,foes:['gear','gear','steam'],boss:'puppet',lv:26,rocky:true,rust:true,
  pal:{g:'#5a4636',d:['#644e3c','#4e3c2e','#6e5642','#46362a'],fl:['rgba(255,170,80,.45)','rgba(200,200,200,.3)'],tree:['#3a3a3a','#5a4a3a','#7a6a4a'],path:'rgba(140,110,80,.5)',rock:'#7a5a3a'}},
 {n:'倒懸花園',need:10,foes:['moth','thorn','moth'],boss:'mtree',lv:30,garden:true,
  pal:{g:'#5a6a5a',d:['#647a62','#4e5e4e','#6e866a','#465646'],fl:['rgba(255,170,210,.7)','rgba(220,200,255,.6)'],tree:['#4a3a5a','#8a4a7a','#e08ab8'],path:'rgba(220,190,210,.35)',rock:'#8a8090'}},
 {n:'風暴迴廊',need:10,foes:['hawk','knight','hawk'],boss:'twins',lv:34,storm:true,rocky:true,
  pal:{g:'#3a4658',d:['#445266','#323e4e','#4c5a70','#2c3644'],fl:['rgba(160,200,255,.5)','rgba(255,240,150,.4)'],tree:['#24303e','#34465a','#4a6480'],path:'rgba(150,170,200,.35)',rock:'#5a6478'}},
 {n:'沉沒港灣',need:10,foes:['jelly','anchor','jelly'],boss:'whale',lv:38,fog:true,sea:true,
  pal:{g:'#3a5a62',d:['#44666e','#32505a','#4c7078','#2a4650'],fl:['rgba(180,240,255,.5)','rgba(255,250,220,.4)'],tree:['#2a4a4a','#3a6060','#5a8a80'],path:'rgba(200,190,160,.4)',rock:'#6a7a7a'}},
 {n:'熔爐心臟',need:10,foes:['magma','flame','magma'],boss:'smithg',lv:42,rocky:true,lava:true,
  pal:{g:'#3a2a26',d:['#44302a','#30221e','#4e3830','#281a16'],fl:['rgba(255,140,60,.55)','rgba(255,220,120,.4)'],tree:['#2a2020','#4a2a20','#7a3a20'],path:'rgba(200,90,40,.35)',rock:'#5a3a2e'}},
 {n:'寂靜鐘樓',need:10,foes:['pend','crow','crow'],boss:'keeper',lv:46,rocky:true,belfry:true,
  pal:{g:'#4a4436',d:['#544c3c','#403a2e','#5e5644','#383226'],fl:['rgba(255,220,140,.5)','rgba(240,240,255,.35)'],tree:['#2e2a22','#4a4230','#7a6a44'],path:'rgba(220,190,120,.35)',rock:'#6a604a'}}];
const MAXFLOOR=FLOORS.length-1;
const getFloor=id=>id===-2?MEADOW:FLOORS[id];

/* ---------- 人物 ---------- */
const COMP={
 rin:{n:'凜',cls:'sword',role:'劍士',d:'站在前排擋怪，血量最高。',cloak:'#a8324a',hair:'#2a2224',hs:2},
 mika:{n:'Mika',cls:'bow',role:'弓手',d:'保持距離射箭，傷害穩定。',cloak:'#4a6fd1',hair:'#e8b04a',hs:1},
 dou:{n:'豆花',cls:'heal',role:'治癒師',d:'幫血量最低的隊友補血。',cloak:'#e8e2d6',hair:'#c98a5a',hs:0}};
const MAXPARTY=2;
const NPCS={
 rin:{n:'凜',role:'劍士 · 隊友',c:'#a8324a',comp:true,like:'sweet'},
 mika:{n:'Mika',role:'弓手 · 隊友',c:'#4a6fd1',comp:true,like:'flower'},
 dou:{n:'豆花',role:'治癒師 · 隊友',c:'#e8e2d6',comp:true,like:'tea'},
 elder:{n:'艾德村長',role:'晨霧村村長',c:'#8a6a4a',like:'tea'},
 lia:{n:'莉亞',role:'冒險者公會櫃台',c:'#6b4a8f',like:'flower'},
 kaz:{n:'銀狐 Kaz',role:'獨行劍客',c:'#9aa3b5',like:'none'},
 tao:{n:'阿陶',role:'小攤販',c:'#7a8a3a',like:'sweet'},
 judge:{n:'鳴叔',role:'決鬥裁判',c:'#7a3f34',like:'tea'},
 gran:{n:'葛蘭',role:'老工程師',c:'#8a6a3a',like:'tea'},
 sel:{n:'白鴉 · 賽勒',role:'留守者首領',c:'#d8d8e0',like:'none'}};
const REL0={rin:0,mika:0,dou:0,elder:10,lia:0,kaz:0,gran:5,sel:-10};

const BOTNAMES=['阿哲','KaiTW','夜鴉','白麻糬','小海','Yuna_7','鐵蛋','Lumi','老王不在','星屑','Nori','綠茶','阿布','Sora99','蘿蔔糕','黑貓'];
const BOTCLOAK=['#8a5a2b','#3b6e8f','#6b4a8f','#2f7a4a','#9a3d3d','#5a5f6e','#b07a2a'];
const BOTHAIR=['#2a2224','#e8b04a','#c98a5a','#f0f0f0','#6a3a2a','#3a4a8a'];
const TOWNCHAT=['有人要組隊打第二層嗎？','糧倉又少了一半…','藥水記得多帶幾瓶','第一層 BOSS 衝過來要往旁邊滾','昨天那隊還沒回來','霧沼的青蛙會吐毒，超煩','剛剛 +6 爆了…','旅店休息會存檔喔','你也是被光拉上來的嗎？','今天也要活著回來','藤后的紅圈一定要躲','收灰狼皮甲，私訊','好想念地面的雨'];
const VILLAGECHAT=['原野的兔子其實滿兇的','村長人很好','我也是剛醒來…','北邊就是起始之鎮','先練到 3 級再出村吧','角兔王的衝撞要翻滾躲'];
const FIELDCHAT=['這邊有一群','小心紅色區域！','補一下血','這隻好硬','有金幣～','衝啊！','我先回城補給','幫我拉一下怪','好險'];
const WORLDCHAT=['徵第二層隊友，缺補','鐵匠 +7 成功了！！','有人在霧沼嗎','新手請問突刺怎麼放','藤后打了三次都倒…','剛升到 10 級','起始之鎮噴水池集合','狼牙短劍賣 150','糧食配給明天開始減半','有人看到我隊友嗎…'];
