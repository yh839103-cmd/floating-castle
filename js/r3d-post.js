/* 百層浮城：後製管線。HDR＋MSAA → 半解析度環境遮蔽與體積光 → 光暈 → 霧、調色、暗角 */
import * as T from './vendor/three.js';
import {U,SKY} from './r3d-mat.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();tri.frustumCulled=false;sc.add(tri);
const mat=(f,u,o)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,...o});
const v=x=>({value:x});
const POS='uniform sampler2D tDepth;uniform mat4 uIP,uCW;vec3 vpos(vec2 u){float d=texture2D(tDepth,u).r;vec4 p=uIP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}\n';
export class Post{constructor(rd,sun){this.rd=rd;this.sun=sun;this.q={ao:1,vol:22,msaa:4};
  const S=this.s={tDepth:v(null),uIP:v(new T.Matrix4()),uCW:v(new T.Matrix4()),uPr:v(new T.Matrix4()),uPx:v(new T.Vector2())};
  this.aoM=mat(`#include <common>\n#include <packing>\n`+POS+`uniform mat4 uPr,uSM;uniform sampler2D tSh,uNoise;uniform vec2 uPx;uniform vec3 uSunD;uniform float uT,uN;varying vec2 vUv;
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 p=vpos(vUv);float j=ign(gl_FragCoord.xy);float ao=0.;
   #if AO
   if(p.z>-120.){vec3 r=vpos(vUv+vec2(uPx.x,0.)),l=vpos(vUv-vec2(uPx.x,0.)),u=vpos(vUv+vec2(0.,uPx.y)),d=vpos(vUv-vec2(0.,uPx.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(u.z-p.z)<abs(d.z-p.z)?u-p:p-d;vec3 n=normalize(cross(dx,dy));float R=1.15,rs=R*uPr[1][1]*.5/-p.z;
    for(int i=0;i<14;i++){float a=(float(i)+j)*2.39996,q=sqrt((float(i)+.5)/14.)*rs;vec2 o=vec2(cos(a)*uPr[0][0]/uPr[1][1],sin(a))*q;vec3 s=vpos(vUv+o)-p;float l2=dot(s,s);ao+=max(0.,dot(s,n)/sqrt(l2+1e-4)-.12)*max(0.,1.-l2/(R*R));}ao=clamp(ao/14.*2.6,0.,1.);}
   #endif
   float vol=0.;
   #if VOL
   vec3 w=(uCW*vec4(p,1.)).xyz,c=(uCW*vec4(0.,0.,0.,1.)).xyz,dr=w-c;float L=min(length(dr),62.);dr=normalize(dr);float st=L/float(VOL);
   for(int i=0;i<VOL;i++){vec3 q=c+dr*st*(float(i)+j);vec4 h=uSM*vec4(q,1.);float s=1.;if(h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.&&h.z<1.)s=step(h.z-.002,unpackRGBAToDepth(texture2D(tSh,h.xy)));float dn=exp(-max(q.y,-4.)*.13)*(.45+1.1*texture2D(uNoise,q.xz*.018+vec2(uT*.006,q.y*.03)).r);vol+=s*dn*st;}
   vol*=.02;
   #endif
   gl_FragColor=vec4(ao,vol,-p.z,1.);}`,{...S,uSM:v(new T.Matrix4()),tSh:v(null),uNoise:U.uNoise,uSunD:U.uSunD,uT:U.uT},{defines:{AO:1,VOL:22}});
  this.blM=mat(`uniform sampler2D t;uniform vec2 uD;varying vec2 vUv;void main(){vec4 c=texture2D(t,vUv);vec3 a=vec3(c.rg,1.)*.25;for(int i=1;i<5;i++){float w=.25-.045*float(i);for(int s=-1;s<2;s+=2){vec4 q=texture2D(t,vUv+uD*float(i*s));float k=w*exp(-abs(q.b-c.b)*4./(.4+c.b*.04));a+=vec3(q.rg,1.)*k;}}gl_FragColor=vec4(a.rg/a.b,c.b,1.);}`,{t:v(null),uD:v(new T.Vector2())});
  this.dnM=mat(`uniform sampler2D t;uniform vec2 uPx;uniform float uF;varying vec2 vUv;vec3 s(float x,float y){vec3 c=texture2D(t,vUv+vec2(x,y)*uPx).rgb;return min(c,vec3(24.));}void main(){vec3 c=s(0.,0.)*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125;if(uF>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.95,2.1,l);}gl_FragColor=vec4(c,1.);}`,{t:v(null),uPx:v(new T.Vector2()),uF:v(0)});
  this.upM=mat(`uniform sampler2D t;uniform vec2 uPx;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=texture2D(t,vUv+vec2(x,y)*uPx).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.*.82,1.);}`,{t:v(null),uPx:v(new T.Vector2())},{blending:T.AdditiveBlending,transparent:true});
  this.fnM=mat(SKY+POS+`uniform sampler2D tC,tB,tA;uniform float uFogK,uFogD,uCloudY,uDash,uHurt,uExp,uDof,uDofD;uniform vec3 uShock;uniform float uAsp;varying vec2 vUv;
  vec3 aces(vec3 x){x*=.62;mat3 m1=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),m2=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=m1*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(m2*x,0.,1.);}
  void main(){vec2 u=vUv,cc=u-.5;
   if(uShock.z>0.){vec2 d=(u-uShock.xy)*vec2(uAsp,1.);float l=length(d),b=1.-smoothstep(0.,.07,abs(l-uShock.z));u-=normalize(d+1e-4)*b*.022*(1.-uShock.z)/vec2(uAsp,1.);}
   vec3 c=texture2D(tC,u).rgb;float ca=dot(cc,cc)*.0045;c.r=texture2D(tC,u-cc*ca).r;c.b=texture2D(tC,u+cc*ca).b;
   if(uDof>.01){float z0=min(-vpos(u).z,200.),k=clamp(abs(z0-uDofD)/uDofD*2.2-.35,0.,1.)*uDof;vec3 a=c;float w=1.;for(int i=1;i<25;i++){float f=float(i),t=f*2.39996,r=sqrt(f/24.)*.017;vec2 o=vec2(cos(t)/uAsp,sin(t))*r*k;float z=min(-vpos(u+o).z,200.),kk=clamp(abs(z-uDofD)/uDofD*2.2-.35,0.,1.);float g=z>z0-.3?1.:kk;vec3 s=min(texture2D(tC,u+o).rgb,vec3(9.));a+=s*g;w+=g;}c=a/w;}
   if(uDash>.01){vec3 a=c;for(int i=1;i<9;i++)a+=texture2D(tC,u-cc*float(i)*.011*uDash).rgb;c=mix(c,a/9.,smoothstep(.12,.5,length(cc)));}
   vec3 p=vpos(u);vec4 q=texture2D(tA,u);float d=-p.z;vec3 w=(uCW*vec4(p,1.)).xyz,o=cameraPosition,dr=normalize(w-o);
   bool sky=texture2D(tDepth,u).r>=.99999;
   if(!sky){c*=mix(vec3(1.),vec3(.10,.09,.13),q.r*.85);float L=length(w-o);vec3 fc=stormy(skyBase(normalize(vec3(dr.x,max(dr.y,.015),dr.z))));float f=1.-exp(-max(0.,L-10.)*uFogD*(1.+uRage*.5));float lo=smoothstep(uCloudY+11.,uCloudY+2.,w.y)*smoothstep(uCloudY-9.,uCloudY-2.,w.y);f=max(f,lo*.86);c=mix(c,fc*uFogK,clamp(f,0.,1.));}
   float s=max(dot(dr,uSunD),0.);c+=uSunC*mix(vec3(1.),vec3(.4,.45,.8),uRage*.7)*q.g*(.03+.42*pow(s,5.)+.10*s)*(1.-uRage*.35);
   c+=texture2D(tB,u).rgb*.17;c=aces(c*uExp);
   float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.13-uRage*.08);c=mix(c,c*c*(3.-2.*c),.32);c+=mix(vec3(.004,.006,.022),vec3(0.),smoothstep(0.,.45,l));
   c*=1.-smoothstep(.35,1.02,length(cc*vec2(1.05,1.2)))*.5;c=mix(c,vec3(.55,.02,.02),uHurt*smoothstep(.25,.75,length(cc)));
   c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`,
   {...U,...S,tC:v(null),tB:v(null),tA:v(null),uDash:v(0),uDof:v(0),uDofD:v(4),uHurt:v(0),uExp:v(1),uShock:v(new T.Vector3()),uAsp:v(1)});this.f=this.fnM.uniforms}
 size(w,h){w=Math.max(4,w|0);h=Math.max(4,h|0);if(this.w===w&&this.h===h&&this.ms===this.q.msaa)return;this.w=w;this.h=h;this.ms=this.q.msaa;this.free();
  const o={type:T.HalfFloatType,depthBuffer:false},R=(a,b,x)=>new T.WebGLRenderTarget(Math.max(1,a|0),Math.max(1,b|0),x||o);
  this.main=R(w,h,{type:T.HalfFloatType,samples:this.q.msaa,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});this.a=R(w/2,h/2);this.b=R(w/2,h/2);this.bl=[];for(let i=1;i<=6;i++)this.bl.push(R(w>>i,h>>i))}
 free(){if(this.main){this.main.depthTexture.dispose();for(const t of [this.main,this.a,this.b,...this.bl])t.dispose()}}
 pass(m,t){tri.material=m;this.rd.setRenderTarget(t);this.rd.render(sc,cam)}
 render(scene,cm){const rd=this.rd,s=this.s;rd.setRenderTarget(this.main);rd.clear();rd.render(scene,cm);this.stat=[rd.info.render.calls,rd.info.render.triangles];const ac=rd.autoClear;rd.autoClear=false;const sa=rd.shadowMap.autoUpdate;rd.shadowMap.autoUpdate=false;
  s.tDepth.value=this.main.depthTexture;s.uIP.value.copy(cm.projectionMatrixInverse);s.uCW.value.copy(cm.matrixWorld);s.uPr.value.copy(cm.projectionMatrix);s.uPx.value.set(1/this.w,1/this.h);
  const hs=this.sun.shadow.map,vo=hs?this.q.vol:0,A=this.aoM;if(A.defines.AO!==this.q.ao||A.defines.VOL!==vo){A.defines.AO=this.q.ao;A.defines.VOL=vo;A.needsUpdate=true}
  if(!this.q.ao&&!this.q.vol){if(!this.blank){this.blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);this.blank.needsUpdate=true}}else{if(hs){A.uniforms.tSh.value=hs.texture;A.uniforms.uSM.value.copy(this.sun.shadow.matrix)}this.pass(A,this.a);
  const B=this.blM.uniforms;B.t.value=this.a.texture;B.uD.value.set(2/this.w,0);this.pass(this.blM,this.b);B.t.value=this.b.texture;B.uD.value.set(0,2/this.h);this.pass(this.blM,this.a)}
  let src=this.main;const D=this.dnM.uniforms;this.bl.forEach((t,i)=>{D.t.value=src.texture;D.uPx.value.set(1/src.width,1/src.height);D.uF.value=i?0:1;this.pass(this.dnM,t);src=t});
  const P=this.upM.uniforms;for(let i=5;i>0;i--){P.t.value=this.bl[i].texture;P.uPx.value.set(1/this.bl[i].width,1/this.bl[i].height);this.pass(this.upM,this.bl[i-1])}
  const F=this.f;F.tC.value=this.main.texture;F.tB.value=this.bl[0].texture;F.tA.value=this.q.ao||this.q.vol?this.a.texture:this.blank;F.uAsp.value=this.w/this.h;this.pass(this.fnM,null);rd.autoClear=ac;rd.shadowMap.autoUpdate=sa}}
