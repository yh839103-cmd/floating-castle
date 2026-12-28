/* 百層浮城：讀取 assets/models.bin、組合角色（職業身體＋髮型＋斗篷＋武器合併成一個模型） */
import * as T from './vendor/three.js';
import {U,OPT} from './r3d-mat.js';
import {heroGeo,facePatch,faceTex,EX,MO,LEG} from './r3d-hero.js';
let M=null;const cache=new Map(),clips={},bindW=[],boneIdx={};
const LIN=Array.from({length:256},(_,i)=>{const c=i/255;return c<.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)});

export async function loadModels(url){const r=await fetch(url);if(!r.ok)throw Error('models '+r.status);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o0=4+n;
 M=j;for(const k in j.parts){const d=j.parts[k],f=d.s/32767;d.P=Float32Array.from(new Int16Array(b,o0+d.pos,d.v*3),v=>v*f);d.N=Float32Array.from(new Int8Array(b,o0+d.nor,d.v*3),v=>v/127);
  d.C=Float32Array.from(new Uint8Array(b,o0+d.col,d.v*3),v=>LIN[v]);d.I=new Uint16Array(b,o0+d.idx,d.n);if(d.ji!=null){d.J=new Uint8Array(b,o0+d.ji,d.v*4);d.W=new Uint8Array(b,o0+d.jw,d.v*4)}if(d.hair!=null)d.H=new Uint8Array(b,o0+d.hair,d.v)}
 /* 腿加長，重算綁定矩陣 */
 for(const x of j.bones){const k={lowerleg_l:1.41,lowerleg_r:1.41,foot_l:1.477,foot_r:1.477}[x.n];if(k)x.t=x.t.map(v=>v*k)}{const w=[];j.bones.forEach((x,i)=>{const m=new T.Matrix4().compose(new T.Vector3(...x.t),new T.Quaternion(...x.q),new T.Vector3(1,1,1));w[i]=x.p<0?m:w[x.p].clone().multiply(m);x.i=w[i].clone().invert().toArray()})}
 j.bones.forEach((x,i)=>{boneIdx[x.n]=i;x.im=new T.Matrix4();if(x.i)x.im.fromArray(x.i);bindW[i]=x.im.clone().invert()});
 for(const k in j.clips){const c=j.clips[k];clips[k]=new T.AnimationClip(k,c.d,c.tr.map(([bi,s,n,to,vo])=>{const tm=new Float32Array(b.slice(o0+to,o0+to+n*4));
  return s===4?new T.QuaternionKeyframeTrack(j.bones[bi].n+'.quaternion',tm,Float32Array.from(new Int16Array(b,o0+vo,n*4),v=>v/32767)):new T.VectorKeyframeTrack(j.bones[bi].n+'.position',tm,new Float32Array(b.slice(o0+vo,o0+vo+n*12)))}))}}

/* 純場景用：取出一個零件的幾何 */
export const raw=n=>M.parts[n];
export function geo(n){const d=M.parts[n],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(d.P.slice(),3));g.setAttribute('normal',new T.BufferAttribute(d.N.slice(),3));g.setAttribute('color',new T.BufferAttribute(d.C.slice(),3));g.setIndex(new T.BufferAttribute(d.I.slice(),1));return g}
/* 把多個基本形狀合成一個頂點上色的模型：[{g,c,p,r,s,bone}] */
const tm=new T.Matrix4(),nm=new T.Vector3(),cc=new T.Color();
export function merge(list){const P=[],N=[],C=[],I=[],J=[],W=[];let sk=false;
 for(const o of list){const g=o.g,b=P.length/3;tm.compose(new T.Vector3(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),Array.isArray(o.s)?new T.Vector3(...o.s):new T.Vector3().setScalar(o.s||1));
  if(o.bone!=null&&o.local)tm.premultiply(bindW[o.bone]);
  const it=tm.clone().invert().transpose(),pa=g.attributes.position,na=g.attributes.normal,ca=o.c?null:g.attributes.color;if(o.c)cc.set(o.c);
  for(let i=0;i<pa.count;i++){nm.fromBufferAttribute(pa,i).applyMatrix4(tm);P.push(nm.x,nm.y,nm.z);nm.fromBufferAttribute(na,i).transformDirection(it);N.push(nm.x,nm.y,nm.z);
   if(ca){const m=o.mul||1;C.push(ca.getX(i)*m,ca.getY(i)*m,ca.getZ(i)*m)}else C.push(cc.r,cc.g,cc.b);if(o.bone!=null){sk=true;J.push(o.bone,0,0,0);W.push(1,0,0,0)}}
  if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+b);else for(let i=0;i<pa.count;i++)I.push(i+b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
 if(sk){g.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(J),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4))}g.setIndex(I);return g}
/* 換色但保留原本明暗 */
export function tint(C,i,t,ref){const l=(C[i]*.3+C[i+1]*.6+C[i+2]*.1)/ref,k=Math.min(1.6,Math.max(.45,l));return [t.r*k,t.g*k,t.b*k]}

const EYES=['#2f9e97','#3f73c9','#8a5a2c','#4d8f4a','#8057b8','#b0683a','#5b6b86'];
export function lookOf(d){if(d.eye)return d;let h=0;for(const c of d.hair+d.cloak)h=(h*31+c.charCodeAt(0))>>>0;return {...d,eye:EYES[h%EYES.length]}}
function charGeo(d,low){const key=[d.cls,d.cloak,d.hair,d.hs,d.old?1:0,d.skin||'',d.beard?1:0,d.glasses?1:0,d.nowpn?1:0,d.wp||'',d.ar||'',d.ac||'',d.pl||0,low?1:0].join();if(cache.has(key))return cache.get(key);const g=heroGeo(d,boneIdx,bindW,low);if(cache.size>40){for(const [k,x] of cache){x.dispose();cache.delete(k);break}}cache.set(key,g);return g}
const eyeG=()=>cache.eg||(cache.eg=facePatch(-.385,.385,1.392,1.873,.006,20,14)),mouG=()=>cache.mg||(cache.mg=facePatch(-.112,.112,1.345,1.485,.005,8,6));

/* 角色與怪物共用的材質：PBR 加邊光；metal 會讓灰色的盔甲、武器帶金屬反光 */
export function actorMat(o={}){const {metal,sway,...r}=o,m=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,envMapIntensity:.9,...r});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(metal){s.uniforms.uSw=o.sway;s.vertexShader='attribute float aM,aW;varying float vM;varying vec3 vO;varying vec2 vH;uniform float uT;uniform vec3 uSw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vO=position;vH=uv;if(aW>0.){float r=sin(uT*3.1+position.y*7.+position.x*5.);transformed+=(uSw+vec3(r*.018,0.,-.02+r*.03)*(1.+length(uSw)*2.2))*aW;}')}s.fragmentShader=(metal?'varying float vM;varying vec3 vO;varying vec2 vH;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n#define IS(k) (1.-step(.5,abs(vM-k)))\n':'')+'uniform vec3 uSunC,uHor;uniform float uRage;float gM;\n'+s.fragmentShader
  .replace('#include <color_fragment>',metal?`#include <color_fragment>
{gM=IS(1.);float cl=IS(0.),hr=IS(3.),le=IS(4.);vec3 q=vO*vec3(1.,1.,1.);
 float wv=(sin(q.x*330.)*sin(q.y*330.+q.z*160.))*.5+.5;wv=mix(.5,wv,smoothstep(.02,.004,fwidth(q.y)));
 diffuseColor.rgb*=mix(1.,.9+.13*wv+.1*vn(q.xy*14.+q.z*9.),cl);
 diffuseColor.rgb*=mix(1.,.78+.42*vn(vec2(vH.x*26.,vH.y*2.6))*.8+.14*vn(vec2(vH.x*60.,vH.y*4.)),hr);
 diffuseColor.rgb*=mix(1.,.82+.3*vn(q.xy*30.+q.zz*22.),le);
 diffuseColor.rgb*=mix(1.,.86+.2*vn(q.xy*24.+q.z*31.),gM);}`:`#include <color_fragment>
{gM=0.;}`)
  .replace('#include <roughnessmap_fragment>',metal?'float roughnessFactor=mix(IS(2.)*.52+IS(3.)*.6+IS(4.)*.55+IS(0.)*.86+IS(5.)*.4,.3,gM);':'float roughnessFactor=roughness;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM*.9;')
  .replace('#include <opaque_fragment>',`{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.2);outgoingLight+=(uSunC*.13+uHor*.12)*f*(.35+diffuseColor.rgb*1.3);${metal?'{vec3 vv=normalize(vViewPosition);float nv=saturate(dot(normal,vv));/* 頭髮的天使光圈、皮膚透光、水晶發光 */float ang=dot(normalize(normal.xyz+vec3(0.,.28,0.)),vv);outgoingLight+=IS(3.)*(uSunC*.05+uHor*.1)*(diffuseColor.rgb+.12)*smoothstep(.93,.99,ang)*(.4+.9*vn(vec2(vH.x*34.,1.)));outgoingLight+=IS(2.)*vec3(.16,.045,.025)*pow(1.-nv,1.6)*uSunC*.22;outgoingLight+=IS(5.)*diffuseColor.rgb*2.6;}':''}}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'hero'+(metal?1:0);return m}
/* 毛髮：把表面往外疊很多層，每層依雜訊鏤空 */
export function shells(g,n,len){const P=[],N=[],C=[],S=[],I=[],a=g.attributes,c=a.position.count;for(let k=1;k<=n;k++){const b=P.length/3;for(let i=0;i<c;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));C.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));{const z=a.position.getZ(i),y=a.position.getY(i),f=Math.min(1,Math.max(0,(z-.42)/.2))*Math.min(1,Math.max(0,(y-.5)/.15));S.push(k/n,len*(1-.88*f))}}for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+b)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setAttribute('aS',new T.Float32BufferAttribute(S,2));o.setIndex(I);g.dispose();return o}
export function furMat(comb){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.8});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec2 aS;varying vec3 vO;varying float vS;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vO=position;vS=aS.x;vec3 transformed=position+normalize(normal+vec3(sin(uT*2.+position.y*5.)*.08,-.35*aS.x,${comb?'-1.5':'-.3'}*aS.x))*aS.x*aS.y;`);
 s.fragmentShader=`varying vec3 vO;varying float vS;uniform vec3 uSunC,uHor;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{float n=n3(vO*vec3(${comb>1?'108.,100.,14.':comb?'62.,58.,11.':'66.,50.,66.'}))*.7+n3(vO*${comb>1?'vec3(34.,31.,8.)':comb?'vec3(24.,22.,7.)':'21.'})*.3;if(n<mix(.2,.7,vS))discard;diffuseColor.rgb*=mix(.55,1.12,vS)*(.86+.28*n3(vO*9.));}`)
 .replace('#include <opaque_fragment>','{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);outgoingLight+=(uSunC*.15+uHor*.12)*f*vS*(.25+diffuseColor.rgb);}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>comb>1?'furb':comb?'furc':'fur';return m}

const qz=new T.Quaternion(),AZ=new T.Vector3(0,0,1);
const eL=new T.Euler();
export class Char{constructor(d0,low){const d=lookOf(d0);this.isChar=true;this.d=d;this.swy={value:new T.Vector3()};this.mat=actorMat({metal:true,sway:this.swy,side:T.DoubleSide});const bones=M.bones.map(b=>{const x=new T.Bone();x.name=b.n;x.position.fromArray(b.t);x.quaternion.fromArray(b.q);return x});
  const m=this.mesh=new T.SkinnedMesh(charGeo(d,low||OPT.low),this.mat);M.bones.forEach((b,i)=>(b.p<0?m:bones[b.p]).add(bones[i]));this.sk=new T.Skeleton(bones,M.bones.map(b=>b.im));m.bind(this.sk,new T.Matrix4());
  m.castShadow=true;m.receiveShadow=true;m.boundingSphere=new T.Sphere(new T.Vector3(0,1.2,0),2.8);m.scale.set(1.04,1.1,1.04);this.lift=LEG*1.1;m.position.y=this.lift;const hb=this.head=bones[boneIdx.head];hb.scale.setScalar(.79);
  /* 臉 */const tx=faceTex(d),im=M.bones[boneIdx.head].im,fm=(map,c,r)=>{const t=map.clone();t.repeat.set(1/c,1/r);t.needsUpdate=true;const q=new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.5,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});q.userData={c,r};return q};
  this.eM=fm(tx.eyes,2,3);this.mM=fm(tx.mouth,5,1);for(const [g,q] of [[eyeG(),this.eM],[mouG(),this.mM]]){const o=new T.Mesh(g,q);o.matrixAutoUpdate=false;o.matrix.copy(im);o.receiveShadow=true;hb.add(o)}this.face('','');this.bt=1+Math.random()*3;
  this.ub=[[bones[boneIdx.upperarm_l],-1],[bones[boneIdx.upperarm_r],1]];this.hand=bones[boneIdx.handslot_r];this.look=null;this.wv=this.gs=this.wT=this.gT=0;this.root=new T.Group();this.root.add(m);this.mx=new T.AnimationMixer(m);this.ac={};this.cur=null;this.ang=0;this.pp=null;this.vl=new T.Vector3()}
 cell(q,i){if(q.userData.i===i)return;q.userData.i=i;const {c,r}=q.userData;q.map.offset.set(i%c/c,1-(Math.floor(i/c)+1)/r)}
 face(e,m){this.cell(this.eM,Math.max(0,EX.indexOf(e)));this.cell(this.mM,Math.max(0,MO.indexOf(m)))}
 /* 眨眼與布料擺動 */
 live(dt){this.manner(dt);{const n=this.cur&&this.cur.getClip().name,w=n==='Idle'||n==='Walking_A'?1:n==='Running_A'?.6:0;this.ak=(this.ak||0)+(w-(this.ak||0))*Math.min(1,dt*10);if(this.ak>.01)for(const [b,s] of this.ub){qz.setFromAxisAngle(AZ,s*.34*this.ak);b.quaternion.premultiply(qz)}}
  this.bt-=dt;if(this.bt<-.12)this.bt=1.6+Math.random()*3.6;const e=this.bt<0?'blink':this.ex||'';this.face(e,this.mo||'');
  const n=this.cur&&this.cur.getClip().name,lt=n==='Sit_Floor_Idle'||n==='Death_A'?0:LEG*1.1;this.lift+=(lt-this.lift)*Math.min(1,dt*8);this.mesh.position.y=this.lift;
  const r=this.root.position,a=this.root.rotation.y;if(this.pp&&dt>0){const vx=(r.x-this.pp.x)/dt,vy=(r.y-this.pp.y)/dt,vz=(r.z-this.pp.z)/dt,c=Math.cos(a),s=Math.sin(a),cl=(v,k)=>Math.max(-k,Math.min(k,v)),tr=this.pa==null?0:cl(Math.atan2(Math.sin(a-this.pa),Math.cos(a-this.pa))/dt,9);
   const tx=cl(-(vx*c-vz*s)*.05-tr*.03,.4),tz=cl(-(vx*s+vz*c)*.062,.5),ty=cl(-vy*.045,.45)+Math.min(.2,Math.abs(tz)*.42),k=Math.min(1,dt*9);this.vl.set(tx,ty,tz);this.swy.value.lerp(this.vl,k)}(this.pp||(this.pp=new T.Vector3())).copy(r);this.pa=a}
 act(n){return this.ac[n]||(this.ac[n]=this.mx.clipAction(clips[n]))}
 to(n,f){const a=this.act(n);if(this.cur===a)return a;a.reset();a.enabled=true;a.setEffectiveWeight(1);a.play();if(this.cur){this.cur.fadeOut(f);a.fadeIn(f)}this.cur=a;return a}
 base(n,ts){const a=this.to(n,.16);a.setLoop(T.LoopRepeat,Infinity);a.timeScale=ts}
 once(n){const a=this.to(n,.1);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=1}
 pose(n,f,fade){const a=this.to(n,fade);a.timeScale=0;a.time=f*clips[n].duration}
 /* 轉頭、招手與說話的手勢，疊在原本的動作上。look＝[左右, 上下] */
 manner(dt){const k=Math.min(1,dt*6),L=this.look,[y,x]=L||[0,0];this.ly=(this.ly||0)+(y-(this.ly||0))*k;this.lx=(this.lx||0)+(x-(this.lx||0))*k;this.wv+=(this.wT-this.wv)*Math.min(1,dt*9);this.gs+=(this.gT-this.gs)*k;this.mt=(this.mt||0)+dt;
  if(Math.abs(this.ly)+Math.abs(this.lx)>.01){this.hr=(this.hr||new T.Quaternion()).copy(this.head.quaternion);qz.setFromEuler(eL.set(this.lx,this.ly,0,'YXZ'));this.head.quaternion.premultiply(qz)}
  const t=this.mt;if(this.wv>.01){const b=this.ub[1][0];qz.setFromAxisAngle(AZ,this.wv*(1.75+Math.sin(t*9)*.28));b.quaternion.premultiply(qz)}
  if(this.gs>.01)for(const [b,s] of this.ub){const o=s>0?.5+.5*Math.sin(t*2.1):(this.g2?1:.35)*(.5+.5*Math.sin(t*2.1+2.4));qz.setFromEuler(eL.set(-this.gs*o*.95,0,s*this.gs*o*.25));b.quaternion.premultiply(qz)}}
 update(dt){if(this.hr){this.head.quaternion.copy(this.hr);this.hr=null}this.mx.update(dt);this.live(dt)}
 dispose(){this.mx.stopAllAction();this.sk.dispose();this.mat.dispose();for(const q of [this.eM,this.mM]){q.map.dispose();q.dispose()}}}
