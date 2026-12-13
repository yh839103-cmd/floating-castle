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
