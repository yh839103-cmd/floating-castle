/* 百層浮城：3D 繪圖層（Three.js）。
   只負責畫面：讀 S、p、WD 這些遊戲狀態來畫，不改任何戰鬥、劇情或存檔資料。
   2D 的 x,y 對應 3D 地面的 x,z，25 像素 = 1 單位。目前支援晨霧村（-1）與新手原野（-2），其他場景仍走 ui.js 的 2D 繪圖。 */
import {skillFx} from './r3d-skill.js';
import * as T from './vendor/three.js';
import {loadModels,Char,tint,merge} from './r3d-models.js';
import {RU,WL} from './r3d-swamp.js';
import {makeFoe,makeBoss} from './r3d-foes.js';
import {buildWorld,townDusk,townTheme} from './r3d-world.js';

import {U,OPT,loadTex,skyMesh} from './r3d-mat.js';
import {Post} from './r3d-post.js';
import {Studio,addFace,animFace} from './r3d-items.js';
import {buildDio,dioTheme} from './r3d-map.js';

const K=1/25,SCENES=[0,1,2,3,-1,-2];
let pref=new URLSearchParams(location.search).get('gfx');try{pref=pref||localStorage.getItem('fc.gfx')}catch(e){}
const TOUCH=matchMedia('(pointer:coarse)').matches,LV={low:0,mid:1,high:2,ultra:3,max:4},LN=['流暢','中','高','極致','超高清'];
let lv=pref in LV?LV[pref]:TOUCH?0:3,auto=!(pref in LV);const LOW=lv<2&&(TOUCH||pref==='low');OPT.low=LOW;
const gl=document.getElementById('gl');
const R3=window.R3={ready:false,failed:false,active:false,yaw:0,pitch:.5,zoom:1,low:LOW};

const CAPS=[2.1e6,2.8e6,4e6,5.6e6,7.4e6];
let ft=0,fn=0,lastNow=0,step=0,lite=false,base=0,upAt=0,noUp=false,hold=0,told=0;const STEPS=[1,1,.85,.72,.6];
let rd,scene,camera,sun,world=null,curWD=null,curS=null,lastT=0,pvScene,pvCam,pvChar=null,pvKey='',res=1,camDist=14,post,fxL,look3=0,bPitch=0,shock=null,kick=0,envRT=null,fill,lift=0,studio=null,dio=null,dioWD=null,ck=0,cine=null,lastNow2=0,rdt=.016,mk=0;
const views=new Map(),dying=[];
const v3=new T.Vector3(),m4=new T.Matrix4(),qt=new T.Quaternion(),col=new T.Color();

/* ---------- 啟動 ---------- */
try{
 rd=new T.WebGLRenderer({canvas:gl,antialias:false,alpha:true,powerPreference:'high-performance'});rd.toneMapping=T.ACESFilmicToneMapping;
 rd.shadowMap.enabled=true;rd.shadowMap.type=LOW?T.PCFShadowMap:T.PCFSoftShadowMap;
 scene=new T.Scene();camera=new T.PerspectiveCamera(44,1,.3,900);
 sun=new T.DirectionalLight('#fff',5);sun.castShadow=true;
 const sc=sun.shadow.camera,e=LOW?17:30;sc.left=sc.bottom=-e;sc.right=sc.top=e;sc.near=1;sc.far=150;sun.shadow.mapSize.setScalar(LOW?1024:4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
 fxL=new T.PointLight('#8fe8ff',0,11,1.6);fill=new T.DirectionalLight('#b9cdf5',1);scene.add(sun,sun.target,fxL,fill,fill.target);
 pvScene=new T.Scene();pvScene.add(new T.HemisphereLight('#cfe4ff','#6a5a48',2.2));const pl=new T.DirectionalLight('#ffe0b0',4);pl.position.set(2.5,4,4);const pb2=new T.DirectionalLight('#7fc8ff',4);pb2.position.set(-3,3,-4);pvScene.add(pl,pb2);
 pvCam=new T.PerspectiveCamera(28,1,.1,30);pvCam.position.set(0,1.9,6.2);pvCam.lookAt(0,1.12,0);
 post=new Post(rd,sun);
 gl.addEventListener('webglcontextlost',e=>{e.preventDefault();R3.ready=false});
 gl.addEventListener('webglcontextrestored',()=>{curWD=null;R3.ready=true});
 addEventListener('resize',size);size();setLv(lv,true);
 Promise.all([loadModels(new URL('../assets/models.bin',import.meta.url)),loadTex(new URL('../assets/tex/',import.meta.url),Math.min(LOW?4:16,rd.capabilities.getMaxAnisotropy()))]).then(()=>{U.uSunC.value.set('#ffd6a0').multiplyScalar(3);U.uHor.value.set('#c9c0c8');initFx();window.__IT=ITEMS;studio=new Studio(rd,gl);R3.ready=true}).catch(fail);
}catch(e){fail(e)}
function fail(e){console.error('3D 無法啟動，改用 2D',e);R3.failed=true}
/* 每檔都有像素上限：高解析度螢幕或系統縮放不會把運算量疊到爆 */
function size(){const pr=devicePixelRatio||1,d=Math.min(lv>3?Math.max(pr,1)*1.5:Math.min([1,1.25,1.5,2][lv],pr),Math.sqrt(CAPS[lv]/(innerWidth*innerHeight)))*res;rd.setPixelRatio(d);rd.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(post)post.size(gl.width,gl.height)}

/* 畫質：0 流暢、1 中、2 高、3 極致。自動模式太慢會往下調，按 G 可手動切換 */
function setLv(n,quiet,keep){lv=n;if(!keep){res=1;step=0;lite=false;base=0;upAt=0;noUp=false}hold=performance.now()+1500;ft=fn=0;post.q={ao:n>0?1:0,vol:[0,10,16,24,24][n],msaa:n>1?4:2};size();if(world)world.grass.userData.density([.3,.5,.8,1,1][n]);if(!quiet)toast('畫質：'+LN[n]+(auto?'（自動）':''),'#8ff7ea')}
R3.gfx=()=>{auto=false;setLv((lv+1)%5);try{localStorage.setItem('fc.gfx',Object.keys(LV)[lv])}catch(e){}};
R3.sky=()=>townSky(true);R3.cut=()=>U.uCutK.value;R3.dusk=()=>duskK;let gpuN='';Object.defineProperty(R3,'gpu',{get(){if(gpuN||!rd)return gpuN;const G=rd.getContext(),x=G.getExtension('WEBGL_debug_renderer_info'),n=String(x?G.getParameter(x.UNMASKED_RENDERER_WEBGL):G.getParameter(G.RENDERER)),q=/^ANGLE \((.*)\)$/.exec(n);return gpuN=(q?q[1].split(', ')[1]||q[1]:n).replace(/ (Direct3D|OpenGL|\(0x).*$/,'')}});
R3.viewOf=o=>views.get(o);R3.post=()=>post;R3.scene=()=>scene;R3.perf=()=>({lv,step,res,lite,noUp,px:gl.width*gl.height,w:gl.width,h:gl.height,name:LN[lv]});R3.camPos=()=>camera.position.toArray();
R3.setGfx=n=>{told=0;auto=n<0;if(n<0)setLv(TOUCH?0:3,true);else setLv(n,true);try{n<0?localStorage.removeItem('fc.gfx'):localStorage.setItem('fc.gfx',Object.keys(LV)[lv])}catch(e){}};
Object.defineProperties(R3,{lv:{get:()=>lv},auto:{get:()=>auto}});
/* 自動降載（手動選的畫質也適用）：先讓影子隔格更新，再分段降解析度；完全沒幫助就還原。自動模式最後才換檔 */
const setStep=n=>{const r0=res;step=n;lite=n>0;res=STEPS[n];hold=performance.now()+700;ft=fn=0;if(res!==r0)size()};
function adapt(){const n=performance.now(),d=n-lastNow;lastNow=n;if(n<hold||d>2500||document.hidden)return;ft+=d;fn++;if(ft<1100||fn<3)return;const a=ft/fn;ft=fn=0;
 if(a>21){if(step===4&&!auto&&a>30&&!told){told=1;toast('「'+LN[lv]+'」對這台裝置太重，建議調低一檔畫質','#ffcf8a')}
  if(upAt&&n-upAt<9000)noUp=true;upAt=0;if(!step)base=a;
  if(step<4)setStep(step+1);else if(auto&&lv>0)setLv(lv-1);else if(base&&a>base*.93){base=0;setStep(1);hold=Infinity}}
 else if(step&&!noUp&&a<17.5){if(!upAt)upAt=n;else if(upAt>0&&n-upAt>15000){upAt=n;setStep(step-1)}}}

/* ---------- 給遊戲用的介面 ---------- */
R3.want=()=>!R3.failed&&!!WD&&SCENES.includes(WD.fi);
R3.show=on=>{if(R3.active!==on){R3.active=on;gl.style.display=on?'block':'none'}};
R3.rot=(mx,my)=>{const c=Math.cos(R3.yaw),s=Math.sin(R3.yaw);return [mx*c+my*s,my*c-mx*s]};
R3.turn=(dx,dy)=>{dx*=SET.cam;dy*=SET.inv?-SET.cam:SET.cam;R3.yaw=(R3.yaw-dx*.007)%(Math.PI*2);R3.pitch=clamp(R3.pitch+dy*.004,.1,1.2)};
R3.wheel=d=>{R3.zoom=clamp(R3.zoom*(1+d*.001),.5,1.7)};
/* 世界座標 → 螢幕座標（給名牌、傷害數字用），看不到就回 null */
function scr(x,y,h){v3.set(x*K,h,y*K).project(camera);if(v3.z>1||Math.abs(v3.x)>1.15||Math.abs(v3.y)>1.15)return null;return {x:(v3.x+1)*W/2,y:(1-v3.y)*H/2}}

/* ---------- 特效物件池 ---------- */
let quad,decMat,parts,arrowG,orbG,coinG,bladeQ;const pools={dec:[],shot:[],orb:[]};const used={dec:0,shot:0,orb:0};
const DEC_V=`varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
/* uM：0 圓形/扇形地面標記、1 長條、2 劍光、3 柔光 */
const DEC_F=`varying vec2 vP;uniform int uM;uniform vec3 uC;uniform vec4 uA;uniform vec3 uS;uniform float uG;
void main(){float r=length(vP),a=atan(vP.y,vP.x),al=0.;vec3 c=uC;
 if(uM==0){if(r>1.||abs(a)>uA.x||r<uA.w)discard;float e=smoothstep(uS.z,0.,1.-r);if(uA.x<3.1)e=max(e,smoothstep(uS.z,0.,(uA.x-abs(a))*r));
  al=uS.x+e*uS.y;if(r<uA.y)al+=uA.z;}
 else if(uM==1){vec2 d=1.-abs(vP);float e=smoothstep(uS.z,0.,min(d.x*2.,d.y));al=uS.x+e*uS.y;if(vP.x*.5+.5<uA.y)al+=uA.z;}
 else if(uM==2){float h=uA.x,u=clamp((a*uA.w+h)/(2.*h),0.,1.);if(abs(a)>h)discard;float hd=.35+uA.y*1.6,tr=smoothstep(hd-1.05,hd-.1,u)*(1.-smoothstep(hd,hd+.12,u));if(h<3.1)tr*=smoothstep(0.,.18,u)*smoothstep(1.,.88,u);
  float inn=mix(.93,uS.z,sin(u*3.1416));if(h>3.1)inn=uS.z;float b=smoothstep(inn,.96,r)*(1.-smoothstep(.965,1.,r));
  al=b*tr*uA.z*1.7;c=mix(uC,vec3(1.),smoothstep(.45,.95,b));}
 else{al=pow(max(0.,1.-r),2.)*uA.z;}
 if(al<.004)discard;gl_FragColor=vec4(c*uG,min(al,1.));
 #include <colorspace_fragment>
}`;
function initFx(){
 quad=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
 decMat=new T.ShaderMaterial({vertexShader:DEC_V,fragmentShader:DEC_F,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uM:{value:0},uC:{value:new T.Color()},uA:{value:new T.Vector4()},uS:{value:new T.Vector3()},uG:{value:1}}});
 parts=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:new T.Color(3.2,3.2,3.2)}),260);parts.instanceMatrix.setUsage(T.DynamicDrawUsage);parts.setColorAt(0,col.set('#fff'));parts.frustumCulled=false;parts.count=0;scene.add(parts);
 arrowG=merge([{g:new T.CylinderGeometry(.03,.03,1.1,5),c:'#c9a878',r:[Math.PI/2,0,0]},{g:new T.ConeGeometry(.1,.28,6),c:'#ffffff',p:[0,0,.62],r:[Math.PI/2,0,0]},{g:new T.BoxGeometry(.18,.02,.25),c:'#ffffff',p:[0,0,-.5]}]);
 orbG=new T.IcosahedronGeometry(1,1);coinG=new T.CylinderGeometry(.2,.2,.07,10).rotateX(Math.PI/2)}
function take(k,make){const P=pools[k];let o=P[used[k]];if(!o){o=make();P.push(o);scene.add(o)}used[k]++;o.visible=true;return o}
/* 地面標記／劍光。a 是 2D 的角度，w 是半角 */
function dec(x,y,rx,o){const m=take('dec',()=>new T.Mesh(quad,decMat.clone())),u=m.material.uniforms,M=o.m||0;
 m.position.set(x*K,o.h||(bogAt(x,y)?.2:.05)+used.dec*.0015,y*K);m.rotation.set(o.tilt||0,-(o.a||0),0,'YXZ');m.scale.set(rx*K,1,(o.ry||rx)*K);
 u.uM.value=M;u.uG.value=o.g||(M===2?2.4:o.add?1.7:1.5);u.uC.value.set(o.c);u.uA.value.set(o.w==null?3.2:o.w,o.prog||0,o.pa||0,M===2?o.dir||1:o.inner||0);u.uS.value.set(o.fill||0,o.edge||0,o.th||.06);
 const b=o.add?T.AdditiveBlending:T.NormalBlending;if(m.material.blending!==b)m.material.blending=b;m.renderOrder=o.h?5:bogAt(x,y)?4:2;return m}
const bogAt=(x,y)=>WD.fi===2&&Math.hypot(x-WD.arena.x,y-WD.arena.y)>WD.arena.r+38;

/* ---------- 角色與怪物 ---------- */
const CHARKEY=d=>[d.cls,d.cloak,d.hair,d.hs,d.old?1:0,d.eye||'',d.wp||'',d.ar||'',d.ac||'',d.pl||0].join();
const gearOf=()=>{const w=p.eq.weapon,n=p.plus[w]||0;return {wp:w&&ITEMS[w]&&ITEMS[w].wt===p.cls?w:'',ar:p.eq.armor||'',ac:p.eq.acc||'',pl:n>=6?2:n>=3?1:0}};
const EYE0='#2f9e97';
function view(o,make){let v=views.get(o);if(!v){v=make();v.o=o;views.set(o,v);scene.add(v.root)}v.seen=true;return v}
function charView(o,d){const k=CHARKEY(d);let v=views.get(o);if(v&&v.key!==k){scene.remove(v.root);v.dispose();views.delete(o)}
 return view(o,()=>{const c=new Char(d,LOW||!!o.name&&o!==p&&!o.cid&&!o.party);c.key=k;c.root.position.set(o.x*K,0,o.y*K);c.ang=o.face||0;return c})}
function place(v,x,y,face,dt,h){v.root.position.set(x*K,h||0,y*K);v.ang+=adiff(v.ang,face)*Math.min(1,dt*18);v.root.rotation.y=Math.PI/2-v.ang}
const flash=(v,on,c)=>{const e=v.mat.emissive;if(on)e.set('#fff').multiplyScalar(1.6);else if(c)e.set(c);else e.set(0)};

/* 動作：[動畫, 開始比例, 結束比例]，比例對準各動畫真正揮擊的那一段 */
const ACTS={
 sword:[['1H_Melee_Attack_Slice_Horizontal',.12,.5],['1H_Melee_Attack_Slice_Diagonal',.26,.6],['1H_Melee_Attack_Stab',.12,.5],['1H_Melee_Attack_Chop',.34,.72]],
 great:[['2H_Melee_Attack_Slice',.2,.6],['2H_Melee_Attack_Slice',.2,.6],['2H_Melee_Attack_Chop',.24,.7]],
 dagger:[['Dualwield_Melee_Attack_Slice',.38,.55],['Dualwield_Melee_Attack_Slice',.55,.78],['Dualwield_Melee_Attack_Slice',.38,.55],['Dualwield_Melee_Attack_Slice',.55,.78],['Dualwield_Melee_Attack_Chop',.24,.62]],
 bow:[['1H_Ranged_Shoot',.05,.5]],heal:[['Spellcast_Shoot',.15,.6]]};
let cineK=0;
const IDLE={great:'2H_Melee_Idle'};
let SKF=null;
function drawP(dt){
 const v=charView(p,{cls:p.cls,cloak:p.look.cloak,hair:p.look.hc,hs:p.look.hs,eye:p.look.eye||EYE0,...gearOf()}),A=p.act,pr=A?clamp(1-p.actT/p.actD,0,1):0;let h=0,face=p.face;
 if(S.mode==='dead')v.once('Death_A');
 else if(A==='slash'){const L=ACTS[p.cls],a=L[p.combo%L.length],K0=p.stk,at=K0?K0.at:.4,q=pr<at?a[1]+(a[2]-a[1])*.62*Math.pow(pr/at,1.7):a[1]+(a[2]-a[1])*(.62+.38*(1-Math.pow(1-(pr-at)/(1-at),2.2)));v.pose(a[0],q,.05)}
 else if(A==='exec'){const q=clamp((pr-.28)/.3,0,1);h=pr<.56?Math.sin(clamp(pr/.56,0,1)*Math.PI*.82)*2.7:Math.max(0,1.45*(1-(pr-.56)/.09));v.pose(p.cls==='great'?'2H_Melee_Attack_Chop':p.cls==='bow'?'1H_Ranged_Shoot':'1H_Melee_Attack_Chop',p.cls==='bow'?.05+pr*.5:.36+q*.34,.06)}
 else if(A==='duo'){const L=ACTS[p.cls],D=S.duo,n=D?D.n:3,q=D?D.t:9,f=q>1;h=f?Math.max(0,Math.sin(clamp((q-1)/.36,0,1)*Math.PI*.9)*2.4):0;if(q>1.36)h=0;v.pose(...(f?[p.cls==='great'?'2H_Melee_Attack_Chop':p.cls==='bow'?'1H_Ranged_Shoot':'1H_Melee_Attack_Chop',p.cls==='bow'?.3:q<1.3?.36:.36+Math.min(.34,(q-1.3)*2.4)]:[L[n%L.length][0],L[n%L.length][1]+(L[n%L.length][2]-L[n%L.length][1])*((q*3.3)%1)]),.05)}
 else if(A==='plunge')v.pose(p.cls==='great'?'2H_Melee_Attack_Chop':'1H_Melee_Attack_Chop',p.jv>0?.4:.55,.06);
 else if(A==='land')v.pose(p.cls==='great'?'2H_Melee_Attack_Chop':'1H_Melee_Attack_Chop',.62+pr*.12,.03);
 else if(A==='rush')v.pose('1H_Melee_Attack_Stab',.2+.12*pr,.05);
 else if(A==='spin'){v.pose('1H_Melee_Attack_Slice_Horizontal',.3,.06);face=p.face+pr*TAU*2;v.ang=face}
 else if(A==='skl'&&p.skd){const d=p.skd,t=p.actD-p.actT,L=d.ani;let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const e=i<L.length-1?L[i+1][0]:d.D,q=clamp((t-L[i][0])/Math.max(.05,(e-L[i][0])*.8),0,1);v.pose(L[i][1],L[i][2]+(L[i][3]-L[i][2])*(1-Math.pow(1-q,1.8)),.05);h=p.skh||0;if(d.spin){face=p.face+t*TAU*2.4;v.ang=face}}
 else if(A==='roll'){v.pose('Dodge_Forward',.05+pr*.9,.04);face=Math.atan2(p.vy,p.vx)}
 else if(A==='block')v.pose('Blocking',.3,.06);
 else if(A==='shot')v.pose('1H_Ranged_Shoot',.05+pr*.45,.04);
 else if(A==='leap'){h=Math.sin(pr*Math.PI)*2.4;v.pose('2H_Melee_Attack_Chop',.18+pr*.42,.06)}
 else if(p.jz>0){h=p.jz;v.pose('Jump_Full_Short',clamp(.3+(8.4-p.jv)/16.8*.42,.3,.72),.07)}
 else if(p.emote)emo(v,p.emote);
 else if(S.fish)v.base('1H_Ranged_Aiming',1);
 else if(p.moving&&S.mode==='play'&&!paused())v.base('Running_A',p.slow>0?.8:1.25);
 else v.base(IDLE[p.cls]||'Idle',1);
 {const q=cine&&dlg&&cine.other(p);if(q)face=Math.atan2(q.y-p.y,q.x-p.x);if(hubOn)face=hubFace();v.gT=hubOn?1.25:0;place(v,p.x,p.y,face,dlg||hubOn||hubK>.05?rdt:dt,Math.max(h,p.jz||0));{const f=S.near&&S.near.f;if(f&&!dlg&&!p.act)lookAt(v,p.x,p.y,f.x,f.y);else v.look=null;if(hubOn)v.look=[.35,.02]}talkers(v,p)||v.update(hubOn?rdt:dt);v.root.scale.setScalar(map.on?2.1:1)}
 flash(v,p.flash>0,p.rage>0?'#5a1c08':p.venom>0?'#2a1046':null);
 v.root.visible=!(p.inv>0&&A!=='roll'&&A!=='block'&&A!=='rush'&&A!=='leap'&&A!=='exec'&&A!=='skl'&&A!=='duo'&&!S.duel&&!(p.counter>0)&&S.mode==='play'&&Math.floor(S.t*20)%2);
 if(p.rage>0)dec(p.x,p.y,38,{m:3,c:'#ff6a3a',pa:.6+Math.sin(S.t*12)*.2,add:true});
 if(A==='block')dec(p.x,p.y,34,{c:p.actD-p.actT<.22?'#ffe27a':'#c8e6ff',w:1,a:p.face,edge:.9,fill:.12,th:.16,h:1.1,add:true});
 return v}
const EMO={cheer:['Cheer',1],hi:['Interact',1],sit:['Sit_Floor_Idle',1]};
function emo(v,e){const m=EMO[e.k||e]||EMO.hi;v.base(m[0],m[1])}
/* 其他真人玩家 */
function drawN(o,dt){const v=charView(o,{cls:o.cls,cloak:o.cloak,hair:o.hair,hs:o.hs,eye:o.eye,wp:o.wp,ar:o.ar,ac:o.ac,pl:o.pl});if(o.jz>.05)v.pose('Jump_Full_Short',clamp(.3+(o.jp||0)*.42,.3,.72),.07);else if(o.moving)v.base('Running_A',1.2);else if(o.emote)emo(v,o.emote);else v.base(IDLE[o.cls]||'Idle',1);place(v,o.x,o.y,o.face,dt,o.jz);v.update(rdt);v.root.visible=!hiddenBy(o);v.root.scale.setScalar(map.on?2:1)}
const BT=['0','_s','steel','reed','frost','rune','sun','sting'],BA=['armor0','armor_s','hide','shell','furcoat','runeplate','sandscale'];
function botGear(b){if(b.gear||b.cid)return;b.gear=1;const t=clamp(Math.floor((b.lv||1)/3+(b.name?b.name.length%3:0)-1),0,7),q={sword:'',great:'g_',dagger:'d_',bow:'b_'}[b.cls];if(q!=null)b.wp=Object.keys(ITEMS).find(k=>ITEMS[k].wt===b.cls&&(k.endsWith(BT[t])||BT[t]==='steel'&&k==='sword1'))||'';b.ar=BA[clamp(t,0,6)]}
function drawB(b,dt){botGear(b);const v=charView(b,b);
 if(b.asst){const q=b.asst.t,L=ACTS[b.cls]||ACTS.sword;if(b.asst.duo){const f=q>1,a=L[(S.duo?S.duo.n:0)%L.length];v.pose(...(f&&b.cls==='sword'?['1H_Melee_Attack_Chop',q<1.3?.36:.36+Math.min(.34,(q-1.3)*2.4)]:[a[0],a[1]+(a[2]-a[1])*(f?clamp((q-1)/.4,0,1):(q*3.3)%1)]),.05)}else{const a=b.cls==='sword'?ACTS.sword[3]:L[0];v.pose(a[0],a[1]+(a[2]-a[1])*clamp((q-.08)/.34,0,1),.05)}}
 else if(b.spec){if(b.cheer>0)v.base('Cheer',1.1);else v.base('Idle',1)}
 else if(b.swT>0&&!b.down){const L=ACTS[b.cls]||ACTS.sword;if(!v.sw){v.sw=1;v.swi=((v.swi||0)+1)%L.length}const a=L[v.swi||0];v.pose(a[0],a[1]+(a[2]-a[1])*clamp(1-b.swT/.2,0,1),.05)}
 else{v.sw=0;if(b.down)v.once('Death_A');else if(b.moving)v.base(WD.kind==='town'&&!b.party?'Walking_A':'Running_A',WD.kind==='town'&&!b.party?1.3:1.1);else v.base(b.itT>0?'Interact':'Idle',1);if(b.look&&!dlg)lookAt(v,b.x,b.y,p.x,p.y);else v.look=null}
 {const q=cine&&dlg&&b.cid===cine.who&&p;place(v,b.x,b.y,q?Math.atan2(q.y-b.y,q.x-b.x):b.face,dlg?rdt:dt)}talkers(v,b)||v.update(dt);flash(v,b.flash>0);v.root.visible=!hiddenBy(b)&&!nearCam(v);v.root.scale.setScalar(map.on?1.8:1)}

/* 沼澤的倒影：從水面下對稱的位置再畫一次，解析度只有一半；太慢時自動改用天空反射 */
let mirT=null,mirC=null;const mPos=new T.Vector3(),mTar=new T.Vector3(),mUp=new T.Vector3();
function mirror(){const w=world.water;if(!w){return}const on=lv>=2&&step<2&&!map.on;RU.uRef.value+=((on?1:0)-RU.uRef.value)*(on===RU.uRef.value>.5?1:.2);if(!on)return;
 const W2=Math.min(960,gl.width>>1),H2=Math.round(W2*gl.height/gl.width);if(!mirT){mirT=new T.WebGLRenderTarget(W2,H2,{type:T.HalfFloatType});mirC=new T.PerspectiveCamera()}if(mirT.width!==W2||mirT.height!==H2)mirT.setSize(W2,H2);
 const e=camera.matrixWorld.elements;mPos.setFromMatrixPosition(camera.matrixWorld);mTar.set(-e[8],-e[9],-e[10]).add(mPos);mUp.set(e[4],e[5],e[6]);mPos.y=2*WL-mPos.y;mTar.y=2*WL-mTar.y;mUp.y*=-1;mUp.negate();mirC.position.copy(mPos);mirC.up.copy(mUp);mirC.lookAt(mTar);mirC.projectionMatrix.copy(camera.projectionMatrix);mirC.projectionMatrixInverse.copy(camera.projectionMatrixInverse);mirC.updateMatrixWorld();
 RU.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirC.projectionMatrix).multiply(mirC.matrixWorldInverse);
 const hid=[];for(const o of world.noMir||(world.noMir=world.root.children.filter(o=>o.isSprite||o===w||o===world.grass||o.renderOrder===2||o.userData.noMir||o.isInstancedMesh&&o.count>500)))if(o.visible){o.visible=false;hid.push(o)}for(const k in pools)for(const o of pools[k])if(o.visible){o.visible=false;hid.push(o)}if(SKF)hid.push(...SKF.hide());
 const pd=U.uPd.value,ck2=U.uCutK.value,au=rd.shadowMap.autoUpdate,nu=rd.shadowMap.needsUpdate;U.uPd.value=-99;U.uCutK.value=0;rd.shadowMap.autoUpdate=false;rd.shadowMap.needsUpdate=false;RU.tRef.value=null;rd.setRenderTarget(mirT);rd.clear();rd.render(scene,mirC);rd.setRenderTarget(null);rd.shadowMap.autoUpdate=au;rd.shadowMap.needsUpdate=nu;U.uPd.value=pd;U.uCutK.value=ck2;for(const o of hid)o.visible=true;RU.tRef.value=mirT.texture}
/* 鎮民：依照 townlife.js 的狀態擺動作；打鐵的人手上有鎚子 */
const lookAt=(v,x,y,tx,ty)=>{const r=adiff(v.ang,Math.atan2(ty-y,tx-x));v.look=Math.abs(r)<2.3?[clamp(-r,-1.1,1.1),0]:null};
let hamG=null;const hammer=()=>{if(!hamG){const M=new T.MeshStandardMaterial({color:'#7a4e2c',roughness:.7}),I=new T.MeshStandardMaterial({color:'#6a7078',roughness:.35,metalness:.7});hamG=new T.Group();const a=new T.Mesh(new T.CylinderGeometry(.022,.026,.62,8),M),b=new T.Mesh(new T.BoxGeometry(.13,.14,.27),I);a.position.y=.2;b.position.y=.5;a.castShadow=b.castShadow=true;hamG.add(a,b)}return hamG.clone()};
function drawF(f,dt){const a=f.a,v=charView(f,f.d),talking=cine&&dlg&&(talkF===f),sc=f.kid?.7:1;
 const far=Math.hypot(f.x-p.x,f.y-p.y)>620;if(far&&(f.sk=!f.sk)&&v.pp){v.seen=true;return}if(far)dt*=2;
 if(f.id==='rock'){if(!v.ham){v.ham=hammer();v.hand.add(v.ham)}v.ham.visible=f.st.a==='forge'&&!f.path&&!talking}
 const sit=f.st.a==='sit'&&!f.path&&!f.up;
 if(f.moving)v.base(f.kid?'Running_A':'Walking_A',f.kid?1.25:1.2);else if(f.jmp>0)v.pose('Jump_Full_Short',clamp(.3+(1-f.jmp/.9)*.42,.3,.72),.07);else if(f.cheer>0)v.base('Cheer',1.1);else if(sit)v.base('Sit_Floor_Idle',1);
 else if(f.st.a==='forge'&&!f.path&&!talking){const o=(f.ft||0)%1.05;v.pose('1H_Melee_Attack_Chop',o<.3?.2+.14*o/.3:o<.44?.34+.2*(o-.3)/.14:.54-.34*(o-.44)/.61,.12)}
 else if(f.act>0&&!talking)v.base('Interact',1);else v.base('Idle',1);
 v.wT=f.wave>0&&!f.moving&&!talking?1:0;if(!talking){v.gT=f.talk>0?.8:0;v.g2=0;f.talk=Math.max(0,(f.talk||0)-dt)}
 place(v,f.x,f.y,f.face,dt*.45,(f.h||0)+(f.jmp>0?Math.sin((1-f.jmp/.9)*Math.PI)*.7:0));
 const o=f.lookId&&folkOf(f.lookId);if(o)lookAt(v,f.x,f.y,o.x,o.y);else if(f.near&&!title3()&&!(f.id==='rock'&&(f.ft||0)%1.05>.2&&(f.ft||0)%1.05<.6))lookAt(v,f.x,f.y,p.x,p.y);else v.look=far?null:[Math.sin(S.t*.31+f.off*40)>.55?Math.sin(S.t*.21+f.off*90)*.7:0,f.act>0?.25:0];
 if(v.look&&f.near&&!o&&f.kid)v.look[1]=-.22;
 talkers(v,a||f)||v.update(dt);v.root.scale.setScalar(map.on?2:sc);v.root.visible=!hiddenBy(a||f)&&!nearCam(v)}
const title3=()=>S.mode==='title';
/* ---------- 每幀 ---------- */
function reset(){for(const v of views.values()){scene.remove(v.root);v.dispose&&v.dispose()}views.clear();for(const d of dying)scene.remove(d.root);dying.length=0}
function envOf(gc){const es=new T.Scene(),em=skyMesh(true);es.add(em);const gd=new T.Mesh(new T.CircleGeometry(300,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:gc}));gd.position.y=-14;es.add(gd);const pg=new T.PMREMGenerator(rd),old=envRT;U.uNoise.value.needsUpdate=false;envRT=pg.fromScene(es,.02,.1,600);scene.environment=envRT.texture;pg.dispose();if(old)old.dispose();em.geometry.dispose();gd.geometry.dispose();}
function themeOn(t){U.uSunD.value.set(...t.dir).normalize();sun.color.set(t.sun);U.uSunC.value.set(t.sun).multiplyScalar(t.sunK);U.uZen.value.set(t.zen);U.uHor.value.set(t.hor);U.uGlow.value.set(t.glow);U.uFogD.value=t.fog;U.uRage.value=0}
let pull=1,duskK=0,duskT=0;const isTown=()=>WD.fi===0&&!WD.house;
/* 起始之鎮的日夜：慢慢換光，反射環境每隔一小段才重算 */
function townSky(now){if(!isTown()||!world)return;const k=townDusk(SET.tod);if(now||Math.abs(k-duskK)>.015&&performance.now()-duskT>900||k!==duskK&&(k===0||k===1)&&performance.now()-duskT>900){duskK=k;duskT=performance.now();U.uDusk.value=k;Object.assign(world.theme,townTheme(k));themeOn(world.theme);envOf('#54503a')}}
function enter(){reset();U.uDusk.value=duskK=isTown()?townDusk(SET.tod):0;if(world){scene.remove(world.root);world.dispose()}
 world=buildWorld(WD,{K,lod:LOW?1:2});scene.add(world.root);const t=world.theme,D=U.uSunD.value.set(...t.dir).normalize();
 sun.color.set(t.sun);U.uSunC.value.set(t.sun).multiplyScalar(t.sunK);U.uZen.value.set(t.zen);U.uHor.value.set(t.hor);U.uGlow.value.set(t.glow);U.uFogD.value=t.fog;U.uRage.value=0;
 envOf(WD.village?'#4d5a34':'#54503a');
 curWD=WD;curS=S;lastT=S.t;camDist=14;shock=null;setLv(lv,true,true);for(const L of world.lights)L.i0=L.intensity}
const lerpA=(a,b,k)=>a+adiff(a,b)*k;

R3.preview=(g,cf)=>{if(!R3.ready)return false;const k=CHARKEY({cls:cf.cls,cloak:cf.cloak,hair:cf.hc,hs:cf.hs,eye:cf.eye});
 if(k!==pvKey){if(pvChar){pvChar.dispose()}pvChar=new Char({cls:cf.cls,cloak:cf.cloak,hair:cf.hc,hs:cf.hs,eye:cf.eye},LOW);pvKey=k}
 pvChar.base(IDLE[cf.cls]||'Idle',1);pvChar.root.rotation.y+=.012;if(!pvChar.fc)addFace(pvChar,{});animFace(pvChar,0,'',0,.016);
 studio.only(pvChar.root);studio.cam.fov=28;studio.cam.position.set(0,1.75,5.9);studio.cam.lookAt(0,1.24,0);studio.shoot(g.canvas,g.canvas.width,g.canvas.height);return true};

let wait=null,odd=0;
R3.render=()=>{
 if(curWD!==WD&&wait!==WD&&S.mode!=='title'){wait=WD;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#121a33';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.font=`700 16px ${FONT}`;ctx.fillStyle='#f2c66d';ctx.fillText('正在建立 3D 場景…',W/2,H/2);return}
 wait=null;if(!LOW)rd.shadowMap.autoUpdate=!lite;if(LOW||lite){odd^=1;rd.shadowMap.autoUpdate=false;rd.shadowMap.needsUpdate=!!odd||curWD!==WD}
 if(S.mode==='title'&&(creating||optOpen)){if(creating)R3.preview(pvx,CF);return}
 document.body.classList.toggle('t3',S.mode==='title');
 if(creating)R3.preview(pvx,CF);
 if(curWD!==WD||curS!==S)enter();
 if(!creating&&mini.wd!==WD)shootMini();
 const dt=clamp(S.t-lastT,0,.1);lastT=S.t;const td=dlg||map.on?rdt:dt;U.uT.value=performance.now()/1000;adapt();
 for(const k in used)used[k]=0;for(const v of views.values())v.seen=false;
 const title=S.mode==='title';

 /* 鏡頭：王出場時會壓低繞拍，打王時拉遠並降低角度 */
 const B=S.boss&&S.boss.hp>0?S.boss:null,intro=B&&B.st==='intro',sh=S.shake*.022*SET.shake,tt=U.uT.value,kk=Math.min(1,dt*3.2);
 look3+=((intro?1:0)-look3)*(intro?.2:kk);bPitch+=((B&&!intro?1:0)-bPitch)*kk;const ry=B?R3.yaw+look3*.55+cineK*.62:R3.yaw,pi=clamp(R3.pitch-bPitch*.05-look3*.3-cineK*.26,.08,1.25);
 const fx=cam.x*K+(B?(B.x*K-cam.x*K)*look3:0),fz=cam.y*K+(B?(B.y*K-cam.y*K)*look3:0),tx=fx+Math.sin(tt*41)*sh,tz=fz+Math.cos(tt*37)*sh,ty=1.35+bPitch*.5+look3*1.2;
 camDist+=((B?intro?10.5*(Math.max(B.r,26)/30):B.duel?11.5:18.5:15)*R3.zoom*(1-cineK*.46)-camDist)*Math.min(1,cineK>.05?rdt*8:dt*(intro?6:3)+.01);let cp=Math.cos(pi)*camDist,cy=Math.sin(pi)*camDist;
 if(isTown()){let q=1;const hit=q=>WD.bld.some(b=>{const x=tx+Math.sin(ry)*cp*q,y=ty+cy*q,z=tz+Math.cos(ry)*cp*q;return y<9.6&&x>b.x*K-.75&&x<(b.x+b.w)*K+.75&&z>b.y*K-.75&&z<(b.y+b.h)*K+.8});for(q=.2;q<1&&!hit(q+.04);q+=.04);if(q<.99)q=Math.max(.42,q-.03);else q=1;pull+=(q-pull)*(dt?Math.min(1,dt*(q<pull?14:3)):1)}else pull=1;cp*=pull;cy*=pull;
 camera.position.set(tx+Math.sin(ry)*cp,ty+cy+Math.sin(tt*53)*sh*.6,tz+Math.cos(ry)*cp);kick*=Math.pow(.002,dt);const fv=(innerWidth<innerHeight?60:44)+kick;if(Math.abs(camera.fov-fv)>.01){camera.fov=fv;camera.updateProjectionMatrix()}{let ly=0,cutB=null;const P=camera.position;for(const b of WD.bld){const m=1.4,x=P.x/K,y=P.z/K;const ix=Math.min(x-b.x,b.x+b.w-x)*K+m,iy=Math.min(y-b.y,b.y+b.h-y)*K+m;if(isTown()){if(ix>.3&&iy>.3&&P.y<10){cutB=b;U.uCutB.value.set(b.x*K-.95,b.y*K-.95,(b.x+b.w)*K+.95,(b.y+b.h)*K+1.3)}}else if(ix>0&&iy>0)ly=Math.max(ly,8.6*Math.min(1,Math.min(ix,iy)/1.6))}U.uCutK.value=clamp(U.uCutK.value+(cutB?1:-1)*rdt*6,0,1);ly=Math.max(ly,world.Hat(P.x,P.z)+1.2);lift+=(Math.max(0,ly-P.y)-lift)*Math.min(1,dt*7+(dt?.02:0));P.y+=lift}
 camera.lookAt(tx,ty,tz);const mapOn=map.on;if(title)titleCam();else if(mapOn)mapCam();else{cineCam(tx,ty,tz);hubCam(tx,ty,tz)}camera.updateMatrixWorld();
 U.uC.value.set(fx-Math.sin(ry)*7,0,fz-Math.cos(ry)*7);U.uWalk.value.set(p.x*K,0,p.y*K);
 const ex=mapOn?Math.min(62,map.d*.62):LOW?17:30;{const c=sun.shadow.camera;if(c.right!==ex){c.left=c.bottom=-ex;c.right=c.top=ex;c.updateProjectionMatrix()}}const sx=mapOn?map.x:fx-Math.sin(ry)*ex*.42,sz=mapOn?map.z:fz-Math.cos(ry)*ex*.42;
 const s=ex*2/sun.shadow.mapSize.x,D=U.uSunD.value;v3.set(sx,0,sz);
 sun.target.position.copy(v3);sun.position.copy(v3).addScaledVector(D,70);sun.updateMatrixWorld();sun.target.updateMatrixWorld();m4.lookAt(sun.position,sun.target.position,sun.up);qt.setFromRotationMatrix(m4);const iq=qt.clone().invert();v3.applyQuaternion(iq);v3.x=Math.round(v3.x/s)*s;v3.y=Math.round(v3.y/s)*s;v3.applyQuaternion(qt);sun.target.position.copy(v3);sun.position.copy(v3).addScaledVector(D,70);
 /* 王狂暴化：天色轉暗、地面裂開 */
 const rg=U.uRage.value+=((B&&B.ph===2?1:0)-U.uRage.value)*Math.min(1,dt*.9),th=world.theme;sun.intensity=th.sunI*(1-rg*.72);scene.environmentIntensity=th.env*(1-rg*.42);fill.intensity=th.fill*(1-rg*.3);fill.target.position.set(fx,0,fz);fill.position.set(fx+Math.sin(ry)*10,9,fz+Math.cos(ry)*10);
 /* 擋在主角前面的樹和房子會鏤空 */
 v3.set(p.x*K,1.1,p.y*K).applyMatrix4(camera.matrixWorldInverse);U.uPd.value=title?-99:-v3.z;v3.applyMatrix4(camera.projectionMatrix);
 if(mapOn)U.uPd.value=-99;else if(hubK>.3){v3.set(p.x*K,1.1,p.y*K).applyMatrix4(camera.matrixWorldInverse);U.uPd.value=-v3.z+.6;v3.applyMatrix4(camera.projectionMatrix)}else if(ck>.05&&cine){v3.copy(cine.head).applyMatrix4(camera.matrixWorldInverse);U.uPd.value=-v3.z;v3.applyMatrix4(camera.projectionMatrix)}
 U.uPS.value.set((v3.x+1)/2*gl.width,(v3.y+1)/2*gl.height,gl.height*(hubK>.3?.85:ck>.3?.5:.17));if(mapOn)U.uC.value.set(map.x,0,map.z);U.uFogD.value=world.theme.fog*(mapOn?.22:1);

 world.update(S,dt,B);
 if(title)drawTitle(dt);
 if(!title)drawP(S.slow>0&&S.mode==='play'?Math.min(.05,dt*4.1):dt);
 for(const b of S.bots)drawB(b,dt);
 for(const o of NET.list)drawN(o,dt);
 for(const f of WD.folk||[])drawF(f,dlg||hubOn?rdt:dt);
 for(const e of S.foes){const v=view(e,()=>makeFoe(e.k));v.root.rotation.set(0,0,0);v.anim(e,S.t,dt);recoil(e,v);flash(v,e.flash>0);
  if(e.st==='wind')dec(e.x,e.y,e.r+14,{c:'#ff4646',edge:.9,fill:.12,th:.12})}
 if(B){const v=view(B,()=>makeBoss(B.type,B));v.root.rotation.set(0,0,0);v.anim(B,S.t,dt);recoil(B,v,B.duel?.9:.3);flash(v,B.flash>0,B.brk>0?'#4a3a08':B.ph===2?'#4a1206':null);
  if(B.L&&B.L.seen&&!(B.brk>0)){const q=B.L.fl>0?1:.45;dec(B.x,B.y,B.r+30,{c:'#a86cff',edge:q,fill:.05,th:.1,add:true});dec(B.x,B.y,B.r+16,{c:'#d8b8ff',edge:q*.7,th:.08,h:B.r*.06+Math.sin(S.t*3)*.25,add:true})}
  if(B.brk>0){for(let i=0;i<5;i++){const a=S.t*3+i*TAU/5;dec(B.x+Math.cos(a)*B.r*.8,B.y+Math.sin(a)*B.r*.8,7,{m:3,c:'#ffe27a',pa:1.2,h:B.r*.105+.4,add:true})}dec(B.x,B.y,B.r+34,{c:'#ffe27a',edge:.9,fill:.08,th:.08,add:true})}}
 lockCam(rdt);townSky();
 if(!map.on&&ck<.4)marks(B);effects(dt);
 for(const [o,v] of views)if(!v.seen){views.delete(o);if(o.hp!=null&&o.hp<=0&&!v.isChar){v.die=0;dying.push(v)}else{scene.remove(v.root);v.dispose&&v.dispose()}}
 for(let i=dying.length;i--;){const d=dying[i];d.die+=dt*(d.king?1.2:4);d.root.scale.setScalar(Math.max(.01,1-d.die));d.root.rotation.y+=dt*9;flash(d,true);if(d.die>=1){scene.remove(d.root);dying.splice(i,1);d.dispose&&d.dispose()}}
 for(const k in pools)for(let i=used[k];i<pools[k].length;i++)pools[k][i].visible=false;
 for(const L of world.lights)if(L!==world.lights.boss)L.intensity=(L.nt?.06+.94*U.uDusk.value:1)*L.i0*(.86+.14*Math.sin(tt*9+L.position.x)*Math.sin(tt*5.3));
 fxL.intensity*=Math.pow(.0004,dt);const F=post.f;cineK+=((S.cine>0?1:0)-cineK)*Math.min(1,rdt*(S.cine>0?9:4));F.uDash.value+=((S.slow>0&&S.mode==='play'?.55:p.act==='rush'||p.act==='roll'&&p.cls==='dagger'?1:0)-F.uDash.value)*Math.min(1,dt*14);F.uHurt.value=0;F.uExp.value=th.exp+rg*.25;
 for(const r of S.rings)if(!r._s){r._s=1;const q=scr(r.x,r.y,.2);if(q)shock=[q.x/W,1-q.y/H,.02]}if(shock){shock[2]+=dt*1.5;if(shock[2]>1)shock=null}if(shock)F.uShock.value.set(...shock);else F.uShock.value.set(0,0,0);
 F.uDof.value=mapOn?.55:Math.max(ck*.95,hubK*.8);F.uDofD.value=mapOn?map.d:cine?cine.d:hubK?4.5:4;if(mapOn)F.uExp.value*=1.05;if(hubK)F.uExp.value*=1+.2*hubK;
 ambience(B);world.grass.userData.cull(camera,world.has);if(!R3.skip){mirror();post.render(scene,camera)};if(mapOn){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);pins()}else if(ck>.25){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H)}else overlay(title);if(look3>.02){ctx.fillStyle='#000';const q=H*.09*look3;ctx.fillRect(0,0,W,q);ctx.fillRect(0,H-q,W,q)}};

/* ---------- 音效加強：揮砍風聲、重擊、環境的風與水聲 ---------- */
let NB=null,amb=null;
function nz(){if(!NB&&AC){NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB}
function whoosh(f0,f1,d,v,q){if(!AC||!nz())return;try{const t=AC.currentTime,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NB;n.loop=true;n.loopStart=Math.random();f.type='bandpass';f.Q.value=q||1.2;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.3);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(BUS.sfx);n.start(t,Math.random());n.stop(t+d)}catch(e){}}
function thump(f,d,v){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(34,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(BUS.sfx);o.start(t);o.stop(t+d)}catch(e){}}
function ambience(B){if(!AC||!nz())return;if(!amb){try{const mk=(ty,f,q)=>{const n=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NB;n.loop=true;fl.type=ty;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;n.connect(fl).connect(g).connect(BUS.amb);n.start();return {g:g.gain,f:fl.frequency}};amb={w:mk('bandpass',300,.6),r:mk('lowpass',900,.2)}}catch(e){return}}
 const t=U.uT.value,on=S.mode==='play'?1:0,near=WD.chasm?clamp(1-(p.y-300)/900,0,1):0;amb.w.g.setTargetAtTime(on*(.012+.009*Math.sin(t*.37)+U.uRage.value*.02),AC.currentTime,.4);amb.w.f.setTargetAtTime(280+130*Math.sin(t*.23),AC.currentTime,.5);amb.r.g.setTargetAtTime(on*near*.028,AC.currentTime,.4)}


/* 地面標記：互動圈、劇情點、祭壇、紅圈預警 */
/* 毒霧：貼地翻滾的煙團 */
let pzT=null;const pz=[];function poison(){let n=0;if(S.clouds.length){if(!pzT){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),k=g.createRadialGradient(32,32,2,32,32,31);k.addColorStop(0,'rgba(255,255,255,.75)');k.addColorStop(.5,'rgba(255,255,255,.3)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,64,64);pzT=new T.CanvasTexture(c)}
  for(const c of S.clouds)for(let i=0;i<(LOW?4:9);i++){let s=pz[n];if(!s){s=pz[n]=new T.Sprite(new T.SpriteMaterial({map:pzT,transparent:true,depthWrite:false,fog:false}));s.renderOrder=5;scene.add(s)}n++;const a=i*2.4+S.t*.35*(i%2?1:-1),q=Math.sqrt((i+.5)/9)*c.r*K*.8,f=Math.min(1,c.t*2,(c.d-c.t)*1.2);s.visible=true;s.position.set(c.x*K+Math.cos(a)*q,.55+(i%3)*.4+Math.sin(S.t*1.3+i)*.15,c.y*K+Math.sin(a)*q);s.scale.setScalar(1.9+(i%4)*.45);s.material.color.set(i%3?'#8d5cc0':'#a8c05a');s.material.opacity=.62*Math.max(0,f);s.material.rotation=S.t*.2+i}}
 for(let i=n;i<pz.length;i++)pz[i].visible=false}
function marks(B){const pu=Math.sin(S.t*5);
 if(S.near)dec(S.near.x,S.near.y,28,{c:'#f2c66d',edge:.75+pu*.2,fill:.08,th:.14});
 for(const a of WD.acts)if(a.k.startsWith('road'))dec(a.x,a.y,46,{m:3,c:'#ffe2a0',pa:.55+pu*.1,add:true});
 for(const t of activeTrigs()){dec(t.x,t.y,46,{m:3,c:'#ffe9b0',pa:.9+pu*.2,add:true});dec(t.x,t.y,20,{c:'#fff6d8',edge:.8,th:.2,add:true});}
 for(const n of WD.nodes||[])if(n.k==='fish')ripple(n.px,n.py);if(WD.pond)ripple(WD.pond.x,WD.pond.y);
 if(WD.kind==='field'){const A=WD.arena;dec(WD.start.x,WD.start.y,46,{c:'#5fe0d0',edge:.4,th:.08});
  if(!S.gate)dec(A.x,A.y,A.r+32,{c:'#ff5050',edge:.55+Math.sin(S.t*3)*.2,th:.03});
  if(S.sealed)dec(A.x,A.y,A.r+4,{c:'#ff9650',edge:.6,th:.03});
  if(S.portal){const P=S.portal;dec(P.x,P.y,70,{m:3,c:'#5fe0d0',pa:1,add:true});for(let i=0;i<4;i++){const f=(S.t*.6+i/4)%1;dec(P.x,P.y,34,{c:'#aefff2',edge:(1-f)*.8,th:.25,h:.1+f*3.2,add:true})}}}
 if(B&&B.duel&&B.st==='jump'){const pr=clamp(1-B.t/B.wind,0,1);dec(B.jx,B.jy,92,{c:'#ff3c3c',fill:.2,edge:.8,pa:.28,prog:pr,th:.04})}
 if(B&&B.st.endsWith('W')){const pr=clamp(1-B.t/B.wind,0,1),C=B.L&&B.L.sl?'#ff3ca8':'#ff3c3c',o={c:C,fill:.2,edge:.75,pa:.28,prog:pr,th:.03};
  if(B.duel){if(B.st==='cutW')dec(B.x,B.y,B.ci>=B.cn-1?98:86,{...o,w:1.05,a:B.face});else if(B.st==='dashW')dec(B.x,B.y,270,{...o,w:.13,a:B.face});}
  if(B.st==='swipeW')dec(B.x,B.y,B.r+120,{...o,w:1.1,a:B.face});
  else if(B.st==='sweepW')dec(B.x,B.y,B.r+190,{...o,w:1.4,a:B.face});
  else if(B.st==='chargeW')dec(B.x+Math.cos(B.cdir)*220,B.y+Math.sin(B.cdir)*220,220,{...o,m:1,ry:B.r,a:B.cdir,th:.1});
  else if(B.st==='slamW')dec(B.x,B.y,135,o);
  else if(B.st==='spikesW')for(const s of B.spots)dec(s.x,s.y,s.r,o)}
 for(const c of S.clouds)dec(c.x,c.y,c.r,{m:3,c:'#aa6edc',pa:.8});poison();
 for(const r of S.rings){const a=1-r.r/380;dec(r.x,r.y,r.r+10,{c:'#ffaa50',edge:a,th:20/r.r,inner:Math.max(0,1-40/r.r),add:true});dec(r.x,r.y,r.r+6,{c:'#ffd9a0',edge:a*.6,th:14/r.r,h:.5,add:true})}
 for(const r of S.rains)dec(r.x,r.y,r.r,{c:'#8ff7ea',edge:.6,fill:.1,th:.04})}
/* 受擊：往被打的方向後仰再彈回 */
const ax3=new T.Vector3();function recoil(e,v,k=1){if(!(e.hurtT>0))return;const q=e.hurtT/(e.hurtK>.3?.34:.2);ax3.set(Math.sin(e.hurtD),0,-Math.cos(e.hurtD));v.root.rotateOnWorldAxis(ax3,e.hurtK*k*Math.sin(Math.min(1,q)*Math.PI*.9+.1));const s=1-.1*k*q;v.root.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s))}
/* 鎖定：鏡頭慢慢轉到主角背後，讓目標留在前方 */
function lockCam(dt){const t=S.lock;if(!t||!lockOk(t)||map.on||dlg)return;const d=dist(p,t),a=angTo(p,t),y=Math.atan2(-Math.cos(a),-Math.sin(a));let q=(y-R3.yaw)%TAU;if(q>Math.PI)q-=TAU;if(q<-Math.PI)q+=TAU;if(p.act!=='exec')R3.yaw+=q*(1-Math.exp(-dt*2.6*clamp((d-t.r-30)/110,0,1)));
 dec(t.x,t.y,t.r+15+Math.sin(S.t*5)*1.5,{c:'#8ff7ea',edge:.9,fill:.05,th:.07,h:.12,add:true})}
function ripple(x,y){for(let i=0;i<2;i++){const f=(S.t*.4+i*.5+x*.01)%1;dec(x,y,8+f*26,{c:'#ffffff',edge:(1-f)*.4,th:.12,h:.13})}}

/* 劍光、粒子、箭、掉落物 */
const SLC={9:'#ff8a3a',8:'#8fd05a',5:'#ffc27a',2:'#25d8ff',1:'#45ecff',0:'#7fdcff'};
const shotMat=c=>new T.MeshBasicMaterial({color:c});const GL=c=>col.set(c).multiplyScalar(4);
function effects(dt){let n=0;
 const part=(x,h,y,s,c,r)=>{if(n>=260)return;m4.compose(v3.set(x*K,h,y*K),qt.setFromEuler(new T.Euler(r,r*1.3,0)),new T.Vector3(s,s,s));parts.setMatrixAt(n,m4);parts.setColorAt(n++,col.set(c))};
 for(const f of S.fx){const pr=f.t/f.d;
  if(f.k==='p'){if(f._v==null){f._v=1.5+R()*4;f._h=.5+R()*.8}part(f.x,Math.max(.08,f._h+f._v*f.t-8*f.t*f.t),f.y,Math.max(.02,(f.s||4)*K*1.1*(1-pr)),f.c,f.rot)}
  else if(f.k==='slash'){if(f._n==null){f._n=(R()-.5)*.3;const bg=f.r>75;whoosh(bg?500:1100,bg?1500:3600,bg?.3:.18,bg?.13:.07);if(f.own)kick=Math.min(3,kick+(bg?-1.6:-.7));fxL.color.set(SLC[f.c]||'#c8f4ff');fxL.position.set((f.x+Math.cos(f.a)*40)*K,1.5,(f.y+Math.sin(f.a)*40)*K);fxL.intensity=bg?60:34}const full=f.w>=6.2,big=f.c===9||f.r>80;
   dec(f.x,f.y,f.r*1.12,{m:2,c:SLC[f.c]||'#c8f4ff',w:full?3.15:f.w/2+.25,a:f.a+(full?pr*3:0),dir:f.dir||1,prog:full?.62:pr,pa:1.25*(1-pr*pr),th:big?.42:.5,h:big?.8:1.15,tilt:full?0:(f.dir||1)*.32+f._n});
   dec(f.x,f.y,f.r*.9,{m:3,c:SLC[f.c]||'#c8f4ff',pa:.35*(1-pr),add:true})}
  else if(f.k==='imp'){const q=1-pr,L=(14+pr*46)*f.s;dec(f.x,f.y,20*f.s*(.7+pr*.6),{m:3,c:f.c,pa:1.5*q,h:1.05,add:true});for(const o of [0,1.571]){dec(f.x,f.y,o?L*.5:L,{m:1,c:f.c,ry:(o?1.6:2.4)*q*f.s+.2,a:f.a+o,fill:q,edge:q,th:.7,h:1.1,add:true})}}
  else if(f.k==='trail')for(const h of [.75,1.05])dec(f.x+Math.cos(f.a)*100,f.y+Math.sin(f.a)*100,104,{m:1,c:'#8ff7ea',ry:6*(1-pr)+1,a:f.a,fill:(1-pr)*.4,edge:(1-pr)*.7,th:.6,h,add:true});
  else if(f.k==='lv')for(let i=0;i<3;i++)dec(p.x,p.y,24+pr*60,{c:'#7dffe0',edge:1-pr,th:.2,h:.1+i*pr*1.3,add:true});
  else if(f.k==='heal')for(let i=0;i<2;i++)dec(f.x,f.y,16+pr*22,{c:'#7dff9b',edge:1-pr,th:.25,h:.1+(i+1)*pr*1.4,add:true})}
 for(const r of S.rains)for(let i=0;i<12;i++){const a=i*2.4+r.n,rr=(i*37)%r.r,f=(r.t*3+i*.13)%1,m=take('shot',()=>new T.Mesh(arrowG,shotMat('#fff')));m.geometry=arrowG;m.scale.setScalar(1);m.material.color.copy(GL('#fff3c8'));m.position.set((r.x+Math.cos(a)*rr)*K,(1-f)*6,(r.y+Math.sin(a)*rr)*K);m.rotation.set(Math.PI/2,0,0,'YXZ')}
 for(const s of S.shots){if(s.k==='cres')continue;const m=take('shot',()=>new T.Mesh(arrowG,shotMat('#fff'))),ar=s.k==='arrow'||s.k==='knife';m.geometry=ar?arrowG:orbG;m.material.color.copy(GL(s.c));m.position.set(s.x*K,1.1,s.y*K);m.rotation.set(0,Math.PI/2-s.a,0,'YXZ');m.scale.setScalar(ar?(s.k==='knife'?.6:s.fz?2.1:s.pierce?1.6:1):s.r*K*1.2);
  dec(s.x,s.y,s.r*4.5,{m:3,c:s.c,pa:.7,h:1.05,add:true});if(s.pierce)dec(s.x-Math.cos(s.a)*50,s.y-Math.sin(s.a)*50,54,{m:1,c:s.c,ry:4,a:s.a,fill:.5,h:1.1,add:true})}
 for(const o of S.orbs){const g=o.k==='gold',m=take('orb',()=>new T.Mesh(coinG,new T.MeshStandardMaterial({metalness:.7,roughness:.3})));m.geometry=g?coinG:orbG;m.scale.setScalar(g?1:.2);m.material.color.set(g?'#ffcf5a':'#6dff95');m.material.emissive.set(g?'#6a4408':'#1f7a3a');
  m.position.set(o.x*K,.45+Math.sin(S.t*4+o.x)*.1,o.y*K);m.rotation.y=S.t*4+o.x;m.visible=o.t<=22||Math.floor(S.t*8)%2===0;dec(o.x,o.y,14,{m:3,c:g?'#ffcf5a':'#7dff9b',pa:.5,add:true})}
 if(p.poison>0&&S.mode==='play')for(let i=0;i<3;i++)part(p.x-8+i*8,2.1+((S.t*1.2+i*.3)%.7),p.y,.12,'#c58cff',S.t);
 if(p.venom>0)for(let i=0;i<2;i++){const a=p.face+(i?1.2:-1.2)+S.t*3;part(p.x+Math.cos(a)*20,.9,p.y+Math.sin(a)*20,.14,'#b46cff',S.t*3)}
 parts.count=n;parts.instanceMatrix.needsUpdate=true;if(parts.instanceColor)parts.instanceColor.needsUpdate=true;
 if(S.decoy){const D=S.decoy,v=charView(D,{cls:p.cls,cloak:p.look.cloak,hair:p.look.hc,hs:p.look.hs,eye:p.look.eye||EYE0});v.base('Idle',1);place(v,D.x,D.y,D.face,dt);v.update(dt);flash(v,false,D.t%.3<.15?'#5a30c0':'#2a1470')}
 if(!SKF)SKF=skillFx({K,scene,dec,GL,low:LOW});SKF.draw(S.t);world.fish(S.fish,p,S.t)}

/* ---------- 疊在 3D 上的 2D 文字 ---------- */
function txt(s,a,px,c,lw){ctx.font=`${px>=16?900:700} ${px}px ${FONT}`;ctx.lineWidth=lw||3;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(s,a.x,a.y);ctx.fillStyle=c;ctx.fillText(s,a.x,a.y)}
function plate(s,a,px){ctx.font=`700 ${px}px ${FONT}`;const w=ctx.measureText(s).width+18;ctx.fillStyle='rgba(43,32,22,.86)';ctx.fillRect(a.x-w/2,a.y-px-5,w,px+12);ctx.fillStyle='#f2c66d';ctx.fillText(s,a.x,a.y)}
/* 真人說話的對話框：最多三行 */
function talk(b,x,y){ctx.font=`700 15px ${FONT}`;const L=[''];for(const c of b.s){if(ctx.measureText(L.at(-1)+c).width>230)L.push('');L[L.length-1]+=c}const n=L.slice(0,3),w=Math.max(...n.map(s=>ctx.measureText(s).width))+26,h=n.length*20+14,X=clamp(x-w/2,6,W-w-6);ctx.globalAlpha=clamp(b.t*2,0,1);ctx.fillStyle='rgba(255,252,242,.97)';ctx.beginPath();ctx.roundRect(X,y-h-8,w,h,8);ctx.fill();ctx.beginPath();ctx.moveTo(x-7,y-9);ctx.lineTo(x+7,y-9);ctx.lineTo(x,y);ctx.fill();ctx.fillStyle='#1c2238';ctx.textAlign='left';n.forEach((s,i)=>ctx.fillText(s,X+13,y-h+13+i*20));ctx.textAlign='center';ctx.globalAlpha=1}
/* 標題：主角（有存檔就用存檔的造型）站在崖邊望著浮城 */
const TT={k:'title',x:1000,y:880};let tLook=null,tAt=-1e9;
function drawTitle(dt){if(performance.now()-tAt>1500){tAt=performance.now();const s=loadSave(),l=s&&s.look||{hs:0,hc:'#e9d9b0',cloak:'#14706e'},q=s&&s.eq||{},w=ITEMS[q.weapon];tLook={cls:s&&CLASSES[s.cls]?s.cls:'sword',cloak:l.cloak,hair:l.hc,hs:l.hs,eye:l.eye||EYE0,...(s?{wp:w&&w.wt===s.cls?q.weapon:'',ar:q.armor||'',ac:q.acc||''}:{})}}
 const v=charView(TT,tLook);v.base(IDLE[tLook.cls]||'Idle',1);place(v,TT.x,TT.y,-Math.PI/2-.12,dt);v.update(rdt);const r=Math.sin(U.uT.value*1.3)*.5+Math.sin(U.uT.value*3.1)*.2;v.swy.value.x+=.05+r*.05;v.swy.value.z-=.05}
function titleCam(){const t=U.uT.value,x=TT.x*K,z=TT.y*K,T0=R3.tc||[-.1,1.3,5.9,-5.9,5.2,-13.5,40];camera.fov=T0[6];camera.updateProjectionMatrix();camera.position.set(x+T0[0]+Math.sin(t*.13)*.35,T0[1]+Math.sin(t*.21)*.08,z+T0[2]);camera.lookAt(x+T0[3]+Math.sin(t*.13)*.2,T0[4],z+T0[5])}
R3.talkAt=(s,b)=>{const q=scr(b.x,b.y,3+(b.h||0));if(q)talk(s,q.x,q.y)};
function overlay(title){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);if(title)return;ctx.textAlign='center';ctx.lineJoin='round';
 for(const b of WD.bld){const a=scr(b.x+b.w/2,b.y+b.h,world.signH[b.k]||4);if(a&&Math.hypot(b.x+b.w/2-p.x,b.y+b.h-p.y)<420)plate(b.n,a,14)}
 for(const f of WD.folk||[]){const hh=(f.kid?1.95:2.75)+(f.h||0)*.6,q=scr(f.x,f.y,hh),d=Math.hypot(f.x-p.x,f.y-p.y);if(!q)continue;if(!f.a&&d<240)txt(f.n,q,12,'#ffe9a8');if(f.bubble&&d<520)talk(f.bubble,q.x,q.y-20)}
 for(const a of WD.acts){if(a.npc){const N=NPCS[a.npc],q=(!a.folk||Math.hypot(a.x-p.x,a.y-p.y)<240)&&scr(a.x,a.y-18,a.f&&a.f.kid?1.95:2.75+(a.f&&a.f.h||0)*.6);if(q){txt(N.n,q,12,'#ffe9a8');if((a.npc==='elder'&&(p.story===0||p.story===3))||(a.npc==='tao'&&!fl('taoGift'))){q.y-=18+Math.sin(S.t*5)*3;txt('!',q,26,'#f2c66d',5)}}}
  else if(a.k.startsWith('road')){const q=scr(a.x,a.y,2.7);if(q)plate(a.n,q,13)}}
 for(const e of S.foes){const h=e.k==='rabbit'?2:/wolf/.test(e.k)?2.25:e.k==='kaz'?2.8:1.7,q=scr(e.x,e.y,h);if(!q)continue;if(e.hp<e.max)bar(q.x-18,q.y-3,36,5,e.hp/e.max,'#ff6b6b');else{ctx.fillStyle='#ff5d5d';ctx.beginPath();ctx.moveTo(q.x-5,q.y-6);ctx.lineTo(q.x+5,q.y-6);ctx.lineTo(q.x,q.y);ctx.fill()}}
 for(const b of S.bots){const q=scr(b.x,b.y,2.75);if(!q)continue;txt((b.party?'':NET.on?'鎮民 ':'Lv'+b.lv+' ')+b.name,q,12,b.party?'#7dffb0':NET.on?'#aab4c8':'#cfe0ff');if(WD.kind==='field'&&b.hp<b.max)bar(q.x-16,q.y+4,32,4,b.hp/b.max,b.party?'#58e07a':'#7db8ff');
  if(b.bubble){ctx.font=`700 13px ${FONT}`;const w=Math.min(220,ctx.measureText(b.bubble.s).width+16),y=q.y-40;ctx.globalAlpha=clamp(b.bubble.t*2,0,1);ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(q.x-w/2,y,w,22);ctx.beginPath();ctx.moveTo(q.x-5,y+22);ctx.lineTo(q.x+5,y+22);ctx.lineTo(q.x,y+28);ctx.fill();ctx.fillStyle='#1a2236';ctx.fillText(b.bubble.s,q.x,y+16,w-10);ctx.globalAlpha=1}}
 for(const o of NET.list){const q=scr(o.x,o.y,2.75+o.jz);if(!q)continue;if(o.title)txt('【'+o.title+'】',{x:q.x,y:q.y-15},11,'#ffd36b');txt(o.name+' Lv'+o.lv,q,14,'#7ff4ff',4);if(o.bubble&&!o.mute)talk(o.bubble,q.x,q.y-(o.title?34:20))}
 if(p.bubble){const q=scr(p.x,p.y,2.75+p.jz);if(q)talk(p.bubble,q.x,q.y-(titleText()?22:6))}
 const tt=titleText(),me=tt&&S.mode==='play'&&scr(p.x,p.y,2.75);if(me)txt('【'+tt+'】',me,11,'#ffd36b');
 if(S.fish&&S.fish.st==='bite'){const q=scr(p.x,p.y,3);if(q)txt('！',q,28,'#ffd36b',5)}
 if(lockOk(S.lock)){const t=S.lock,q=scr(t.x,t.y,t===S.boss?t.r*.075+.6:1);if(q){const z=t===S.boss?13:9;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.PI/4);ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=5;ctx.strokeRect(-z/2,-z/2,z,z);ctx.strokeStyle='#8ff7ea';ctx.lineWidth=2.5;ctx.strokeRect(-z/2,-z/2,z,z);ctx.restore()}}
 if(S.boss&&S.boss.hp>0&&S.boss.brk>.25&&!S.boss.exd){const q=scr(S.boss.x,S.boss.y,S.boss.r*.12+1.2);if(q)txt('處決',q,20+Math.sin(S.t*9)*2,'#ffe27a',5)}
 for(const n of S.nums){if(!n._h){n._h=1;if(!n.small)thump(n.big?150:190,n.big?.28:.14,n.big?.34:.16)}const pr=n.t/.9,q=scr(n.x,n.y+20,2+pr*1.5);if(!q)continue;ctx.globalAlpha=1-pr*pr;txt(n.v,q,n.big?25:n.small?14:18,n.c,4)}
 ctx.globalAlpha=1}
R3.info=()=>({lv,res,stat:post.stat,geos:rd.info.memory.geometries});



/* ---------- 對話運鏡：說話的人在場就推近特寫，雙方輪流切鏡；不在場或 2D 場景用 3D 立繪 ---------- */
const posOf=e=>{const f=e.f;if(f){const k=f.st.a==='sit'&&f.st.h&&!f.path?21:0;return k?{x:f.st.x+Math.cos(f.st.f)*k,y:f.st.y+Math.sin(f.st.f)*k}:{x:f.x,y:f.y}}return e.npc?{x:e.x,y:e.y-18}:e};
function actorOf(w){if(!R3.want()||!S)return null;if(w==='me')return p;return WD.acts.find(a=>a.npc===w)||S.bots.find(b=>b.cid===w&&!b.down)||null}
const talkSt={who:null,ex:'',cv:null};
R3.speak=(who,ex)=>{talkSt.who=who;talkSt.ex=ex||'';if(!who)return cine&&R3.active?'cine':'';
 const a=actorOf(who);let o=null;if(a===p){o=(cine&&cine.npc)||null;if(!o)for(const L of dlg.lines){const w=whoOf(L);if(w&&w!=='me'){o=actorOf(w);if(o)break}}}else if(a)o=p;
 if(!a||!o||Math.hypot(posOf(a).x-posOf(o).x,posOf(a).y-posOf(o).y)>260){if(cine)cine.on=false;return 'port'}
 const A=posOf(a),O=posOf(o),npc=a===p?o:a,base=Math.atan2(O.x-A.x,O.y-A.y),Ln=dlg&&dlg.lines[dlg.i]||{},kind=!cine||!cine.on&&!cine.kind?(dlg.lines.length>2?'two':'ots'):ex==='sad'||ex==='angry'||Ln.close?'close':dlg.i%5===4&&dlg.lines.length>6?'two':'ots',same=cine&&cine.on&&cine.a===a&&cine.kind===kind,sd=cine&&cine.npc===npc?cine.sd:1;
 if(!same){const mk2=q=>{const an=base+(a===p?-1:1)*q*(kind==='close'?.44:.62),D=kind==='close'?2.75:3.7;if(kind==='two'){const m=base+q*Math.PI/2;return new T.Vector3((A.x+O.x)/2*K+Math.sin(m)*4.7,1.9,(A.y+O.y)/2*K+Math.cos(m)*4.7)}return new T.Vector3(A.x*K+Math.sin(an)*D,kind==='close'?1.92:2.02,A.y*K+Math.cos(an)*D)};let s2=sd;const bad=v=>WD.bld.some(b=>v.x/K>b.x-14&&v.x/K<b.x+b.w+14&&v.z/K>b.y-14&&v.z/K<b.y+b.h+14);if(bad(mk2(s2)))s2=-s2;
  const pos=mk2(s2),hy=a.f&&a.f.kid?1.32:1.88,head=kind==='two'?new T.Vector3((A.x+O.x)/2*K,1.55,(A.y+O.y)/2*K):new T.Vector3(A.x*K,hy,A.y*K),rt=new T.Vector3(pos.z-head.z,0,head.x-pos.x).normalize();
  cine={on:true,kind,who,a,npc,sd:s2,pos,head,look:head.clone().addScaledVector(rt,kind==='two'?0:(a===p?-1:1)*s2*(kind==='close'?.3:.42)).setY(kind==='two'?1.3:kind==='close'?hy-.24:hy-.43),t:0,d:pos.distanceTo(head),cut:!!cine&&ck>.5,other:q=>q===p?posOf(npc):null}}
 cine.on=true;return 'cine'};
R3.hush=()=>{talkSt.who=null;if(cine)cine.on=false};
/* 星盤選單：鏡頭繞到角色前方，讓角色站在畫面左側；方向會避開房子與障礙 */
let hubOn=false,hubK=0,hubY=0;const hv=new T.Vector3(),hl=new T.Vector3();
R3.hub=on=>{hubOn=on;if(!on||!R3.active)return;const bad=y=>{for(const d of [2,3.2,4.4]){const x=p.x+Math.sin(y)*d/K,z=p.y+Math.cos(y)*d/K;if(WD.bld.some(b=>x>b.x-16&&x<b.x+b.w+16&&z>b.y-16&&z<b.y+b.h+26)||WD.solids.some(s=>!s.rect&&Math.hypot(s.x-x,s.y-z)<s.r+9))return true}return false};hubY=R3.yaw;for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.14])if(!bad(R3.yaw+o)){hubY=R3.yaw+o;break}};
const hubFace=()=>{const s=Math.sin(hubY),c=Math.cos(hubY);return Math.atan2(c-s*.42,s+c*.42)};
function hubCam(tx,ty,tz){hubK+=((hubOn?1:0)-hubK)*Math.min(1,rdt*(hubOn?7:9));if(hubK<.004){hubK=0;return}const k=e3(Math.min(1,hubK)),s=Math.sin(hubY),c=Math.cos(hubY),x=p.x*K,z=p.y*K,q=performance.now()/1000,w=Math.min(1.45,.86*innerWidth/innerHeight);
 hv.set(x+s*4.5,1.72+Math.sin(q*.5)*.02,z+c*4.5);camera.position.lerp(hv,k);hl.set(tx,ty,tz).lerp(hv.set(x+c*w,1.2,z-s*w),k);camera.fov+=(38-camera.fov)*k;camera.updateProjectionMatrix();camera.lookAt(hl)}
const e3=x=>x*x*(3-2*x);let cP=new T.Vector3(),cL=new T.Vector3();
function cineCam(tx,ty,tz){const on=!!dlg&&!!cine&&cine.on;ck+=((on?1:0)-ck)*Math.min(1,rdt*(on?4.2:5));if(ck<.004){ck=0;if(!dlg)cine=null;return}if(!cine)return;
 cine.t+=rdt;const k=e3(Math.min(1,ck)),push=1-Math.min(.13,cine.t*.012),sw=Math.sin(cine.t*.5)*.035;cP.copy(cine.pos).sub(cine.head).multiplyScalar(push).add(cine.head);cP.x+=sw;cP.y+=Math.sin(cine.t*.37)*.02;camera.position.lerp(cP,k);cL.set(tx,ty,tz).lerp(cine.look,k);camera.fov+=(31-camera.fov)*k;camera.updateProjectionMatrix();camera.lookAt(cL)}
function talkers(v,o){if(!dlg||!cine||(o!==cine.a&&o!==cine.npc&&o!==p))return false;if(!v.fc)addFace(v,{old:o.npc==='elder'});animFace(v,o===cine.a&&!!typer&&talkSt.who,o===cine.a?talkSt.ex:'',performance.now()/1000,rdt);{const sp=o===cine.a&&!!typer&&!!talkSt.who,L=dlg.lines[dlg.i],em=L&&/[！!]/.test(L.t||'');v.wT=0;v.gT=sp&&talkSt.ex!=='sad'?(em?1.15:.8):0;v.g2=em||talkSt.ex==='angry';if(v.look)v.look=null;if(!sp){const q=performance.now()/1000%3.4;v.look=[0,q<.5?Math.sin(q/.5*Math.PI)*.16:0]}}return true}
const nearCam=v=>!map.on&&camera.position.y<2.9&&Math.hypot(v.root.position.x-camera.position.x,v.root.position.z-camera.position.z)<(hubOn?3.9:1.5);
function hiddenBy(b){if(ck<.2||!cine||b===cine.a||b===cine.npc)return false;const a=cine.pos,h=cine.head,x=b.x*K,z=b.y*K;if(Math.hypot(x-a.x,z-a.z)<2.1)return true;const dx=h.x-a.x,dz=h.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<1}

/* ---------- 介面畫布：每幀更新立繪、展示台與圖示佇列 ---------- */
const deskOf=w=>{if(w==='me')return {cls:p.cls,cloak:p.look.cloak,hair:p.look.hc,hs:p.look.hs,eye:p.look.eye||EYE0,...gearOf()};const P=PORT[w]||{};const c=COMP[w];return {cls:c?c.cls:FCLS[w]||(w==='kaz'||w==='sel'?'sword':w==='gran'||w==='judge'?'great':w==='tao'?'dagger':'heal'),...(NPCS[w]&&NPCS[w].folk&&w!=='guard'?{nowpn:1}:{}),cloak:P.cloak||'#8a6a4a',hair:P.hair||'#444',hs:P.hs>4?0:P.hs||0,old:w==='elder'||w==='gran',eye:P.eye,skin:P.skin,glasses:P.glasses,scar:P.scar,beard:P.beard&&w!=='elder'}};
/* 裝備頁點到還沒裝備的東西時先試穿 */
const tryOn=d=>{const id=R3.try,it=ITEMS[id];if(!it)return d;if(it.slot==='weapon'){if(it.wt===p.cls)d.wp=id}else d[it.slot==='armor'?'ar':'ac']=id;return d};
R3.studioDbg=()=>studio;R3.deskOf=deskOf;R3.icon=(cv,kind,id)=>studio&&studio.icon(cv,kind,id,kind==='npc'?deskOf(id):null);R3.spin=d=>{if(studio)studio.yaw+=d};
let half=0;
R3.ui=()=>{const n=performance.now();rdt=clamp((n-lastNow2)/1000,.001,.1);lastNow2=n;if(!studio||R3.skip)return;half^=1;
 if(dlg&&talkSt.who&&$('dlg').classList.contains('p3')&&!(LOW&&half)){const c=studio.char('port',deskOf(talkSt.who)),r=talkSt.who==='me';if(!c.fc)addFace(c,{old:deskOf(talkSt.who).old});studio.bust($('dPort'),c,{yaw:r?-.42:.42,talk:!!typer,ex:talkSt.ex,dt:rdt*(LOW?2:1)})}
 if(menuOpen){const c=$('stage');if(c&&!(LOW&&half)){const k=c.dataset.item;if(k==='hero')studio.stage(c,'hero',tryOn(deskOf('me')),rdt*(LOW?2:1));else if(k){const i=k.indexOf(':');studio.stage(c,k.slice(0,i),k.slice(i+1),rdt*(LOW?2:1))}}}
 studio.flush(LOW?2:4)};

/* ---------- 地圖沙盤 ---------- */
const map=R3.map={on:false,yaw:.5,pitch:.72,d:90,x:0,z:0,ty:.5,tp:.72,td:90,tx:0,tz:0,sel:null};
function needDio(){if(!R3.want()&&dioWD!==WD){if(world){scene.remove(world.root);world.dispose();world=null}reset();curWD=null;if(dio){scene.remove(dio.root);dio.dispose()}dio=buildDio(WD,K);dio.theme=dioTheme(WD);dioWD=WD;scene.add(dio.root);themeOn(dio.theme);envOf(WD.pal?WD.pal.g:'#55603c')}}
function dropDio(){if(!dio)return;scene.remove(dio.root);dio.dispose();dio=dioWD=null;reset();for(const k in pools)for(const o of pools[k])o.visible=false}
R3.openMap=()=>{const z=WD.size*K;map.on=true;map.x=map.tx=z/2;map.z=map.tz=WD.chasm?z*.44:z/2;map.td=z*1.75;map.d=z*2.3;map.ty=R3.yaw+.55;map.yaw=R3.yaw-.5;map.tp=.68;map.pitch=1.15;map.sel=null;map.auto=true;
 needDio()};
R3.closeMap=()=>{map.on=false;dropDio()};
R3.mapDrag=(dx,dy,pan)=>{map.auto=false;if(pan){const k=map.d*.0011,c=Math.cos(map.yaw),s=Math.sin(map.yaw),z=WD.size*K;map.tx=clamp(map.tx-(dx*c+dy*s)*k,0,z);map.tz=clamp(map.tz-(dy*c-dx*s)*k,0,z)}else{map.ty-=dx*.0062;map.tp=clamp(map.tp+dy*.0045,.16,1.45)}};
R3.mapZoom=f=>{map.auto=false;map.td=clamp(map.td*f,14,WD.size*K*2.2)};
R3.mapGo=(x,y,k)=>{map.auto=false;map.tx=x*K;map.tz=y*K;map.td=Math.min(map.td,30);map.sel=k};
function mapCam(){const k=1-Math.exp(-rdt*7);if(map.auto)map.ty+=rdt*.07;for(const [a,b] of [['yaw','ty'],['pitch','tp'],['d','td'],['x','tx'],['z','tz']])map[a]+=(map[b]-map[a])*k;const c=Math.cos(map.pitch)*map.d;camera.fov=32;camera.near=.3;camera.updateProjectionMatrix();camera.position.set(map.x+Math.sin(map.yaw)*c,Math.sin(map.pitch)*map.d+1,map.z+Math.cos(map.yaw)*c);camera.lookAt(map.x,0,map.z)}
/* 2D 場景的沙盤單獨渲染 */
R3.renderDio=()=>{if(!dio||dioWD!==WD)return;U.uT.value=performance.now()/1000;if(LOW)rd.shadowMap.needsUpdate=true;for(const k in used)used[k]=0;for(const v of views.values())v.seen=false;for(const k in pools)for(const o of pools[k])o.visible=false;parts.count=0;fxL.intensity=0;mapCam();camera.updateMatrixWorld();const t=dio.theme,D=U.uSunD.value,ex=Math.min(62,map.d*.62),c=sun.shadow.camera;c.left=c.bottom=-ex;c.right=c.top=ex;c.updateProjectionMatrix();sun.intensity=t.sunI;sun.target.position.set(map.x,0,map.z);sun.position.copy(sun.target.position).addScaledVector(D,90);scene.environmentIntensity=t.env;fill.intensity=t.fill;fill.target.position.set(map.x,0,map.z);fill.position.set(map.x+Math.sin(map.yaw)*20,18,map.z+Math.cos(map.yaw)*20);U.uPd.value=-99;U.uFogD.value=t.fog;
 drawP(0);for(const b of S.bots)drawB(b,0);for(const a of WD.acts)if(a.npc&&!a.folk){const v=charView(a,{...deskOf(a.npc),cls:'heal'});v.base('Idle',1);place(v,a.x,a.y-18,1.57,0);v.update(rdt);v.root.scale.setScalar(2)}for(const [o,v] of views)if(!v.seen){views.delete(o);scene.remove(v.root);v.dispose&&v.dispose()}
 for(const k in pools)for(let i=used[k];i<pools[k].length;i++)pools[k][i].visible=false;
 dio.update(S);const F=post.f;F.uDash.value=F.uHurt.value=0;F.uShock.value.set(0,0,0);F.uExp.value=t.exp;F.uDof.value=.55;F.uDofD.value=map.d;if(!R3.skip)post.render(scene,camera);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);pins()};
/* 圖釘 */
const PC={me:'#ffffff',npc:'#ffd36b',shop:'#ff9a6a',road:'#8fd0ff',fish:'#6fd3ff',gather:'#9fe07a',boss:'#ff6a5a',foe:'#ff6b6b',quest:'#ffe27a',home:'#c8a0ff',ally:'#7dffb0'};
R3.places=()=>{const L=[{k:'me',n:'你的位置',x:p.x,y:p.y,h:5.4}];for(const t of activeTrigs())L.push({k:'quest',n:'劇情',x:t.x,y:t.y,h:4});if(WD.arena)L.push({k:'boss',n:S.portal?'傳送門':S.gate?'祭壇（已開啟）':'祭壇（封印中）',x:WD.arena.x,y:WD.arena.y,h:9});if(WD.kind==='field')L.push({k:'road',n:'入口',x:WD.start.x,y:WD.start.y,h:3});
 for(const a of WD.acts){if(a.k==='plot'&&a.i||a.folk)continue;const b=WD.bld.find(b=>b.k===a.k||b.k===a.k+'h');L.push({k:a.npc?'npc':a.k.startsWith('road')||a.k==='gate'?'road':a.k==='fish'?'fish':a.k==='home'?'home':a.k==='plot'?'gather':'shop',n:a.k==='gate'?'迷宮之門':a.n,x:b&&!a.npc?b.x+b.w/2:a.x,y:b&&!a.npc?b.y+b.h/2:a.y,h:b&&!a.npc?8.5:a.npc?5.2:4,npc:a.npc})}
 for(const n of WD.nodes||[])if(!n.used)L.push({k:n.k==='fish'?'fish':'gather',n:n.n,x:n.x,y:n.y,h:2.2,minor:1});for(const e of S.foes)if(e.hp>0)L.push({k:'foe',n:'',x:e.x,y:e.y,h:2,minor:1});for(const o of NET.list)L.push({k:'ally',n:o.name,x:o.x,y:o.y,h:4.6});for(const b of S.bots)if(b.party)L.push({k:'ally',n:b.name,x:b.x,y:b.y,h:4.6});return L};
function pins(){ctx.textAlign='center';ctx.lineJoin='round';const L=R3.places().map(o=>({...o,g:scr(o.x,o.y,.2),q:scr(o.x,o.y,o.h),dist:camera.position.distanceTo(v3.set(o.x*K,0,o.y*K))})).filter(o=>o.q&&o.g).sort((a,b)=>b.dist-a.dist);const lb=[];
 for(const o of L){const c=PC[o.k],s=o.k==='me'?9:o.minor?4.5:7;if(!o.minor){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.g.x,o.g.y);ctx.lineTo(o.q.x,o.q.y);ctx.stroke()}ctx.save();ctx.translate(o.q.x,o.q.y);if(o.k==='me'){const a=Math.sin(performance.now()/260)*.5+.5;ctx.strokeStyle=`rgba(95,224,208,${.9-a*.7})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,s+4+a*9,0,7);ctx.stroke()}ctx.rotate(Math.PI/4);ctx.fillStyle='rgba(8,12,24,.85)';ctx.fillRect(-s-2,-s-2,s*2+4,s*2+4);ctx.fillStyle=c;ctx.fillRect(-s,-s,s*2,s*2);if(!o.minor){ctx.fillStyle='rgba(8,12,24,.8)';ctx.fillRect(-s*.4,-s*.4,s*.8,s*.8)}ctx.restore()}
 for(const o of L.reverse()){if(!o.n||(o.minor&&map.d>34))continue;ctx.font=`700 ${o.minor?11:13}px ${FONT}`;const w=ctx.measureText(o.n).width+18,h=o.minor?18:22,x=o.q.x-w/2,y=o.q.y-(o.minor?28:36);if(lb.some(r=>x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1])&&o.k!=='me')continue;lb.push([x,y,w,h]);ctx.fillStyle='rgba(10,14,28,.86)';ctx.fillRect(x,y,w,h);ctx.fillStyle=PC[o.k];ctx.fillRect(x,y+h-2,w,2);ctx.fillStyle='#fff';ctx.fillText(o.n,o.q.x,y+h-7)}}

/* ---------- 小地圖底圖：每張地圖進場時從正上方拍一張，之後只貼圖 ---------- */
const mini=R3.mini={wd:null,cv:document.createElement('canvas'),pad:1.12};mini.cv.width=mini.cv.height=768;
function shootMini(){mini.wd=WD;const flat=!R3.want();if(flat)needDio();const w=flat?dio:world,t=w.theme||dio.theme,z=WD.size*K,h=520,hid=[],hide=o=>{if(o&&o.visible){o.visible=false;hid.push(o)}};
 for(const v of views.values())hide(v.root);for(const k in pools)for(const o of pools[k])hide(o);hide(parts);if(world&&world.grass)hide(world.grass);w.root.traverse(o=>{if(o.isSprite)hide(o)});w.update(S,0,null);
 const f0=camera.fov,far=camera.far;camera.fov=2*Math.atan(z*mini.pad/2/h)*180/Math.PI;camera.far=900;camera.updateProjectionMatrix();camera.up.set(0,0,-1);camera.position.set(z/2,h,z/2);camera.lookAt(z/2,0,z/2);camera.up.set(0,1,0);camera.updateMatrixWorld();
 const D=U.uSunD.value,ex=z*.62,c=sun.shadow.camera;c.left=c.bottom=-ex;c.right=c.top=ex;c.updateProjectionMatrix();sun.intensity=t.sunI;sun.target.position.set(z/2,0,z/2);sun.position.copy(sun.target.position).addScaledVector(D,90);scene.environmentIntensity=t.env*1.15;fill.intensity=1.6;fill.target.position.set(z/2,0,z/2);fill.position.set(z/2,60,z/2+10);
 U.uPd.value=-99;U.uFogD.value=0;const F=post.f;F.uDof.value=F.uDash.value=F.uHurt.value=0;F.uShock.value.set(0,0,0);F.uExp.value=t.exp*1.12;const q=post.q;post.q={...q,vol:0};rd.shadowMap.needsUpdate=true;if(LOW)rd.shadowMap.needsUpdate=true;post.render(scene,camera);post.q=q;
 const n=Math.min(gl.width,gl.height),g=mini.cv.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(gl,(gl.width-n)/2,(gl.height-n)/2,n,n,0,0,768,768);
 for(const o of hid)o.visible=true;U.uFogD.value=t.fog;camera.fov=f0;camera.far=far;camera.updateProjectionMatrix();rd.shadowMap.needsUpdate=true;if(flat)dropDio()}
R3.miniTick=()=>{if(R3.want()||WD.house||mini.wd===WD||map.on||dlg||menuOpen)return;shootMini()};
