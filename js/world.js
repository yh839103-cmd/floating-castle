/* 百層浮城：地圖產生。WD 是目前所在的地圖。 */
let WD=null;

function makeField(fi){
 const F=FLOORS[fi];reseed(fi*977+11);
 const size=2000,arena={x:1000,y:340,r:270},start={x:1000,y:1680};
 const trees=[],rocks=[],pools=[];
 for(let i=0;i<100;i++){const x=70+rnd()*1860,y=70+rnd()*1860;
  if(Math.hypot(x-arena.x,y-arena.y)<arena.r+110)continue;
  if(Math.abs(x-1000)<80&&y>arena.y)continue;
  if(Math.hypot(x-start.x,y-start.y)<170)continue;
  const v=rnd();
  if(F.fog&&v<.28)pools.push({x,y,rx:40+rnd()*60,ry:20+rnd()*26});
  else if(v<.75)trees.push({x,y,r:22+rnd()*14});
  else rocks.push({x,y,r:11+rnd()*10})}
 const pillars=[];for(let i=0;i<12;i++){if(i===3)continue;const a=i/12*TAU;pillars.push({x:arena.x+Math.cos(a)*(arena.r+20),y:arena.y+Math.sin(a)*(arena.r+20),r:17})}
 return {kind:'field',fi,F,size,arena,start,trees,rocks,pools,pillars,bld:[],acts:[],
  solids:trees.concat(rocks,pillars),pat:makePattern(F.pal),pal:F.pal}}

function makeTown(){
 reseed(4242);
 const size=1300,start={x:650,y:1000};
 const bld=[
  {k:'inn',n:'旅店',x:150,y:150,w:250,h:160,roof:'#3f7a5a',wall:'#d8c9a8'},
  {k:'shop',n:'道具店',x:140,y:560,w:230,h:150,roof:'#b0563a',wall:'#e0d2b4'},
  {k:'smith',n:'鐵匠鋪',x:930,y:560,w:230,h:150,roof:'#4d5260',wall:'#b9b2a6'},
  {k:'hall',n:'冒險者公會',x:900,y:150,w:260,h:160,roof:'#6b4a8f',wall:'#d6cfc0'}];
 const gate={x:650,y:170,r:70};
 const fountain={x:650,y:620,r:70};
 const acts=bld.filter(b=>b.k!=='hall').map(b=>({k:b.k,n:b.n,x:b.x+b.w/2,y:b.y+b.h+26}));
 acts.push({k:'gate',n:'迷宮之門',x:gate.x,y:gate.y+90});
 acts.push({k:'board',n:'公會告示板',x:1030,y:340});
 const trees=[];
 for(let i=0;i<46;i++){const e=rnd()*4|0,t=rnd()*size;const x=e===0?30+rnd()*50:e===1?size-30-rnd()*50:t,y=e===2?30+rnd()*50:e===3?size-30-rnd()*50:t;
  if(Math.abs(x-650)<120&&y>size-150)continue;trees.push({x,y,r:22+rnd()*12})}
 const solids=bld.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,rect:true})).concat([{x:fountain.x,y:fountain.y,r:fountain.r/.8},{x:gate.x,y:gate.y-10,r:40}],trees);
 return {kind:'town',fi:0,size,start,bld,gate,fountain,acts,trees,rocks:[],pools:[],pillars:[],solids,pat:makeCobble()}}

function moveC(e,dx,dy){e.x+=dx;e.y+=dy;
 for(const s of WD.solids){
  if(s.rect){const cx=clamp(e.x,s.x,s.x+s.w),cy=clamp(e.y,s.y,s.y+s.h),ddx=e.x-cx,ddy=e.y-cy,d=Math.hypot(ddx,ddy);
   if(d<e.r){if(d>0){e.x=cx+ddx/d*e.r;e.y=cy+ddy/d*e.r}else{e.y=s.y+s.h+e.r}}continue}
  const m=e.r+s.r*.8,ddx=e.x-s.x,ddy=e.y-s.y,d=Math.hypot(ddx,ddy);if(d<m&&d>0){e.x=s.x+ddx/d*m;e.y=s.y+ddy/d*m}}
 e.x=clamp(e.x,40,WD.size-40);e.y=clamp(e.y,40,WD.size-40)}
