/* 百層浮城：畫布、工具函式、音效、輸入 */
const $=id=>document.getElementById(id);
const cv=$('cv');let ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 const sc=Math.min(1,Math.max(.55,(H-185)/232));$('pad').style.transform=`scale(${sc})`}
addEventListener('resize',resize);resize();

const R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const angTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const adiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const rint=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[Math.floor(R()*a.length)];
let seed=1;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
const reseed=s=>{seed=s>>>0};

let AC=null;
function sfx(f,d,type,vol){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(40,f*.45),t+d);g.gain.setValueAtTime(vol||.04,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
/* 背景音樂：程式即時產生的原創旋律 */
let MUS=null,musOn=true;try{musOn=localStorage.getItem('fc.music')!=='0'}catch(e){}
const SCALES={village:[0,2,4,7,9],town:[0,2,4,7,9,12],field:[0,3,5,7,10],boss:[0,1,5,7,8],ink:[0,2,3,7,8]};
const MBASE={village:220,town:196,field:174.6,boss:146.8,ink:164.8};
function music(kind){if(!AC||(MUS&&MUS.kind===kind))return;stopMusic();if(!musOn)return;
 try{const g=AC.createGain();g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(.05,AC.currentTime+2);g.connect(AC.destination);
  const d=AC.createOscillator(),dg=AC.createGain();d.type='triangle';d.frequency.value=MBASE[kind]/2;dg.gain.value=.3;d.connect(dg).connect(g);d.start();
  const sc=SCALES[kind],boss=kind==='boss',tempo=boss?.17:.38;let step=0;
  const id=setInterval(()=>{if(!AC)return;const t=AC.currentTime;step++;
   if(boss&&step%4===1){const k=AC.createOscillator(),kg=AC.createGain();k.frequency.setValueAtTime(120,t);k.frequency.exponentialRampToValueAtTime(40,t+.15);kg.gain.setValueAtTime(.7,t);kg.gain.exponentialRampToValueAtTime(.001,t+.2);k.connect(kg).connect(g);k.start(t);k.stop(t+.22)}
   if(!boss&&R()<.38)return;
   const o=AC.createOscillator(),og=AC.createGain();o.type=boss?'sawtooth':'sine';
   const deg=sc[(step*3+(step>>3))%sc.length]+(step%16>11?12:0);o.frequency.value=MBASE[kind]*Math.pow(2,deg/12);
   og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(boss?.22:.42,t+.02);og.gain.exponentialRampToValueAtTime(.001,t+tempo*(boss?1.5:3.2));
   o.connect(og).connect(g);o.start(t);o.stop(t+tempo*3.3)},tempo*1000);
  MUS={kind,g,d,id}}catch(e){MUS=null}}
function stopMusic(){if(!MUS)return;clearInterval(MUS.id);const {g,d}=MUS;MUS=null;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+.6);d.stop(AC.currentTime+.7)}catch(e){}}
function initAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(e){AC=null}}

const keys={};let joy=null;

function circ(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function ell(x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function bar(x,y,w,h,v,c,bg){ctx.fillStyle=bg||'rgba(0,0,0,.55)';ctx.fillRect(x,y,w,h);ctx.fillStyle=c;ctx.fillRect(x,y,w*clamp(v,0,1),h)}
const hpCol=v=>v>.5?'#58e07a':v>.25?'#f2c64d':'#ff5252';

function makePattern(pal){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle=pal.g;g.fillRect(0,0,256,256);
 for(let i=0;i<600;i++){g.fillStyle=pal.d[i%4];g.fillRect(rnd()*256,rnd()*256,2,4+rnd()*5)}
 for(let i=0;i<16;i++){g.fillStyle=pal.fl[i%2];g.beginPath();g.arc(rnd()*256,rnd()*256,1.7,0,TAU);g.fill()}
 return ctx.createPattern(c,'repeat')}
function makeCobble(){const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');
 g.fillStyle='#6d6a66';g.fillRect(0,0,192,192);
 for(let y=0;y<192;y+=24)for(let x=(y/24%2)*16;x<208;x+=32){g.fillStyle=['#7d7973','#76726c','#837e77','#716d68'][(x+y)/8%4|0];g.fillRect(x-14,y+2,28,20);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x-14,y+2,28,3)}
 return ctx.createPattern(c,'repeat')}
