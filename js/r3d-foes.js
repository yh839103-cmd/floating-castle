/* 百層浮城：第一階段的怪物模型（兔子、史萊姆、角兔王），原創低多邊形造型 */
import * as T from './vendor/three.js';
import {OPT} from './r3d-mat.js';
import {merge,actorMat,shells,furMat} from './r3d-models.js';
const K=1/25,sph=(a,b)=>new T.SphereGeometry(1,Math.round((a||12)*(OPT.low?.9:1.8)),Math.round((b||9)*(OPT.low?.9:1.8))),cone=(r,h,n)=>new T.ConeGeometry(r,h,n||8);
const G={};const once=(k,f)=>G[k]||(G[k]=f());

/* 兔子基本形，面向 +z。king 會換成角兔王的配色與裝飾 */
export function bunny(king,plain){const F=king?'#d9c4a2':'#eadfcd',L='#fff8ec',D=king?'#8a6a4c':'#cdb89c';
 const body=[{g:sph(14,10),c:F,p:[0,.5,-.12],s:[.46,.43,.55]},{g:sph(10,8),c:L,p:[0,.42,.1],s:[.33,.33,.38]},{g:sph(14,10),c:F,p:[0,.86,.38],s:[.36,.34,.35]},{g:sph(8,6),c:L,p:[0,.77,.62],s:[.18,.13,.14]},{g:sph(6,5),c:'#e88a9a',p:[0,.83,.75],s:.045},{g:sph(8,6),c:L,p:[0,.55,-.68],s:.17},
  ...[-1,1].flatMap(s=>[{g:sph(8,6),c:king?'#b01818':'#3a1a1c',p:[s*.2,.92,.65],s:[.065,.085,.05]},{g:sph(5,4),c:'#fff',p:[s*.185,.95,.695],s:.022},{g:sph(8,6),c:'#f3b6b6',p:[s*.27,.8,.6],s:[.07,.045,.04]}])];
 const ear=[-1,1].flatMap(s=>[{g:sph(8,8),c:F,p:[s*.15,.36,-.05],r:[-.18,0,-s*.22],s:[.1,.42,.07]},{g:sph(8,8),c:'#e8a0ac',p:[s*.15,.36,.0],r:[-.18,0,-s*.22],s:[.06,.33,.05]}]);
 const hind=[-1,1].flatMap(s=>[{g:sph(10,8),c:F,p:[s*.34,.02,0],s:[.18,.26,.3]},{g:sph(8,6),c:L,p:[s*.36,-.22,.2],s:[.12,.08,.26]}]);
 const fore=[-1,1].map(s=>({g:sph(8,6),c:L,p:[s*.2,0,0],s:[.1,.2,.12]}));
 if(king){
  body.push({g:cone(.13,.34,8),c:'#a87a2c',p:[0,1.16,.6],r:[.75,0,0]},{g:cone(.1,.34,8),c:'#f0c45a',p:[0,1.3,.73],r:[.75,0,0]},{g:cone(.065,.36,8),c:'#ffe9a8',p:[0,1.45,.87],r:[.75,0,0]}); // 金角
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2;body.push({g:cone(.13,.4,5),c:i%2?D:'#6e5038',p:[Math.sin(a)*.38,.68+Math.cos(a)*.24,.14],r:[-1.1+Math.cos(a)*.2,0,-Math.sin(a)*1.1]})} // 鬃毛
  for(let i=0;i<9;i++){const a=(i/9)*Math.PI*2;body.push({g:cone(.07,.26,4),c:i%3?'#5f9a4a':'#e8c04a',p:[Math.sin(a)*.27,1.13,.33+Math.cos(a)*.24],r:[Math.cos(a)*.75,0,-Math.sin(a)*.75]})} // 葉冠
  for(const s of [-1,1])body.push({g:new T.BoxGeometry(.17,.05,.06),c:'#4a3222',p:[s*.2,1.03,.66],r:[0,0,s*.4]},{g:new T.DodecahedronGeometry(.2),c:'#7d8a72',p:[s*.36,.82,-.1]},{g:sph(7,5),c:'#6fa552',p:[s*.36,.95,-.1],s:[.18,.09,.18]})}
 const hairy=l=>l.filter(o=>o.g.type==='SphereGeometry'&&(o.c===F||o.c===L)),n=OPT.low?(king?9:5):king?22:12,ln=king?.1:.075;
 return {body:merge(body),ear:merge(ear),hind:merge(hind),fore:merge(fore),...(plain?{}:{fBody:shells(merge(hairy(body)),n,ln),fHind:shells(merge(hairy(hind)),n,ln),fFore:shells(merge(hairy(fore)),n,ln*.7),fEar:shells(merge(hairy(ear)),8,ln*.35)})}}

class Bunny{constructor(king){const g=once(king?'king':'rabbit',()=>bunny(king));this.king=king;this.mat=actorMat();const mk=(x,y,z)=>{const m=new T.Mesh(x,this.mat);m.castShadow=true;m.position.set(0,y,z);return m};
  this.root=new T.Group();this.b=new T.Group();this.root.add(this.b);this.body=mk(g.body,0,0);this.ear=mk(g.ear,1.1,.3);this.hind=mk(g.hind,.3,-.32);this.fore=mk(g.fore,.18,.3);this.b.add(this.body,this.ear,this.hind,this.fore);this.fur=furMat();for(const [o,f] of [[this.body,g.fBody],[this.hind,g.fHind],[this.fore,g.fFore],[this.ear,g.fEar]]){const m=new T.Mesh(f,this.fur);m.receiveShadow=true;o.add(m);o.receiveShadow=true}
  this.s=king?2.9:1.1;this.b.scale.setScalar(this.s);this.ang=0;this.ph=Math.random()*6;this.px=null;this.mv=0}
 hop(h,legs,pitch,sq){const s=this.s;this.b.position.y=h;this.b.rotation.x=pitch||0;this.b.scale.set(s*(1+(sq||0)*.5),s*(1-(sq||0)),s*(1+(sq||0)*.5));this.hind.rotation.x=legs;this.fore.rotation.x=-legs;this.ear.rotation.x=-legs*.5}
 move(e,dt){if(this.px==null){this.px=e.x;this.py=e.y}const d=Math.hypot(e.x-this.px,e.y-this.py);this.px=e.x;this.py=e.y;if(dt>0)this.mv+=((d/dt>14?1:0)-this.mv)*Math.min(1,dt*10)}
 at(e,dt,off){this.root.position.set(e.x*K,0,e.y*K);const f=e.face+(off||0);let d=(f-this.ang)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.ang+=d*Math.min(1,dt*(off?30:12));this.root.rotation.y=Math.PI/2-this.ang}
 anim(e,t,dt){this.move(e,dt);this.at(e,dt);
  if(e.st==='wind')this.hop(0,.2,-.18,.22+Math.sin(t*50)*.03);else if(e.st==='lunge')this.hop(.55,1.1,.25,-.12);
  else{const c=Math.sin(t*(e.st==='chase'?13:9)+this.ph),h=Math.max(0,c)*.5*this.mv;this.hop(h,c*.7*this.mv,-c*.12*this.mv,this.mv<.3?Math.sin(t*3+this.ph)*.03:c<0?-c*.1*this.mv:0);if(this.mv<.3)this.ear.rotation.z=Math.sin(t*2+this.ph)*.08}}
 dispose(){this.mat.dispose();this.fur.dispose()}}
class King extends Bunny{constructor(){super(true);this.rec=9}
 anim(b,t,dt){this.move(b,dt);const pr=b.wind?Math.min(1,Math.max(0,1-b.t/b.wind)):0,st=b.st;let off=0;if(st!==this.st){if(st==='rec'){this.rec=0;this.from=this.st}this.st=st}this.rec+=dt;
  if(st==='swipeW')off=-.75*pr;if(st==='rec'&&this.from==='swipeW'&&this.rec<.28)off=1.3*Math.sin(this.rec/.28*Math.PI);this.at(b,dt,off);const sh=Math.sin(t*60)*.05;this.b.position.x=st.endsWith('W')?sh:0;
  if(st==='intro')this.hop(Math.max(0,Math.sin(t*6))*.2,.2,-.45,-.08);
  else if(st==='swipeW')this.hop(0,.3,-.3*pr,.05);
  else if(st==='chargeW')this.hop(0,Math.sin(t*22)*.5,.32*pr,.16);
  else if(st==='charge')this.hop(Math.abs(Math.sin(t*16))*.5,Math.sin(t*16)*1.1,.38,-.08);
  else if(st==='slamW'){const j=pr<.35?0:(pr-.35)/.65;this.hop(Math.sin(j*Math.PI)*4.6,j?.9:.1,j?-.35+j*.6:.1,j?-.1:.25*pr/.35)}
  else if(st==='rec')this.hop(0,.1,.1,this.from==='slamW'&&this.rec<.25?.3:.08+Math.sin(t*9)*.05);
  else{const c=Math.sin(t*7);this.hop(Math.max(0,c)*.6*this.mv,c*.6*this.mv,-c*.1*this.mv,c<0?-c*.09*this.mv:Math.sin(t*3)*.02)}}}
class Slime{constructor(c){this.mat=actorMat({transparent:true,opacity:.86});this.root=new T.Group();this.b=new T.Group();this.root.add(this.b);
  const g=once('sl'+c,()=>{const s=sph(18,12),a=s.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<-.3)a.setY(i,-.3-(-.3-y)*.15);else if(y>.5)a.setY(i,y+(y-.5)*.35);const k=y<0?1.1:1;a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}s.computeVertexNormals();return merge([{g:s,c,p:[0,.42,0]}])});
  const f=once('sf',()=>merge([...[-1,1].flatMap(s=>[{g:sph(8,6),c:'#17300f',p:[s*.3,.62,.88],s:[.1,.15,.07]},{g:sph(5,4),c:'#fff',p:[s*.27,.68,.95],s:.04}]),{g:new T.TorusGeometry(.12,.03,5,8,Math.PI),c:'#17300f',p:[0,.45,.98],r:[0,0,Math.PI]},{g:sph(7,5),c:'#f4ffe8',p:[-.4,1.12,.32],r:[0,0,.6],s:[.2,.09,.12]}]));
  this.fm=actorMat();const m=new T.Mesh(g,this.mat);m.castShadow=true;this.b.add(m,new T.Mesh(f,this.fm));
  for(let i=0;i<3;i++){const c2=new T.Mesh(once('sb',()=>merge([{g:sph(6,5),c:'#d8ffc0'}])),this.fm);c2.scale.setScalar(.07+i*.03);c2.position.set([-.3,.35,.05][i],[.25,.5,.3][i],[-.2,-.1,.4][i]);this.b.add(c2)}
  this.ang=0;this.ph=Math.random()*6}
 anim(e,t,dt){this.root.position.set(e.x*K,0,e.y*K);let d=(e.face-this.ang)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.ang+=d*Math.min(1,dt*8);this.root.rotation.y=Math.PI/2-this.ang;
  const c=Math.sin(t*6+this.ph);let sq=c*.12,h=Math.max(0,c)*.16;if(e.st==='wind'){sq=-.32+Math.sin(t*50)*.03;h=0}else if(e.st==='lunge'){sq=.2;h=.5}const s=.68*(e.r/15);this.b.scale.set(s*(1-sq*.6),s*(1+sq),s*(1-sq*.6));this.b.position.y=h}
 dispose(){this.mat.dispose();this.fm.dispose()}}
export const makeFoe=k=>k==='rabbit'?new Bunny(false):new Slime(k==='slime'?'#6cc654':'#8a7ad0');
export const makeKing=()=>new King();
