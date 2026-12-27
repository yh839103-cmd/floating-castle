/* 百層浮城：第一階段的怪物模型（兔子、史萊姆、角兔王），原創低多邊形造型 */
import * as T from './vendor/three.js';
import {OPT,TEX} from './r3d-mat.js';
import {merge,actorMat,shells,furMat,Char} from './r3d-models.js';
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

/* 灰風狼：四腳奔跑、撲咬，全身毛髮 */
function wolfG(c1,c2,c3){const hairy=l=>merge(l.filter(o=>o.g.type==='SphereGeometry'&&(o.c===c1||o.c===c2||o.c===c3))),n=OPT.low?5:13;
 const body=[{g:sph(14,10),c:c1,p:[0,.02,.3],s:[.29,.37,.44]},{g:sph(12,9),c:c1,p:[0,-.03,-.28],s:[.22,.25,.52]},{g:sph(12,9),c:c1,p:[0,.0,-.66],s:[.28,.31,.34]},{g:sph(10,8),c:c2,p:[0,.22,-.08],s:[.2,.16,.72]},{g:sph(10,8),c:c3,p:[0,-.16,.42],s:[.22,.24,.28]},{g:sph(12,9),c:c1,p:[0,.2,.62],r:[.7,0,0],s:[.24,.27,.38]}];
 const head=[{g:sph(14,10),c:c1,p:[0,.05,.08],s:[.235,.22,.25]},{g:sph(10,8),c:c3,p:[0,-.05,.3],s:[.115,.1,.23]},{g:sph(8,6),c:c2,p:[0,.02,.34],s:[.085,.06,.2]},{g:sph(8,6),c:'#17171c',p:[0,.015,.54],s:[.055,.045,.045]},{g:sph(8,6),c:c3,p:[0,-.12,.05],s:[.19,.13,.18]},...[-1,1].flatMap(s=>[{g:cone(.095,.3,7),c:c2,p:[s*.14,.29,-.02],r:[-.15,0,-s*.22],s:[1,1,.55]},{g:cone(.055,.2,6),c:'#c99a94',p:[s*.14,.27,.025],r:[-.15,0,-s*.22],s:[1,1,.4]},{g:cone(.018,.09,5),c:'#fffdf0',p:[s*.055,-.13,.44],r:[Math.PI,0,0]},{g:new T.BoxGeometry(.1,.025,.05),c:'#2c3038',p:[s*.105,.135,.265],r:[.3,0,-s*.45]}])];
 const jaw=[{g:sph(8,6),c:c3,p:[0,0,.17],s:[.085,.045,.19]},{g:sph(6,5),c:'#c0505a',p:[0,.025,.19],s:[.05,.02,.14]}];
 const tail=[0,1,2,3].map(i=>({g:sph(10,8),c:i>2?c3:c1,p:[0,-i*.05,-.14-i*.17],s:[.085+(i===1||i===2?.04:0),.09+(i===1||i===2?.04:0),.17]}));
 const leg=f=>[{g:sph(9,7),c:c1,p:[0,-.12,f?0:-.02],s:[.12,.24,f?.15:.2]},{g:sph(8,6),c:c1,p:[0,-.4,f?.01:-.09],r:[f?0:.35,0,0],s:[.07,.2,.08]},{g:sph(8,6),c:c3,p:[0,-.62,f?.02:-.07],s:[.055,.16,.06]},{g:sph(8,6),c:c3,p:[0,-.75,f?.07:0],s:[.08,.05,.12]}];
 return {body:merge(body),head:merge(head),jaw:merge(jaw),tail:merge(tail),lf:merge(leg(1)),lh:merge(leg(0)),eye:merge([-1,1].map(s=>({g:sph(7,5),c:'#fff',p:[s*.112,.1,.292],r:[0,s*.35,-s*.35],s:[.042,.027,.024]}))),fBody:shells(hairy(body),n,.055),fHead:shells(hairy(head.slice(0,1).concat(head[4])),n,.022),fTail:shells(hairy(tail),n,.075),fLf:shells(merge(leg(1).slice(0,1)),Math.ceil(n*.6),.03),fLh:shells(merge(leg(0).slice(0,1)),Math.ceil(n*.6),.03)}}
const WC={wolf:['#7c838e','#4d5460','#c9c8c4','#ffc83a'],snowwolf:['#dfe7ef','#a9bccd','#ffffff','#7fe6ff']};
class Wolf{constructor(k){const C=WC[k]||WC.wolf,g=once('wolf'+k,()=>wolfG(C[0],C[1],C[2]));this.mat=actorMat();this.fur=furMat(1);this.em=new T.MeshBasicMaterial({color:new T.Color(C[3]).multiplyScalar(3)});
  const mk=(q,p,f,par)=>{const m=new T.Mesh(q,this.mat);m.castShadow=m.receiveShadow=true;m.position.set(...p);if(f){const h=new T.Mesh(f,this.fur);h.receiveShadow=true;m.add(h)}(par||this.b).add(m);return m};
  this.root=new T.Group();this.b=new T.Group();this.root.add(this.b);this.body=mk(g.body,[0,.88,0],g.fBody);this.head=mk(g.head,[0,.42,.88],g.fHead,this.body);this.jaw=mk(g.jaw,[0,-.12,.14],null,this.head);this.head.add(new T.Mesh(g.eye,this.em));this.tail=mk(g.tail,[0,.12,-.9],g.fTail,this.body);
  this.L=[[-.19,.38,1],[.19,.38,1],[-.18,-.66,0],[.18,-.66,0]].map(([x,z,f])=>mk(f?g.lf:g.lh,[x,-.06,z],f?g.fLf:g.fLh,this.body));this.s=1.35;this.ang=0;this.ph=Math.random()*6;this.mv=0;this.px=null}
 anim(e,t,dt){Bunny.prototype.move.call(this,e,dt);this.root.position.set(e.x*K,0,e.y*K);let d=(e.face-this.ang)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.ang+=d*Math.min(1,dt*11);this.root.rotation.y=Math.PI/2-this.ang;
  const run=e.st==='chase',w=run?15:7,c=t*w+this.ph,m=this.mv,B=this.body,L=this.L;let y=.88,pit=0,hd=0,jw=.06,tl=Math.sin(t*3+this.ph)*.2,h=0,z=0;
  if(e.st==='wind'){y=.68;pit=.12;hd=-.1;jw=.42;z=-.2;tl=-.5;for(let i=0;i<4;i++)L[i].rotation.x=i<2?-.55:.5;this.b.position.x=Math.sin(t*55)*.02}
  else if(e.st==='lunge'){h=.55;pit=-.22;jw=.6;tl=.3;for(let i=0;i<4;i++)L[i].rotation.x=i<2?-1.15:1.1}
  else if(run&&m>.2){for(let i=0;i<4;i++)L[i].rotation.x=Math.sin(c+(i<2?0:2.6)+(i%2)*.45)*.95*m;h=Math.max(0,Math.sin(c+1))*.2*m;pit=Math.sin(c+.4)*.13*m;hd=-pit*.8-.05;jw=.2;tl=.35}
  else{for(let i=0;i<4;i++)L[i].rotation.x=Math.sin(c+(i===0||i===3?0:Math.PI))*.5*m;y+=Math.sin(c*2)*.02*m+(1-m)*Math.sin(t*2.2+this.ph)*.012;hd=(1-m)*Math.sin(t*.8+this.ph)*.12+.1*m}
  B.position.y=y;B.rotation.x=pit;this.head.rotation.x=hd;this.head.rotation.y=(1-m)*Math.sin(t*.6+this.ph)*.35;this.jaw.rotation.x=jw;this.tail.rotation.x=tl*.6+.25;this.tail.rotation.y=Math.sin(t*(run?9:3)+this.ph)*.25;this.b.position.y=h;this.b.position.z=z;if(e.st!=='wind')this.b.position.x=0;const s=this.s*(e.r/16);this.b.scale.setScalar(s)}
 dispose(){this.mat.dispose();this.fur.dispose();this.em.dispose()}}

/* 石冠巨像：岩塊拼成的守門者，胸口有核心 */
function rockM(){const m=new T.MeshStandardMaterial({flatShading:true,roughness:.93,envMapIntensity:1.5,vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.tR={value:TEX.rock};s.vertexShader='varying vec3 vO,vN0;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vN0=normal;');s.fragmentShader='varying vec3 vO,vN0;uniform sampler2D tR;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 w=pow(abs(normalize(vN0)),vec3(4.));w/=w.x+w.y+w.z;vec3 c=texture2D(tR,vO.zy*.33).rgb*w.x+texture2D(tR,vO.xz*.33).rgb*w.y+texture2D(tR,vO.xy*.33).rgb*w.z;diffuseColor.rgb*=c*5.2;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.145,.045),smoothstep(.45,.9,normalize(vN0).y)*.55);}')};m.customProgramCacheKey=()=>'golem';return m}
function rockG(seed,x,y,z){const g=new T.IcosahedronGeometry(1,OPT.low?2:3),a=g.attributes.position,v=new T.Vector3(),pl=[];let s=seed*9301+7;const q=()=>(s=(s*16807)%2147483647)/2147483647;q();q();for(let i=0;i<11;i++)pl.push([new T.Vector3(q()-.5,q()-.5,q()-.5).normalize(),.66+q()*.2]);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).normalize();let k=1;for(const [n,c] of pl){const d=v.dot(n);if(d>0)k=Math.min(k,c/d)}a.setXYZ(i,v.x*k*x,v.y*k*y,v.z*k*z)}g.computeVertexNormals();return g}
class Golem{constructor(){this.king=true;this.mat=rockM();this.gm=new T.MeshBasicMaterial();const R=l=>merge(l.map(([sd,s,p,r,c])=>({g:rockG(sd,...s),c:c||'#a39c92',p,r})));
  const g=once('golem',()=>({hip:R([[1,[.85,.6,.68],[0,0,0]],[2,[.5,.4,.5],[0,.45,.05]]]),chest:R([[3,[1.45,1.1,1],[0,.95,0]],[4,[.75,.6,.5],[.6,.55,.55],0,'#948c84'],[5,[.72,.6,.5],[-.6,.55,.55],0,'#948c84'],[6,[1.05,.62,.72],[0,1.75,-.25]],[7,[.6,.5,.45],[0,.25,.45]]]),
   head:R([[8,[.6,.56,.58],[0,.35,.12]],[9,[.66,.2,.3],[0,.55,.52],[.2,0,0],'#8a827a'],[10,[.42,.24,.3],[0,.05,.5],0,'#948c84'],...[0,1,2,3,4,5,6].map(i=>{const a=-2.2+i*.735;return [20+i,[.13,.4+(i===3?.18:0),.13],[Math.sin(a)*.5,.98+(i===3?.12:0),Math.cos(a)*.42+.1],[Math.cos(a)*.3,0,-Math.sin(a)*.3],'#c8b88a']})]),
   up:R([[11,[.72,.66,.7],[0,.05,0]],[12,[.4,.72,.4],[0,-.7,0]]]),fore:R([[13,[.52,.8,.52],[0,-.55,.05]],[14,[.72,.62,.7],[0,-1.4,.12]],[15,[.3,.28,.4],[.3,-1.75,.45]],[16,[.3,.28,.4],[-.28,-1.75,.45]],[17,[.26,.26,.36],[0,-1.8,.5]]]),leg:R([[18,[.5,.7,.52],[0,-.45,0]],[19,[.56,.55,.56],[0,-1.05,.04]],[21,[.62,.3,.8],[0,-1.42,.2]]]),
   glow:merge([{g:new T.IcosahedronGeometry(.3,1),c:'#fff',p:[0,1,.98]},...[-1,1].flatMap(s=>[{g:new T.BoxGeometry(.06,.62,.05),c:'#fff',p:[s*.42,1.28,.92],r:[-.25,0,-s*.7]},{g:new T.BoxGeometry(.06,.5,.05),c:'#fff',p:[s*.36,.62,1.02],r:[.2,0,s*.6]}])]),eye:merge([-1,1].map(s=>({g:sph(8,6),c:'#fff',p:[s*.23,.36,.68],s:[.1,.055,.05]})))}));
  const mk=(q,par,p,m)=>{const o=new T.Mesh(q,m||this.mat);o.castShadow=!m;o.receiveShadow=!m;o.position.set(...p);par.add(o);return o};this.root=new T.Group();this.b=new T.Group();this.root.add(this.b);this.hip=mk(g.hip,this.b,[0,1.75,0]);this.ch=mk(g.chest,this.hip,[0,.45,0]);mk(g.glow,this.ch,[0,0,0],this.gm);this.hd=mk(g.head,this.ch,[0,1.95,.35]);mk(g.eye,this.hd,[0,0,0],this.gm);
  this.A=[-1,1].map(s=>{const u=mk(g.up,this.ch,[s*1.62,1.35,0]),f=mk(g.fore,u,[0,-1.15,0]);return {u,f,s}});this.G=[-1,1].map(s=>mk(g.leg,this.b,[s*.62,1.6,0]));this.ang=Math.PI/2;this.rec=9;this.mv=0;this.px=null;this.q={y:0,lean:0,tw:0,hx:0,a:[0,0,.18,0,0,.18],e:[-.3,-.3]};this.gc=new T.Color()}
 anim(b,t,dt){Bunny.prototype.move.call(this,b,dt);const pr=b.wind?Math.min(1,Math.max(0,1-b.t/b.wind)):0,st=b.st;if(st!==this.st){if(st==='rec'){this.rec=0;this.from=this.st}this.st=st}this.rec+=dt;
  this.root.position.set(b.x*K,0,b.y*K);let d=(b.face-this.ang)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.ang+=d*Math.min(1,dt*10);this.root.rotation.y=Math.PI/2-this.ang;
  /* a：左右手的 [前後, 內外]；數值每幀往目標靠 */
  let y=0,lean=.08,tw=0,hx=0,a=[0,.18,0,.18],e=[-.35,-.35],lg=[0,0],k=9,sh=0;const c=Math.sin(t*(b.ph===2?6:4.6));
  if(st==='intro'){const u=Math.min(1,Math.max(0,1-b.t/1.6)),v=u*u*(3-2*u);y=-1.15*(1-v);lean=.75*(1-v)-.15*v;hx=.5*(1-v)-.35*v;a=[-.5*(1-v)-.2*v,.2+.55*v,-.5*(1-v)-.2*v,.2+.55*v];e=[-.9*(1-v)-.6*v,-.9*(1-v)-.6*v];k=20}
  else if(st==='swipeW'){tw=-.95*pr;a=[-.3,.35,-1.2*pr,.5+.85*pr];e=[-.6,-.5];lean=.1;y=-.15*pr}
  else if(st==='chargeW'){lean=.5*pr;y=-.4*pr;a=[.8*pr,.35,.8*pr,.35];e=[-1,-1];hx=-.35*pr;sh=.04}
  else if(st==='charge'){const q=Math.sin(t*17);lean=.72;y=-.2+Math.abs(q)*.22;a=[-1.35,.05,-1.35,.05];e=[-1.25,-1.25];lg=[q*.9,-q*.9];hx=-.5}
  else if(st==='slamW'){lean=-.38*pr;a=[-2.95*pr,.12,-2.95*pr,.12];e=[-.25,-.25];y=.12*pr;hx=-.25*pr;sh=.04*pr}
  else if(st==='rec'){if(this.from==='slamW'){lean=.85;a=[-1.25,.05,-1.25,.05];e=[-.05,-.05];y=-.75;k=this.rec<.16?45:6}else if(this.from==='swipeW'){tw=this.rec<.3?1.15:.2;a=[-.2,.3,-1.25,.05];e=[-.4,-.15];k=this.rec<.3?26:6}else{lean=.45;y=-.35;hx=.35;a=[-.25,.2,-.25,.2]}y+=Math.sin(t*4)*.03}
  else{lg=[c*.5*this.mv,-c*.5*this.mv];a=[-c*.42*this.mv,.2,c*.42*this.mv,.2];y=-Math.abs(c)*.12*this.mv+Math.sin(t*1.8)*.025;tw=c*.12*this.mv}
  const Q=this.q,m=1-Math.exp(-dt*k),L=(o,n,v)=>{o[n]+=(v-o[n])*m};L(Q,'y',y);L(Q,'lean',lean);L(Q,'tw',tw);L(Q,'hx',hx);for(let i=0;i<4;i++)L(Q.a,i,a[i]);L(Q.e,0,e[0]);L(Q.e,1,e[1]);
  this.hip.position.y=1.75+Q.y;this.ch.rotation.set(Q.lean,Q.tw,0,'YXZ');this.hd.rotation.x=Q.hx-Q.lean*.45;this.A.forEach((o,i)=>{o.u.rotation.set(Q.a[i*2],0,o.s*Q.a[i*2+1]);o.f.rotation.x=Q.e[i]});this.G.forEach((o,i)=>{o.rotation.x=lg[i];o.position.y=1.6+Math.min(0,Q.y)*.5;o.scale.y=1+Math.min(0,Q.y)*.28});this.b.position.x=sh?Math.sin(t*60)*sh:0;this.b.scale.setScalar(1.06);
  const pu=.75+.25*Math.sin(t*(b.ph===2?11:4)),w=st.endsWith('W')?1+pr*1.6:1;this.gm.color.copy(this.gc.set(b.ph===2?'#ff5a1c':'#5fe0d0')).multiplyScalar((st==='intro'?.4+pr*4:3.4)*pu*w)}
 dispose(){this.mat.dispose();this.gm.dispose()}}
/* 銀狐 Kaz 以敵人身分出現時 */
class KazFoe{constructor(){this.c=new Char({cls:'sword',cloak:'#9aa3b5',hair:'#d8d8e0',hs:3});this.root=this.c.root;this.mat=this.c.mat;this.ang=0;this.mv=0;this.px=null}
 anim(e,t,dt){Bunny.prototype.move.call(this,e,dt);const c=this.c;if(e.st==='wind')c.pose('1H_Melee_Attack_Slice_Horizontal',.1,.06);else if(e.st==='lunge')c.pose('1H_Melee_Attack_Stab',.3,.05);else if(this.mv>.3)c.base('Running_A',1.2);else c.base('Idle',1);this.root.position.set(e.x*K,0,e.y*K);let d=(e.face-this.ang)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.ang+=d*Math.min(1,dt*12);this.root.rotation.y=Math.PI/2-this.ang;c.update(dt)}
 dispose(){this.c.dispose()}}
export const makeFoe=k=>k==='rabbit'?new Bunny(false):k==='wolf'||k==='snowwolf'?new Wolf(k):k==='kaz'?new KazFoe():new Slime(k==='slime'?'#6cc654':'#8a7ad0');
/* 決鬥對手：和玩家同一套骨架 */
const DA={sword:[['1H_Melee_Attack_Slice_Horizontal',.12,.5],['1H_Melee_Attack_Slice_Diagonal',.26,.6],['1H_Melee_Attack_Stab',.12,.5],['1H_Melee_Attack_Chop',.34,.72]],great:[['2H_Melee_Attack_Slice',.2,.6],['2H_Melee_Attack_Chop',.24,.7]],dagger:[['Dualwield_Melee_Attack_Slice',.38,.55],['Dualwield_Melee_Attack_Slice',.55,.78],['Dualwield_Melee_Attack_Chop',.24,.62]],bow:[['1H_Ranged_Shoot',.05,.5]],heal:[['Spellcast_Shoot',.15,.6]]};
class Duelist{constructor(L){this.c=new Char(L);this.cls=L.cls;this.root=this.c.root;this.mat=this.c.mat;this.ang=Math.PI/2}
 anim(e,t,dt){const c=this.c,L=DA[this.cls]||DA.sword,q=e.wind?Math.min(1,Math.max(0,1-e.t/e.wind)):0,s=e.st,two=this.cls==='great';let face=e.face;
  if(e.brk>0||s==='ko')c.base('Sit_Floor_Idle',1);else if(s==='intro'){if(q>.45&&q<.8)c.pose(two?'2H_Melee_Attack_Chop':'1H_Melee_Attack_Chop',.3+.06*Math.sin(q*30),.18);else c.base(two?'2H_Melee_Idle':'Idle',1)}
  else if(s==='cheer')c.base('Cheer',1);
  else if(s==='cutW'||s==='cut'){const a=L[(s==='cutW'?e.ci:e.ci-1)%L.length];c.pose(a[0],s==='cutW'?a[1]+(a[2]-a[1])*.5*q*q:a[1]+(a[2]-a[1])*(.55+.45*q),.05)}
  else if(s==='shotW')c.pose('1H_Ranged_Shoot',.05+q*.3,.08);else if(s==='dashW')c.pose('1H_Melee_Attack_Stab',.12*q,.1);else if(s==='dash')c.pose('1H_Melee_Attack_Stab',.26,.05);
  else if(s==='jumpW')c.pose('Jump_Full_Short',.14*q,.1);else if(s==='jump')c.pose(two?'2H_Melee_Attack_Chop':'1H_Melee_Attack_Chop',q<.7?.36:.36+(q-.7)*1.2,.08);
  else if(s==='guard')c.pose('Blocking',.3,.07);else if(s==='roll'){c.pose('Dodge_Forward',.05+q*.9,.04);face=e.ra}else if(s==='stag')c.pose('Blocking',.7,.06);
  else if(e.moving)c.base('Running_A',1);else c.base(two?'2H_Melee_Idle':'Idle',1);
  this.root.position.set(e.x*K,(e.h||0),e.y*K);let d=(face-this.ang)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.ang+=d*Math.min(1,dt*15);this.root.rotation.y=Math.PI/2-this.ang;c.update(dt)}
 dispose(){this.c.dispose()}}
export const makeBoss=(k,b)=>b&&b.duel?new Duelist(b.look):k==='golem'?new Golem():new King();
