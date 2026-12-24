/* 百層浮城：晨霧村與新手原野的 3D 場景（島嶼、地面、樹石、房屋、水池、菜園、霧氣） */
import * as T from './vendor/three.js';
import {geo,merge} from './r3d-models.js';

const THEMES={
 '-1':{fog:'#e3d3c6',near:15,far:50,sun:'#ffd3a0',sunI:2.7,sky:'#c3d3ee',gnd:'#8d7d62',hemiI:1.75,dir:[-15,19,9],mist:16,mistC:'#fff1e2',mistA:.34,
  g:'#7ea556',d:['#8cb35f','#6f974c','#97bb6a','#658c48'],path:'#c9ac7b',path2:'#b79867',tuft:'#8fbb58',fl:['#fff3c4','#f6b9cf','#ffffff']},
 '-2':{fog:'#cfe3e4',near:20,far:62,sun:'#fff0cc',sunI:2.8,sky:'#cfe4ff',gnd:'#7e8a5c',hemiI:1.7,dir:[-11,21,10],mist:12,mistC:'#ffffff',mistA:.2,
  g:'#86b457',d:['#96c164','#76a54c','#a3cb6d','#6c9948'],path:'#cdb583',path2:'#bba06c',tuft:'#9aca5e',fl:['#fff0a8','#f3b0c8','#d5c8ff']}};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};

/* 場景材質：靠近鏡頭擋住主角的部分會鏤空；wind 會隨風擺動 */
function sceneMat(U,o={}){const {wind,...r}=o,m=new T.MeshLambertMaterial({vertexColors:true,...r});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  if(wind)s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float wx=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4;transformed.x+=sin(uT*1.6+wx)*'+wind+'*max(0.,position.y);transformed.z+=cos(uT*1.2+wx)*'+wind+'*.6*max(0.,position.y);');
  s.fragmentShader='uniform vec3 uPS;uniform float uPd;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 {float dd=distance(gl_FragCoord.xy,uPS.xy)/uPS.z;if(dd<1.&&vViewPosition.z<uPd-1.1){vec2 q=floor(mod(gl_FragCoord.xy,4.));float t=mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.;if(t<1.08-dd*dd)discard;}}`)};
 m.customProgramCacheKey=()=>'scene'+(wind||0);return m}

export function buildWorld(WD,{low,U,K}){
 const t=THEMES[WD.fi],root=new T.Group(),Z=WD.size,z=Z*K,r=rng(WD.fi*-991+7),junk=[],signH={},vill=!!WD.village;
 const keep=x=>{junk.push(x);return x},add=(g,m,sh,rc)=>{const o=new T.Mesh(keep(g),m);o.castShadow=!!sh;o.receiveShadow=!!rc;root.add(o);return o};
 const mat=keep(sceneMat(U)),flat=keep(new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));
 const inst=(g,m,list,sh)=>{if(!list.length)return;const o=new T.InstancedMesh(keep(g),m,list.length),d=new T.Object3D(),c=new T.Color();list.forEach((e,i)=>{d.position.set(e.x*K,e.h||0,e.y*K);d.rotation.set(e.rx||0,e.a||0,0);if(Array.isArray(e.s))d.scale.set(...e.s);else d.scale.setScalar(e.s);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(e.c)o.setColorAt(i,c.set(e.c))});o.castShadow=!!sh;o.receiveShadow=!sh;o.computeBoundingSphere();root.add(o);return o};
 const shade=v=>new T.Color(v,v,v*.97);

 /* ---- 地面貼圖 ---- */
 const N=2048,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');g.scale(N/Z,N/Z);
 g.fillStyle=t.g;g.fillRect(0,0,Z,Z);
 for(let i=0;i<(Z/22)**2/3;i++){g.globalAlpha=.1+r()*.16;g.fillStyle=t.d[i%4];g.beginPath();g.ellipse(r()*Z,r()*Z,24+r()*70,16+r()*44,r()*3,0,6.3);g.fill()}g.globalAlpha=1;
 const lines=[];const stroke=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();
  if(vill){g.moveTo(550,-20);g.lineTo(550,Z+20);g.moveTo(235,330);g.lineTo(550,470);g.lineTo(865,310);g.moveTo(230,800);g.lineTo(550,560);g.moveTo(850,790);g.quadraticCurveTo(720,700,550,680)}
  else{g.moveTo(WD.start.x,WD.start.y+60);g.bezierCurveTo(820,1300,1180,900,WD.arena.x,WD.arena.y+WD.arena.r-20)}g.stroke()};
 g.globalAlpha=.5;stroke(vill?80:92,t.path2);g.globalAlpha=1;stroke(vill?64:74,t.path);
 const isPath=(()=>{const im=g.getImageData(0,0,N,N).data,pc=new T.Color(t.path).getHex(T.SRGBColorSpace),pr=pc>>16,pg=pc>>8&255,pb=pc&255;return(x,y)=>{const i=((y/Z*N|0)*N+(x/Z*N|0))*4;return Math.abs(im[i]-pr)+Math.abs(im[i+1]-pg)+Math.abs(im[i+2]-pb)<40}})();
 for(let i=0;i<Z*2.2;i++){const x=r()*Z,y=r()*Z,on=isPath(x,y);g.globalAlpha=on?.35:.28;g.fillStyle=on?(r()<.5?'#e2ca9c':'#9f8358'):t.d[i%4];g.beginPath();if(on)g.ellipse(x,y,2+r()*5,1.5+r()*3.5,r()*3,0,6.3);else g.ellipse(x,y,1.2,4+r()*4,r()*.6-.3,0,6.3);g.fill()}
 g.globalAlpha=1;
 if(WD.arena){const A=WD.arena,c=(rr,s)=>{g.fillStyle=s;g.beginPath();g.arc(A.x,A.y,rr,0,6.3);g.fill()};c(A.r+16,'#8a8474');c(A.r+6,'#a9a290');
  for(let ring=0;ring<7;ring++){const r0=ring*39,r1=r0+36,n=Math.max(1,Math.round((r0+18)*6.28/62));for(let i=0;i<n;i++){const a0=i/n*6.283+ring*.4,a1=a0+6.283/n-(ring?2.6/(r0+18):0),k=r();g.fillStyle=['#bdb6a3','#b1aa97','#c8c1ae','#a8a18e'][k*4|0];g.beginPath();g.arc(A.x,A.y,r1,a0,a1);g.arc(A.x,A.y,r0,a1,a0,true);g.fill();if(r()<.16){g.globalAlpha=.5;g.fillStyle='#87a860';g.beginPath();g.ellipse(A.x+Math.cos(a0)*r1,A.y+Math.sin(a0)*r1,10+r()*12,6+r()*8,r()*3,0,6.3);g.fill();g.globalAlpha=1}}}
  g.strokeStyle='rgba(120,92,50,.55)';g.lineWidth=5;for(const rr of [96,214]){g.beginPath();g.arc(A.x,A.y,rr,0,6.3);g.stroke()}
  g.lineWidth=4;g.beginPath();for(let i=0;i<=6;i++){const a=i*2*6.2832/6*1-1.57+(i>2?Math.PI/3:0);const x=A.x+Math.cos(a)*96,y=A.y+Math.sin(a)*96;i%3?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 /* 房屋與樹下的環境陰影 */
 const ao=(x,y,rr,a)=>{const q=g.createRadialGradient(x,y,rr*.2,x,y,rr);q.addColorStop(0,`rgba(40,46,24,${a})`);q.addColorStop(1,'rgba(40,46,24,0)');g.fillStyle=q;g.fillRect(x-rr,y-rr,rr*2,rr*2)};
 for(const s of WD.trees)ao(s.x,s.y,s.r*1.7,.42);for(const s of WD.rocks)ao(s.x,s.y,s.r*2,.35);for(const b of WD.bld)ao(b.x+b.w/2,b.y+b.h/2,b.w*.78,.5);if(WD.well)ao(WD.well.x,WD.well.y,72,.45);
 const tex=keep(new T.CanvasTexture(cv));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=low?2:8;
 const gm=keep(new T.MeshLambertMaterial({map:tex}));const gp=add(new T.PlaneGeometry(z,z).rotateX(-Math.PI/2),gm,false,true);gp.position.set(z/2,0,z/2);

 /* ---- 浮空島的岩壁 ---- */
 {const P=[],C=[],n=22,per=[];for(let s=0;s<4;s++)for(let i=0;i<n;i++){const f=i/n;per.push(s===0?[f,0]:s===1?[1,f]:s===2?[1-f,1]:[0,1-f])}
  const layers=[[0,1.0,'#6f8f45'],[-.5,1.012,'#7a9a4c'],[-1.4,1.0,'#8c6e4e'],[-4,.95,'#776254'],[-8,.8,'#655a5c'],[-14,.5,'#565064'],[-20,.14,'#4b4860']],c0=new T.Color(),pt=layers.map(([y,k],li)=>per.map(([a,b])=>{const j=li>1?(r()-.5)*(li>4?3:1.7):0;return [z/2+(a-.5)*z*k+j,y+(li>1?(r()-.5)*1.3:0),z/2+(b-.5)*z*k+(li>1?(r()-.5)*1.7:0)]}));
  for(let l=0;l<layers.length-1;l++)for(let i=0;i<per.length;i++){const j=(i+1)%per.length,a=pt[l][i],b=pt[l][j],c=pt[l+1][i],d=pt[l+1][j];for(const [u,v,w] of [[a,b,c],[b,d,c]]){P.push(...u,...v,...w);c0.set(layers[l+1][2]).multiplyScalar(.85+r()*.3);for(let k=0;k<3;k++)C.push(c0.r,c0.g,c0.b)}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.computeVertexNormals();const fm=keep(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));add(q,fm)}
 {const c=[];for(let i=0;i<46;i++){const a=r()*6.28,d=Z*(.56+r()*.55);c.push({x:Z/2+Math.cos(a)*d*1.15,y:Z/2+Math.sin(a)*d*1.15,h:-5-r()*9,a:r()*6,s:2.4+r()*3.4})}
  const cm=keep(new T.MeshLambertMaterial({color:'#ffffff',emissive:t.fog,emissiveIntensity:.45}));const G=n=>{const q=geo(n);q.deleteAttribute('color');return q};inst(G('cloudA'),cm,c.filter((_,i)=>i%2));inst(G('cloudB'),cm,c.filter((_,i)=>!(i%2)))}

 /* ---- 樹、石頭、草花 ---- */
 const tm=keep(sceneMat(U,{wind:'.022'}));const tr=WD.trees.map((o,i)=>({x:o.x,y:o.y,a:r()*6.3,s:[o.r*K*3,o.r*K*(3.1+r()*.9),o.r*K*3],c:new T.Color(1.5,1.12,.62).multiplyScalar(.9+r()*.35),b:i%5<2}));
 inst(geo('treeA'),tm,tr.filter(e=>e.b),true);inst(geo('treeB'),tm,tr.filter(e=>!e.b),true);
 const rk=WD.rocks.map(o=>({x:o.x,y:o.y,a:r()*6.3,s:o.r*K*5,b:r()<.5,c:shade(1+r()*.3)}));
 if(!vill)for(let i=0;i<26;i++){const e=i%4,f=r()*Z,o=12+r()*18;rk.push({x:e===0?o:e===1?Z-o:f,y:e===2?o:e===3?Z-o:f,a:r()*6,s:2.4+r()*2.4,b:r()<.5})}
 if(WD.pond)for(let i=0;i<26;i++){const a=i/26*6.283,o=WD.pond;rk.push({x:o.x+Math.cos(a)*(o.r+5),y:o.y+Math.sin(a)*(o.r*.66+5),a:r()*6,s:1.7+r()*1.3,b:i%2})}
 inst(geo('rockA'),mat,rk.filter(e=>e.b),true);inst(geo('rockB'),mat,rk.filter(e=>!e.b),true);
 const blocked=(x,y)=>isPath(x,y)||(WD.arena&&Math.hypot(x-WD.arena.x,y-WD.arena.y)<WD.arena.r+20)||(WD.pond&&Math.hypot(x-WD.pond.x,(y-WD.pond.y)*1.5)<WD.pond.r+14)||WD.bld.some(b=>x>b.x-8&&x<b.x+b.w+8&&y>b.y-8&&y<b.y+b.h+14)||(vill&&x>365&&x<505&&y>672&&y<796)||(WD.well&&Math.hypot(x-WD.well.x,y-WD.well.y)<56);
 const tuft=merge([-1,0,1].map(i=>({g:new T.ConeGeometry(.055,.42+(i?0:.14),3,1,true),c:i?t.tuft:t.d[2],p:[i*.09,.19,i*i*.05],r:[.12*i,0,-i*.36]}))),dens=(Z/1100)**2,tl=[],fl=[[],[],[]];
 for(let i=0,n=(low?420:1100)*Math.min(2.2,dens);i<n;i++){const cx=r()*Z,cy=r()*Z;for(let j=0;j<3;j++){const x=cx+(r()-.5)*50,y=cy+(r()-.5)*50;if(x>12&&y>12&&x<Z-12&&y<Z-12&&!blocked(x,y))tl.push({x,y,a:r()*6,s:.7+r()*.7})}}
 for(let i=0,n=(low?70:150)*Math.min(2.4,dens);i<n;i++){const cx=r()*Z,cy=r()*Z,k=i%3;for(let j=0;j<4;j++){const x=cx+(r()-.5)*44,y=cy+(r()-.5)*44;if(x>14&&y>14&&x<Z-14&&y<Z-14&&!blocked(x,y))fl[k].push({x,y,a:r()*6,s:.8+r()*.6})}}
 const gmw=keep(sceneMat(U,{wind:'.12'}));inst(tuft,gmw,tl);
 fl.forEach((l,k)=>inst(merge([{g:new T.CylinderGeometry(.012,.016,.3,3),c:'#5f8f43',p:[0,.15,0]},...[0,1,2,3,4].map(i=>({g:new T.SphereGeometry(.055,5,4),c:t.fl[k],p:[Math.cos(i*1.257)*.07,.31,Math.sin(i*1.257)*.07],s:[1,.5,1]})),{g:new T.SphereGeometry(.04,5,4),c:'#f2b63a',p:[0,.33,0]}]),gmw,l));

 /* ---- 房屋、道具：合併成一個模型 ---- */
 const st=[],put=(n,x,y,s,a,mul)=>st.push({g:geo(n),p:[x*K,0,y*K],r:[0,a||0,0],s,mul});
 const B={elderh:['home_elder',6.4,-.08],shop:['market',4.7,0],home:['home_me',6.8,0]};
 for(const b of WD.bld){const [n,s]=B[b.k],cx=b.x+b.w/2,cy=b.y+b.h/2;put(n,cx,cy,s,0);signH[b.k]=b.k==='shop'?3.4:4;
  put('barrel',b.x+18,b.y+b.h-14,4.6);put('barrel',b.x+40,b.y+b.h-8,4,1);put('crate',b.x+b.w-18,b.y+b.h-16,4.4,.3);if(b.k==='home')put('lumber',b.x+b.w-14,b.y+40,4,1.57);if(b.k==='elderh')put('sack',b.x+b.w-42,b.y+b.h-6,6,.4)}
 if(vill){const w=WD.well;put('well',w.x,w.y,3.6,0);put('barrow',520,790,4.4,.9);put('crateB',985,300,4.2,.2);put('barrel',985,250,4.6);
  for(const a of WD.acts)if(a.k==='plot'){st.push({g:new T.BoxGeometry(2.3,.16,1.65),c:'#7a5636',p:[a.x*K,.08,a.y*K]});for(let i=0;i<3;i++)st.push({g:new T.CylinderGeometry(.17,.2,2.1,6),c:'#8f6843',p:[a.x*K,.17,(a.y-14+i*14)*K],r:[0,0,Math.PI/2],s:[1,1,1]})}
  const o=WD.pond;for(let i=0;i<7;i++){const a=r()*6.3,k=.45+r()*.35;put('lily',o.x+Math.cos(a)*o.r*k,o.y+Math.sin(a)*o.r*.6*k,4+r()*2,r()*6)}for(let i=0;i<9;i++){const a=r()*6.3;put('reed',o.x+Math.cos(a)*o.r*.92,o.y+Math.sin(a)*o.r*.6,4.4+r()*2,r()*6)}
  const fn=[],step=2.62/K;for(let i=0;i<Z/step;i++){const c=(i+.5)*step;for(const [x,y,a] of [[c,14,1.571],[c,Z-14,1.571],[14,c,0],[Z-14,c,0]]){if((a&&Math.abs(c-550)<62)||c>Z)continue;fn.push({x:x+(a?0:2.4/K),y:a?y-2.4/K:y,a,s:2.4})}}
  inst(geo('fence'),mat,fn,true)}
 for(const a of WD.acts)if(a.k.startsWith('road')){const n=a.k==='road_n',x=a.x*K+1.75,y=a.y*K,d=n?1:-1;st.push({g:new T.CylinderGeometry(.09,.12,2.3,6),c:'#7a5434',p:[x,1.15,y]},{g:new T.BoxGeometry(1.5,.42,.12),c:'#b98a56',p:[x,1.85,y+.06],r:[0,0,.05*d]},{g:new T.BoxGeometry(1.2,.05,.13),c:'#8a6038',p:[x,1.85,y+.07],r:[0,0,.05*d]},{g:new T.SphereGeometry(.17,7,5),c:'#e8c05a',p:[x,2.36,y]})}
 /* 祭壇石柱與水晶 */
 let cry=null;if(WD.pillars.length){for(const o of WD.pillars){const x=o.x*K,y=o.y*K,h=2.3+r()*.7,a=Math.atan2(o.x-WD.arena.x,o.y-WD.arena.y);o._h=h;st.push({g:new T.CylinderGeometry(.72,.85,.35,8),c:'#8d8878',p:[x,.17,y]},{g:new T.CylinderGeometry(.46,.56,h,6),c:'#b3ad9b',p:[x,.35+h/2,y],r:[0,a,(r()-.5)*.06]},{g:new T.CylinderGeometry(.66,.52,.34,6),c:'#c6c0ad',p:[x,.5+h,y],r:[0,a,0]},{g:new T.SphereGeometry(.4,7,5),c:'#7fa157',p:[x+.3,.2,y+.3],s:[1.2,.5,1]})}
  cry=keep(new T.MeshLambertMaterial({color:'#ff5a5a',emissive:'#ff3030'}));inst(new T.IcosahedronGeometry(.36,0),cry,WD.pillars.map(o=>({x:o.x,y:o.y,h:1.35+o._h,s:[.8,1.5,.8]})))}
 if(!vill){put('target',900,1640,5,.5);put('target',880,1600,5,.9);put('crate',1105,1720,4.4,.4);put('barrel',1130,1700,4.4);put('sack',1090,1690,6,1)}
 if(st.length)add(merge(st),mat,true,true);

 /* 水面 */
 if(WD.pond){const o=WD.pond,c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),gr=q.createRadialGradient(64,60,6,64,64,64);gr.addColorStop(0,'#2f7fa6');gr.addColorStop(.7,'#4fa6bd');gr.addColorStop(.93,'#8fd0cf');gr.addColorStop(1,'#d8f2e6');q.fillStyle=gr;q.fillRect(0,0,128,128);q.strokeStyle='rgba(255,255,255,.35)';q.lineWidth=2;for(let i=0;i<9;i++){q.beginPath();const x=20+r()*80,y=25+r()*75;q.moveTo(x,y);q.quadraticCurveTo(x+9,y-5,x+20,y);q.stroke()}
  const wt=keep(new T.CanvasTexture(c));wt.colorSpace=T.SRGBColorSpace;const w=add(new T.CircleGeometry(1,36).rotateX(-Math.PI/2),keep(new T.MeshLambertMaterial({map:wt,emissive:'#18485a',emissiveIntensity:.35})),false,true);w.scale.set(o.r*K,1,o.r*.66*K);w.position.set(o.x*K,.07,o.y*K)}

 /* 採集點 */
 const nodes=[];const bush={berry:merge([{g:new T.IcosahedronGeometry(.55,1),c:'#4f8f3f',p:[0,.4,0],s:[1.1,.85,1]},{g:new T.IcosahedronGeometry(.36,1),c:'#64a64c',p:[-.32,.5,.2]},...Array.from({length:9},(_,i)=>({g:new T.SphereGeometry(.085,6,5),c:'#ef4a6e',p:[Math.cos(i*2.4)*.5,.35+(i%4)*.16,Math.sin(i*2.4)*.48]}))]),
  herb:merge([...Array.from({length:8},(_,i)=>({g:new T.ConeGeometry(.09,.75,4),c:i%2?'#8fdc6a':'#63b64c',p:[Math.cos(i*.785)*.18,.34,Math.sin(i*.785)*.18],r:[Math.sin(i*.785)*.5,0,-Math.cos(i*.785)*.5]})),{g:new T.SphereGeometry(.09,6,5),c:'#f4e6ff',p:[0,.72,0]},{g:new T.SphereGeometry(.07,6,5),c:'#c9a6ff',p:[.2,.6,.1]}])};keep(bush.berry);keep(bush.herb);
 for(const n of WD.nodes||[])if(n.k==='gather'){const m=new T.Mesh(bush[n.mat]||bush.herb,mat);m.position.set(n.x*K,0,n.y*K);m.castShadow=true;root.add(m);nodes.push([n,m])}

 /* 菜園作物：成長階段改變時才重建 */
 const plots=WD.acts.filter(a=>a.k==='plot').map(a=>({a,key:'',m:null}));
 function crops(){for(const o of plots){const q=p.garden[o.a.i],s=plotStage(q),stage=!q?0:s<.34?1:s<1?2:3,key=q?q.s+stage:'';if(key===o.key)continue;o.key=key;if(o.m){root.remove(o.m);o.m.geometry.dispose();o.m=null}if(!q)continue;
   const l=[],c=SEEDS[q.s].c;for(let i=0;i<8;i++){const x=-.8+(i%4)*.53,y=i<4?-.4:.4,h=[0,.22,.5,.68][stage];for(let j=0;j<3;j++)l.push({g:new T.ConeGeometry(.06,h,4),c:stage>1?'#5fae48':'#86d86a',p:[x+(j-1)*.06,.25+h/2,y],r:[0,0,(1-j)*.35]});if(stage===3)l.push({g:new T.SphereGeometry(.13,7,5),c,p:[x,.36,y+.1]})}
   o.m=new T.Mesh(merge(l),mat);o.m.castShadow=true;o.m.position.set(o.a.x*K,0,o.a.y*K);root.add(o.m)}}

 /* ---- 飄動的薄霧與光點 ---- */
 const mc=document.createElement('canvas');mc.width=mc.height=128;{const q=mc.getContext('2d');for(let i=0;i<14;i++){const x=34+r()*60,y=40+r()*48,rr=18+r()*22,k=q.createRadialGradient(x,y,1,x,y,rr);k.addColorStop(0,'rgba(255,255,255,.3)');k.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=k;q.fillRect(0,0,128,128)}}
 const mt=keep(new T.CanvasTexture(mc)),mm=keep(new T.MeshBasicMaterial({map:mt,color:t.mistC,transparent:true,opacity:t.mistA,depthWrite:false,fog:false})),mg=keep(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)),mist=[];
 for(let i=0;i<(low?t.mist*.6:t.mist);i++){const m=new T.Mesh(mg,mm);m.scale.set(13+r()*9,1,8+r()*6);m.position.y=.5+r()*1.3;m.rotation.y=r()*6;m.renderOrder=4;root.add(m);mist.push({m,x:r()*44,z:r()*34,v:.25+r()*.4})}
 const motes=inst(new T.IcosahedronGeometry(.035,0),keep(new T.MeshBasicMaterial({color:'#fff2c0',transparent:true,opacity:.75})),Array.from({length:36},()=>({x:0,y:0,s:1})));motes.frustumCulled=false;motes.receiveShadow=false;const mo=new T.Matrix4(),ms=Array.from({length:36},()=>[r()*34,r()*4,r()*26,r()*6]);
 const wrap=(v,c,s)=>c+((((v-c)%s)+s)%s)-s/2;

 /* ---- 釣竿 ---- */
 const rod=new T.Group(),stick=new T.Mesh(keep(new T.CylinderGeometry(.02,.045,2.6,5).translate(0,1.3,0)),keep(new T.MeshLambertMaterial({color:'#7a5230'}))),lg=keep(new T.BufferGeometry());lg.setAttribute('position',new T.Float32BufferAttribute(9*3,3));lg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(27),3));
 const line=new T.Line(lg,keep(new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.8}))),bob=new T.Mesh(keep(new T.SphereGeometry(.16,10,8)),keep(new T.MeshLambertMaterial({color:'#ff5a4a',emissive:'#501008'})));line.frustumCulled=false;rod.add(stick,line,bob);rod.visible=false;root.add(rod);
 function fish(f,pl,time){rod.visible=!!f;if(!f)return;const a=pl.face,x=pl.x*K+Math.cos(a+.9)*.45,y=pl.y*K+Math.sin(a+.9)*.45,pull=f.st==='bite'?Math.sin(time*40)*.08+.25:0;stick.position.set(x,1.05,y);stick.rotation.set(0,Math.PI/2-a,0,'YXZ');stick.rotation.x=.85+pull;
  const L=2.6,tx=x+Math.cos(a)*Math.sin(stick.rotation.x)*L,ty=1.05+Math.cos(stick.rotation.x)*L,tz=y+Math.sin(a)*Math.sin(stick.rotation.x)*L,by=.14+(f.st==='bite'?-Math.abs(Math.sin(time*20))*.2:Math.sin(time*3)*.04);bob.position.set(f.bx*K,by,f.by*K);
  const P=lg.attributes.position;for(let i=0;i<9;i++){const k=i/8;P.setXYZ(i,tx+(bob.position.x-tx)*k,ty+(by-ty)*k-Math.sin(k*Math.PI)*.35,tz+(bob.position.z-tz)*k)}P.needsUpdate=true}

 return {root,theme:t,signH,fish,update(S){const T0=U.uT.value,cx=cam.x*K,cz=cam.y*K;crops();for(const [n,m] of nodes)m.visible=!n.used;
   for(const o of mist)o.m.position.set(wrap(o.x+T0*o.v,cx,44),o.m.position.y,wrap(o.z+T0*o.v*.3,cz-3,34));
   ms.forEach((q,i)=>{mo.makeTranslation(wrap(q[0]+Math.sin(T0*.4+q[3])*1.5+T0*.2,cx,34),.3+(q[1]+T0*.15)%4,wrap(q[2]+Math.cos(T0*.3+q[3])*1.2,cz,26));motes.setMatrixAt(i,mo)});motes.instanceMatrix.needsUpdate=true;
   if(cry){const c=S.gate?'#3fe6d2':'#ff4040';cry.color.set(c);cry.emissive.set(c).multiplyScalar(.65+Math.sin(S.t*3)*.25)}},
  dispose(){for(const x of junk)x.dispose();for(const o of plots)if(o.m)o.m.geometry.dispose()}}}
