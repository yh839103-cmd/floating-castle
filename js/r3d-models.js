/* 百層浮城：讀取 assets/models.bin、組合角色（職業身體＋髮型＋斗篷＋武器合併成一個模型） */
import * as T from './vendor/three.js';
import {U} from './r3d-mat.js';
let M=null;const cache=new Map(),clips={},bindW=[],boneIdx={};
const LIN=Array.from({length:256},(_,i)=>{const c=i/255;return c<.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)});

export async function loadModels(url){const r=await fetch(url);if(!r.ok)throw Error('models '+r.status);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o0=4+n;
 M=j;for(const k in j.parts){const d=j.parts[k],f=d.s/32767;d.P=Float32Array.from(new Int16Array(b,o0+d.pos,d.v*3),v=>v*f);d.N=Float32Array.from(new Int8Array(b,o0+d.nor,d.v*3),v=>v/127);
  d.C=Float32Array.from(new Uint8Array(b,o0+d.col,d.v*3),v=>LIN[v]);d.I=new Uint16Array(b,o0+d.idx,d.n);if(d.ji!=null){d.J=new Uint8Array(b,o0+d.ji,d.v*4);d.W=new Uint8Array(b,o0+d.jw,d.v*4)}if(d.hair!=null)d.H=new Uint8Array(b,o0+d.hair,d.v)}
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

const HEAD=['head0','head1','head2','head0'],BODY={sword:'sword',great:'great',dagger:'dagger',bow:'dagger',heal:'heal'};
function bowGeo(){const h=boneIdx.handslot_r,l=[];for(let i=0;i<9;i++){const a=(i/8-.5)*2.3;l.push({g:new T.BoxGeometry(.075,.24,.075),c:i===4?'#4a2f1c':'#a8743c',p:[0,Math.sin(a)*.72,Math.cos(a)*.72-.6],r:[-a,0,0],bone:h,local:true})}
 l.push({g:new T.BoxGeometry(.02,1.32,.02),c:'#f4efe0',p:[0,0,-.31],bone:h,local:true});
 const c=boneIdx.chest;l.push({g:new T.CylinderGeometry(.13,.1,.62,7),c:'#6a4526',p:[.14,1,-.42],r:[0,0,-.45],bone:c});for(let i=0;i<3;i++)l.push({g:new T.BoxGeometry(.05,.2,.05),c:['#fff','#e8c86d','#d86a5a'][i],p:[.27+i*.05,1.36-i*.03,-.42+(i-1)*.05],r:[0,0,-.45],bone:c});return merge(l)}
function spikes(c){const b=boneIdx.head,l=[],o=new T.Object3D();for(const [az,el,s] of [[0,1.45,1],[.9,1.05,1],[-.9,1.05,1],[2.1,.9,1.1],[-2.1,.9,1.1],[3.14,.75,1.15],[2.6,.25,.95],[-2.6,.25,.95],[3.14,1.2,1.1],[1.6,.55,.85],[-1.6,.55,.85]]){const d=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().add(new T.Vector3(0,.25,-.2)).normalize());const e=new T.Euler().setFromQuaternion(o.quaternion);
  l.push({g:new T.ConeGeometry(.2*s,.62*s,5),c,p:[d.x*.5,1.78+d.y*.5,d.z*.48],r:[e.x,e.y,e.z],bone:b})}return merge(l)}

function charGeo(d){const key=[d.cls,d.cloak,d.hair,d.hs,d.old?1:0].join();if(cache.has(key))return cache.get(key);
 const P=[],N=[],C=[],J=[],W=[],I=[],Mt=[],hair=new T.Color(d.hair),cloak=new T.Color(d.cloak);
 const add=(k,f)=>{const q=M.parts[k],b=P.length/3,mt=/^b_(sword|great)|^w_(sword|shield|great|dagger)/.test(k)?1:0;for(let i=0;i<q.v;i++){Mt.push(mt);P.push(q.P[i*3],q.P[i*3+1],q.P[i*3+2]);N.push(q.N[i*3],q.N[i*3+1],q.N[i*3+2]);const c=f?f(q,i):null;if(c)C.push(...c);else C.push(q.C[i*3],q.C[i*3+1],q.C[i*3+2]);for(let j=0;j<4;j++){J.push(q.J[i*4+j]);W.push(q.W[i*4+j]/255)}}for(const x of q.I)I.push(x+b)};
 const addG=g=>{const b=P.length/3,a=g.attributes;for(let i=0;i<a.position.count;i++)Mt.push(0);P.push(...a.position.array);N.push(...a.normal.array);C.push(...a.color.array);J.push(...a.skinIndex.array);W.push(...a.skinWeight.array);for(const x of g.index.array)I.push(x+b)};
 const ref=k=>{const q=M.parts[k];if(q.ref)return q.ref;let s=0,n=0;for(let i=0;i<q.v;i++)if(!q.H||q.H[i]){s+=q.C[i*3]*.3+q.C[i*3+1]*.6+q.C[i*3+2]*.1;n++}return q.ref=s/(n||1)};
 const cls=BODY[d.cls]?d.cls:'sword',body=BODY[cls],hd=d.old?'headOld':HEAD[d.hs||0]||'head0';
 add('b_'+body,cls==='dagger'?(q,i)=>{const r=q.C[i*3],g=q.C[i*3+1],b=q.C[i*3+2];return g>r*1.15?[g*.42,g*.36,g*.62]:[r*.8,g*.78,b*.85]}:null);
 add('cape_'+body,(q,i)=>tint(q.C,i*3,cloak,ref('cape_'+body)));
 add(hd,(q,i)=>q.H[i]?tint(q.C,i*3,hair,ref(hd)):null);if(d.hs===3&&!d.old)addG(spikes(d.hair));
 if(cls==='bow')addG(bowGeo());else{add('w_'+cls);if(cls==='sword')add('w_shield')}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new T.BufferAttribute(Uint8Array.from(J),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));g.setAttribute('aM',new T.Float32BufferAttribute(Mt,1));g.setIndex(I);
 if(cache.size>40){for(const [k,x] of cache){x.dispose();cache.delete(k);break}}cache.set(key,g);return g}

/* 角色與怪物共用的材質：PBR 加邊光；metal 會讓灰色的盔甲、武器帶金屬反光 */
export function actorMat(o={}){const {metal,...r}=o,m=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,envMapIntensity:.9,...r});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(metal)s.vertexShader='attribute float aM;varying float vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;');s.fragmentShader=(metal?'varying float vM;':'')+'uniform vec3 uSunC,uHor;uniform float uRage;float gM;\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>\n{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));gM=${metal?'vM*smoothstep(.34,.12,(mx-mn)/(mx+.001))*smoothstep(.05,.16,mx)':'0.'};}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.33,gM);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM*.8;')
  .replace('#include <opaque_fragment>','{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.2);outgoingLight+=(uSunC*.13+uHor*.12)*f*(.35+diffuseColor.rgb*1.3);}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'actor'+(metal?1:0);return m}
/* 毛髮：把表面往外疊很多層，每層依雜訊鏤空 */
export function shells(g,n,len){const P=[],N=[],C=[],S=[],I=[],a=g.attributes,c=a.position.count;for(let k=1;k<=n;k++){const b=P.length/3;for(let i=0;i<c;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));C.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));{const z=a.position.getZ(i),y=a.position.getY(i),f=Math.min(1,Math.max(0,(z-.42)/.2))*Math.min(1,Math.max(0,(y-.5)/.15));S.push(k/n,len*(1-.88*f))}}for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+b)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setAttribute('aS',new T.Float32BufferAttribute(S,2));o.setIndex(I);g.dispose();return o}
export function furMat(comb){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.8});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec2 aS;varying vec3 vO;varying float vS;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vO=position;vS=aS.x;vec3 transformed=position+normalize(normal+vec3(sin(uT*2.+position.y*5.)*.08,-.35*aS.x,${comb?'-1.5':'-.3'}*aS.x))*aS.x*aS.y;`);
 s.fragmentShader=`varying vec3 vO;varying float vS;uniform vec3 uSunC,uHor;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{float n=n3(vO*vec3(${comb?'62.,58.,11.':'66.,50.,66.'}))*.7+n3(vO*${comb?'vec3(24.,22.,7.)':'21.'})*.3;if(n<mix(.2,.7,vS))discard;diffuseColor.rgb*=mix(.55,1.12,vS)*(.86+.28*n3(vO*9.));}`)
 .replace('#include <opaque_fragment>','{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);outgoingLight+=(uSunC*.15+uHor*.12)*f*vS*(.25+diffuseColor.rgb);}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>comb?'furc':'fur';return m}

export class Char{constructor(d){this.isChar=true;this.mat=actorMat({metal:true});const bones=M.bones.map(b=>{const x=new T.Bone();x.name=b.n;x.position.fromArray(b.t);x.quaternion.fromArray(b.q);return x});
  const m=this.mesh=new T.SkinnedMesh(charGeo(d),this.mat);M.bones.forEach((b,i)=>(b.p<0?m:bones[b.p]).add(bones[i]));this.sk=new T.Skeleton(bones,M.bones.map(b=>b.im));m.bind(this.sk,new T.Matrix4());
  m.castShadow=true;m.receiveShadow=true;m.boundingSphere=new T.Sphere(new T.Vector3(0,1.2,0),2.6);m.scale.set(1.02,1.12,1.02);bones[boneIdx.head].scale.setScalar(.8); // 頭縮小、身體拉長，約 3 頭身
  this.head=bones[boneIdx.head];const hq=M.parts[d.old?'headOld':HEAD[d.hs||0]||'head0'];if(hq.fz==null){let z=.3;for(let i=0;i<hq.v;i++)if(Math.abs(hq.P[i*3])<.09&&Math.abs(hq.P[i*3+1]-1.385)<.07)z=Math.max(z,hq.P[i*3+2]);hq.fz=z+.012}this.faceZ=hq.fz;this.toHead=v=>v.applyMatrix4(M.bones[boneIdx.head].im);
  this.root=new T.Group();this.root.add(m);this.mx=new T.AnimationMixer(m);this.ac={};this.cur=null;this.ang=0}
 act(n){return this.ac[n]||(this.ac[n]=this.mx.clipAction(clips[n]))}
 to(n,f){const a=this.act(n);if(this.cur===a)return a;a.reset();a.enabled=true;a.setEffectiveWeight(1);a.play();if(this.cur){this.cur.fadeOut(f);a.fadeIn(f)}this.cur=a;return a}
 base(n,ts){const a=this.to(n,.16);a.setLoop(T.LoopRepeat,Infinity);a.timeScale=ts}
 once(n){const a=this.to(n,.1);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=1}
 pose(n,f,fade){const a=this.to(n,fade);a.timeScale=0;a.time=f*clips[n].duration}
 update(dt){this.mx.update(dt)}
 dispose(){this.mx.stopAllAction();this.sk.dispose();this.mat.dispose()}}
