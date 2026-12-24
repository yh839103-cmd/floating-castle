// 把 KayKit（CC0）的角色與村莊模型烘成 assets/models.bin：頂點上色、共用骨架與動畫。
// 遊戲角色造型已改由 js/r3d-hero.js 建模，這裡只取骨架、動作和場景；要連素材包的角色一起輸出請設 KAYKIT_CHARS=1
// 用法：npm i @gltf-transform/core @gltf-transform/extensions pngjs
//      node build-models.mjs <Adventurers repo> <Medieval Hexagon repo> <輸出檔>
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {PNG} from 'pngjs';import fs from 'fs';
const [,,ADV,HEX,OUT]=process.argv;
const A=ADV+'/addons/kaykit_character_pack_adventures/',H=HEX+'/addons/kaykit_medieval_hexagon_pack/Assets/gltf/';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const bufs=[];let off=0;const put=ta=>{const b=Buffer.from(ta.buffer,ta.byteOffset,ta.byteLength),o=off,pad=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(pad));off+=b.length+pad;return o};
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const inv=m=>{const M=[0,1,2,3].map(r=>[0,1,2,3].map(c=>m[c*4+r]).concat([0,1,2,3].map(c=>+(c===r))));for(let i=0;i<4;i++){let p=i;for(let r=i;r<4;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];M[i]=M[i].map(v=>v/d);for(let r=0;r<4;r++)if(r!==i){const f=M[r][i];M[r]=M[r].map((v,c)=>v-f*M[i][c])}}const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(M[r][c+4]);return o};
const tp=(m,p)=>[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);
const td=(m,p)=>{const v=[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]),l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const pngs={};const tex=(prim)=>{const t=prim.getMaterial().getBaseColorTexture(),im=t.getImage(),k=t.getName()+im.length;return pngs[k]||(pngs[k]=PNG.sync.read(Buffer.from(im)))};
const out={parts:{},bones:[],clips:{}};
function part(name,list,o={}){ // list:[{prim,m,bone}]
 const P=[],N=[],C=[],J=[],W=[],I=[],Hr=[];
 for(const {prim,m,bone,jmap} of list){const g=k=>prim.getAttribute(k),pos=g('POSITION'),nor=g('NORMAL'),uv=g('TEXCOORD_0'),ji=g('JOINTS_0'),jw=g('WEIGHTS_0'),im=tex(prim),idx=prim.getIndices().getArray();
  const map=new Map(),e=[];
  const vid=i=>{if(map.has(i))return map.get(i);const n=P.length/3;map.set(i,n);const u=uv.getElement(i,[]);
   P.push(...tp(m,pos.getElement(i,[])));N.push(...td(m,nor.getElement(i,[])));
   const x=Math.min(im.width-1,Math.max(0,Math.floor((u[0]%1)*im.width))),y=Math.min(im.height-1,Math.max(0,Math.floor((u[1]%1)*im.height))),q=(y*im.width+x)*4;
   C.push(im.data[q],im.data[q+1],im.data[q+2]);Hr.push(o.head&&u[0]>.115&&u[0]<.27?1:0);
   if(bone!=null){J.push(bone,0,0,0);W.push(255,0,0,0)}else if(ji){const a=ji.getElement(i,[]),w=jw.getElement(i,[]).map(v=>Math.round(v*255));w[0]+=255-w.reduce((s,v)=>s+v,0);J.push(...a.map((v,k)=>w[k]?jmap[v]:0));W.push(...w)}
   return n};
  for(let t=0;t<idx.length;t+=3){if(o.head&&uv.getElement(idx[t],[])[0]>.35)continue;I.push(vid(idx[t]),vid(idx[t+1]),vid(idx[t+2]))}}
 const mx=Math.max(...P.map(Math.abs)),k=32767/mx,d={v:P.length/3,n:I.length,s:mx,pos:put(Int16Array.from(P,v=>Math.round(v*k))),nor:put(Int8Array.from(N,v=>Math.round(v*127))),col:put(Uint8Array.from(C)),idx:put(Uint16Array.from(I))};
 if(J.length){d.ji=put(Uint8Array.from(J));d.jw=put(Uint8Array.from(W))}if(o.head)d.hair=put(Uint8Array.from(Hr));out.parts[name]=d}

const BONES='root hips spine chest upperarm.l lowerarm.l wrist.l hand.l handslot.l upperarm.r lowerarm.r wrist.r hand.r handslot.r head upperleg.l lowerleg.l foot.l toes.l upperleg.r lowerleg.r foot.r toes.r'.split(' ');
const CLIPS='Idle Running_A Walking_A 1H_Melee_Attack_Chop 1H_Melee_Attack_Slice_Diagonal 1H_Melee_Attack_Slice_Horizontal 1H_Melee_Attack_Stab 1H_Ranged_Shoot 1H_Ranged_Aiming 2H_Melee_Idle 2H_Melee_Attack_Slice 2H_Melee_Attack_Chop Dualwield_Melee_Attack_Slice Dualwield_Melee_Attack_Chop Blocking Dodge_Forward Jump_Full_Short Death_A Spellcast_Shoot Jump_Full_Short Cheer Sit_Floor_Idle Interact'.split(' ');
const char=async(file,want)=>{const d=await io.read(A+'Characters/gltf/'+file+'.glb'),r=d.getRoot(),sk=r.listSkins()[0],J=sk.listJoints(),ib=sk.getInverseBindMatrices(),jmap=J.map(j=>BONES.indexOf(j.getName()));
 const node=n=>{const x=r.listNodes().find(a=>a.getName()===n);if(!x)throw n;return x};
 if(process.env.KAYKIT_CHARS)for(const [name,ns,o] of want)part(name,ns.map(n=>{const x=node(n),prim=x.getMesh().listPrimitives()[0];if(x.getSkin())return{prim,m:x.getWorldMatrix().slice&&[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],jmap};
  const b=x.getParentNode(),ji=J.indexOf(b);return{prim,m:mul(inv(ib.getElement(ji,[])),x.getMatrix()),bone:BONES.indexOf(b.getName())}}),o);
 return {r,J,ib}};
const K=await char('Knight',[['b_sword',['Knight_Body','Knight_ArmLeft','Knight_ArmRight','Knight_LegLeft','Knight_LegRight']],['cape_sword',['Knight_Cape']],['head0',['Knight_Head'],{head:1}],['w_sword',['1H_Sword']],['w_shield',['Round_Shield']],['w_great',['2H_Sword']]]);
await char('Barbarian',[['b_great',['Barbarian_Body','Barbarian_ArmLeft','Barbarian_ArmRight','Barbarian_LegLeft','Barbarian_LegRight']],['cape_great',['Barbarian_Cape']],['headOld',['Barbarian_Head'],{head:1}]]);
await char('Mage',[['b_heal',['Mage_Body','Mage_ArmLeft','Mage_ArmRight','Mage_LegLeft','Mage_LegRight']],['cape_heal',['Mage_Cape']],['head2',['Mage_Head'],{head:1}],['w_heal',['2H_Staff']]]);
await char('Rogue',[['b_dagger',['Rogue_Body','Rogue_ArmLeft','Rogue_ArmRight','Rogue_LegLeft','Rogue_LegRight']],['cape_dagger',['Rogue_Cape']],['head1',['Rogue_Head'],{head:1}],['w_dagger',['Knife','Knife_Offhand']]]);
for(const n of BONES){const x=K.r.listNodes().find(a=>a.getName()===n),i=K.J.indexOf(x);out.bones.push({n:n.replace('.','_'),p:BONES.indexOf(x.getParentNode()?.getName()),t:x.getTranslation(),q:x.getRotation(),i:i<0?null:K.ib.getElement(i,[]).map(v=>+v.toFixed(6))})}
for(const a of K.r.listAnimations()){if(!CLIPS.includes(a.getName()))continue;const tr=[];let dur=0;
 for(const c of a.listChannels()){const b=BONES.indexOf(c.getTargetNode().getName()),k=c.getTargetPath();if(b<0||k==='scale')continue;
  const s=c.getSampler(),T=s.getInput().getArray(),V=s.getOutput().getArray(),n=k==='rotation'?4:3;dur=Math.max(dur,T[T.length-1]);
  const keep=[0];for(let i=1;i<T.length-1;i++){const p=keep[keep.length-1];let far=0;for(let j=p+1;j<=i;j++){const f=(T[j]-T[p])/(T[i+1]-T[p]);for(let c2=0;c2<n;c2++)far=Math.max(far,Math.abs(V[j*n+c2]-(V[p*n+c2]*(1-f)+V[(i+1)*n+c2]*f)))}if(far>(n===4?.004:.003))keep.push(i)}
  if(T.length>1)keep.push(T.length-1);
  const rest=n===3?out.bones[b].t:null;if(rest&&keep.every(i=>[0,1,2].every(c2=>Math.abs(V[i*3+c2]-rest[c2])<.004)))continue;
  tr.push([b,n,keep.length,put(Float32Array.from(keep,i=>T[i])),put(n===4?Int16Array.from(keep.flatMap(i=>[0,1,2,3].map(c2=>Math.round(V[i*4+c2]*32767)))):Float32Array.from(keep.flatMap(i=>[0,1,2].map(c2=>V[i*3+c2]))))])}
 out.clips[a.getName()]={d:dur,tr}}
const hex=async(name,f)=>{const d=await io.read(H+f+'.gltf'),l=[];for(const n of d.getRoot().listNodes())if(n.getMesh())for(const prim of n.getMesh().listPrimitives())l.push({prim,m:n.getWorldMatrix()});part(name,l)};
for(const [n,f] of Object.entries({home_elder:'buildings/yellow/building_home_B_yellow',home_me:'buildings/blue/building_home_A_blue',market:'buildings/red/building_market_red',well:'buildings/blue/building_well_blue',fence:'buildings/neutral/fence_wood_straight',treeA:'decoration/nature/tree_single_A',treeB:'decoration/nature/tree_single_B',rockA:'decoration/nature/rock_single_C',rockB:'decoration/nature/rock_single_E',cloudA:'decoration/nature/cloud_big',cloudB:'decoration/nature/cloud_small',lily:'decoration/nature/waterlily_B',reed:'decoration/nature/waterplant_B',barrel:'decoration/props/barrel',crate:'decoration/props/crate_A_big',crateB:'decoration/props/crate_long_C',sack:'decoration/props/sack',lumber:'decoration/props/resource_lumber',barrow:'decoration/props/wheelbarrow',target:'decoration/props/target',tavern:'buildings/green/building_tavern_green',blacksmith:'buildings/blue/building_blacksmith_blue',guild:'buildings/red/building_church_red',hA:'buildings/red/building_home_A_red',hB:'buildings/blue/building_home_B_blue',hC:'buildings/green/building_home_B_green',hD:'buildings/yellow/building_home_A_yellow',windmill:'buildings/yellow/building_windmill_yellow',tower:'buildings/blue/building_tower_A_blue',barracks:'buildings/red/building_barracks_red'}))await hex(n,f);
let j=Buffer.from(JSON.stringify(out));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const h=Buffer.alloc(4);h.writeUInt32LE(j.length);fs.writeFileSync(OUT,Buffer.concat([h,j,...bufs]));console.log((fs.statSync(OUT).size/1024|0)+'KB',Object.keys(out.clips).length,'clips');
