import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CLOCK, TEX, disposeAll, mkMat } from './core.js?v=aa81bee1';
import { buildCreature } from './creature.js?v=aa81bee1';
import { buildEnv } from './env.js?v=aa81bee1';
import { buildHide } from './hide.js?v=aa81bee1';
import { buildElem } from './elem.js?v=aa81bee1';

const GFX={ok:false,busy:false};
let R=null,PM=null,envTex=null;const DPR=Math.min(window.devicePixelRatio||1,2);
let glDownUntil=0,glLostAt=[];/* WebGL が 消えた 時こく（つづけて 何回も 消える ときは 30秒 休む） */
/* 画面ごとの 重さの せってい：strip（もんだい中）と home は かるく、encounter（出会い）と viewer（図かん）は きれいに */
const Q={pr:DPR,shadow:1024,bloom:true,res:48,thumbRes:30,prOf:{strip:Math.min(DPR,1.25),home:Math.min(DPR,1.5),encounter:DPR,viewer:DPR,elem:DPR},shellOf:{strip:.5,home:.6,encounter:.8,viewer:.8},resOf:{strip:36,home:40,encounter:48,viewer:48}};
/* iPadの Safariは コアが 8こ 未満だと いつも「4」と 答える（6コアの iPad mini なども 4）。iPadは コア数では きめず、おそい ときだけ 下の しくみ（コマ落ちで 画質を 下げる）に まかせる */
const isPad=/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const lowEnd=window.__lowEnd!=null?!!window.__lowEnd:(/iPhone|iPod/.test(navigator.userAgent)||(!isPad&&navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4));
/* iPad（Retina）は もんだい中・ホームも 画面の こまかさ いっぱいで えがく（前は 1.25〜1.5倍で 少し ぼやけて いた）。おそい 機種では 下の しくみが 自どうで 下げる */
if(isPad&&!lowEnd){Q.prOf.strip=DPR;Q.prOf.home=DPR}
if(lowEnd){Q.shadow=768;Q.bloom=false;Q.prOf={strip:1,home:1,encounter:Math.min(DPR,1.5),viewer:Math.min(DPR,1.5),elem:Math.min(DPR,1.5)};Q.shellOf={strip:.4,home:.5,encounter:.6,viewer:.6};Q.resOf={strip:32,home:36,encounter:40,viewer:40}}
function renderer(){if(R)return R;if(performance.now()<glDownUntil)return null;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.setPixelRatio(Q.pr);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.outputColorSpace=THREE.SRGBColorSpace;R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
 R.debug.checkShaderErrors=!!window.__glcheck;const cvs=R.domElement;cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();if(R&&R.domElement===cvs)glLost()});
 PM=new THREE.PMREMGenerator(R);envTex=PM.fromScene(new RoomEnvironment(),.04).texture;GFX.ok=true}catch(e){GFX.ok=false;R=null}return R}

/* ===== サムネイル（図かん・カード用） ===== */
const TH={},thQ=[],PEND={};let thBusy=false,R2=null,thScene=null,thCam=null;
/* その場で 作る サムネイルは 重い（1まい ごとに 少し 画面が 止まる）。もんだい中・ペンで 書いて いる 間・さわって いる 間は 作らず、手が 止まって から 少しずつ 作る */
let quietMode=false,lastIn=-1e9,actAt=performance.now(),pumpT=null;for(const t of['pointerdown','pointermove','touchmove','wheel','scroll','keydown'])addEventListener(t,()=>{lastIn=actAt=performance.now()},{passive:true,capture:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)actAt=performance.now()});
function thumbRenderer(){if(R2)return R2;R2=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R2.debug.checkShaderErrors=!!window.__glcheck;{const c2=R2.domElement;c2.addEventListener('webglcontextlost',e=>{e.preventDefault();if(R2&&R2.domElement===c2){R2=null;thScene=null;thCam=null}})}R2.setPixelRatio(1);R2.setSize(window.__thsize||256,window.__thsize||256);R2.toneMapping=THREE.ACESFilmicToneMapping;R2.toneMappingExposure=1.05;R2.outputColorSpace=THREE.SRGBColorSpace;R2.shadowMap.enabled=true;R2.shadowMap.type=THREE.PCFSoftShadowMap;
 thScene=new THREE.Scene();const pm=new THREE.PMREMGenerator(R2);thScene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;thScene.environmentIntensity=.75;
 const key=new THREE.DirectionalLight('#fff4e0',2.4);key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;key.shadow.bias=-.001;thScene.add(key);
 const fill=new THREE.DirectionalLight('#cfe3ff',.9);fill.position.set(-4,2,2);thScene.add(fill);const rim=new THREE.DirectionalLight('#ffd9b0',1.2);rim.position.set(-2,4,-5);thScene.add(rim);
 thScene.add(new THREE.HemisphereLight('#eef4ff','#6a5a4a',.5));
 const disc=new THREE.Mesh(new THREE.CircleGeometry(3,32),new THREE.ShadowMaterial({opacity:.28}));disc.rotation.x=-Math.PI/2;disc.receiveShadow=true;thScene.add(disc);
 thCam=new THREE.PerspectiveCamera(32,1,.05,100);return R2}
function frameCamera(cam,obj,aspect,pad=1.1,dir=[1,.42,1.25]){const bb=new THREE.Box3().setFromObject(obj);const size=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());cam.aspect=aspect;cam.updateProjectionMatrix();const v=new THREE.Vector3(...dir).normalize();
 const corners=[];for(let i=0;i<8;i++)corners.push(new THREE.Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z));
 let d=size.length();const p=new THREE.Vector3();
 for(let it=0;it<6;it++){cam.position.copy(c).addScaledVector(v,d);cam.lookAt(c);cam.updateMatrixWorld();let m=0;for(const k of corners){p.copy(k).project(cam);m=Math.max(m,Math.abs(p.x),Math.abs(p.y))}if(!isFinite(m)||m<=0)break;d*=m*pad;}
 cam.position.copy(c).addScaledVector(v,d);cam.lookAt(c);return{c,size,d}}
/* 図かんの 3D用：ぐるっと 回しても はみ出さない いちばん 近い きょりに する（球で 合わせる） */
function frameSphere(cam,obj,aspect,pad=1.06,dir=[1,.35,1.3]){obj.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(obj);const size=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());const half=size.length()/2;let R=0;const p=new THREE.Vector3();
 obj.traverse(n=>{if(!n.isMesh||n.isInstancedMesh||!n.visible||!n.geometry||!n.geometry.attributes.position)return;const P=n.geometry.attributes.position;const st=Math.max(1,Math.floor(P.count/400));for(let i=0;i<P.count;i+=st){R=Math.max(R,p.fromBufferAttribute(P,i).applyMatrix4(n.matrixWorld).distanceTo(c))}});
 R=Math.min(half,Math.max(R,half*.72))||half||1;cam.aspect=aspect;cam.updateProjectionMatrix();const vf=cam.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*aspect);const d=R/Math.sin(Math.min(vf,hf))*pad;const v=new THREE.Vector3(...dir).normalize();cam.position.copy(c).addScaledVector(v,d);cam.lookAt(c);return{c,size,d}}
/* サムネイル用：実さいの 形に ぴったり 合わせて うつす（大きく 見える） */
function frameTight(cam,obj,pad=1.05,dir=[1,.38,1.25]){obj.updateMatrixWorld(true);const pts=[];const v=new THREE.Vector3();obj.traverse(n=>{if(!n.isMesh||!n.visible||!n.geometry||!n.geometry.attributes.position)return;const P=n.geometry.attributes.position;const st=Math.max(1,Math.floor(P.count/500));for(let i=0;i<P.count;i+=st){pts.push(v.fromBufferAttribute(P,i).applyMatrix4(n.matrixWorld).clone())}});
 obj.traverse(n=>{if(!n.isSprite||!n.visible||n.material.blending===THREE.AdditiveBlending)return;const w=new THREE.Vector3();n.getWorldPosition(w);const sx=n.scale.x*.32,sy=n.scale.y;pts.push(w.clone().add(new THREE.Vector3(0,sy*(1-n.center.y)*.9,0)),w.clone().add(new THREE.Vector3(sx,sy*.3,0)),w.clone().add(new THREE.Vector3(-sx,sy*.3,0)),w.clone().add(new THREE.Vector3(0,sy*.3,sx)),w.clone().add(new THREE.Vector3(0,sy*.3,-sx)))});
 if(pts.length<8)return frameCamera(cam,obj,1,pad,dir);const bb=new THREE.Box3().setFromPoints(pts);const c=bb.getCenter(new THREE.Vector3());const d0=new THREE.Vector3(...dir).normalize();let d=bb.getSize(new THREE.Vector3()).length()*1.6;cam.aspect=1;cam.updateProjectionMatrix();const p=new THREE.Vector3(),rt=new THREE.Vector3(),up=new THREE.Vector3();const th=Math.tan(cam.fov*Math.PI/360);
 for(let it=0;it<10;it++){cam.position.copy(c).addScaledVector(d0,d);cam.lookAt(c);cam.updateMatrixWorld();let x0=9,x1=-9,y0=9,y1=-9;for(const k of pts){p.copy(k).project(cam);if(p.x<x0)x0=p.x;if(p.x>x1)x1=p.x;if(p.y<y0)y0=p.y;if(p.y>y1)y1=p.y}
  if(!isFinite(x0)||!isFinite(y0))break;rt.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);const hh=th*d;c.addScaledVector(rt,(x0+x1)/2*hh).addScaledVector(up,(y0+y1)/2*hh);const m=Math.max((x1-x0)/2,(y1-y0)/2);if(m<=0)break;d*=Math.max(.5,Math.min(2,m*pad))}
 cam.position.copy(c).addScaledVector(d0,d);cam.lookAt(c)}
/* うつす 向き：よこ長の 生きものは よこから、4本足は ななめ前から、人がたは 少し ななめ */
const PROF=new Set(['lake','serp','fish','centipede','cloth']);const SIDE=new Set(['croc','worm','quad','dino','dragon','ryu','tsuchi','turtle','sphinx','frog','spider','orochi','naga','mer','bug','octopus']);const SIDE2=new Set(['fly','jelly','glider']);
const yawOf=(u,k=1)=>{const o=u.o||{};if(o.yaw!=null)return o.yaw;const tp=u.tp;return(PROF.has(tp)?Math.PI*.07:(tp==='fly'&&o.type==='rod')?-Math.PI*.1:SIDE.has(tp)?-Math.PI*.1:SIDE2.has(tp)?-Math.PI*.2:-Math.PI*.24)*k};
function makeCreature(u,o){const cr=buildCreature(u,o);const g=cr.group;const fd=cr.faceDir;const yaw=Math.atan2(fd[0],fd[2]);const def=yawOf(u,.9);g.rotation.y=(o.yaw??def)-yaw+Math.PI/2;return cr}
/* シルエット：体（SDF）は シェーダーで、つばさ・目・角などは 色を 黒く、光は けす。v=1で まっくろ */
const SILC=new THREE.Color('#15111a');
function setSil(cr,v){if(cr._silv!==undefined&&Math.abs(cr._silv-v)<.004)return;cr._silv=v;cr.group.traverse(n=>{if(n.isSprite||n.isLight){const ud=n.userData;if(ud.vis0===undefined)ud.vis0=n.visible;n.visible=v<.5?ud.vis0:false;return}
 const m=n.material;if(!m)return;const ud=m.userData||(m.userData={});if(ud.shader){ud.shader.uniforms.uSil.value=v}else ud.sil0=v;
 if(!ud.isSdf){if(!ud.col0){ud.col0=m.color?m.color.clone():null;ud.em0=m.emissive?m.emissive.clone():null;ud.map0=m.map||null;ud.env0=m.envMapIntensity;ud.met0=m.metalness;ud.rou0=m.roughness;ud.she0=m.sheen;ud.cc0=m.clearcoat;ud.op0=m.opacity}
  if(ud.col0&&m.color)m.color.copy(ud.col0).lerp(SILC,v);if(ud.em0&&m.emissive)m.emissive.copy(ud.em0).multiplyScalar(1-v);const dark=v>.5;
  if(m.isSpriteMaterial||m.isPointsMaterial){m.opacity=ud.op0*(1-v);return}
  const map=dark?null:ud.map0;if(m.map!==map){m.map=map;m.needsUpdate=true}if(ud.env0!==undefined)m.envMapIntensity=ud.env0*(1-v);if(ud.met0!==undefined)m.metalness=dark?0:ud.met0;if(ud.rou0!==undefined)m.roughness=dark?1:ud.rou0;if(ud.she0!==undefined)m.sheen=dark?0:ud.she0;if(ud.cc0!==undefined)m.clearcoat=dark?0:ud.cc0;if(m.transparent&&ud.op0<1)m.opacity=dark?1:ud.op0}})}

/* やきこみ サムネイル：1まいずつの ファイルでは なく、いくつかの「パック」（thumbs/pN.bin）に まとめて ある。index.json に「どの パックの 何バイト目から 何バイト」が 入っている */
const VQ=(()=>{try{return new URL(import.meta.url).search||''}catch(e){return ''}})();
const BAKED=new Map();let bakedReady=null,PACKS=[];const packBuf={},bakedUrls={};
function bakedList(){if(bakedReady)return bakedReady;bakedReady=fetch('thumbs/index.json'+VQ).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.i){PACKS=j.p||[];for(const k in j.i)BAKED.set(k,j.i[k])}return BAKED}).catch(()=>BAKED);return bakedReady}
function packOf(n){if(!packBuf[n]){packBuf[n]=fetch('thumbs/'+PACKS[n]+VQ).then(r=>{if(!r.ok)throw new Error('pack '+n);return r.arrayBuffer()});packBuf[n].catch(()=>{delete packBuf[n]})}return packBuf[n]}
async function bakedUrl(k){if(bakedUrls[k])return bakedUrls[k];const e=BAKED.get(k);const buf=await packOf(e[0]);if(e[1]+e[2]>buf.byteLength)throw new Error('pack range');return bakedUrls[k]||(bakedUrls[k]=URL.createObjectURL(new Blob([new Uint8Array(buf,e[1],e[2])],{type:'image/webp'})))}
async function thumb(u,o={}){const key=u.id+'|'+(o.look||0)+'|'+(o.sil?1:0);if(TH[key])return TH[key];if(!o.nobake){await bakedList();if(!(o.look||0)){const bk=u.id+(o.sil?'_s':'');if(BAKED.has(bk)){try{return await bakedUrl(bk)}catch(e){/* パックが 読めない ときは その場で 作る */}}}}const cached=await idbGet(key);if(cached){TH[key]=cached;return cached}
 /* 同じ 絵を 2回 たのまれても 1回だけ 作る */
 if(PEND[key])return PEND[key];return PEND[key]=new Promise(res=>{thQ.push({u,o,key,res:url=>{delete PEND[key];res(url)}});pump()})}
function pump(){if(thBusy||!thQ.length)return;if(!window.__thnow&&(quietMode||inkHold||performance.now()-lastIn<400)){clearTimeout(pumpT);pumpT=setTimeout(pump,quietMode?800:250);return}thBusy=true;const job=thQ.shift();setTimeout(()=>{try{if(TH[job.key]){job.res(TH[job.key]);thBusy=false;pump();return}const r=thumbRenderer();const cr=buildCreature(job.u,{look:job.o.look||0,res:Q.thumbRes,shells:true,shellMul:.6});const g=cr.group;const fd=cr.faceDir;g.rotation.y=yawOf(job.u)-Math.atan2(fd[0],fd[2])+Math.PI/2;
  if(job.o.sil){g.traverse(n=>{if(n.isMesh){n.material=new THREE.MeshBasicMaterial({color:'#1a1a22',side:(n.material&&n.material.side)||THREE.FrontSide});n.castShadow=false}if(n.isSprite||n.isPoints||n.isLight)n.visible=false})}
  thScene.add(g);const bb=new THREE.Box3().setFromObject(g);g.position.y-=bb.min.y+(cr.water?cr.sink:0);let wd=null;if(cr.water&&!job.o.sil){wd=new THREE.Mesh(new THREE.CircleGeometry(4,40),new THREE.MeshPhysicalMaterial({color:'#4fa8dc',roughness:.1,transparent:true,opacity:.55,clearcoat:1}));wd.rotation.x=-Math.PI/2;wd.position.y=.001;thScene.add(wd)}frameTight(thCam,g,1.07,[1,.38,1.25]);CLOCK.value=1.3;r.render(thScene,thCam);if(wd){thScene.remove(wd);wd.geometry.dispose();wd.material.dispose()}const url=r.domElement.toDataURL('image/png');thScene.remove(g);disposeAll(g);TH[job.key]=url;idbPut(job.key,url);job.res(url)}catch(e){console.warn('thumb',String(e&&e.stack||e).slice(0,400));job.res('')}thBusy=false;clearTimeout(pumpT);pumpT=setTimeout(pump,window.__thnow?0:40)},0)}
/* IndexedDB キャッシュ */
let dbP=null;function db(){if(dbP)return dbP;dbP=new Promise(res=>{try{const rq=indexedDB.open('uma-tanken',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('thumbs');rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(null)}catch(e){res(null)}});return dbP}
async function idbGet(k){const d=await db();if(!d)return null;return new Promise(res=>{try{const t=d.transaction('thumbs').objectStore('thumbs').get('v4:'+k);t.onsuccess=()=>res(t.result||null);t.onerror=()=>res(null)}catch(e){res(null)}})}
async function idbPut(k,v){const d=await db();if(!d)return;try{d.transaction('thumbs','readwrite').objectStore('thumbs').put(v,'v4:'+k)}catch(e){}}

/* ===== 画めんに 出す ===== */
let V=null; /* 今の ビュー */
const envCache={};
function getEnv(area){if(envCache[area])return envCache[area];const e=buildEnv(area,{shadow:Q.shadow});e.scene.environment=envTex;e.scene.environmentIntensity=(area==='are'||area==='machi')?.25:.55;const keys=Object.keys(envCache);if(keys.length>=2){const k=keys[0];envCache[k].dispose();delete envCache[k]}envCache[area]=e;return e}
function studio(){const sc=new THREE.Scene();sc.environment=envTex;sc.environmentIntensity=.8;sc.background=null;const key=new THREE.DirectionalLight('#fff4e0',2.2);key.position.set(3,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.bias=-.001;sc.add(key);const fill=new THREE.DirectionalLight('#cfe3ff',.8);fill.position.set(-4,2,2);sc.add(fill);const rim=new THREE.DirectionalLight('#ffd9b0',1.1);rim.position.set(-2,4,-5);sc.add(rim);sc.add(new THREE.HemisphereLight('#eef4ff','#6a5a4a',.5));const disc=new THREE.Mesh(new THREE.CircleGeometry(4,40),new THREE.ShadowMaterial({opacity:.25}));disc.rotation.x=-Math.PI/2;disc.receiveShadow=true;sc.add(disc);return{scene:sc,update:()=>{},dispose:()=>disposeAll(sc),groundY:()=>0}}
function room(kind){ /* おへや */
 if(kind==='tent')return Object.assign(getEnv('mori'),{room:'tent'});if(kind==='beach')return getEnv('mizu');if(kind==='night')return getEnv('are');if(kind==='castle')return getEnv('sora');
 const sc=new THREE.Scene();sc.environment=envTex;sc.environmentIntensity=.6;sc.background=new THREE.Color('#f6e7c9');
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),mkMat('bark','#c89a63'));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.material.normalMap.repeat.set(8,8);sc.add(floor);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,12),new THREE.MeshStandardMaterial({color:'#fbe9c8',roughness:1}));wall.position.set(0,6,-6);sc.add(wall);
 const rug=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),new THREE.MeshStandardMaterial({color:'#e8696f',roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.y=.01;rug.receiveShadow=true;sc.add(rug);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.8),new THREE.MeshBasicMaterial({color:'#dff4ff'}));win.position.set(-3.2,3.2,-5.95);sc.add(win);const frame=new THREE.Mesh(new THREE.PlaneGeometry(2.7,3.1),new THREE.MeshStandardMaterial({color:'#8a5a2b'}));frame.position.set(-3.2,3.2,-5.97);sc.add(frame);
 const key=new THREE.DirectionalLight('#fff1d6',2.2);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;sc.add(key);sc.add(new THREE.HemisphereLight('#fff7e6','#8a6a4a',.8));const lamp=new THREE.PointLight('#ffd9a0',1.4,12,2);lamp.position.set(3,3.5,1);sc.add(lamp);
 return{scene:sc,update:()=>{},dispose:()=>disposeAll(sc),groundY:()=>0}}

function mount(kind,el,p={}){unmount();const r=renderer();if(!r)return null;
 r.setPixelRatio(Q.prOf[kind]||Q.pr);el.appendChild(r.domElement);const cam=new THREE.PerspectiveCamera(36,1,.05,600);
 const v=V={kind,el,cam,t0:performance.now(),objs:[],ctl:null,composer:null,fps:kind==='strip'||kind==='home'?30:60,last:0,alive:true,p,upd:[],visible:true};if(IO){IO.disconnect();IO.observe(el)}
 const size=()=>{const w=el.clientWidth||300,h=el.clientHeight||200;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(v.composer)v.composer.setSize(w,h);v.w=w;v.h=h};
 v.size=size;v.ro=new ResizeObserver(()=>{size();if(v.frame)v.frame()});v.ro.observe(el);size();
 if(kind==='strip')setupStrip(v);else if(kind==='encounter')setupEncounter(v);else if(kind==='viewer')setupViewer(v);else if(kind==='home')setupHome(v);else if(kind==='elem')setupElem(v);
 if(Q.bloom&&(kind==='encounter'||kind==='viewer'||(kind==='elem'&&p.dark))){const c=new EffectComposer(r);c.addPass(new RenderPass(v.scene,cam));const b=new UnrealBloomPass(new THREE.Vector2(v.w,v.h),.45,.55,.88);b.resolution.set(Math.floor(v.w/2),Math.floor(v.h/2));c.addPass(b);c.addPass(new OutputPass());v.composer=c;c.setSize(v.w,v.h)}
 actAt=performance.now();kick();return v}
/* 画面を 作りなおした あと、同じ 3Dを 新しい 入れものに つけなおす */
function attach(el){if(!V||!R)return false;const v=V;if(v.el===el&&R.domElement.parentNode===el)return true;v.el=el;el.appendChild(R.domElement);if(v.ro){v.ro.disconnect();v.ro.observe(el)}if(IO){IO.disconnect();v.visible=true;IO.observe(el)}if(v.size)v.size();return true}
function unmount(){if(!V)return;const v=V;V=null;v.alive=false;if(v.ro)v.ro.disconnect();if(v.ctl)v.ctl.dispose();if(v.composer)v.composer.dispose();for(const o of v.objs){if(o.parent)o.parent.remove(o);if(!(o.userData&&o.userData.cached))disposeAll(o)}if(v.ownScene)v.ownScene.dispose();if(v.env&&v.env.scene){v.env.scene.fog=v.env.fog0||v.env.scene.fog}if(R&&R.domElement.parentNode)R.domElement.parentNode.removeChild(R.domElement)}
let paused=false,slowMode=false,inkHold=false;/* inkHold：ペンで 書いて いる 間は 3Dを 止める（ペンの 線を おくらせない） */
/* 画めんの 外に ある ときは えがかない */
const IO=('IntersectionObserver'in window)?new IntersectionObserver(es=>{for(const e of es){if(V&&e.target===V.el)V.visible=e.isIntersecting}},{threshold:0}):null;
/* えがく ループは 1本だけ（前は 3Dを 出しなおす たびに 1本ずつ ふえて いた） */
let loopOn=false,capIv=0,capFast=0;const DBG={ticks:0,renders:0,lower:0,probe:0};
const IDLE_SLOW=90000,IDLE_STOP=300000;/* 90秒 さわらないと ゆっくり、5分で 止める（さわれば すぐ もどる） */
function kick(){if(!loopOn){loopOn=true;requestAnimationFrame(loop)}}
/* おもい とき：その 画面の こまかさを 1だん 下げる */
function lowerQ(v){const k=v.kind;if((Q.prOf[k]||1)<=1)return;Q.prOf[k]=Math.max(1,Q.prOf[k]-.5);R.setPixelRatio(Q.prOf[k]);if(v.composer)v.composer.setPixelRatio(Q.prOf[k]);DBG.lower++;if(Q.prOf[k]<=1&&v.composer){Q.bloom=false;try{v.composer.dispose()}catch(e){}v.composer=null}}
function loop(ts){if(!V||!V.alive){loopOn=false;return}const v=V;requestAnimationFrame(loop);DBG.ticks++;
 /* 時こくは 画面の 書きかえに 合った もの（ts）を つかう。前は「今の 時こく」で くらべて いたので、わずかな ずれで 1回 とばして しまい、30回/秒の つもりが 20回/秒・60回/秒の つもりが とびとびに なって いた */
 const now=ts||performance.now();const iv=v.lt?Math.min(100,now-v.lt):0;v.lt=now;
 if(paused||inkHold||document.hidden||v.visible===false){v.wasR=false;return}
 /* しらべ中：えがかずに 6回 待って、画面の 書きかえの 間かくを はかる。えがいて いなくても 30回/秒なら、おそいのでは なく「おさえられて いる」（省電力モード など）ので 画質は 下げない */
 if(v.probe){if(iv>1)v.probe.push(iv);if(v.probe.length>=6){const a=v.probe.slice(1).sort((x,y)=>x-y),med=a[a.length>>1];v.probe=null;v.nf=0;v.acc=0;if(med>25){capIv=med;capFast=0}else lowerQ(v)}v.wasR=false;return}
 if(capIv&&iv>1){if(iv<22){if(++capFast>40)capIv=0}else capFast=0}
 const idle=now-actAt;if(idle>IDLE_STOP){v.wasR=false;return}
 const calm=slowMode||idle>IDLE_SLOW;const fps=slowMode?Math.min(v.fps,8):calm?Math.min(v.fps,12):v.fps;
 /* えがいた 次の 回が おくれたか（＝えがくのが 間に合って いないか）を ならして 見る。つづく ときは 画質を 下げる */
 if(v.wasR&&iv>1&&!calm){v.acc=(v.acc||0)*.92+iv*.08;v.nf=(v.nf||0)+1;
  if(v.nf>120&&v.acc>(capIv?capIv*1.7:30)&&(Q.prOf[v.kind]||1)>1){if(capIv){lowerQ(v);v.nf=0;v.acc=0}else{v.probe=[];DBG.probe++;v.wasR=false;return}}}
 if(now-v.last<1000/fps-3){v.wasR=false;return}
 const dt=Math.min(.05,(now-v.last)/1000||.016);v.last=now;const t=(now-v.t0)/1000;CLOCK.value=t;
 if(v.env)v.env.update(t,dt);for(const f of v.upd)f(t,dt);if(v.ctl)v.ctl.update();
 if(v.composer)v.composer.render();else R.render(v.scene,v.cam);v.wasR=true;DBG.renders++}
/* 3Dの えがき先（WebGL）が 消えた とき（iPadで ほかの アプリに 切りかえた あと など）：ぜんぶ 作りなおす。前は 3Dの せっていを「オフ」に して しまい、おうちの人の ページで もどす まで 3Dが 出なく なって いた */
function glLost(){GFX.ok=false;const now=performance.now();glLostAt=glLostAt.filter(t=>now-t<30000);glLostAt.push(now);if(glLostAt.length>=3)glDownUntil=now+30000;
 try{unmount()}catch(e){}
 for(const k of Object.keys(envCache)){try{envCache[k].dispose()}catch(e){}delete envCache[k]}
 CC.forEach(cr=>{try{cr.group.userData.cached=false;disposeAll(cr.group)}catch(e){}});CC.clear();
 const old=R;R=null;try{if(PM)PM.dispose()}catch(e){}PM=null;envTex=null;try{if(old)old.dispose()}catch(e){}
 window.dispatchEvent(new Event('gfx-lost'));let tries=0;
 const again=()=>{if(document.hidden){document.addEventListener('visibilitychange',again,{once:true});return}if(R)return;if(renderer())window.dispatchEvent(new Event('gfx-ready'));else if(++tries<12)setTimeout(again,Math.max(1500,glDownUntil-performance.now()+200))};setTimeout(again,500)}
/* 作った UMAは しばらく とっておく（同じ パートナーを 何回も 作らない） */
const CC=new Map();const CCMAX=6;
function cachedCreature(u,o){const key=u.id+'|'+(o.look||0)+'|'+o.res+'|'+(o.shellMul||1);let cr=CC.get(key);if(cr){CC.delete(key);CC.set(key,cr);const g=cr.group;g.scale.copy(cr.baseScale);g.position.set(0,0,0);cr._silv=undefined;setSil(cr,0);g.traverse(n=>{if(n.material&&n.material.userData&&n.material.userData.fade){n.material.opacity=1;n.material.transparent=n.material.userData.fade0}});const fd=cr.faceDir;const yaw=Math.atan2(fd[0],fd[2]);const def=yawOf(u,.9);g.rotation.y=(o.yaw??def)-yaw+Math.PI/2;return cr}
 cr=makeCreature(u,o);cr.baseScale=cr.group.scale.clone();cr.group.userData.cached=true;cr.group.traverse(n=>{if(n.material&&n.material.userData)n.material.userData.fade0=!!n.material.transparent});CC.set(key,cr);if(CC.size>CCMAX){const k0=CC.keys().next().value;const old=CC.get(k0);CC.delete(k0);if(!old.group.parent){old.group.userData.cached=false;disposeAll(old.group)}}return cr}
/* もんだい中は 木などの かげを 切って かるく する */
function envShadows(env,on){env.scene.traverse(o=>{if(o.isInstancedMesh)o.castShadow=on})}
function placeCreature(v,u,o={}){const cr=o.nocache?makeCreature(u,{look:o.look||0,res:o.res||Q.resOf[v.kind]||Q.res,shells:true,shellMul:o.shellMul||Q.shellOf[v.kind]||1,yaw:o.yaw}):cachedCreature(u,{look:o.look||0,res:o.res||Q.resOf[v.kind]||Q.res,shells:true,shellMul:o.shellMul||Q.shellOf[v.kind]||1,yaw:o.yaw});const g=cr.group;const bb=new THREE.Box3().setFromObject(g);const gy=v.env?v.env.groundY(o.x||0,o.z||0):0;g.position.set(o.x||0,gy-bb.min.y+(cr.water&&v.env&&v.env.water?-cr.sink+.05:0),o.z||0);if(o.scale)g.scale.multiplyScalar(o.scale);v.scene.add(g);v.objs.push(g);v.upd.push(t=>{cr.update(t);if(cr.anim.bob)g.position.y=(gy-bb.min.y)+Math.sin(t*1.6)*cr.anim.bob+(cr.anim.bob?.15:0)});return cr}

/* --- もんだい中の シーン：しげみに UMAが かくれている --- */
/* かくれ場所は たんけんごとに かわる。出会いの 場面でも 同じ ものを つかう */
let lastHide={area:'',seed:0};
function setupStrip(v){const env=v.env=getEnv(v.p.area);v.scene=env.scene;envShadows(env,false);const hs=v.p.hide??Math.floor(Math.random()*9973);lastHide={area:v.p.area,seed:hs};const bush=buildHide(v.p.area,hs);bush.position.set(0,env.groundY(0,0),0);v.scene.add(bush);v.objs.push(bush);v.upd.push(t=>bush.userData.update(t));v.bush=bush;
 if(env.night){const sp=new THREE.SpotLight('#ffe4b8',22,18,Math.PI*.3,.6,1.4);sp.position.set(-2.5,4.5,4);sp.target.position.set(0,.8,0);v.scene.add(sp,sp.target);v.objs.push(sp,sp.target)}
 if(v.p.uma){const cr=placeCreature(v,v.p.uma,{res:Q.resOf.strip,z:-1.1,x:-.2,yaw:-.6});/* 大きな UMAでも かくれられる ように、かくれ場所を UMAの 大きさに 合わせる */{const sz=new THREE.Box3().setFromObject(cr.group).getSize(new THREE.Vector3());bush.scale.setScalar(THREE.MathUtils.clamp(Math.max(sz.y*.62,Math.max(sz.x,sz.z)*.42),1,1.55))}setTimeout(()=>setSil(cr,1-(v.p.progress||0)),0);v.cre=cr;v.upd.push(()=>{const want=1-Math.min(1,v.progress??v.p.progress??0);cr._s=(cr._s??want)+(want-(cr._s??want))*.05;setSil(cr,cr._s)})}
 if(v.p.partner){const pr=placeCreature(v,v.p.partner,{look:v.p.look||0,res:Q.resOf.strip,x:1.0,z:1.9,yaw:1.1,scale:.7});v.upd.push(t=>pr.update(t))}
 /* カメラ：よこ長の わく（k=0）と、たてに 高い わく（k=1：よこ向きの 左の れつ）で 位置を かえる。高い わくでは 少し 近づいて、しげみと パートナーが 大きく うつる ように する */
 const C={k:0};const cp=()=>[-3.2+.9*C.k,1.7+.05*C.k,5.2-.2*C.k],lk=()=>[-.2+.35*C.k,.9-.05*C.k,.5*C.k];
 v.cam.position.set(...cp());v.cam.lookAt(...lk());v.upd.push(t=>{const p=cp();v.cam.position.x=p[0]+Math.sin(t*.3)*.15;v.cam.position.y=p[1]+Math.sin(t*.5)*.05;v.cam.position.z=p[2];v.cam.lookAt(...lk())});
 /* わくが たてに 高い とき（よこ向きの 左の れつ など）は、見える よこはばが せまく ならない ように 画角を 広げる（パートナーが 切れない ように） */
 const fit=()=>{const asp=v.w/v.h;C.k=THREE.MathUtils.clamp((2.6-asp)/1.6,0,1);const ht=.845-.275*C.k;/* 見える よこはばの 半分（tan） */const f=THREE.MathUtils.clamp(2*Math.atan(ht/asp)*180/Math.PI,36,60);if(Math.abs(v.cam.fov-f)>.1){v.cam.fov=f;v.cam.updateProjectionMatrix()}};fit();v.frame=fit;
 v.setLevel=lv=>{bush.userData.level=lv};v.setProgress=p=>{v.progress=p};v.setLevel(v.p.level||0)}

/* --- 出会い：しげみから UMAが とび出す --- */
function setupEncounter(v){const env=v.env=getEnv(v.p.area);v.scene=env.scene;envShadows(env,true);const bush=buildHide(v.p.area,v.p.hide??(lastHide.area===v.p.area?lastHide.seed:Math.floor(Math.random()*9973)));bush.position.set(0,env.groundY(0,0),0);v.scene.add(bush);v.objs.push(bush);bush.userData.level=3;v.upd.push(t=>bush.userData.update(t));
 const cr=makeCreature(v.p.uma,{look:v.p.look||0,res:Q.resOf.encounter,shells:true,shellMul:Q.shellOf.encounter,yaw:-.5});const g=cr.group;const bb=new THREE.Box3().setFromObject(g);const gy=env.groundY(0,0);const bsz=THREE.MathUtils.clamp((bb.max.y-bb.min.y)*.5,.9,1.6);bush.scale.setScalar(bsz);const inWater=!!(cr.water&&env.water);if(inWater){bush.visible=false}
 if(env.night){const sp=new THREE.SpotLight('#ffe4b8',26,18,Math.PI*.28,.6,1.4);sp.position.set(2.6,4.5,3.8);sp.target.position.set(0,gy+.7,0);v.scene.add(sp,sp.target);v.objs.push(sp,sp.target)}const baseY=gy-bb.min.y+(cr.water&&env.water?-cr.sink+.05:0);g.position.set(0,baseY,0);g.scale.multiplyScalar(.001);v.scene.add(g);v.objs.push(g);const sc0=cr.group.scale.x*1000;
 const size=bb.getSize(new THREE.Vector3());const big=Math.max(size.x,size.y,size.z);
 const look=new THREE.Vector3(0,Math.min(1.4,size.y*.45)+gy,0);
 const d0=2.4+big*.9,d1=1.9+big*1.15;const camA=new THREE.Vector3(2.2,1.1+gy,d0),camB=new THREE.Vector3(d1*.75,gy+.9+size.y*.35,d1*.95);
 v.cam.position.copy(camA);v.cam.lookAt(0,.6+gy,0);
 /* キラキラ */
 const N=90,pos=new Float32Array(N*3),vel=[];for(let i=0;i<N;i++){const a=Math.random()*6.28,e=Math.random()*1.4;const s=1.5+Math.random()*2.5;vel.push([Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+1,Math.sin(a)*Math.cos(e)*s]);pos[i*3+1]=-9}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({size:inWater?.3:.22,map:TEX.spark(),color:inWater?'#bfe8ff':'#fff2a8',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const pts=new THREE.Points(pg,pm);v.scene.add(pts);v.objs.push(pts);
 const esc=!!v.p.escape;let revealed=false,T0=null;
 v.upd.push((t,dt)=>{if(T0==null)T0=t;const e=t-T0;
  if(e>.9&&!revealed){revealed=true;bush.userData.level=0;if(v.p.onReveal)v.p.onReveal();for(let i=0;i<N;i++){pos[i*3]=0;pos[i*3+1]=gy+.6;pos[i*3+2]=0}}
  if(revealed){const k=Math.min(1,(e-.9)/.7);const el=k<1?1-Math.pow(2,-10*k)*Math.cos(k*Math.PI*2.2):1;g.scale.setScalar(sc0*Math.max(.001,el));
   const kb=Math.min(1,(e-.9)/.8);bush.position.z=-1.8*bsz*kb;bush.position.x=-1.5*bsz*kb;bush.position.y=gy-.5*kb;if(inWater){g.position.y=baseY-1.6*(1-el)}
   const kc=Math.min(1,Math.max(0,(e-.9)/2.4));const ease=kc<.5?2*kc*kc:1-Math.pow(-2*kc+2,2)/2;v.cam.position.lerpVectors(camA,camB,ease);v.cam.lookAt(look);
   for(let i=0;i<N;i++){const vv=vel[i];pos[i*3]+=vv[0]*dt;pos[i*3+1]+=vv[1]*dt;pos[i*3+2]+=vv[2]*dt;vv[1]-=3.5*dt}pg.attributes.position.needsUpdate=true;pm.opacity=Math.max(0,1-(e-.9)/1.6);
   if(esc){setSil(cr,.85);if(e>2.6){g.position.x-=dt*1.6;g.position.z-=dt*1.2;g.rotation.y+=dt*.3;const f=Math.max(0,1-(e-2.6)/1.6);g.traverse(n=>{if(n.material){n.material.transparent=true;n.material.opacity=f}})}}
   if(kc>=1&&!v.ctl&&!esc){v.ctl=new OrbitControls(v.cam,R.domElement);v.ctl.target.copy(look);v.ctl.enableDamping=true;v.ctl.enablePan=false;v.ctl.minDistance=1.2;v.ctl.maxDistance=d1*2.2;v.ctl.maxPolarAngle=Math.PI*.52;v.ctl.autoRotate=true;v.ctl.autoRotateSpeed=.6;R.domElement.addEventListener('pointerdown',()=>{if(v.ctl)v.ctl.autoRotate=false},{once:true})}}
  cr.update(t);if(cr.anim.bob&&revealed)g.position.y=baseY+Math.sin(t*1.6)*cr.anim.bob+.15})}

/* --- 図かんの 3D ビューア --- */
/* まっくろな かげ絵：光の 計算を しない 材質に とりかえる（図かんの まだ 会っていない UMA） */
function silHard(g){g.traverse(n=>{if(n.isSprite||n.isLight||n.isPoints){n.visible=false;return}const m=n.material;if(!m)return;const sm=new THREE.MeshBasicMaterial({color:SILC,side:m.side,alphaMap:m.alphaMap||null,alphaTest:m.alphaMap?.5:0,transparent:false,depthWrite:true,fog:false});if(m.dispose)m.dispose();n.material=sm})}
function setupViewer(v){const st=studio();v.scene=st.scene;v.ownScene=st;v.env=null;v.scene.background=new THREE.Color('#dfe9f3');const cr=placeCreature(v,v.p.uma,{look:v.p.look||0,nocache:!!v.p.sil});if(v.p.sil){silHard(cr.group);cr.update=()=>{}}
 if(cr.water){cr.group.position.y-=cr.sink;const wd=new THREE.Mesh(new THREE.CircleGeometry(6,48),new THREE.MeshPhysicalMaterial({color:'#4fa8dc',roughness:.08,transparent:true,opacity:.6,clearcoat:1,normalMap:TEX.waterN(),normalScale:new THREE.Vector2(.2,.2)}));wd.material.normalMap.repeat.set(4,4);wd.rotation.x=-Math.PI/2;wd.position.y=.001;v.scene.add(wd);v.objs.push(wd);v.upd.push(t=>{wd.material.normalMap.offset.set(t*.02,t*.01)})}
 const g=cr.group;const {c,size}=frameSphere(v.cam,g,v.w/v.h,1.06,[1,.35,1.3]);v.ctl=new OrbitControls(v.cam,R.domElement);v.ctl.target.copy(c);v.ctl.enableDamping=true;v.ctl.enablePan=false;v.ctl.minDistance=size.length()*.4;v.ctl.maxDistance=size.length()*4;v.ctl.maxPolarAngle=Math.PI*.55;v.ctl.autoRotate=true;v.ctl.autoRotateSpeed=1.0;
 R.domElement.addEventListener('pointerdown',()=>{if(v.ctl)v.ctl.autoRotate=false},{once:true});v.cre=cr}

/* --- げんそ の CG --- */
function setupElem(v){const st=studio();v.scene=st.scene;v.ownScene=st;v.env=null;const dark=!!v.p.dark;v.scene.background=new THREE.Color(dark?'#171b33':'#eef3fb');if(dark)v.scene.environmentIntensity=.5;
 const spec=Object.assign({},v.p,{dark});const o=buildElem(spec);const g=o.group;v.scene.add(g);v.objs.push(g);v.upd.push(t=>o.update(t));
 const atom=v.p.mode==='atom';const {c,size}=frameCamera(v.cam,g.userData.focus||g,v.w/v.h,atom?1.0:1.12,atom?[.5,.3,1.2]:[1,.55,1.25]);
 if(atom){/* 原子：いちばん 外の かいそうが たて・よこ どちらにも おさまる きょりに する（よこ長・たて長 どちらの 画めんでも 見切れない）。画めんの 大きさが かわったら やりなおす */const fit=()=>{const r=(g.userData.radius||1.7)*1.06;const asp=v.w/v.h;const vf=THREE.MathUtils.degToRad(v.cam.fov)/2;const hf=Math.atan(Math.tan(vf)*asp);const d=r/Math.sin(Math.min(vf,hf));const cur=v.cam.position.clone().sub(c);const dir=cur.lengthSq()>0?cur.normalize():new THREE.Vector3(.5,.3,1.2).normalize();v.cam.position.copy(c).addScaledVector(dir,d);v.cam.lookAt(c);if(v.ctl){v.ctl.minDistance=d*.5;v.ctl.maxDistance=d*2}};fit();v.frame=fit}
 else{v.cam.position.y=Math.max(v.cam.position.y,c.y+.9);v.cam.position.sub(c).multiplyScalar(.78).add(c);v.cam.lookAt(c)}
 v.ctl=new OrbitControls(v.cam,R.domElement);v.ctl.target.copy(c);v.ctl.enableDamping=true;v.ctl.enablePan=false;v.ctl.minDistance=size.length()*.45;v.ctl.maxDistance=size.length()*3;v.ctl.maxPolarAngle=Math.PI*.6;v.ctl.autoRotate=true;v.ctl.autoRotateSpeed=atom?.6:1.2;
 R.domElement.addEventListener('pointerdown',()=>{if(v.ctl)v.ctl.autoRotate=false},{once:true})}

/* --- ホーム：パートナーと おへや --- */
function setupHome(v){const env=v.env=room(v.p.room||'room');v.scene=env.scene;const cr=placeCreature(v,v.p.uma,{look:v.p.look||0});const g=cr.group;const {c,size}=frameCamera(v.cam,g,v.w/v.h,1.3,[1,.28,1.5]);v.cam.position.y=Math.max(v.cam.position.y,c.y+.25,.7);v.cam.lookAt(c.x,c.y*.9,c.z);v.cre=cr;v.upd.push(t=>{v.cam.position.x+=Math.sin(t*.4)*.002});
 if(env.room==='tent'){const tent=new THREE.Mesh(new THREE.ConeGeometry(1.6,1.9,6,1,true),new THREE.MeshStandardMaterial({color:'#e9a24a',side:THREE.DoubleSide,roughness:.9}));tent.position.set(-2.6,env.groundY(-2.6,-2)+.95,-2);v.scene.add(tent);v.objs.push(tent)}
 v.pat=()=>{const t0=performance.now();const y0=g.position.y;const f=(t)=>{const k=(performance.now()-t0)/600;if(k>=1){g.position.y=y0;return}g.position.y=y0+Math.sin(k*Math.PI)*.35*(1-k*.3);requestAnimationFrame(f)};f();
  const N=12,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=c.x+(Math.random()-.5)*.8;pos[i*3+1]=c.y+Math.random()*.4;pos[i*3+2]=c.z+(Math.random()-.5)*.8}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({size:.25,map:TEX.glow(),color:'#ff6fae',transparent:true,depthWrite:false});const pts=new THREE.Points(pg,pm);v.scene.add(pts);v.objs.push(pts);const t1=performance.now();const up=()=>{const k=(performance.now()-t1)/1200;if(k>=1||!v.alive){v.scene.remove(pts);return}for(let i=0;i<N;i++)pos[i*3+1]+=.012;pg.attributes.position.needsUpdate=true;pm.opacity=1-k;requestAnimationFrame(up)};up()}}

/* ===== エリアの サムネイル ===== */
const AT={};
async function areaThumb(area,o={}){const ak=area+(o.hide?':'+o.hide:'');if(AT[ak])return AT[ak];if(!o.nobake){await bakedList();if(BAKED.has('area_'+area)){try{return await bakedUrl('area_'+area)}catch(e){}}}const c=o.hide?null:await idbGet('area2:'+area);if(c){AT[ak]=c;return c}
 return new Promise(res=>setTimeout(()=>{try{const r=thumbRenderer();r.setSize(520,312);const env=buildEnv(area,{shadow:1024});env.scene.environment=thScene.environment;const cam=new THREE.PerspectiveCamera(42,520/312,.1,600);cam.position.set(-3.2,1.9,6.2);cam.lookAt(0,1.0,-2);const bush=buildHide(area,o.hide||0);bush.position.y=env.groundY(0,0);env.scene.add(bush);CLOCK.value=2;env.update(2,.016);r.render(env.scene,cam);const url=r.domElement.toDataURL('image/jpeg',.82);env.dispose();r.setSize(window.__thsize||256,window.__thsize||256);AT[ak]=url;if(!o.hide)idbPut('area2:'+area,url);res(url)}catch(e){console.warn('areaThumb',e);res('')}},0))}

/* さきに 作っておく（ホーム画面で えらんだ エリアと パートナー） */
let warmT=null;function warm(o={}){clearTimeout(warmT);warmT=setTimeout(()=>{try{if(!renderer())return;if(o.area&&!envCache[o.area]&&!V)getEnv(o.area);if(o.partner)cachedCreature(o.partner,{look:o.look||0,res:Q.resOf.strip,shells:true,shellMul:Q.shellOf.strip})}catch(e){}},o.delay??600)}
Object.assign(GFX,{dbg:DBG,cap:()=>capIv,init:()=>!!renderer(),thumb,areaThumb,mount,unmount,attach,warm,current:()=>V,pause:()=>{paused=true},resume:()=>{paused=false},slow:(on)=>{slowMode=!!on},hold:(on)=>{inkHold=!!on},quiet:(on)=>{quietMode=!!on;if(!on&&thQ.length){clearTimeout(pumpT);pumpT=setTimeout(pump,60)}},Q});
window.GFX=GFX;window.dispatchEvent(new Event('gfx-ready'));
export default GFX;
