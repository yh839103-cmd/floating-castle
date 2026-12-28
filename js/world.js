/* 百層浮城：地圖產生。WD 是目前所在的地圖。場景編號：-1 晨霧村、-2 新手原野、0 起始之鎮、1 以上是樓層。 */
let WD=null;

function makeField(id){
 const F=getFloor(id);reseed((id+5)*977+11);
 const size=2000,arena={x:1000,y:340,r:270},start={x:1000,y:1680};
 const trees=[],rocks=[],pools=[];
 for(let i=0;i<100;i++){const x=70+rnd()*1860,y=70+rnd()*1860;
  if(Math.hypot(x-arena.x,y-arena.y)<arena.r+110)continue;
  if(Math.abs(x-1000)<80&&y>arena.y)continue;
  if(Math.hypot(x-start.x,y-start.y)<170)continue;
  const v=rnd();
  if(F.fog&&v<.28)pools.push({x,y,rx:40+rnd()*60,ry:20+rnd()*26});
  else if(v<(F.rocky?.42:F.sand?.55:.75))trees.push({x,y,r:22+rnd()*14});
  else rocks.push({x,y,r:11+rnd()*10})}
 const pillars=[];for(let i=0;i<12;i++){if(i===3)continue;const a=i/12*TAU;pillars.push({x:arena.x+Math.cos(a)*(arena.r+20),y:arena.y+Math.sin(a)*(arena.r+20),r:17})}
 const nodes=fieldNodes(F,id);let lake=null;
 for(const pl of pools.slice(0,3))nodes.push({k:'fish',n:'釣魚',ft:'swamp',x:pl.x,y:pl.y-pl.ry-18,px:pl.x,py:pl.y});
 if(id===3){lake={x:1500,y:1280,r:205,ice:true,walk:true};nodes.push({k:'fish',n:'冰釣',ft:'snow',x:1470,y:1392,px:1492,py:1346})}
 else if(F.snow){lake={x:1480,y:1300,r:110,ice:true};nodes.push({k:'fish',n:'冰釣',ft:'snow',x:lake.x,y:lake.y-lake.r*.66-22,px:lake.x,py:lake.y-lake.r*.66+26})}
 const sol=trees.concat(rocks,pillars).filter(t=>!lake||Math.hypot(t.x-lake.x,t.y-lake.y)>lake.r+40);if(lake)sol.push(lake.walk?{x:1492,y:1346,r:17}:{x:lake.x,y:lake.y,r:lake.r*.66/.8});
 let chasm=null;
 if(id===-2){ // 新手原野北側是深谷，祭壇懸在雲海上，只能走石橋過去
  chasm={y:836,w:50};const ok=t=>t.y>875+t.r&&!(Math.abs(t.x-1000)<150&&t.y<960);for(const L of [trees,rocks])for(let i=L.length;i--;)if(!ok(L[i]))L.splice(i,1);
  for(let i=sol.length;i--;)if(!pillars.includes(sol[i])&&!ok(sol[i]))sol.splice(i,1);for(const n of nodes)if(n.y<880)n.y=880+(n.y%60);
  sol.push({x:890,y:862,r:34},{x:1110,y:862,r:34})}
 let deco=null;
 if(id===1){ // 灰風原野：營地與遺跡陳設（3D 場景用，也有碰撞）
  deco=[{k:'tent',x:470,y:1120,a:.5,r:38},{k:'tent',x:640,y:1090,a:-.6,r:38},{k:'fire',x:560,y:1140,a:0,r:14},{k:'log',x:500,y:1190,a:.5,r:14},{k:'log',x:622,y:1186,a:-.5,r:14},{k:'arch',x:1480,y:1420,a:.4,r:0},{k:'tower',x:1640,y:1010,a:0,r:62},{k:'arch',x:400,y:820,a:-.7,r:0}];
  const bz=[];for(let i=0;i<=24;i++){const k=i/24,q=1-k;bz.push([q*q*q*1000+3*q*q*k*820+3*q*k*k*1180+k*k*k*1000,q*q*q*1760+3*q*q*k*1320+3*q*k*k*960+k*k*k*610])}
  const near=t=>(t.y<230&&Math.abs(t.x-1000)<430)||(((t.x*7+t.y*13)|0)%5<2&&t.y>640)||bz.some(q=>Math.hypot(t.x-q[0],t.y-q[1])<95+t.r)||deco.some(d=>Math.hypot(t.x-d.x,t.y-d.y)<(d.k==='arch'?95:75+d.r));for(const L of [trees,rocks])for(let i=L.length;i--;)if(near(L[i]))L.splice(i,1);for(let i=sol.length;i--;)if(!pillars.includes(sol[i])&&near(sol[i]))sol.splice(i,1);
  for(const d of deco)if(d.r)sol.push({x:d.x,y:d.y,r:d.r});for(const d of deco)if(d.k==='arch')for(const s of [-1,1])sol.push({x:d.x+Math.cos(d.a)*58*s,y:d.y-Math.sin(d.a)*58*s,r:20})}
 if(id===2){ // 霧沼濕地：高腳藥草屋、巨根拱門、沉沒的石像
  deco=[{k:'hut',x:560,y:1140,a:.35,r:78},{k:'arch2',x:1048,y:908,a:0,r:0},{k:'idol',x:1505,y:1455,a:0,r:66}];
  const bz=[];for(let i=0;i<=24;i++){const k=i/24,q=1-k;bz.push([q*q*q*1000+3*q*q*k*820+3*q*k*k*1180+k*k*k*1000,q*q*q*1760+3*q*q*k*1320+3*q*k*k*960+k*k*k*610]);bz.push([q*q*945+2*q*k*760+k*k*600,q*q*1330+2*q*k*1260+k*k*1215],[q*q*1060+2*q*k*1300+k*k*1480,q*q*1130+2*q*k*1240+k*k*1420])}
  const near=t=>(t.y<240&&Math.abs(t.x-1000)<330)||bz.some(q=>Math.hypot(t.x-q[0],t.y-q[1])<78+t.r)||deco.some(d=>Math.hypot(t.x-d.x,t.y-d.y)<110+t.r);for(const L of [trees,rocks])for(let i=L.length;i--;)if(near(L[i]))L.splice(i,1);for(let i=sol.length;i--;)if(!pillars.includes(sol[i])&&near(sol[i]))sol.splice(i,1);
  for(const d of deco)if(d.r)sol.push({x:d.x,y:d.y,r:d.r});sol.push({x:950,y:908,r:24},{x:1146,y:908,r:24})}
 if(id===3){ // 霜牙雪原：獵人小屋、冰拱、冰湖上的巨獸骨
  deco=[{k:'cabin',x:560,y:1110,a:.3,r:88},{k:'arch3',x:1048,y:908,a:0,r:0},{k:'ribs',x:1585,y:1215,a:.5,r:0}];
  const bz=[];for(let i=0;i<=24;i++){const k=i/24,q=1-k;bz.push([q*q*q*1000+3*q*q*k*820+3*q*k*k*1180+k*k*k*1000,q*q*q*1760+3*q*q*k*1320+3*q*k*k*960+k*k*k*610]);bz.push([q*q*945+2*q*k*760+k*k*600,q*q*1330+2*q*k*1260+k*k*1215],[q*q*1060+2*q*k*1300+k*k*1480,q*q*1130+2*q*k*1240+k*k*1420])}
  const near=t=>(t.y<250&&Math.abs(t.x-1000)<420)||bz.some(q=>Math.hypot(t.x-q[0],t.y-q[1])<78+t.r)||deco.some(d=>Math.hypot(t.x-d.x,t.y-d.y)<(d.k==='cabin'?175:110)+t.r)||Math.hypot(t.x-lake.x,t.y-lake.y)<lake.r+46;for(const L of [trees,rocks])for(let i=L.length;i--;)if(near(L[i]))L.splice(i,1);for(let i=sol.length;i--;)if(!pillars.includes(sol[i])&&sol[i].r!==17&&near(sol[i]))sol.splice(i,1);
  for(const n of nodes)if(n.k!=='fish'&&Math.hypot(n.x-lake.x,n.y-lake.y)<lake.r+20){n.x=lake.x-lake.r-60;n.y=lake.y+(n.y%80)}
  for(const d of deco)if(d.r)sol.push({x:d.x,y:d.y,r:d.r});sol.push({x:950,y:908,r:24},{x:1146,y:908,r:24});for(const s of [-1,1])sol.push({x:1585+s*42,y:1215-s*30,r:20})}
 return {kind:'field',fi:id,home:id===-2?-1:0,chasm,deco,F,size,arena,start,trees:trees.filter(t=>!lake||Math.hypot(t.x-lake.x,t.y-lake.y)>lake.r+40),rocks,pools,pillars,bld:[],acts:[],nodes,lake,
  solids:sol,pat:makePattern(F.pal),pal:F.pal}}

function edgeTrees(size,gaps,n){const trees=[];
 for(let i=0;i<n;i++){const e=rnd()*4|0,t=rnd()*size;const x=e===0?30+rnd()*50:e===1?size-30-rnd()*50:t,y=e===2?30+rnd()*50:e===3?size-30-rnd()*50:t;
  if(gaps.some(g=>Math.abs(x-g.x)<120&&Math.abs(y-g.y)<160))continue;trees.push({x,y,r:22+rnd()*12})}return trees}

function makeTown(){
 reseed(4242);
 const size=1300,start={x:650,y:1000};
 const bld=[
  {k:'inn',n:'旅店',x:150,y:150,w:250,h:160,roof:'#3f7a5a',wall:'#d8c9a8'},
  {k:'shop',n:'道具店',x:140,y:560,w:230,h:150,roof:'#b0563a',wall:'#e0d2b4'},
  {k:'smith',n:'鐵匠鋪',x:930,y:560,w:230,h:150,roof:'#4d5260',wall:'#b9b2a6'},
  {k:'hall',n:'冒險者公會',x:900,y:150,w:260,h:160,roof:'#6b4a8f',wall:'#d6cfc0'}];
 const gate={x:650,y:170,r:70},fountain={x:650,y:620,r:70};
 const acts=bld.filter(b=>b.k!=='hall').map(b=>({k:b.k,n:b.n,x:b.x+b.w/2,y:b.y+b.h+26}));
 acts.push({k:'gate',n:'迷宮之門',x:gate.x,y:gate.y+90});
 acts.push({k:'guild',n:'莉亞',x:1030,y:338,npc:'lia'});
 acts.push({k:'board',n:'公會告示板',x:1195,y:420});
 acts.push({k:'road_v',n:'往晨霧村',x:650,y:1255});
 acts.push({k:'fish',n:'噴水池釣魚',x:560,y:690,ft:'fountain',px:620,py:640});
 const trees=edgeTrees(size,[{x:650,y:size}],46);
 const solids=bld.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,rect:true})).concat([{x:fountain.x,y:fountain.y,r:fountain.r/.8},{x:gate.x,y:gate.y-10,r:40}],trees);
 /* 廣場陳設：3D 場景用，也有碰撞 */
 const props=[...[.45,1.05,2.09,2.69,3.6,5.82].map(a=>({k:'bench',x:650+Math.cos(a)*188,y:620+Math.sin(a)*188,a:-a-Math.PI/2,r:20})),{k:'stall',x:455,y:755,a:0,c:'#b8433a',r:30},{k:'stall',x:850,y:800,a:0,c:'#3a6ab0',r:30},{k:'stall',x:470,y:440,a:0,c:'#3f8a54',r:30},...[[540,300],[760,300],[520,1010],[780,1010]].map(([x,y])=>({k:'bed',x,y,a:0,r:26}))];
 const lamps=[[555,400],[745,400],[555,880],[745,880],[555,1130],[745,1130],[420,360],[420,740],[890,740],[890,460],[200,480],[1100,500]];
 for(const o of props)solids.push({x:o.x,y:o.y,r:o.r});for(const [x,y] of lamps)solids.push({x,y,r:7});for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;solids.push({x:650+Math.cos(a)*260,y:620+Math.sin(a)*260,r:7})}
 return {kind:'town',fi:0,home:0,size,start,bld,gate,fountain,props,lamps,acts,trees,rocks:[],pools:[],pillars:[],solids,pat:makeCobble(),grass:makePattern(GRASS)}}

function makeVillage(){
 reseed(777);
 const size=1100,start={x:550,y:620};
 const bld=[
  {k:'elderh',n:'村長家',x:120,y:150,w:230,h:150,roof:'#7a5a3a',wall:'#e0d2b4'},
  {k:'shop',n:'雜貨鋪',x:760,y:150,w:210,h:140,roof:'#b0563a',wall:'#e0d2b4'},
  {k:'home',n:'你的小屋',x:130,y:650,w:200,h:140,roof:'#3f6a8a',wall:'#d8c9a8'}];
 const pond={x:850,y:880,r:95};
 const well={x:550,y:430,r:40};
 const acts=[
  {k:'elder',n:'艾德村長',x:235,y:336,npc:'elder'},
  {k:'shop',n:'雜貨鋪',x:865,y:316},
  {k:'home',n:'進小屋',x:230,y:816},
  {k:'fish',n:'釣魚',x:850,y:790,ft:'village',px:850,py:870},
  {k:'plot',i:0,n:'菜園',x:400,y:700},{k:'plot',i:1,n:'菜園',x:470,y:700},{k:'plot',i:2,n:'菜園',x:400,y:770},{k:'plot',i:3,n:'菜園',x:470,y:770},
  {k:'road_n',n:'往起始之鎮',x:550,y:70},
  {k:'road_s',n:'往新手原野',x:550,y:1040}];
 const trees=edgeTrees(size,[{x:550,y:0},{x:550,y:size}],40);
 const solids=bld.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,rect:true})).concat([{x:well.x,y:well.y,r:well.r/.8},{x:pond.x,y:pond.y+8,r:pond.r*.72/.8}],trees.filter(t=>Math.hypot(t.x-pond.x,t.y-pond.y)>pond.r+30));
 return {kind:'town',village:true,fi:-1,home:-1,size,start,bld,well,pond,acts,trees,rocks:[],pools:[],pillars:[],solids,pat:makePattern(GRASS)}}

function moveC(e,dx,dy){e.x+=dx;e.y+=dy;
 for(const s of WD.solids){
  if(s.rect){const cx=clamp(e.x,s.x,s.x+s.w),cy=clamp(e.y,s.y,s.y+s.h),ddx=e.x-cx,ddy=e.y-cy,d=Math.hypot(ddx,ddy);
   if(d<e.r){if(d>0){e.x=cx+ddx/d*e.r;e.y=cy+ddy/d*e.r}else{e.y=s.y+s.h+e.r}}continue}
  const m=e.r+s.r*.8,ddx=e.x-s.x,ddy=e.y-s.y,d=Math.hypot(ddx,ddy);if(d<m&&d>0){e.x=s.x+ddx/d*m;e.y=s.y+ddy/d*m}}
 e.x=clamp(e.x,40,WD.size-40);e.y=clamp(e.y,40,WD.size-40);if(WD.chasm)onLand(e)}
/* 深谷：站在陸地、石橋或祭壇以外時，拉回最近的可走處 */
function onLand(e){const c=WD.chasm,A=WD.arena,d=Math.hypot(e.x-A.x,e.y-A.y),R=A.r+8;if(e.y>=c.y||d<=R||(e.y>A.y&&Math.abs(e.x-A.x)<=c.w))return;
 const o=[[e.x,c.y],[A.x+(e.x-A.x)/d*R,A.y+(e.y-A.y)/d*R],[clamp(e.x,A.x-c.w,A.x+c.w),clamp(e.y,A.y,c.y)]].sort((a,b)=>Math.hypot(a[0]-e.x,a[1]-e.y)-Math.hypot(b[0]-e.x,b[1]-e.y))[0];e.x=o[0];e.y=o[1]}
