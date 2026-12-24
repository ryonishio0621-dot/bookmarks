/* げんそ の CG：すがた（金ぞくの かたまり・気体の ガラスかん・えき体・けっしょう）と、原子の 中（ようし・でんし） */
import * as THREE from 'three';
import { TEX, mulberry, canvasTex } from './core.js?v=67625f23';

const C=c=>new THREE.Color(c);
/* でこぼこの かたまり */
function lumpGeo(r,seed,amt=.22,detail=3){const g=new THREE.IcosahedronGeometry(r,detail);const p=g.attributes.position;const R=mulberry(seed);const ks=[];for(let i=0;i<5;i++)ks.push([R()*2.2+1.2,R()*6,R()*6,R()*6,R()*2.2+1.2,R()*2.2+1.2]);const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let d=0;for(const k of ks)d+=Math.sin(v.x*k[0]+k[1])*Math.sin(v.y*k[4]+k[2])*Math.sin(v.z*k[5]+k[3]);v.multiplyScalar(1+d/ks.length*amt);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
function metalMat(col,o={}){return new THREE.MeshStandardMaterial(Object.assign({color:col,metalness:.95,roughness:.3,envMapIntensity:1.3},o))}
/* にじ色（ビスマス）：ちょうてんごとに 色を かえる */
function rainbowGeo(g,seed){const p=g.attributes.position;const cols=new Float32Array(p.count*3);const c=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i);c.setHSL(((y*.9+x*.35+z*.2+seed)%1+1)%1,.8,.55);cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(cols,3));return g}

function sample(spec,upd){const G0=new THREE.Group();const G=new THREE.Group();G0.add(G);G0.userData.focus=G;const R=mulberry(spec.z*7+3);const k=spec.k;const col=spec.c;
 /* だい（うすい えんばん） */
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.05,.14,48),new THREE.MeshStandardMaterial({color:spec.dark?'#2a2f45':'#f6f1f8',roughness:.9,metalness:0}));base.position.y=-.07;base.receiveShadow=true;G0.add(base);
 if(k==='metal'){const rb=col==='rainbow';
  if(rb){/* かいだん じょうの けっしょう */const grp=new THREE.Group();let s=1.5;for(let i=0;i<6;i++){const g=rainbowGeo(new THREE.BoxGeometry(s,.18,s),i*.13);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.9,roughness:.25,envMapIntensity:1.6}));m.position.set((R()-.5)*.15,.09+i*.18,(R()-.5)*.15);m.castShadow=true;grp.add(m);s*=.78}
   const ring=new THREE.Mesh(rainbowGeo(new THREE.TorusGeometry(.95,.1,8,4),.5),new THREE.MeshStandardMaterial({vertexColors:true,metalness:.9,roughness:.25}));ring.rotation.x=Math.PI/2;ring.position.y=.3;ring.castShadow=true;grp.add(ring);grp.rotation.y=.6;G.add(grp)}
  else{const mat=metalMat(col);const cube=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),mat);cube.position.set(-.75,.45,.1);cube.rotation.y=.5;cube.castShadow=true;G.add(cube);
   const nug=new THREE.Mesh(lumpGeo(.62,spec.z,.3),mat);nug.position.set(.8,.58,-.1);nug.castShadow=true;G.add(nug);
   for(let i=0;i<4;i++){const s=new THREE.Mesh(lumpGeo(.14+R()*.1,spec.z*3+i,.35,2),mat);s.position.set((R()-.5)*3,.12,(R()-.5)*2.6);s.castShadow=true;G.add(s)}
   if(spec.z===79||spec.z===47||spec.z===29){/* 金・ぎん・どう は メダルも */const md=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.07,40),metalMat(col,{roughness:.22}));md.position.set(.1,.04,1.05);md.rotation.y=.4;md.castShadow=true;G.add(md)}}}
 else if(k==='gas'){/* ガラスの かん。電気で 光る */
  const glass=new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.22,roughness:.05,metalness:0,clearcoat:1,side:THREE.DoubleSide,depthWrite:false});
  const tube=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,2.2,8,24),glass);body.rotation.z=Math.PI/2;tube.add(body);
  const core=new THREE.Mesh(new THREE.CapsuleGeometry(.22,2.1,6,16),new THREE.MeshBasicMaterial({color:spec.g,transparent:true,opacity:.75}));core.rotation.z=Math.PI/2;tube.add(core);
  const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:spec.g,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));spr.scale.set(4.2,2.2,1);tube.add(spr);
  for(const sx of[-1.55,1.55]){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.22,20),metalMat('#aeb4c0'));cap.rotation.z=Math.PI/2;cap.position.x=sx;tube.add(cap)}
  const lt=new THREE.PointLight(spec.g,3,7,1.5);lt.position.set(0,.3,.5);tube.add(lt);
  tube.position.y=.75;tube.rotation.z=.18;tube.rotation.y=-.35;G.add(tube);
  upd.push(t=>{const f=.78+Math.sin(t*9)*.08+Math.sin(t*23.7)*.05;core.material.opacity=f;spr.material.opacity=f*.9;lt.intensity=2.2+f*1.2})}
 else if(k==='liquid'){const dish=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(1.2,0),new THREE.Vector2(1.45,.1),new THREE.Vector2(1.55,.42),new THREE.Vector2(1.45,.46),new THREE.Vector2(1.3,.16),new THREE.Vector2(0,.1)],40),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.25,metalness:0,side:THREE.DoubleSide}));dish.castShadow=true;dish.receiveShadow=true;G.add(dish);
  const metalLike=spec.z===80;const lm=metalLike?metalMat(col,{roughness:.08}):new THREE.MeshPhysicalMaterial({color:col,roughness:.1,transparent:true,opacity:.9,clearcoat:1});
  const pud=new THREE.Mesh(new THREE.SphereGeometry(.62,32,24),lm);pud.scale.set(1.15,.4,1);pud.position.y=.12;pud.castShadow=true;G.add(pud);
  for(let i=0;i<5;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.09+R()*.08,16,12),lm);d.scale.y=.6;const a=R()*6.3,r=.8+R()*.35;d.position.set(Math.cos(a)*r,.12,Math.sin(a)*r);G.add(d)}
  if(!metalLike){/* 臭素は けむりが 出る */const N=24,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=(R()-.5)*1.2;pos[i*3+1]=.3+R()*1.6;pos[i*3+2]=(R()-.5)*1.2}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({size:.5,map:TEX.glow(),color:'#c0582a',transparent:true,opacity:.35,depthWrite:false});const pts=new THREE.Points(pg,pm);G.add(pts);upd.push(t=>{for(let i=0;i<N;i++){pos[i*3+1]+=.004;if(pos[i*3+1]>2){pos[i*3+1]=.3}}pg.attributes.position.needsUpdate=true})}}
 else if(k==='crystal'){const mat=new THREE.MeshPhysicalMaterial({color:col,roughness:.18,metalness:spec.z===14||spec.z===53||spec.z===52||spec.z===51||spec.z===32?.6:.05,clearcoat:.8,envMapIntensity:1.4,flatShading:true});
  const rock=new THREE.Mesh(lumpGeo(.75,spec.z,.25,1),new THREE.MeshStandardMaterial({color:'#8e8a95',roughness:.95,flatShading:true}));rock.scale.y=.45;rock.position.y=.32;rock.receiveShadow=true;rock.castShadow=true;G.add(rock);
  for(let i=0;i<9;i++){const h=.5+R()*.9,r=.12+R()*.14;const c=new THREE.Mesh(new THREE.CylinderGeometry(r*.35,r,h,6),mat);const a=R()*6.3,d=R()*.7;c.position.set(Math.cos(a)*d,.5+h*.4,Math.sin(a)*d);c.rotation.set((R()-.5)*.9,R()*6.3,(R()-.5)*.9);c.castShadow=true;G.add(c)}}
 else if(k==='lump'){const mat=new THREE.MeshStandardMaterial({color:col,roughness:spec.z===6?.55:.8,metalness:spec.z===6?.25:.1,flatShading:spec.z!==15});
  const big=new THREE.Mesh(lumpGeo(.7,spec.z,.28,2),mat);big.position.set(-.5,.6,0);big.castShadow=true;G.add(big);
  for(let i=0;i<5;i++){const s=new THREE.Mesh(lumpGeo(.16+R()*.14,spec.z*5+i,.35,1),mat);s.position.set(.5+(R()-.5)*2,.15,(R()-.5)*2.4);s.castShadow=true;G.add(s)}
  if(spec.z===6){/* ダイヤモンドも たんそ */const dia=new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.6,roughness:0,metalness:0,clearcoat:1,envMapIntensity:2.5,flatShading:true}));dia.position.set(.95,.5,.5);dia.castShadow=true;G.add(dia);upd.push(t=>{dia.rotation.y=t*.8})}
  if(spec.z===16){/* いおうは 黄色い けむり */}}
 else{/* mystery：まだ よく わからない げんそ */const orb=new THREE.Mesh(new THREE.SphereGeometry(.8,32,24),new THREE.MeshPhysicalMaterial({color:spec.g,transparent:true,opacity:.35,roughness:.1,clearcoat:1,emissive:spec.g,emissiveIntensity:.25,depthWrite:false}));orb.position.y=1.0;G.add(orb);
  const N=40,pos=new Float32Array(N*3),ph=[];for(let i=0;i<N;i++){ph.push([R()*6.3,R()*3.14,.3+R()*.6]);pos[i*3]=0;pos[i*3+1]=1;pos[i*3+2]=0}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.16,map:TEX.glow(),color:'#ffffff',transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));G.add(pts);
  const lt=new THREE.PointLight(spec.g,2,6);lt.position.y=1;G.add(lt);
  const q=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex('qmark',128,(g,S)=>{g.fillStyle='#ffffff';g.font='bold 104px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',S/2,S/2+8)}),color:'#ffffff',transparent:true,depthWrite:false}));q.scale.set(.9,.9,1);q.position.y=1;G.add(q);
  upd.push(t=>{for(let i=0;i<N;i++){const p=ph[i];const a=p[0]+t*(.6+p[2]);const b=p[1]+Math.sin(t*.7+i)*.4;pos[i*3]=Math.sin(b)*Math.cos(a)*p[2];pos[i*3+1]=1+Math.cos(b)*p[2];pos[i*3+2]=Math.sin(b)*Math.sin(a)*p[2]}pg.attributes.position.needsUpdate=true;orb.scale.setScalar(1+Math.sin(t*2)*.04)})}
 /* きらきら */
 {const N=10,pos=new Float32Array(N*3),ph=[];for(let i=0;i<N;i++){ph.push([R()*6.3,R()]);pos[i*3]=(R()-.5)*3.2;pos[i*3+1]=.6+R()*1.6;pos[i*3+2]=(R()-.5)*2.6}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({size:.22,map:TEX.glow(),color:spec.dark?'#fff6c8':'#ffd166',transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending});const pts=new THREE.Points(pg,pm);G0.add(pts);upd.push(t=>{pm.opacity=.45+Math.sin(t*3)*.35;pm.size=.18+Math.sin(t*2.3)*.06;for(let i=0;i<N;i++){pos[i*3+1]+=Math.sin(t*1.5+ph[i][0])*.002}pg.attributes.position.needsUpdate=true})}
 return G0}

/* 原子の 中：まん中に ようし（赤）と ちゅうせいし（はい色）。まわりを でんし（青）が かいそうごとに まわる */
function atom(spec,upd){const G=new THREE.Group();const R=mulberry(spec.z*13+1);const sh=spec.sh;const Z=spec.z;const N=Math.max(0,spec.mass-Z);
 const show=Math.min(Z+N,spec.nmax||64);/* かく つぶの 数（多い ときは へらす。へらした ことは 画めんの 文で 知らせる） */const nr=.11;const rad=nr*Math.cbrt(show)*1.05+.02;
 const pm=new THREE.MeshStandardMaterial({color:'#ff6b8a',roughness:.45,emissive:'#5a1020',emissiveIntensity:.3}),nm=new THREE.MeshStandardMaterial({color:'#aab6cc',roughness:.5});
 const sg=new THREE.SphereGeometry(nr,14,10);const ip=new THREE.InstancedMesh(sg,pm,Math.max(1,Math.round(show*Z/(Z+N||1)))),inn=new THREE.InstancedMesh(sg,nm,Math.max(1,show-ip.count));
 const M=new THREE.Matrix4();const pts=[];for(let i=0;i<show;i++){let v;do{v=new THREE.Vector3(R()*2-1,R()*2-1,R()*2-1)}while(v.length()>1);pts.push(v.multiplyScalar(rad-nr*.5))}pts.sort((a,b)=>a.length()-b.length());
 let a=0,b=0;pts.forEach((v,i)=>{M.makeTranslation(v.x,v.y,v.z);if(i%2===0&&a<ip.count)ip.setMatrixAt(a++,M);else if(b<inn.count)inn.setMatrixAt(b++,M);else ip.setMatrixAt(a++,M)});ip.count=a;inn.count=b;ip.instanceMatrix.needsUpdate=true;inn.instanceMatrix.needsUpdate=true;
 const nuc=new THREE.Group();nuc.add(ip);if(b>0)nuc.add(inn);G.add(nuc);const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#ff9ab0',transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));glow.scale.setScalar(rad*5+.6);G.add(glow);
 const r0=rad+.6,step=.5;const SHC=['#6fd3ff','#8ef0a0','#ffe66d','#ffb070','#ff8fb8','#c9a3ff','#7ff0e8'];const eg=new THREE.SphereGeometry(.095,12,8);const rings=[];
 sh.forEach((n,i)=>{const r=r0+i*step;const grp=new THREE.Group();grp.rotation.set((R()-.5)*1.1,R()*6.3,(R()-.5)*.6);const tor=new THREE.Mesh(new THREE.TorusGeometry(r,.018,6,96),new THREE.MeshBasicMaterial({color:SHC[i%7],transparent:true,opacity:.6}));tor.rotation.x=Math.PI/2;/* 輪を 電子の 回る 面（x-z）に そろえる */grp.add(tor);
  const em=new THREE.MeshStandardMaterial({color:SHC[i%7],emissive:SHC[i%7],emissiveIntensity:.55,roughness:.35});const im=new THREE.InstancedMesh(eg,em,n);grp.add(im);G.add(grp);rings.push({grp,im,n,r,sp:(1.6-i*.17)*(i%2?-1:1),ph:R()*6.3})});
 upd.push(t=>{for(const q of rings){for(let j=0;j<q.n;j++){const a=q.ph+t*q.sp+j/q.n*Math.PI*2;M.makeTranslation(Math.cos(a)*q.r,0,Math.sin(a)*q.r);q.im.setMatrixAt(j,M)}q.im.instanceMatrix.needsUpdate=true}nuc.rotation.y=t*.3;nuc.rotation.x=Math.sin(t*.5)*.2});
 const rmax=r0+(sh.length-1)*step+.2;const s=1.7/rmax;G.scale.setScalar(s);G.position.y=1.0;G.userData.radius=rmax*s;return G}

export function buildElem(spec){const upd=[];const g=spec.mode==='atom'?atom(spec,upd):sample(spec,upd);return{group:g,update:t=>{for(const f of upd)f(t)}}}
