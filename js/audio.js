/* 百層浮城：音效與配樂。全部即時合成，沒有外部音檔 */
let AC=null,MUS=null,NBUF=null,combatHeat=0;const BUS={};
function initAudio(){try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();audioGraph()}AC.resume&&AC.resume()}catch(e){AC=null}}
function audioGraph(){const g=(v,to)=>{const n=AC.createGain();n.gain.value=v;if(to)n.connect(to);return n};
 const lim=AC.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.18;lim.connect(AC.destination);
 BUS.master=g(1,lim);BUS.sfx=g(1,BUS.master);BUS.mus=g(1);BUS.amb=g(1,BUS.master);BUS.duck=AC.createBiquadFilter();BUS.duck.type='lowpass';BUS.duck.frequency.value=16000;BUS.mus.connect(BUS.duck).connect(BUS.master);
 /* 殘響：衰減的雜訊當脈衝響應 */
 const L=AC.sampleRate*2.2|0,ir=AC.createBuffer(2,L,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const k=i/L;y+=((Math.random()*2-1)-y)*(.75-.55*k);d[i]=y*Math.pow(1-k,3.2)}}
 const cv2=AC.createConvolver();cv2.buffer=ir;cv2.connect(g(.9,BUS.master));BUS.rev=g(1,cv2);BUS.sfxR=g(.16,BUS.rev);BUS.musR=g(.45,BUS.rev);BUS.mus.connect(BUS.musR);BUS.sfx.connect(BUS.sfxR);
 NBUF=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NBUF.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;mix(true)}
function mix(now){if(!AC)return;const q=v=>v*v,s=(n,v)=>now?n.gain.value=v:n.gain.setTargetAtTime(v,AC.currentTime,.05),hid=SET.bg&&document.hidden;s(BUS.master,hid?0:q(SET.vM)*1.5);s(BUS.mus,q(SET.vMus)*1.25);s(BUS.sfx,q(SET.vSfx)*1.7);s(BUS.amb,q(SET.vAmb)*2)}
document.addEventListener('visibilitychange',()=>mix());

/* ---- 基本發聲 ---- */
let OUT=null;const jit=k=>1+(Math.random()*2-1)*k;
function env(g,t,v,a,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function tone(f,d,o={}){const t=AC.currentTime+(o.w||0),n=AC.createOscillator(),g=AC.createGain();n.type=o.ty||'sine';n.frequency.setValueAtTime(f,t);if(o.f2)n.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+(o.sw||d));env(g,t,o.v||.1,o.a||.002,d);let k=n;if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.Q.value=o.q||.7;k.connect(l);k=l}k.connect(g).connect(OUT||BUS.sfx);n.start(t);n.stop(t+(o.a||.002)+d+.03)}
function noise(f,d,o={}){const t=AC.currentTime+(o.w||0),n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NBUF;n.loop=true;b.type=o.ty||'bandpass';b.Q.value=o.q||.8;b.frequency.setValueAtTime(f,t);if(o.f2)b.frequency.exponentialRampToValueAtTime(o.f2,t+d);env(g,t,(o.v||.1)*(o.ty?1.6:2.6),o.a||.002,d);n.connect(b).connect(g).connect(OUT||BUS.sfx);n.start(t,Math.random()*1.5);n.stop(t+(o.a||.002)+d+.03)}
/* 金屬聲：不成整數倍的泛音 */
function metal(f,d,v,w=0){[1,1.483,2.21,2.93,4.17,5.4].forEach((k,i)=>f*k<16000&&tone(f*k*jit(.004),d/(1+i*.45),{v:v/(1+i*.7),w}))}
function bell(f,d,v,w=0){tone(f,d,{v,w});tone(f*2.01,d*.6,{v:v*.35,w});tone(f*3.98,d*.25,{v:v*.16,w})}

/* ---- 具名音效 ---- */
const SND={
 swing(o){const h=o.c==='great',d=o.c==='dagger';noise((h?260:d?1500:700)*jit(.12),h?.26:d?.09:.15,{f2:h?1500:d?5200:3200,v:h?.16:d?.07:.1,a:h?.06:.02,q:1.1});if(o.fin)noise(420,.3,{f2:2600,v:.14,a:.08,q:.9})},
 bow(o){tone(190*jit(.05),.12,{f2:90,v:.16,ty:'triangle'});noise(2600,.06,{f2:900,v:.12});noise(1500,.22,{f2:4200,v:.05,a:.03,w:.02});if(o.fin)bell(1320,.4,.04)},
 hit(o){const F=o.fin,j=jit(.07),h=o.c==='great'?1.35:o.c==='dagger'?.7:1;
  tone(170*j/h,.1*h+(F?.14:0),{f2:46,v:.32*Math.min(1.2,h)+(F?.14:0)});noise(1700*j,.07*h,{f2:420,v:.3,q:.6});noise(5200*j,.035,{ty:'highpass',v:o.c==='great'?.06:.14});
  if(o.c==='sword'||o.c==='dagger')metal(2100*j,.09,.022);if(F){tone(64,.34,{f2:32,v:.42});noise(320,.24,{f2:90,v:.26,q:.5})}if(o.crit){metal(2900*j,.22,.03);noise(7000,.05,{ty:'highpass',v:.12})}},
 rock(o){tone(110*jit(.08),.1,{f2:50,v:.26});noise(900*jit(.1),.09,{f2:300,v:.3,q:1.5});metal(1500*jit(.05),.1,.03);if(o.fin){tone(58,.4,{f2:30,v:.42});noise(240,.35,{f2:80,v:.3})}},
 parry(){noise(6000,.05,{ty:'highpass',v:.2});metal(1240*jit(.02),1.1,.09);tone(90,.16,{f2:45,v:.3})},
 guard(){noise(1300,.06,{f2:600,v:.07});metal(760,.08,.02)},
 hurt(){tone(130,.2,{f2:48,v:.36});noise(700,.13,{f2:200,v:.26,q:.6});tone(330,.16,{f2:150,ty:'sawtooth',lp:900,v:.06})},
 brk(){noise(4800,.5,{f2:1100,v:.22,q:.5});for(let i=0;i<7;i++)metal(1700+Math.random()*2600,.18,.028,i*.035+Math.random()*.02);tone(72,.6,{f2:28,v:.46});bell(880,1.2,.08,.05);bell(1320,1.1,.06,.12)},
 exec0(){noise(200,.62,{f2:3800,v:.16,a:.5,q:1.2});tone(70,.7,{f2:240,v:.12,a:.55,ty:'triangle'})},
 exec(){tone(60,.95,{f2:24,v:.45});tone(130,.3,{f2:40,v:.4});noise(900,.5,{f2:120,v:.42,q:.4});noise(5200,.12,{ty:'highpass',v:.24});metal(980,1.3,.07);metal(1470,1,.045,.04)},
 slam(o){const b=o.big?1.25:1;tone(82,.4*b,{f2:28,v:.5*b});noise(420,.34*b,{f2:80,v:.36,q:.4});for(let i=0;i<5;i++)noise(700+Math.random()*900,.05,{v:.07,w:.06+Math.random()*.25,q:2})},
 perfect(){noise(3200,.55,{f2:260,v:.14,q:1.6});bell(1175,1.3,.1);bell(1760,1.2,.07,.06);tone(98,.8,{f2:49,v:.16})},
 roll(){noise(420,.24,{f2:900,v:.11,a:.05,q:.7});tone(120,.09,{f2:60,v:.1,w:.16})},
 dash(){noise(500,.3,{f2:4200,v:.2,a:.05,q:.9});tone(220,.25,{f2:760,v:.05,ty:'triangle'});metal(1760,.3,.02,.08)},
 spin(){for(let i=0;i<3;i++)noise(600,.17,{f2:2600,v:.13,a:.04,w:i*.17})},
 leap(){noise(300,.3,{f2:1300,v:.12,a:.08});tone(140,.2,{f2:260,v:.07})},
 rage(){tone(75,.9,{f2:150,v:.16,ty:'sawtooth',lp:520,a:.08});tone(113,.9,{f2:210,v:.1,ty:'sawtooth',lp:700,a:.1});noise(300,.8,{f2:900,v:.12,a:.2})},
 blink(){noise(5200,.16,{f2:700,v:.14,q:2});bell(1980,.3,.04)},
 venom(){for(let i=0;i<5;i++)tone(260+Math.random()*320,.09,{f2:560+Math.random()*300,v:.05,w:i*.06});noise(2400,.4,{f2:700,v:.05})},
 rain(){noise(3000,.5,{f2:900,v:.12,a:.1});for(let i=0;i<4;i++)noise(1600,.06,{v:.06,w:i*.07})},
 jump(){noise(600,.1,{f2:1300,v:.05});tone(180,.09,{f2:290,v:.05})},
 land(){tone(95,.09,{f2:48,v:.17});noise(500,.07,{f2:200,v:.1})},
 step(o){if(o.st){noise(1500*jit(.2),.035,{v:.045,q:1.6});tone(150*jit(.1),.04,{f2:80,v:.05})}else{noise(2600*jit(.25),.07,{f2:1300,v:.03,a:.012,q:.6});tone(90*jit(.12),.05,{f2:55,v:.045})}},
 bark(){tone(210*jit(.08),.15,{f2:120,ty:'sawtooth',lp:900,v:.13});noise(900,.12,{f2:400,v:.1,q:1.4});tone(95,.13,{v:.08,ty:'square',lp:400})},
 growl(){for(let i=0;i<8;i++)tone(78*jit(.12),.055,{ty:'sawtooth',lp:560,v:.09,w:i*.045})},
 squish(){tone(240*jit(.1),.16,{f2:90,v:.12});noise(700,.12,{f2:260,v:.1,q:3})},
 shot(){tone(620,.18,{f2:260,v:.07,ty:'triangle'});noise(1800,.12,{f2:700,v:.05})},
 poof(){noise(1200,.3,{f2:240,v:.13,q:.5});bell(1046*jit(.05),.35,.035,.03);bell(1568*jit(.05),.3,.025,.09)},
 roar(o){const b=o.rock?.62:1;for(const [f,v] of [[92,.12],[138,.08],[61,.13]])tone(f*b,1.25,{f2:f*b*.55,ty:'sawtooth',lp:o.rock?420:820,v,a:.09,q:2});noise(520*b,1.2,{f2:150*b,v:.26,a:.12,q:.7});tone(44,1.3,{f2:30,v:.2,a:.05})},
 rush(){noise(160,.7,{f2:900,v:.2,a:.15,q:.6});for(let i=0;i<5;i++)tone(68,.09,{f2:36,v:.22,w:i*.11})},
 win(){[523,659,784,1047,1319].forEach((f,i)=>{bell(f,1.6,.1,i*.13);tone(f/2,1.2,{ty:'triangle',v:.05,w:i*.13})});tone(65,1.6,{f2:62,v:.2})},
 level(){[392,523,659,784].forEach((f,i)=>bell(f,.9,.09,i*.09));noise(3000,.9,{f2:8000,v:.03,a:.3})},
 gate(){tone(55,2,{f2:52,v:.14,a:.3});noise(150,1.6,{f2:320,v:.14,a:.4});[294,440,587].forEach((f,i)=>bell(f,2,.07,.3+i*.18))},
 item(){bell(988,.35,.07);bell(1319,.5,.07,.08)},
 rare(){[988,1319,1568,1976].forEach((f,i)=>bell(f,.8,.065,i*.07))},
 coin(){metal(2350*jit(.04),.12,.022);bell(1760*jit(.03),.14,.028,.03)},
 heal(){[523,659,880].forEach((f,i)=>tone(f,.4,{v:.05,a:.03,w:i*.06}));noise(1400,.14,{f2:600,v:.05,q:3})},
 ui(){tone(1250,.035,{f2:900,v:.045});noise(4200,.018,{v:.025})},
 open(){noise(900,.14,{f2:2600,v:.04,a:.03});bell(660,.22,.035)},close(){noise(2400,.12,{f2:800,v:.035,a:.02});tone(440,.09,{f2:330,v:.03})},
 lock(){tone(1480,.05,{v:.05});tone(1976,.07,{v:.05,w:.055})},
 rumble(o){tone(o.f||60,o.d||.7,{f2:28,v:.34});noise(220,o.d||.7,{f2:70,v:.24,q:.4})}};
const lastS={};
/* o.x,o.y：世界座標，依鏡頭方向做左右聲道與距離衰減 */
function snd(n,o={}){if(!AC||!SND[n]||!SET.vSfx||AC.state==='suspended')return;const t=AC.currentTime,gap=n==='coin'?.05:n==='step'?.08:.028;if(lastS[n]!=null&&t-lastS[n]<gap&&t>=lastS[n])return;lastS[n]=t;
 try{if(o.x!=null&&p){const dx=o.x-p.x,dy=o.y-p.y,y=window.R3&&R3.active?R3.yaw:0,d=Math.hypot(dx,dy);if(d>900)return;const g=AC.createGain();g.gain.value=1/(1+Math.pow(d/330,2));let e=g;if(AC.createStereoPanner){e=AC.createStereoPanner();e.pan.value=clamp((dx*Math.cos(y)-dy*Math.sin(y))/420,-.8,.8);g.connect(e)}e.connect(BUS.sfx);OUT=g;setTimeout(()=>{try{e.disconnect()}catch(x){}},4000)}
  SND[n]({c:p&&p.cls,...o})}catch(e){}finally{OUT=null}}
/* 舊的通用提示音：改成柔和的鈴聲或低頻，不再是電子嗶聲 */
function sfx(f,d,type,vol){if(!AC||!SET.vSfx||AC.state==='suspended')return;try{const v=(vol||.04)*1.5;if(f>=250&&type!=='sawtooth')bell(f,Math.max(.12,d*1.5),v);else if(f<250){tone(f,d*1.2,{f2:f*.45,v:v*3});if(type==='sawtooth')noise(f*4,d,{f2:f,v:v*1.6,q:.5})}else{tone(f,d,{f2:f*.5,ty:'triangle',v:v*1.2});noise(f*3,d*.7,{f2:f,v:v*.9})}}catch(e){}}

/* ---- 配樂：每個場景一首原創曲子，提前排程 ---- */
/* ch 和弦（音階級數）、m 旋律（[級數,拍長]，null 休止），級數以 0 為主音 */
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],PHR=[0,1,3,5,7,8,10],_=null;
const SONGS={
 village:{bpm:82,root:60,sc:MAJ,ch:[0,4,5,3,0,2,3,4],arp:[0,2,4,7,4,2],lead:'flute',m:[[4,1.5],[5,.5],[4,1],[2,1],[1,2],[_,1],[1,1],[2,1.5],[4,.5],[5,1],[7,1],[4,3],[_,1],[7,1.5],[6,.5],[5,1],[4,1],[5,2],[2,2],[3,1.5],[2,.5],[1,1],[0,1],[1,3],[_,1]],bass:1},
 town:{bpm:104,root:62,sc:MAJ,ch:[0,3,0,4,5,3,1,4],arp:[0,4,2,4,7,4,2,4],lead:'pluck',m:[[7,.5],[7,.5],[8,1],[7,.5],[5,.5],[4,1],[5,.5],[4,.5],[3,1],[2,2],[4,.5],[4,.5],[5,1],[4,.5],[2,.5],[1,1],[2,.5],[1,.5],[0,1],[1,2],[9,1],[8,.5],[7,.5],[5,2],[7,1],[5,.5],[4,.5],[3,2],[1,1],[2,1],[3,1],[5,1],[4,2],[_,2]],bass:1,shk:1},
 field:{bpm:88,root:57,sc:DOR,ch:[0,6,3,0,5,6,0,4],arp:[0,4,7,9,7,4],lead:'flute',m:[[7,2],[8,1],[9,1],[6,3],[_,1],[5,1],[7,1],[8,2],[7,3],[_,1],[9,1.5],[8,.5],[7,1],[5,1],[6,2],[8,2],[7,1],[4,1],[2,2],[4,3],[_,1]],bass:1,drum:.5},
 gale:{bpm:76,root:50,sc:MIN,ch:[0,5,2,6,0,3,5,4],arp:[0,4,7,11,9,7],lead:'flute',m:[[_,1],[7,1],[9,2],[8,1.5],[7,.5],[5,2],[_,1],[9,1],[11,2],[10,1],[8,1],[6,2],[_,1],[7,1],[9,1],[11,1],[10,1.5],[9,.5],[7,2],[5,1],[7,1],[9,2],[8,3],[_,1]],bass:1,drum:.7,choir:1},
 mire:{bpm:70,root:52,sc:DOR,ch:[0,3,0,6,5,3,4,0],arp:[0,4,8,7,11,7,4,2],lead:'pluck',m:[[_,2],[7,1.5],[8,.5],[9,3],[_,1],[7,1],[5,1],[8,2],[6,3],[_,1],[4,1],[7,1],[9,1.5],[10,.5],[11,2],[8,2],[7,1],[5,1],[4,3],[_,1]],bass:1,drum:.45,choir:1},
 ink:{bpm:66,root:52,sc:PHR,ch:[0,1,0,5,3,1,6,0],arp:[0,2,4,8,4,2],lead:'pluck',m:[[7,2],[8,2],[7,1],[4,3],[9,2],[8,1],[5,1],[7,4],[5,2],[3,2],[8,1],[7,3],[6,2],[1,2],[0,4]],choir:1},
 boss:{bpm:142,root:48,sc:MIN,ch:[0,0,5,6,0,3,5,4],arp:[0,0,7,0,8,0,7,4],lead:'brass',m:[[7,1.5],[8,.5],[9,2],[8,1],[7,1],[4,2],[9,1.5],[10,.5],[11,2],[10,1],[8,1],[6,2],[7,.5],[7,.5],[9,1],[11,2],[10,1.5],[9,.5],[8,2],[9,1],[8,1],[7,1],[5,1],[6,4]],bass:2,taiko:1,choir:1}};
const hz=m=>440*Math.pow(2,(m-69)/12),deg=(s,n)=>s.root+12*Math.floor(n/7)+s.sc[((n%7)+7)%7];
function mo(f,t,d,o){const n=AC.createOscillator(),g=AC.createGain();n.type=o.ty||'triangle';n.frequency.value=f;if(o.det)n.detune.value=o.det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v,t+(o.a||.01));if(o.hold){g.gain.setValueAtTime(o.v,t+Math.max(o.a||.01,d-.08));g.gain.linearRampToValueAtTime(.0001,t+d+(o.r||.15))}else g.gain.exponentialRampToValueAtTime(.0001,t+d);let k=n;if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.Q.value=o.q||.5;if(o.lp2)l.frequency.linearRampToValueAtTime(o.lp2,t+d);k.connect(l);k=l}
 if(o.vib){const v=AC.createOscillator(),vg=AC.createGain();v.frequency.value=5.2;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.006,t+Math.min(.5,d*.6));v.connect(vg).connect(n.frequency);v.start(t);v.stop(t+d+.4)}
 k.connect(g).connect(MUS.g);n.start(t);n.stop(t+d+(o.r||.15)+.05)}
function mn(t,f,d,v,ty){const n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NBUF;b.type=ty||'bandpass';b.frequency.value=f;b.Q.value=.8;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(b).connect(g).connect(MUS.g);n.start(t,Math.random()*1.5);n.stop(t+d+.02)}
function drum(t,f,d,v){const n=AC.createOscillator(),g=AC.createGain();n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(f*.42,t+d*.7);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(g).connect(MUS.g);n.start(t);n.stop(t+d+.02);mn(t,f*6,.05,v*.35)}
const INS={flute:(f,t,d)=>{mo(f,t,d,{ty:'sine',v:.15,a:.06,hold:1,r:.22,vib:1});mo(f*2,t,d,{ty:'sine',v:.03,a:.08,hold:1,r:.18});mn(t,f*3,.09,.018)},pluck:(f,t,d)=>{mo(f,t,Math.max(.9,d*1.2),{ty:'triangle',v:.17,lp:3200,lp2:700});mo(f*2,t,.4,{ty:'sine',v:.05})},brass:(f,t,d)=>{for(const x of [-7,7])mo(f,t,d*.92,{ty:'sawtooth',v:.055,a:.04,hold:1,det:x,lp:900,lp2:1900,r:.12})}};
/* 排一個半拍（八分音符） */
function songStep(M,i,t){const s=M.s,b=60/s.bpm,e=b/2,bar=Math.floor(i/8),k=i%8,c=s.ch[bar%s.ch.length],B=M.kind==='boss',hot=B||combatHeat>0,rep=Math.floor(bar/8);
 if(k===0){for(const [j,n] of [0,2,4].entries())for(const x of [-6,6])mo(hz(deg(s,c+n)),t,b*4,{ty:'sawtooth',v:B?.016:.02,a:B?.15:.7,hold:1,r:.6,det:x,lp:B?1100:720+(j*90)});
  if(s.choir)for(const n of [0,4])mo(hz(deg(s,c+n)+12),t,b*4,{ty:'triangle',v:.022,a:.8,hold:1,r:.8,vib:1})}
 if(s.bass){const on=s.bass===2?true:k===0||k===4||(k===7&&bar%2);if(on)mo(hz(deg(s,c)-12),t,s.bass===2?e*.9:b*1.5,{ty:s.bass===2?'sawtooth':'triangle',v:s.bass===2?.09:.15,lp:s.bass===2?420:600})}
 {const a=s.arp[i%s.arp.length];if(B||rep%2||k%2===0||bar%4>1)mo(hz(deg(s,c+a)+(B?0:12)),t,B?.2:1.1,{ty:B?'sawtooth':'triangle',v:(B?.045:.055)*(k===0?1.25:.85+Math.random()*.2),lp:B?1500:2600,lp2:B?500:900})}
 if(B){if([0,3,6].includes(k))drum(t,k===0?88:74,.42,k===0?.5:.34);if(k===4)mn(t,1800,.16,.13);mn(t,7500,.035,k%2?.03:.05,'highpass');if(M.ph2&&k%2)drum(t,120,.2,.24)}
 else{if(s.drum&&(k===0||(k===5&&bar%2)))drum(t,66,.6,.22*s.drum);if(s.shk)mn(t,6500,.05,k%2?.018:.035,'highpass');if(hot){if(k===0||k===3||k===6)drum(t,k===0?82:70,.36,.3);mn(t,7000,.03,.025,'highpass');if(k===4)mn(t,1700,.12,.06)}}
 /* 旋律：第一輪留白，之後每兩輪換八度 */
 while(M.li<s.m.length&&M.lt<=i%M.len+.001){let [n,d]=s.m[M.li++];/* 強拍落在和弦音上 */if(n!=null&&M.lt%4===0&&d>=1){const c2=s.ch[Math.floor((i-i%M.len+M.lt)/8)%s.ch.length],ok=x=>[0,2,4].includes((((x-c2)%7)+7)%7);if(!ok(n))n=ok(n-1)?n-1:n+1}if(n!=null&&(rep>0||B||bar%8>3))INS[s.lead](hz(deg(s,n)+(B?12:s.root<56?12:0)),t+(M.lt-i%M.len)*e,d*b);M.lt+=d*2}
 if((i+1)%M.len===0){M.li=0;M.lt=0}}
function music(kind){if(!AC)return;if(kind==='field'&&WD&&WD.fi>0)kind=WD.fi===2?'mire':'gale';if(MUS&&MUS.kind===kind)return;stopMusic();const s=SONGS[kind];if(!s)return;
 try{const g=AC.createGain(),t=AC.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(kind==='boss'?.8:.72,t+(kind==='boss'?.4:2));g.connect(BUS.mus);MUS={kind,g,s,i:0,t:t+.12,li:0,lt:0,len:s.m.reduce((a,n)=>a+n[1]*2,0)};MUS.id=setInterval(()=>musicTick(.35),110);musicTick(.35)}catch(e){MUS=null}}
function musicTick(ahead){const M=MUS;if(!M||!AC)return;if(M.t<AC.currentTime-.3)M.t=AC.currentTime+.05;M.ph2=!!(S&&S.boss&&S.boss.ph===2);while(M.t<AC.currentTime+ahead){if(SET.vMus)try{songStep(M,M.i,M.t)}catch(e){}else if((M.i+1)%M.len===0){M.li=0;M.lt=0}M.i++;M.t+=30/M.s.bpm}}
function stopMusic(){if(!MUS)return;clearInterval(MUS.id);const g=MUS.g,t=AC.currentTime;MUS=null;try{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.0001,t,.35);setTimeout(()=>{try{g.disconnect()}catch(e){}},2600)}catch(e){}}
/* 每幀：腳步聲、戰鬥熱度、慢動作時把音樂悶住 */
const stp={x:0,y:0,d:0,s:null,g:9};
function audioTick(dt){if(!AC||!S)return;const f=S.mode==='play'&&S.slow>0?420:S.mode==='dead'?500:optOpen||menuOpen||hubOpen||mapOpen?2600:16000;if(BUS.f!==f){BUS.f=f;BUS.duck.frequency.setTargetAtTime(f,AC.currentTime,f<1000?.05:.3)}
 if(S.mode!=='play')return;if(stp.s!==S){stp.s=S;stp.x=p.x;stp.y=p.y;stp.d=0}
 let hot=false;for(const e of S.foes)if(e.st!=='roam'&&e.tgt===p&&dist(p,e)<420){hot=true;break}combatHeat=hot?4:Math.max(0,combatHeat-dt);
 const d=Math.hypot(p.x-stp.x,p.y-stp.y);stp.x=p.x;stp.y=p.y;if(d>60||p.act||p.jz>0)return;stp.d+=d;if(stp.d>52){stp.d=0;snd('step',{st:!!(WD.house||WD.kind==='town'&&!WD.village||S.sealed)})}}
