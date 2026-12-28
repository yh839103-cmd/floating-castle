/* 百層浮城：共用的 uniform、貼圖、天空與材質（岩石地形、道具、樹葉、草） */
import * as T from './vendor/three.js';
export const U={uT:{value:0},uSnow:{value:0},uPS:{value:new T.Vector3()},uPd:{value:-99},uRage:{value:0},uSunD:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color()},uZen:{value:new T.Color()},uHor:{value:new T.Color()},uGlow:{value:new T.Color()},uFogD:{value:.01},uNoise:{value:null},uSplat:{value:null},uHgt:{value:null},uDom:{value:new T.Vector4()},uC:{value:new T.Vector3()},uWalk:{value:new T.Vector3()},uCloudY:{value:-14},uGrass:{value:new T.Vector3(1,1,1)},uWind:{value:1},uDusk:{value:0},uWet:{value:1},uCutB:{value:new T.Vector4()},uCutK:{value:0},uFogK:{value:.92}};
export const TEX={};export const OPT={low:false}; // low：手機用的精簡材質與模型
export async function loadTex(base,aniso){await Promise.all(['rock','rock_n','grass','grass_n','dirt','dirt_n','stone','stone_n','noise','arena','arena_n','arena_m','leaf','wood','wood_n','plaster','plaster_n','tile','tile_n','cobble','cobble_n'].map(n=>new Promise((ok,no)=>new T.TextureLoader().load(new URL(n+'.webp',base).href,t=>{if(OPT.low&&t.image.width>1024&&!/arena/.test(n)){const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(t.image,0,0,1024,1024);t=new T.CanvasTexture(c)}t.wrapS=t.wrapT=/arena|leaf/.test(n)?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=aniso;if(!/_n$|_m$|noise/.test(n))t.colorSpace=T.SRGBColorSpace;TEX[n]=t;ok()},undefined,()=>no(Error('tex '+n))))));U.uNoise.value=TEX.noise}

/* ---------- 天空：畫天空、霧的顏色、環境反射都用同一組 ---------- */
export const SKY=`uniform vec3 uSunD,uSunC,uZen,uHor,uGlow;uniform float uRage,uT;uniform sampler2D uNoise;
vec3 skyBase(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSunD),0.);vec3 az=normalize(vec3(uSunD.x,0.,uSunD.z));float sd=max(dot(normalize(vec3(d.x,0.,d.z)+1e-4),az),0.);
 vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.62,h),.62));c=mix(c,uGlow,pow(sd,3.)*exp(-h*4.5)*.85);c+=uSunC*(pow(s,8.)*.035+pow(s,90.)*.16);return c;}
vec3 stormy(vec3 c){float l=dot(c,vec3(.3,.5,.2));return mix(c,mix(vec3(l),c,.55)*vec3(.42,.36,.55),uRage*.72);}`;
const SKYF=SKY+`varying vec3 vD;uniform float uEnv;
float cl(vec2 p){return texture2D(uNoise,p).r*.62+texture2D(uNoise,p*2.7+.3).r*.26+texture2D(uNoise,p*7.1).g*.12;}
void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float s=max(dot(d,uSunD),0.);if(uEnv<.5)c+=uSunC*smoothstep(.9992,.9997,s)*14.;
 if(d.y>.01){vec2 p=d.xz/(d.y+.16)*.09+vec2(uT*.0011,uT*.0004);float n=cl(p),n2=cl(p+uSunD.xz*.012);float k=smoothstep(.47-uRage*.14,.72,n)*smoothstep(.01,.2,d.y);float lit=clamp(.55+(n-n2)*7.,0.,1.);
  vec3 cc=mix(mix(uZen*.75,uHor,.45),uHor*.8+uSunC*(.14+.35*pow(s,6.)),lit);c=mix(c,cc,k*.88);}
 c=stormy(c);
 if(uRage>.4){float f=fract(sin(floor(uT*7.)*12.9)*437.);c+=vec3(.5,.55,.9)*step(.975,f)*(uRage-.4)*smoothstep(0.,.5,d.y);}
 gl_FragColor=vec4(uEnv>.5?min(c,vec3(6.)):c,1.);}`;
export function skyMesh(env){const m=new T.Mesh(new T.SphereGeometry(400,48,24),new T.ShaderMaterial({uniforms:{...U,uEnv:{value:env?1:0}},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}',fragmentShader:SKYF,side:T.BackSide,depthWrite:false}));m.frustumCulled=false;m.renderOrder=-10;return m}

/* 雲海 */
export function cloudSea(cx,cz){const g=new T.PlaneGeometry(900,900,220,220).rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)/450,z=a.getZ(i)/450;a.setX(i,Math.sign(x)*Math.pow(Math.abs(x),2.1)*450);a.setZ(i,Math.sign(z)*Math.pow(Math.abs(z),2.1)*450)}
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vW;varying float vH;uniform sampler2D uNoise;uniform float uT;
 float hh(vec2 p){vec2 q=p*.0075+vec2(uT*.0016,0.);return texture2D(uNoise,q).r*.75+texture2D(uNoise,q*3.1+vec2(uT*.002)).r*.25;}
 void main(){vec4 w=modelMatrix*vec4(position,1.);vH=hh(w.xz);w.y+=(vH-.5)*13.;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:SKY+`varying vec3 vW;varying float vH;
 float hh(vec2 p){vec2 q=p*.0075+vec2(uT*.0016,0.);return texture2D(uNoise,q).r*.72+texture2D(uNoise,q*3.1+vec2(uT*.002)).r*.22+texture2D(uNoise,q*9.+vec2(uT*.004)).r*.06;}
 void main(){float e=1.6,h=hh(vW.xz);vec3 n=normalize(vec3(h-hh(vW.xz+vec2(e,0.)),.075,h-hh(vW.xz+vec2(0.,e))));float l=clamp(dot(n,normalize(uSunD+vec3(0.,.25,0.)))*.75+.3,0.,1.);
 vec3 v=normalize(vW-cameraPosition);float s=pow(max(dot(v,uSunD),0.),4.);
 vec3 c=mix(mix(uZen,uHor,.45)*.62,uHor*.72+uSunC*(.17+.25*s),smoothstep(.15,.9,l)*smoothstep(.2,.7,h));c=stormy(c);
 gl_FragColor=vec4(c,1.);}`}));m.position.set(cx,U.uCloudY.value,cz);m.frustumCulled=false;return m}

/* ---------- 材質 ---------- */
const CUT=`{float dd=distance(gl_FragCoord.xy,uPS.xy)/uPS.z;if(dd<1.&&vViewPosition.z<uPd-1.1){vec2 q=floor(mod(gl_FragCoord.xy,4.));float t=mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.;if(t<1.08-dd*dd)discard;}
 if(uCutK>0.&&vWP.y>.06&&vWP.x>uCutB.x&&vWP.z>uCutB.y&&vWP.x<uCutB.z&&vWP.z<uCutB.w){vec2 q=floor(mod(gl_FragCoord.xy,4.));if(mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.<uCutK)discard;}}`;
const WN=`vec3 tn(sampler2D t,vec2 u){return texture2D(t,u).xyz*2.-1.;}
vec3 triC(sampler2D t,vec3 p,vec3 w,float s){return texture2D(t,p.zy*s).rgb*w.x+texture2D(t,p.xz*s).rgb*w.y+texture2D(t,p.xy*s).rgb*w.z;}
vec3 triN(sampler2D t,vec3 p,vec3 w,vec3 N,float s,float k){vec2 a=tn(t,p.zy*s).xy*k,b=tn(t,p.xz*s).xy*k,c=tn(t,p.xy*s).xy*k;return normalize(N+vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z);}
vec3 tw(vec3 n){vec3 w=pow(abs(n),vec3(5.));return w/(w.x+w.y+w.z);}`;
const world=s=>{s.vertexShader='varying vec3 vWP,vWN;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
 {vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
 #endif
 vWP=(modelMatrix*q).xyz;vWN=normalize(mat3(modelMatrix)*nn);}`)};
const patch=(m,key,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});f(s)};m.customProgramCacheKey=()=>key;return m};
/* 積雪：朝上的面蓋雪，近處有細碎的反光。k 是額外的遮罩 */
const SNOW=`uniform float uSnow;float snowK(vec3 N,vec3 p,float a,float b){return uSnow<.01?0.:smoothstep(a,b,N.y+(texture2D(uNoise,p.xz*.33+p.y*.1).g-.5)*.42)*uSnow;}
vec3 snowC(vec3 p,float d){float n=texture2D(uNoise,p.xz*.045).r,m=texture2D(uNoise,p.xz*.6).g;vec2 q=floor(p.xz*46.);float r=fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);vec3 c=mix(vec3(.60,.69,.83),vec3(.84,.87,.92),smoothstep(.25,.7,n))*(.93+.12*m);return c+vec3(2.4,2.5,2.7)*step(.9945,r)*step(.6,fract(r*917.+dot(cameraPosition,vec3(.9,.5,.7))))*smoothstep(13.,3.,d);}
vec3 snowN(vec3 p,vec3 N){float e=.22;float a=texture2D(uNoise,p.xz*.09).r*2.2+texture2D(uNoise,p.xz*.31).g*.5,b=texture2D(uNoise,(p.xz+vec2(e,0.))*.09).r*2.2+texture2D(uNoise,(p.xz+vec2(e,0.))*.31).g*.5,c=texture2D(uNoise,(p.xz+vec2(0.,e))*.09).r*2.2+texture2D(uNoise,(p.xz+vec2(0.,e))*.31).g*.5;return normalize(N+vec3(a-b,0.,a-c)*1.15);}
`;
const HEAD='varying vec3 vWP,vWN;uniform vec3 uPS;uniform vec4 uCutB;uniform float uCutK,uPd,uRage,uT;uniform sampler2D uNoise;\n'+WN+SNOW;

/* 地形、岩石、石砌：mode ground=草地＋岩壁＋路徑、rock=岩石長草、stone=石磚長苔 */
export function groundMat(mode,town){const m=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.7});m.side=mode==='ground'?T.DoubleSide:T.FrontSide;m.shadowSide=T.DoubleSide;const A=mode==='stone'?'stone':'rock';
 m.userData.u={tG:{value:TEX.grass},tGn:{value:TEX.grass_n},tD:{value:TEX.dirt},tDn:{value:TEX.dirt_n},tR:{value:TEX[A]},tRn:{value:TEX[A+'_n']}};
 return patch(m,'g-'+mode+(town?'t':''),s=>{world(s);s.fragmentShader=HEAD+`uniform sampler2D tG,tGn,tD,tDn,tR,tRn,uSplat;uniform float uWet;uniform vec3 uGrass;uniform vec4 uDom;vec3 gN;float gR;\n`+s.fragmentShader
  .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+CUT.replace('if(dd<1.&&','if(vWP.y>.5&&dd<1.&&'))
  .replace('#include <map_fragment>',`{vec3 N=normalize(vWN);vec3 p=vWP;vec3 w=tw(N);float n1=texture2D(uNoise,p.xz*.021).r,n2=texture2D(uNoise,p.xz*.11).g;
  float rs=${mode==='stone'?'.36':'.13'};vec3 rk=triC(tR,p,w,rs);${mode==='stone'||OPT.low?'':'rk=mix(rk,triC(tR,p+7.,w,rs*.31),.45);'}rk*=mix(vec3(.82,.84,.95),vec3(1.16,1.06,.9),texture2D(uNoise,vec2(p.y*.05,(p.x+p.z)*.012)).r);
  vec3 rn=${OPT.low&&mode==='ground'?'N':`triN(tRn,p,w,N,rs,${mode==='stone'?'.85':'1.1'})`};
  vec3 g=${OPT.low?'texture2D(tG,p.xz*.11).rgb':'mix(texture2D(tG,p.xz*.19).rgb,texture2D(tG,p.zx*.047+.3).rgb,.5)'};g*=mix(vec3(.72,.86,.62),vec3(1.3,1.14,.78),n1)*(.75+.5*n2);vec3 gn=${OPT.low?'N':'normalize(N+vec3(tn(tGn,p.xz*.19).x,0.,tn(tGn,p.xz*.19).y)*.55)'};
  g*=uGrass;float gk;vec4 sp=vec4(0.);
  ${mode==='ground'?`sp=texture2D(uSplat,(p.xz-uDom.xy)*uDom.zw);gk=smoothstep(.66,.84,N.y+(n2-.5)*.3);`:mode==='rock'?`gk=smoothstep(.62,.86,N.y+(n2-.5)*.55)*smoothstep(-9.,-3.,p.y);g=mix(g,vec3(.16,.2,.05)*(.6+n2),.5);`:`gk=smoothstep(.55,.72,n1*.6+n2*.35+N.y*.17+step(p.y,-.6)*.12-.06);g=vec3(.13,.17,.05)*(.5+n2);`}
  vec3 c=mix(rk,g,gk);gN=normalize(mix(rn,gn,gk));gR=mix(.86,.97,gk);
  ${mode==='ground'?`float pk=smoothstep(.32,.68,sp.r+(n2-.5)*.45);${town?`vec4 cn=texture2D(tDn,p.xz*.156);float ch=cn.b,far=smoothstep(9.,30.,length(vViewPosition));pk=smoothstep(.40,.60,sp.r+(ch-.55)*.55*(1.-far*.6)+(n2-.5)*.22);vec3 dc=texture2D(tD,p.xz*.156).rgb*(.8+.4*n1);dc*=mix(vec3(1.),vec3(1.06,1.,.9),n2);dc=mix(dc,vec3(.2,.27,.1),smoothstep(.62,.8,n1*.65+(1.-ch)*.45)*.4);
   vec2 cb=(cn.xy*2.-1.)*.95${OPT.low?'':'+(texture2D(tRn,p.xz*1.1).xy*2.-1.)*.28*(1.-far)'};
   float wet=smoothstep(.61,.69,texture2D(uNoise,p.xz*.036+.13).r*.8+texture2D(uNoise,p.xz*.13).r*.2+(1.-ch)*.12)*pk*step(.5,N.y)*uWet;c=mix(c,dc,pk*step(.5,N.y));gN=normalize(mix(gN,N+vec3(cb.x,0.,cb.y),pk));gR=mix(gR,.8-.12*ch,pk);
   c*=mix(1.,.52,wet);float pud=smoothstep(.45,1.,wet);vec2 rp=vec2(texture2D(uNoise,p.xz*.5+uT*.03).r-texture2D(uNoise,p.xz*.5+.02+uT*.03).r,texture2D(uNoise,p.zx*.5-uT*.03).g-texture2D(uNoise,p.zx*.5+.02-uT*.03).g);gN=normalize(mix(gN,vec3(rp.x*.25,1.,rp.y*.25),pud*.94));gR=mix(gR,.045,pud);c*=1.-sp.b*.55;`:`vec3 dc=${OPT.low?'texture2D(tD,p.xz*.26).rgb':'mix(texture2D(tD,p.xz*.3).rgb,texture2D(tD,p.zx*.12).rgb,.35)'}*vec3(.98,1.05,.88);dc=mix(dc,vec3(dot(dc,vec3(.33)))*vec3(1.12,.98,.72),.45);c=mix(c,dc,pk*step(.5,N.y));${OPT.low?'':'gN=normalize(mix(gN,N+vec3(tn(tDn,p.xz*.3).x,0.,tn(tDn,p.xz*.3).y)*.8,pk));'}c*=1.-sp.b*.62;`}`:''}
  {float sk=snowK(N,p,${mode==='ground'?'.62,.86':'.5,.78'});if(sk>.001){float tr=0.;${mode==='ground'?'tr=smoothstep(.3,.75,sp.r+(n2-.5)*.6);':''}vec3 sc=snowC(p,length(vViewPosition));sc=mix(sc,sc*vec3(.72,.76,.84),tr*(.45+.55*n2));sk*=1.-tr*smoothstep(.52,.74,n2)*.75;sc*=1.-sp.b*.3;c=mix(c,sc,sk);gN=normalize(mix(gN,snowN(p*mix(1.,1.9,tr),N),sk));gR=mix(gR,.72,sk);}}
  diffuseColor.rgb*=c;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN*(gl_FrontFacing?1.:-1.),0.)).xyz);')})}

/* 祭壇地面：符文與裂縫會隨王的狀態發光 */
export function arenaMat(R){const m=new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.8,emissive:'#fff'});m.userData.u={tA:{value:TEX.arena},tAn:{value:TEX.arena_n},tAm:{value:TEX.arena_m},uRune:{value:new T.Color(0,0,0)},uCrack:{value:0}};
 return patch(m,'arena',s=>{world(s);s.fragmentShader=HEAD+`uniform sampler2D tA,tAn,tAm,tRn;uniform vec3 uRune;uniform float uCrack;varying vec2 vA;vec3 gN;vec3 aM;\n`+s.fragmentShader
  .replace('#include <map_fragment>','aM=texture2D(tAm,vA).rgb;diffuseColor.rgb*=texture2D(tA,vA).rgb*1.12;{vec2 q=texture2D(tAn,vA).xy*2.-1.;gN=normalize(vWN+vec3(q.x,0.,q.y)*1.15);if(uSnow>.01){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.7);float n=texture2D(uNoise,vWP.xz*.075).r,m=texture2D(uNoise,vWP.xz*.42).g,k=smoothstep(.47,.66,n*.8+m*.28+smoothstep(.62,1.,length(vA-.5)*2.)*.2)*(1.-aM.b*.35);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.25,1.45,1.7),snowC(vWP,length(vViewPosition)),k*.88);gN=normalize(mix(gN,vWN,k*.75));}}')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.72,.98,aM.b);')
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
  .replace('#include <emissivemap_fragment>',`{float r=length(vA-.5)*2.,f=texture2D(uNoise,vA*2.+uT*.03).r;totalEmissiveRadiance=uRune*aM.r*(.55+.45*sin(uT*2.-r*9.))+vec3(5.5,1.9,.35)*pow(aM.g,1.4)*smoothstep(0.,.25,uCrack*1.2-r)*(.4+f*1.3);}`);
  s.vertexShader='varying vec2 vA;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvA=position.xz/${(2*R).toFixed(3)}+.5;`)})}

/* 房屋與道具：頂點上色，加上細節凹凸與灰塵，讓素色面不死板 */
/* 起始之鎮的高清材質：木、灰泥、瓦、布、金屬、玻璃；uv 以公尺為單位，再加上牆腳的青苔與雨痕 */
export function hdMat(k){const M={wood:['wood',.72,0],plas:['plaster',.9,0],trim:['plaster',.85,0],tile:['tile',.74,0]}[k],m=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.85,roughness:M?M[1]:k==='metal'?.38:k==='glass'?.06:k==='cloth'?.95:.55,metalness:k==='metal'?.75:0,side:T.FrontSide});
 if(M){m.map=TEX[M[0]];if(!OPT.low){m.normalMap=TEX[M[0]+'_n'];m.normalScale.set(k==='trim'?.6:1,k==='trim'?-.6:-1)}}m.shadowSide=T.DoubleSide;m.polygonOffset=k==='glass';m.polygonOffsetFactor=-1;
 return patch(m,'hd-'+k,s=>{world(s);if(k==='glass'){s.vertexShader='varying vec2 vG;varying float vGk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=uv;vGk=color.r;')}
  s.fragmentShader=HEAD+'\n'+(k==='glass'?'varying vec2 vG;varying float vGk;uniform float uDusk;\n':'')+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+CUT)
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(k==='glass'?`{float e=abs(vG.x-.5)+.035*sin(vG.y*9.),cu=smoothstep(.27,.31,e-.10*vG.y),fo=.75+.25*sin(vG.x*95.);diffuseColor.rgb=mix(vec3(.035,.045,.06),vec3(.62,.53,.40)*fo,cu*.8);}`:
   `{float a=texture2D(uNoise,vec2(vWP.x+vWP.z*.6,vWP.y*1.1+vWP.z*.7)*.21).r,b=texture2D(uNoise,vec2((vWP.x+vWP.z)*.9,vWP.y*.09)).g;diffuseColor.rgb*=.86+.28*a;`+(k==='plas'||k==='trim'?`float ft=smoothstep(1.25,.25,vWP.y+a*.9);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.63,.46),ft*.75);diffuseColor.rgb*=1.-.16*smoothstep(.5,.75,b);`:k==='tile'?`vec2 tq=vMapUv*vec2(2.,1.3);float mo=smoothstep(.5,.66,texture2D(uNoise,tq*.16).r*.6+texture2D(uNoise,tq*.9).g*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.08,.025),mo*.5);`:k==='wood'?`diffuseColor.rgb*=vec3(1.6,1.74,1.9)*(1.-.2*smoothstep(.5,.8,b));`:'')+'float sk=snowK(normalize(vWN),vWP,.34,.6);diffuseColor.rgb=mix(diffuseColor.rgb,snowC(vWP,length(vViewPosition)),sk);}'));
  if(k==='cloth')s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','diffuseColor.rgb*=.84+.3*texture2D(uNoise,vec2((vWP.x+vWP.z)*1.1,vWP.y*.7+vWP.z*.2)).r;\n#include <roughnessmap_fragment>');
  if(k==='glass')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','{float e=abs(vG.x-.5),cu=smoothstep(.27,.33,e-.10*vG.y);totalEmissiveRadiance+=vec3(1.,.56,.22)*(.35+1.1*pow(max(0.,1.-length((vG-vec2(.5,.45))*vec2(1.,.8))),2.))*mix(1.,.5+.22*sin(vG.x*95.),cu)*uDusk*step(.62,vGk)*1.25;}')})}
export function propMat(o,near){return patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,envMapIntensity:.7,...o}),near?'propn':'prop',s=>{world(s);s.fragmentShader=HEAD+'uniform sampler2D tRn;vec3 gN;\n'+s.fragmentShader
  .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+(near?'{float nd=vViewPosition.z;if(nd<min(9.,uPd*.72)){vec2 q=floor(mod(gl_FragCoord.xy,4.));if(mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.>smoothstep(.35,.72,nd/max(uPd,.1))*.9-.05)discard;}}\n':'')+CUT)
  .replace('#include <color_fragment>',`#include <color_fragment>\n{vec3 N=normalize(vWN),w=tw(N);float a=triC(uNoise,vWP,w,.55).g,b=triC(uNoise,vWP,w,.13).r;diffuseColor.rgb*=(.7+.42*a)*(.78+.42*b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.12,.035),smoothstep(.52,.8,b*.7+a*.3+.3*max(N.y,0.))*.5);vec3 e=vec3(.03,0.,0.);gN=normalize(N+(a-vec3(triC(uNoise,vWP+e.xyy,w,.55).g,triC(uNoise,vWP+e.yxy,w,.55).g,triC(uNoise,vWP+e.yyx,w,.55).g))*1.6);float sk=snowK(N,vWP,.42,.7);diffuseColor.rgb=mix(diffuseColor.rgb,snowC(vWP,length(vViewPosition)),sk);gN=normalize(mix(gN,N,sk));}`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')})}

const WIND='uniform float uWind;vec3 wnd(vec3 w){float g=texture2D(uNoise,w.xz*.012-vec2(uT*.035,uT*.018)).r;return (vec3(1.,0.,.45)*(g-.32)*2.2+vec3(sin(uT*2.3+w.x*1.7+w.z),0.,cos(uT*1.9+w.z*1.9))*.12)*uWind;}\n';
/* 樹葉卡片：法線取自樹冠球面，逆光會透光 */
export function leafMat(map){const m=new T.MeshStandardMaterial({map:map||TEX.leaf,alphaTest:.42,side:T.DoubleSide,roughness:.9,envMapIntensity:.75,vertexColors:true});m.shadowSide=T.DoubleSide;
 return patch(m,'leaf',s=>{world(s);s.vertexShader='uniform float uT;uniform sampler2D uNoise;\n'+WIND+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n{vec3 b=(instanceMatrix*vec4(position,1.)).xyz;transformed+=wnd(b)*.028*max(position.y,0.);}`);
  s.fragmentShader=HEAD+'uniform vec3 uSunD,uSunC;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{float nd=length(vWP-cameraPosition);if(nd<8.){vec2 q=floor(mod(gl_FragCoord.xy,4.));if(mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.>smoothstep(3.8,8.,nd))discard;}}\n'+CUT)
  .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
  .replace('#include <opaque_fragment>',`{vec3 v=normalize(vWP-cameraPosition);float b=pow(max(dot(v,uSunD),0.),3.)*.8+.12;outgoingLight+=diffuseColor.rgb*mix(vec3(1.25,1.2,.4),vec3(.5,.5,.52),uSnow)*uSunC*b*.17*(1.-uRage*.7);outgoingLight+=diffuseColor.rgb*mix(vec3(.42,.46,.4),vec3(.14,.18,.25),uSnow)*(1.-uRage*.6);}\n#include <opaque_fragment>`)})}

/* 草海：以鏡頭為中心循環鋪設，依遮罩避開道路與房屋，會被主角撥開 */
export function grassField(n,L){const g=new T.InstancedBufferGeometry(),P=[],I=[],B=5;for(let b=0;b<B;b++){const a=b*2.4,ox=Math.cos(a)*.13*(b?1:0),oz=Math.sin(a)*.13*(b?1:0),h=.75+((b*37)%10)/22,ry=b*1.9,c=Math.cos(ry),s=Math.sin(ry),k=P.length/4;
  for(const [y,w] of [[0,.034],[.38,.03],[.72,.019]])for(const q of [-1,1])P.push(ox+q*w*c,y*h,oz+q*w*s,b);P.push(ox,h,oz,b);for(const t of [0,1,3,0,3,2,2,3,5,2,5,4,4,5,6])I.push(k+t)}
 g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Float32Array(P),4),3,0));const nn=new Float32Array(P.length/4*3);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setIndex(I);
/* 草分成 C×C 塊：看不到的、沒長草的整塊不畫，遠處的草葉用較少的面（輪廓一樣） */
 const C=L>40?10:7,per=Math.ceil(n/C/C),far=[];for(let b=0;b<B;b++){const k=b*7;for(const t of [0,1,4,1,5,4,4,5,6])far.push(k+t)}const nearI=g.index,farI=new T.BufferAttribute(new Uint16Array(far),1);
 const m=new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide,envMapIntensity:.8});
 patch(m,'grass',s=>{s.vertexShader=`attribute vec4 aO;uniform float uT;uniform vec3 uC,uWalk,uGrass;uniform sampler2D uNoise,uSplat,uHgt;uniform vec4 uDom;varying float vK;varying vec3 vTint,vWP;\n`+WIND+s.vertexShader.replace('#include <begin_vertex>',`
  vec2 o=(aO.xy-.5)*${L.toFixed(1)};vec2 w=o+floor((uC.xz-o)/${L.toFixed(1)}+.5)*${L.toFixed(1)};vec2 uv0=(w-uDom.xy)*uDom.zw;vec4 sp=texture2D(uSplat,uv0);float hy=texture2D(uHgt,uv0).r;
  float d=length(w-uC.xz)/${(L/2).toFixed(1)},ed=1.-smoothstep(.78,1.,d);float pn=texture2D(uNoise,w*.05).r;float sz=(.3+.42*aO.z)*(.55+pn*.95)*ed*smoothstep(.25+aO.w*.5,.4+aO.w*.5,sp.g);if(uv0.x<0.||uv0.y<0.||uv0.x>1.||uv0.y>1.)sz=0.;
  float an=aO.w*6.283,cs=cos(an),sn=sin(an);vec3 q=vec3(position.x*cs-position.z*sn,position.y,position.x*sn+position.z*cs);vK=position.y;
  vec3 wp=vec3(w.x,hy,w.y);vec3 bend=wnd(wp)*.34;vec2 pd=w-uWalk.xz;float pl=length(pd);bend.xz+=normalize(pd+.001)*(1.-smoothstep(.2,1.25,pl))*1.1;
  float k2=q.y*q.y;vec3 transformed=wp+vec3(q.x*(sz*1.4+.3*step(.02,sz)),q.y*sz*(1.-.25*min(1.,length(bend)*k2)),q.z*(sz*1.4+.3*step(.02,sz)))+vec3(bend.x,0.,bend.z)*k2*sz;if(sz<.02)transformed=vec3(0.,-999.,0.);
  vWP=transformed;vTint=mix(vec3(.13,.25,.045),vec3(.36,.37,.09),clamp(pn*1.3-.2+aO.z*.25,0.,1.))*uGrass;`).replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*normalize(vec3(sin(aO.w*40.)*.35,1.,cos(aO.w*40.)*.35));');
  s.fragmentShader='varying float vK;varying vec3 vTint,vWP;uniform vec3 uSunD,uSunC;uniform float uRage;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=mix(vTint*.32,vTint*1.45,vK);')
  .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <opaque_fragment>',`{vec3 v=normalize(vWP-cameraPosition);float b=pow(max(dot(v,uSunD),0.),2.5);outgoingLight+=vTint*vec3(1.5,1.3,.5)*uSunC*vK*vK*(b*.3+.03)*(1.-uRage*.75);}\n#include <opaque_fragment>`)});
 const x=new T.Group(),cs=L/C,R=cs*.71+1.4,fr=new T.Frustum(),pm=new T.Matrix4(),sp=new T.Sphere(new T.Vector3(),R);x.userData.max=per;let dens=1;
 for(let i=0;i<C;i++)for(let j=0;j<C;j++){const q=new T.InstancedBufferGeometry();q.setAttribute('position',g.attributes.position);q.setAttribute('normal',g.attributes.normal);q.setIndex(nearI);const o=new Float32Array(per*4);for(let k=0;k<per;k++){o[k*4]=(i+Math.random())/C;o[k*4+1]=(j+Math.random())/C;o[k*4+2]=Math.random();o[k*4+3]=Math.random()}q.setAttribute('aO',new T.InstancedBufferAttribute(o,4));q.instanceCount=per;
  const M=new T.Mesh(q,m);M.frustumCulled=false;M.receiveShadow=true;M.renderOrder=1;M.userData.c=[(i+.5)*cs-L/2,(j+.5)*cs-L/2];x.add(M)}
 x.userData.density=f=>{dens=f;for(const M of x.children)M.geometry.instanceCount=per*f|0};
 x.userData.dispose=()=>{for(const M of x.children)M.geometry.dispose();g.dispose();m.dispose()};
 /* has(x,z,半徑)：那一塊地上有沒有草 */
 x.userData.cull=(cam,has)=>{const u=U.uC.value;fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));let shown=0;for(const M of x.children){const [cx,cz]=M.userData.c,X=cx+Math.round((u.x-cx)/L)*L,Z=cz+Math.round((u.z-cz)/L)*L;let v=false,dn=1e9;
   for(let ix=-1;ix<2;ix++)for(let iz=-1;iz<2;iz++){const px=X+ix*L,pz=Z+iz*L;if(Math.abs(px-u.x)>L/2+cs/2||Math.abs(pz-u.z)>L/2+cs/2||Math.hypot(px-u.x,pz-u.z)>L/2+cs*.71)continue;sp.center.set(px,u.y+.4,pz);sp.radius=R+2;if(fr.intersectsSphere(sp)&&has(px,pz,cs/2+.1)){v=true;dn=Math.min(dn,Math.hypot(px-cam.position.x,u.y-cam.position.y,pz-cam.position.z))}}
   M.visible=v;if(v){shown++;const I=dn>15?farI:nearI;if(M.geometry.index!==I)M.geometry.setIndex(I)}}return shown};return x}

/* 瀑布 */
export function fallMat(){return new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:SKY+`varying vec2 vU;varying vec3 vW;void main(){float y=vU.y;vec2 p=vec2(vU.x*1.1,y*.42-uT*.33);float a=texture2D(uNoise,p*vec2(1.4,.32)).g,b=texture2D(uNoise,p*vec2(3.1,.6)+.4).r,c=texture2D(uNoise,p*vec2(.6,.22)+.7).r;
 float e=smoothstep(0.,.2,vU.x+(b-.5)*.25)*smoothstep(1.,.8,vU.x+(a-.5)*.25);float f=smoothstep(.3,.85,a*.55+b*.35+c*.35);vec3 col=mix(uZen*.55+uHor*.22,uHor*.9+uSunC*.13,f);col=stormy(col);
 float al=e*(.5+.5*f)*smoothstep(0.,.03,y)*smoothstep(-19.,-9.,vW.y);gl_FragColor=vec4(col,al);}`})}
