/* 百層浮城：原創角色造型。頭、臉、頭髮、服裝、武器全部用程式建模，只沿用骨架與動作 */
import * as T from './vendor/three.js';
export const LEG=.164; // 腿加長的量（骨架綁定座標的腳底在 -LEG）
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mixN=(a,b,k)=>a+(b-a)*k;
/* 查表平滑內插 */
const curve=t=>x=>{let i=0;while(i<t.length-2&&x>t[i+1][0])i++;const [x0,y0]=t[i],[x1,y1]=t[i+1],m=(a,b)=>(b[1]-a[1])/(b[0]-a[0]),h=x1-x0,k=Math.min(1,Math.max(0,(x-x0)/h)),m0=i?(m(t[i-1],t[i])+m(t[i],t[i+1]))/2:m(t[0],t[1]),m1=i<t.length-2?(m(t[i],t[i+1])+m(t[i+1],t[i+2]))/2:m(t[i],t[i+1]),k2=k*k,k3=k2*k;return (2*k3-3*k2+1)*y0+(k3-2*k2+k)*h*m0+(-2*k3+3*k2)*y1+(k3-k2)*h*m1};
/* ---- 頭形：t=0 下巴、t=1 頭頂 ---- */
const HY=1.265,HH=.93,hW=curve([[0,.09],[.05,.175],[.14,.285],[.26,.36],[.4,.395],[.58,.4],[.74,.365],[.87,.27],[.95,.16],[1,.01]]),hF=curve([[0,.2],[.05,.25],[.14,.3],[.28,.335],[.42,.34],[.6,.355],[.75,.325],[.88,.235],[.95,.145],[1,.01]]),hB=curve([[0,.02],[.08,.07],[.16,.15],[.3,.28],[.45,.375],[.6,.41],[.75,.375],[.88,.265],[.95,.16],[1,.01]]);
const clT=t=>Math.min(1,Math.max(0,t));
function headP(az,t,o=0){const q=clT(t),c=Math.cos(az),s=Math.sin(az),k=.5+.5*c,d=mixN(hB(q),hF(q),sm(.35,.65,k)),w=hW(q),v=V(w*s,HY+HH*t,d*c);if(o){const n=V(s/(w+.05),(q-.52)*3.4,c/(d+.05)).normalize();v.addScaledVector(n,o)}return v}
const faceZ=(x,y)=>{const t=clT((y-HY)/HH),w=hW(t),q=Math.min(.98,Math.abs(x)/w);return hF(t)*Math.sqrt(1-q*q)};

/* ---- 累積器：所有零件合成一個模型。M：0 布 1 金屬 2 皮膚 3 頭髮 4 皮革 5 發光 ---- */
class Build{constructor(B,bw,low){Object.assign(this,{B,bw,low,P:[],N:[],C:[],J:[],W:[],M:[],S:[],U:[],I:[]});this.c=new T.Color()}
 add(g,o){const b=this.P.length/3,a=g.attributes,n=a.position.count,v=V(),nn=V(),m=new T.Matrix4(),c0=this.c.set(o.c||'#fff').clone(),c1=o.c2?new T.Color(o.c2):null;
  m.compose(V(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),Array.isArray(o.s)?V(...o.s):V(1,1,1).multiplyScalar(o.s||1));if(o.local!=null)m.premultiply(this.bw[this.B[o.local]]);
  const nm=new T.Matrix3().getNormalMatrix(m),bn=o.b??o.local;
  for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i);const u=a.uv?a.uv.getX(i):0,w=a.uv?a.uv.getY(i):0,l=v.clone();v.applyMatrix4(m);nn.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();this.P.push(v.x,v.y,v.z);this.N.push(nn.x,nn.y,nn.z);this.U.push(u,w);
   const k=o.sh?o.sh(v,u,w,l):1,q=c1?(o.mix?o.mix(v,u,w,l):w):0,cc=c1?c0.clone().lerp(c1,q):c0;this.C.push(cc.r*k,cc.g*k,cc.b*k);this.M.push(o.M||0);this.S.push(typeof o.sw==='function'?o.sw(v,u,w):o.sw||0);
   const ws=typeof bn==='function'?bn(v,u,w):[[bn||'chest',1]];let s=0;const t=ws.filter(x=>x[1]>.004).sort((x,y)=>y[1]-x[1]).slice(0,4);for(const x of t)s+=x[1];for(let j=0;j<4;j++){this.J.push(t[j]?this.B[t[j][0]]:0);this.W.push(t[j]?t[j][1]/s:0)}}
  if(g.index)for(const x of g.index.array)this.I.push(x+b);else for(let i=0;i<n;i++)this.I.push(i+b);g.dispose()}
 done(){const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',this.P,3);f('normal',this.N,3);f('color',this.C,3);f('uv',this.U,2);f('aM',this.M,1);f('aW',this.S,1);g.setAttribute('skinIndex',new T.BufferAttribute(Uint8Array.from(this.J),4));f('skinWeight',this.W,4);g.setIndex(this.I);return g}}

/* 依圈生成管狀面。R：[{p,a,b}]，ax：'y' 或 'x'；arc 給範圍時是開口的（外套、披風） */
function tube(R,o={}){const seg=o.seg||16,sub=o.sub||3,arc=o.arc,ex=o.e||1,rows=[];
 for(let i=0;i<R.length-1;i++)for(let k=0;k<sub;k++)rows.push(spl(R,i,k/sub));rows.push(R.at(-1));
 const P=[],U=[],I=[],n=arc?seg+1:seg,ax=o.ax||'y';
 rows.forEach((r,j)=>{for(let i=0;i<n;i++){const a=arc?arc[0]+(arc[1]-arc[0])*i/seg:i/seg*2*PI,s=Math.sin(a),c=Math.cos(a),q=ex===1?1:1/Math.pow(Math.pow(Math.abs(s),2*ex)+Math.pow(Math.abs(c),2*ex),1/(2*ex)),w=o.wob?1+o.wob(a,j/(rows.length-1)):1,x=r.a*s*q*w,z=r.b*c*q*w;if(ax==='y')P.push(r.p[0]+x,r.p[1],r.p[2]+z);else P.push(r.p[0],r.p[1]+x,r.p[2]+z);U.push(i/seg,j/(rows.length-1))}});
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<seg;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;if(ax==='y')I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d)}
 if(!arc&&o.cap!==0)for(const [j,f] of [[0,1],[rows.length-1,0]]){if(o.cap===(f?2:1))continue;const m=P.length/3,r=rows[j];P.push(...r.p);U.push(.5,j?1:0);for(let i=0;i<seg;i++){const a=j*n+i,b=j*n+(i+1)%n;I.push(...((f?1:0)^(ax==='x'?1:0)?[a,m,b]:[a,b,m]))}}
 return mk(P,U,I)}
function spl(R,i,k){const A=R[Math.max(0,i-1)],B=R[i],C=R[i+1],D=R[Math.min(R.length-1,i+2)],f=(a,b,c,d)=>.5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k);return {p:[0,1,2].map(j=>f(A.p[j],B.p[j],C.p[j],D.p[j])),a:f(A.a,B.a,C.a,D.a),b:f(A.b,B.b,C.b,D.b)}}
function mk(P,U,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
/* 一束：沿曲線的扁橢圓截面，尖端收細。out 決定扁面朝向 */
function lock(pts,o={}){const n=o.n||9,k=o.k||6,c=new T.CatmullRomCurve3(pts),P=[],U=[],I=[],cen=o.cen||V(0,1.72,0);
 for(let j=0;j<=n;j++){const s=j/n,p=c.getPoint(s),t=c.getTangent(s),ot=(o.out?o.out.clone():p.clone().sub(cen)).normalize();ot.addScaledVector(t,-ot.dot(t)).normalize();const sd=V().crossVectors(t,ot).normalize(),e=o.even?1:(s<.18?.62+.38*s/.18:1)*Math.pow(Math.max(0,1-Math.pow(s,o.tip||2.1)),.75)+.015;
  for(let i=0;i<k;i++){const a=i/k*2*PI,x=Math.cos(a)*o.w*e*.5,y=Math.sin(a)*(o.th||.05)*.5*(o.even?1:.35+.65*e);const q=p.clone().addScaledVector(sd,x).addScaledVector(ot,y-(o.cup||0)*x*x/(o.w||1));P.push(q.x,q.y,q.z);U.push(i/k,s)}}
 for(let j=0;j<n;j++)for(let i=0;i<k;i++){const a=j*k+i,b=j*k+(i+1)%k;I.push(a,b,a+k,b,b+k,a+k)}for(const j of [0,n]){const m=P.length/3,p=c.getPoint(j/n);P.push(p.x,p.y,p.z);U.push(.5,j/n);for(let i=0;i<k;i++){const a=j*k+i,b=j*k+(i+1)%k;I.push(...(j?[a,b,m]:[b,a,m]))}}return mk(P,U,I)}
/* 薄片：給左右兩條邊線 */
function sheet(f,nu,nv){const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=f(i/nu,j/nv);P.push(...p);U.push(i/nu,j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}return mk(P,U,I)}
const ball=(low,a,b)=>new T.SphereGeometry(1,low?8:a||16,low?6:b||12);

/* ---- 骨頭權重 ---- */
const wT=v=>{const y=v.y;if(y<.72){const k=sm(.46,.72,y);return [['hips',1-k],['spine',k]]}const k=sm(.72,.98,y);return [['spine',1-k],['chest',k]]};
const wA=v=>{const s=v.x>0?'_l':'_r',x=Math.abs(v.x);if(x<.33){const k=sm(.15,.27,x);return [['chest',1-k],['upperarm'+s,k]]}if(x<.6){const k=sm(.39,.52,x);return [['upperarm'+s,1-k],['lowerarm'+s,k]]}const k=sm(.68,.76,x);return [['lowerarm'+s,1-k],['hand'+s,k]]};
const wL=v=>{const s=v.x>0?'_l':'_r',y=v.y;if(y>.36){const k=1-sm(.42,.56,y);return [['hips',1-k],['upperleg'+s,k]]}if(y>.08){const k=1-sm(.12,.28,y);return [['upperleg'+s,1-k],['lowerleg'+s,k]]}const f=1-sm(-.07,.02,y),t=f*sm(.05,.13,v.z);return [['lowerleg'+s,1-f],['foot'+s,f-t],['toes'+s,t]]};
/* 裙襬：上緣跟腰，越往下越跟著腿 */
const wS=v=>{const k=(1-sm(.2,.6,v.y))*.8,x=v.x/.16,l=clT(.5+x*.5);return [['hips',1-k],['upperleg_l',k*l],['upperleg_r',k*(1-l)]]};

export const PAL={navy:'#2c3450',cream:'#e8dcc2',leather:'#7c4c2e',dark:'#3a2a26',brass:'#dba448',steel:'#b9c3d2',teal:'#49e0cf',skin:'#f3cdae',boot:'#4a3328'};
const shade=(h,k)=>{const c=new T.Color(h);const l=c.getHSL({});return '#'+new T.Color().setHSL(l.h,Math.min(1,l.s*(k<1?1.08:.92)),Math.min(.95,l.l*k)).getHexString()};

/* ---------- 頭部 ---------- */
function head(G,d){const L=G.low,sk=d.skin||PAL.skin,g=sheet((u,v)=>{const p=headP((u-.5)*2*PI,v);return [p.x,p.y,p.z]},L?18:32,L?14:26);
 G.add(g,{c:sk,M:2,b:'head',sh:v=>v.y<HY+.05?.86:1});
 G.add(tube([{p:[0,1.09,-.01],a:.1,b:.09},{p:[0,1.2,0],a:.082,b:.08},{p:[0,1.36,.02],a:.085,b:.085}],{seg:12,cap:0}),{c:sk,M:2,b:v=>{const k=sm(1.14,1.26,v.y);return [['chest',1-k],['head',k]]},sh:v=>.72+.2*sm(1.3,1.12,v.y)});
 G.add(ball(L,10,8),{c:sk,M:2,b:'head',p:[0,HY+HH*.262,hF(.262)-.004],s:[.019,.021,.016],r:[.35,0,0]});
 for(const s of [-1,1]){G.add(ball(L,12,10),{c:sk,M:2,b:'head',p:[s*.385,HY+HH*.36,-.02],s:[.035,.085,.058],r:[0,s*.35,s*-.12]});G.add(ball(L,10,8),{c:shade(sk,.8),M:2,b:'head',p:[s*.408,HY+HH*.36,-.008],s:[.016,.05,.032],r:[0,s*.35,s*-.12]})}}
/* 頭髮：先蓋一層頭皮，再疊髮束 */
function hair(G,d){const L=G.low,c=d.hair,hs=d.hs||0,dk=shade(c,.62),lt=shade(c,1.18),B={b:'head',M:3,c:dk,c2:lt,mix:(v,u,s)=>.18+.7*sm(0,.75,s)};let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const line=a=>{a=Math.abs(a);return a<.9?.76-.04*a:a<1.55?mixN(.72,.44,sm(.9,1.45,a)):mixN(.44,.13,sm(1.55,2.3,a))};
 G.add(sheet((u,v)=>{const a=(u-.5)*2*PI,p=headP(a,mixN(line(a),1,v),.022+.014*sm(0,.25,v));return [p.x,p.y,p.z]},L?18:30,L?6:10),{c:dk,M:3,b:'head',c2:c,mix:(v,u,s)=>.35+.5*s});
 const K=(a0,t0,a1,t1,o={})=>{const n=6,pts=[];for(let i=0;i<=n;i++){const s=i/n,a=mixN(a0,a1,Math.pow(s,o.ea||1)),t=mixN(t0,t1,Math.pow(s,o.et||1.25)),h=t<.34&&Math.abs(a)>1&&o.hang?.34:t,p=headP(a,h,mixN(o.o0??.03,o.o1??.045,s)+(o.bul??.035)*Math.sin(s*PI));if(h!==t)p.y=HY+HH*t;if(o.fl){const q=s*s*o.fl;p.x+=Math.sin(a)*q;p.z+=Math.cos(a)*q}pts.push(p)}
  G.add(lock(pts,{w:o.w||.17,th:o.th||.055,n:L?6:10,k:L?5:7,tip:o.tip,cup:o.cup??1.1}),{...B,...(o.B||{})})};
 const J=(p0,p1,p2,p3,o)=>G.add(lock([p0,p1,p2,p3],{n:L?6:11,k:L?5:7,w:.12,th:.07,...o}),{...B,...(o.B||{})});
 if(hs!==3){ // 瀏海：旁分，右邊大片往旁邊帶
  const F=[[.28,.985,-.72,.5,.2],[.3,.985,-.36,.53,.2],[.32,.98,-.06,.555,.17],[.34,.98,.2,.53,.15],[.42,.985,.52,.5,.18],[.5,.98,.86,.46,.18]];for(const [a0,t0,a1,t1,w] of F)K(a0,t0,a1,t1,{w,ea:.8,et:1.5,bul:.05,o1:.028,o0:.035});
  K(.2,.99,-1.02,.4,{w:.17,ea:.75,bul:.05,o1:.03});K(.5,.985,1.12,.38,{w:.17,ea:.75,bul:.05,o1:.03});
  const sl=hs===1?-.2:hs===2?.1:.2;K(.05,.99,-1.32,sl,{w:.14,ea:.6,bul:.05,o1:.04,hang:1});K(.55,.985,1.36,sl,{w:.14,ea:.6,bul:.05,o1:.04,hang:1})}
 if(hs!==3)for(const s of [-1,1])for(const [a,t1] of [[1.22,.3],[1.5,.26],[1.78,.2]])K(s*(a*.8),.95,s*a,hs===2&&a>1.4?.36:t1,{w:.2,bul:.045,o0:.03,o1:.05,et:1.1});
 if(hs===0||hs===2||hs===4){ // 側邊與後腦
  const tail=hs===2;for(const s of [-1,1])for(const [a,t1,w] of [[1.62,.2,.17],[1.95,.14,.17],[2.3,.1,.17],[2.68,.085,.17]]){if(tail)K(s*a,.12,s*2.75,.86,{w:.19,bul:.02,o0:.02,o1:.05,tip:6,th:.04});else K(s*(a*.72+.6),.97,s*a,t1+r()*.05,{w,bul:.05,o1:.045,fl:.06+r()*.05,et:1.1})}
  if(!tail){K(PI,.97,PI,.08,{w:.2,bul:.05,fl:.07});for(const [a,t0,t1] of [[2.9,.95,.36],[-2.85,.95,.4],[2.2,.96,.42],[-2.15,.96,.38],[1.6,.97,.46],[-1.55,.97,.44]])K(a*.9,t0,a,t1,{w:.19,bul:.075,o0:.05,o1:.075,fl:.05})}}
 if(hs===0){J(V(.03,2.15,.02),V(.05,2.3,.02),V(.13,2.33,.08),V(.2,2.24,.13),{w:.06,th:.04});J(V(-.02,2.15,-.03),V(-.05,2.27,-.06),V(-.13,2.29,-.09),V(-.18,2.21,-.12),{w:.06,th:.04})}
 if(hs===1){ // 長髮：一路垂到背中
  for(const [a,b2,w] of [[PI,-.52,.26],[2.72,-.5,.24],[-2.72,-.55,.24],[2.32,-.44,.22],[-2.32,-.42,.22],[1.95,-.3,.19],[-1.95,-.32,.19]]){const pts=[headP(a*.8,.985,.04),headP(a,.75,.07),headP(a,.45,.075)];for(const t of [.15,-.12,b2]){const p=headP(a,.45,.07-.03*(t<0?1:0));p.y=HY+HH*t;p.z-=.02+.05*sm(.2,-.5,t);p.x*=1-.12*sm(.1,-.5,t);pts.push(p)}G.add(lock(pts,{w,th:.075,n:L?8:14,k:L?5:7,tip:3.2,cup:.8}),{...B,b:v=>{const k=sm(1.35,.95,v.y)*.75;return [['head',1-k],['chest',k]]},sw:v=>sm(1.4,.75,v.y)*.55})}}
 if(hs===2){ // 高馬尾＋緞帶＋小鐘
  const o=V(0,2.0,-.37);G.add(new T.TorusGeometry(.075,.028,8,L?10:18),{c:d.cloak,M:0,b:'head',p:[o.x,o.y,o.z-.02],r:[1.0,0,0]});
  for(let i=0;i<9;i++){const a=(i/9-.5)*2*PI,x=Math.sin(a)*.1,q=Math.cos(a)*.06,ln=.95+r()*.28;J(V(o.x+x*.35,o.y,o.z),V(x*1.5,o.y+.1-Math.abs(x),o.z-.2+q),V(x*2.1,o.y-.34,o.z-.33+q*1.4),V(x*1.2,o.y-ln,o.z-.2+q),{w:.15,th:.09,tip:2.8,B:{sw:(v,u,s)=>s*s*.9},cen:V(0,o.y-.3,o.z-.15)})}
  /* 蝴蝶結 */
  for(const s of [-1,1]){G.add(lock([V(o.x,o.y+.05,o.z+.02),V(s*.1,o.y+.13,o.z+.03),V(s*.2,o.y+.1,o.z),V(s*.18,o.y+.0,o.z-.02),V(o.x,o.y+.03,o.z)],{w:.085,th:.02,n:12,k:6,even:1,out:V(0,.5,1)}),{c:d.cloak,b:'head'});G.add(lock([V(s*.02,o.y+.02,o.z+.03),V(s*.12,o.y-.08,o.z+.02),V(s*.19,o.y-.24,o.z-.04)],{w:.07,th:.016,n:8,k:6,tip:6,out:V(0,0,1)}),{c:d.cloak,b:'head',sw:(v,u,q)=>q*.4})}bell(G,[.09,1.93,-.47],.034,'head')}
 if(hs===3){ // 刺蝟：往上往後炸開
  for(const [a0,a1,t1,w,fl] of [[-.3,-.62,.66,.16,.05],[-.08,-.22,.62,.15,.03],[.12,.14,.64,.15,.04],[.32,.5,.66,.16,.06]])K(a0,.99,a1,t1,{w,ea:.8,bul:.09,o1:.05,fl});
  for(const s of [-1,1]){K(s*.6,.97,s*1.2,.4,{w:.15,bul:.06,o1:.03});K(s*.9,.96,s*1.45,.3,{w:.14,bul:.05,o1:.04})}
  const sp=(a,t,l,w,up=.55,bk=.35)=>{const p=headP(a,t,-.03),n=headP(a,t,1).sub(headP(a,t,0)).normalize(),D=n.clone().add(V(0,up,-bk)).normalize(),q=k=>p.clone().addScaledVector(n,l*k*.42).addScaledVector(D,l*k*.72);G.add(lock([p,q(.35).addScaledVector(n,.03),q(.68),q(1.05).add(V(0,-.02,-.03))],{w,th:w*.55,n:L?6:10,k:L?5:7,tip:1.75,cup:.5}),B)};
  for(const [a,t,l,w,u,b] of [[0,.97,.4,.26,.7,.2],[.7,.95,.38,.25,.6,.3],[-.7,.95,.4,.25,.6,.3],[1.5,.95,.42,.26],[-1.5,.95,.42,.26],[2.4,.95,.46,.27],[-2.4,.95,.46,.27],[PI,.95,.5,.28],[1.15,.84,.32,.24,.5,.5],[-1.15,.84,.32,.24,.5,.5],[1.75,.8,.38,.26,.35,.6],[-1.75,.8,.38,.26,.35,.6],[2.3,.8,.44,.28,.3,.5],[-2.3,.8,.44,.28,.3,.5],[2.85,.8,.48,.28,.35,.4],[-2.85,.8,.48,.28,.35,.4]])sp(a,t,l,w,u,b);
  for(const s of [-1,1])for(const [a0,t0,a1,t1,w,fl] of [[1.5,.8,1.62,.36,.2,.1],[1.9,.8,2.02,.3,.2,.13],[2.3,.8,2.42,.26,.21,.15],[2.75,.8,2.85,.24,.21,.16],[1.75,.62,1.8,.2,.18,.08],[2.15,.6,2.2,.12,.19,.1],[2.6,.6,2.62,.08,.19,.12]])K(s*a0,t0,s*a1,t1,{w,fl,bul:.07,o0:.05,o1:.05,tip:1.8,th:.09});K(PI,.8,PI,.22,{w:.22,fl:.17,bul:.08,th:.09});K(PI,.6,PI,.07,{w:.2,fl:.12,bul:.06,th:.09})}
 if(hs===4)for(const s of [-1,1]){G.add(ball(L),{c:c,c2:lt,mix:(v)=>sm(1.9,2.25,v.y),M:3,b:'head',p:[s*.27,2.1,-.12],s:[.135,.125,.125]});G.add(new T.TorusGeometry(.085,.022,8,16),{c:d.cloak,b:'head',p:[s*.225,2.03,-.1],r:[1.1,0,s*-.7]})}}
/* 臉：眼睛與嘴巴的貼片，貼合頭部曲面 */
export function facePatch(x0,x1,y0,y1,o,nx=14,ny=10){return sheet((u,v)=>{const x=mixN(x0,x1,u),y=mixN(y0,y1,v);return [x,y,faceZ(x,y)+o]},nx,ny)}

/* ---------- 共同元件 ---------- */
function bell(G,p,s,b,sw){const o={M:1,b,sw};G.add(new T.LatheGeometry([[0,1.15],[.28,1.08],[.42,.75],[.5,.2],[.72,-.25],[.95,-.45],[.95,-.58],[.8,-.55]].map(a=>new T.Vector2(a[0],a[1])),G.low?8:14),{...o,c:PAL.brass,p,s});G.add(ball(1),{...o,c:'#8a5a22',p:[p[0],p[1]-s*.62,p[2]],s:s*.26});G.add(new T.TorusGeometry(.3,.09,5,8),{...o,c:PAL.brass,p:[p[0],p[1]+s*1.35,p[2]],s})}
const cord=(G,pts,r,c,b,o={})=>G.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),o.closed),G.low?10:o.n||22,r,G.low?4:6,!!o.closed),{c,b,M:o.M||0,sw:o.sw});
function belt(G,y,a,b,c,h=.055){G.add(tube([{p:[0,y-h/2,0],a,b},{p:[0,y+h/2,0],a:a*.985,b:b*.985}],{seg:G.low?12:22,sub:1,cap:0,e:1.12}),{c,M:4,b:wT});G.add(new T.TorusGeometry(.032,.009,6,4),{c:PAL.brass,M:1,b:'hips',p:[0,y,b*1.005],r:[0,0,PI/4],s:[1,1,.9]})}
/* 標誌：腰側的黃銅鐘與鐘繩 */
function bellRope(G,c,x=.2,z=.1){cord(G,[[x*.35,.655,.185],[x*.8,.6,z+.09],[x*1.08,.52,z+.05],[x*1.1,.45,z+.03]],.011,'#e9d6a6','hips');bell(G,[x*1.1,.385,z+.03],.05,'hips',.12);for(const k of [-1,1])G.add(sheet((u,v)=>[x*1.1+k*.02+(u-.5)*.025,.44-v*.19,z+.05+k*.012+v*.02],1,5),{c,b:'hips',sw:(v,u,s)=>s*.35})}
function torso(G,c,o={}){const f=o.f||1;G.add(tube([{p:[0,.42,0],a:.17*f,b:.135*f},{p:[0,.53,0],a:.198*f,b:.158*f},{p:[0,.64,0],a:.172*f,b:.138*f},{p:[0,.76,.005],a:.168*f,b:.137*f},{p:[0,.9,.012],a:.196*f,b:.158*f},{p:[0,1.02,.008],a:.212*f,b:.155*f},{p:[0,1.12,0],a:.182*f,b:.125*f},{p:[0,1.18,-.005],a:.105,b:.095}],{seg:G.low?12:24,e:1.1}),{c,c2:o.c2,mix:o.mix,M:o.M||0,b:wT,sh:v=>.8+.2*sm(.45,.95,v.y)})}
function arms(G,o){for(const s of [-1,1]){const S=(x,a,b=a,y=1.107,z=0)=>({p:[s*x,y,z],a,b}),bare=o.bare===s||o.bare===2;
  G.add(tube([S(.13,.075,.07),S(.2,.088,.083),S(.28,.078),S(.38,.066),S(.455,.062,.062,1.107,-.012),S(.56,.06),S(.66,.05),S(.74,.043)],{ax:'x',seg:G.low?8:14}),{c:bare?o.skin:o.c,M:bare?2:0,b:wA,sh:v=>.88+.12*sm(1.03,1.17,v.y)});
  if(o.cuff)G.add(tube([S(.6,.072),S(.66,.078),S(.715,.074)],{ax:'x',seg:G.low?8:14,sub:2}),{c:o.cuff,M:o.cuffM||0,b:wA});
  /* 手：掌＋四指捲起＋拇指 */
  const h='hand'+(s>0?'_l':'_r'),gc=o.glove||o.skin,gm=o.glove?4:2;G.add(ball(G.low,12,10),{c:gc,M:gm,b:h,p:[s*.795,1.1,0],s:[.066,.05,.062]});G.add(ball(G.low,12,10),{c:gc,M:gm,b:h,p:[s*.858,1.072,-.004],s:[.042,.052,.06]});if(!G.low)for(let i=0;i<4;i++)G.add(ball(0,8,7),{c:gc,M:gm,b:h,p:[s*.872,1.052-Math.abs(i-1.4)*.004,-.044+i*.029],s:[.03,.036,.0165]});G.add(ball(G.low,8,7),{c:gc,M:gm,b:h,p:[s*.815,1.062,.062],s:[.036,.025,.022],r:[0,0,s*-.5]})}}
function legs(G,o){for(const s of [-1,1]){const x=s*.108,k=o.k||1,S=(y,a,b=a,z=0,dx=0)=>({p:[x+s*dx,y,z],a:a*k,b:b*k});
  G.add(tube([S(.54,.105,.12,0,-.005),S(.44,.108,.115,0,.02),S(.32,.09,.095,.004,.038),S(.2,.075,.078,.008,.052),S(.1,.07,.075,-.002,.058),S(-.02,.055,.058,-.012,.062)],{seg:G.low?8:14}),{c:o.c,M:o.M||0,b:wL,sh:v=>.78+.22*sm(.55,.2,v.y)});
  /* 靴子 */
  const X=s*.171,b=o.boot,B=(y,a,b2,z)=>({p:[X,y,z],a,b:b2}),top=o.top??.12;
  G.add(tube([B(top,.088,.09,-.004),B(top-.03,.084,.087,-.004),B((top-.08)/2,.074,.078,-.008),B(-.08,.07,.082,-.008),B(-.135,.075,.1,.012)],{seg:G.low?8:14,cap:2}),{c:b,M:4,b:wL});
  G.add(ball(G.low,14,10),{c:b,M:4,b:wL,p:[X,-.108,.07],s:[.077,.056,.118]});G.add(ball(G.low,12,8),{c:b,M:4,b:wL,p:[X,-.112,-.035],s:[.07,.052,.075]});
  G.add(tube([B(-.164,.08,.15,.035),B(-.137,.084,.156,.036)],{seg:G.low?10:16,sub:1,e:1.15}),{c:shade(b,.55),M:4,b:wL});
  if(o.trim)G.add(new T.TorusGeometry(.089,.0105,6,G.low?10:18),{c:o.trim,M:o.trim===PAL.brass?1:0,b:wL,p:[X,top,-.004],r:[PI/2,0,0]})}}
/* 有開口的外套下襬 */
function skirt(G,c,o){const [a0,a1]=o.arc||[-2.75,2.75],y1=o.y1??.14,R=[{p:[0,.665,0],a:.182,b:.15},{p:[0,.55,-.004],a:.222,b:.186},{p:[0,.38,-.012],a:.262,b:.226},{p:[0,y1,-.03],a:o.w||.312,b:(o.w||.312)*.92}],f=o.front?0:PI,ar=[a0+f,a1+f],wob=(a,v)=>Math.sin((a-f)*(o.fold||7))*.035*v*v+(o.cut?0:0);
 const g=tube(R,{seg:G.low?16:36,arc:ar,wob,sub:G.low?2:4});const mx=(v,u)=>{const e=Math.min(u,1-u);return e<.045?1:0};G.add(g,{c,b:wS,sw:(v,u,s)=>s*s*.35,sh:(v,u,s)=>(.82+.18*s)*(1-.13*Math.max(0,-Math.sin((u*(a1-a0)+a0)*(o.fold||7)))*s)});
 if(o.lin){const q=tube(R.map(r=>({...r,a:r.a-.012,b:r.b-.012})),{seg:G.low?16:30,arc:ar,wob,sub:G.low?2:3});G.add(q,{c:o.lin,b:wS,sw:(v,u,s)=>s*s*.35,sh:()=>.8})}
 if(o.trim){const n=G.low?16:44,L=[],e=R.at(-1);for(let i=0;i<=n;i++){const a=ar[0]+(ar[1]-ar[0])*i/n,w=1+wob(a,1);L.push([e.a*Math.sin(a)*w,e.p[1],e.p[2]+e.b*Math.cos(a)*w])}cord(G,L,.0105,o.trim,wS,{n:n*2,sw:.35,M:o.trim===PAL.brass?1:0});for(const a of ar){const l=[];for(let j=0;j<=8;j++){const r=spl(R,Math.min(2,Math.floor(j/8*3)),j===8?1:(j/8*3)%1),v=j/8,w=1+wob(a,v);l.push([r.a*Math.sin(a)*w,r.p[1],r.p[2]+r.b*Math.cos(a)*w])}cord(G,l,.0105,o.trim,wS,{n:16,M:o.trim===PAL.brass?1:0,sw:(v,u)=>.35*sm(.6,.14,v.y)**2})}}}
/* 披風：a0..a1 肩線角度，單肩或全披 */
function cape(G,c,o){const a0=o.a0,a1=o.a1,y1=o.y1,f=(k)=>(u,v)=>{const a=mixN(a0,a1,u)+PI,s=Math.pow(v,.8),fold=Math.sin(u*(o.folds||5)*2*PI)*.022*s,r=mixN(.2,o.w||.34,s)+fold-k,y=mixN(1.165,y1+(o.sl||0)*(u-.5),v)-.03*Math.abs(Math.sin(a))*(1-v);return [Math.sin(a)*r*1.08,y,Math.cos(a)*r*mixN(.72,.95,s)-.03-.05*s]};const nu=G.low?12:30,nv=G.low?8:18,b=v=>{const k=sm(.95,.45,v.y)*.55;return [['chest',1-k],['hips',k]]},sw=(v,u,s)=>s*s*(o.sw||1);
 G.add(sheet(f(0),nu,nv),{c,b,sw,sh:(v,u,s)=>(1.02-.2*s*.4)*(1-.2*Math.max(0,-Math.sin(u*(o.folds||5)*2*PI))*s)});G.add(sheet(f(.012),nu,nv),{c:o.lin||shade(c,.6),b,sw,sh:()=>.85});
 if(o.trim){const e=f(-.002),l=[];for(let i=0;i<=nu;i++)l.push(e(i/nu,1));cord(G,l,.011,o.trim,b,{n:nu*2,sw:o.sw||1,M:o.trim===PAL.brass?1:0})}}
/* 圍巾：脖子一圈＋兩條長尾 */
function scarf(G,c,o={}){const r=o.r||.135;G.add(tube([{p:[0,1.095,.01],a:r+.03,b:r+.02},{p:[0,1.14,.015],a:r+.05,b:r+.045},{p:[0,1.2,.01],a:r+.03,b:r+.025},{p:[0,1.225,.005],a:r-.01,b:r-.015},{p:[0,1.18,0],a:r-.03,b:r-.03}],{seg:G.low?12:24,cap:0,wob:(a)=>Math.sin(a*4+1)*.035}),{c,b:'chest',sh:(v,u,s)=>.8+.25*sm(1.1,1.2,v.y)});
 for(const [s,ln] of o.tails||[]){G.add(sheet((u,v)=>{const w=mixN(.07,.115,v);return [s*(.06+.09*v)+(u-.5)*w,1.15-v*ln,-.165-.05*Math.sin(v*2.6)-.02*Math.sin(u*PI)]},G.low?2:4,G.low?8:16),{c,c2:shade(c,.72),mix:(v,u,q)=>q>.86?1:0,b:'chest',sw:(v,u,q)=>q*1.25})}}
const plate=(G,f,c,o={})=>G.add(sheet(f,G.low?6:14,G.low?4:9),{c,M:1,b:o.b||'chest',sh:o.sh});

/* ---------- 四職業與村民的服裝 ---------- */
const OUT={
 sword(G,d){const A=d.cloak,sk=d.skin||PAL.skin;torso(G,PAL.cream,{c2:PAL.navy,mix:v=>Math.abs(v.x)>.135||v.z<0||v.y<.66?1:0});arms(G,{c:PAL.navy,cuff:PAL.steel,cuffM:1,glove:PAL.leather,skin:sk});legs(G,{c:PAL.navy,boot:PAL.boot,top:.14,trim:PAL.brass});
  skirt(G,A,{arc:[-2.35,2.35],y1:.1,lin:PAL.cream,trim:PAL.brass,w:.32});belt(G,.655,.186,.155,PAL.leather);
  /* 胸甲：中線微凸 */
  plate(G,(u,v)=>{const a=(u-.5)*2.3,y=mixN(.77,1.085-.05*Math.cos(a*1.3),v),r=mixN(.182,.226,sm(0,.6,v))-.035*sm(.7,1,v),k=1+.07*Math.pow(1-Math.abs(u-.5)*2,3);return [Math.sin(a)*r,y,Math.cos(a)*r*.8*k+.014]},PAL.steel);
  {const l=[];for(let i=0;i<=16;i++){const a=(i/16-.5)*2.3,r=.187;l.push([Math.sin(a)*r,.77,Math.cos(a)*r*.8*(1+.07*Math.pow(1-Math.abs(i/16-.5)*2,3))+.014])}cord(G,l,.011,PAL.brass,'chest',{M:1})}G.add(new T.OctahedronGeometry(.034),{c:PAL.teal,M:5,b:'chest',p:[0,.985,.206],s:[.8,1.25,.5]});G.add(new T.TorusGeometry(.036,.009,6,14),{c:PAL.brass,M:1,b:'chest',p:[0,.985,.198],s:[.95,1.35,1]});
  /* 左肩三層肩甲＋右肩小片 */
  for(let i=0;i<3;i++)G.add(new T.SphereGeometry(1,G.low?10:18,G.low?5:8,0,2*PI,0,1.35),{c:PAL.steel,M:1,b:v=>[['upperarm_l',.7],['chest',.3]],p:[.215+i*.052,1.115-i*.012,0],s:[.115-i*.012,.105-i*.012,.118-i*.01],r:[0,0,-.5-i*.22]});G.add(new T.TorusGeometry(.094,.0095,6,18),{c:PAL.brass,M:1,b:v=>[['upperarm_l',.7],['chest',.3]],p:[.33,1.085,0],r:[0,PI/2,.95]});
  cape(G,A,{a0:-1.45,a1:.75,y1:.22,w:.36,trim:PAL.brass,sl:.2,folds:4});scarf(G,A,{});bell(G,[.15,1.075,.155],.036,'chest');bellRope(G,A);kneeP(G,PAL.steel)},
 great(G,d){const A=d.cloak,sk=d.skin||PAL.skin,F='#b79c78';torso(G,'#4b3a3a',{f:1.06,c2:'#3e3a48',mix:v=>v.y<.6?1:0});arms(G,{c:'#5b4a46',bare:-1,skin:sk,glove:PAL.leather,cuff:PAL.leather,cuffM:4});legs(G,{c:'#3e3a48',boot:PAL.leather,k:1.32,top:.1,trim:'#b79c78'});
  /* 交叉衣襟與寬腰帶 */
  for(const s of [-1,1])G.add(sheet((u,v)=>{const a=mixN(s*.95,-s*.55,v)+(u-.5)*.36,y=mixN(1.12,.72,v),r=.232-.02*Math.abs(v-.4);return [Math.sin(a)*r,y,Math.cos(a)*r*.8+.012+(s>0?.008:0)]},3,G.low?5:10),{c:s>0?A:PAL.cream,b:wT});
  G.add(tube([{p:[0,.6,0],a:.2,b:.168},{p:[0,.67,0],a:.194,b:.163},{p:[0,.75,0],a:.192,b:.16}],{seg:24,cap:0,wob:(a,v)=>Math.sin(v*18)*.012}),{c:A,b:wT});cord(G,Array.from({length:12},(_,i)=>{const a=i/12*2*PI;return [Math.sin(a)*.207,.675,Math.cos(a)*.175]}),.0145,'#e9d6a6','hips',{closed:1,n:40});
  for(const [x,l] of [[-.07,.44],[.03,.36]])G.add(sheet((u,v)=>[x+(u-.5)*.085,.62-v*l,.18+.03*v],2,8),{c:A,c2:PAL.brass,mix:(v,u,q)=>q>.9?1:0,b:wS,sw:(v,u,q)=>q*q*.5});skirt(G,'#574a52',{arc:[-1.9,1.9],y1:.24,w:.31,trim:F,fold:6});
  /* 毛領 */
  const n=G.low?14:30;for(let row=0;row<2;row++)for(let i=0;i<n;i++){const a=(i+row*.5)/n*2*PI,r=.165+row*.035,p=V(Math.sin(a)*r*1.18,1.185-row*.05,Math.cos(a)*r-.01),q=p.clone().add(V(Math.sin(a)*.11,-.05-row*.03,Math.cos(a)*.1));G.add(lock([p,p.clone().lerp(q,.5).add(V(0,.03,0)),q],{w:.085,th:.05,n:4,k:5,out:V(0,1,0)}),{c:shade(F,.7),c2:shade(F,1.15),M:3,b:'chest'})}
  /* 右臂巨大護手 */
  const wr=v=>wA(v);for(const [x0,x1,a,b] of [[.5,.6,.098,.105],[.58,.68,.1,.108],[.66,.75,.1,.095]])G.add(tube([{p:[-x0,1.107,0],a,b:a},{p:[-x1,1.107,0],a:b,b}],{ax:'x',seg:G.low?8:14,sub:2,cap:0,e:1.3}),{c:PAL.steel,M:1,b:wr});for(const x of [.505,.75])G.add(new T.TorusGeometry(.1,.011,6,16),{c:PAL.brass,M:1,b:wr,p:[-x,1.107,0],r:[0,PI/2,0]});G.add(new T.SphereGeometry(1,16,8,0,2*PI,0,1.4),{c:PAL.steel,M:1,b:v=>[['upperarm_r',.7],['chest',.3]],p:[-.235,1.12,0],s:[.14,.13,.145],r:[0,0,.55]});for(let i=0;i<3;i++)G.add(new T.ConeGeometry(.022,.07,7),{c:PAL.brass,M:1,b:v=>[['upperarm_r',.7],['chest',.3]],p:[-.24-i*.045,1.255-i*.026,0],r:[0,0,.35+i*.25]});
  cape(G,A,{a0:-1.0,a1:1.0,y1:.42,w:.32,folds:4,trim:F});bellRope(G,A,.21,.11)},
 dagger(G,d){const A=d.cloak,sk=d.skin||PAL.skin,N='#2b2d3d';torso(G,N,{f:.95});arms(G,{c:N,cuff:PAL.leather,cuffM:4,glove:'#2a2430',skin:sk});legs(G,{c:N,boot:'#38303c',top:.2,trim:A,k:.94});
  for(const s of [-1,1])for(let i=0;i<3;i++)G.add(new T.TorusGeometry(.076-i*.004,.0085,5,14),{c:PAL.cream,b:wL,p:[s*(.108+.05),.25-i*.045+.05,.006],r:[PI/2+.2,0,0]});
  /* 短外套：前開、燕尾 */
  G.add(tube([{p:[0,.7,0],a:.185,b:.155},{p:[0,.82,.004],a:.186,b:.156},{p:[0,.96,.01],a:.222,b:.18},{p:[0,1.07,.004],a:.224,b:.166},{p:[0,1.15,0],a:.17,b:.13}],{seg:G.low?14:28,arc:[.42,2*PI-.42]}),{c:A,b:wT,sh:v=>.84+.16*sm(.7,1,v.y)});for(const s of [-1,1])cord(G,[[s*.078,.7,.147],[s*.077,.82,.149],[s*.092,.96,.176],[s*.093,1.07,.158],[s*.07,1.15,.122]],.0105,PAL.brass,wT,{M:1});
  for(const s of [-1,1])G.add(sheet((u,v)=>{const a=PI+s*(.12+u*.85),r=mixN(.19,.27,v),y=.71-v*(.5-.24*u);return [Math.sin(a)*r,y,Math.cos(a)*r*.86-.01]},4,G.low?6:12),{c:A,c2:shade(A,.7),mix:(v,u,q)=>q,b:wS,sw:(v,u,q)=>q*q*.7});
  belt(G,.67,.176,.146,PAL.leather);cord(G,[[-.19,.72,.09],[-.08,.86,.165],[.06,.99,.18],[.17,1.1,.1]],.0145,PAL.leather,wT,{M:4});for(let i=0;i<3;i++)G.add(new T.BoxGeometry(.045,.055,.03),{c:PAL.dark,M:4,b:'spine',p:[-.12+i*.055,.8+i*.058,.158+i*.009],r:[0,0,-.75]});G.add(new T.BoxGeometry(.085,.09,.05),{c:PAL.leather,M:4,b:'hips',p:[-.2,.58,.05],r:[0,-1.1,.05]});
  /* 放下的兜帽 */
  G.add(tube([{p:[0,1.12,-.02],a:.2,b:.17},{p:[0,1.19,-.06],a:.215,b:.2},{p:[0,1.235,-.085],a:.19,b:.185},{p:[0,1.2,-.07],a:.14,b:.14}],{seg:G.low?12:24,arc:[.85,2*PI-.85]}),{c:shade(A,.82),b:'chest'});scarf(G,A,{tails:[[-1,.92],[1,.74]]});bell(G,[0,1.075,.17],.034,'chest');bellRope(G,A,.19,.08)},
 bow(G,d){const A=d.cloak,sk=d.skin||PAL.skin;torso(G,PAL.cream,{c2:'#5a5146',mix:v=>v.y<.655?1:0});arms(G,{c:PAL.cream,cuff:PAL.leather,cuffM:4,glove:PAL.leather,skin:sk});legs(G,{c:'#5a5146',boot:PAL.leather,top:.17,trim:PAL.cream,k:.98});
  skirt(G,'#6d7a58',{arc:[-2.6,2.6],y1:.24,w:.29,trim:PAL.cream,fold:8,lin:PAL.cream});belt(G,.665,.185,.153,PAL.leather,.065);
  /* 斜肩披巾，下緣鋸齒 */
  const n=G.low?20:44,ed=u=>Math.abs(((u*11)%1)-.5)*2,cp=(k)=>(u,v)=>{const a=u*2*PI,sl=.1*Math.sin(a)+.03*Math.cos(a),low=.9-sl*1.1-ed(u)*.05,y=mixN(1.185,low,v),r=mixN(.105,.272,Math.pow(v,.62))-k;return [Math.sin(a)*r*1.24,y+.012*Math.abs(Math.sin(a)),Math.cos(a)*r*.92-.004]};const cw=v=>{const x=Math.abs(v.x),k=sm(.17,.3,x)*.6;return [['chest',1-k],['upperarm'+(v.x>0?'_l':'_r'),k]]};G.add(sheet(cp(0),n,G.low?5:10),{c:A,c2:PAL.cream,mix:(v,u,q)=>q>.78&&q<.88?1:0,b:cw,sw:(v,u,q)=>q*q*.25});G.add(sheet(cp(.012),n,5),{c:shade(A,.6),b:cw,sw:(v,u,q)=>q*q*.25});
  scarf(G,shade(A,.85),{r:.12});G.add(new T.TorusGeometry(.03,.01,6,14),{c:PAL.brass,M:1,b:'chest',p:[-.09,1.1,.15]});for(const [r0,c,l] of [[.5,'#f4efe2',.26],[.15,A,.22]])G.add(lock([V(-.1,1.11,.15),V(-.17-r0*.05,1.17,.17),V(-.24-r0*.06,1.12+l*.3,.12)],{w:.05,th:.012,n:8,k:5,out:V(0,0,1)}),{c,c2:'#3a3a44',mix:(v,u,q)=>q>.8?1:0,b:'chest',sw:.08});
  /* 箭筒 */
  const q={b:'chest',M:4};G.add(new T.CylinderGeometry(.078,.062,.52,12),{...q,c:PAL.leather,p:[.1,.93,-.22],r:[.12,0,-.5]});for(const k of [-.2,.22])G.add(new T.TorusGeometry(.076,.011,6,16),{...q,M:1,c:PAL.brass,p:[.1+Math.sin(.5)*k,.93+Math.cos(.5)*k,-.22+k*.1],r:[PI/2+.12,-.5,0]});for(let i=0;i<5;i++){const x=.225+(i%3-1)*.035,z=-.2+(i>2?.03:-.02);G.add(new T.CylinderGeometry(.006,.006,.3,5),{...q,M:0,c:'#d8bd8c',p:[x,1.17,z],r:[.12,0,-.5]});for(const t of [0,PI/2])G.add(new T.PlaneGeometry(.045,.085),{...q,M:0,c:i%2?A:'#f4efe2',p:[x+.065,1.285,z+.012],r:[.12,t,-.5]})}bellRope(G,A)},
 heal(G,d){const A=d.cloak,sk=d.skin||PAL.skin,W='#f1ead9',R=d.old?A:W;torso(G,R);legs(G,{c:'#6a6058',boot:PAL.leather,top:.08});
  G.add(tube([{p:[0,.68,0],a:.176,b:.145},{p:[0,.5,0],a:.222,b:.19},{p:[0,.24,-.004],a:.27,b:.24},{p:[0,-.03,-.01],a:.318,b:.29}],{seg:G.low?16:36,cap:0,wob:(a,v)=>Math.sin(a*9)*.03*v,sub:G.low?2:4}),{c:R,b:wS,sw:(v,u,s)=>s*s*.25,sh:(v,u,s)=>.84+.16*s-.1*Math.max(0,-Math.sin(u*2*PI*9))*s});cord(G,Array.from({length:36},(_,i)=>{const a=i/36*2*PI,w=1+Math.sin(a*9)*.03;return [Math.sin(a)*.32*w,-.03,Math.cos(a)*.292*w-.01]}),.013,d.old?PAL.brass:A,wS,{closed:1,n:90,sw:.25,M:d.old?1:0});
  /* 前襟長帶 */
  for(const s of [-1,1])G.add(sheet((u,v)=>{const y=mixN(1.16,.12,v),x=s*(mixN(.085,.075,v)+(u-.5)*.075),z=v<.45?mixN(.118,.158,sm(0,.18,v))+.012-.012*sm(.25,.45,v):mixN(.158,.262,(v-.45)/.55)+.01;return [x,y,z]},2,G.low?8:18),{c:d.old?PAL.cream:A,c2:PAL.brass,mix:(v,u,q)=>q>.9&&q<.955?1:0,b:v=>v.y>.65?wT(v):wS(v),sw:(v,u,q)=>q>.5?(q-.5)*.4:0});
  G.add(tube([{p:[0,.65,0],a:.19,b:.16},{p:[0,.72,0],a:.184,b:.155}],{seg:24,cap:0,sub:1}),{c:d.old?PAL.leather:shade(A,.7),M:d.old?4:0,b:wT});arms(G,{c:R,skin:sk});
  for(const s of [-1,1]){const f=o=>tube([{p:[s*.3,1.107,0],a:.085-o,b:.085-o},{p:[s*.45,1.1,-.01],a:.098-o,b:.1-o},{p:[s*.6,1.075,0],a:.14-o,b:.125-o},{p:[s*.7,1.05,0],a:.175-o,b:.14-o}],{ax:'x',seg:G.low?10:18,cap:0});G.add(f(0),{c:R,b:wA,sw:v=>sm(.5,.7,Math.abs(v.x))*.12});G.add(f(.01),{c:shade(A,.8),b:wA,sw:v=>sm(.5,.7,Math.abs(v.x))*.12});G.add(new T.TorusGeometry(1,.075,6,20),{c:d.old?PAL.brass:A,M:d.old?1:0,b:wA,p:[s*.7,1.05,0],s:[.14,.175,.14],r:[0,PI/2,0],sw:.12})}
  const cw=v=>{const k=sm(.17,.3,Math.abs(v.x))*.6;return [['chest',1-k],['upperarm'+(v.x>0?'_l':'_r'),k]]};G.add(tube([{p:[0,1.19,0],a:.115,b:.1},{p:[0,1.14,0],a:.21,b:.155},{p:[0,1.03,0],a:.27,b:.205}],{seg:G.low?14:28,cap:0}),{c:d.old?shade(A,.75):A,b:cw});cord(G,Array.from({length:24},(_,i)=>{const a=i/24*2*PI;return [Math.sin(a)*.272,1.03,Math.cos(a)*.207]}),.0105,PAL.brass,cw,{closed:1,n:48,M:1});bell(G,[0,1.04,.225],.036,'chest');bellRope(G,A,.2,.12)}};
function kneeP(G,c){for(const s of [-1,1])G.add(new T.SphereGeometry(1,12,8,0,2*PI,0,1.45),{c,M:1,b:'lowerleg'+(s>0?'_l':'_r'),p:[s*.162,.2,.055],s:[.066,.05,.082],r:[1.35,0,0]})}

/* ---------- 武器（手持座標：刃朝 +y，刃面朝 z） ---------- */
function blade(P,th,low){ // P：[[y,左,右]]，截面是菱形
 const V2=[],U=[],I=[];P.forEach(([y,a,b],j)=>{const m=(a+b)/2,k=(b-a)/2;V2.push(a,y,0,m-k*.35,y,th*(j===P.length-1?0:1),m+k*.35,y,th*(j===P.length-1?0:1),b,y,0,m+k*.35,y,-th*(j===P.length-1?0:1),m-k*.35,y,-th*(j===P.length-1?0:1));for(let i=0;i<6;i++)U.push(i/6,j/(P.length-1))});for(let j=0;j<P.length-1;j++)for(let i=0;i<6;i++){const a=j*6+i,b=j*6+(i+1)%6;I.push(a,a+6,b,b,a+6,b+6)}const g=mk(V2,U,I).toNonIndexed();g.computeVertexNormals();return g}
const WPN={
 sword(G){const h={local:'handslot_r'};G.add(blade([[.12,-.062,.062],[.3,-.05,.05],[.85,-.056,.056],[1.08,-.05,.05],[1.28,0,0]],.02),{...h,c:'#d5deea',M:1});G.add(new T.BoxGeometry(.02,.78,.046),{...h,c:PAL.teal,M:5,p:[0,.55,0]});
  /* 護手：展開的鐘形 */
  for(const s of [-1,1])G.add(lock([V(0,.09,0),V(s*.1,.1,0),V(s*.19,.15,0),V(s*.23,.22,0)],{w:.06,th:.055,n:8,k:6,out:V(0,0,1)}),{...h,c:PAL.brass,M:1});G.add(new T.LatheGeometry([[0,.06],[.045,.05],[.055,0],[.085,-.055],[.085,-.075],[0,-.07]].map(a=>new T.Vector2(...a)),14),{...h,c:PAL.brass,M:1,p:[0,.1,0],r:[PI,0,0]});G.add(new T.CylinderGeometry(.027,.03,.22,10),{...h,c:PAL.leather,M:4,p:[0,-.04,0]});for(let i=0;i<4;i++)G.add(new T.TorusGeometry(.03,.007,5,10),{...h,c:'#e9d6a6',p:[0,-.12+i*.05,0],r:[PI/2+.25,0,0]});G.add(ball(0,12,10),{...h,c:PAL.brass,M:1,p:[0,-.18,0],s:.045});
  /* 鐘面圓盾 */
  const s={local:'handslot_l'},dome=(r,z,k)=>new T.LatheGeometry(Array.from({length:9},(_,i)=>{const q=i/8;return new T.Vector2(r*q,z*(1-Math.pow(q,k||2)))}),G.low?16:34);G.add(dome(.36,.1),{...s,c:PAL.navy,c2:PAL.navy,M:4,p:[0,.02,.13],r:[PI/2,0,0]});G.add(new T.TorusGeometry(.36,.026,8,G.low?18:36),{...s,c:PAL.brass,M:1,p:[0,.02,.13]});G.add(new T.TorusGeometry(.235,.012,6,30),{...s,c:PAL.brass,M:1,p:[0,.02,.192]});G.add(dome(.1,.06),{...s,c:PAL.brass,M:1,p:[0,.02,.222],r:[PI/2,0,0]});for(let i=0;i<12;i++){const a=i/12*2*PI,b=i%3===0;G.add(new T.BoxGeometry(b?.022:.013,b?.07:.045,.014),{...s,c:b?PAL.teal:PAL.brass,M:b?5:1,p:[Math.sin(a)*.297,.02+Math.cos(a)*.297,.168],r:[0,0,-a]})}G.add(new T.TorusGeometry(.05,.013,6,12,PI),{...s,c:PAL.leather,M:4,p:[0,-.03,.07],r:[PI/2,0,0]})},
 great(G){const h={local:'handslot_r'};/* 時針般的巨劍，刃上三個鏤空環 */
  G.add(blade([[.2,-.1,.09],[.34,-.085,.13],[1.0,-.1,.17],[1.45,-.11,.2],[1.72,-.13,.12],[1.92,-.14,-.12]],.034),{...h,c:'#aab4c4',M:1});G.add(blade([[.36,.09,.145],[1.0,.13,.187],[1.45,.16,.218],[1.7,.12,.14]],.012),{...h,c:'#eef3fa',M:1});for(const [y,r] of [[.62,.05],[.95,.06],[1.3,.07]]){G.add(new T.TorusGeometry(r,.013,6,18),{...h,c:PAL.brass,M:1,p:[.025,y,.034]});G.add(new T.TorusGeometry(r,.013,6,18),{...h,c:PAL.brass,M:1,p:[.025,y,-.034]});for(const z of [.034,-.034])G.add(new T.CircleGeometry(r*.78,16),{...h,c:PAL.teal,M:5,p:[.025,y,z*1.02],r:[0,z<0?PI:0,0]})}
  G.add(new T.BoxGeometry(.34,.07,.09),{...h,c:PAL.brass,M:1,p:[0,.17,0]});for(const s of [-1,1])G.add(ball(0,10,8),{...h,c:PAL.brass,M:1,p:[s*.18,.17,0],s:[.045,.05,.052]});G.add(new T.CylinderGeometry(.032,.034,.52,10),{...h,c:PAL.dark,M:4,p:[0,-.11,0]});for(let i=0;i<9;i++)G.add(new T.TorusGeometry(.036,.0085,5,10),{...h,c:'#e9d6a6',p:[0,-.34+i*.055,0],r:[PI/2+.3,0,0]});G.add(new T.TorusGeometry(.05,.016,6,14),{...h,c:PAL.brass,M:1,p:[0,-.42,0]});bellL(G,h,[0,-.55,0],.055)},
 dagger(G){for(const b of ['handslot_r','handslot_l']){const h={local:b},s=b.endsWith('r')?1:-1;G.add(blade([[.08,-.045,.04],[.25,-.03,.06],[.45,-.005,.075],[.62,.045,.085],[.74,.115,.115]].map(([y,a,c])=>s>0?[y,a,c]:[y,-c,-a]),.016),{...h,c:'#cfd8e4',M:1});G.add(new T.BoxGeometry(.012,.34,.035),{...h,c:PAL.teal,M:5,p:[s*.03,.3,0],r:[0,0,-s*.12]});G.add(new T.TorusGeometry(.055,.013,6,16),{...h,c:PAL.brass,M:1,p:[0,.05,0],s:[1.3,.8,1]});G.add(new T.CylinderGeometry(.024,.027,.17,8),{...h,c:'#2a2430',M:4,p:[0,-.04,0]});G.add(new T.TorusGeometry(.032,.01,6,12),{...h,c:PAL.brass,M:1,p:[0,-.155,0]})}},
 bow(G){const h={local:'handslot_r'},A=[[0,.1,-.58],[.02,.26,-.5],[0,.46,-.44],[0,.62,-.3],[0,.74,-.26],[0,.82,-.3]];const g=(s)=>lock(A.map(([x,y,z])=>V(x,(y-.0)*s,z+.56)),{w:.05,th:.066,even:1,n:G.low?10:18,k:6,out:V(1,0,0)});for(const s of [-1,1]){G.add(g(s),{...h,c:'#8a5a34',c2:'#c58a4c',M:4});G.add(new T.TorusGeometry(.03,.011,6,12),{...h,c:PAL.brass,M:1,p:[0,s*.46,.12],r:[PI/2-s*.4,0,0]});G.add(ball(0,8,6),{...h,c:PAL.brass,M:1,p:[0,s*.82,.26],s:.028})}G.add(new T.CylinderGeometry(.034,.034,.23,10),{...h,c:PAL.leather,M:4,p:[0,0,-.03]});G.add(new T.TorusGeometry(.036,.009,5,10),{...h,c:PAL.brass,M:1,p:[0,.11,-.02],r:[PI/2,0,0]});G.add(new T.TorusGeometry(.036,.009,5,10),{...h,c:PAL.brass,M:1,p:[0,-.11,-.02],r:[PI/2,0,0]});G.add(new T.CylinderGeometry(.006,.006,1.64,4),{...h,c:PAL.teal,M:5,p:[0,0,.262]})},
 heal(G){const h={local:'handslot_r'};G.add(new T.CylinderGeometry(.026,.032,1.75,10),{...h,c:'#8a6240',M:4,p:[0,.02,0]});G.add(lock([V(0,.86,0),V(-.1,1.06,0),V(-.02,1.3,0),V(.17,1.29,0),V(.21,1.12,0)],{w:.055,th:.055,n:16,k:7,tip:5,out:V(0,0,1)}),{...h,c:'#8a6240',M:4});for(const y of [.8,.62,-.7])G.add(new T.TorusGeometry(.034,.011,6,12),{...h,c:PAL.brass,M:1,p:[0,y,0],r:[PI/2,0,0]});bellL(G,h,[.2,1.0,0],.085);G.add(ball(0,12,10),{...h,c:PAL.teal,M:5,p:[.2,.955,0],s:.04})}};
function bellL(G,h,p,s){G.add(new T.LatheGeometry([[0,1.15],[.28,1.08],[.42,.75],[.5,.2],[.72,-.25],[.95,-.45],[.95,-.58],[.8,-.55]].map(a=>new T.Vector2(...a)),14),{...h,c:PAL.brass,M:1,p,s})}
/* 村民的個人特徵 */
function extra(G,d){if(d.beard||d.old){const c=d.hair,B={b:'head',M:3,c:shade(c,.75),c2:shade(c,1.12)};for(const [x,l,w] of [[-.16,.3,.13],[-.08,.42,.15],[0,.5,.16],[.08,.42,.15],[.16,.3,.13]]){const y=HY+.1+Math.abs(x)*.55;G.add(lock([V(x,y,faceZ(x,y)-.02),V(x*1.05,y-.1,faceZ(x,y)+.055),V(x*.75,y-l*.65,.33),V(x*.35,y-l,.27)],{w,th:.08,n:9,k:7,tip:2.6}),{...B,sw:(v,u,s)=>s*s*.1})}for(const s of [-1,1])G.add(lock([V(s*.012,HY+.215,.345),V(s*.08,HY+.2,.36),V(s*.17,HY+.135,.32)],{w:.075,th:.05,n:7,k:6}),B)}
 if(d.glasses){for(const s of [-1,1])G.add(new T.TorusGeometry(.098,.0085,6,22),{c:PAL.brass,M:1,b:'head',p:[s*.15,HY+HH*.4,.355],r:[0,s*.32,0]});cord(G,[[-.056,HY+HH*.41,.376],[0,HY+HH*.425,.385],[.056,HY+HH*.41,.376]],.0075,PAL.brass,'head',{M:1})}}

export function heroGeo(d,B,bw,low){const G=new Build(B,bw,low),cls=OUT[d.cls]?d.cls:'sword';head(G,d);if(!d.old)hair(G,d);else{const o={...d,hs:0};oldHair(G,o)}OUT[cls](G,d);if(!d.nowpn)WPN[cls](G);extra(G,d);return G.done()}
/* 長者：頭頂稀疏、兩側往後梳 */
function oldHair(G,d){const c=d.hair,B={b:'head',M:3,c:shade(c,.72),c2:shade(c,1.1)};G.add(sheet((u,v)=>{const a=(u-.5)*2*PI,l=Math.abs(a)<1.1?.86:mixN(.6,.14,sm(1.1,2.2,Math.abs(a))),p=headP(a,mixN(l,1,v),.018);return [p.x,p.y,p.z]},24,6),{...B,mix:()=>.4});for(const s of [-1,1])for(const [a,t0,t1] of [[1.25,.72,.34],[1.6,.74,.22],[2.0,.72,.14],[2.45,.72,.1],[2.9,.74,.09]]){const p=[];for(let i=0;i<5;i++)p.push(headP(s*(a+.12*i/4),mixN(t0,t1,i/4),.03+.045*Math.sin(i/4*PI)+.03*i/4));G.add(lock(p,{w:.19,th:.07,n:9,k:7}),B)}for(const a of [-.5,0,.5]){G.add(lock([headP(a,.88,.03),headP(a*.8,.98,.06),headP(PI-a*1.2,.93,.07),headP(PI-a*1.2,.75,.06)],{w:.2,th:.05,n:10,k:7}),B)}}

/* ---------- 眼睛與嘴巴的貼圖 ---------- */
export const EX=['','blink','smile','sad','angry','wide'],MO=['','open','smile','sad','a2'];
const fc=new Map();
export function faceTex(d){const key=[d.eye,d.hair,d.old?1:0,d.scar?1:0].join();if(fc.has(key))return fc.get(key);
 const cw=640,ch=400,c=document.createElement('canvas');c.width=cw*2;c.height=ch*3;const g=c.getContext('2d'),H=new T.Color(d.hair),l=H.getHSL({}).l,brow=l>.6?shade(d.hair,.62):shade(d.hair,l<.12?1.4:.8),lash=l>.55?'#4a3432':'#221a22',eye=d.eye;
 EX.forEach((e,i)=>{g.save();g.beginPath();g.rect(i%2*cw,(i>>1)*ch,cw,ch);g.clip();g.translate(i%2*cw+cw/2,(i>>1)*ch+ch*.58);for(const s of [-1,1])eye1(g,s,e,eye,brow,lash,d);
  /* 腮紅 */for(const s of [-1,1]){const r=g.createRadialGradient(s*215,112,4,s*215,112,62);r.addColorStop(0,'rgba(238,110,90,.34)');r.addColorStop(1,'rgba(238,110,90,0)');g.fillStyle=r;g.beginPath();g.ellipse(s*215,112,66,40,0,0,7);g.fill()}
  if(d.scar){g.strokeStyle='rgba(150,60,60,.75)';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(118,-120);g.lineTo(176,96);g.stroke()}g.restore()});
 const m=document.createElement('canvas');m.width=1280;m.height=160;const q=m.getContext('2d');MO.forEach((e,i)=>{q.save();q.translate(i*256+128,72);q.lineCap='round';q.lineJoin='round';q.strokeStyle='#7a3230';q.lineWidth=8;q.beginPath();
  if(e==='')q.moveTo(-26,2),q.quadraticCurveTo(0,12,26,0),q.stroke();else if(e==='smile')q.moveTo(-46,-8),q.quadraticCurveTo(0,34,46,-10),q.stroke();else if(e==='sad')q.moveTo(-28,14),q.quadraticCurveTo(0,-8,28,14),q.stroke();
  else{const w=e==='open'?40:24,h=e==='open'?44:22;q.fillStyle='#6b2024';q.moveTo(-w,-10);q.quadraticCurveTo(0,-18,w,-10);q.quadraticCurveTo(w*.8,h,0,h);q.quadraticCurveTo(-w*.8,h,-w,-10);q.fill();q.save();q.clip();q.fillStyle='#e8767a';q.beginPath();q.ellipse(0,h,w*.7,h*.55,0,0,7);q.fill();q.fillStyle='#fff';q.fillRect(-w,-20,w*2,13);q.restore();q.lineWidth=6;q.stroke()}q.restore()});
 const t=x=>{const o=new T.CanvasTexture(x);o.colorSpace=T.SRGBColorSpace;o.anisotropy=8;o.generateMipmaps=true;return o},o={eyes:t(c),mouth:t(m)};fc.set(key,o);return o}
function eye1(g,s,e,col,brow,lash,d){g.save();g.scale(s,1);const cx=156,old=d.old; // 右眼鏡射
 const bw=(y,t)=>{g.strokeStyle=brow;g.lineCap='round';g.lineWidth=old?26:15;g.beginPath();g.moveTo(cx-58,y+t);g.quadraticCurveTo(cx+4,y-20-t*.3,cx+66,y+8-t*.6);g.stroke()};
 if(e==='blink'||e==='smile'||old&&e!=='wide'){g.strokeStyle=lash;g.lineCap='round';g.lineWidth=15;g.beginPath();if(e==='smile'){g.moveTo(cx-66,34);g.quadraticCurveTo(cx+2,-52,cx+70,30)}else{g.moveTo(cx-66,8);g.quadraticCurveTo(cx+2,50,cx+72,4)}g.stroke();g.lineWidth=9;g.beginPath();g.moveTo(cx+64,e==='smile'?24:10);g.lineTo(cx+88,e==='smile'?22:-2);g.stroke();bw(e==='smile'?-128:-112,e==='sad'?-14:e==='angry'?14:0);g.restore();return}
 const top=e==='wide'?-100:e==='sad'?-66:e==='angry'?-62:-86,bt=92,sh=()=>{g.beginPath();g.moveTo(cx-68,e==='angry'?-22:0);g.bezierCurveTo(cx-58,top-(e==='angry'?-6:10),cx+34,top-8,cx+72,e==='sad'?6:-22);g.bezierCurveTo(cx+76,40,cx+44,bt,cx+2,bt);g.bezierCurveTo(cx-40,bt,cx-70,54,cx-68,e==='angry'?-22:0);g.closePath()};
 g.save();sh();const w=g.createLinearGradient(0,top,0,bt);w.addColorStop(0,'#c9cddd');w.addColorStop(.35,'#fbfbff');w.addColorStop(1,'#ffffff');g.fillStyle=w;g.fill();g.clip();
 const c0=new T.Color(col),H=c0.getHSL({}),f=(li,sa=H.s)=>'#'+new T.Color().setHSL(H.h,Math.min(1,sa),Math.min(.95,li)).getHexString(),ir=g.createLinearGradient(0,-78,0,92);ir.addColorStop(0,f(H.l*.3));ir.addColorStop(.42,f(H.l*.85));ir.addColorStop(.8,f(Math.min(.8,H.l*1.6),H.s*1.1));ir.addColorStop(1,f(Math.min(.9,H.l*2),H.s));
 const iy=6,k=e==='wide'?.86:1;g.fillStyle=ir;g.beginPath();g.ellipse(cx,iy,53*k,78*k,0,0,7);g.fill();g.strokeStyle=f(H.l*.28);g.lineWidth=8;g.stroke();g.fillStyle=f(.07,H.s*.6);g.beginPath();g.ellipse(cx,iy-2,23*k,37*k,0,0,7);g.fill();
 g.globalAlpha=.5;g.fillStyle=f(Math.min(.92,H.l*2.1));g.beginPath();g.ellipse(cx,iy+50,32,17,0,0,7);g.fill();g.globalAlpha=1;
 g.save();g.translate(cx,0);g.scale(s,1);g.fillStyle='#fff';g.beginPath();g.ellipse(-20,-34,19,25,-.2,0,7);g.fill();g.beginPath();g.ellipse(23,36,9,11,0,0,7);g.fill();g.restore();
 const sd=g.createLinearGradient(0,top,0,top+62);sd.addColorStop(0,'rgba(40,20,50,.62)');sd.addColorStop(1,'rgba(40,20,50,0)');g.fillStyle=sd;g.fillRect(cx-90,top-20,190,90);g.restore();
 /* 上睫毛：粗細變化＋眼尾 */
 g.fillStyle=lash;g.beginPath();const y0=e==='angry'?-22:0,y1=e==='sad'?6:-22;g.moveTo(cx-74,y0+6);g.bezierCurveTo(cx-60,top-(e==='angry'?4:20),cx+36,top-20,cx+78,y1-6);g.lineTo(cx+98,y1-18);g.quadraticCurveTo(cx+90,y1+6,cx+72,y1+10);g.bezierCurveTo(cx+40,top+12,cx-46,top+14,cx-74,y0+6);g.fill();
 g.strokeStyle=lash;g.lineWidth=5;g.globalAlpha=.6;g.beginPath();g.moveTo(cx+62,50);g.quadraticCurveTo(cx+36,bt+2,cx,bt+1);g.quadraticCurveTo(cx-22,bt+1,cx-36,bt-9);g.stroke();g.globalAlpha=.4;g.lineWidth=4;g.beginPath();g.moveTo(cx-48,top-14);g.quadraticCurveTo(cx+14,top-36,cx+64,y1-34);g.stroke();g.globalAlpha=1;
 bw(top-48,e==='sad'?-18:e==='angry'?22:e==='wide'?-4:0);g.restore()}
