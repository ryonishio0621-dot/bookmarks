import * as THREE from 'three';
import { TEX, mulberry } from './core.js?v=67625f23';

/* ===== UMAの かくれ場所 =====
   エリアごとに 3しゅるい。たんけんの たびに どれかが えらばれる（seed）。
   正かいが つづくと ガサガサ ゆれる（userData.level 0〜3）。前（カメラがわ）は +z */
export const HIDES={
 mori:['bush','stump','log'],mizu:['reeds','searock','boat'],yuki:['kamakura','drift','ice'],are:['boulders','well','deadtree'],
 mitsu:['leaves','rafflesia','roots'],sora:['cloud','nest','cairn'],sabaku:['cactus','sandrock','jars'],machi:['boxes','bins','vending']};
const DS=THREE.DoubleSide;
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:o.r??.9,metalness:o.m??0,flatShading:o.flat!==false,emissive:new THREE.Color(o.e||'#000000'),emissiveIntensity:o.ei??1,transparent:o.op!=null,opacity:o.op??1,side:o.ds?DS:THREE.FrontSide});
/* ちょう点を ずらして 手づくりの 形に（同じ 場所の 点は 同じだけ ずらす） */
function jit(g,a,r){const P=g.attributes.position,seen=new Map();for(let i=0;i<P.count;i++){const k=P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3);let d=seen.get(k);if(!d){d=[(r()-.5)*a,(r()-.5)*a,(r()-.5)*a];seen.set(k,d)}P.setXYZ(i,P.getX(i)+d[0],P.getY(i)+d[1],P.getZ(i)+d[2])}g.computeVertexNormals();return g}
function put(grp,geo,m,p=[0,0,0],rot=[0,0,0],sc=1){const me=new THREE.Mesh(geo,m);me.position.set(p[0],p[1],p[2]);me.rotation.set(rot[0],rot[1],rot[2]);if(Array.isArray(sc))me.scale.set(sc[0],sc[1],sc[2]);else me.scale.setScalar(sc);me.castShadow=true;me.receiveShadow=true;grp.add(me);return me}
const rockG=(r,a=.22)=>jit(new THREE.IcosahedronGeometry(1,1),a,r);
const leafM=(c)=>new THREE.MeshStandardMaterial({color:c,map:TEX.leaf(),alphaMap:TEX.leaf(),alphaTest:.5,side:DS,roughness:.85});
const grassM=(c)=>new THREE.MeshStandardMaterial({color:c,map:TEX.grassA(),alphaMap:TEX.grassA(),alphaTest:.4,side:DS,roughness:.9});
/* はっぱの かたまり（1まいずつ ゆれる） lobes=[[x,y,z,rx,ry,rz],…] */
function leafBall(grp,r,anim,lobes,n,o={}){const size=o.size||.42;const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(size,size),leafM(o.col||'#5aa860'),n);const lc=new THREE.Color();const base=[];const Mx=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(1,1,1),ax=new THREE.Vector3(1,0,0),q2=new THREE.Quaternion();
 for(let i=0;i<n;i++){const L=lobes[i%lobes.length];const a=r()*Math.PI*2,e=(r()-.3)*Math.PI;const R=1.0+r()*.3;const d=new THREE.Vector3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));p.set(L[0]+d.x*L[3]*R,Math.max(.05,L[1]+d.y*L[4]*R),L[2]+d.z*L[5]*R);q.setFromUnitVectors(new THREE.Vector3(0,0,1),d);q.multiply(q2.setFromAxisAngle(new THREE.Vector3(0,0,1),r()*6.28));base.push([p.clone(),q.clone()]);Mx.compose(p,q,s);im.setMatrixAt(i,Mx);lc.setHSL((o.h??.32)+r()*(o.hv??.05),o.s??.5,(o.l??.24)+r()*(o.lv??.2));im.setColorAt(i,lc)}
 if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;grp.add(im);
 anim.push((t,amp,f)=>{for(let i=0;i<n;i++){const b=base[i];q.copy(b[1]).multiply(q2.setFromAxisAngle(ax,Math.sin(t*f+i*.7)*amp*1.5));p.copy(b[0]);p.x+=Math.sin(t*f*1.1+i)*amp*.45;Mx.compose(p,q,s);im.setMatrixAt(i,Mx)}im.instanceMatrix.needsUpdate=true});return im}
/* 大きな はっぱ（そとへ たれる） */
function frond(grp,len,w,col,yaw,tilt,p=[0,0,0],bend=1.1){const g=new THREE.PlaneGeometry(w,len,1,6);g.translate(0,len/2,0);const P=g.attributes.position,bd=Math.max(.05,bend);for(let i=0;i<P.count;i++){const a=P.getY(i)/len*bd;P.setY(i,len*Math.sin(a)/bd);P.setZ(i,len*(1-Math.cos(a))/bd)}g.computeVertexNormals();const pv=new THREE.Group();const m=new THREE.Mesh(g,leafM(col));m.rotation.x=tilt;m.castShadow=true;pv.add(m);pv.rotation.y=yaw;pv.position.set(p[0],p[1],p[2]);grp.add(pv);return pv}
function tuft(grp,r,n,col,R,h=.5){for(let i=0;i<n;i++){const a=r()*6.28,d=R*(.6+r()*.5);const m=new THREE.Mesh(new THREE.PlaneGeometry(h*.9,h),grassM(col));m.position.set(Math.cos(a)*d,h*.48,Math.sin(a)*d);m.rotation.y=r()*3.14;grp.add(m)}}
function mushroom(grp,p,s,cap='#e5484d'){put(grp,new THREE.CylinderGeometry(.04,.055,.16,7),mat('#fff5e0',{flat:false}),[p[0],p[1]+.08*s,p[2]],[0,0,0],s);put(grp,new THREE.SphereGeometry(.14,10,6,0,Math.PI*2,0,Math.PI/2),mat(cap,{flat:false,r:.6}),[p[0],p[1]+.15*s,p[2]],[0,0,0],s)}
let vendTex=null;function vendingTex(){if(vendTex)return vendTex;const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.fillStyle='#f4f8ff';g.fillRect(0,0,256,384);g.fillStyle='#d8423a';g.fillRect(0,0,256,34);g.fillStyle='#fff';for(let i=0;i<5;i++)g.fillRect(20+i*46,12,30,10);
 const cols=['#e5484d','#3a8ae0','#3fae5a','#f0a020','#8a5ad0','#f4f4f4','#2a2a30','#40c0c0'];for(let row=0;row<3;row++){g.fillStyle='#dfe8f4';g.fillRect(14,48+row*70,228,58);for(let i=0;i<6;i++){g.fillStyle=cols[(i+row*3)%cols.length];g.fillRect(24+i*36,54+row*70,22,38);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(27+i*36,58+row*70,5,26);g.fillStyle=i%3?'#3a8ae0':'#e5484d';g.fillRect(27+i*36,96+row*70,16,6)}}
 g.fillStyle='#2a2a30';g.fillRect(40,300,176,50);g.fillStyle='#6a6a72';g.fillRect(196,262,30,26);g.fillStyle='#ffd34d';g.fillRect(202,268,18,5);vendTex=new THREE.CanvasTexture(c);vendTex.colorSpace=THREE.SRGBColorSpace;return vendTex}

const B={
 /* ---------- 森 ---------- */
 bush(g,r,anim){put(g,new THREE.SphereGeometry(.6,12,9),mat('#1e4a26',{flat:false}),[-.42,.5,.05],[0,0,0],[1,.85,.95]);put(g,new THREE.SphereGeometry(.64,12,9),mat('#1e4a26',{flat:false}),[.4,.55,-.05],[0,0,0],[1,.9,.95]);put(g,new THREE.SphereGeometry(.5,12,9),mat('#22522a',{flat:false}),[0,.85,.1]);
  leafBall(g,r,anim,[[-.42,.5,.05,.66,.56,.62],[.4,.55,-.05,.7,.62,.64],[0,.85,.1,.56,.52,.54]],250);
  const fc=['#e5484d','#ffd45a','#ff9ac8'][Math.floor(r()*3)];for(let i=0;i<11;i++){const a=r()*6.28,e=r()*1.2;put(g,new THREE.SphereGeometry(.05,8,6),mat(fc,{flat:false,r:.5}),[Math.cos(a)*Math.cos(e)*.95,.55+Math.sin(e)*.62,Math.sin(a)*Math.cos(e)*.72+.08])}
  mushroom(g,[.95,0,.5],.8);mushroom(g,[1.1,0,.3],.55);tuft(g,r,6,'#4f9a47',1.1,.45)},
 stump(g,r,anim){const bark=mat('#6b4a2e'),wood=mat('#c49a62');put(g,jit(new THREE.CylinderGeometry(.62,.9,1.05,10,3,true),.08,r),mat('#6b4a2e',{ds:1}),[0,.52,0]);put(g,new THREE.CylinderGeometry(.6,.6,.02,10),mat('#1a120c'),[0,.92,0]);put(g,new THREE.TorusGeometry(.6,.1,5,10),wood,[0,1.03,0],[Math.PI/2,0,0]);
  for(let i=0;i<7;i++){const a=i/7*6.28+r()*.4;put(g,new THREE.ConeGeometry(.1,.25+r()*.3,5),bark,[Math.cos(a)*.6,1.15+r()*.1,Math.sin(a)*.6],[0,0,(r()-.5)*.3])}
  for(let i=0;i<6;i++){const a=i/6*6.28+r()*.5;put(g,new THREE.ConeGeometry(.2,.8,6),bark,[Math.cos(a)*1.0,.12,Math.sin(a)*1.0],[Math.sin(a)*1.25,0,-Math.cos(a)*1.25])}
  for(const[x,y,z,s]of[[.3,1.06,.45,.32],[-.5,.75,.52,.26],[.62,.45,-.4,.3],[-.2,1.08,-.5,.24]])put(g,new THREE.SphereGeometry(1,8,6),mat('#5a9a44',{r:1}),[x,y,z],[0,0,0],[s,s*.4,s]);
  mushroom(g,[.95,0,.55],1.0);mushroom(g,[1.15,0,.3],.7,'#f0a030');mushroom(g,[-.95,0,.6],.8);put(g,new THREE.SphereGeometry(.2,8,5,0,6.28,0,1.57),mat('#e8d0a0'),[.74,.5,.36],[0,0,-1.2],[1,.4,1]);
  for(let i=0;i<7;i++){const a=i/7*6.28+r();frond(g,.75,.3,i%2?'#3f8a3a':'#5aa84a',a,.5,[Math.cos(a+1.57)*-.0+Math.sin(a)*.95,.02,Math.cos(a)*.95],1.3)}},
 log(g,r,anim){const L=new THREE.Group();g.add(L);L.rotation.y=.25;put(L,jit(new THREE.CylinderGeometry(.58,.64,2.4,11,3,true),.07,r),mat('#6b4a2e',{ds:1}),[0,.6,0],[0,0,Math.PI/2]);
  for(const sx of[1,-1]){put(L,new THREE.TorusGeometry(.56,.09,5,11),mat('#c49a62'),[sx*1.2,.6,0],[0,Math.PI/2,0]);put(L,new THREE.CircleGeometry(.5,11),mat('#150e09',{ds:1}),[sx*1.14,.6,0],[0,Math.PI/2,0])}
  put(L,new THREE.CylinderGeometry(.11,.15,.5,6),mat('#6b4a2e'),[.3,1.25,.1],[.3,0,-.3]);
  for(const[x,y,z,s]of[[-.5,1.16,.1,.4],[.5,1.14,-.1,.34],[0,1.0,.42,.3],[-.9,1.05,.2,.24]])put(L,new THREE.SphereGeometry(1,8,6),mat('#5a9a44',{r:1}),[x,y,z],[0,0,0],[s,s*.35,s*.8]);
  mushroom(L,[-.2,1.18,.05],.9);mushroom(L,[.05,1.16,.2],.6);mushroom(L,[.75,1.12,.05],.75,'#f0a030');
  for(let i=0;i<8;i++){const a=r()*6.28;frond(g,.7,.28,i%2?'#3f8a3a':'#5aa84a',a,.55,[Math.sin(a)*1.05,.02,Math.cos(a)*.8],1.3)}tuft(g,r,6,'#4f9a47',1.2,.4)},
 /* ---------- みずうみと 海 ---------- */
 reeds(g,r,anim){put(g,new THREE.SphereGeometry(1,12,8),mat('#b8a878',{r:1}),[0,-.02,0],[0,0,0],[1.0,.16,.65]);const stalks=[];
  for(let i=0;i<38;i++){const a=r()*6.28,d=Math.sqrt(r());const x=Math.cos(a)*d*.85,z=Math.sin(a)*d*.5,h=1.1+r()*.9;const pv=new THREE.Group();pv.position.set(x,0,z);pv.rotation.set((r()-.5)*.16,0,(r()-.5)*.22);const gg=new THREE.CylinderGeometry(.016,.03,h,5);gg.translate(0,h/2,0);put(pv,gg,mat(i%3?'#7a9a3a':'#9ab04a'));
   if(i%3===0)put(pv,new THREE.CapsuleGeometry(.055,.2,3,7),mat('#6a4226',{flat:false}),[0,h-.08,0]);g.add(pv);stalks.push([pv,pv.rotation.z,r()*6])}
  for(let i=0;i<12;i++){const a=r()*6.28;frond(g,1.1+r()*.5,.12,'#8ab04a',a,.2,[Math.sin(a)*.55,0,Math.cos(a)*.35],.7)}
  for(const[x,z,s]of[[1.05,.55,.3],[-1.0,.7,.24],[.5,.95,.2]]){put(g,new THREE.CircleGeometry(s,12,.3,5.7),mat('#3f8a4a',{ds:1,flat:false}),[x,.03,z],[-Math.PI/2,0,r()*6]);}
  put(g,new THREE.SphereGeometry(.09,8,6),mat('#ff9ac8',{flat:false}),[1.05,.09,.55],[0,0,0],[1,.7,1]);
  const rings=[];for(let i=0;i<2;i++){const m=put(g,new THREE.RingGeometry(.9,.96,28),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,side:DS,depthWrite:false}),[0,.025,.15],[-Math.PI/2,0,0]);m.castShadow=false;rings.push(m)}
  anim.push((t,amp,f)=>{for(const[pv,z0,ph]of stalks)pv.rotation.z=z0+Math.sin(t*f+ph)*amp*1.6;rings.forEach((m,i)=>{const u=((t*.35+i*.5)%1);m.scale.setScalar(.9+u*.9);m.material.opacity=.5*(1-u)})})},
 searock(g,r,anim){const wet=mat('#5a6a72',{r:.45});for(const[x,y,z,s,sy]of[[-.3,.42,0,.72,.75],[.55,.3,.2,.5,.7],[.1,.2,.62,.36,.6],[-.85,.2,.45,.34,.6],[.3,.85,-.1,.36,.7]])put(g,rockG(r),wet,[x,y,z],[r(),r()*6,r()],[s,s*sy,s*.9]);
  const weeds=[];for(let i=0;i<9;i++){const a=r()*6.28;const pv=frond(g,.7+r()*.5,.16,i%2?'#2f7a4a':'#4a9a5a',a,.1,[Math.sin(a)*.7,.05,Math.cos(a)*.55],.5);weeds.push([pv,r()*6])}
  const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*6.28,rr=i%2?.07:.17;star[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr)}put(g,new THREE.ExtrudeGeometry(star,{depth:.04,bevelEnabled:false}),mat('#f08a3a',{flat:false}),[.2,.78,.4],[-1.0,.3,.2]);
  put(g,new THREE.ConeGeometry(.12,.3,8),mat('#f4c8c0',{flat:false}),[1.0,.1,.6],[1.57,0,.6]);put(g,new THREE.SphereGeometry(.11,8,6),mat('#f8e8e0',{flat:false}),[-1.05,.07,.8],[0,0,0],[1,.5,1.2]);
  for(let i=0;i<8;i++)put(g,new THREE.ConeGeometry(.035,.05,5),mat('#e8e8e0'),[-.3+(r()-.5)*.9,.6+r()*.4,.45+r()*.2]);
  anim.push((t,amp,f)=>{for(const[pv,ph]of weeds)pv.rotation.z=Math.sin(t*1.2+ph)*.12+Math.sin(t*f+ph)*amp})},
 boat(g,r,anim){const L=new THREE.Group();g.add(L);L.rotation.y=.3;L.rotation.z=.06;const hull=new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2);put(L,hull,mat('#8a5a32',{ds:1}),[0,.02,0],[0,0,0],[1.35,.78,.62]);put(L,new THREE.SphereGeometry(1,14,4,0,Math.PI*2,Math.PI*.36,Math.PI*.14),mat(['#3a7ab0','#c8423a','#3a9a6a'][Math.floor(r()*3)],{ds:1}),[0,.02,0],[0,0,0],[1.37,.79,.635]);
  put(L,new THREE.BoxGeometry(2.5,.07,.08),mat('#6a4424'),[0,.79,0]);for(const x of[-.7,0,.7])put(L,new THREE.TorusGeometry(.6*Math.sqrt(1-(x/1.35)**2),.03,5,12,Math.PI),mat('#6a4424'),[x,.03,0],[0,Math.PI/2,0],[1,1.26,1]);
  put(g,new THREE.CylinderGeometry(.03,.03,1.9,6),mat('#c8a468'),[.75,.62,.72],[.2,0,1.05]);put(g,new THREE.BoxGeometry(.2,.5,.03),mat('#c8a468'),[1.5,.18,.9],[.2,0,1.05]);
  put(g,new THREE.TorusGeometry(.26,.085,8,16),mat('#f4f4f0',{flat:false}),[-1.0,.3,.66],[.5,.5,0]);for(let i=0;i<4;i++)put(g,new THREE.TorusGeometry(.26,.088,8,5,.5),mat('#e5484d',{flat:false}),[-1.0,.3,.66],[.5,.5,i*1.57]);
  put(g,new THREE.TorusGeometry(.16,.035,6,12),mat('#b89a6a'),[.2,.04,.95],[1.57,0,0]);put(g,new THREE.TorusGeometry(.12,.035,6,12),mat('#b89a6a'),[.2,.09,.95],[1.57,0,0]);tuft(g,r,5,'#8ab04a',1.5,.45)},
 /* ---------- 雪山 ---------- */
 kamakura(g,r,anim){const snow=mat('#f6faff',{flat:false,r:.6});put(g,jit(new THREE.SphereGeometry(1,16,9,0,Math.PI*2,0,Math.PI/2),.03,r),snow,[0,0,0],[0,0,0],[1.12,1.12,1.05]);
  put(g,new THREE.TorusGeometry(.46,.15,8,14,Math.PI),snow,[0,0,1.02],[0,0,0],[1,1.15,1.6]);put(g,new THREE.CircleGeometry(.46,14,0,Math.PI),new THREE.MeshBasicMaterial({color:'#2a1c14'}),[0,0,1.12],[0,0,0],[1,1.15,1]);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#ffb060',transparent:true,opacity:.55,depthWrite:false}));glow.scale.set(.8,.6,1);glow.position.set(0,.2,1.14);g.add(glow);
  for(const[x,z,s]of[[1.2,.5,.3],[-1.25,.3,.36],[.9,-.8,.3],[-.8,.9,.22]])put(g,new THREE.SphereGeometry(1,10,7),snow,[x,.05,z],[0,0,0],[s,s*.6,s]);
  /* 雪うさぎ */const rb=new THREE.Group();put(rb,new THREE.SphereGeometry(.17,10,8),snow,[0,.11,0],[0,0,0],[1.3,.85,1]);for(const s of[1,-1]){put(rb,new THREE.SphereGeometry(.022,6,5),mat('#d8283a',{flat:false}),[.17,.15,s*.07]);const lf=put(rb,new THREE.PlaneGeometry(.09,.2),leafM('#3f8a3a'),[.05,.24,s*.07],[-.4*s,0,-.7]);lf.castShadow=false}rb.position.set(1.15,.02,1.0);rb.rotation.y=-1.0;g.add(rb);
  anim.push((t)=>{glow.material.opacity=.45+.12*Math.sin(t*3)})},
 drift(g,r,anim){const snow=mat('#f6faff',{flat:false,r:.6});for(const[x,y,z,sx,sy,sz]of[[-.35,.3,0,.85,.62,.7],[.55,.25,.1,.7,.5,.6],[.1,.55,-.1,.6,.55,.55],[-.95,.1,.45,.4,.25,.36]])put(g,jit(new THREE.SphereGeometry(1,12,8),.04,r),snow,[x,y,z],[0,0,0],[sx,sy,sz]);
  for(let i=0;i<5;i++){const a=-.9+i*.45+r()*.2;const c=put(g,jit(new THREE.ConeGeometry(.22,.7,7),.04,r),mat('#245230'),[Math.sin(a)*.75,.75+r()*.25,Math.cos(a)*.3-.25],[(r()-.5)*.5,0,-Math.sin(a)*.5]);put(g,new THREE.ConeGeometry(.16,.24,7),snow,[c.position.x,c.position.y+.28,c.position.z],[c.rotation.x,0,c.rotation.z])}
  for(let i=0;i<9;i++){const a=r()*1.4-.2;put(g,new THREE.SphereGeometry(.045,7,5),mat('#d8283a',{flat:false,r:.4}),[.75+Math.cos(a)*.25*r(),.55+r()*.3,.45+r()*.2])}for(let i=0;i<3;i++)frond(g,.4,.16,'#2f6a3e',.6+i*.5,.6,[.72,.5,.42],1.0);
  put(g,rockG(r),mat('#8a96a4'),[1.25,.15,-.2],[0,r()*6,0],[.4,.34,.36]);put(g,new THREE.SphereGeometry(1,8,6,0,6.28,0,1.57),snow,[1.25,.36,-.2],[0,0,0],[.36,.18,.32])},
 ice(g,r,anim){const snow=mat('#f6faff',{flat:false,r:.6});put(g,new THREE.SphereGeometry(1,12,8),snow,[0,0,0],[0,0,0],[1.15,.24,.85]);
  const im=()=>new THREE.MeshPhysicalMaterial({color:'#cfeeff',roughness:.1,metalness:0,clearcoat:1,transparent:true,opacity:.84,flatShading:true,emissive:new THREE.Color('#3a8ad8'),emissiveIntensity:.2});
  for(const[x,z,h,rd,tx,tz]of[[0,0,1.5,.3,0,0],[-.5,.1,1.1,.24,.1,.35],[.5,-.05,1.2,.25,.05,-.35],[.15,.45,.8,.2,.4,-.1],[-.2,-.4,.9,.2,-.4,.1],[.85,.35,.6,.16,.3,-.6],[-.9,.3,.7,.17,.25,.6]]){const pv=new THREE.Group();pv.position.set(x,.05,z);pv.rotation.set(tx,r()*1,tz);const c=new THREE.CylinderGeometry(rd*.8,rd,h,6);c.translate(0,h/2,0);put(pv,c,im());put(pv,new THREE.ConeGeometry(rd*.8,rd*1.3,6),im(),[0,h+rd*.65,0]);g.add(pv)}
  const N=14,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=(r()-.5)*1.8;pos[i*3+1]=.3+r()*1.4;pos[i*3+2]=(r()-.5)*1.0+.2}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({size:.16,map:TEX.spark(),color:'#ffffff',transparent:true,depthWrite:false});g.add(new THREE.Points(pg,pm));anim.push(t=>{pm.size=.12+.07*Math.sin(t*4)})},
 /* ---------- 夜の あれち ---------- */
 boulders(g,r,anim){const rk=mat('#5a5262');for(const[x,y,z,s,sy]of[[-.4,.5,0,.8,.8],[.6,.36,.15,.58,.75],[.05,.24,.7,.4,.6],[-1.0,.22,.5,.36,.6],[.25,1.0,-.1,.4,.7],[1.15,.16,-.3,.3,.55]])put(g,rockG(r,.26),rk,[x,y,z],[r(),r()*6,r()],[s,s*sy,s*.9]);
  tuft(g,r,7,'#8a7a5a',1.2,.5);const lights=[];for(const[x,z,s]of[[1.0,.75,1],[1.2,.5,.7],[-.75,.95,.8],[-.2,1.05,.55]]){put(g,new THREE.CylinderGeometry(.03,.04,.14,6),mat('#d8e8f0',{flat:false}),[x,.07*s,z],[0,0,0],s);const c=put(g,new THREE.SphereGeometry(.12,9,6,0,6.28,0,1.57),mat('#6af0e0',{flat:false,e:'#3ae0d0',ei:1.4}),[x,.13*s,z],[0,0,0],s);lights.push(c)}
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#6af0e0',transparent:true,opacity:.4,depthWrite:false}));sp.scale.setScalar(1.3);sp.position.set(1.05,.2,.65);g.add(sp);anim.push(t=>{const k=1.2+.5*Math.sin(t*2.2);for(const c of lights)c.material.emissiveIntensity=k;sp.material.opacity=.28+.14*Math.sin(t*2.2)})},
 well(g,r,anim){const st=()=>mat(['#6a6470','#5a5462','#746e7a'][Math.floor(r()*3)]);for(let row=0;row<3;row++)for(let i=0;i<10;i++){const a=(i+row*.5)/10*6.28;put(g,jit(new THREE.BoxGeometry(.44,.26,.26),.05,r),st(),[Math.cos(a)*.74,.13+row*.25,Math.sin(a)*.74],[0,-a+1.57,0])}
  put(g,new THREE.CircleGeometry(.62,14),new THREE.MeshBasicMaterial({color:'#07060c'}),[0,.72,0],[-1.57,0,0]);const wd=mat('#5a4030');for(const s of[1,-1])put(g,new THREE.BoxGeometry(.1,1.5,.1),wd,[s*.78,.95,0]);put(g,new THREE.CylinderGeometry(.05,.05,1.7,6),wd,[0,1.5,0],[0,0,1.57]);
  for(const s of[1,-1])put(g,new THREE.BoxGeometry(1.9,.05,.62),mat('#3a2c24'),[0,1.86,s*.24],[s*.62,0,0]);put(g,new THREE.CylinderGeometry(.012,.012,.55,4),mat('#b89a6a'),[.1,1.22,0]);put(g,new THREE.CylinderGeometry(.13,.1,.2,8),wd,[.1,.9,0]);
  tuft(g,r,7,'#6a6a4a',1.25,.5);put(g,new THREE.SphereGeometry(1,8,6),mat('#4a6a3a',{r:1}),[-.6,.74,.5],[0,0,0],[.2,.08,.16])},
 deadtree(g,r,anim){const bk=mat('#3e3436');put(g,jit(new THREE.CylinderGeometry(.5,.8,1.5,9,4,true),.1,r),mat('#3e3436',{ds:1}),[0,.75,0]);for(let i=0;i<7;i++){const a=i/7*6.28+r()*.4;put(g,new THREE.ConeGeometry(.12,.3+r()*.5,5),bk,[Math.cos(a)*.48,1.6+r()*.15,Math.sin(a)*.48],[0,0,(r()-.5)*.4])}
  put(g,new THREE.CircleGeometry(.3,12),new THREE.MeshBasicMaterial({color:'#08060a'}),[0,.72,.67],[-.2,0,0],[.8,1.3,1]);
  for(let i=0;i<6;i++){const a=i/6*6.28+r()*.5;put(g,new THREE.ConeGeometry(.2,.9,6),bk,[Math.cos(a)*.95,.12,Math.sin(a)*.95],[Math.sin(a)*1.25,0,-Math.cos(a)*1.25])}
  const br=(p,rot,l)=>{const c=new THREE.CylinderGeometry(.03,.09,l,6);c.translate(0,l/2,0);return put(g,c,bk,p,rot)};br([.4,1.2,0],[0,0,-1.0],1.0);br([1.2,1.72,0],[.3,0,-.2],.5);br([-.4,1.3,.1],[.2,0,.9],.8);br([-1.02,1.78,.25],[0,0,-.3],.4);
  /* カラス */const cw=new THREE.Group();const bl=mat('#15131a',{flat:false,r:.5});put(cw,new THREE.SphereGeometry(.12,9,7),bl,[0,.1,0],[0,0,0],[1.4,1,1]);put(cw,new THREE.SphereGeometry(.075,8,6),bl,[.14,.2,0]);put(cw,new THREE.ConeGeometry(.03,.1,6),mat('#3a3a40',{flat:false}),[.24,.2,0],[0,0,-1.57]);put(cw,new THREE.ConeGeometry(.06,.2,5),bl,[-.2,.08,0],[0,0,1.3]);put(cw,new THREE.SphereGeometry(.014,5,4),new THREE.MeshBasicMaterial({color:'#ffe080'}),[.19,.22,.045]);cw.position.set(1.12,2.2,.0);cw.rotation.y=.9;g.add(cw);
  anim.push((t,amp)=>{cw.rotation.z=Math.sin(t*1.3)*.08;cw.position.y=2.2+Math.abs(Math.sin(t*6))*amp*.8});tuft(g,r,5,'#6a6a4a',1.3,.45)},
 /* ---------- ジャングル ---------- */
 leaves(g,r,anim){const fr=[];for(let i=0;i<11;i++){const a=i/11*6.28+r()*.3;const big=i%2;fr.push([frond(g,big?2.0:1.5,big?.9:.72,['#1f7a30','#2f9a3c','#15601f'][i%3],a,big?.25:.55,[Math.sin(a)*.12,0,Math.cos(a)*.12],big?1.25:1.5),r()*6])}
  put(g,new THREE.CylinderGeometry(.04,.055,1.6,6),mat('#3f8a3a'),[.05,.8,.1],[.1,0,-.1]);for(let i=0;i<6;i++)put(g,new THREE.ConeGeometry(.11,.36,5),mat(i%2?'#ff7a2a':'#e5283a'),[.14+(i%2?.14:-.12),1.15+i*.15,.14],[0,0,i%2?-1.0:1.0]);
  for(const[x,z]of[[.9,.7],[-.85,.8]]){put(g,new THREE.SphereGeometry(.07,7,5),mat('#ff9ac8',{flat:false}),[x,.3,z]);for(let k=0;k<5;k++){const a=k/5*6.28;put(g,new THREE.SphereGeometry(.06,6,4),mat('#fff0f8',{flat:false}),[x+Math.cos(a)*.1,.3,z+Math.sin(a)*.1],[0,0,0],[1,.4,1])}}
  anim.push((t,amp,f)=>{for(const[pv,ph]of fr)pv.rotation.z=Math.sin(t*f+ph)*amp*1.2})},
 rafflesia(g,r,anim){const red=mat('#c8402a',{flat:false,r:.7});for(let i=0;i<5;i++){const a=i/5*6.28+.3;const pt=put(g,jit(new THREE.SphereGeometry(1,10,6),.05,r),red,[Math.cos(a)*.72,.2,Math.sin(a)*.72],[Math.sin(a)*.25,-a,Math.cos(a)*-.25],[.52,.13,.44]);for(let k=0;k<6;k++)put(g,new THREE.SphereGeometry(.05+r()*.03,6,4),mat('#f8d0b0',{flat:false}),[pt.position.x+(r()-.5)*.6,.33,pt.position.z+(r()-.5)*.5],[0,0,0],[1,.3,1])}
  put(g,new THREE.TorusGeometry(.36,.17,8,16),mat('#a8301e',{flat:false}),[0,.3,0],[1.57,0,0]);put(g,new THREE.CylinderGeometry(.3,.3,.05,14),mat('#3a0e0a'),[0,.26,0]);for(let i=0;i<9;i++){const a=i/9*6.28;put(g,new THREE.ConeGeometry(.03,.12,5),mat('#e8a080'),[Math.cos(a)*.14,.32,Math.sin(a)*.14])}
  const fr=[];for(let i=0;i<7;i++){const a=-1.9+i*.63+r()*.2;fr.push([frond(g,1.5+r()*.3,.65,i%2?'#2f8a3c':'#45a84a',a+3.14,.2,[Math.sin(a+3.14)*.55,0,Math.cos(a+3.14)*.55-.2],1.2),r()*6])}
  const N=7,fl=[];for(let i=0;i<N;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#3a3a2a',transparent:true,opacity:.7,depthWrite:false}));sp.scale.setScalar(.05);g.add(sp);fl.push([sp,r()*6,.3+r()*.4])}
  anim.push((t,amp,f)=>{for(const[pv,ph]of fr)pv.rotation.z=Math.sin(t*f+ph)*amp*1.2;for(const[sp,ph,rr]of fl)sp.position.set(Math.cos(t*2.2+ph)*rr,.6+Math.sin(t*3+ph)*.2,Math.sin(t*2.6+ph)*rr)})},
 roots(g,r,anim){const bk=mat('#6a5038');const top=new THREE.Vector3(0,1.25,0);put(g,rockG(r,.2),bk,[0,1.3,0],[0,0,0],[.42,.3,.4]);
  for(let i=0;i<8;i++){const a=i/8*6.28+r()*.3,d=.95+r()*.3;const cv=new THREE.CatmullRomCurve3([top.clone(),new THREE.Vector3(Math.cos(a)*d*.5,1.15,Math.sin(a)*d*.5),new THREE.Vector3(Math.cos(a)*d*.95,.55,Math.sin(a)*d*.95),new THREE.Vector3(Math.cos(a)*d*1.15,-.05,Math.sin(a)*d*1.15)]);put(g,new THREE.TubeGeometry(cv,8,.075+r()*.04,6),bk)}
  const vines=[];for(let i=0;i<7;i++){const a=r()*6.28,d=.3+r()*.5,l=.5+r()*.6;const pv=new THREE.Group();pv.position.set(Math.cos(a)*d,1.2,Math.sin(a)*d);const c=new THREE.CylinderGeometry(.012,.012,l,4);c.translate(0,-l/2,0);put(pv,c,mat('#4a7a2a'));for(let k=0;k<3;k++){const lf=put(pv,new THREE.PlaneGeometry(.16,.2),leafM('#45a84a'),[0,-l*(.3+k*.3),0],[0,r()*6,.6]);lf.castShadow=false}g.add(pv);vines.push([pv,r()*6])}
  for(const[x,y,z,s]of[[.3,1.45,.2,.3],[-.5,.9,.6,.24],[.7,.6,.65,.22]])put(g,new THREE.SphereGeometry(1,8,6),mat('#4a8a3a',{r:1}),[x,y,z],[0,0,0],[s,s*.4,s]);
  for(const[x,y,z]of[[.55,1.0,.6],[-.3,1.38,.35]]){for(let k=0;k<5;k++){const a=k/5*6.28;put(g,new THREE.SphereGeometry(.07,6,4),mat('#f09ad8',{flat:false}),[x+Math.cos(a)*.08,y+Math.sin(a)*.08,z],[0,0,0],[1,1,.4])}put(g,new THREE.SphereGeometry(.04,6,4),mat('#ffd45a',{flat:false}),[x,y,z+.03])}
  for(let i=0;i<6;i++){const a=r()*6.28;frond(g,.8,.34,'#2f8a3c',a,.5,[Math.sin(a)*1.25,.02,Math.cos(a)*1.1],1.3)}
  anim.push((t,amp,f)=>{for(const[pv,ph]of vines){pv.rotation.z=Math.sin(t*1.1+ph)*.06+Math.sin(t*f+ph)*amp;pv.rotation.x=Math.sin(t*.9+ph)*.05}})},
 /* ---------- 空（がけの 上） ---------- */
 cloud(g,r,anim){const cm=()=>new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,emissive:new THREE.Color('#9ab8e0'),emissiveIntensity:.28});const puffs=[];
  for(const[x,y,z,s]of[[0,.62,0,.68],[-.62,.48,.1,.52],[.64,.5,.05,.56],[-.25,.9,-.05,.46],[.3,.95,.05,.42],[-1.05,.34,.15,.36],[1.1,.36,.1,.38],[.1,.42,.5,.42],[-.5,.36,.45,.34],[.6,.34,.45,.32]]){const m=put(g,new THREE.SphereGeometry(1,14,10),cm(),[x,y,z],[0,0,0],[s,s*.82,s*.8]);m.castShadow=false;puffs.push([m,s,r()*6])}
  for(const[x,z,s]of[[-1.45,.5,.5],[1.5,.4,.44]]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#ffffff',transparent:true,opacity:.7,depthWrite:false}));sp.scale.set(s*2.2,s*1.2,1);sp.position.set(x,.3,z);g.add(sp)}
  anim.push((t,amp)=>{for(const[m,s,ph]of puffs){const k=1+Math.sin(t*1.3+ph)*.04+Math.sin(t*7+ph)*amp*.5;m.scale.set(s*k,s*.82*k,s*.8*k)}g.position.y=.12+Math.sin(t*.9)*.05})},
 nest(g,r,anim){const tw=()=>mat(['#7a5a36','#8a6a42','#5a4028'][Math.floor(r()*3)]);put(g,jit(new THREE.TorusGeometry(.78,.3,6,14),.08,r),mat('#6a4c2c'),[0,.3,0],[1.57,0,0]);put(g,new THREE.CylinderGeometry(.6,.5,.12,12),mat('#4a3420'),[0,.2,0]);
  for(let i=0;i<46;i++){const a=r()*6.28,d=.5+r()*.5,l=.5+r()*.6;put(g,new THREE.CylinderGeometry(.018,.022,l,4),tw(),[Math.cos(a)*d,.2+r()*.42,Math.sin(a)*d],[(r()-.5)*1.2,r()*3,1.57+(r()-.5)*.9])}
  const ec=['#bfe0f0','#f4ecd8','#c8e8c8'][Math.floor(r()*3)];for(const[x,z,ry]of[[-.2,.05,.2],[.22,.1,-.3],[.02,-.24,.1]]){const e=put(g,new THREE.SphereGeometry(.2,12,10),mat(ec,{flat:false,r:.5}),[x,.46,z],[.15,ry,.1],[1,1.3,1]);for(let k=0;k<6;k++)put(g,new THREE.SphereGeometry(.022,5,4),mat('#8a6a4a',{flat:false}),[x+(r()-.5)*.26,.4+r()*.26,z+.15+r()*.05])}
  const fe=[];for(const[x,z,rot]of[[.8,.4,-.5],[-.85,.3,.6],[.5,-.7,-.2]]){const m=put(g,new THREE.PlaneGeometry(.18,.6),leafM('#f8f8ff'),[x,.75,z],[.1,r()*3,rot]);fe.push(m)}
  anim.push((t,amp,f)=>{fe.forEach((m,i)=>{m.rotation.x=.1+Math.sin(t*1.5+i)*.12+Math.sin(t*f+i)*amp})});tuft(g,r,5,'#9fb86a',1.35,.4)},
 cairn(g,r,anim){const rk=()=>mat(['#8a8580','#9a948c','#787470'][Math.floor(r()*3)]);for(const[x,y,z,s,sy]of[[-.55,.34,0,.62,.7],[.6,.3,.1,.55,.7],[0,.25,.6,.4,.6]])put(g,rockG(r),rk(),[x,y,z],[r(),r()*6,r()],[s,s*sy,s*.9]);
  let y=.66;for(let i=0;i<6;i++){const s=.44-i*.055;put(g,rockG(r,.18),rk(),[(r()-.5)*.08,y,(r()-.5)*.08],[0,r()*6,0],[s,.1,s*.9]);y+=.18}put(g,rockG(r,.2),rk(),[0,y+.02,0],[0,0,0],[.11,.13,.11]);
  for(let i=0;i<14;i++){const a=r()*6.28,d=1.0+r()*.4;const c=['#ffd45a','#b88af0','#ffffff','#ff9ac8'][i%4];put(g,new THREE.CylinderGeometry(.008,.008,.16,4),mat('#5a8a3a'),[Math.cos(a)*d,.08,Math.sin(a)*d]);put(g,new THREE.SphereGeometry(.045,6,5),mat(c,{flat:false}),[Math.cos(a)*d,.17,Math.sin(a)*d],[0,0,0],[1,.6,1])}
  tuft(g,r,6,'#9fb86a',1.2,.4)},
 /* ---------- さばく ---------- */
 cactus(g,r,anim){const gr=mat('#3f8a4a'),g2=mat('#4a9a52');const arm=(x,y,sg,h)=>{put(g,new THREE.CylinderGeometry(.11,.12,.4,8),gr,[x+sg*.26,y,0],[0,0,1.57]);put(g,new THREE.CylinderGeometry(.11,.12,h,8),gr,[x+sg*.46,y+h/2,0]);put(g,new THREE.SphereGeometry(.11,8,6),gr,[x+sg*.46,y+h,0])};
  put(g,new THREE.CylinderGeometry(.2,.23,1.6,10),gr,[-.15,.8,-.1]);put(g,new THREE.SphereGeometry(.2,10,7),gr,[-.15,1.6,-.1]);arm(-.15,.8,1,.55);arm(-.15,1.05,-1,.4);
  const fc=['#ff7ab0','#ffd45a','#ff8a3a'][Math.floor(r()*3)];const fl=(x,y,z,s=1)=>{for(let k=0;k<6;k++){const a=k/6*6.28;put(g,new THREE.SphereGeometry(.055*s,6,4),mat(fc,{flat:false}),[x+Math.cos(a)*.07*s,y,z+Math.sin(a)*.07*s],[0,0,0],[1,.5,1])}put(g,new THREE.SphereGeometry(.04*s,6,4),mat('#fff2a0',{flat:false}),[x,y+.02,z])};fl(-.15,1.8,-.1);
  for(const[x,z,s]of[[.7,.35,.42],[-.85,.5,.34],[.3,.75,.26]]){put(g,new THREE.SphereGeometry(1,9,7),g2,[x,s*.8,z],[0,0,0],[s,s*.95,s]);fl(x,s*1.72,z,s*2)}
  put(g,rockG(r),mat('#b98a5a'),[1.25,.14,-.2],[0,r()*6,0],[.3,.24,.28]);put(g,rockG(r),mat('#c99a66'),[-1.2,.1,-.1],[0,r()*6,0],[.22,.18,.2]);tuft(g,r,5,'#c9b06a',1.3,.4)},
 sandrock(g,r,anim){const s1=mat('#c99a5e'),s2=mat('#b07e48');put(g,rockG(r,.2),s1,[-.7,.62,0],[0,r()*6,0],[.42,.72,.42]);put(g,rockG(r,.2),s2,[.7,.56,0],[0,r()*6,0],[.4,.66,.4]);put(g,rockG(r,.16),s1,[0,1.24,0],[0,0,.05],[1.2,.24,.5]);put(g,rockG(r,.16),s2,[.1,1.46,0],[0,.4,0],[.7,.14,.4]);put(g,rockG(r),s2,[-1.3,.18,.5],[0,r()*6,0],[.3,.24,.28]);
  /* 牛の ずがいこつ */const sk=new THREE.Group();const bn=mat('#efe6d2',{flat:false});put(sk,new THREE.SphereGeometry(.16,9,7),bn,[0,.14,0],[0,0,0],[1,.8,1.5]);put(sk,new THREE.SphereGeometry(.1,8,6),bn,[0,.1,.22],[0,0,0],[.9,.7,1.4]);for(const s of[1,-1]){put(sk,new THREE.ConeGeometry(.04,.34,6),bn,[s*.24,.26,-.06],[0,0,-s*1.0]);put(sk,new THREE.SphereGeometry(.04,6,5),new THREE.MeshBasicMaterial({color:'#2a2018'}),[s*.09,.18,.1])}sk.position.set(.95,.0,.75);sk.rotation.y=-.5;g.add(sk);
  /* ころがる 草 */const tw=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,1),new THREE.MeshBasicMaterial({color:'#a8905a',wireframe:true}));tw.position.set(-.2,.3,.85);g.add(tw);const tw2=new THREE.Mesh(new THREE.IcosahedronGeometry(.24,0),new THREE.MeshBasicMaterial({color:'#8a7446',wireframe:true}));tw.add(tw2);
  anim.push((t,amp)=>{tw.rotation.z=-t*.8;tw.rotation.x=t*.3;tw.position.y=.3+Math.abs(Math.sin(t*2))*.08});tuft(g,r,5,'#c9b06a',1.4,.4)},
 jars(g,r,anim){const clay=mat('#b8623a',{flat:false,r:.8}),st=mat('#d8c39a');const prof=[[0,0],[.2,0],[.3,.14],[.34,.36],[.28,.58],[.16,.7],[.15,.8],[.2,.84]].map(p=>new THREE.Vector2(p[0],p[1]));const jar=(p,rot,s)=>{const J=new THREE.Group();const m=new THREE.Mesh(new THREE.LatheGeometry(prof,14),new THREE.MeshStandardMaterial({color:'#b8623a',roughness:.8,side:DS}));m.castShadow=true;J.add(m);put(J,new THREE.TorusGeometry(.26,.022,5,14),mat('#e8d0a0',{flat:false}),[0,.4,0],[1.57,0,0],[1.28,1.28,1]);put(J,new THREE.CircleGeometry(.15,12),new THREE.MeshBasicMaterial({color:'#1a0e08',side:DS}),[0,.8,0],[-1.57,0,0]);for(const sg of[1,-1])put(J,new THREE.TorusGeometry(.09,.02,5,8,3.14),clay,[sg*.2,.68,0],[0,0,-sg*1.57]);J.position.set(p[0],p[1],p[2]);J.rotation.set(rot[0],rot[1],rot[2]);J.scale.setScalar(s);g.add(J);return J};
  jar([-.45,0,.1],[0,0,0],1.35);jar([.4,.3,.55],[1.35,0,.5],1.0);jar([.15,0,-.35],[0,1,0],1.0);
  put(g,new THREE.CylinderGeometry(.34,.36,.7,12),st,[.95,.35,-.1]);put(g,new THREE.CylinderGeometry(.4,.4,.1,12),st,[.95,.72,-.1]);put(g,new THREE.CylinderGeometry(.3,.3,.9,12),st,[-1.15,.28,.6],[1.5,.5,0]);
  put(g,new THREE.SphereGeometry(1,10,6),mat('#e8c07a',{r:1}),[0,-.02,.2],[0,0,0],[1.5,.16,1.0]);tuft(g,r,4,'#c9b06a',1.5,.4)},
 /* ---------- 夜の まち ---------- */
 boxes(g,r,anim){const cb=()=>mat(['#c8a070','#b89060','#d4ae7c'][Math.floor(r()*3)],{r:1});const tape=mat('#9a7848',{r:.8});const box=(p,s,ry,open)=>{const b=new THREE.Group();put(b,new THREE.BoxGeometry(s[0],s[1],s[2]),cb(),[0,s[1]/2,0]);put(b,new THREE.BoxGeometry(s[0]+.005,.012,.09),tape,[0,s[1],0]);put(b,new THREE.BoxGeometry(.09,s[1]*.4,.012),tape,[0,s[1]*.82,s[2]/2+.004]);
   if(open){put(b,new THREE.PlaneGeometry(s[0]*.92,s[2]*.92),new THREE.MeshBasicMaterial({color:'#120c06'}),[0,s[1]+.008,0],[-1.57,0,0]);for(const sg of[1,-1])put(b,new THREE.BoxGeometry(s[0],.02,s[2]*.5),cb(),[0,s[1]+s[2]*.17,sg*(s[2]*.5+s[2]*.17)],[sg*-.75,0,0])}b.position.set(p[0],p[1],p[2]);b.rotation.y=ry;g.add(b);return b};
  box([-.45,0,0],[.9,.66,.7],.15);box([.5,0,.05],[.78,.56,.64],-.2);const tb=box([-.1,.66,-.02],[.8,.56,.62],.35,true);box([.95,0,.7],[.44,.36,.4],.6);
  /* はこから のぞく 目 */const ey=[];for(const s of[1,-1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:'#ffe14d'}));e.position.set(s*.12,.6,.0);tb.add(e);ey.push(e)}
  anim.push((t,amp)=>{const b=(t%3.3)>3.1?.1:1;for(const e of ey){e.scale.y=b;e.visible=amp>.03}tb.rotation.z=Math.sin(t*9)*amp*.5})},
 bins(g,r,anim){const mt=mat('#8a96a2',{flat:false,m:.6,r:.45});const can=(x,z,lid)=>{const c=new THREE.Group();put(c,new THREE.CylinderGeometry(.36,.31,.86,14,1,true),new THREE.MeshStandardMaterial({color:'#8a96a2',metalness:.6,roughness:.45,side:DS}),[0,.43,0]);for(const y of[.2,.45,.7])put(c,new THREE.TorusGeometry(.345-.02*(1-y),.018,5,16),mt,[0,y,0],[1.57,0,0]);put(c,new THREE.CircleGeometry(.34,14),new THREE.MeshBasicMaterial({color:'#0e0e12'}),[0,.84,0],[-1.57,0,0]);
    const L=new THREE.Group();put(L,new THREE.CylinderGeometry(.39,.39,.05,14),mt);put(L,new THREE.SphereGeometry(.3,12,5,0,6.28,0,.9),mt,[0,-.14,0]);put(L,new THREE.TorusGeometry(.07,.016,5,8,3.14),mt,[0,.12,0]);if(lid==='on'){L.position.set(0,.89,0)}else{L.position.set(.52,.36,.2);L.rotation.set(.2,0,-1.15)}c.add(L);c.position.set(x,0,z);g.add(c);return L};
  const l1=can(-.48,0,'on');can(.42,.05,'off');
  put(g,new THREE.ConeGeometry(.2,.62,12),mat('#f07020',{flat:false}),[1.1,.34,.62]);put(g,new THREE.CylinderGeometry(.125,.155,.12,12),mat('#f8f8f8',{flat:false}),[1.1,.34,.62]);put(g,new THREE.BoxGeometry(.46,.04,.46),mat('#f07020'),[1.1,.02,.62]);
  const bag=put(g,jit(new THREE.SphereGeometry(.36,9,7),.09,r),mat('#1e1e24',{r:.35}),[-.2,.3,.7],[0,0,0],[1,.85,1]);put(g,new THREE.ConeGeometry(.08,.16,6),mat('#1e1e24',{r:.35}),[-.2,.66,.7]);
  anim.push((t,amp)=>{l1.position.y=.89+Math.abs(Math.sin(t*8))*amp*.9;l1.rotation.z=Math.sin(t*11)*amp*1.2})},
 vending(g,r,anim){const col=['#d8423a','#2a6ad0','#f4f4f4'][Math.floor(r()*3)];const W=1.02,H=1.6,D=.6;put(g,new THREE.BoxGeometry(W,H,D),mat(col,{r:.5,m:.2}),[0,H/2+.04,0]);put(g,new THREE.BoxGeometry(W+.04,.06,D+.04),mat('#2a2a30'),[0,.03,0]);put(g,new THREE.BoxGeometry(W+.02,.05,D+.02),mat('#e8e8ee'),[0,H+.06,0]);
  const front=new THREE.Mesh(new THREE.PlaneGeometry(W*.9,H*.9),new THREE.MeshStandardMaterial({map:vendingTex(),emissive:new THREE.Color('#ffffff'),emissiveMap:vendingTex(),emissiveIntensity:.85,roughness:.4}));front.position.set(0,H/2+.05,D/2+.006);g.add(front);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#dfeaff',transparent:true,opacity:.35,depthWrite:false}));sp.scale.set(2.6,2.2,1);sp.position.set(0,.95,.5);g.add(sp);const pl=new THREE.PointLight('#e6f0ff',2.2,5,2);pl.position.set(0,1.0,1.0);g.add(pl);
  /* あきかん入れ */const bin=new THREE.Group();put(bin,new THREE.BoxGeometry(.4,.62,.36),mat('#3a7ab0',{r:.6}),[0,.31,0]);for(const s of[1,-1])put(bin,new THREE.CircleGeometry(.065,10),new THREE.MeshBasicMaterial({color:'#0e0e12'}),[s*.09,.48,.182]);bin.position.set(.82,0,.08);g.add(bin);
  put(g,new THREE.CylinderGeometry(.055,.055,.17,10),mat('#e5484d',{flat:false,m:.5,r:.4}),[.75,.055,.62],[1.57,0,.5]);put(g,new THREE.CylinderGeometry(.055,.055,.17,10),mat('#3fae5a',{flat:false,m:.5,r:.4}),[-.72,.085,.5]);
  anim.push((t,amp)=>{const fk=(Math.sin(t*13)>.92&&amp>.03)?.4:.85;front.material.emissiveIntensity=fk;pl.intensity=2.2*fk/.85;sp.material.opacity=.35*fk/.85})},
};
export function hideKind(area,seed=0){const V=HIDES[area]||HIDES.mori;return V[Math.abs(seed|0)%V.length]}
export function buildHide(area,seed=0){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const kind=hideKind(area,seed);const r=mulberry(977+(seed|0)*131);const anim=[];
 (B[kind]||B.bush)(inner,r,anim);
 /* 同じ しゅるいでも 向きと 大きさを 少しずつ かえる */
 const rigid=!['bush','leaves','reeds','cloud'].includes(kind);inner.rotation.y=(r()-.5)*(kind==='vending'||kind==='kamakura'||kind==='deadtree'?.3:.7);const s0=.94+r()*.12;inner.scale.setScalar(s0);
 g.userData.kind=kind;g.userData.level=0;
 g.userData.update=(t)=>{const lv=Math.max(0,Math.min(3,g.userData.level|0));const amp=[.012,.04,.075,.12][lv],f=[1.2,2,3.2,5][lv];
  /* かたい ものは ガタガタ、やわらかい ものは ゆさゆさ */
  if(rigid){inner.rotation.z=Math.sin(t*f*2.2)*amp*.35;inner.rotation.x=Math.sin(t*f*1.7+1)*amp*.22;inner.position.y=Math.abs(Math.sin(t*f*2.2))*amp*.35}
  else{inner.rotation.z=Math.sin(t*f)*amp*.5;inner.scale.set(s0*(1+Math.sin(t*f*2)*amp*.2),s0*(1-Math.sin(t*f*2)*amp*.25),s0)}
  for(const a of anim)a(t,amp,f)};
 g.userData.update(0);return g}
