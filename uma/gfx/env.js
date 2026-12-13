import * as THREE from 'three';
import { mkMat, TEX, fbm, noise3, mulberry, disposeAll } from './core.js?v=914c5dab';

/* ===== 地めん ===== */
function terrain(o){const S=o.size||140,seg=o.seg||110,g=new THREE.PlaneGeometry(S,S,seg,seg);g.rotateX(-Math.PI/2);const P=g.attributes.position,n=P.count,C=new Float32Array(n*3);const A=new THREE.Color(o.c1),B=new THREE.Color(o.c2),D=new THREE.Color(o.c3||o.c2);
 const hf=(x,z)=>{const d=Math.hypot(x,z);const flat=THREE.MathUtils.smoothstep(d,2.5,9);let h=(fbm(x*.03+9,0,z*.03+3,4)*o.amp+fbm(x*.11,1,z*.11,3)*o.amp*.25)*flat;if(o.bowl)h-=Math.max(0,1-d/14)*o.bowl;if(o.shore){h=h-THREE.MathUtils.smoothstep(z,-1,8)*o.shore}return h};
 for(let i=0;i<n;i++){const x=P.getX(i),z=P.getZ(i);const h=hf(x,z);P.setY(i,h);
  const nz=noise3(x*.2,0,z*.2)*.5+.5;const t=THREE.MathUtils.clamp(h/(o.amp||1)*.5+nz*.6,0,1);const c=A.clone().lerp(B,t);if(o.c3)c.lerp(D,THREE.MathUtils.smoothstep(h,o.amp*.5,o.amp*1.1));C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:TEX.ground(o.key,'#ffffff','#9a9a9a',12),normalMap:TEX.rockN(),normalScale:new THREE.Vector2(.35,.35)});m.map.repeat.set(30,30);m.normalMap.repeat.set(30,30);
 const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;mesh.userData.h=hf;return mesh}

/* ===== 木 ===== */
function pineGeo(snow){const parts=[];const trunk=new THREE.CylinderGeometry(.07,.16,1.6,7);trunk.translate(0,.8,0);colorGeo(trunk,'#4a3222');parts.push(trunk);
 for(let i=0;i<5;i++){const r=1.15-i*.18,h=1.0,y=.9+i*.55;const c=new THREE.ConeGeometry(r,h,11);jitter(c,.11);c.translate(0,y+h/2,0);colorGeo(c,['#1f4a2c','#2a5e38','#245230','#2f6a3e','#1c452a'][i]);parts.push(c);if(snow){const s=new THREE.ConeGeometry(r*.9,h*.5,11);jitter(s,.07);s.translate(0,y+h*.55+h*.25,0);colorGeo(s,'#f5f9ff');parts.push(s)}}
 return mergeGeos(parts)}
function broadGeo(){const parts=[];const trunk=new THREE.CylinderGeometry(.12,.22,3.2,8);trunk.translate(0,1.6,0);colorGeo(trunk,'#6b4a2e');parts.push(trunk);const r=mulberry(4);
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const s=new THREE.IcosahedronGeometry(.9+r()*.4,1);jitter(s,.18);s.translate(Math.cos(a)*(i?1.0:0),3.3+r()*.8,Math.sin(a)*(i?1.0:0));colorGeo(s,i%2?'#2f8a3a':'#45a84a');parts.push(s)}
 return mergeGeos(parts)}
function deadGeo(){const parts=[];const trunk=new THREE.CylinderGeometry(.08,.2,2.6,7);trunk.translate(0,1.3,0);colorGeo(trunk,'#3a3030');parts.push(trunk);
 for(const [y,a,l] of[[1.6,.6,1.1],[2.0,-.9,.9],[2.4,2.4,.8],[2.5,.2,.7]]){const b=new THREE.CylinderGeometry(.03,.07,l,6);b.translate(0,l/2,0);b.rotateZ(.7);b.rotateY(a);b.translate(0,y,0);colorGeo(b,'#3a3030');parts.push(b)}
 return mergeGeos(parts)}
function rockGeo(){const g=new THREE.IcosahedronGeometry(1,1);jitter(g,.25);colorGeo(g,'#8d8a85');return g}
function colorGeo(g,col){const c=new THREE.Color(col),n=g.attributes.position.count,C=new Float32Array(n*3),P=g.attributes.position;for(let i=0;i<n;i++){const v=.8+Math.random()*.3+(P.getY(i)>0?P.getY(i)*.04:0);C[i*3]=c.r*v;C[i*3+1]=c.g*v;C[i*3+2]=c.b*v}g.setAttribute('color',new THREE.BufferAttribute(C,3))}
function jitter(g,a){const P=g.attributes.position;for(let i=0;i<P.count;i++){P.setXYZ(i,P.getX(i)+(Math.random()-.5)*a,P.getY(i)+(Math.random()-.5)*a,P.getZ(i)+(Math.random()-.5)*a)}g.computeVertexNormals()}
function mergeGeos(list){let pos=[],col=[],nor=[];for(const g of list){const G=g.index?g.toNonIndexed():g;pos.push(...G.attributes.position.array);col.push(...G.attributes.color.array);nor.push(...G.attributes.normal.array)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g}
function scatter(geo,mat,n,o){const im=new THREE.InstancedMesh(geo,mat,n);const r=mulberry(o.seed||1);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();let k=0,tries=0;
 while(k<n&&tries<n*20){tries++;const a=r()*Math.PI*2,d=o.rmin+Math.pow(r(),.7)*(o.rmax-o.rmin);const x=Math.cos(a)*d,z=Math.sin(a)*d;if(o.avoid&&o.avoid(x,z))continue;const sc=o.smin+r()*(o.smax-o.smin);p.set(x,(o.y?o.y(x,z):0),z);q.setFromAxisAngle(new THREE.Vector3(0,1,0),r()*Math.PI*2);if(o.tilt)q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),(r()-.5)*o.tilt));s.set(sc,sc*(o.sy||1),sc);M.compose(p,q,s);im.setMatrixAt(k,M);k++}
 im.count=k;im.castShadow=!!o.shadow;im.receiveShadow=true;im.instanceMatrix.needsUpdate=true;return im}
function hAt(ter,x,z){return ter.userData.h?ter.userData.h(x,z):0}

/* ===== 空 ===== */
function sky(top,bottom,o={}){const g=new THREE.SphereGeometry(400,24,14);const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color(top)},bot:{value:new THREE.Color(bottom)},sun:{value:new THREE.Vector3(...(o.sun||[0,1,0])).normalize()},sunC:{value:new THREE.Color(o.sunC||'#ffffff')},sunS:{value:o.sunS||0}},
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform vec3 top,bot,sun,sunC;uniform float sunS;varying vec3 vP;void main(){float t=smoothstep(-.1,.6,vP.y);vec3 c=mix(bot,top,t);float d=max(dot(normalize(vP),sun),0.0);c+=sunC*(pow(d,40.0)*sunS+pow(d,6.0)*sunS*.25);gl_FragColor=vec4(c,1.0);}'});
 return new THREE.Mesh(g,m)}
function stars(n){const pos=new Float32Array(n*3);const r=mulberry(11);for(let i=0;i<n;i++){const a=r()*Math.PI*2,e=Math.asin(r()*.95);pos[i*3]=Math.cos(a)*Math.cos(e)*350;pos[i*3+1]=Math.sin(e)*350+10;pos[i*3+2]=Math.sin(a)*Math.cos(e)*350}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));return new THREE.Points(g,new THREE.PointsMaterial({size:2.2,color:'#fff',sizeAttenuation:true,transparent:true,opacity:.9}))}
function mountains(col,snow,o={}){const g=new THREE.Group();const r=mulberry(o.seed||8);const rings=[[o.d0||120,18,26,30],[o.d0?o.d0*1.5:190,12,42,48]];
 rings.forEach(([d0,n,h0,w0],ri)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*.4,d=d0+r()*d0*.3;const h=h0+r()*h0*.9,w=w0+r()*w0*.6;const c=new THREE.ConeGeometry(w,h,12,6);const P=c.attributes.position;for(let k=0;k<P.count;k++){const y=P.getY(k),t=(y+h/2)/h;const amp=w*.12*(1-t);P.setXYZ(k,P.getX(k)+(r()-.5)*amp,y+(r()-.5)*h*.04,P.getZ(k)+(r()-.5)*amp)}c.translate(0,h/2-3,0);c.computeVertexNormals();
  const nC=P.count,C=new Float32Array(nC*3),A=new THREE.Color(col),B=new THREE.Color(snow||col),D=A.clone().multiplyScalar(.8);for(let k=0;k<nC;k++){const t=THREE.MathUtils.smoothstep(P.getY(k),h*.62,h*.82);const band=.5+.5*Math.sin(P.getY(k)*1.7+P.getX(k)*.3);const cc=A.clone().lerp(D,band*.35).lerp(B,snow?t:0);C[k*3]=cc.r;C[k*3+1]=cc.g;C[k*3+2]=cc.b}c.setAttribute('color',new THREE.BufferAttribute(C,3));
  const m=new THREE.Mesh(c,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:ri===1}));m.position.set(Math.cos(a)*d,0,Math.sin(a)*d);m.rotation.y=r()*6.28;g.add(m)}});return g}
function particles(n,box,size,col,o={}){const pos=new Float32Array(n*3),vel=[];const r=mulberry(o.seed||3);for(let i=0;i<n;i++){pos[i*3]=(r()-.5)*box[0];pos[i*3+1]=r()*box[1];pos[i*3+2]=(r()-.5)*box[2];vel.push([(r()-.5)*.3,-(o.fall||0)*(.5+r()),(r()-.5)*.3,r()*6.28])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.PointsMaterial({size,color:col,map:TEX.glow(),transparent:true,depthWrite:false,opacity:o.op||.9,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,sizeAttenuation:true});const p=new THREE.Points(g,m);
 p.userData.update=(t,dt)=>{for(let i=0;i<n;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];const v=vel[i];x+=(v[0]+Math.sin(t*.7+v[3])*.3)*dt;y+=v[1]*dt+(o.hover?Math.sin(t*1.3+v[3])*.004:0);z+=v[2]*dt;if(y<0){y=box[1];x=(r()-.5)*box[0];z=(r()-.5)*box[2]}if(y>box[1])y=0;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z}g.attributes.position.needsUpdate=true;if(o.twinkle)m.opacity=.55+.35*Math.sin(t*3)};return p}
function canvasWindows(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,256,256);const r=mulberry(99);for(let y=0;y<8;y++)for(let x=0;x<6;x++){if(r()<.55){g.fillStyle=`rgba(255,${200+Math.floor(r()*50)},${120+Math.floor(r()*80)},${.5+r()*.5})`;g.fillRect(14+x*40,12+y*30,22,16)}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,2);return t}
function water(o){const g=new THREE.PlaneGeometry(400,400,1,1);g.rotateX(-Math.PI/2);const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color(o.c),roughness:.08,metalness:.1,transparent:true,opacity:.86,normalMap:TEX.waterN(),normalScale:new THREE.Vector2(.25,.25),clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide});m.normalMap.repeat.set(60,60);const w=new THREE.Mesh(g,m);w.position.y=o.y||0;w.receiveShadow=true;w.userData.update=(t)=>{m.normalMap.offset.set(t*.02,t*.013)};return w}
function shafts(n,col){const g=new THREE.Group();const r=mulberry(6);for(let i=0;i<n;i++){const pg=new THREE.PlaneGeometry(1.2+r()*1.5,26);const m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.07+r()*.05,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.position.set(-6+r()*14,10,-6-r()*10);m.rotation.z=.35+r()*.2;m.rotation.y=r()*.6;g.add(m)}g.userData.update=(t)=>{g.children.forEach((m,i)=>{m.material.opacity=.05+.05*(.5+.5*Math.sin(t*.4+i))})};return g}
function plants(ter,o){const g=new THREE.PlaneGeometry(1,1);const m=new THREE.MeshStandardMaterial({color:o.col,map:o.tex,alphaMap:o.tex,alphaTest:.45,side:THREE.DoubleSide,roughness:.9});const im=scatter(g,m,o.n,{rmin:o.rmin||1.5,rmax:o.rmax||14,smin:o.smin||.5,smax:o.smax||1.1,y:(x,z)=>hAt(ter,x,z)+ (o.smin||.5)*.45,seed:o.seed||5,avoid:o.avoid});im.frustumCulled=false;return im}

/* ===== エリアごとの 世界 ===== */
export function buildEnv(area,opt={}){
 const sc=new THREE.Scene();const up=[];const G={scene:sc,update:(t,dt)=>{for(const f of up)f(t,dt)},dispose:()=>disposeAll(sc),area};
 const addU=o=>{sc.add(o);if(o.userData.update)up.push(o.userData.update)};
 const avoidCam=(x,z)=>(z>0&&Math.abs(x)<3.2&&z<9)||Math.hypot(x,z)<2.4;
 if(area==='mori'){
  sc.fog=new THREE.Fog('#bfe3cf',14,80);sc.add(sky('#8ec9f0','#e9f4e4',{sun:[.6,.7,-.4],sunC:'#fff2c8',sunS:.9}));
  const ter=terrain({key:'mori',c1:'#4f9a4a',c2:'#2f6b34',amp:1.3,size:160,seg:120});sc.add(ter);
  addU(scatter(pineGeo(false),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),120,{rmin:5,rmax:70,smin:1.0,smax:2.1,y:(x,z)=>hAt(ter,x,z),seed:2,shadow:true,avoid:avoidCam}));
  addU(scatter(rockGeo(),mkMat('rock','#8d8a85',{vc:1}),30,{rmin:3,rmax:40,smin:.3,smax:1.1,y:(x,z)=>hAt(ter,x,z)-.2,seed:7,shadow:true,avoid:avoidCam}));
  sc.add(plants(ter,{n:300,col:'#4f9a47',tex:TEX.grassA(),rmin:1.0,rmax:18,smin:.3,smax:.6,seed:8}));
  sc.add(plants(ter,{n:90,col:'#2f7a3a',tex:TEX.leaf(),rmin:2.2,rmax:14,smin:.5,smax:.9,seed:9,avoid:avoidCam}));
  const mush=new THREE.Group();for(let i=0;i<5;i++){const cap=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#e5484d',roughness:.6}));const stem=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.16,8),new THREE.MeshStandardMaterial({color:'#fff5e0'}));const x=1.3+Math.random()*1.2,z=-.6+Math.random()*1.0;cap.scale.setScalar(.6);stem.scale.setScalar(.6);stem.position.set(x,hAt(ter,x,z)+.05,z);cap.position.set(x,hAt(ter,x,z)+.1,z);mush.add(cap,stem)}sc.add(mush);
  addU(shafts(5,'#fff3c4'));addU(particles(70,[30,6,30],.16,'#d9ff7a',{add:true,hover:true,twinkle:true,op:.7}));
  const hemi=new THREE.HemisphereLight('#cfe8ff','#3a5a2a',.9);sc.add(hemi);const sun=new THREE.DirectionalLight('#fff0d0',2.6);sun.position.set(8,14,-4);sc.add(sun);G.sun=sun;G.ground=ter;G.fogColor='#bfe3cf'}
 else if(area==='mizu'){
  sc.fog=new THREE.Fog('#cfe7f3',20,120);sc.add(sky('#5fb0ea','#dff1fb',{sun:[-.5,.5,-.6],sunC:'#fff8e0',sunS:1.2}));
  const ter=terrain({key:'mizu',c1:'#d8c590',c2:'#7fa86a',amp:.9,size:160,seg:120,shore:1.6});sc.add(ter);
  addU(water({c:'#2f8fc9',y:-.02}));sc.add(mountains('#5c7a90','#f4f8ff'));
  const reedG=new THREE.CylinderGeometry(.015,.025,1.6,5);reedG.translate(0,.8,0);colorGeo(reedG,'#6f8f3a');addU(scatter(reedG,new THREE.MeshStandardMaterial({vertexColors:true}),160,{rmin:2.5,rmax:12,smin:.7,smax:1.3,y:(x,z)=>hAt(ter,x,z)-.1,seed:12,avoid:(x,z)=>z<-1||avoidCam(x,z)}));
  addU(scatter(pineGeo(false),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),60,{rmin:12,rmax:70,smin:1.0,smax:2.0,y:(x,z)=>hAt(ter,x,z),seed:13,shadow:true,avoid:(x,z)=>z<4}));
  sc.add(plants(ter,{n:120,col:'#7fb85a',tex:TEX.grassA(),rmin:2,rmax:12,smin:.4,smax:.8,seed:14,avoid:(x,z)=>z<-1}));
  const hemi=new THREE.HemisphereLight('#dff4ff','#4a6a4a',.95);sc.add(hemi);const sun=new THREE.DirectionalLight('#fff7e6',2.4);sun.position.set(-8,12,-8);sc.add(sun);G.sun=sun;G.ground=ter;G.water=true;G.fogColor='#cfe7f3'}
 else if(area==='yuki'){
  sc.fog=new THREE.Fog('#dbe7f3',12,70);sc.add(sky('#9ec2e4','#eef4fa',{sun:[.3,.4,-.8],sunC:'#fff',sunS:.5}));
  const ter=terrain({key:'yuki',c1:'#f6f9ff','c2':'#dfe8f2',amp:1.6,size:160,seg:120});ter.material.roughness=.55;sc.add(ter);sc.add(mountains('#8aa3bd','#f8fbff'));
  addU(scatter(pineGeo(true),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),100,{rmin:5,rmax:70,smin:1.0,smax:2.2,y:(x,z)=>hAt(ter,x,z),seed:21,shadow:true,avoid:avoidCam}));
  addU(scatter(rockGeo(),mkMat('rock','#9aa6b4',{vc:1}),22,{rmin:3,rmax:40,smin:.4,smax:1.4,y:(x,z)=>hAt(ter,x,z)-.3,seed:22,shadow:true,avoid:avoidCam}));
  addU(particles(900,[40,16,40],.12,'#fff',{fall:1.1,op:.85,seed:23}));
  const hemi=new THREE.HemisphereLight('#e8f1ff','#8a97a8',1.1);sc.add(hemi);const sun=new THREE.DirectionalLight('#eef4ff',1.9);sun.position.set(6,10,-10);sc.add(sun);G.sun=sun;G.ground=ter;G.fogColor='#dbe7f3'}
 else if(area==='are'){
  sc.fog=new THREE.Fog('#1b1430',10,70);sc.add(sky('#0c0a24','#3a2a5a',{sun:[-.4,.5,-.7],sunC:'#dfe8ff',sunS:.35}));sc.add(stars(1400));
  const moon=new THREE.Mesh(new THREE.SphereGeometry(9,24,16),new THREE.MeshBasicMaterial({color:'#fff6d8'}));moon.position.set(-110,120,-220);sc.add(moon);const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#cbd6ff',transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(70);halo.position.copy(moon.position);sc.add(halo);
  const ter=terrain({key:'are',c1:'#4a3f4a','c2':'#2a2233',amp:1.2,size:160,seg:120});sc.add(ter);
  addU(scatter(deadGeo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),60,{rmin:5,rmax:60,smin:.9,smax:1.8,y:(x,z)=>hAt(ter,x,z),seed:31,shadow:true,avoid:avoidCam}));
  addU(scatter(rockGeo(),mkMat('rock','#4e4650',{vc:1}),60,{rmin:3,rmax:50,smin:.3,smax:1.6,y:(x,z)=>hAt(ter,x,z)-.3,seed:32,shadow:true,avoid:avoidCam}));
  addU(particles(60,[26,5,26],.1,'#9fb6ff',{add:true,hover:true,twinkle:true,op:.5,seed:33}));
  const hemi=new THREE.HemisphereLight('#5a6aaa','#241a2a',.8);sc.add(hemi);const sun=new THREE.DirectionalLight('#b8c8ff',1.4);sun.position.set(-8,12,-10);sc.add(sun);
  const lamp=new THREE.PointLight('#ffb66b',3.2,16,2);lamp.position.set(2.2,1.6,3.6);sc.add(lamp);up.push(t=>{lamp.intensity=3+Math.sin(t*9)*.25+Math.sin(t*23)*.15});
  G.sun=sun;G.ground=ter;G.night=true;G.fogColor='#1b1430'}
 else if(area==='mitsu'){
  sc.fog=new THREE.Fog('#a9d3b2',8,60);sc.add(sky('#8fc6a8','#e1f0dd',{sun:[.2,.9,-.3],sunC:'#fff6d0',sunS:.6}));
  const ter=terrain({key:'mitsu',c1:'#3f7a36',c2:'#24501f',amp:1.0,size:160,seg:120});sc.add(ter);
  addU(scatter(broadGeo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),120,{rmin:5,rmax:60,smin:.9,smax:1.8,y:(x,z)=>hAt(ter,x,z),seed:41,shadow:true,avoid:avoidCam}));
  sc.add(plants(ter,{n:200,col:'#2f8a3c',tex:TEX.leaf(),rmin:1.4,rmax:14,smin:.6,smax:1.4,seed:42,avoid:avoidCam}));
  sc.add(plants(ter,{n:220,col:'#5fa84a',tex:TEX.grassA(),rmin:1.0,rmax:16,smin:.35,smax:.7,seed:43}));
  const vineG=new THREE.CylinderGeometry(.02,.02,6,5);vineG.translate(0,3,0);colorGeo(vineG,'#4a7a2a');addU(scatter(vineG,new THREE.MeshStandardMaterial({vertexColors:true}),40,{rmin:4,rmax:30,smin:.8,smax:1.4,y:(x,z)=>hAt(ter,x,z)+1,seed:44,tilt:.3,avoid:avoidCam}));
  addU(shafts(7,'#fff8d0'));addU(particles(120,[30,8,30],.08,'#eaffd0',{add:true,hover:true,op:.45,seed:45}));
  const hemi=new THREE.HemisphereLight('#cfeedd','#1e3a1a',1.0);sc.add(hemi);const sun=new THREE.DirectionalLight('#fff3cc',2.2);sun.position.set(3,16,-5);sc.add(sun);G.sun=sun;G.ground=ter;G.fogColor='#a9d3b2'}

 else if(area==='sabaku'){
  sc.fog=new THREE.Fog('#f3dcb0',30,140);sc.add(sky('#5aa4e6','#fbe7c2',{sun:[.4,.5,-.6],sunC:'#fff4d0',sunS:1.6}));
  const ter=terrain({key:'sabaku',c1:'#f0c57a',c2:'#d9a25a',amp:2.4,size:170,seg:120});ter.material.roughness=1;sc.add(ter);
  const cac=(()=>{const parts=[];const t=new THREE.CylinderGeometry(.16,.2,2.2,10);t.translate(0,1.1,0);colorGeo(t,'#3f8a4a');parts.push(t);for(const [sgn,y] of[[1,1.0],[-1,1.4]]){const a=new THREE.CylinderGeometry(.1,.11,.7,8);a.rotateZ(Math.PI/2);a.translate(sgn*.45,y,0);colorGeo(a,'#3f8a4a');parts.push(a);const u=new THREE.CylinderGeometry(.1,.11,.8,8);u.translate(sgn*.75,y+.4,0);colorGeo(u,'#3f8a4a');parts.push(u)}return mergeGeos(parts)})();
  addU(scatter(cac,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),40,{rmin:4,rmax:60,smin:.6,smax:1.4,y:(x,z)=>hAt(ter,x,z),seed:61,shadow:true,avoid:avoidCam}));
  addU(scatter(rockGeo(),mkMat('rock','#b98a5a',{vc:1}),36,{rmin:3,rmax:50,smin:.3,smax:1.6,y:(x,z)=>hAt(ter,x,z)-.3,seed:62,shadow:true,avoid:avoidCam}));
  sc.add(plants(ter,{n:160,col:'#c9b06a',tex:TEX.grassA(),rmin:1.2,rmax:18,smin:.3,smax:.6,seed:63}));
  const bones=new THREE.Group();for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.5-i*.06,.04,6,16,Math.PI),mkMat('bone','#efe6d2'));const x=3.2+i*.22,z=-1.8;r.position.set(x,hAt(ter,x,z)+.1,z);r.rotation.y=Math.PI/2;bones.add(r)}sc.add(bones);
  addU(particles(80,[30,4,30],.1,'#ffe9b8',{add:true,hover:true,op:.35,seed:64}));
  const hemi=new THREE.HemisphereLight('#ffe9c4','#a0703a',1.0);sc.add(hemi);const sun=new THREE.DirectionalLight('#fff3dc',3.0);sun.position.set(8,16,-6);sc.add(sun);G.sun=sun;G.ground=ter;G.fogColor='#f3dcb0'}
 else if(area==='machi'){
  sc.fog=new THREE.Fog('#141a2e',14,90);sc.add(sky('#070a1c','#2a2c55',{sun:[0,1,0],sunC:'#000',sunS:0}));sc.add(stars(900));
  const moon=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:'#fff6d8'}));moon.position.set(120,110,-220);sc.add(moon);
  const ter=terrain({key:'machi',c1:'#3a3a44',c2:'#2a2a33',amp:.25,size:160,seg:60});sc.add(ter);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(9,140),new THREE.MeshStandardMaterial({color:'#2b2b33',roughness:.95}));road.rotation.x=-Math.PI/2;road.position.set(-6,.02,0);road.receiveShadow=true;sc.add(road);
  for(let i=-14;i<14;i++){const st=new THREE.Mesh(new THREE.PlaneGeometry(.3,2.4),new THREE.MeshStandardMaterial({color:'#e8e2c8',roughness:.9}));st.rotation.x=-Math.PI/2;st.position.set(-6,.03,i*5);sc.add(st)}
  const curb=new THREE.Mesh(new THREE.BoxGeometry(.4,.25,140),new THREE.MeshStandardMaterial({color:'#8a8a90'}));curb.position.set(-1.3,.12,0);sc.add(curb);
  /* たてもの */
  const winTex=canvasWindows();const bg=new THREE.BoxGeometry(1,1,1);const bm=new THREE.MeshStandardMaterial({color:'#6a6a7c',roughness:.85,map:winTex,emissive:'#ffd38a',emissiveMap:winTex,emissiveIntensity:.9});
  const r=mulberry(71);for(let i=0;i<34;i++){const side=i%2?1:-1;const w=4+r()*5,h=5+r()*14,d=4+r()*4;const x=side>0?6+r()*10:-16-r()*10;const z=-60+i*3.6+r()*2;if(Math.abs(z)<7&&side>0)continue;const m=new THREE.Mesh(bg,bm.clone());m.material.color.setHSL(.62+r()*.08,.12,.28+r()*.2);m.material.map=winTex;m.scale.set(w,h,d);m.position.set(x,h/2,z);m.castShadow=true;m.receiveShadow=true;sc.add(m)}
  /* がいとう */
  for(const z of[-14,-4,6,16]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,4.2,8),new THREE.MeshStandardMaterial({color:'#3a3f4a'}));pole.position.set(-1.9,2.1,z);sc.add(pole);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),new THREE.MeshBasicMaterial({color:'#ffe7b0'}));head.position.set(-1.9,4.25,z);sc.add(head);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#ffdc9a',transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(2.4);sp.position.copy(head.position);sc.add(sp);if(Math.abs(z-1)<=5){const l=new THREE.PointLight('#ffd9a0',3.2,16,2);l.position.set(-1.9,4.0,z);sc.add(l)}}
  /* いけがき・ゴミばこ */
  const hedge=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.0,8),new THREE.MeshStandardMaterial({color:'#24402a',roughness:1}));hedge.position.set(3.6,.5,-5);hedge.castShadow=true;sc.add(hedge);
  const can=new THREE.Mesh(new THREE.CylinderGeometry(.35,.3,.9,12),new THREE.MeshStandardMaterial({color:'#4a7a9a',roughness:.6,metalness:.4}));can.position.set(2.6,.45,2.2);can.castShadow=true;sc.add(can);
  addU(particles(40,[20,5,20],.08,'#9fb6ff',{add:true,hover:true,twinkle:true,op:.35,seed:72}));
  const hemi=new THREE.HemisphereLight('#4a5a9a','#1a1620',.8);sc.add(hemi);const sun=new THREE.DirectionalLight('#9fb4e6',1.2);sun.position.set(6,12,-8);sc.add(sun);G.sun=sun;G.ground=ter;G.night=true;G.fogColor='#141a2e'}
 else{ /* sora：高い がけの 上 */
  sc.fog=new THREE.Fog('#cfe6ff',40,160);sc.add(sky('#3f8fdc','#dfeeff',{sun:[.5,.6,-.6],sunC:'#fff8e0',sunS:1.4}));
  const ter=terrain({key:'sora',c1:'#8a9a7a',c2:'#6a7a5a',c3:'#dfe6ea',amp:1.0,size:60,seg:60});sc.add(ter);
  const cliff=new THREE.Mesh(new THREE.CylinderGeometry(28,22,40,24,1,true),mkMat('rock','#6d6a66'));cliff.position.y=-20;sc.add(cliff);
  const clouds=new THREE.Group();const r=mulberry(51);for(let i=0;i<70;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:i%3?'#ffffff':'#eef4ff',transparent:true,opacity:.8,depthWrite:false}));const a=r()*Math.PI*2,d=34+r()*140;sp.position.set(Math.cos(a)*d,(i<40?-14+r()*12:-2+r()*10),Math.sin(a)*d);sp.scale.set(26+r()*50,12+r()*14,1);sp.userData.v=.2+r()*.4;clouds.add(sp)}sc.add(clouds);up.push(t=>{clouds.children.forEach((s,i)=>{s.position.x+=Math.sin(t*.05+i)*.012})});
  sc.add(mountains('#7a92a8','#f6f9ff',{d0:150,seed:9}));
  sc.add(plants(ter,{n:120,col:'#9fb86a',tex:TEX.grassA(),rmin:1.2,rmax:18,smin:.4,smax:.8,seed:52}));
  addU(scatter(rockGeo(),mkMat('rock','#8a8580',{vc:1}),16,{rmin:3,rmax:18,smin:.3,smax:1.0,y:(x,z)=>hAt(ter,x,z)-.2,seed:53,shadow:true,avoid:avoidCam}));
  const hemi=new THREE.HemisphereLight('#e6f2ff','#6a7a5a',1.1);sc.add(hemi);const sun=new THREE.DirectionalLight('#fff7e6',2.6);sun.position.set(8,14,-8);sc.add(sun);G.sun=sun;G.ground=ter;G.fogColor='#cfe6ff'}
 /* かげ */
 const s=G.sun;s.castShadow=true;s.shadow.mapSize.set(opt.shadow||1536,opt.shadow||1536);s.shadow.camera.near=1;s.shadow.camera.far=60;const ext=12;s.shadow.camera.left=-ext;s.shadow.camera.right=ext;s.shadow.camera.top=ext;s.shadow.camera.bottom=-ext;s.shadow.bias=-.0008;s.shadow.normalBias=.03;s.target.position.set(0,0,0);sc.add(s.target);
 /* リムライト */
 const rim=new THREE.DirectionalLight(G.night?'#8fb4ff':'#ffe8c8',G.night?.7:.9);rim.position.set(-6,5,8);sc.add(rim);
 G.groundY=(x,z)=>hAt(G.ground,x,z);
 return G}

/* ===== しげみ（UMAが かくれている） ===== */
export function buildBush(){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(.7,16,12),new THREE.MeshStandardMaterial({color:'#1e4a26',roughness:1}));core.scale.set(1.2,.9,1);core.position.y=.55;g.add(core);
 const n=170,leaf=new THREE.PlaneGeometry(.42,.42);const m=new THREE.MeshStandardMaterial({color:'#3a8a44',map:TEX.leaf(),alphaMap:TEX.leaf(),alphaTest:.5,side:THREE.DoubleSide,roughness:.85});const im=new THREE.InstancedMesh(leaf,m,n);const lc=new THREE.Color();const r=mulberry(17);const base=[];const M=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(1,1,1);
 for(let i=0;i<n;i++){const a=r()*Math.PI*2,e=(r()-.35)*Math.PI;const R=.72+r()*.25;p.set(Math.cos(a)*Math.cos(e)*R*1.2,.55+Math.sin(e)*R*.9,Math.sin(a)*Math.cos(e)*R);const nrm=p.clone().setY(p.y-.55).normalize();q.setFromUnitVectors(new THREE.Vector3(0,0,1),nrm);q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),r()*6.28));base.push([p.clone(),q.clone()]);M.compose(p,q,s);im.setMatrixAt(i,M);lc.setHSL(.32+r()*.05,.5,.22+r()*.2);im.setColorAt(i,lc)}
 im.castShadow=true;im.receiveShadow=true;g.add(im);
 g.userData.level=0;g.userData.update=(t)=>{const lv=g.userData.level;const amp=[0.02,.06,.11,.18][Math.min(3,lv)];const f=[1.2,2,3.2,5][Math.min(3,lv)];for(let i=0;i<n;i++){const [bp,bq]=base[i];const w=Math.sin(t*f+i*.7)*amp;q.copy(bq).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),w));p.copy(bp);p.x+=Math.sin(t*f*1.1+i)*amp*.3;M.compose(p,q,s);im.setMatrixAt(i,M)}im.instanceMatrix.needsUpdate=true};
 return g}
