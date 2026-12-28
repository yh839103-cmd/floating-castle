/* 百層浮城：繪圖、HUD 與選單 */
const cam={x:0,y:0};

/* ---------- 場景物件 ---------- */
function drawTree(t){const c=WD.pal?WD.pal.tree:FLOORS[1].pal.tree;ctx.fillStyle='rgba(0,0,0,.28)';ell(t.x+7,t.y+8,t.r*1.05,t.r*.5);ctx.fillStyle='#4a3424';ctx.fillRect(t.x-4,t.y-6,8,12);
 circ(t.x,t.y-14,t.r,c[0]);circ(t.x-t.r*.25,t.y-18-t.r*.12,t.r*.72,c[1]);circ(t.x-t.r*.42,t.y-22-t.r*.3,t.r*.32,c[2])}
function drawRock(t){ctx.fillStyle='rgba(0,0,0,.25)';ell(t.x+4,t.y+5,t.r*1.1,t.r*.55);ctx.fillStyle=WD.pal.rock;ell(t.x,t.y,t.r*1.1,t.r*.8);ctx.fillStyle='rgba(255,255,255,.18)';ell(t.x-t.r*.3,t.y-t.r*.25,t.r*.5,t.r*.3)}
function drawPillar(t){ctx.fillStyle='rgba(0,0,0,.3)';ell(t.x+5,t.y+8,20,9);ctx.fillStyle='#5f5c66';ctx.fillRect(t.x-14,t.y-46,28,52);ctx.fillStyle='#7c7985';ctx.fillRect(t.x-17,t.y-52,34,9);
 ctx.fillStyle=S.gate?'#5fe0d0':'#b04848';ctx.fillRect(t.x-3,t.y-34,6,14)}
function drawBuilding(b){
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(b.x+10,b.y+14,b.w,b.h);
 ctx.fillStyle=b.wall;ctx.fillRect(b.x,b.y+b.h*.42,b.w,b.h*.58);
 ctx.fillStyle=b.roof;ctx.beginPath();ctx.moveTo(b.x-12,b.y+b.h*.46);ctx.lineTo(b.x+18,b.y);ctx.lineTo(b.x+b.w-18,b.y);ctx.lineTo(b.x+b.w+12,b.y+b.h*.46);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.18)';for(let i=1;i<5;i++)ctx.fillRect(b.x+i*b.w/5,b.y+4,3,b.h*.4);
 ctx.fillStyle='#4a3424';ctx.fillRect(b.x+b.w/2-18,b.y+b.h-42,36,42);
 ctx.fillStyle='#f2d27a';ctx.fillRect(b.x+26,b.y+b.h*.58,26,20);ctx.fillRect(b.x+b.w-52,b.y+b.h*.58,26,20);
 ctx.font=`900 17px ${FONT}`;ctx.textAlign='center';const tw=ctx.measureText(b.n).width+22;
 ctx.fillStyle='#2b2016';ctx.fillRect(b.x+b.w/2-tw/2,b.y+b.h*.3,tw,26);ctx.fillStyle='#f2c66d';ctx.fillText(b.n,b.x+b.w/2,b.y+b.h*.3+19)}
function drawGate(g){ctx.fillStyle='rgba(0,0,0,.3)';ell(g.x+6,g.y+30,80,22);
 ctx.fillStyle='#4e4b55';ctx.beginPath();ctx.arc(g.x,g.y,g.r,Math.PI,0);ctx.lineTo(g.x+g.r,g.y+40);ctx.lineTo(g.x+g.r-22,g.y+40);ctx.arc(g.x,g.y,g.r-22,0,Math.PI,true);ctx.lineTo(g.x-g.r+22,g.y+40);ctx.lineTo(g.x-g.r,g.y+40);ctx.closePath();ctx.fill();
 const gr=ctx.createRadialGradient(g.x,g.y+10,4,g.x,g.y+10,g.r-22);gr.addColorStop(0,'#e8fffb');gr.addColorStop(.5,'rgba(95,224,208,.8)');gr.addColorStop(1,'rgba(40,90,140,.6)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(g.x,g.y,g.r-22,Math.PI,0);ctx.lineTo(g.x+g.r-22,g.y+40);ctx.lineTo(g.x-g.r+22,g.y+40);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(g.x,g.y+12,10+((S.t*20+i*14)%40),0,TAU);ctx.stroke()}}
function drawFountain(f){circ(f.x,f.y,f.r,'#8a857c');circ(f.x,f.y,f.r-10,'#3f7fa8');ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2;
 for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(f.x,f.y,(S.t*18+i*25)%(f.r-12),0,TAU);ctx.stroke()}circ(f.x,f.y,16,'#a8a296');circ(f.x,f.y-4,7,'#bfe8ff')}
function drawBoard(a){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(a.x-24,a.y-6,54,10);ctx.fillStyle='#5a3d26';ctx.fillRect(a.x-4,a.y-30,8,30);ctx.fillStyle='#8a6440';ctx.fillRect(a.x-28,a.y-58,56,34);
 ctx.fillStyle='#efe4c8';ctx.fillRect(a.x-22,a.y-53,20,14);ctx.fillRect(a.x+2,a.y-50,18,18)}

/* ---------- 角色 ---------- */
function drawHuman(o,cloak,hair,weapon,hs){
 ctx.save();ctx.translate(o.x,o.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,11,15,6);
 const f=o.face,wob=o.moving?Math.sin(S.t*14+o.x)*3:Math.sin(S.t*3);
 if(o.act==='roll'){ctx.rotate(S.t*20);circ(0,0,12,cloak);circ(0,0,7,'#e6e9ee');ctx.restore();return}
 ctx.save();ctx.rotate(f);ctx.fillStyle=cloak;ctx.beginPath();ctx.moveTo(4,-12);ctx.lineTo(-22,-9+wob);ctx.lineTo(-25,9-wob);ctx.lineTo(4,12);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(-20,-2,14,4);ctx.restore();
 const hx=Math.cos(f+1.2)*10,hy=Math.sin(f+1.2)*10;ctx.lineCap='round';
 if(weapon==='great'){const sa=o.swing!=null?o.swing:f+1.1,len=o.act?54:46;
  if(o.act){ctx.strokeStyle='rgba(255,190,140,.45)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+Math.cos(sa)*len,hy+Math.sin(sa)*len);ctx.stroke()}
  ctx.strokeStyle='#cfd8e2';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(hx+Math.cos(sa)*8,hy+Math.sin(sa)*8);ctx.lineTo(hx+Math.cos(sa)*len,hy+Math.sin(sa)*len);ctx.stroke();
  ctx.strokeStyle='#7a5a3a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(hx+Math.cos(sa+1.57)*8,hy+Math.sin(sa+1.57)*8);ctx.lineTo(hx-Math.cos(sa+1.57)*8,hy-Math.sin(sa+1.57)*8);ctx.stroke()}
 else if(weapon==='dagger'){for(const sd of [1.2,-1.2]){const bx=Math.cos(f+sd)*10,by=Math.sin(f+sd)*10,sa=o.act?(o.swing!=null?o.swing:f)+sd*.3:f+sd*.6;
   ctx.strokeStyle='#e9f6ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(sa)*20,by+Math.sin(sa)*20);ctx.stroke()}}
 else if(weapon==='sword'){const sa=o.swing!=null?o.swing:f+.95,len=o.act?40:32;
  if(o.act){ctx.strokeStyle='rgba(143,247,234,.5)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+Math.cos(sa)*len,hy+Math.sin(sa)*len);ctx.stroke()}
  ctx.strokeStyle='#e9f6ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx+Math.cos(sa)*6,hy+Math.sin(sa)*6);ctx.lineTo(hx+Math.cos(sa)*len,hy+Math.sin(sa)*len);ctx.stroke();
  ctx.strokeStyle='#c9a24a';ctx.beginPath();ctx.moveTo(hx+Math.cos(sa+1.57)*6,hy+Math.sin(sa+1.57)*6);ctx.lineTo(hx-Math.cos(sa+1.57)*6,hy-Math.sin(sa+1.57)*6);ctx.stroke()}
 else if(weapon==='bow'){ctx.strokeStyle='#8a5a2b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(Math.cos(f)*10,Math.sin(f)*10,15,f-1.2,f+1.2);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Math.cos(f)*10+Math.cos(f-1.2)*15,Math.sin(f)*10+Math.sin(f-1.2)*15);ctx.lineTo(Math.cos(f)*(o.swT>0?2:8),Math.sin(f)*(o.swT>0?2:8));ctx.lineTo(Math.cos(f)*10+Math.cos(f+1.2)*15,Math.sin(f)*10+Math.sin(f+1.2)*15);ctx.stroke()}
 else{ctx.strokeStyle='#d8c08a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+Math.cos(f)*30,hy+Math.sin(f)*30);ctx.stroke();circ(hx+Math.cos(f)*32,hy+Math.sin(f)*32,5,o.swT>0?'#ffffff':'#8affc0')}
 circ(0,0,11.5,o.flash>0?'#ffffff':'#d9dee6');ctx.strokeStyle='#1b2733';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=cloak;ctx.save();ctx.rotate(f);ctx.fillRect(-2,-9,5,18);ctx.restore();
 const hx2=Math.cos(f)*3,hy2=Math.sin(f)*3-3;circ(hx2,hy2,8,'#e8c4a0');
 ctx.save();ctx.translate(hx2,hy2);ctx.rotate(f);ctx.fillStyle=hair;
 if(hs===1){ctx.beginPath();ctx.ellipse(-8,0,9,9.5,0,0,TAU);ctx.fill()}
 else if(hs===2){circ(-11,0,4.5,hair);ctx.beginPath();ctx.moveTo(-13,-2);ctx.lineTo(-22+Math.sin(S.t*6)*2,0);ctx.lineTo(-13,2);ctx.fill();ctx.fillStyle=hair}
 else if(hs===3){for(let i=0;i<5;i++){const a=Math.PI*.55+i*Math.PI*.22;ctx.beginPath();ctx.moveTo(Math.cos(a-.25)*7,Math.sin(a-.25)*7);ctx.lineTo(Math.cos(a)*13,Math.sin(a)*13);ctx.lineTo(Math.cos(a+.25)*7,Math.sin(a+.25)*7);ctx.fill()}}
 ctx.beginPath();ctx.arc(0,0,8.6,Math.PI*.35,Math.PI*1.65);ctx.fill();ctx.restore();
 ctx.restore()}
function drawPlayer(){if(S.mode==='dead')return;
 if(p.rage>0){ctx.globalAlpha=.35+Math.sin(S.t*12)*.15;circ(p.x,p.y,24,'#ff6a3a');ctx.globalAlpha=1}
 if(p.act==='block'){ctx.strokeStyle=p.actD-p.actT<.22?'#ffe27a':'rgba(200,230,255,.8)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,22,p.face-1,p.face+1);ctx.stroke()}
 if(p.inv>0&&p.act!=='roll'&&p.act!=='block'&&Math.floor(S.t*20)%2)ctx.globalAlpha=.45;
 drawHuman(p,p.look.cloak,p.look.hc,p.cls,p.look.hs);ctx.globalAlpha=1;
 const tt=titleText();if(tt){ctx.textAlign='center';ctx.font=`700 11px ${FONT}`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText('【'+tt+'】',p.x,p.y-30);ctx.fillStyle='#ffd36b';ctx.fillText('【'+tt+'】',p.x,p.y-30)}
 if(p.venom>0)for(let i=0;i<2;i++)circ(p.x+Math.cos(p.face+(i?1.2:-1.2))*22,p.y+Math.sin(p.face+(i?1.2:-1.2))*22,3,'#b46cff');
 if(p.poison>0){ctx.fillStyle='rgba(197,140,255,.8)';for(let i=0;i<3;i++)circ(p.x-8+i*8,p.y-26-((S.t*30+i*7)%14),2.5,'rgba(197,140,255,.8)')}}
function drawBot(b){
 drawHuman(b,b.cloak,b.hair,b.cls,b.hs);
 ctx.textAlign='center';ctx.font=`700 12px ${FONT}`;const tag=(b.party?'':'Lv'+b.lv+' ')+b.name;
 ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(tag,b.x,b.y-30);ctx.fillStyle=b.party?'#7dffb0':'#cfe0ff';ctx.fillText(tag,b.x,b.y-30);
 if(WD.kind==='field'&&b.hp<b.max)bar(b.x-16,b.y-26,32,3,b.hp/b.max,b.party?'#58e07a':'#7db8ff');
 if(b.bubble){ctx.font=`700 13px ${FONT}`;const w=Math.min(220,ctx.measureText(b.bubble.s).width+16),y=b.y-62;ctx.globalAlpha=Math.min(1,b.bubble.t*2);
  ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(b.x-w/2,y,w,22);ctx.beginPath();ctx.moveTo(b.x-5,y+22);ctx.lineTo(b.x+5,y+22);ctx.lineTo(b.x,y+28);ctx.fill();
  ctx.fillStyle='#1a2236';ctx.fillText(b.bubble.s,b.x,y+16,w-10);ctx.globalAlpha=1}}

/* ---------- 怪物 ---------- */
function foeMark(e){ctx.fillStyle='#ff5d5d';ctx.beginPath();ctx.moveTo(e.x-5,e.y-e.r-18);ctx.lineTo(e.x+5,e.y-e.r-18);ctx.lineTo(e.x,e.y-e.r-12);ctx.fill();
 if(e.hp<e.max)bar(e.x-18,e.y-e.r-10,36,4,e.hp/e.max,hpCol(e.hp/e.max))}
function drawWolf(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.28)';ell(0,10,20,6);
 ctx.rotate(e.face);const run=Math.sin(S.t*16+e.x)*3,fl=e.flash>0;
 ctx.fillStyle='#5d6270';ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-30,-4+run);ctx.lineTo(-28,3+run);ctx.closePath();ctx.fill();
 ctx.fillStyle=fl?'#fff':'#8a8f9c';ell(-2,0,20,11);ctx.fillStyle=fl?'#fff':'#6b707d';ell(-4,0,15,5);
 circ(15,0,9,fl?'#fff':'#9aa0ad');ctx.fillStyle='#6b707d';ctx.beginPath();ctx.moveTo(12,-7);ctx.lineTo(9,-14);ctx.lineTo(17,-8);ctx.fill();ctx.beginPath();ctx.moveTo(12,7);ctx.lineTo(9,14);ctx.lineTo(17,8);ctx.fill();
 ctx.fillStyle='#4a4f5a';ell(23,0,5,4);circ(17,-4,2,'#ffd34d');circ(17,4,2,'#ffd34d');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(-2,0,24,14,0,0,TAU);ctx.stroke()}
 ctx.restore();foeMark(e)}
function drawFrog(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.28)';ell(0,9,17,6);ctx.rotate(e.face);const fl=e.flash>0,hop=e.moving?Math.abs(Math.sin(S.t*8))*3:0;
 ctx.fillStyle=fl?'#fff':'#4d7a34';ell(-6,-11,7,4);ell(-6,11,7,4);
 ctx.fillStyle=fl?'#fff':'#5f9a3c';ell(0,0,17+hop,14);ctx.fillStyle=fl?'#fff':'#a4c76a';ell(3,0,10,9);
 ctx.fillStyle='#8a4fc0';circ(-7,-5,3,'#8a4fc0');circ(-9,5,2.5,'#8a4fc0');circ(-2,8,2,'#8a4fc0');
 circ(8,-8,5,'#f0f0d8');circ(8,8,5,'#f0f0d8');circ(10,-8,2.4,'#111');circ(10,8,2.4,'#111');
 if(e.st==='wind'){circ(15,0,6+Math.sin(S.t*30)*2,'rgba(180,108,255,.9)')}
 ctx.restore();foeMark(e)}
function drawCrab(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,10,24,8);ctx.rotate(e.face);const fl=e.flash>0,w=Math.sin(S.t*12+e.x)*3;
 ctx.strokeStyle='#5a3a22';ctx.lineWidth=3;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*7,-14);ctx.lineTo(i*9-4,-26+w);ctx.moveTo(i*7,14);ctx.lineTo(i*9-4,26-w);ctx.stroke()}
 const cl=e.st==='wind'?6:0;circ(22+cl,-12,8,fl?'#fff':'#a8603a');circ(22+cl,12,8,fl?'#fff':'#a8603a');
 ctx.fillStyle=fl?'#fff':'#8a5a3a';ell(0,0,20,18);ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-4,0,6+i*5,-1,1);ctx.stroke()}
 circ(16,-5,2.5,'#111');circ(16,5,2.5,'#111');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,26,24,0,0,TAU);ctx.stroke()}
 ctx.restore();foeMark(e)}
function drawRabbit(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.25)';ell(0,8,14,5);ctx.rotate(e.face);const fl=e.flash>0,hop=Math.abs(Math.sin(S.t*10+e.x))*3;
 ctx.fillStyle=fl?'#fff':'#e8dccb';ell(-2,0,13+hop,10);circ(-14,0,5,'#fff');circ(9,0,8,fl?'#fff':'#f0e6d6');
 ctx.fillStyle=fl?'#fff':'#e8dccb';ctx.beginPath();ctx.ellipse(4,-8,11,3.5,-.5,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(4,8,11,3.5,.5,0,TAU);ctx.fill();
 ctx.fillStyle='#e89aa8';ctx.beginPath();ctx.ellipse(4,-8,7,1.6,-.5,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(4,8,7,1.6,.5,0,TAU);ctx.fill();
 circ(13,-3,1.8,'#c0303a');circ(13,3,1.8,'#c0303a');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,19,15,0,0,TAU);ctx.stroke()}ctx.restore();foeMark(e)}
function drawSlime(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.25)';ell(0,9,17,6);const fl=e.flash>0,sq=Math.sin(S.t*5+e.x)*2;
 ctx.fillStyle=fl?'#fff':'rgba(110,200,90,.9)';ctx.beginPath();ctx.ellipse(0,0,16+sq,13-sq,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.45)';ell(-5,-5,5,3);
 const ex=Math.cos(e.face)*4,ey=Math.sin(e.face)*3;circ(ex-4,ey,2.2,'#1a3a14');circ(ex+4,ey,2.2,'#1a3a14');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,21,18,0,0,TAU);ctx.stroke()}ctx.restore();foeMark(e)}
function drawKaz(e){drawHuman(e,'#9aa3b5','#d8d8e0','sword',3);if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,20,0,TAU);ctx.stroke()}
 ctx.textAlign='center';ctx.font=`700 12px ${FONT}`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText('銀狐 Kaz',e.x,e.y-30);ctx.fillStyle='#ff6b6b';ctx.fillText('銀狐 Kaz',e.x,e.y-30);
 if(e.hp<e.max)bar(e.x-18,e.y-26,36,4,e.hp/e.max,hpCol(e.hp/e.max))}
function drawSnowWolf(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.25)';ell(0,10,22,6);ctx.rotate(e.face);const run=Math.sin(S.t*16+e.x)*3,fl=e.flash>0;
 ctx.fillStyle='#b8c8d4';ctx.beginPath();ctx.moveTo(-19,0);ctx.lineTo(-33,-5+run);ctx.lineTo(-30,4+run);ctx.closePath();ctx.fill();
 ctx.fillStyle=fl?'#fff':'#e8eef2';ell(-2,0,22,12);ctx.fillStyle=fl?'#fff':'#c9d6df';ell(-4,0,16,5);
 circ(16,0,10,fl?'#fff':'#f2f6f8');ctx.fillStyle='#b8c8d4';ctx.beginPath();ctx.moveTo(13,-8);ctx.lineTo(9,-16);ctx.lineTo(18,-9);ctx.fill();ctx.beginPath();ctx.moveTo(13,8);ctx.lineTo(9,16);ctx.lineTo(18,9);ctx.fill();
 ctx.fillStyle='#7a8a96';ell(25,0,5,4);circ(18,-4,2.2,'#6fd3ff');circ(18,4,2.2,'#6fd3ff');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(-2,0,26,15,0,0,TAU);ctx.stroke()}ctx.restore();foeMark(e)}
function drawWisp(e){const fl=e.flash>0,b=Math.sin(S.t*3+e.x)*4;ctx.fillStyle='rgba(0,0,0,.2)';ell(e.x,e.y+12,12,4);
 const g=ctx.createRadialGradient(e.x,e.y-6+b,2,e.x,e.y-6+b,26);g.addColorStop(0,'rgba(220,245,255,.9)');g.addColorStop(1,'rgba(150,210,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y-6+b,26,0,TAU);ctx.fill();
 ctx.fillStyle=fl?'#fff':'#bfe8ff';ctx.beginPath();ctx.moveTo(e.x,e.y-22+b);ctx.lineTo(e.x+9,e.y-6+b);ctx.lineTo(e.x,e.y+8+b);ctx.lineTo(e.x-9,e.y-6+b);ctx.closePath();ctx.fill();
 circ(e.x-3,e.y-8+b,1.8,'#2a4a6a');circ(e.x+3,e.y-8+b,1.8,'#2a4a6a');if(e.st==='wind')circ(e.x,e.y-6+b,6+Math.sin(S.t*30)*2,'rgba(255,255,255,.9)');foeMark(e)}
function drawGolemling(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,12,24,8);ctx.rotate(e.face);const fl=e.flash>0;
 ctx.fillStyle=fl?'#fff':'#6e6a60';ctx.fillRect(-18,-17,32,34);ctx.fillStyle=fl?'#fff':'#5a564e';ctx.fillRect(10,-22,10,12);ctx.fillRect(10,10,10,12);
 ctx.strokeStyle='#7affc8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,-8);ctx.lineTo(0,0);ctx.lineTo(-10,8);ctx.stroke();circ(12,0,4,'#7affc8');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.strokeRect(-22,-21,40,42)}ctx.restore();foeMark(e)}
function drawArcher(e){const o={...e,moving:e.st!=='wind',act:null,swing:null,swT:e.st==='wind'?1:0};drawHuman(o,'#5a5448','#efe4c8','bow',0);
 ctx.fillStyle='#1a1a1a';circ(e.x+Math.cos(e.face)*3-2,e.y+Math.sin(e.face)*3-4,1.6,'#1a1a1a');circ(e.x+Math.cos(e.face)*3+2,e.y+Math.sin(e.face)*3-4,1.6,'#1a1a1a');foeMark(e)}
function drawScorp(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,9,22,7);ctx.rotate(e.face);const fl=e.flash>0,w=Math.sin(S.t*14+e.x)*3,col=fl?'#fff':'#b4502a';
 ctx.strokeStyle='#7a3418';ctx.lineWidth=3;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*6,-10);ctx.lineTo(i*8-3,-22+w);ctx.moveTo(i*6,10);ctx.lineTo(i*8-3,22-w);ctx.stroke()}
 ctx.fillStyle=col;ell(0,0,16,12);circ(18,-10,6,col);circ(18,10,6,col);
 ctx.strokeStyle=col;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-14,0);ctx.quadraticCurveTo(-30,0,-24,-14+(e.st==='wind'?6:0));ctx.stroke();circ(-22,-16+(e.st==='wind'?6:0),4,'#e8d060');
 circ(12,-3,2,'#111');circ(12,3,2,'#111');if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,24,20,0,0,TAU);ctx.stroke()}ctx.restore();foeMark(e)}
function drawVulture(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.2)';ell(0,16,18,5);ctx.rotate(e.face);const fl=e.flash>0,fl2=Math.sin(S.t*12+e.x)*8;
 ctx.fillStyle=fl?'#fff':'#5a4434';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-10,-28-fl2);ctx.lineTo(-16,-6);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-10,28+fl2);ctx.lineTo(-16,6);ctx.closePath();ctx.fill();
 ctx.fillStyle=fl?'#fff':'#6e5442';ell(-4,0,14,8);circ(12,0,6,'#e0b0a0');ctx.fillStyle='#e8c060';ctx.beginPath();ctx.moveTo(16,-3);ctx.lineTo(24,0);ctx.lineTo(16,3);ctx.fill();circ(13,-2,1.5,'#111');
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(-4,0,20,14,0,0,TAU);ctx.stroke()}ctx.restore();foeMark(e)}
function drawWhiteWolf(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,20,58,16);const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);
 const fl=b.flash>0,c1=fl?'#fff':'#f2f6f8',c2=fl?'#fff':'#c9d6df',eye=b.ph===2?'#ff5a5a':'#6fd3ff';
 ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(-70,-10+Math.sin(S.t*6)*5);ctx.lineTo(-64,10);ctx.closePath();ctx.fill();
 ctx.fillStyle=c1;ell(-6,0,46,26);ctx.fillStyle=c2;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-30+i*10,-22);ctx.lineTo(-24+i*10,-34);ctx.lineTo(-18+i*10,-22);ctx.fill()}
 circ(36,0,20,c1);ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(32,-16);ctx.lineTo(26,-32);ctx.lineTo(42,-18);ctx.fill();ctx.beginPath();ctx.moveTo(32,16);ctx.lineTo(26,32);ctx.lineTo(42,18);ctx.fill();
 ctx.fillStyle='#8a9aa6';ell(54,0,9,7);circ(42,-8,3.5,eye);circ(42,8,3.5,eye);
 const fist=b.st==='swipeW'?-6:0;ctx.fillStyle=c2;ell(20+fist,-28,10,7);ell(20+fist,28,10,7);ctx.restore()}
function drawStatue(b){ctx.save();ctx.translate(b.x,b.y);const fl=b.flash>0,ph2=b.ph===2;ctx.fillStyle='rgba(0,0,0,.35)';ell(0,16,b.r+16,b.r*.45);
 for(let i=0;i<6;i++){const a=i/6*TAU+S.t*.3,rr=b.r+26;ctx.fillStyle=fl?'#fff':'#6e6a60';ctx.save();ctx.translate(Math.cos(a)*rr,Math.sin(a)*rr+Math.sin(S.t*2+i)*4);ctx.rotate(a);ctx.fillRect(-8,-8,16,16);ctx.restore()}
 circ(0,0,b.r,fl?'#fff':'#7e7a70');ctx.strokeStyle='#5a564e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-b.r);ctx.lineTo(0,b.r);ctx.stroke();
 ctx.fillStyle='#f2d27a';ctx.beginPath();ctx.arc(-b.r*.4,-6,6,0,Math.PI);ctx.fill();circ(-b.r*.55,-14,4,'#3a3a3a');circ(-b.r*.25,-14,4,'#3a3a3a');
 ctx.strokeStyle='#6fd3ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.r*.4,4,6,Math.PI,0);ctx.stroke();circ(b.r*.25,-14,4,'#3a3a3a');circ(b.r*.55,-14,4,'#3a3a3a');
 ctx.fillStyle='rgba(111,211,255,.7)';ctx.fillRect(b.r*.53,-10,3,10+((S.t*20)%12));
 ctx.globalAlpha=.6+Math.sin(S.t*4)*.3;circ(0,b.r*.45,7,ph2?'#ff9a3c':'#7affc8');ctx.globalAlpha=1;ctx.restore()}
function drawScorpQ(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,18,56,16);const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);
 const fl=b.flash>0,col=fl?'#fff':b.ph===2?'#d8402a':'#a8442a',dk=fl?'#eee':'#6a2a14',w=Math.sin(S.t*10)*4;
 ctx.strokeStyle=dk;ctx.lineWidth=5;for(let i=-1;i<=2;i++){ctx.beginPath();ctx.moveTo(i*10-6,-20);ctx.lineTo(i*12-10,-44+w);ctx.moveTo(i*10-6,20);ctx.lineTo(i*12-10,44-w);ctx.stroke()}
 const cl=b.st==='swipeW'?10:0;circ(44+cl,-24,14,col);circ(44+cl,24,14,col);ctx.fillStyle=dk;ctx.beginPath();ctx.moveTo(52+cl,-24);ctx.lineTo(64+cl,-30);ctx.lineTo(58+cl,-18);ctx.fill();ctx.beginPath();ctx.moveTo(52+cl,24);ctx.lineTo(64+cl,30);ctx.lineTo(58+cl,18);ctx.fill();
 ctx.fillStyle=col;ell(0,0,38,26);ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-6,0,10+i*8,-1.1,1.1);ctx.stroke()}
 ctx.strokeStyle=col;ctx.lineWidth=12;ctx.lineCap='round';const lift=b.st==='slamW'?14:0;ctx.beginPath();ctx.moveTo(-34,0);ctx.quadraticCurveTo(-70,0,-58,-28+lift);ctx.quadraticCurveTo(-46,-48+lift,-28,-38+lift);ctx.stroke();
 circ(-26,-36+lift,8,'#e8d060');circ(26,-6,3,'#111');circ(26,6,3,'#111');ctx.restore()}
function drawPage(e){const fl=e.flash>0,bob=Math.sin(S.t*3+e.x)*4;ctx.fillStyle='rgba(0,0,0,.2)';ell(e.x,e.y+12,12,4);
 ctx.save();ctx.translate(e.x,e.y-8+bob);ctx.rotate(Math.sin(S.t*2+e.y)*.2);ctx.fillStyle=fl?'#fff':'#f4ecd8';ctx.fillRect(-12,-15,24,30);ctx.fillStyle='rgba(60,40,30,.35)';for(let i=0;i<5;i++)ctx.fillRect(-8,-10+i*5,16-(i%2)*5,1.5);
 circ(-4,-2,2.6,'#3a1a3a');circ(4,-2,2.6,'#3a1a3a');if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.strokeRect(-15,-18,30,36)}ctx.restore();foeMark(e)}
function drawInk(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.35)';ell(0,10,18,6);const fl=e.flash>0,w=Math.sin(S.t*8+e.x)*2;
 ctx.fillStyle=fl?'#fff':'rgba(26,20,40,.92)';ctx.beginPath();ctx.moveTo(-14,10);ctx.quadraticCurveTo(-18,-20,0,-26+w);ctx.quadraticCurveTo(18,-20,14,10);for(let i=0;i<4;i++)ctx.lineTo(10-i*8,6+(i%2)*6);ctx.closePath();ctx.fill();
 const ex=Math.cos(e.face)*4;circ(ex-4,-12,2.5,'#c9a8ff');circ(ex+4,-12,2.5,'#c9a8ff');if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-6,20,22,0,0,TAU);ctx.stroke()}ctx.restore();foeMark(e)}
function drawLibrarian(b){ctx.save();ctx.translate(b.x,b.y);const fl=b.flash>0,ph2=b.ph===2,bob=Math.sin(S.t*2)*5;ctx.fillStyle='rgba(0,0,0,.35)';ell(0,20,b.r+10,b.r*.4);
 for(let i=0;i<7;i++){const a=i/7*TAU+S.t*.6,rr=b.r+30;ctx.save();ctx.translate(Math.cos(a)*rr,Math.sin(a)*rr*.7-10+bob);ctx.rotate(a);ctx.fillStyle=fl?'#fff':['#7a3a3a','#3a4a7a','#4a6a3a','#6a5a2a'][i%4];ctx.fillRect(-9,-12,18,24);ctx.fillStyle='#f4ecd8';ctx.fillRect(-7,-10,3,20);ctx.restore()}
 ctx.fillStyle=fl?'#fff':'#2a2438';ctx.beginPath();ctx.moveTo(-b.r,30+bob);ctx.quadraticCurveTo(-b.r*.8,-b.r*.6+bob,0,-b.r-10+bob);ctx.quadraticCurveTo(b.r*.8,-b.r*.6+bob,b.r,30+bob);ctx.closePath();ctx.fill();
 ctx.fillStyle=ph2?'#e8d8c8':'#14101e';ell(0,-b.r*.35+bob,b.r*.42,b.r*.5);
 if(ph2){circ(-8,-b.r*.4+bob,3,'#5a4a3a');circ(8,-b.r*.4+bob,3,'#5a4a3a');ctx.strokeStyle='#8a6a5a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-b.r*.15+bob);ctx.lineTo(6,-b.r*.15+bob);ctx.stroke()}
 ctx.globalAlpha=.5+Math.sin(S.t*3)*.3;circ(0,8+bob,8,'#c9a8ff');ctx.globalAlpha=1;ctx.restore()}
function wind(e,r){if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}}
function drawGear(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.25)';ell(0,9,16,5);const fl=e.flash>0;ctx.save();ctx.rotate(S.t*6+e.x);
 ctx.fillStyle=fl?'#fff':'#a8743a';for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*TAU/8);ctx.fillRect(-3,-17,6,7);ctx.restore()}circ(0,0,12,fl?'#fff':'#c8904a');circ(0,0,5,'#5a3a1a');ctx.restore();
 const ex=Math.cos(e.face)*5,ey=Math.sin(e.face)*5;circ(ex-3,ey-2,2.2,'#ff5a3a');circ(ex+3,ey-2,2.2,'#ff5a3a');wind(e,20);ctx.restore();foeMark(e)}
function drawSteam(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,12,20,7);const fl=e.flash>0;
 ctx.fillStyle=fl?'#fff':'#6a6e74';ctx.fillRect(-16,-22,32,34);ctx.fillStyle=fl?'#fff':'#8a8e94';ctx.fillRect(-12,-18,24,10);circ(-5,-13,3,'#7ad3ff');circ(5,-13,3,'#7ad3ff');
 ctx.fillStyle='#4a4e54';ctx.fillRect(6,-34,7,12);ctx.globalAlpha=.5;for(let i=0;i<3;i++)circ(10+Math.sin(S.t*3+i)*3,-40-((S.t*30+i*10)%30),5+i,'#e0e0e0');ctx.globalAlpha=1;
 if(e.st==='wind')circ(Math.cos(e.face)*20,Math.sin(e.face)*20-6,6,'rgba(255,255,255,.9)');ctx.restore();foeMark(e)}
function drawMoth(e){ctx.save();ctx.translate(e.x,e.y-10+Math.sin(S.t*4+e.x)*4);const fl=e.flash>0,fw=Math.abs(Math.sin(S.t*10+e.x));
 for(const s of [-1,1]){ctx.fillStyle=fl?'#fff':`rgba(${200+fw*40},${180},255,.85)`;ctx.beginPath();ctx.ellipse(s*12*fw+s*4,-4,12*fw+3,16,s*.3,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(s*10*fw+s*4,-6,4*fw+1,6,0,0,TAU);ctx.fill()}
 ctx.fillStyle='#3a2a4a';ctx.fillRect(-2,-12,4,20);wind(e,22);ctx.restore();foeMark(e)}
function drawThorn(e){const o={...e,moving:true,act:null,swing:null,swT:0};drawHuman(o,'#5a3a4a','#3a6a3a','dagger',3);ctx.strokeStyle='#4a7a3a';ctx.lineWidth=2;for(let i=0;i<5;i++){const a=i*1.3+S.t;ctx.beginPath();ctx.moveTo(e.x+Math.cos(a)*10,e.y+Math.sin(a)*10);ctx.lineTo(e.x+Math.cos(a)*20,e.y+Math.sin(a)*20);ctx.stroke()}
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,22,0,TAU);ctx.stroke()}foeMark(e)}
function drawHawk(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.2)';ell(0,16,18,5);ctx.rotate(e.face);const fl=e.flash>0,f2=Math.sin(S.t*14+e.x)*9;
 ctx.fillStyle=fl?'#fff':'#3a5a8a';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-12,-30-f2);ctx.lineTo(-18,-6);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-12,30+f2);ctx.lineTo(-18,6);ctx.closePath();ctx.fill();
 ctx.fillStyle=fl?'#fff':'#5a7ab0';ell(-4,0,14,8);circ(12,0,6,'#e8e8f0');ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.moveTo(16,-3);ctx.lineTo(24,0);ctx.lineTo(16,3);ctx.fill();
 ctx.strokeStyle='#ffe87a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-20,-4);ctx.lineTo(-26,2);ctx.lineTo(-22,4);ctx.lineTo(-30,10);ctx.stroke();wind(e,24);ctx.restore();foeMark(e)}
function drawKnight(e){const o={...e,moving:e.st!=='wind',act:e.st==='lunge'?'slash':null,swing:e.st==='lunge'?e.face:null,swT:0};drawHuman(o,'#2a3a5a','#c8d0e0','great',3);
 ctx.fillStyle='#7a8aa8';ctx.beginPath();ctx.arc(e.x+Math.cos(e.face)*3,e.y+Math.sin(e.face)*3-4,9,Math.PI,0);ctx.fill();
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,24,0,TAU);ctx.stroke()}foeMark(e)}
function drawPuppet(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.35)';ell(0,22,52,16);const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);
 const fl=b.flash>0,brass=fl?'#fff':b.ph===2?'#d88a3a':'#c8a050',dk=fl?'#eee':'#7a5a2a';
 ctx.save();ctx.translate(-34,0);ctx.rotate(S.t*(b.ph===2?6:3));ctx.fillStyle=dk;ctx.fillRect(-4,-22,8,44);ctx.fillRect(-14,-26,28,8);ctx.fillRect(-14,18,28,8);ctx.restore();
 const fist=b.st==='swipeW'?-8:b.st==='slamW'?-14:0;circ(22+fist,-40,15,dk);circ(22+fist,40,15,dk);circ(24+fist,-40,10,brass);circ(24+fist,40,10,brass);
 ctx.fillStyle=brass;ctx.fillRect(-26,-30,52,60);ctx.strokeStyle=dk;ctx.lineWidth=3;ctx.strokeRect(-26,-30,52,60);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,8+i*7,0,TAU);ctx.stroke()}
 circ(30,0,14,brass);circ(36,-5,3.5,'#ff5a3a');circ(36,5,3.5,'#ff5a3a');ctx.restore()}
function drawMTree(b){ctx.save();ctx.translate(b.x,b.y);const fl=b.flash>0,ph2=b.ph===2;ctx.fillStyle='rgba(0,0,0,.3)';ell(0,20,b.r+20,b.r*.45);
 ctx.strokeStyle=fl?'#fff':'#5a3a2a';ctx.lineWidth=12;ctx.lineCap='round';for(let i=0;i<6;i++){const a=i/6*TAU+Math.sin(S.t*.6+i)*.15,L=b.r+30;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(a+.5)*L*.6,Math.sin(a+.5)*L*.6,Math.cos(a)*L,Math.sin(a)*L);ctx.stroke()}
 circ(0,0,b.r*.5,fl?'#fff':'#6a4a3a');for(let i=0;i<9;i++){const a=i/9*TAU+S.t*.2,r=b.r*.75;circ(Math.cos(a)*r,Math.sin(a)*r,b.r*.32,fl?'#fff':ph2?'#ff9ad0':'#e08ab8')}
 for(let i=0;i<5;i++){const a=S.t*.8+i*1.26,r=b.r+46;ctx.globalAlpha=.6+Math.sin(S.t*3+i)*.3;circ(Math.cos(a)*r,Math.sin(a)*r*.6-10,7,'#fff6d8');ctx.globalAlpha=1}
 circ(0,0,b.r*.22,ph2?'#ffd36b':'#fff6d8');ctx.restore()}
function drawTwins(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.35)';ell(0,22,58,16);const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);const fl=b.flash>0;
 for(const s of [-1,1]){ctx.save();ctx.translate(0,s*22);ctx.fillStyle=fl?'#fff':s<0?'#2a3a5a':'#4a5a7a';ell(-6,0,30,16);circ(22,0,14,fl?'#fff':'#c8d0e0');circ(28,-4,2.5,'#7ad3ff');circ(28,4,2.5,'#7ad3ff');
  ctx.strokeStyle='#e8eef8';ctx.lineWidth=5;const sw=b.st==='swipeW'?Math.sin(S.t*20)*.6:0;ctx.beginPath();ctx.moveTo(10,s*10);ctx.lineTo(10+Math.cos(s*.6+sw)*50,s*10+Math.sin(s*.6+sw)*50);ctx.stroke();ctx.restore()}
 ctx.strokeStyle=b.ph===2?'#ffe87a':'rgba(255,232,122,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-6,-22);for(let i=0;i<5;i++)ctx.lineTo(-6+(i%2?8:-8),-22+i*11);ctx.stroke();ctx.restore()}
function drawJelly(e){const fl=e.flash>0,b=Math.sin(S.t*2.5+e.x)*5;ctx.fillStyle='rgba(0,0,0,.18)';ell(e.x,e.y+14,12,4);ctx.save();ctx.translate(e.x,e.y-10+b);
 ctx.fillStyle=fl?'#fff':'rgba(150,220,255,.75)';ctx.beginPath();ctx.arc(0,0,14,Math.PI,0);ctx.lineTo(14,2);ctx.lineTo(-14,2);ctx.fill();
 ctx.strokeStyle='rgba(150,220,255,.6)';ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-10+i*5,2);ctx.quadraticCurveTo(-12+i*5+Math.sin(S.t*4+i)*4,12,-10+i*5,22);ctx.stroke()}
 circ(-4,-4,2,'#1a3a5a');circ(4,-4,2,'#1a3a5a');wind(e,20);ctx.restore();foeMark(e)}
function drawAnchor(e){const o={...e,moving:true,act:null,swing:null,swT:0};ctx.globalAlpha=.85;drawHuman(o,'#3a5a5a','#8ab0a8','great',1);ctx.globalAlpha=1;
 ctx.strokeStyle='#6a5a4a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(e.x-14,e.y+4,8,0,Math.PI);ctx.moveTo(e.x-14,e.y+4);ctx.lineTo(e.x-14,e.y-12);ctx.stroke();
 if(e.st==='wind'){ctx.strokeStyle='rgba(255,70,70,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,24,0,TAU);ctx.stroke()}foeMark(e)}
function drawMagma(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.25)';ell(0,10,18,6);const fl=e.flash>0,sq=Math.sin(S.t*5+e.x)*2;
 ctx.fillStyle=fl?'#fff':'#c8401a';ctx.beginPath();ctx.ellipse(0,0,17+sq,14-sq,0,0,TAU);ctx.fill();ctx.fillStyle='#ffb347';for(let i=0;i<4;i++)circ(-8+i*5,-3+(i%2)*6,2.5,'#ffcf6a');
 circ(Math.cos(e.face)*4-4,-4,2.4,'#2a0a0a');circ(Math.cos(e.face)*4+4,-4,2.4,'#2a0a0a');wind(e,22);ctx.restore();foeMark(e)}
function drawFlame(e){const b=Math.sin(S.t*6+e.x)*3,fl=e.flash>0;ctx.fillStyle='rgba(0,0,0,.2)';ell(e.x,e.y+12,10,4);
 const g=ctx.createRadialGradient(e.x,e.y-8+b,2,e.x,e.y-8+b,24);g.addColorStop(0,'rgba(255,240,170,.95)');g.addColorStop(.5,'rgba(255,140,50,.8)');g.addColorStop(1,'rgba(255,60,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y-8+b,24,0,TAU);ctx.fill();
 ctx.fillStyle=fl?'#fff':'#ffdd88';ctx.beginPath();ctx.moveTo(e.x,e.y-26+b);ctx.quadraticCurveTo(e.x+10,e.y-6+b,e.x,e.y+4+b);ctx.quadraticCurveTo(e.x-10,e.y-6+b,e.x,e.y-26+b);ctx.fill();
 circ(e.x-3,e.y-8+b,1.8,'#5a1a0a');circ(e.x+3,e.y-8+b,1.8,'#5a1a0a');if(e.st==='wind')circ(e.x,e.y-8,6,'rgba(255,255,255,.9)');foeMark(e)}
function drawPend(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,12,22,7);const fl=e.flash>0;
 ctx.fillStyle=fl?'#fff':'#8a7a4a';ctx.fillRect(-14,-24,28,34);circ(0,-30,10,fl?'#fff':'#a8945a');circ(-3,-31,2,'#ffe87a');circ(3,-31,2,'#ffe87a');
 ctx.save();ctx.rotate(Math.sin(S.t*3)*.6+(e.st==='lunge'?1:0));ctx.strokeStyle='#c8a85a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,30);ctx.stroke();circ(0,34,8,'#d8b86a');ctx.restore();wind(e,26);ctx.restore();foeMark(e)}
function drawCrow(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.2)';ell(0,16,16,5);ctx.rotate(e.face);const fl=e.flash>0,f2=Math.sin(S.t*14+e.x)*8;
 ctx.fillStyle=fl?'#fff':'#8a6a3a';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-10,-26-f2);ctx.lineTo(-16,-5);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-10,26+f2);ctx.lineTo(-16,5);ctx.closePath();ctx.fill();
 ctx.fillStyle=fl?'#fff':'#b08a4a';ell(-4,0,12,7);circ(10,0,6,'#c8a05a');ctx.fillStyle='#3a2a1a';ctx.beginPath();ctx.moveTo(14,-3);ctx.lineTo(22,0);ctx.lineTo(14,3);ctx.fill();circ(11,-2,1.5,'#ffe87a');wind(e,22);ctx.restore();foeMark(e)}
function drawWhale(b){ctx.save();ctx.translate(b.x,b.y);const fl=b.flash>0,ph2=b.ph===2;ctx.globalAlpha=.85;
 ctx.fillStyle='rgba(0,0,0,.3)';ell(0,26,b.r+30,b.r*.4);ctx.rotate(b.face);
 ctx.fillStyle=fl?'#fff':ph2?'#4a6aa8':'#3a5a7a';ell(-10,0,b.r+20,b.r*.7);ctx.fillStyle=fl?'#fff':'#a8c8e0';ell(0,10,b.r,b.r*.35);
 ctx.fillStyle=fl?'#fff':'#2a4a6a';ctx.beginPath();ctx.moveTo(-b.r-20,0);ctx.lineTo(-b.r-56,-24+Math.sin(S.t*2)*8);ctx.lineTo(-b.r-50,0);ctx.lineTo(-b.r-56,24-Math.sin(S.t*2)*8);ctx.fill();
 circ(b.r*.6,-12,5,ph2?'#ffd36b':'#e8f4ff');ctx.globalAlpha=.5;for(let i=0;i<4;i++)circ(-20+i*14,-b.r*.7-((S.t*20+i*8)%30),3,'#e8f4ff');ctx.restore()}
function drawSmithG(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.35)';ell(0,22,54,16);const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);
 const fl=b.flash>0,body=fl?'#fff':'#4a3a34',glow=b.ph===2?'#ffdd66':'#ff7a2a';const fist=b.st==='swipeW'?-8:b.st==='slamW'?-14:0;
 ctx.fillStyle=fl?'#eee':'#6a5a50';ctx.fillRect(14+fist,-56,24,22);ctx.fillRect(14+fist,34,24,22);ctx.fillStyle='#8a8a8a';ctx.fillRect(34+fist,-60,14,30);
 ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-36,-36);ctx.lineTo(24,-34);ctx.lineTo(34,0);ctx.lineTo(24,34);ctx.lineTo(-36,36);ctx.closePath();ctx.fill();
 ctx.strokeStyle=glow;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-24,-20);ctx.lineTo(-6,-4);ctx.lineTo(-20,14);ctx.moveTo(4,20);ctx.lineTo(-8,30);ctx.stroke();
 ctx.globalAlpha=.7+Math.sin(S.t*8)*.3;circ(0,0,12,glow);ctx.globalAlpha=1;circ(28,0,14,body);circ(34,-5,3,glow);circ(34,5,3,glow);ctx.restore()}
function drawKeeperB(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.35)';ell(0,22,50,15);const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);
 const fl=b.flash>0,gold=fl?'#fff':b.ph===2?'#ffe08a':'#c8a85a';ctx.fillStyle=fl?'#eee':'#3a3428';ctx.beginPath();ctx.moveTo(-40,-30);ctx.quadraticCurveTo(-60,0,-40,30);ctx.lineTo(10,26);ctx.lineTo(10,-26);ctx.fill();
 ctx.fillStyle=gold;ctx.fillRect(-20,-24,36,48);ctx.strokeStyle='#5a4a2a';ctx.lineWidth=2;ctx.strokeRect(-20,-24,36,48);ctx.beginPath();ctx.arc(-2,0,10,0,TAU);ctx.stroke();
 circ(26,0,14,gold);ctx.fillStyle='#1a1a1a';ctx.fillRect(30,-8,4,16);const sw=b.st==='swipeW'?-.5:0;ctx.strokeStyle='#e8e0c8';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(14,30);ctx.lineTo(14+Math.cos(.4+sw)*70,30+Math.sin(.4+sw)*30);ctx.stroke();
 ctx.globalAlpha=.4+Math.sin(S.t*3)*.3;ctx.strokeStyle='#fff6d8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r+10,0,TAU);ctx.stroke();ctx.globalAlpha=1;ctx.restore()}
const FOEDRAW={jelly:drawJelly,anchor:drawAnchor,magma:drawMagma,flame:drawFlame,pend:drawPend,crow:drawCrow,gear:drawGear,steam:drawSteam,moth:drawMoth,thorn:drawThorn,hawk:drawHawk,knight:drawKnight,page:drawPage,ink:drawInk,snowwolf:drawSnowWolf,wisp:drawWisp,golemling:drawGolemling,archer:drawArcher,scorp:drawScorp,vulture:drawVulture,wolf:drawWolf,frog:drawFrog,crab:drawCrab,rabbit:drawRabbit,slime:drawSlime,kaz:drawKaz};
function drawHorn(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.3)';ell(0,16,40,13);
 const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);const fl=b.flash>0,fur=fl?'#fff':b.ph===2?'#e8c0a8':'#e8dccb';
 ctx.fillStyle=fur;ell(-6,0,32,26);circ(-34,0,9,'#fff');circ(18,0,18,fur);
 ctx.beginPath();ctx.ellipse(10,-18,22,7,-.6,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(10,18,22,7,.6,0,TAU);ctx.fill();
 ctx.fillStyle='#d8b070';ctx.beginPath();ctx.moveTo(30,-5);ctx.lineTo(56,0);ctx.lineTo(30,5);ctx.fill();
 circ(26,-7,3,b.ph===2?'#ff3030':'#c0303a');circ(26,7,3,b.ph===2?'#ff3030':'#c0303a');ctx.restore()}
function drawGolem(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.35)';ell(0,22,54,18);
 const sh=b.st.endsWith('W')?Math.sin(S.t*60)*2:0;ctx.translate(sh,0);ctx.rotate(b.face);
 const fl=b.flash>0,stone=fl?'#fff':'#7f786b',dark=fl?'#eee':'#5d574d',core=b.ph===2?'#ff9a3c':'#5fe0d0';
 const fist=b.st==='swipeW'?-8:b.st==='slamW'?-14:0;
 circ(18+fist,-44,17,dark);circ(18+fist,44,17,dark);circ(20+fist,-44,13,stone);circ(20+fist,44,13,stone);
 ctx.fillStyle=stone;ctx.beginPath();ctx.moveTo(-34,-34);ctx.lineTo(18,-38);ctx.lineTo(34,-14);ctx.lineTo(34,14);ctx.lineTo(18,38);ctx.lineTo(-34,34);ctx.lineTo(-42,0);ctx.closePath();ctx.fill();
 ctx.strokeStyle=dark;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,-26);ctx.lineTo(-4,-8);ctx.lineTo(-18,10);ctx.moveTo(6,18);ctx.lineTo(-8,30);ctx.stroke();
 ctx.fillStyle=fl?'#fff':'#4f6b3a';ell(-24,-20,10,6);ell(-28,16,8,5);
 ctx.globalAlpha=b.st.endsWith('W')?.6+Math.sin(S.t*30)*.4:.8;circ(0,0,10,core);ctx.globalAlpha=1;circ(0,0,5,'#fff');
 circ(24,0,15,dark);ctx.fillStyle=fl?'#fff':'#a8a092';for(let i=0;i<5;i++){const a=-1.2+i*.6;ctx.beginPath();ctx.moveTo(24+Math.cos(a)*11,Math.sin(a)*11);ctx.lineTo(24+Math.cos(a)*24,Math.sin(a)*24);ctx.lineTo(24+Math.cos(a+.25)*12,Math.sin(a+.25)*12);ctx.fill()}
 circ(32,-5,2.6,core);circ(32,5,2.6,core);ctx.restore()}
function drawVine(b){ctx.save();ctx.translate(b.x,b.y);const fl=b.flash>0,ph2=b.ph===2;
 ctx.fillStyle='rgba(0,0,0,.35)';ell(0,14,b.r+20,b.r*.5);
 ctx.lineCap='round';for(let i=0;i<8;i++){const a=i/8*TAU+Math.sin(S.t*.8+i)*.25,L=b.r+46+Math.sin(S.t*2+i)*12;
  ctx.strokeStyle=fl?'#fff':'#3d6b2f';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(a+.6)*L*.6,Math.sin(a+.6)*L*.6,Math.cos(a)*L,Math.sin(a)*L);ctx.stroke();
  circ(Math.cos(a)*L,Math.sin(a)*L,7,fl?'#fff':'#5a8a3a')}
 const open=ph2?1.2:1;for(let i=0;i<6;i++){ctx.save();ctx.rotate(i/6*TAU+S.t*.25);ctx.fillStyle=fl?'#fff':ph2?'#e0569a':'#a45bb5';ctx.beginPath();ctx.ellipse(b.r*.72*open,0,b.r*.55,b.r*.3,0,0,TAU);ctx.fill();ctx.restore()}
 circ(0,0,b.r*.62,fl?'#fff':'#5d3a6e');circ(0,0,b.r*.38,ph2?'#ffd36b':'#c9f27a');
 const ex=Math.cos(b.face)*5,ey=Math.sin(b.face)*5;circ(ex,ey,b.r*.16,'#1a1020');circ(ex+2,ey-2,3,'#fff');ctx.restore()}

function drawTele(b){const prog=clamp(1-b.t/b.wind,0,1);ctx.fillStyle='rgba(255,50,50,.18)';ctx.strokeStyle='rgba(255,80,80,.85)';ctx.lineWidth=2;
 const sector=(r,w)=>{ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.face);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,-w,w);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,50,50,.3)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*prog,-w,w);ctx.closePath();ctx.fill();ctx.restore()};
 const disc=(x,y,r)=>{ctx.fillStyle='rgba(255,50,50,.18)';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,50,50,.3)';ctx.beginPath();ctx.arc(x,y,r*prog,0,TAU);ctx.fill()};
 if(b.st==='swipeW')sector(b.r+120,1.1);
 else if(b.st==='sweepW')sector(b.r+190,1.4);
 else if(b.st==='chargeW'){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.cdir);ctx.fillRect(0,-b.r,440,b.r*2);ctx.strokeRect(0,-b.r,440,b.r*2);ctx.fillStyle='rgba(255,50,50,.3)';ctx.fillRect(0,-b.r,440*prog,b.r*2);ctx.restore()}
 else if(b.st==='slamW')disc(b.x,b.y,135);
 else if(b.st==='spikesW')for(const s of b.spots)disc(s.x,s.y,s.r)}

/* ---------- 主繪圖 ---------- */
function draw(){
 const D3=window.R3,on=!!(D3&&S&&WD&&D3.want()),mp=!!(D3&&D3.ready&&D3.map.on);if(D3){D3.show((on||mp)&&D3.ready);if(D3.ready&&S&&S.mode!=='title'){D3.ui();D3.miniTick()}}
 if(mp&&!on){D3.renderDio();return}
 if(on){if(D3.ready)D3.render();else{ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#121a33';ctx.fillRect(0,0,W,H);if(S.mode!=='title'){ctx.textAlign='center';ctx.font=`700 16px ${FONT}`;ctx.fillStyle='#f2c66d';ctx.fillText('正在載入 3D 場景…',W/2,H/2)}}return drawOver()}
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#121a33';ctx.fillRect(0,0,W,H);
 if(!S||!WD)return;
 const sx=(R()-.5)*S.shake*SET.shake,sy=(R()-.5)*S.shake*SET.shake,ox=Math.round(W/2-cam.x+sx),oy=Math.round(H/2-cam.y+sy);
 ctx.save();ctx.translate(ox,oy);
 const Z=WD.size;
 ctx.fillStyle='rgba(230,170,140,.12)';for(let i=0;i<8;i++){ell(-300+i*380,Z+120+(i%3)*60,180,26);ell(-200,i*300,120,22);ell(Z+200,i*280+100,130,22)}
 ctx.fillStyle='#3a2f3c';ctx.fillRect(-10,Z-6,Z+20,46);ctx.fillStyle='#2a2230';ctx.fillRect(10,Z+40,Z-20,30);
 if(WD.house){lifeGroundHouse()}
 else if(WD.village){ctx.fillStyle=WD.pat;ctx.fillRect(0,0,Z,Z);ctx.strokeStyle=GRASS.path;ctx.lineCap='round';ctx.lineWidth=64;ctx.beginPath();ctx.moveTo(550,0);ctx.lineTo(550,Z);ctx.moveTo(235,330);ctx.lineTo(550,470);ctx.lineTo(865,310);ctx.moveTo(230,800);ctx.lineTo(550,560);ctx.stroke()}
 else if(WD.kind==='town'){ctx.fillStyle=WD.grass;ctx.fillRect(0,0,Z,Z);ctx.fillStyle=WD.pat;ctx.fillRect(110,90,Z-220,Z-160);ctx.fillRect(600,Z-80,100,80)}
 else{ctx.fillStyle=WD.pat;ctx.fillRect(0,0,Z,Z)}
 if(WD.chasm){const c=WD.chasm;ctx.fillStyle='#b9a9b8';ctx.fillRect(0,0,Z,c.y);ctx.fillStyle='#8a8478';ctx.fillRect(WD.arena.x-c.w-14,WD.arena.y,c.w*2+28,c.y-WD.arena.y)}
 ctx.strokeStyle='#5b4a4e';ctx.lineWidth=12;ctx.strokeRect(0,0,Z,Z);
 const list=[],dr=(y,f)=>list.push([y,f]);
 if(WD.kind==='field'){const A=WD.arena;
  for(const pl of WD.pools){ctx.fillStyle='rgba(30,50,50,.8)';ell(pl.x,pl.y,pl.rx,pl.ry);ctx.fillStyle='rgba(120,160,150,.25)';ell(pl.x-pl.rx*.2,pl.y-pl.ry*.3,pl.rx*.5,pl.ry*.3)}
  ctx.strokeStyle=WD.pal.path;ctx.lineWidth=74;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(WD.start.x,WD.start.y+60);ctx.bezierCurveTo(820,1300,1180,900,A.x,A.y+A.r-20);ctx.stroke();
  circ(A.x,A.y,A.r+6,'#4e4b55');circ(A.x,A.y,A.r-6,WD.F.fog?'#575c50':'#6a675f');
  ctx.strokeStyle='rgba(40,38,44,.5)';ctx.lineWidth=3;for(const rr of [80,160,230]){ctx.beginPath();ctx.arc(A.x,A.y,rr,0,TAU);ctx.stroke()}
  if(!S.gate){ctx.strokeStyle=`rgba(255,80,80,${.45+Math.sin(S.t*3)*.2})`;ctx.lineWidth=8;ctx.beginPath();ctx.arc(A.x,A.y,A.r+28,0,TAU);ctx.stroke()}
  if(S.sealed){ctx.strokeStyle='rgba(255,150,80,.5)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(A.x,A.y,A.r,0,TAU);ctx.stroke()}
  ctx.strokeStyle='rgba(95,224,208,.4)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(WD.start.x,WD.start.y,46,0,TAU);ctx.stroke();
  if(S.portal){const P=S.portal,g=ctx.createRadialGradient(P.x,P.y,2,P.x,P.y,40);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'rgba(95,224,208,.8)');g.addColorStop(1,'rgba(95,224,208,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(P.x,P.y,40+Math.sin(S.t*4)*4,0,TAU);ctx.fill()}
  for(const t of WD.rocks)dr(t.y,()=>drawRock(t));for(const t of WD.pillars)dr(t.y,()=>drawPillar(t));
 }else{
  if(WD.fountain)drawFountain(WD.fountain);
  if(WD.well){const w=WD.well;dr(w.y,()=>{ctx.fillStyle='rgba(0,0,0,.3)';ell(w.x+5,w.y+8,w.r+6,w.r*.5);circ(w.x,w.y,w.r,'#8a857c');circ(w.x,w.y,w.r-9,'#1f3a4a');ctx.fillStyle='#5a3d26';ctx.fillRect(w.x-w.r,w.y-46,6,46);ctx.fillRect(w.x+w.r-6,w.y-46,6,46);ctx.fillStyle='#8a4a2a';ctx.fillRect(w.x-w.r-8,w.y-56,w.r*2+16,12)})}
  for(const b of WD.bld)dr(b.y+b.h,()=>drawBuilding(b));if(WD.gate)dr(WD.gate.y+40,()=>drawGate(WD.gate));
  for(const a of WD.acts){if(a.k==='board')dr(a.y,()=>drawBoard(a));
   else if(a.npc)dr(a.y-18,()=>{const N=NPCS[a.npc],o={x:a.x,y:a.y-18,face:angTo({x:a.x,y:a.y},p),moving:false,act:null,swing:null,flash:0,swT:0};
    const PP=PORT[a.npc]||{};drawHuman(o,N.c,PP.hair||'#444',a.npc==='kaz'?'sword':'heal',PP.hs===2?2:PP.hs===3?3:PP.hs===1?1:0);
    ctx.textAlign='center';ctx.font=`700 12px ${FONT}`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(N.n,o.x,o.y-30);ctx.fillStyle='#ffe9a8';ctx.fillText(N.n,o.x,o.y-30);
    if((a.npc==='elder'&&(p.story===0||p.story===3))||(a.npc==='lia'&&p.story===4)||(a.npc==='tao'&&!fl('taoGift'))){ctx.font=`900 22px ${FONT}`;ctx.fillStyle='#f2c66d';ctx.fillText('!',o.x,o.y-46+Math.sin(S.t*5)*3)}})
   else if(a.k.startsWith('road'))dr(a.y,()=>{ctx.fillStyle='rgba(10,15,30,.7)';ctx.font=`700 13px ${FONT}`;const tw=ctx.measureText(a.n).width+16;ctx.fillRect(a.x-tw/2,a.y-38,tw,22);ctx.fillStyle='#f2c66d';ctx.textAlign='center';ctx.fillText(a.n,a.x,a.y-22)})}
}
 lifeDraw(dr);
 if(S.near){ctx.strokeStyle=`rgba(242,198,109,${.6+Math.sin(S.t*5)*.3})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(S.near.x,S.near.y,26,0,TAU);ctx.stroke()}
 for(const t of activeTrigs()){const a=.55+Math.sin(S.t*3+t.x)*.35;ctx.save();ctx.translate(t.x,t.y);ctx.globalAlpha=a;
  const g=ctx.createRadialGradient(0,0,2,0,0,26);g.addColorStop(0,'rgba(255,240,190,.9)');g.addColorStop(1,'rgba(255,240,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,26,0,TAU);ctx.fill();
  ctx.rotate(S.t);ctx.fillStyle='#fff6d8';ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?3:11,an=i*Math.PI/4;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.closePath();ctx.fill();ctx.restore()}
 for(const c of S.clouds){const a=Math.min(1,(c.d-c.t))*.5,g=ctx.createRadialGradient(c.x,c.y,4,c.x,c.y,c.r);g.addColorStop(0,`rgba(170,110,220,${a})`);g.addColorStop(1,'rgba(120,200,90,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,c.r,0,TAU);ctx.fill()}
 const b=S.boss;if(b&&b.hp>0&&b.st.endsWith('W'))drawTele(b);
 if(lockOk(S.lock)){const t=S.lock;ctx.strokeStyle='#8ff7ea';ctx.lineWidth=3;for(let i=0;i<4;i++){const a=S.t*1.5+i*TAU/4;ctx.beginPath();ctx.arc(t.x,t.y,t.r+12,a,a+.8);ctx.stroke()}}
 for(const r of S.rings){ctx.strokeStyle=`rgba(255,170,80,${1-r.r/380})`;ctx.lineWidth=10;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke()}
 for(const o of S.orbs){const y=o.y-6+Math.sin(S.t*4+o.x)*3;ctx.globalAlpha=o.t>22?.4:1;
  if(o.k==='gold'){circ(o.x,y,8,'rgba(242,198,109,.3)');circ(o.x,y,5,'#f2c66d');circ(o.x-1.5,y-1.5,1.6,'#fff6d0')}else{circ(o.x,y,9,'rgba(125,255,155,.3)');circ(o.x,y,5,'#7dff9b')}ctx.globalAlpha=1}
 for(const t of WD.trees)dr(t.y,()=>drawTree(t));
 for(const e of S.foes)dr(e.y,()=>(FOEDRAW[e.k]||drawWolf)(e));
 for(const x of S.bots)dr(x.y,()=>drawBot(x));
 const BOSSDRAW={whale:drawWhale,smithg:drawSmithG,keeper:drawKeeperB,puppet:drawPuppet,mtree:drawMTree,twins:drawTwins,librarian:drawLibrarian,vine:drawVine,hornking:drawHorn,whitewolf:drawWhiteWolf,statue:drawStatue,scorpq:drawScorpQ};
 if(b&&b.hp>0)dr(b.y,()=>(BOSSDRAW[b.type]||drawGolem)(b));
 dr(p.y,drawPlayer);
 list.sort((a,c)=>a[0]-c[0]);for(const it of list){const y=it[0]+oy;if(y>-160&&y<H+200)it[1]()}
 for(const r of S.rains){ctx.strokeStyle='rgba(143,247,234,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke();
  ctx.strokeStyle='#fff3c8';for(let i=0;i<10;i++){const a=i*2.4+r.t*9,rr=(i*37)%r.r,yy=((r.t*900+i*40)%60);ctx.beginPath();ctx.moveTo(r.x+Math.cos(a)*rr,r.y+Math.sin(a)*rr-60+yy);ctx.lineTo(r.x+Math.cos(a)*rr,r.y+Math.sin(a)*rr-46+yy);ctx.stroke()}}
 for(const s of S.shots){if(s.k==='arrow'){ctx.strokeStyle=s.c;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-Math.cos(s.a)*16,s.y-Math.sin(s.a)*16);ctx.stroke()}
  else{circ(s.x,s.y,s.r+4,s.team==='e'?'rgba(180,108,255,.3)':'rgba(190,255,215,.3)');circ(s.x,s.y,s.r,s.c)}}
 for(const f of S.fx){const pr=f.t/f.d;
  if(f.k==='p'){ctx.globalAlpha=1-pr;ctx.fillStyle=f.c;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);ctx.fillRect(-f.s/2,-f.s/2,f.s,f.s);ctx.restore()}
  else if(f.k==='slash'){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=1-pr;ctx.strokeStyle=f.c===9?'#ffb07a':f.c===8?'#9fd36a':f.c===5?'#ffd8a8':f.c===2?'#9ff5ff':'#ffffff';ctx.lineWidth=(f.c>=8?16:f.c===5?6:11)*(1-pr)+2;ctx.lineCap='round';ctx.beginPath();
   if(f.w>=TAU)ctx.arc(0,0,f.r*(.8+pr*.3),0,TAU);else ctx.arc(0,0,f.r*(.85+pr*.25),-f.w/2,f.w/2);ctx.stroke();ctx.restore()}
  else if(f.k==='trail'){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=(1-pr)*.6;ctx.fillStyle='#8ff7ea';ctx.fillRect(0,-5,200,10);ctx.restore()}
  else if(f.k==='lv'){ctx.globalAlpha=1-pr;ctx.strokeStyle='#7dffe0';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,20+pr*60,0,TAU);ctx.stroke()}
  else if(f.k==='heal'){ctx.globalAlpha=1-pr;ctx.strokeStyle='#7dff9b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,14+pr*26,0,TAU);ctx.stroke()}
  ctx.globalAlpha=1}
 ctx.textAlign='center';
 for(const n of S.nums){const pr=n.t/.9;ctx.globalAlpha=1-pr*pr;ctx.font=`900 ${n.big?22:n.small?13:17}px ${FONT}`;ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.7)';const y=n.y-pr*40;ctx.strokeText(n.v,n.x,y);ctx.fillStyle=n.c;ctx.fillText(n.v,n.x,y)}
 ctx.globalAlpha=1;ctx.restore();
 if(WD.kind==='field'&&WD.F.snow){ctx.fillStyle='rgba(230,240,255,.06)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,255,255,.85)';
  for(let i=0;i<70;i++){const x=((i*137.5+S.t*(18+i%5*6))%(W+40))-20,y=((i*91.3+S.t*(40+i%7*8))%(H+40))-20;ctx.fillRect(x,y,2+i%3,2+i%3)}}
 if(WD.kind==='field'&&WD.F.sand){ctx.fillStyle='rgba(230,140,60,.08)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(210,150,90,.4)';
  for(let i=0;i<50;i++){const x=((i*173.1+S.t*(160+i%5*30))%(W+60))-30,y=(i*67.7)%H;ctx.fillRect(x,y,8+i%4*3,1.5)}}
 if(WD.kind==='field'&&WD.F.sea){ctx.fillStyle='rgba(40,120,160,.12)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(220,250,255,.5)';for(let i=0;i<22;i++){const x=(i*157.3+Math.sin(S.t+i)*10)%W,y=H-((i*83.1+S.t*(25+i%4*10))%(H+30));circ(x,y,1.5+i%3,'rgba(220,250,255,.45)')}}
 if(WD.kind==='field'&&WD.F.lava){ctx.fillStyle=`rgba(255,80,20,${.1+Math.sin(S.t*2)*.04})`;ctx.fillRect(0,0,W,H);for(let i=0;i<20;i++){const x=(i*191.7)%W,y=H-((i*61.3+S.t*(70+i%5*20))%(H+30));circ(x+Math.sin(S.t*2+i)*8,y,1.8,'rgba(255,190,90,.85)')}}
 if(WD.kind==='field'&&WD.F.belfry){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(60,40,10,0)');g.addColorStop(1,'rgba(20,14,4,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<24;i++){const x=((i*131.9+S.t*(6+i%3*3))%(W+20))-10,y=((i*77.7+S.t*(4+i%4*2))%(H+20))-10;circ(x,y,1.3,'rgba(255,220,140,.6)')}}
 if(WD.kind==='field'&&WD.F.rust){ctx.fillStyle='rgba(200,110,40,.1)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,190,90,.8)';for(let i=0;i<18;i++){const x=(i*173.7)%W,y=((i*91.3+S.t*(60+i%5*20))%(H+40))-20;ctx.fillRect(x+Math.sin(S.t*3+i)*6,y,2,2)}}
 if(WD.kind==='field'&&WD.F.garden){ctx.fillStyle='rgba(255,180,220,.08)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,170,210,.75)';for(let i=0;i<30;i++){const x=((i*137.1+Math.sin(S.t+i)*30)%(W+40))-20,y=H-((i*71.3+S.t*(20+i%4*8))%(H+40));ctx.save();ctx.translate(x,y);ctx.rotate(S.t+i);ctx.beginPath();ctx.ellipse(0,0,4,2.2,0,0,TAU);ctx.fill();ctx.restore()}}
 if(WD.kind==='field'&&WD.F.storm){ctx.fillStyle='rgba(20,30,60,.2)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(180,200,255,.35)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<60;i++){const x=((i*97.3+S.t*120)%(W+60))-30,y=((i*53.1+S.t*700)%(H+40))-20;ctx.moveTo(x,y);ctx.lineTo(x-6,y+16)}ctx.stroke();
  const fl=(S.t*.37)%5;if(fl<.08||(fl>.16&&fl<.2)){ctx.fillStyle='rgba(230,240,255,.35)';ctx.fillRect(0,0,W,H)}}
 if(WD.kind==='field'&&WD.F.ink){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(40,20,60,0)');g.addColorStop(1,'rgba(20,10,35,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(244,236,216,.55)';for(let i=0;i<14;i++){const x=((i*211.3+S.t*(12+i%4*5))%(W+60))-30,y=((i*97.1-S.t*(8+i%3*4))%(H+60)+H+60)%(H+60)-30;ctx.save();ctx.translate(x,y);ctx.rotate(S.t*.5+i);ctx.fillRect(-4,-5,8,10);ctx.restore()}}
 if(WD.kind==='field'&&WD.F.rocky&&!WD.F.ink){ctx.fillStyle='rgba(20,30,25,.12)';ctx.fillRect(0,0,W,H)}
 if(WD.kind==='field'&&WD.F.fog){ctx.fillStyle='rgba(190,200,210,.08)';ctx.fillRect(0,0,W,H);
  for(let i=0;i<5;i++){const x=((S.t*12+i*260)%(W+400))-200,y=(i*97)%H;const g=ctx.createRadialGradient(x,y,10,x,y,220);g.addColorStop(0,'rgba(210,220,225,.18)');g.addColorStop(1,'rgba(210,220,225,0)');ctx.fillStyle=g;ctx.fillRect(x-220,y-220,440,440)}}
drawOver()}
/* 血條、選單、小地圖等 2D 介面，2D 與 3D 場景共用 */
function drawOver(){
 if(S.mode==='title'||(window.R3&&R3.active&&(dlg||R3.map.on)))return;
 const low=p.hp/p.max<.3?.25+Math.sin(S.t*6)*.1:0,hv=Math.max(S.hurt,low);
 if(hv>0){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,`rgba(200,0,0,${hv})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 drawHUD();lifeHUD();focusHint();
 if(joy){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(joy.ox,joy.oy,50,0,TAU);ctx.stroke();const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.min(50,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);circ(joy.ox+Math.cos(a)*l,joy.oy+Math.sin(a)*l,22,'rgba(95,224,208,.5)')}}

function drawHUD(){
 const x=14,y=14,w=Math.min(200,W*.3);
 ctx.fillStyle='rgba(10,15,30,.72)';ctx.fillRect(x,y,w+20,76);ctx.fillStyle='#5fe0d0';ctx.fillRect(x,y,3,76);
 ctx.textAlign='left';ctx.font=`700 14px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(p.name,x+12,y+19);const nw=ctx.measureText(p.name).width;ctx.fillStyle='#f2c66d';ctx.fillText('Lv '+p.lv,x+20+nw,y+19);
 const tags=[];if(p.poison>0)tags.push(['中毒','#c58cff']);if(p.rage>0)tags.push(['狂怒','#ff8a5a']);if(p.venom>0)tags.push(['淬毒','#b46cff']);
 tags.forEach((t,i)=>{ctx.fillStyle=t[1];ctx.fillText(t[0],x+66+nw+i*38,y+19)});
 ctx.textAlign='right';ctx.font=`700 13px ${FONT}`;ctx.fillStyle='#dfe6f2';ctx.fillText(Math.ceil(p.hp)+' / '+p.max,x+w+12,y+19);
 bar(x+12,y+26,w,12,p.hp/p.max,p.poison>0?'#b46cff':hpCol(p.hp/p.max));bar(x+12,y+43,w,4,p.xp/xpNeed(),'#7db8ff');
 ctx.textAlign='left';ctx.font=`700 13px ${FONT}`;ctx.fillStyle='#f2c66d';ctx.fillText('金幣 '+p.gold,x+12,y+66);ctx.fillStyle='#7dff9b';ctx.fillText('藥水 ×'+p.pot,x+100,y+66);
 const pb=S.bots.filter(b=>b.party),px=x+w+32;
 pb.forEach((b,i)=>{const yy=y+i*34;ctx.fillStyle='rgba(10,15,30,.65)';ctx.fillRect(px,yy,130,30);ctx.font=`700 12px ${FONT}`;ctx.fillStyle=b.down?'#7a8396':b.temp?'#9fd0ff':'#7dffb0';ctx.textAlign='left';ctx.fillText(b.name+' · '+(b.cid?COMP[b.cid].role:'臨時隊友'),px+8,yy+13);
  if(b.down){ctx.fillStyle='#ff8a8a';ctx.fillText('倒下',px+92,yy+13)}bar(px+8,yy+19,114,5,b.down?0:b.hp/b.max,'#58e07a')});
 let q;if(WD.kind==='town')q='主線：'+QUESTS[p.story];
 else if(S.sos&&!S.sealed)q='救援 '+S.sos.b.name+'（剩 '+Math.ceil(S.sos.t)+' 秒）';else if(S.portal)q='走進傳送門回城';else if(S.duel)q='和 '+S.duel.name+' 決鬥';else if(S.sealed)q='擊倒 '+S.boss.n;else if(S.gate)q='前往北方祭壇';else q=`擊倒怪物 ${Math.min(S.kills,S.need)}/${S.need}`;
 ctx.textAlign='right';ctx.font=`700 14px ${FONT}`;const tw=ctx.measureText(q).width;ctx.fillStyle='rgba(10,15,30,.72)';ctx.fillRect(W-14-tw-20,14,tw+20,30);ctx.fillStyle='#f2c66d';ctx.fillText(q,W-24,34);
 if(!drawMini()){
 const ms=92,mx=W-14-ms,my=52,k=ms/WD.size;
 ctx.fillStyle='rgba(10,15,30,.72)';ctx.fillRect(mx,my,ms,ms);ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1;ctx.strokeRect(mx+.5,my+.5,ms-1,ms-1);
 if(WD.kind==='field'){const A=WD.arena;ctx.fillStyle=S.gate?'rgba(95,224,208,.7)':'rgba(255,90,90,.6)';ctx.beginPath();ctx.arc(mx+A.x*k,my+A.y*k,A.r*k,0,TAU);ctx.fill();
  ctx.fillStyle='#ff6b6b';for(const e of S.foes)ctx.fillRect(mx+e.x*k-1.5,my+e.y*k-1.5,3,3)}
 else{ctx.fillStyle='rgba(255,255,255,.25)';for(const b of WD.bld)ctx.fillRect(mx+b.x*k,my+b.y*k,b.w*k,b.h*k);ctx.fillStyle='#f2c66d';for(const a of WD.acts)ctx.fillRect(mx+a.x*k-1.5,my+a.y*k-1.5,3,3)}
 for(const n of WD.nodes||[])if(!n.used){ctx.fillStyle=n.k==='fish'?'#6fd3ff':'#9fe07a';ctx.fillRect(mx+n.x*k-1,my+n.y*k-1,2,2)}
 for(const b of S.bots){ctx.fillStyle=b.party?'#7dffb0':'#7db8ff';ctx.fillRect(mx+b.x*k-1.5,my+b.y*k-1.5,3,3)}
 if(S.sos){const a=.5+Math.sin(S.t*8)*.5;ctx.globalAlpha=a;circ(mx+S.sos.x*k,my+S.sos.y*k,5,'#ffd36b');ctx.globalAlpha=1}
 circ(mx+p.x*k,my+p.y*k,3,'#ffffff');}
 const B=S.boss;if(B&&B.hp>0){const xl=x+w+32+(pb.length?140:0),xr=W-14-tw-30,fit=xr-xl>=200;const bw=fit?Math.min(xr-xl-16,460):Math.min(W-28,460),bx=fit?xl+8+(xr-xl-16-bw)/2:(W-bw)/2,by=fit?36:(W<720?168:102);
  ctx.fillStyle='rgba(10,15,30,.78)';ctx.fillRect(bx-8,by-24,bw+16,46);ctx.textAlign='left';ctx.font=`900 15px ${FONT}`;ctx.fillStyle=B.ph===2?'#ffb07a':'#fff';ctx.fillText(B.n,bx,by-6);
  const seg=300,n=Math.ceil(B.hp/seg),cur=(B.hp-(n-1)*seg)/seg,cols=['#ff5252','#f2a24d','#f2d24d','#c58cff','#6fd3ff','#7dff9b'];
  bar(bx,by+2,bw,12,cur,cols[(n-1)%6],n>1?cols[(n-2)%6]:'rgba(0,0,0,.55)');{const br=B.brk>0,f=br?B.brk/3.4:(B.po||0)/100;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(bx,by+16,bw,4);ctx.fillStyle=br?(Math.floor(S.t*8)%2?'#fff':'#ffe27a'):f>.75?'#ffcf5a':'#c9b48a';ctx.fillRect(bx,by+16,bw*clamp(f,0,1),4)}
  ctx.textAlign='right';ctx.font=`900 14px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText('×'+n,bx+bw,by-6);learnHud(B,bx,by+26,bw)}
 combatHud();
 if(S.banner){const t=S.banner.t,a=t<.3?t/.3:t>S.banner.d-.5?(S.banner.d-t)/.5:1;ctx.globalAlpha=clamp(a,0,1);
  const cy=H*.38;ctx.fillStyle='rgba(10,15,30,.65)';ctx.fillRect(0,cy-38,W,74);ctx.textAlign='center';ctx.font=`900 ${Math.min(30,W/13)}px "Noto Serif TC",serif`;ctx.fillStyle='#fff';ctx.fillText(S.banner.a,W/2,cy+2);
  ctx.font=`700 14px ${FONT}`;ctx.fillStyle='#f2c66d';ctx.fillText(S.banner.b,W/2,cy+26);ctx.globalAlpha=1}
 ctx.textAlign='left';ctx.font=`700 14px ${FONT}`;
 S.toasts.forEach((t,i)=>{ctx.globalAlpha=clamp(t.t>3?(3.5-t.t)/.5:1,0,1);const tw=ctx.measureText(t.s).width,ty=150+i*32;ctx.fillStyle='rgba(10,15,30,.8)';ctx.fillRect(14,ty,tw+22,27);ctx.fillStyle=t.c;ctx.fillText(t.s,25,ty+19)});ctx.globalAlpha=1;
 ctx.font=`700 13px ${FONT}`;const KC={world:['[世界] ','#aeb8cc'],party:['[隊伍] ','#7dffb0'],sys:['[系統] ','#f2c66d'],near:['','#ffffff']};
 const shown=NET.shown?[]:CHAT.filter(c=>c.t<14).slice(-3);shown.forEach((c,i)=>{const yy=H-16-(shown.length-1-i)*19;ctx.globalAlpha=clamp((14-c.t)/2,0,1)*.95;const s=KC[c.kind][0]+(c.who==='系統'?'':c.who+'：')+c.msg;
  const tw=Math.min(W*.42,ctx.measureText(s).width);ctx.fillStyle='rgba(10,15,30,.5)';ctx.fillRect(10,yy-14,tw+10,18);ctx.fillStyle=KC[c.kind][1];ctx.fillText(s,15,yy,W*.42)});ctx.globalAlpha=1;
 ptsDot.style.display=p.pts?'block':'none';
 const CS=CLASSES[p.cls].sk;btns.s1.style.setProperty('--cd',p.cd.s1/CS.s1.cd);btns.s2.style.setProperty('--cd',p.cd.s2/CS.s2.cd);btns.dg.style.setProperty('--cd',p.cd.dg/CS.dg.cd);btns.pot.style.setProperty('--cd',p.cd.pot);
 const pl='藥水 '+p.pot;if(potLabel.textContent!==pl)potLabel.textContent=pl;
 const lbl=S.fish?'收竿':S.placing?'放這裡':S.near?S.near.n:'';btns.act.classList.toggle('on',!!lbl);if(lbl&&actLabel.textContent!==lbl)actLabel.textContent=lbl}

/* ---------- 選單 ---------- */
let menuOpen=false,mTab='stat',mSet=[];
const TABN={req:'委託',bag:'背包',cook:'料理',plant:'種植',decor:'佈置',daily:'每日',ach:'成就',story:'劇情',rel:'關係',stat:'狀態',eq:'裝備',sk:'技能',party:'隊伍',shop:'道具店',smith:'鐵匠鋪',inn:'旅店',gate:'迷宮之門',board:'公會告示板'};
const nm=id=>ITEMS[id].n+(p.plus[id]?' +'+p.plus[id]:'');
function desc(it,id){const a=[],pl=id?p.plus[id]||0:0;
 if(it.atk||(it.slot==='weapon'&&pl))a.push('攻擊 +'+((it.atk||0)+(it.slot==='weapon'?pl*2:0)));
 if(it.def||(it.slot==='armor'&&pl))a.push('防禦 +'+((it.def||0)+(it.slot==='armor'?pl:0)));
 const hp=(it.hp||0)+(it.slot==='armor'?pl*6:it.slot==='acc'?pl*5:0);if(hp)a.push('HP +'+hp);
 if(it.str)a.push('力量 +'+it.str);if(it.agi)a.push('敏捷 +'+it.agi);if(it.vit)a.push('體質 +'+it.vit);if(it.crit)a.push('暴擊 +'+Math.round(it.crit*100)+'%');if(it.res)a.push('免疫中毒');return a.join(' · ')}
function openMenu(tabs){mSet=tabs;mTab=tabs[0];menuOpen=true;$('menu').classList.add('on');joy=null;for(const k in keys)keys[k]=false;renderMenu();snd('open')}
function closeMenu(){menuOpen=false;hubFrom=-1;$('menu').classList.remove('on');save();snd('close')}
function renderMenu(){
 const keep=[...document.querySelectorAll('#mBody [data-keep]')].map(e=>[e.dataset.keep,e.scrollTop]);
 $('mNav').innerHTML=mSet.map(t=>`<button data-t="${t}" class="${t===mTab?'on':''}">${TABN[t]}</button>`).join('');
 const G=`<p class="pts">金幣 <span class="gold">${p.gold}</span>　藥水 <b>${p.pot}</b></p>`;let h='';
 if(mTab==='stat'){
  const AT=[['str','力量','每點攻擊力 +1.2'],['agi','敏捷','每點暴擊 +1%、移動變快'],['vit','體質','每點 HP +10、防禦 +1']];
  h=`<div class="cols"><div><div class="lvl">Lv ${p.lv}<small>${p.name} · ${CLASSES[p.cls].n}（${CLASSES[p.cls].w}）· 經驗 ${p.xp} / ${xpNeed()}</small></div><div class="xb"><i style="width:${p.xp/xpNeed()*100}%"></i></div>
  <p class="pts">可分配屬性點：<b>${p.pts}</b>（每升一級 +3）</p>
  ${AT.map(([k,n,d])=>`<div class="attr"><div><strong>${n}</strong><small>${d}</small></div><span>${p.st[k]}</span><button data-add="${k}" ${p.pts?'':'disabled'} aria-label="加一點${n}">＋</button></div>`).join('')}</div>
  <div><h3>能力值</h3>${[['攻擊力',p.atk],['防禦力',p.def+'（受傷 −'+Math.round(Math.min(.6,p.def*.015)*100)+'%）'],['HP',Math.ceil(p.hp)+' / '+p.max],['暴擊率',Math.round(p.crit*100)+'%'],['移動速度',p.spd],['金幣',p.gold],['已突破樓層',p.cleared.length?p.cleared.map(f=>'第 '+f+' 層').join('、'):'還沒有']].map(([a,b])=>`<div class="row"><span>${a}</span><b>${b}</b></div>`).join('')}
  <button class="wide" data-music="1">設定（聲音、畫面、按鍵）</button>
  ${WD.kind==='field'&&!S.sealed?`<button class="wide" data-town="1">使用回城水晶，回到${WD.home===-1?'晨霧村':'起始之鎮'}</button>`:''}</div></div>`}
 else if(mTab==='eq'){
  const SL=[['weapon','武器'],['armor','防具'],['acc','飾品']];
  h=`<div class="cols"><div><h3>目前裝備</h3>${SL.map(([s,n])=>{const id=p.eq[s],it=ITEMS[id];return `<div class="slot"><small>${n}</small>${it?`<strong style="color:${RAR[it.r]}">${nm(id)}</strong><span>${desc(it,id)}</span>`:'<span>（空）</span>'}</div>`}).join('')}</div>
  <div><h3>背包</h3>${p.bag.map(id=>{const it=ITEMS[id],on=p.eq[it.slot]===id;return `<div class="item"><div><strong style="color:${RAR[it.r]}">${nm(id)}</strong><span>${RN[it.r]} · ${desc(it,id)}</span></div><button data-eq="${id}" ${on||!canEquip(id)?'disabled':''}>${on?'已裝備':canEquip(id)?'裝備':'職業不符'}</button></div>`}).join('')}
  <p class="hint">打怪有機會掉落稀有裝備，BOSS 一定掉傳說飾品。裝備可以到鐵匠鋪強化。</p></div></div>`}
 else if(mTab==='sk'){
  const CS=CLASSES[p.cls].sk,KEY={atk:'J',s1:'K',s2:'L',dg:'Shift'};
  h=`<div class="skl">${['atk','s1','s2','dg'].map(k=>{const s=CS[k],m=p.mast[k];return `<div class="sk"><div class="skh"><strong>${s.n}</strong><span>按鍵 ${KEY[k]} · 冷卻 ${s.cd?s.cd+' 秒':'無'}</span></div><p>${s.d}</p>${m?`<div class="row"><span>熟練度 ${m.lv}${m.lv>=10?'（最高）':' / 10'}</span><b>傷害 +${Math.round((mm(k)-1)*100)}%</b></div><div class="xb"><i style="width:${m.lv>=10?100:m.xp/(m.lv*12)*100}%"></i></div>`:''}</div>`}).join('')}</div><p class="hint">技能每打中一次就會累積熟練度，熟練度越高傷害越高。</p>`}
 else if(mTab==='req'){h=`<p>鐘繩名冊：<b class="gold">${p.roster.length} / ${REQS.length}</b>　鐘的共鳴：<b class="gold">${reso()}</b>。幫鎮民完成委託，他們就會在名冊寫下名字，一起去拉鐘繩。</p>
  <div class="skl">${REQS.map(q=>{const done=p.roster.includes(q.id),ok=!done&&reqHas(q);return `<div class="sk" style="${done?'opacity:.65':''}"><div class="skh"><strong>${q.who}</strong><span>「${q.t}」</span></div>
   <div class="row"><span>需要</span><b>${reqNeedText(q)}</b></div><div class="row"><span>報酬</span><b class="gold">${q.gold} 金幣・名冊 +1</b></div>
   <button class="wide" data-req="${q.id}" ${ok?'':'disabled'}>${done?'已寫進名冊':ok?'交付':'還沒準備好'}</button></div>`}).join('')}</div>`}
 else if(mTab==='bag'){const fs=Object.keys(p.foods).filter(k=>p.foods[k]>0),ms=Object.keys(p.mats).filter(k=>p.mats[k]>0);
  h=`<div class="cols"><div><h3>料理</h3>${fs.map(k=>{const r=RECIPES.find(x=>x.id===k);return `<div class="item"><div><strong>${r.n} ×${p.foods[k]}</strong><span>${r.d}</span></div><button data-eat="${k}">吃</button></div>`}).join('')||'<p class="hint">還沒有料理。在家裡的爐灶或起始之鎮的旅店可以做菜。</p>'}
   ${p.buff?`<p class="hint">目前效果：「${BUFFN[p.buff.id]}」剩 ${Math.ceil(p.buff.t/60)} 分鐘。一次只能有一種效果，吃新的會蓋掉舊的。</p>`:''}</div>
   <div><h3>素材</h3>${ms.map(k=>`<div class="row"><span>${matN(k)}${MATS[k]&&MATS[k].rare?'（稀有）':''}</span><b>×${p.mats[k]}</b></div>`).join('')||'<p class="hint">釣魚、採集、打怪、種田可以拿到素材。</p>'}
   ${Object.keys(p.seeds).filter(k=>p.seeds[k]>0).map(k=>`<div class="row"><span>${SEEDS[k].n}</span><b>×${p.seeds[k]}</b></div>`).join('')}</div></div>`}
 else if(mTab==='cook'){h=`<p>選一道料理，需要的素材會自動從背包拿。</p><div class="skl">${RECIPES.filter(r=>!r.cond||r.cond()).map(r=>{const ok=!!plan(r);
   return `<div class="sk"><div class="skh"><strong>${r.n}</strong><span>${r.d}</span></div><div class="row"><span>需要</span><b>${Object.entries(r.need).map(([k,n])=>(k==='fish'?'任意魚':k==='rare'?'稀有魚':matN(k))+'×'+n).join('、')}</b></div><button class="wide" data-cook="${r.id}" ${ok?'':'disabled'}>${ok?'料理':'素材不夠'}</button></div>`}).join('')}</div><p class="hint">料理可以在背包裡吃，也可以在「關係」頁送給別人。</p>`}
 else if(mTab==='plant'){const ss=Object.keys(SEEDS);h=`<p>選擇要種的種子。種子可以在晨霧村的雜貨鋪買。作物照現實時間生長，關掉遊戲也會繼續長。</p>${ss.map(k=>`<div class="item"><div><strong>${SEEDS[k].n} ×${p.seeds[k]||0}</strong><span>約 ${Math.round(SEEDS[k].grow/60)} 分鐘 · 收成 ${SEEDS[k].yield[0]}～${SEEDS[k].yield[1]} 個</span></div><button data-plant="${k}" ${p.seeds[k]?'':'disabled'}>種下</button></div>`).join('')}`}
 else if(mTab==='decor'){const fs=Object.keys(FURN);h=`<p>舒適度 <b class="gold">${comfort()}</b>。舒適度越高，在家睡覺後的 HP 上限加成越多（最多 +40%）。家具可以在雜貨鋪和道具店買。</p>
  <div class="skl">${fs.map(k=>`<div class="sk"><div class="skh"><strong>${FURN[k].n}</strong><span>舒適度 +${FURN[k].cf} · 擁有 ${p.furn[k]||0} · 已擺 ${p.home.items.filter(i=>i.f===k).length}</span></div><button class="wide" data-place="${k}" ${p.furn[k]&&WD.house?'':'disabled'}>擺放</button></div>`).join('')}</div>
  <p class="hint">按「擺放」後走到想放的位置按「放這裡」。走到家具旁邊可以收起來。</p>`}
 else if(mTab==='daily'){dailyGen();const r=dReward();
  h=`<p>每日任務每天換一次。完成後在這裡領獎：每個 <span class="gold">${r.gold} 金幣</span>、${r.xp} 經驗、藥水 ×1。</p><div class="skl">${p.daily.list.map((q,i)=>`<div class="sk"><div class="skh"><strong>${q.t}</strong><span>進度 ${q.prog} / ${q.n}</span></div><div class="xb"><i style="width:${q.prog/q.n*100}%"></i></div>
   <button class="wide" data-claim="${i}" ${q.claimed||q.prog<q.n?'disabled':''}>${q.claimed?'已領取':q.prog>=q.n?'領取獎勵':'進行中'}</button></div>`).join('')}</div><p class="hint">已完成的每日任務總數：${p.stat.dailies}</p>`}
 else if(mTab==='ach'){
  h=`<p>目前稱號：<b class="gold">${titleText()||'（無）'}</b>　已解鎖 ${p.ach.length} / ${ACH.length}</p><div class="skl">${ACH.map(a=>{const on=p.ach.includes(a.id),[v,n]=a.pr();return `<div class="sk" style="${on?'':'opacity:.7'}"><div class="skh"><strong style="color:${on?'#ffd36b':'#dfe6f2'}">${a.n}</strong><span>${a.d}</span></div>
   ${on?`<div class="row"><span>稱號</span><b>${a.title}</b></div><button class="wide" data-title="${a.id}" ${p.title===a.id?'disabled':''}>${p.title===a.id?'使用中':'使用這個稱號'}</button>`:`<div class="xb"><i style="width:${clamp(v/n,0,1)*100}%"></i></div><div class="row"><span>進度</span><b>${Math.min(v,n)} / ${n}</b></div>`}</div>`}).join('')}</div>`}
 else if(mTab==='story'){const cur=chapterOf(p.story),rc=recap();
  h=`<div class="cols"><div><h3>章節</h3>${CHAPTERS.filter(c=>c.at<=p.story).map(c=>`<div class="row" style="flex-direction:column;gap:2px"><span style="color:${c===cur?'#f2c66d':'#dfe6f2'};font-weight:900">${c.n} · ${c.t}${c===cur?'（目前）':''}</span><span style="font-size:13px;color:#9aa6bd">${c.d}</span></div>`).join('')}
   <p class="hint">目前主線：${QUESTS[p.story]}</p>
   ${p.story>=11?`<h3 style="margin-top:12px">鐘的共鳴</h3><div class="xb"><i style="width:${Math.min(1,reso()/RESOMAX)*100}%;background:#ffd36b"></i></div><div class="row"><span>願意一起拉鐘繩的人</span><b class="gold">${reso()} / ${RESOMAX}</b></div><p class="hint">救人、完成隊友個人故事、和大家變成朋友、把真相告訴鎮上，都會提高共鳴。</p>`:''}</div>
   <div><h3>你做過的選擇</h3>${rc.length?rc.map(s=>`<div class="row"><span>${s}</span></div>`).join(''):'<p class="hint">還沒有做過重要的選擇。</p>'}
   <p class="hint">選擇會改變之後的對話和劇情走向。</p></div></div>`}
 else if(mTab==='rel'){
  const met={elder:true,rin:p.story>=4,mika:p.story>=4,dou:p.story>=4,lia:p.story>=5,kaz:p.story>=5},here=WD.kind==='town';
  const TC={enemy:'#ff6b6b',cold:'#c9a07a',known:'#cfd6e4',friend:'#7dffb0',good:'#6fd3ff',best:'#ffd36b'};
  h=`<div class="skl">${Object.keys(NPCS).filter(id=>met[id]).map(id=>{const N=NPCS[id],v=p.rel[id],t=tierOf(v),lab=relLabel(id),col=p.partner===id?'#ff9ac8':TC[t];
   const gifts=Object.keys(GIFTS).filter(g=>p.gifts[g]>0).map(g=>`<button class="wide" data-give="${id}:${g}">送${GIFTS[g].n}</button>`).join(' ')+' '+Object.keys(p.foods).filter(f=>p.foods[f]>0).map(f=>`<button class="wide" data-gfood="${id}:${f}">送${RECIPES.find(r=>r.id===f).n}</button>`).join(' ');
   return `<div class="sk"><div class="skh"><strong style="color:${N.c==='#e8e2d6'?'#fff':N.c}">${N.n}</strong><span>${N.role}</span></div>
    <div class="row"><span>關係</span><b style="color:${col}">${lab}</b></div><div class="xb"><i style="width:${(v+100)/2}%;background:${col}"></i></div><div class="row"><span>好感度</span><b>${v}</b></div>${SIDE[id]?`<p class="hint" style="margin:4px 0">${sideStatus(id)}</p>`:''}
    ${here?`<button class="wide" data-talk="${id}">聊天</button> ${gifts} ${N.comp&&v>=70&&!p.partner?`<button class="wide" data-conf="${id}">告白</button>`:''}`:''}</div>`}).join('')}</div>
   <p class="hint">${here?'':'在村莊或城鎮才能聊天、送禮。'}好感來源：每次回村鎮第一次聊天、送禮（送對喜歡的東西加更多）、對話選擇、一起戰鬥。好感 70 以上可以告白，80 以上才會答應。好感太低會變成敵人。${p.partner?'伴侶在隊伍裡時，你的防禦 +3、暴擊 +3%，伴侶本身也會變強。':''}</p>`}
 else if(mTab==='party'){
  h=p.party.length?`<div class="skl">${p.party.map(cid=>{const c=COMP[cid],b=S.bots.find(x=>x.cid===cid);return `<div class="sk"><div class="skh"><strong>${c.n}</strong><span>${c.role} · Lv ${p.lv}</span></div><p>${c.d}</p>${b?`<div class="row"><span>HP</span><b>${b.down?'倒下':Math.ceil(b.hp)+' / '+b.max}</b></div>`:''}</div>`}).join('')}</div><p class="hint">隊友等級跟你一樣。倒下的隊友回到起始之鎮會自動復活。招募和離隊請到旅店。</p>`
   :'<p>目前沒有隊友。到起始之鎮的旅店可以招募機器人隊友。</p>'}
 else if(mTab==='shop'){
  h=G+`<div class="cols"><div><h3>購買</h3>
  <div class="item"><div><strong>${POTION.n}</strong><span>回復 ${POTION.heal} HP 並解毒 · ${POTION.price} 金幣</span></div><div style="display:flex;gap:6px;flex:none"><button data-pot="1" ${p.gold<POTION.price?'disabled':''}>買 1</button><button data-pot="5" ${p.gold<POTION.price*5?'disabled':''}>買 5</button></div></div>
  ${Object.keys(GIFTS).map(g=>`<div class="item"><div><strong>${GIFTS[g].n}</strong><span>送人的禮物 · ${GIFTS[g].price} 金幣 · 持有 ${p.gifts[g]}</span></div><button data-gift="${g}" ${p.gold<GIFTS[g].price?'disabled':''}>買 1</button></div>`).join('')}
  ${Object.keys(SEEDS).map(k=>`<div class="item"><div><strong>${SEEDS[k].n}</strong><span>種在晨霧村的菜園 · ${SEEDS[k].price} 金幣 · 持有 ${p.seeds[k]||0}</span></div><button data-seed="${k}" ${p.gold<SEEDS[k].price?'disabled':''}>買 1</button></div>`).join('')}
  ${Object.keys(FURN).map(k=>`<div class="item"><div><strong>${FURN[k].n}</strong><span>家具 · 舒適度 +${FURN[k].cf} · ${FURN[k].price} 金幣 · 擁有 ${p.furn[k]||0}</span></div><button data-furn="${k}" ${p.gold<FURN[k].price?'disabled':''}>買</button></div>`).join('')}
  ${SHOP.map(classItem).map(id=>{const it=ITEMS[id],own=p.bag.includes(id);return `<div class="item"><div><strong>${it.n}</strong><span>${desc(it)} · ${it.price} 金幣</span></div><button data-buy="${id}" ${own||p.gold<it.price?'disabled':''}>${own?'已擁有':'購買'}</button></div>`}).join('')}</div>
  <div><h3>賣出素材</h3>${Object.keys(p.mats).filter(k=>p.mats[k]>0&&MATS[k]).map(k=>`<div class="item"><div><strong>${matN(k)} ×${p.mats[k]}</strong><span>每個 ${MATS[k].v} 金幣</span></div><button data-sellm="${k}">賣 1</button></div>`).join('')||'<p class="hint">沒有素材。</p>'}
  <h3 style="margin-top:12px">賣出裝備</h3>${p.bag.filter(id=>!Object.values(p.eq).includes(id)).map(id=>{const it=ITEMS[id],v=Math.round(itemValue(it)*.4);return `<div class="item"><div><strong style="color:${RAR[it.r]}">${nm(id)}</strong><span>可賣 ${v} 金幣</span></div><button data-sell="${id}">賣出</button></div>`}).join('')||'<p class="hint">沒有可以賣的東西（裝備中的不能賣）。</p>'}</div></div>`}
 else if(mTab==='smith'){
  h=G+`<div class="skl">${['weapon','armor','acc'].map(s=>{const id=p.eq[s];if(!id)return '';const it=ITEMS[id],pl=p.plus[id]||0,cost=Math.round(itemValue(it)*.5*(pl+1));
   const gain=s==='weapon'?'攻擊 +2':s==='armor'?'防禦 +1、HP +6':'HP +5';
   return `<div class="sk"><div class="skh"><strong style="color:${RAR[it.r]}">${nm(id)}</strong><span>${desc(it,id)}</span></div>${pl>=10?'<p>已經強化到最高 +10。</p>':`<p>強化到 +${pl+1}：${gain}</p><div class="row"><span>成功率</span><b>${Math.round(UPRATE[pl]*100)}%</b></div><div class="row"><span>費用</span><b class="gold">${cost} 金幣</b></div><button class="wide" data-up="${id}" ${p.gold<cost?'disabled':''}>強化</button>`}</div>`}).join('')}</div><p class="hint">+3 以前一定成功，之後越來越難。失敗只會損失金幣，裝備不會壞。</p>`}
 else if(mTab==='inn'){
  h=`<div class="cols"><div><h3>休息</h3><p>在旅店休息會回滿 HP、解除中毒，並且存檔。</p><button class="wide" data-rest="1">休息一晚（免費）</button></div>
  <div><h3>招募隊友（最多 ${MAXPARTY} 人）</h3>${Object.keys(COMP).map(cid=>{const c=COMP[cid],inP=p.party.includes(cid);return `<div class="item"><div><strong>${c.n} · ${c.role}</strong><span>${c.d}</span></div><button data-rec="${cid}" ${!inP&&(p.party.length>=MAXPARTY||p.rel[cid]<-15)?'disabled':''}>${inP?'離隊':p.rel[cid]<-15?'不願意':'招募'}</button></div>`}).join('')}
  <p class="hint">隊友是機器人，會跟著你、自己打怪。隊友擊倒的怪物也算進任務，經驗值給你七成。</p></div></div>`}
 else if(mTab==='gate'){
  h=`<p>選擇要挑戰的樓層。每一層都要先擊倒足夠的怪物，祭壇才會打開。</p>${FLOORS.slice(1).map((F,i)=>{const fi=i+1,ok=fi<=p.unlocked,done=p.cleared.includes(fi);
   return `<div class="item"><div><strong>第 ${fi} 層 · ${F.n}</strong><span>建議等級 ${F.lv}+ · ${done?'已突破':ok?'未突破':'尚未開放'} · BOSS：${BOSSES[F.boss].n}</span></div><button data-go="${fi}" ${ok?'':'disabled'}>前往</button></div>`}).join('')}
   <div class="item"><div><strong>第 ${MAXFLOOR+1} 層</strong><span>製作中</span></div><button disabled>前往</button></div>`}
 else if(mTab==='board'){
  h=`<div class="cols"><div><h3>冒險者須知</h3>${['HP 歸零會回到起始之鎮，並掉落三成金幣。','地面出現紅色區域，代表 BOSS 要攻擊了，翻滾可以無敵閃過。','毒沼蛙的紫色口水會讓人中毒，喝藥水可以解毒。','泥甲蟹的殼很硬，傷害會被減少三成五。','在旅店休息會存檔；回城、突破樓層時也會自動存檔。'].map(s=>`<div class="row"><span>${s}</span></div>`).join('')}</div>
  <div><h3>最近的世界頻道</h3>${CHAT.slice(-5).reverse().map(c=>`<div class="row"><span>${c.who==='系統'?'':c.who+'：'}${c.msg}</span></div>`).join('')||'<p class="hint">很安靜。</p>'}</div></div>`}
 if(window.R3&&R3.ready&&RICH[mTab])h=RICH[mTab](h);$('mBody').innerHTML=h;$('mBody').dataset.tab=mTab;$('menu').dataset.tab=mTab;$('mTitle').textContent=TABN[mTab];$('mGold').textContent=p.gold.toLocaleString();enrich();for(const [k,v] of keep){const e=document.querySelector(`#mBody [data-keep="${k}"]`);if(e)e.scrollTop=v}}

$('mBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(richClick(d))return;
 if(d.add&&p.pts>0){p.base[d.add]++;p.pts--;recalc();sfx(700,.08,'sine',.04)}
 else if(d.eq){const it=ITEMS[d.eq];if(!canEquip(d.eq))return;p.eq[it.slot]=d.eq;recalc();sfx(520,.1,'sine',.04)}
 else if(d.music){closeMenu();openOpt()}
 else if(d.req){reqDone(d.req)}
 else if(d.eat){eat(d.eat)}
 else if(d.cook){cook(d.cook)}
 else if(d.plant){plant(d.plant);return}
 else if(d.place){closeMenu();S.placing=d.place;return}
 else if(d.seed){const s=SEEDS[d.seed];if(p.gold>=s.price){p.gold-=s.price;p.seeds[d.seed]=(p.seeds[d.seed]||0)+1;sfx(880,.1,'sine',.04)}}
 else if(d.furn){const f=FURN[d.furn];if(p.gold>=f.price){p.gold-=f.price;p.furn[d.furn]=(p.furn[d.furn]||0)+1;toast('買了 '+f.n+'，回小屋擺放吧','#ffd36b');sfx(880,.1,'sine',.04)}}
 else if(d.sellm){if(p.mats[d.sellm]>0){p.mats[d.sellm]--;p.gold+=MATS[d.sellm].v;sfx(660,.08,'sine',.04)}}
 else if(d.gfood){const [id,f]=d.gfood.split(':');closeMenu();giveFood(id,f);return}
 else if(d.claim){claimDaily(+d.claim)}
 else if(d.title){p.title=d.title;toast('稱號改為「'+titleText()+'」','#ffd36b')}
 else if(d.up&&0){}
 else if(d.town){closeMenu();toast('使用了回城水晶');goHome();return}
 else if(d.talk){closeMenu();chatWith(d.talk);return}
 else if(d.give){const [id,g]=d.give.split(':');closeMenu();giveGift(id,g);return}
 else if(d.conf){closeMenu();confess(d.conf);return}
 else if(d.gift){const g=GIFTS[d.gift];if(p.gold>=g.price){p.gold-=g.price;p.gifts[d.gift]++;sfx(880,.1,'sine',.04)}}
 else if(d.pot){const n=+d.pot;if(p.gold>=POTION.price*n){p.gold-=POTION.price*n;p.pot+=n;sfx(880,.1,'sine',.04)}}
 else if(d.buy){const it=ITEMS[d.buy];if(p.gold>=it.price&&!p.bag.includes(d.buy)){p.gold-=it.price;p.bag.push(d.buy);toast('買了 '+it.n);sfx(880,.1,'sine',.04)}}
 else if(d.sell){const it=ITEMS[d.sell];p.gold+=Math.round(itemValue(it)*.4);p.bag=p.bag.filter(x=>x!==d.sell);delete p.plus[d.sell];sfx(660,.1,'sine',.04)}
 else if(d.up){const id=d.up,it=ITEMS[id],pl=p.plus[id]||0,cost=Math.round(itemValue(it)*.5*(pl+1));if(p.gold<cost||pl>=10)return;p.gold-=cost;
  dprog('smith',1);if(R()<UPRATE[pl]){p.plus[id]=pl+1;toast(it.n+' 強化成功！+'+(pl+1),'#7dffe0');sfx(990,.3,'triangle',.06);if(pl+1>=5)chat('系統',p.name+' 把 '+it.n+' 強化到 +'+(pl+1),'sys')}
  else{toast('強化失敗…','#ff8a8a');sfx(120,.3,'sawtooth',.05)}recalc()}
 else if(d.rest){p.talked={};p.hp=p.max;p.poison=0;for(const x of S.bots)if(x.party){x.hp=x.max;x.down=false}save();toast('休息完畢，HP 全滿，已存檔','#7dff9b');sfx(660,.4,'sine',.05)}
 else if(d.rec){const cid=d.rec;if(p.party.includes(cid)){p.party=p.party.filter(x=>x!==cid);S.bots=S.bots.filter(x=>x.cid!==cid);toast(COMP[cid].n+' 離開了隊伍')}
  else if(p.party.length<MAXPARTY){p.party.push(cid);const nb=partyBot(cid,p.party.length-1,p.x+20,p.y+30);S.bots.push(nb);say(nb,'請多指教！');toast(COMP[cid].n+' 加入了隊伍','#7dffb0')}
  S.bots.filter(x=>x.party).forEach(x=>{x.slot=[2.3,3.95][p.party.indexOf(x.cid)]||3})}
 else if(d.go){closeMenu();enterScene(+d.go);return}
 renderMenu();save()});
$('mNav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){mTab=b.dataset.t;renderMenu()}});
$('mClose').addEventListener('click',()=>backMenu());
