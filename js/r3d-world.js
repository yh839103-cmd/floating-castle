/* 百層浮城：3D 場景。地形高度場、岩壁、樹林、石橋與祭壇、瀑布、遠方的百層城、村莊房屋與菜園 */
import * as T from './vendor/three.js';
import {geo,merge} from './r3d-models.js';
import {U,OPT,TEX,groundMat,arenaMat,propMat,leafMat,grassField,fallMat,cloudSea,skyMesh} from './r3d-mat.js';
import {bunny} from './r3d-foes.js';

const THEMES={
 '1':{sun:'#f2ead6',sunK:2.6,sunI:5.4,zen:'#58779c',hor:'#c3ccd0',glow:'#efe2c2',fog:.006,dir:[-.66,.46,-.5],env:1.25,exp:1.42,fill:1.5,grass:[1.12,.93,1.75],wind:2.1},
 '0':{sun:'#ffc792',sunK:2.8,sunI:5.6,zen:'#2f55a4',hor:'#d3b3b4',glow:'#ffab74',fog:.0055,dir:[-.62,.5,.36],env:1.1,exp:1.42,fill:1.2},
 '-1':{sun:'#ffe0b2',sunK:3,sunI:6.2,zen:'#3a7ed0',hor:'#cfd6df',glow:'#ffd9a8',fog:.0062,dir:[.62,.6,-.42],env:1.15,exp:1.4,fill:1.1},
 '-2':{sun:'#ffc487',sunK:3,sunI:7.5,zen:'#3465b8',hor:'#cdb7b6',glow:'#ffa868',fog:.0052,dir:[-.62,.44,-.6],env:1.25,exp:1.55,fill:1.7}};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const fbm=(x,y,o)=>{let s=0,a=.5,w=0;for(let k=0;k<(o||4);k++){s+=a*vn(x,y);w+=a;a*=.5;x=x*2.03+17;y=y*2.03+5}return s/w};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

/* 兩張地圖的地形函式：回傳高度；可走的範圍一律是 0，戰鬥邏輯不受影響 */
function shape(WD,K){const z=WD.size*K,v=!WD.chasm,rd=!!WD.village||WD.fi===0,ax=WD.arena?WD.arena.x*K:0;
 const dom=v?[-22,-22,z+22,z+22]:[-24,-14,z+24,z+20];
 const land=(x,y)=>{const n=(fbm(x*.12,y*.12)-.5)*7+(fbm(x*.5+9,y*.5)-.5)*1.8;let m=Math.min(x+15,z+15-x,z+13-y)+n;if(v)return Math.min(m,y+15+n);const c=Math.abs(x-ax);return Math.min(m,Math.max(y-32.6+n*.09,Math.min(y+9,c-20.5)+n*.55))};
 const ay=WD.arena?WD.arena.y*K:0,ga=WD.arena&&!WD.chasm;const h=(x,y)=>{if(ga&&Math.hypot(x-ax,y-ay)<12.3)return -.7;const m=land(x,y);if(m<0){const s=fbm(x*.35,y*.35);return -.15-27*(1-Math.exp(m*(.75+s*.7)))}
  let o=Math.max(0,1-x,x-z+1,y-z+1,(v?1:33)-y);if(!v&&y<33&&Math.abs(x-ax)<20.5)o=0;let H=0;if(o>0){const w=rd&&Math.abs(x-z/2)<5?.12:1,south=y>z-1?.3:1;H=ss(0,11,o)*(1.6+fbm(x*.09+3,y*.09)*7.5)*w*south+ss(0,3,o)*(fbm(x*.4,y*.4)-.3)*1.1*w}
  return H*ss(0,2.2,m)-(m<.8?(.8-m)*.18:0)};
 return {dom,land,h,z,v,ax}}

const PORTF=`varying vec2 vU;uniform float uT;uniform sampler2D uNoise;void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);float n=texture2D(uNoise,vec2(a*.159+uT*.03+r*.55,r*.7-uT*.09)).r,m=texture2D(uNoise,vec2(a*.318-uT*.05+r*1.1,r*1.3-uT*.2)).g;float k=smoothstep(.35,.95,n*.7+m*.5);vec3 c=mix(vec3(.02,.16,.3),vec3(.25,1.9,1.75),k)+vec3(1.6,3.,2.8)*pow(1.-r,5.)+vec3(.5,2.6,2.4)*smoothstep(.8,1.,r);gl_FragColor=vec4(c,1.);}`;
export function buildWorld(WD,{K,lod}){
 const t=THEMES[WD.fi],root=new T.Group(),Z=WD.size,z=Z*K,r=rng(WD.fi*-991+7),junk=[],signH={},vill=!!WD.village,town=WD.fi===0,flat=vill||town,sh=shape(WD,K),[x0,y0,x1,y1]=sh.dom,dw=x1-x0,dh=y1-y0,ga=WD.arena&&!WD.chasm,ax=WD.arena?WD.arena.x*K:0,ay=WD.arena?WD.arena.y*K:0;
 const keep=x=>{junk.push(x);return x},add=(g,m,s=true,rc=true)=>{const o=new T.Mesh(keep(g),m);o.castShadow=s;o.receiveShadow=rc;root.add(o);return o};
 const inst=(g,m,l,s=true,rc=true)=>{if(!l.length)return null;const o=new T.InstancedMesh(keep(g),m,l.length),d=new T.Object3D(),c=new T.Color();l.forEach((e,i)=>{d.position.set(e.x,e.h||0,e.z);d.rotation.set(e.rx||0,e.a||0,e.rz||0);Array.isArray(e.s)?d.scale.set(...e.s):d.scale.setScalar(e.s);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(e.c)o.setColorAt(i,c.set(e.c))});o.castShadow=s;o.receiveShadow=rc;o.computeBoundingSphere();root.add(o);return o};
 const gM=keep(groundMat('ground')),rM=keep(groundMat('rock')),sM=keep(groundMat('stone')),pM=keep(propMat()),lM=keep(leafMat()),fM=keep(fallMat());
 if(town){gM.userData.u.tD.value=TEX.stone;gM.userData.u.tDn.value=TEX.stone_n}
 const glowM=(c,k)=>keep(new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));
 U.uDom.value.set(x0,y0,1/dw,1/dh);U.uGrass.value.set(...(t.grass||[1,1,1]));U.uWind.value=t.wind||1;

 /* ---- 路徑遮罩與地表分布 ---- */
 const N=OPT.low?512:1024,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,N,N);g.setTransform(N/dw*K,0,0,N/dh*K,-x0*N/dw,-y0*N/dh);g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';g.filter=OPT.low?'blur(1.5px)':'blur(3px)';
 g.lineWidth=58;g.beginPath();if(vill){g.moveTo(550,-700);g.lineTo(550,Z+700);g.moveTo(235,330);g.lineTo(550,470);g.lineTo(865,310);g.moveTo(230,810);g.lineTo(550,560);g.moveTo(850,790);g.quadraticCurveTo(720,700,550,680)}
 else if(town){g.lineWidth=135;g.moveTo(650,150);g.lineTo(650,2100);g.stroke();g.lineWidth=84;g.beginPath();for(const [x,y,q,w] of [[275,345,470,520],[255,740,470,680],[1045,740,830,680],[1030,350,830,520],[1195,430,1040,380]]){g.moveTo(x,y);g.lineTo(q,w)}}
 else if(!WD.chasm){g.moveTo(1000,1760);g.bezierCurveTo(820,1320,1180,960,1000,610);g.moveTo(945,1330);g.quadraticCurveTo(760,1260,570,1190);g.moveTo(1060,1130);g.quadraticCurveTo(1300,1240,1480,1420)}
 else{g.moveTo(1000,1760);g.bezierCurveTo(810,1420,1190,1130,1000,820);g.moveTo(985,1500);g.quadraticCurveTo(840,1380,760,1250)}g.stroke();
 if(vill){g.fillStyle='#fff';for(const [x,y,q] of [[550,440,78],[235,345,60],[865,318,60],[230,822,50]]){g.beginPath();g.arc(x,y,q,0,7);g.fill()}}else if(town){g.fillStyle='#fff';for(const [x,y,q] of [[650,620,262],[650,240,130],[1195,430,70],[430,820,62]]){g.beginPath();g.arc(x,y,q,0,7);g.fill()}for(const b of WD.bld)g.fillRect(b.x-12,b.y+b.h-20,b.w+24,70)}else{g.fillStyle='#fff';g.beginPath();g.arc(1000,1690,64,0,7);if(WD.chasm)g.arc(1000,850,75,0,7);else g.arc(560,1150,88,0,7);g.fill()}
 const pm=g.getImageData(0,0,N,N).data,sp=new Uint8Array(N*N*4),HN=OPT.low?256:512,hf=new Uint16Array(HN*HN),HF=new Float32Array(HN*HN);
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const H=sh.h(x0+(i+.5)/HN*dw,y0+(j+.5)/HN*dh);HF[j*HN+i]=H;hf[j*HN+i]=T.DataUtils.toHalfFloat(H)}
 const Hat=(x,y)=>{const i=Math.min(HN-1,Math.max(0,((x-x0)/dw*HN)|0)),j=Math.min(HN-1,Math.max(0,((y-y0)/dh*HN)|0));return HF[j*HN+i]};
 const aoR=new Float32Array(N*N);const aoAt=(x,y,rr,a)=>{const cx=(x*K-x0)/dw*N,cy=(y*K-y0)/dh*N,R=rr*K/dw*N;for(let j=Math.max(0,cy-R|0);j<Math.min(N,cy+R);j++)for(let i=Math.max(0,cx-R|0);i<Math.min(N,cx+R);i++){const q=Math.hypot(i-cx,j-cy)/R;if(q<1){const k=j*N+i;aoR[k]=Math.max(aoR[k],a*(1-q)**1.3)}}};
 for(const s of WD.trees)aoAt(s.x,s.y,s.r*2.2,.6);for(const s of WD.rocks)aoAt(s.x,s.y,s.r*2.4,.7);if(town){aoAt(650,620,125,.55);aoAt(650,165,120,.6);for(const o of WD.props)aoAt(o.x,o.y,38,.55)}for(const b of WD.bld)for(let i=0;i<4;i++)aoAt(b.x+b.w*(i+.5)/4,b.y+b.h/2,b.h*.85,.8);if(WD.well)aoAt(WD.well.x,WD.well.y,75,.7);
 const block=(x,y)=>WD.bld.some(b=>x>b.x+4&&x<b.x+b.w-4&&y>b.y+4&&y<b.y+b.h-4)||(vill&&((x>366&&x<504&&y>676&&y<796)||Math.hypot(x-WD.pond.x,(y-WD.pond.y)*1.5)<WD.pond.r+12||Math.hypot(x-WD.well.x,y-WD.well.y)<46));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=x0+(i+.5)/N*dw,y=y0+(j+.5)/N*dh,a=Hat(x,y),dx=Hat(x+.4,y)-a,dy=Hat(x,y+.4)-a,p=pm[k*4];const gr=a<-.25||Math.hypot(dx,dy)>.55||block(x/K,y/K)?0:Math.max(0,1-p/150);
  sp[k*4]=p;sp[k*4+1]=gr*255*Math.min(1,.45+fbm(x*.22,y*.22,2)*.9);sp[k*4+2]=aoR[k]*255;sp[k*4+3]=255}
 const st=keep(new T.DataTexture(sp,N,N,T.RGBAFormat));st.minFilter=T.LinearMipmapLinearFilter;st.magFilter=T.LinearFilter;st.generateMipmaps=true;st.needsUpdate=true;U.uSplat.value=st;
 const ht=keep(new T.DataTexture(hf,HN,HN,T.RedFormat,T.HalfFloatType));ht.minFilter=ht.magFilter=T.LinearFilter;ht.needsUpdate=true;U.uHgt.value=ht;
 const isPath=(x,y)=>{const i=((x*K-x0)/dw*N)|0,j=((y*K-y0)/dh*N)|0;return pm[(j*N+i)*4]>70};

 /* ---- 地形 ---- */
 {const n=lod>1?340:150,G=new T.PlaneGeometry(dw,dh,n,n).rotateX(-Math.PI/2),a=G.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)+(x0+x1)/2,y=a.getZ(i)+(y0+y1)/2;a.setXYZ(i,x,sh.h(x,y),y)}G.computeVertexNormals();
  const I=G.index.array,out=[];for(let i=0;i<I.length;i+=3)if(Math.max(a.getY(I[i]),a.getY(I[i+1]),a.getY(I[i+2]))>-25)out.push(I[i],I[i+1],I[i+2]);G.setIndex(out);add(G,gM)}
 root.add(cloudSea(z/2,z/2));const sky=skyMesh(false);root.add(sky);

 /* ---- 岩石 ---- */
 const boulder=(seed,d)=>{const G=new T.IcosahedronGeometry(1,d),a=G.attributes.position,v=new T.Vector3(),pl=[];const q=rng(seed);for(let i=0;i<9;i++)pl.push([new T.Vector3(q()-.5,q()-.35,q()-.5).normalize(),.62+q()*.25]);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).normalize();let k=1;for(const [n,c] of pl){const d2=v.dot(n);if(d2>0)k=Math.min(k,c/d2)}k*=.93+.16*fbm(v.x*3+seed+9,v.y*3+v.z*2.3+9);v.multiplyScalar(k);a.setXYZ(i,v.x,v.y,v.z)}
  const m=new Map(),nn=new Float32Array(a.count*3);G.computeVertexNormals();const na=G.attributes.normal;for(let i=0;i<a.count;i++){const key=[a.getX(i),a.getY(i),a.getZ(i)].map(x=>x.toFixed(3)).join();const e=m.get(key)||[0,0,0];e[0]+=na.getX(i);e[1]+=na.getY(i);e[2]+=na.getZ(i);m.set(key,e)}for(let i=0;i<a.count;i++){const e=m.get([a.getX(i),a.getY(i),a.getZ(i)].map(x=>x.toFixed(3)).join()),l=Math.hypot(...e)||1;nn.set([e[0]/l,e[1]/l,e[2]/l],i*3)}G.setAttribute('normal',new T.BufferAttribute(nn,3));return G};
 const rk=[[],[],[]],stone=(x,y,s,o)=>rk[(r()*3)|0].push({x,z:y,h:(o&&o.h!=null?o.h:Hat(x,y))+s*.12,a:r()*6.3,rx:(r()-.5)*.5,s:[s*(.85+r()*.4),s*(.65+r()*.5)*(o&&o.t||1),s*(.85+r()*.4)]});
 for(const o of WD.rocks){stone(o.x*K,o.y*K,o.r*K*1.25);if(r()<.7)stone(o.x*K+(r()-.5)*1.6,o.y*K+(r()-.5)*1.6,o.r*K*.45)}
 for(let i=0;i<(lod>1?2600:800);i++){const x=x0+r()*dw,y=y0+r()*dh,m=sh.land(x,y);if(m>-2.6&&m<1.1&&!(flat&&Math.abs(x-z/2)<3)&&!(!flat&&Math.abs(x-sh.ax)<3.4&&y>30)){if(m<0&&r()<.62)stone(x,y,.8+r()*1.5,{t:1.5});else if(m>=0&&r()<.16)stone(x,y,.3+r()*.8)}}
 for(let i=0;i<60;i++){const x=x0+r()*dw,y=y0+r()*dh;if(Hat(x,y)>1.2)stone(x,y,.5+r()*1.7)}
 if(WD.pond)for(let i=0;i<44;i++){const a=i/44*6.283,o=WD.pond,s=.24+r()*.34;stone((o.x+Math.cos(a)*(o.r+3))*K,(o.y+Math.sin(a)*(o.r*.66+3))*K,s,{h:-.05})}
 rk.forEach((l,i)=>inst(boulder(11+i*7,lod>1?4:2),rM,l,lod>1));

 /* ---- 樹：彎曲樹幹＋上百片葉叢卡片 ---- */
 const tree=(seed,tall)=>{const q=rng(seed),W=[],P=[],Nn=[],C=[],UV=[],I=[],H=tall?4.6:3.7,bl=[];let px=0,pz=0;const lean=[(q()-.5)*.5,(q()-.5)*.5];
  for(let i=0;i<4;i++){const h=H/4,rb=.3*(1-i*.17),x=lean[0]*(i/4)**1.5*2,zz=lean[1]*(i/4)**1.5*2;W.push({g:new T.CylinderGeometry(rb*.78,rb*(i?1:1.45),h*1.08,8),c:i%2?'#4d3b2c':'#574434',p:[(px+x)/2,h*(i+.5),(pz+zz)/2]});px=x;pz=zz}
  const nb=tall?6:7;for(let i=0;i<nb;i++){const a=i*2.4+q(),d=tall?.45+q()*.35:(i?1.0+q()*.45:.1),y=tall?H*.62+i*.62:H+(i?(q()-.25)*.9:1.15),R=tall?1.15-i*.11:1.08+q()*.4,b=[px+Math.cos(a)*d,y,pz+Math.sin(a)*d,R];bl.push(b);const s=new T.Vector3(px*.6,H*.62,pz*.6),e=new T.Vector3(b[0],b[1],b[2]),d2=e.clone().sub(s),l=d2.length(),qq=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d2.normalize()));W.push({g:new T.CylinderGeometry(.045,.12,l,5),c:'#4a392b',p:[(s.x+e.x)/2,(s.y+e.y)/2,(s.z+e.z)/2],r:[qq.x,qq.y,qq.z]})}
  const cy=bl.reduce((s,b)=>s+b[1],0)/nb,m=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3(),n2=new T.Vector3();
  for(const b of bl){const c=(lod>1?34:15);for(let i=0;i<c;i++){const y=1-(i+.5)/c*2,a=i*2.39996+q(),rr=Math.sqrt(1-y*y);n.set(Math.cos(a)*rr,y,Math.sin(a)*rr);const R=b[3]*(.62+q()*.36),sz=(.78+q()*.45)*b[3]*(lod>1?.78:1.08);v.set(b[0]+n.x*R,b[1]+n.y*R*.82,b[2]+n.z*R);m.makeRotationFromEuler(new T.Euler(q()*6.3,q()*6.3,q()*6.3));n2.set(v.x-px,(v.y-cy)*1.1+.55,v.z-pz).normalize().lerp(n,.45).normalize();const k=P.length/3,sh2=(.62+.45*ss(cy-1.6,cy+1.6,v.y))*(.86+q()*.28);
    for(const [ux,uy] of [[0,0],[1,0],[1,1],[0,1]]){const w=new T.Vector3((ux-.5)*sz*1.5,(uy-.5)*sz*1.5,0).applyMatrix4(m).add(v);P.push(w.x,w.y,w.z);Nn.push(n2.x,n2.y,n2.z);UV.push(ux,uy);C.push(sh2,sh2,sh2)}I.push(k,k+1,k+2,k,k+2,k+3)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(I);return [merge(W),G]};
 const kinds=[tree(5,0),tree(23,0),tree(41,1)],tl=[[],[],[]];
 const hue=()=>{const q=r();return q<.12?'#ffc27a':q<.2?'#ffd98e':(WD.fi===1?['#b9bda2','#cbc6a6','#a9b29c','#d6cdac']:['#cfe0a0','#dfe8b4','#b9d49a','#e8e3a4'])[(r()*4)|0]};
 const plant=(x,y,s,h)=>tl[(r()*3)|0].push({x,z:y,h:h-.08,a:r()*6.3,s:[s,s*(.9+r()*.3),s],c:hue()});
 /* 城牆外的民居：只是遠景，不會走到 */
 const houses=[];if(town){const nm=['hA','hB','hC','hD'];for(let i=0;i<7;i++)for(const q of [0,1]){houses.push({x:-5.5-q*5.4+r()*1.4,z:3+i*7+r()*2,a:1.57+(r()-.5)*.5,n:nm[(r()*4)|0]},{x:z+5.5+q*5.4-r()*1.4,z:3+i*7+r()*2,a:-1.57+(r()-.5)*.5,n:nm[(r()*4)|0]})}for(let i=0;i<7;i++)for(const q of [0,1])houses.push({x:3+i*7.4+r()*2,z:-5.5-q*5.4+r(),a:(r()-.5)*.5,n:nm[(r()*4)|0]});for(let i=houses.length;i--;)if(sh.land(houses[i].x,houses[i].z)<3||Math.abs(houses[i].x-z/2)<5)houses.splice(i,1)}
 for(const o of WD.trees)plant(o.x*K,o.y*K,o.r*K*.92,0);
 for(let i=0,c=0;i<4000&&c<(lod>1?210:60);i++){const x=x0+r()*dw,y=y0+r()*dh,m=sh.land(x,y),H=Hat(x,y);if(m<2.4||H<.35||(flat&&Math.abs(x-z/2)<5)||houses.some(h=>Math.hypot(h.x-x,h.z-y)<4.6)||(y>z-1&&r()<.75)||(WD.fi===1&&(Math.abs(x-ax)<14&&y<8||r()<.4)))continue;plant(x,y,.85+r()*.75,H);c++}
 kinds.forEach(([w,l],i)=>{inst(w,pM,tl[i].map(e=>({...e,c:null})));const o=inst(l,lM,tl[i]);if(o)o.castShadow=true});

 /* ---- 草海與花 ---- */
 const grass=grassField(lod>1?62000:26000,lod>1?46:34);keep(grass.geometry);keep(grass.material);root.add(grass);
 const fl=[[],[],[]],fc=flat?['#fff1c0','#f59ac0','#ffffff']:(WD.fi===1?['#ffffff','#c8bfe8','#f0e6b8']:['#ffd35a','#f0709a','#c9a8ff']);for(let i=0;i<(lod>1?420:110)*(flat?.6:1);i++){const cx=r()*Z,cy=(WD.chasm?830:0)+r()*(Z-(WD.chasm?830:0)),k=(fbm(cx*.006,cy*.006)*5|0)%3,n=3+(r()*5|0);for(let j=0;j<n;j++){const x=cx+(r()-.5)*70,y=cy+(r()-.5)*70;if(x>10&&y>10&&x<Z-10&&y<Z-10&&!isPath(x,y)&&!block(x,y)&&sh.land(x*K,y*K)>.6&&!(ga&&Math.hypot(x*K-ax,y*K-ay)<13.4))fl[k].push({x:x*K,z:y*K,h:Hat(x*K,y*K),a:r()*6,s:.9+r()*.7,rx:(r()-.5)*.4})}}
 fl.forEach((l,k)=>inst(merge([{g:new T.CylinderGeometry(.01,.016,.55,3),c:'#5a8a34',p:[0,.27,0]},...[0,1,2,3,4,5].map(i=>({g:new T.SphereGeometry(.075,lod>1?6:4,lod>1?4:2),c:fc[k],p:[Math.cos(i*1.047)*.085,.56,Math.sin(i*1.047)*.085],r:[0,-i*1.047,.35],s:[1,.28,.62]})),{g:new T.SphereGeometry(.045,6,5),c:'#e8a020',p:[0,.58,0]}]),pM,l,false));

 /* ---- 瀑布 ---- */
 const fall=(x,y,h,w,ry,len,out)=>{const G=new T.PlaneGeometry(w,1,14,34),a=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<a.count;i++){const q=1-(a.getY(i)+.5),X=a.getX(i),d=q*(len+2)-2;const drop=Math.max(0,d);a.setXYZ(i,X*(1+q*.35),h-drop,d<0?d*.9:(out||1.5)*(1-Math.exp(-drop*.45))+.35*Math.cos(X/w*3.1));uv.setXY(i,X/w+.5,q*(len/9))}G.computeVertexNormals();const m=add(G,fM,false,false);m.position.set(x,0,y);m.rotation.y=ry;m.renderOrder=3;
  for(let i=0;i<4;i++)puff.push({x:x+Math.sin(ry)*(out||1.5)+(r()-.5)*w,z:y+Math.cos(ry)*(out||1.5)+(r()-.5)*2,h:h-len+2+r()*5,s:w*1.3+r()*4,a:.5})};
 const puff=[];

 /* ---- 遠景：浮島與百層城 ---- */
 const tl2=[],rMd=keep(groundMat('rock'));rMd.side=T.DoubleSide;
 const isle=(x,y,h,R,seed)=>{const q=lod>1?90:44,m=lod>1?26:14,P=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=q;i++){const a=i/q*6.2832,f=j/m,top=f<.3,k=top?f/.3:1-(f-.3)/.7;const e=.78+.5*fbm(Math.cos(a)*1.6+seed,Math.sin(a)*1.6+seed);const rr=R*e*(top?k:Math.pow(k,.75)*(1+.25*(fbm(Math.cos(a)*4+seed,Math.sin(a)*4+f*9)-.5)));const Y=top?h+(1-k*k)*R*.12+(fbm(Math.cos(a)*k*3+seed,Math.sin(a)*k*3)-.5)*R*.12:h-(1-k)*R*1.5*(1+.5*fbm(a*2+seed,f*4));P.push(x+Math.cos(a)*rr,Y,y+Math.sin(a)*rr);if(i<q&&j<m){const c=j*(q+1)+i;I.push(c,c+1,c+q+1,c+1,c+q+2,c+q+1)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();const o=add(G,rM,false,false);o.material=rMd;return o};
 const far=town?[[-34,-46,-2,12],[92,-52,4,14],[112,14,-4,12],[-60,24,0,15]]:vill?[[-30,-46,-2,11],[78,-58,5,14],[100,10,-4,12],[-58,20,0,15]]:[[4,-46,1,12],[84,-50,3,14],[125,-10,-3,13],[-46,-8,-1,13],[62,-86,13,12],[14,-96,18,10]];
 far.forEach(([x,y,h,R],i)=>{isle(x,y,h,R,i*3.7+1);for(let k=0;k<7;k++){const a=r()*6.3,d=r()*R*.55;tl2.push({x:x+Math.cos(a)*d,z:y+Math.sin(a)*d,h:h+R*.06,a:r()*6,s:1.1+r()*.8,c:hue()})}if(i%3<2)fall(x+(r()-.5)*4,y+R*.8,h+.6,3+r()*2,0,20+h,1.2)});
 function castle(cx,cy,base,S){const L=[],G=[],B=(gg,c,p,rr,s)=>L.push({g:gg,c,p:[cx+p[0]*S,base+p[1]*S,cy+p[2]*S],r:rr,s:Array.isArray(s)?s.map(v=>v*S):(s||1)*S}),W=(a,R,y,s)=>G.push({g:new T.BoxGeometry(s*.5,s,.3),c:'#fff',p:[cx+Math.sin(a)*R*S,base+y*S,cy+Math.cos(a)*R*S],r:[0,a,0],s:S});let y=0;const cs=['#8f8894','#a39a9f','#7f7a8c'];
  for(let i=0;i<24;i++){const R=30*Math.pow(1-i/25,.8)+2.2,h=4.4-i*.05;B(new T.CylinderGeometry(R*.955,R,h,20),cs[i%3],[0,y+h/2,0]);B(new T.CylinderGeometry(R*1.05,R*1.03,.55,20),'#b8ada8',[0,y+h,0]);const n=Math.max(5,Math.round(R*1.1));
   for(let k=0;k<n;k++){const a=k/n*6.283+i;if(r()<.62)W(a,R*.985,y+h*.5,.85);if(k%3===0&&r()<.75){const th=2+r()*5,q=1+R*.03;B(new T.CylinderGeometry(q*.85,q,th+3,8),cs[(i+1)%3],[Math.sin(a+.2)*R,y+h+th/2-1.5,Math.cos(a+.2)*R]);B(new T.ConeGeometry(q*1.25,q*2.6,8),i%4?'#4b5f7e':'#7e4f4b',[Math.sin(a+.2)*R,y+h+th+q*1.2,Math.cos(a+.2)*R]);W(a+.2,R+q,y+h+th*.5,.6)}}y+=h}
  B(new T.ConeGeometry(3.6,17,8),'#4b5f7e',[0,y+8,0]);const m=add(merge(L),keep(new T.MeshStandardMaterial({vertexColors:true,roughness:1})),false,false);m.frustumCulled=false;add(merge(G),glowM('#ffb45a',5),false,false);
  const o=add(new T.OctahedronGeometry(2.4*S),glowM('#8ff7ea',9),false,false);o.position.set(cx,base+(y+20)*S,cy);isle(cx,cy,base,40*S,31)}
 if(town)castle(26,-150,-12,1.2);else if(vill)castle(-34,-190,-6,1);else castle(-8,-175,0,1.05);
 // 遠島的樹另外畫，不投影
 inst(kinds[0][0],pM,tl2.map(e=>({...e,c:null})),false,false);inst(kinds[0][1],lM,tl2,false,false);

 /* ---- 祭壇、石橋、巨環 ---- */
 let aM=null,cryM=null,ringM=null;const lights=[];const lamp=(x,y,h,c,i,d)=>{if(lod<2&&i)i*=.001;const L=new T.PointLight(c,i,d,1.8);L.position.set(x,h,y);root.add(L);lights.push(L);return L};
 if(WD.arena&&!WD.chasm)stoneRing();
 if(WD.chasm){const A=WD.arena,ax=A.x*K,ay=A.y*K,R=12.35,S1=[],S4=[],G1=[];aM=keep(arenaMat(R));const d=add(new T.CircleGeometry(R,128).rotateX(-Math.PI/2),aM,false,true);d.position.set(ax,.004,ay);
  S1.push({g:new T.CylinderGeometry(R,R+.12,.7,96,1,true),c:'#fff',p:[ax,-.35,ay]},{g:new T.CylinderGeometry(R+.75,R+.95,.5,96),c:'#fff',p:[ax,-.62,ay]},{g:new T.CylinderGeometry(R+.55,R-.2,1.6,96),c:'#fff',p:[ax,-1.6,ay]});
  for(let i=0;i<24;i++){const a=i/24*6.283+.13;S1.push({g:new T.BoxGeometry(1.1,2.6,1.2),c:'#fff',p:[ax+Math.sin(a)*(R-.1),-3.1,ay+Math.cos(a)*(R-.1)],r:[0,a,0]})}
  {const q=120,m=34,P=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=q;i++){const a=i/q*6.2832,f=j/m,n=fbm(Math.cos(a)*5+3,Math.sin(a)*5+f*7,5);const rr=(R-.2)*(1-.55*Math.pow(f,.8))*(.86+.36*n)*(f<.04?1.02/(.86+.36*n):1);P.push(ax+Math.cos(a)*rr,-2-f*26,ay+Math.sin(a)*rr);if(i<q&&j<m){const c=j*(q+1)+i;I.push(c,c+1,c+q+1,c+1,c+q+2,c+q+1)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();add(G,rMd)}
  /* 石柱：有完整的也有斷的，頂端是水晶 */
  const cr=[];WD.pillars.forEach((o,i)=>{const x=o.x*K,y=o.y*K,bk=i%4===1,h=bk?2.1+r():4.6+r()*1.1;S1.push({g:new T.CylinderGeometry(.92,1.05,.45,8),c:'#fff',p:[x,.2,y]},{g:new T.CylinderGeometry(.72,.86,.4,8),c:'#fff',p:[x,.6,y]},{g:new T.CylinderGeometry(.5,.6,h,14,6),c:'#fff',p:[x,.8+h/2,y],r:[(r()-.5)*.05,r(),(r()-.5)*.05]});for(let k=0;k<8;k++){const a=k*.785;S1.push({g:new T.CylinderGeometry(.075,.09,h,5),c:'#fff',p:[x+Math.cos(a)*.54,.8+h/2,y+Math.sin(a)*.54]})}
   if(!bk){S1.push({g:new T.CylinderGeometry(.86,.56,.45,8),c:'#fff',p:[x,h+.95,y]},{g:new T.BoxGeometry(1.7,.35,1.7),c:'#fff',p:[x,h+1.32,y],r:[0,-Math.atan2(y-ay,x-ax),0]})}else S1.push({g:new T.CylinderGeometry(.5,.55,1.6,12),c:'#fff',p:[x+1.1*Math.sign(x-ax||1),.05,y-.9],r:[1.57,0,r()*3]});cr.push({x,z:y,h:(bk?h+1.3:h+2.2),s:bk?.32:.42,a:r()*3})});
  cryM=glowM('#ff4a3a',4);inst(new T.OctahedronGeometry(1,0).scale(.62,1.25,.62),cryM,cr,false,false);
  /* 石橋 */
  const b0=ay+R-.3,b1=33.7,bl=b1-b0,bm=(b0+b1)/2;S1.push({g:new T.BoxGeometry(5.3,.5,bl,8,1,10),c:'#fff',p:[ax,-.25,bm]});for(const s of [-1,1]){S1.push({g:new T.BoxGeometry(.42,.62,bl),c:'#fff',p:[ax+s*2.62,.3,bm]},{g:new T.BoxGeometry(.62,.16,bl+.2),c:'#fff',p:[ax+s*2.62,.68,bm]});for(let i=0;i<4;i++){const y=b0+.5+i*(bl-.9)/3;S1.push({g:new T.BoxGeometry(.78,1.35,.78),c:'#fff',p:[ax+s*2.62,.5,y]},{g:new T.BoxGeometry(.95,.18,.95),c:'#fff',p:[ax+s*2.62,1.24,y]});G1.push({g:new T.OctahedronGeometry(.2),c:'#fff',p:[ax+s*2.62,1.68,y],s:[1,1.4,1]})}}
  for(let i=0;i<22;i++){const a=(i+.5)/22*Math.PI,q=bl/2+.2;S1.push({g:new T.BoxGeometry(4.9,1.05,q*Math.PI/21),c:'#fff',p:[ax,-5.6+Math.sin(a)*5,bm+Math.cos(a)*q],r:[Math.atan2(Math.cos(a)*5,Math.sin(a)*q),0,0]})}
  for(let i=0;i<9;i++)S1.push({g:new T.BoxGeometry(4.5,4.6-4.3*Math.sin((i+.5)/9*Math.PI),bl/9),c:'#fff',p:[ax,-.5-(4.6-4.3*Math.sin((i+.5)/9*Math.PI))/2,b0+(i+.5)*bl/9]});
  /* 橋頭的石兔守衛 */
  for(const s of [-1,1]){const x=ax+s*4.4,y=34.5,q=bunny(false,true);S1.push({g:new T.BoxGeometry(2.1,.9,2.3),c:'#fff',p:[x,.45,y]},{g:new T.BoxGeometry(2.4,.2,2.6),c:'#fff',p:[x,.95,y]});for(const [gg,p] of [[q.body,[0,0,0]],[q.ear,[0,1.1,.3]],[q.hind,[0,.3,-.32]],[q.fore,[0,.18,.3]]])S4.push({g:gg,c:'#fff',p:[x+p[0]*1.75,1.05+p[1]*1.75,y+p[2]*1.75],s:1.75})}
  /* 祭壇後方斷裂的巨環 */
  const ry=-7.5;S1.push({g:new T.TorusGeometry(8.6,.95,10,80,5.15),c:'#fff',p:[ax,6.2,ry],r:[0,0,1.1]},{g:new T.TorusGeometry(8.6,1.12,8,14,.5),c:'#fff',p:[ax,6.2,ry],r:[0,0,2.2]},{g:new T.TorusGeometry(8.6,1.12,8,14,.5),c:'#fff',p:[ax,6.2,ry],r:[0,0,4.4]});isle(ax,ry,-1.4,9.5,77);ringM=glowM('#ffb060',4);const rg=add(new T.TorusGeometry(7.55,.07,6,90,4.95),ringM,false,false);rg.position.set(ax,6.2,ry);rg.rotation.z=1.2;
  add(merge(S1),sM);{const m=keep(groundMat('rock'));add(merge(S4),m)}add(merge(G1),glowM('#ffc070',7),false,false);
  /* 鎖鏈把祭壇拉在兩側岩壁上 */
  const ch=[];for(const [s,ya,yb] of [[-1,ay-4,ay-9],[1,ay-4,ay-9],[-1,ay+4,ay+7],[1,ay+4,ay+7]]){const p=new T.Vector3(ax+s*(R+.2),-1,ya),q=new T.Vector3(ax+s*21.5,Hat(ax+s*21.8,yb)+.4,yb),n=30;for(let i=0;i<n;i++){const f=i/(n-1),v=p.clone().lerp(q,f);v.y-=Math.sin(f*Math.PI)*1.9;const d2=q.clone().sub(p).normalize();ch.push({x:v.x,z:v.z,h:v.y,a:Math.atan2(d2.x,d2.z),rx:0,rz:i%2?1.571:0,s:[1,1,1.5]})}}
  inst(new T.TorusGeometry(.24,.075,6,12).rotateY(Math.PI/2),keep(new T.MeshStandardMaterial({color:'#6d625a',metalness:.85,roughness:.48})),ch);
  for(const [x,y,w,ry2] of [[ax-20.3,3,4.2,Math.PI/2-.25],[ax-20.6,17,3,Math.PI/2],[ax+20.3,7,4.6,-Math.PI/2+.25],[ax+20.6,21,2.6,-Math.PI/2]]){const e=ry2>0?-1.6:1.6;fall(x,y,Math.max(1.2,Hat(x+e*1.4,y)*.8),w,ry2,Hat(x+e,y)+16,2.2)}
  lamp(ax,b1+.5,2.4,'#ffa860',26,13);lights.boss=lamp(ax,ay,3.2,'#ff8a40',0,26)}

 /* ---- 村莊 ---- */
 let jets=null,gateM=null;const S2=[],S3=[],put=(n,x,y,s,a)=>S2.push({g:geo(n),p:[x*K,0,y*K],r:[0,a||0,0],s});
 if(vill){const B={elderh:['home_elder',6.4],shop:['market',4.7],home:['home_me',6.8]},GL=[];
  for(const b of WD.bld){const [n,s]=B[b.k];put(n,b.x+b.w/2,b.y+b.h/2,s,0);signH[b.k]=b.k==='shop'?3.4:4.2;put('barrel',b.x+18,b.y+b.h-14,4.6);put('barrel',b.x+40,b.y+b.h-8,4,1);put('crate',b.x+b.w-18,b.y+b.h-16,4.4,.3);if(b.k==='home')put('lumber',b.x+b.w-14,b.y+40,4,1.57);if(b.k==='elderh')put('sack',b.x+b.w-42,b.y+b.h-6,6,.4)}
  const w=WD.well;put('well',w.x,w.y,3.6,0);put('barrow',520,790,4.4,.9);put('crateB',985,300,4.2,.2);put('barrel',985,250,4.6);
  for(const a of WD.acts)if(a.k==='plot'){S2.push({g:new T.BoxGeometry(2.3,.2,1.65),c:'#4f3420',p:[a.x*K,.08,a.y*K]});for(let i=0;i<3;i++)S2.push({g:new T.CylinderGeometry(.17,.22,2.1,8),c:'#62432a',p:[a.x*K,.19,(a.y-14+i*14)*K],r:[0,0,Math.PI/2]});for(const s of [-1,1])S2.push({g:new T.BoxGeometry(2.5,.26,.1),c:'#8a6440',p:[a.x*K,.13,a.y*K+s*.86]})}
  const o=WD.pond;for(let i=0;i<9;i++){const a=r()*6.3,k=.4+r()*.4;put('lily',o.x+Math.cos(a)*o.r*k,o.y+Math.sin(a)*o.r*.6*k,4+r()*3,r()*6)}for(let i=0;i<16;i++){const a=r()*6.3;put('reed',o.x+Math.cos(a)*o.r*.93,o.y+Math.sin(a)*o.r*.61,4.4+r()*3,r()*6)}
  const fn=[],step=2.62/K;for(let i=0;i<Z/step;i++){const c=(i+.5)*step;for(const [x,y,a] of [[c,14,1.571],[c,Z-14,1.571],[14,c,0],[Z-14,c,0]]){if((a&&Math.abs(c-550)<62)||c>Z)continue;fn.push({x:(x+(a?0:2.4/K))*K,z:(a?y-2.4/K:y)*K,a,s:2.4})}}inst(geo('fence'),pM,fn);
  for(const [x,y] of [[480,395],[625,520],[330,335],[770,330],[330,830],[615,1010],[485,95]]){S2.push({g:new T.CylinderGeometry(.07,.1,2.7,6),c:'#3a3230',p:[x*K,1.35,y*K]},{g:new T.BoxGeometry(.7,.08,.08),c:'#3a3230',p:[x*K+.28,2.62,y*K]},{g:new T.ConeGeometry(.24,.2,4),c:'#3a3230',p:[x*K+.55,2.46,y*K],r:[0,.785,0]});GL.push({g:new T.BoxGeometry(.2,.28,.2),c:'#fff',p:[x*K+.55,2.22,y*K]})}
  add(merge(GL),glowM('#ffb861',7),false,false);lamp(480*K+.6,395*K,2.1,'#ffb060',14,9);lamp(330*K+.6,335*K+.3,2.1,'#ffb060',14,9);lamp(770*K+.6,330*K+.3,2.1,'#ffb060',14,9)}
 else if(town)townSet();
 else if(WD.deco)plainsSet();
 else{put('target',900,1640,5,.5);put('target',880,1600,5,.9);put('crate',1105,1720,4.4,.4);put('barrel',1130,1700,4.4);put('sack',1090,1690,6,1)}


 /* ---- 灰風原野：巨石陣祭壇與半埋的古代巨像 ---- */
 /* 風化石塊：把方塊細分後隨機凹凸 */
 function slab(w,h,d,seed){const n=lod>1?1:.5,G=new T.BoxGeometry(w,h,d,Math.max(2,Math.round(5*n)),Math.max(3,Math.round(h*3*n)),Math.max(2,Math.round(5*n))),a=G.attributes.position,v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const k=1-.16*(v.y/h+.5),e=Math.max(Math.abs(v.x)/w,Math.abs(v.z)/d)*2,c=e>.9&&Math.min(Math.abs(v.x)/w,Math.abs(v.z)/d)*2>.9?.88:1,o=(fbm(v.x*1.3+seed+v.z*.7,v.y*1.1+seed*1.7+v.z)-.5)*Math.min(w,d)*.42;a.setXYZ(i,v.x*k*c+o*Math.sign(v.x||1),v.y+(fbm(v.x*2+seed,v.z*2+3)-.5)*.3*(v.y>0?1:0),v.z*k*c+o*Math.sign(v.z||1))}
  const m=new Map(),nn=new Float32Array(a.count*3);G.computeVertexNormals();const N2=G.attributes.normal,key=i=>`${a.getX(i).toFixed(2)},${a.getY(i).toFixed(2)},${a.getZ(i).toFixed(2)}`;for(let i=0;i<a.count;i++){const q=m.get(key(i))||[0,0,0];q[0]+=N2.getX(i);q[1]+=N2.getY(i);q[2]+=N2.getZ(i);m.set(key(i),q)}for(let i=0;i<a.count;i++){const q=m.get(key(i)),l=Math.hypot(...q)||1;nn.set([q[0]/l,q[1]/l,q[2]/l],i*3)}G.setAttribute('normal',new T.BufferAttribute(nn,3));return G}
 function stoneRing(){const A=WD.arena,ax=A.x*K,ay=A.y*K,R=12.35,S1=[],G1=[],G2=[];aM=keep(arenaMat(R));const d=add(new T.CircleGeometry(R,128).rotateX(-Math.PI/2),aM,false,true);d.position.set(ax,.006,ay);
  for(let i=0;i<46;i++){const a=i/46*6.283;if(Math.abs(Math.atan2(Math.sin(a-1.571),Math.cos(a-1.571)))<.2)continue;S1.push({g:slab(1.55,.55+r()*.35,.8,i*3.1),c:'#fff',p:[ax+Math.cos(a)*(R+.25),.02,ay+Math.sin(a)*(R+.25)],r:[(r()-.5)*.14,-a+Math.PI/2+(r()-.5)*.1,(r()-.5)*.1]})}
  const P=WD.pillars.map(o=>({x:o.x*K,y:o.y*K,i:Math.round(((Math.atan2(o.y-A.y,o.x-A.x)+6.2832)%6.2832)/.5236)%12})),tall=new Set([0,1,5,6,8,9,10]);
  for(const o of P){const a=Math.atan2(o.y-ay,o.x-ax),t2=tall.has(o.i),h=t2?5.6:2.3+r()*1.6;S1.push({g:slab(1.75,h+.8,1.05,o.i*7.7+2),c:'#fff',p:[o.x,h/2-.4,o.y],r:[t2?0:(r()-.5)*.22,-a+Math.PI/2,t2?0:(r()-.5)*.25]});const nx=ax-o.x,ny=ay-o.y,l=Math.hypot(nx,ny);for(let k=0;k<(t2?4:2);k++)G1.push({g:new T.BoxGeometry(k%2?.34:.1,k%2?.09:.42,.05),c:'#fff',p:[o.x+nx/l*.62,1.1+k*.62,o.y+ny/l*.62],r:[0,-a+Math.PI/2,0]})}
  for(const [i,j] of [[0,1],[5,6],[8,9],[9,10]]){const a=P.find(o=>o.i===i),b=P.find(o=>o.i===j);if(!a||!b)continue;S1.push({g:slab(Math.hypot(a.x-b.x,a.y-b.y)+1.9,.95,1.25,i*5.3+1),c:'#fff',p:[(a.x+b.x)/2,5.95,(a.y+b.y)/2],r:[0,-Math.atan2(b.y-a.y,b.x-a.x),0]})}
  /* 巨像：低著頭，一手撐地，半身埋在山坡裡 */
  const bx=ax+.5,by=-7.5,b0=Math.max(0,Hat(bx,by))-.6,B=(w,h,q,x,y,zz,rr,sd)=>S1.push({g:slab(w,h,q,sd),c:'#fff',p:[bx+x,b0+y,by+zz],r:rr||[0,0,0]});
  B(7.6,6,4.6,0,3,-.6,[.18,.05,0],11);B(9.4,3.4,4.4,0,7,.1,[.3,.03,.05],12);B(2.4,1.5,2.4,0,8.9,1.5,[.5,0,0],13);B(3.3,3.1,3.2,.1,9.9,2.7,[.42,.12,.04],14);B(3.7,.75,1.2,.1,10.75,4.05,[.3,.12,.02],15);B(1.9,.9,.7,.1,8.85,4.2,[.3,.12,0],16);
  for(let i=0;i<5;i++)B(.62,1.5+(i===2?.8:0),.62,-1.35+i*.7,11.9+(i===2?.3:0),2.6,[.35,.1,(i-2)*-.13],20+i);
  B(3.3,3.1,3.2,5.4,7.4,.8,[.2,.2,-.3],30);B(2.1,4.6,2.1,6.5,4.4,2.3,[-.45,.1,.1],31);B(2.3,4.2,2.3,6.3,1.7,4.6,[-.75,0,.05],32);B(3.2,1.7,3,6.1,.5,6.7,[0,.2,0],33);for(let i=0;i<4;i++)B(.62,.6,1.7,5.1+i*.72,.35,8.3,[.12,.1-i*.06,0],34+i);
  B(3,2.8,3,-5.4,7,.6,[.1,-.2,.35],40);B(2,2.6,2,-6.7,5.2,1,[.1,0,.35],41);B(1.9,3.8,1.9,-8.4,.6,3.4,[1.45,.5,.2],42);
  for(const s of [-1,1])G2.push({g:new T.SphereGeometry(.34,12,8).scale(1.35,.62,.6),c:'#fff',p:[bx+.1+s*.78,b0+10.02,by+4.36]});G2.push({g:new T.OctahedronGeometry(.75).scale(.8,1.25,.5),c:'#fff',p:[bx,b0+6.3,by+2.35]});
  add(merge(S1),rM);cryM=glowM('#ff4a3a',4);add(merge(G1),cryM,false,false);ringM=glowM('#ffb060',4);add(merge(G2),ringM,false,false);lamp(bx,by+6,7,'#ff9a50',18,16);lights.boss=lamp(ax,ay,3.2,'#ff8a40',0,26)}
 function plainsSet(){const W3=[];for(const o of WD.deco){const X=o.x*K,Y=o.y*K,ca=Math.cos(o.a),sa=Math.sin(o.a),P=(x,y,q)=>[X+x*ca+q*sa,y,Y-x*sa+q*ca],pr=(g,c,p,rr,s)=>S2.push({g,c,p,r:rr,s});
   if(o.k==='tent'){const c=o.a>0?'#c9a572':'#b8a48c',w=1.55,H=2.05,L=1.5,tri=(z,x0,x1,q)=>{const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute([x0,0,z,x1,0,z+q,0,H-.03,z,x1,0,z+q,x0,0,z,0,H-.03,z],3));G.setAttribute('uv',new T.Float32BufferAttribute(new Array(12).fill(0),2));G.setIndex([0,1,2,3,4,5]);G.computeVertexNormals();return G};
    for(const s of [-1,1]){const G=new T.PlaneGeometry(L*2,1,10,8),a=G.attributes.position;for(let i=0;i<a.count;i++){const u=a.getY(i)+.5,z2=a.getX(i),sag=Math.sin(u*Math.PI)*(.2+.06*Math.sin(z2*3.1));a.setXYZ(i,s*(w*(1-u)-sag*.8),H*u-sag*.55-(Math.abs(z2)/L<.8?.05*(1-(z2/L)**2)*u:0),z2)}G.computeVertexNormals();const I=G.index.array,F=G.clone();F.setIndex([...I].reverse());F.computeVertexNormals();for(const q of [G,F])pr(q,c,P(0,0,0),[0,o.a,0])}
    pr(tri(-L+.05,-w,w,0),'#8d7350',P(0,0,0),[0,o.a,0]);for(const s of [-1,1])pr(tri(L-.05,s*w,s*.62,.45),'#a88a60',P(0,0,0),[0,o.a,0]);
    pr(new T.CylinderGeometry(.045,.045,L*2+.7,6),'#5c4028',P(0,H,0),[Math.PI/2,o.a,0,'YXZ']);for(const s of [-1,1]){pr(new T.CylinderGeometry(.05,.06,H+.35,6),'#5c4028',P(0,(H+.35)/2,s*L));for(const q of [-1,1])pr(new T.CylinderGeometry(.05,.07,.4,5),'#4a3420',P(q*(w+.25),.12,s*L*.8),[0,0,q*.4])}pr(new T.BoxGeometry(1,.16,2.1),'#7c6a8a',P(0,.1,-.2),[0,o.a,0]);pr(new T.BoxGeometry(.7,.16,.4),'#e2d8c0',P(0,.24,-.95),[0,o.a,0])}
   else if(o.k==='fire'){for(let i=0;i<9;i++){const a=i*.698;S3.push({g:slab(.42,.36,.36,i),c:'#fff',p:[X+Math.cos(a)*.72,.12,Y+Math.sin(a)*.72],r:[0,-a,0]})}for(let i=0;i<5;i++)pr(new T.CylinderGeometry(.08,.1,1.1,7),'#3a2618',[X+Math.cos(i*1.257)*.2,.32,Y+Math.sin(i*1.257)*.2],[Math.sin(i*1.257)*.75,0,-Math.cos(i*1.257)*.75]);for(let i=0;i<7;i++){const a=i*2.4;W3.push({x:X+Math.cos(a)*.2,z:Y+Math.sin(a)*.2,s:.55+r()*.5,p:r()*6})}lamp(X,Y,1.2,'#ff8a3a',30,11)}
   else if(o.k==='log'){pr(new T.CylinderGeometry(.27,.29,2.1,10),'#6a4a30',P(0,.26,0),[0,o.a,Math.PI/2,'YXZ']);for(const s of [-1,1])pr(new T.CylinderGeometry(.25,.25,.02,10),'#c8a070',P(s*1.06,.26,0),[0,o.a,Math.PI/2,'YXZ'])}
   else if(o.k==='arch'){for(const s of [-1,1])for(let i=0;i<(s<0?4:3);i++)S3.push({g:slab(1.35-i*.06,1.25,1.25-i*.06,i*3+s+o.x),c:'#fff',p:[P(s*2.32,0,0)[0],.55+i*1.18,P(s*2.32,0,0)[2]],r:[0,o.a+(r()-.5)*.12,0]});for(let i=0;i<4;i++){const a=2.5-i*.45;S3.push({g:slab(1.15,.95,1.15,i+o.y),c:'#fff',p:P(Math.cos(a)*2.4,4.5+Math.sin(a)*1.5,0),r:[0,o.a,a-1.571,'YXZ']})}for(let i=0;i<5;i++){const q=P((r()-.3)*5,0,(r()-.5)*4);S3.push({g:slab(.9,.7,.8,i*9),c:'#fff',p:[q[0],.18,q[2]],r:[r(),r()*6,r()]})}}
   else if(o.k==='tower'){for(let l=0;l<7;l++)for(let i=0;i<13;i++){const a=(i+l*.5)/13*6.283,cut=2.2+4.6*(.5+.5*Math.cos(a-1.1));if(l*.98>cut+r()*.7)continue;if(l<2&&Math.abs(Math.atan2(Math.sin(a-1.57),Math.cos(a-1.57)))<.35)continue;S3.push({g:slab(1.12,1.02,.8,l*13+i),c:'#fff',p:[X+Math.cos(a)*2.05,.5+l*.98,Y+Math.sin(a)*2.05],r:[0,-a+Math.PI/2,0]})}for(let i=0;i<12;i++){const a=r()*6.3,q=2.9+r()*1.6;S3.push({g:slab(.9,.7,.8,i*5),c:'#fff',p:[X+Math.cos(a)*q,.15,Y+Math.sin(a)*q],r:[r(),r()*6,r()]})}}}
  put('barrel',700,1130,4.6);put('crate',420,1160,4.4,.4);put('sack',440,1180,6,1);put('crateB',690,1160,4.2,.7);
  const fl2=inst(new T.ConeGeometry(.2,.8,6).translate(0,.4,0),glowM('#ff8a2c',5),W3.map(f=>({...f,s:1})),false,false),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();if(fl2){fl2.frustumCulled=false;jets=t2=>{W3.forEach((f,i)=>{const k=f.s*(1+.35*Math.sin(t2*11+f.p)+.2*Math.sin(t2*17+f.p*2));M.compose(new T.Vector3(f.x,.2,f.z),q.setFromEuler(e.set(Math.sin(t2*6+f.p)*.14,f.p,.16+Math.cos(t2*7+f.p)*.14)),new T.Vector3(f.s,k*1.35,f.s));fl2.setMatrixAt(i,M)});fl2.instanceMatrix.needsUpdate=true}}}
 /* ---- 起始之鎮：廣場噴泉、迷宮之門、城牆、街燈與串燈、攤位 ---- */
 function townSet(){const GL=[],W3=[],st=(g,p,r,s)=>S3.push({g,c:'#fff',p,r,s}),pr=(g,c,p,r,s)=>S2.push({g,c,p,r,s}),cyl=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||12),box=(x,y,q)=>new T.BoxGeometry(x,y,q),sg=lod>1?1:.5;
  const B={inn:['tavern',5.7],shop:['market',4.9],smith:['blacksmith',5.5],hall:['guild',6.1]};for(const b of WD.bld){const [n,s]=B[b.k];put(n,b.x+b.w/2,b.y+b.h/2-4,s,0);signH[b.k]=b.k==='shop'?3.6:4.4;for(const [n2,x,s2,a] of [['barrel',16,4.6,0],['barrel',38,4,1],['crate',b.w-16,4.4,.3],['sack',b.w-42,6,.5]])put(n2,b.x+x,b.y+b.h-10,s2,a)}
  for(const h of houses)S2.push({g:geo(h.n),p:[h.x,Hat(h.x,h.z)-.15,h.z],r:[0,h.a,0],s:6+r()*1.4});for(const [n,x,y,s] of [['windmill',-9.5,-8,7.5],['windmill',z+10,30,7],['barracks',z+7,-7,6.5]])S2.push({g:geo(n),p:[x,Hat(x,y)-.2,y],r:[0,x<0?.7:-.7,0],s});
  /* 城牆 */
  const wall=(x,y,w,d,h)=>{st(box(w,h,d),[x,h/2,y]);const L=Math.max(w,d),n=Math.round(L/1.3);for(let i=0;i<n;i++){const o=(i+.5)/n*L-L/2;st(box(w>d?.72:d<w?.72:w+.1,.5,w>d?d+.1:.72),[x+(w>d?o:0),h+.25,y+(w>d?0:o)])}st(box(w+.24,.2,d+.24),[x,h-.05,y])},e=.1;
  wall(z/2,e,z,.9,2.7);wall(e,z/2,.9,z,2.5);wall(z-e,z/2,.9,z,2.5);const q=(z/2-3.4);wall(q/2,z-e,q,.9,1.25);wall(z-q/2,z-e,q,.9,1.25);
  for(const [x,y] of [[e,e],[z-e,e],[e,z-e],[z-e,z-e],[z/2-9,e],[z/2+9,e]])S2.push({g:geo('tower'),p:[x,-.1,y],s:y>z/2?2.6:3.6});
  /* 噴泉 */
  const f=WD.fountain,fx=f.x*K,fy=f.y*K,sn=Math.round(56*sg)+8;for(const [a,b,h,y] of [[3.35,3.5,.28,.14],[2.95,3.05,.75,.5]])st(cyl(a,b,h,sn),[fx,y,fy]);st(new T.TorusGeometry(2.9,.2,8,sn).rotateX(Math.PI/2),[fx,.9,fy]);st(cyl(.42,.75,1.7,10),[fx,1.5,fy]);st(new T.SphereGeometry(1.5,sn,8,0,6.3,1.75,1.1),[fx,2.75,fy],0,[1,.75,1]);st(new T.TorusGeometry(1.42,.1,8,sn).rotateX(Math.PI/2),[fx,2.52,fy]);st(cyl(.2,.32,1.1,10),[fx,3,fy]);st(new T.SphereGeometry(.62,24,8,0,6.3,1.75,1.1),[fx,3.9,fy],0,[1,.7,1]);for(let i=0;i<8;i++){const a=i*.785;st(box(.42,.95,.42),[fx+Math.cos(a)*3.12,.5,fy+Math.sin(a)*3.12],[0,-a,0])}
  const wm=keep(new T.MeshStandardMaterial({color:'#1d7f92',roughness:.07,metalness:.05,envMapIntensity:1.7}));for(const [R,y] of [[2.8,.84],[1.36,2.5],[.56,3.76]]){const m=add(new T.CircleGeometry(R,40).rotateX(-Math.PI/2),wm,false);m.position.set(fx,y,fy)}
  const cr=add(new T.OctahedronGeometry(.42).scale(.75,1.35,.75),glowM('#8ff7ea',5),false,false);cr.position.set(fx,4.55,fy);
  {const n=lod>1?900:260,dm=keep(new T.MeshStandardMaterial({color:'#dff6ff',roughness:.1,emissive:'#7fb8c8',emissiveIntensity:.35})),im=inst(new T.IcosahedronGeometry(.021,0),dm,Array.from({length:n},()=>({x:0,z:0,s:1})),false,false),M=new T.Matrix4(),d=Array.from({length:n},(_,i)=>[i%3,r()*6.283,r(),.8+r()*.4]);im.frustumCulled=false;
   jets=t2=>{d.forEach(([k,a,o,v],i)=>{const u=(t2*(k===0?.75:.95)*v+o)%1;let R,y;if(k===0){R=.1+u*.95;y=3.95+u*1.5-u*u*2.6}else if(k===1){R=1.4+u*.75;y=2.48-u*u*1.62}else{R=2.62-u*1.35;y=.95+u*4.4-u*u*4.6}const A=k===2?Math.round(a/.5236)*.5236+(o-.5)*.05:a;M.makeScale(1,k===1?4.2:2.4,1);M.setPosition(fx+Math.cos(A)*R,y,fy+Math.sin(A)*R);im.setMatrixAt(i,M)});im.instanceMatrix.needsUpdate=true;cr.rotation.y=t2*.7;cr.position.y=4.55+Math.sin(t2*1.4)*.08}}
  /* 迷宮之門 */
  const g0=WD.gate,gx=g0.x*K,gy=g0.y*K-.3;for(const [w,d,y] of [[10,3.6,.12],[8.8,2.9,.36],[7.6,2.2,.6]])st(box(w,.26,d),[gx,y,gy]);st(new T.TorusGeometry(3.05,.55,10,Math.round(64*sg)),[gx,3.9,gy]);for(let i=0;i<12;i++){const a=i*.5236;st(box(.62,1.25,1.35),[gx+Math.cos(a)*3.12,3.9+Math.sin(a)*3.12,gy],[0,0,a-1.571]);GL.push({g:new T.OctahedronGeometry(.13),c:'#fff',p:[gx+Math.cos(a)*3.12,3.9+Math.sin(a)*3.12,gy+.72]})}
  gateM=keep(new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:PORTF,side:T.DoubleSide}));const pt=add(new T.CircleGeometry(2.62,48),gateM,false,false);pt.position.set(gx,3.9,gy);
  for(const s of [-1,1]){for(const [ox,h] of [[4.5,6.4],[5.9,4.6]]){st(cyl(.42,.52,h,10),[gx+s*ox,h/2,gy]);st(box(1.25,.35,1.25),[gx+s*ox,h+.1,gy]);st(box(1.3,.5,1.3),[gx+s*ox,.25,gy]);GL.push({g:new T.OctahedronGeometry(.32).scale(.8,1.5,.8),c:'#fff',p:[gx+s*ox,h+.95,gy]})}pr(box(1.1,2.9,.05),s<0?'#8c2f3c':'#2f4f8c',[gx+s*4.5,3.9,gy+.56]);pr(box(1.16,.1,.1),'#d8b060',[gx+s*4.5,5.36,gy+.56]);pr(new T.CircleGeometry(.3,6),'#e8c878',[gx+s*4.5,4.1,gy+.6])}
  /* 街燈與橫跨廣場的串燈 */
  const lampAt=(x,y,s)=>{const X=x*K,Y=y*K;pr(cyl(.07,.13,3,8),'#2f2a2c',[X,1.5,Y]);pr(box(.9,.07,.07),'#2f2a2c',[X,2.9,Y]);for(const k of [-1,1]){pr(new T.ConeGeometry(.24,.2,4),'#2f2a2c',[X+k*.42,2.74,Y],[0,.785,0]);W3.push({g:box(.2,.3,.2),c:'#fff',p:[X+k*.42,2.48,Y]})}};for(const [x,y] of WD.lamps)lampAt(x,y);
  const bulbs=[],cc=['#ffcf7a','#ff9a6a','#ffe6ae','#8fe8dc'],top=[fx,6.1,fy];pr(cyl(.05,.05,1.5,6),'#3a3230',[fx,5.35,fy]);for(let i=0;i<8;i++){const a=i*.785+.39,px=fx+Math.cos(a)*10.4,py=fy+Math.sin(a)*10.4;pr(cyl(.07,.12,4.7,7),'#4a3626',[px,2.35,py]);pr(new T.SphereGeometry(.15,8,6),'#d8b060',[px,4.75,py]);const n=15;for(let k=0;k<n;k++){const u=k/(n-1),dip=Math.sin(u*Math.PI)*1.15,at=v=>[px+(top[0]-px)*v,4.6+(top[1]-4.6)*v-Math.sin(v*Math.PI)*1.15,py+(top[2]-py)*v],A=at(u);if(k<n-1){const Bq=at((k+1)/(n-1)),v=new T.Vector3(Bq[0]-A[0],Bq[1]-A[1],Bq[2]-A[2]),l=v.length(),qq=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));pr(cyl(.013,.013,l,3),'#1f1a18',[(A[0]+Bq[0])/2,(A[1]+Bq[1])/2,(A[2]+Bq[2])/2],[qq.x,qq.y,qq.z])}if(k&&k<n-1)bulbs.push({g:new T.SphereGeometry(.062,7,5),c:cc[(k+i)%4],p:[A[0],A[1]-.13,A[2]]})}}
  add(merge(bulbs),keep(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.6,3.6,3.6)})),false,false);add(merge(W3),glowM('#ffb861',7),false,false);add(merge(GL),glowM('#6ff5e4',4),false,false);
  {const b=WD.acts.find(a=>a.k==='board');if(b){const X=b.x*K,Y=b.y*K-1.1;for(const q of [-1,1])pr(cyl(.08,.1,2.4,7),'#5c3f26',[X+q*1.15,1.2,Y]);pr(box(2.5,1.4,.1),'#8a6038',[X,1.55,Y]);pr(new T.ConeGeometry(1.75,.5,4).scale(1,1,.35),'#7a3a30',[X,2.55,Y],[0,.785,0]);for(let i=0;i<7;i++)pr(box(.42,.5,.03),['#f2e8d0','#e8dab4','#f6f0e0'][i%3],[X-.9+(i%4)*.6,1.85-(i/4|0)*.58,Y+.07],[0,0,(i%3-1)*.07])}}
  /* 長椅、攤位、花台 */
  for(const o of WD.props){const X=o.x*K,Y=o.y*K,ca=Math.cos(o.a),sa=Math.sin(o.a),P=(x,y,q)=>[X+x*ca+q*sa,y,Y-x*sa+q*ca];
   if(o.k==='bench'){for(const q of [-.2,0,.2])pr(box(2.1,.08,.17),'#8a5c34',P(0,.55,q),[0,o.a,0]);for(const y of [.85,1.08])pr(box(2.1,.16,.07),'#94663a',P(0,y,-.34),[0,o.a,0]);for(const s of [-.85,.85]){pr(box(.1,.55,.6),'#2f2a2c',P(s,.28,0),[0,o.a,0]);pr(box(.09,.7,.08),'#2f2a2c',P(s,.85,-.36),[0,o.a,0])}}
   else if(o.k==='stall'){pr(box(2.6,.95,.9),'#7a5230',P(0,.48,0),[0,o.a,0]);pr(box(2.8,.1,1.1),'#a87a48',P(0,1,0),[0,o.a,0]);for(const [x,q] of [[-1.3,.7],[1.3,.7],[-1.3,-.7],[1.3,-.7]])pr(cyl(.05,.06,2.6,6),'#5c3f26',P(x,1.3,q));for(let i=0;i<8;i++)pr(box(.36,.06,1.9),i%2?'#f2e8d4':o.c,P(-1.26+i*.36,2.62,0),[.2,o.a,0,'YXZ']);for(let i=0;i<9;i++)pr(new T.SphereGeometry(.13,8,6),['#e8823a','#d8325a','#8ac04a','#f0cc62'][i%4],P(-1+(i%5)*.5,1.15,i<5?.2:-.18))}
   else{st(cyl(.95,1.05,.6,10),[X,.3,Y]);pr(cyl(.82,.82,.1,10),'#3a2a1c',[X,.6,Y]);for(let i=0;i<56;i++){const a=i*2.4,q=Math.sqrt(i/56)*.75;pr(new T.SphereGeometry(.1,6,5),['#ff7aa0','#ffd35a','#ffffff','#b090ff','#4f9a44'][i%5],[X+Math.cos(a)*q,.76+(i%3)*.09,Y+Math.sin(a)*q],0,[1,.7,1])}}}
  lamp(gx,gy+2.4,3.4,'#6ff0e0',36,15);lamp(fx,fy+3.6,3.4,'#ffbe7a',26,13);lamp(275*K,345*K,2.4,'#ffb060',16,10);lamp(1045*K,735*K,2.4,'#ff8a40',22,10)}
 for(const a of WD.acts)if(a.k.startsWith('road')){const d=a.k==='road_n'?1:-1,x=a.x*K+1.9,y=a.y*K;S2.push({g:new T.CylinderGeometry(.09,.12,2.3,8),c:'#6a472b',p:[x,1.15,y]},{g:new T.BoxGeometry(1.5,.42,.12),c:'#a87c4c',p:[x,1.85,y+.06],r:[0,0,.05*d]},{g:new T.SphereGeometry(.17,10,8),c:'#e8c05a',p:[x,2.36,y]});
   const gy=d>0?-.4:z+.4;for(const s of [-1,1]){const q=[];for(let i=0;i<3;i++)q.push({g:new T.BoxGeometry(1.2-i*.12,1.5,1.2-i*.12),c:'#fff',p:[a.x*K+s*2.9,.75+i*1.45,gy],r:[0,i*.05,0]});S3.push(...q)}S3.push({g:new T.BoxGeometry(8,.7,1.3),c:'#fff',p:[a.x*K,4.6,gy]},{g:new T.BoxGeometry(6.4,.5,1.1),c:'#fff',p:[a.x*K,5.2,gy]})}
 if(S2.length)add(merge(S2),pM);if(S3.length)add(merge(S3),sM);

 /* 水面 */
 if(WD.pond){const o=WD.pond,m=keep(new T.MeshStandardMaterial({color:'#0d3f4a',roughness:.06,metalness:.1,envMapIntensity:1.5}));m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vWP;uniform sampler2D uNoise;uniform float uT;float wh(vec2 p){return texture2D(uNoise,p*.09+vec2(uT*.012,uT*.007)).r+texture2D(uNoise,p*.21-vec2(uT*.016,-uT*.01)).g*.45;}\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','{float e=.06,h=wh(vWP.xz);normal=normalize((viewMatrix*vec4(normalize(vec3((h-wh(vWP.xz+vec2(e,0.)))*1.6,1.,(h-wh(vWP.xz+vec2(0.,e)))*1.6)),0.)).xyz);}').replace('#include <map_fragment>',`{float e=length((vWP.xz-vec2(${(o.x*K).toFixed(2)},${(o.y*K).toFixed(2)}))/vec2(${(o.r*K).toFixed(2)},${(o.r*.66*K).toFixed(2)}));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.34,.27),smoothstep(.55,1.,e));}`)};
  const w=add(new T.CircleGeometry(1,48).rotateX(-Math.PI/2),m,false);w.scale.set(o.r*K,1,o.r*.66*K);w.position.set(o.x*K,.05,o.y*K)}

 /* 採集點 */
 const nodes=[],bush={berry:merge([{g:new T.IcosahedronGeometry(.55,2),c:'#3f7a30',p:[0,.4,0],s:[1.1,.85,1]},{g:new T.IcosahedronGeometry(.36,2),c:'#558f3c',p:[-.32,.5,.2]},...Array.from({length:12},(_,i)=>({g:new T.SphereGeometry(.085,8,6),c:'#e02a55',p:[Math.cos(i*2.4)*.52,.32+(i%4)*.17,Math.sin(i*2.4)*.5]}))]),herb:merge([...Array.from({length:12},(_,i)=>({g:new T.ConeGeometry(.08,.85,4),c:i%2?'#8fdc6a':'#4fa03a',p:[Math.cos(i*.524)*.2,.38,Math.sin(i*.524)*.2],r:[Math.sin(i*.524)*.55,0,-Math.cos(i*.524)*.55]})),{g:new T.SphereGeometry(.1,8,6),c:'#f4e6ff',p:[0,.8,0]},{g:new T.SphereGeometry(.08,8,6),c:'#c9a6ff',p:[.2,.68,.1]}])};keep(bush.berry);keep(bush.herb);
 for(const n of WD.nodes||[])if(n.k==='gather'){const m=new T.Mesh(bush[n.mat]||bush.herb,pM);m.position.set(n.x*K,0,n.y*K);m.castShadow=m.receiveShadow=true;root.add(m);nodes.push([n,m])}
 /* 菜園作物：成長階段改變時才重建 */
 const plots=WD.acts.filter(a=>a.k==='plot').map(a=>({a,key:'',m:null}));
 function crops(){for(const o of plots){const q=p.garden[o.a.i],s=plotStage(q),stage=!q?0:s<.34?1:s<1?2:3,key=q?q.s+stage:'';if(key===o.key)continue;o.key=key;if(o.m){root.remove(o.m);o.m.geometry.dispose();o.m=null}if(!q)continue;
   const l=[],c=SEEDS[q.s].c;for(let i=0;i<8;i++){const x=-.8+(i%4)*.53,y=i<4?-.4:.4,h=[0,.22,.5,.68][stage];for(let j=0;j<5;j++)l.push({g:new T.ConeGeometry(.05,h,4),c:stage>1?'#4f9a38':'#86d86a',p:[x+(j-2)*.05,.25+h/2,y+(j%2)*.07],r:[(j%2-.5)*.4,0,(2-j)*.25]});if(stage===3)l.push({g:new T.SphereGeometry(.14,9,7),c,p:[x,.36,y+.1]})}
   o.m=new T.Mesh(merge(l),pM);o.m.castShadow=true;o.m.position.set(o.a.x*K,0,o.a.y*K);root.add(o.m)}}

 /* ---- 薄霧、水氣、飄落的光點 ---- */

 const mc=document.createElement('canvas');mc.width=mc.height=128;{const q=mc.getContext('2d');for(let i=0;i<16;i++){const x=36+r()*56,y=36+r()*56,rr=16+r()*20,k=q.createRadialGradient(x,y,1,x,y,rr);k.addColorStop(0,'rgba(255,255,255,.28)');k.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=k;q.fillRect(0,0,128,128)}}
 const mt=keep(new T.CanvasTexture(mc)),sm=(o,c)=>keep(new T.SpriteMaterial({map:mt,color:c,transparent:true,opacity:o,depthWrite:false,fog:false}));
 const mA=sm(.2,vill?'#ffe9d2':'#ffd2aa'),pA=sm(.42,'#e6e2ee'),mist=[];for(let i=0;i<(lod>1?22:7);i++){const s=new T.Sprite(mA);s.scale.set(9+r()*8,3+r()*2.5,1);s.renderOrder=4;root.add(s);mist.push({s,x:r()*60,z:r()*46,h:.6+r()*1.3,v:.2+r()*.4})}
 puff.forEach(e=>{const s=new T.Sprite(pA);s.scale.setScalar(e.s);s.position.set(e.x,e.h,e.z);s.renderOrder=4;root.add(s);e.o=s;e.p=r()*6});
 const MN=220,moM=glowM('#ffdca0',2.4),motes=inst(new T.OctahedronGeometry(.026,0),moM,Array.from({length:MN},()=>({x:0,z:0,s:1})),false,false),mo=new T.Matrix4(),ms=Array.from({length:MN},()=>[r()*44,r()*7,r()*36,r()*6]);motes.frustumCulled=false;
 const wrap=(v,c,s)=>c+((((v-c)%s)+s)%s)-s/2;

 /* ---- 釣竿 ---- */
 const rod=new T.Group(),stick=new T.Mesh(keep(new T.CylinderGeometry(.02,.045,2.6,6).translate(0,1.3,0)),keep(new T.MeshStandardMaterial({color:'#6a4426',roughness:.6}))),lg=keep(new T.BufferGeometry());lg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(27),3));
 const line=new T.Line(lg,keep(new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.8}))),bob=new T.Mesh(keep(new T.SphereGeometry(.16,12,10)),keep(new T.MeshStandardMaterial({color:'#ff3a2a',roughness:.35})));line.frustumCulled=false;rod.add(stick,line,bob);rod.visible=false;root.add(rod);
 function fish(f,pl,time){rod.visible=!!f;if(!f)return;const a=pl.face,x=pl.x*K+Math.cos(a+.9)*.45,y=pl.y*K+Math.sin(a+.9)*.45,pull=f.st==='bite'?Math.sin(time*40)*.08+.25:0;stick.position.set(x,1.05,y);stick.rotation.set(.85+pull,Math.PI/2-a,0,'YXZ');
  const L=2.6,tx=x+Math.cos(a)*Math.sin(stick.rotation.x)*L,ty=1.05+Math.cos(stick.rotation.x)*L,tz=y+Math.sin(a)*Math.sin(stick.rotation.x)*L,by=.14+(f.st==='bite'?-Math.abs(Math.sin(time*20))*.2:Math.sin(time*3)*.04);bob.position.set(f.bx*K,by,f.by*K);
  const P=lg.attributes.position;for(let i=0;i<9;i++){const k=i/8;P.setXYZ(i,tx+(bob.position.x-tx)*k,ty+(by-ty)*k-Math.sin(k*Math.PI)*.35,tz+(bob.position.z-tz)*k)}P.needsUpdate=true}

 const cA=new T.Color(),cB=new T.Color();
 return {root,theme:t,Hat,signH,fish,grass,lights,update(S,dt,B){const T0=U.uT.value,C=U.uC.value,rg=U.uRage.value;crops();if(jets)jets(T0);for(const [n,m] of nodes)m.visible=!n.used;
   for(const o of mist)o.s.position.set(wrap(o.x+T0*o.v,C.x,60),o.h,wrap(o.z+T0*o.v*.3,C.z-6,46));for(const e of puff){e.o.position.y=e.h+Math.sin(T0*.5+e.p)*.8;e.o.material.rotation=0}
   ms.forEach((q,i)=>{const up=rg>.3?1.6:.16;mo.makeTranslation(wrap(q[0]+Math.sin(T0*.4+q[3])*1.5+T0*(WD.fi===1?3.4:.25),C.x,44),.2+(q[1]+T0*up)%7,wrap(q[2]+Math.cos(T0*.3+q[3])*1.2,C.z-3,36));motes.setMatrixAt(i,mo)});motes.instanceMatrix.needsUpdate=true;moM.color.set('#ffdca0').lerp(cA.set('#ff6a1c'),rg).multiplyScalar(2.4+rg*6);
   if(aM){cA.set(S.portal?'#5ff0dc':S.gate?'#ffb45a':'#ff3a2a').lerp(cB.set('#ff6a20'),rg);const k=S.sealed&&!S.portal?1.9+rg*3:S.gate?1.1:.7;aM.userData.u.uRune.value.copy(cA).multiplyScalar(k);aM.userData.u.uCrack.value+=(rg-aM.userData.u.uCrack.value)*Math.min(1,dt*1.2);cryM.color.set(S.portal||S.gate&&!S.sealed?'#46f0dc':'#ff4a30').multiplyScalar(3.4+Math.sin(T0*3)*.9);ringM.color.copy(cA).multiplyScalar(3+rg*4);lights.boss.intensity+=((S.sealed&&!S.portal?14+rg*70:0)-lights.boss.intensity)*Math.min(1,dt*2)}},
  dispose(){for(const x of junk)x.dispose();for(const o of plots)if(o.m)o.m.geometry.dispose();sky.geometry.dispose()}}}
