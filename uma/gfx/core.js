import * as THREE from 'three';

/* ---------- ランダム・ノイズ ---------- */
export function mulberry(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const P=new Uint8Array(512);{const r=mulberry(1234);const p=[];for(let i=0;i<256;i++)p.push(i);for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const fade=t=>t*t*t*(t*(t*6-15)+10);
const grad=(h,x,y,z)=>{const u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v)};
export function noise3(x,y,z){const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);const u=fade(x),v=fade(y),w=fade(z);const A=P[X]+Y,AA=P[A]+Z,AB=P[A+1]+Z,B=P[X+1]+Y,BA=P[B]+Z,BB=P[B+1]+Z;
 const l=(t,a,b)=>a+t*(b-a);
 return l(w,l(v,l(u,grad(P[AA]&15,x,y,z),grad(P[BA]&15,x-1,y,z)),l(u,grad(P[AB]&15,x,y-1,z),grad(P[BB]&15,x-1,y-1,z))),l(v,l(u,grad(P[AA+1]&15,x,y,z-1),grad(P[BA+1]&15,x-1,y,z-1)),l(u,grad(P[AB+1]&15,x,y-1,z-1),grad(P[BB+1]&15,x-1,y-1,z-1))))}
export function fbm(x,y,z,o=4,lac=2,gain=.5){let a=.5,f=1,s=0,n=0;for(let i=0;i<o;i++){s+=a*noise3(x*f,y*f,z*f);n+=a;a*=gain;f*=lac}return s/n}
/* タイル状に つながる 2D ノイズ（テクスチャ用） */
export function tnoise(u,v,per){const x=u*per,y=v*per;const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const h=(i,j)=>P[(P[(i%per+per)%per]+(j%per+per)%per)&255]/255;const a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);const u2=fade(xf),v2=fade(yf);return a+(b-a)*u2+(c-a)*v2+(a-b-c+d)*u2*v2}
export function tfbm(u,v,per,o=4){let a=.5,s=0,n=0,p=per;for(let i=0;i<o;i++){s+=a*tnoise(u,v,p);n+=a;a*=.5;p*=2}return s/n}

/* ---------- テクスチャ（canvasで その場で 作る） ---------- */
const TC={};
export function canvasTex(key,size,draw,opts={}){
 if(TC[key])return TC[key];
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=opts.srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=4;if(opts.rep)t.repeat.set(opts.rep,opts.rep);
 TC[key]=t;return t}
/* 高さ → 法線マップ */
export function heightToNormal(key,size,hfn,strength=1.5){
 return canvasTex(key,size,(g,S)=>{const img=g.createImageData(S,S),d=img.data;const H=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)H[y*S+x]=hfn(x/S,y/S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const l=H[y*S+(x-1+S)%S],r=H[y*S+(x+1)%S],u=H[((y-1+S)%S)*S+x],dn=H[((y+1)%S)*S+x];let nx=(l-r)*strength*S/64,ny=(u-dn)*strength*S/64,nz=1;const L=Math.hypot(nx,ny,nz);nx/=L;ny/=L;nz/=L;const i=(y*S+x)*4;d[i]=(nx*.5+.5)*255;d[i+1]=(ny*.5+.5)*255;d[i+2]=(nz*.5+.5)*255;d[i+3]=255}
  g.putImageData(img,0,0)})}
export const TEX={
 skinN:()=>heightToNormal('skinN',256,(u,v)=>tfbm(u,v,24,3)*.6+tnoise(u,v,96)*.4,1.2),
 roughN:()=>heightToNormal('roughN',256,(u,v)=>tfbm(u,v,8,4),2.2),
 scaleN:()=>heightToNormal('scaleN',256,(u,v)=>{const per=12;const x=u*per,y=v*per*1.15;const r=Math.floor(y),off=(r%2)*.5;const cx=Math.floor(x-off)+off+.5,cy=r+.5;const dx=(x-cx),dy=(y-cy);const d=Math.hypot(dx,(dy+.18)*1.05);return Math.max(0,1-d*1.5)**1.2*(.75-.5*dy)+tnoise(u,v,64)*.08},2.0),
 barkN:()=>heightToNormal('barkN',256,(u,v)=>tfbm(u*0.25,v,16,4)*.7+tnoise(u*.5,v,48)*.3,2.4),
 rockN:()=>heightToNormal('rockN',256,(u,v)=>tfbm(u,v,6,5),3),
 waterN:()=>heightToNormal('waterN',256,(u,v)=>tfbm(u,v,6,4),1.4),
 slimeN:()=>heightToNormal('slimeN',256,(u,v)=>tfbm(u,v,5,3)*.8+tnoise(u,v,40)*.2,1),
 furA:()=>canvasTex('furA',512,(g,S)=>{g.fillStyle='#000';g.fillRect(0,0,S,S);const r=mulberry(77);g.lineCap='round';for(let i=0;i<16000;i++){const x=r()*S,y=r()*S,l=3+r()*9,a=.45+r()*.55,w=.8+r()*1.3;g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*3,y+l);g.stroke()}}),
 featherA:()=>canvasTex('featherA',512,(g,S)=>{g.fillStyle='#000';g.fillRect(0,0,S,S);const r=mulberry(91);g.lineCap='round';for(let i=0;i<9000;i++){const x=r()*S,y=r()*S,l=6+r()*14;g.strokeStyle=`rgba(255,255,255,${.5+r()*.5})`;g.lineWidth=1+r()*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*4,y+l);g.stroke()}}),
 leaf:()=>canvasTex('leaf',128,(g,S)=>{g.clearRect(0,0,S,S);g.fillStyle='#fff';g.beginPath();g.moveTo(S/2,2);g.bezierCurveTo(S*.95,S*.3,S*.9,S*.75,S/2,S-2);g.bezierCurveTo(S*.1,S*.75,S*.05,S*.3,S/2,2);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;g.beginPath();g.moveTo(S/2,4);g.lineTo(S/2,S-4);g.stroke()}),
 grassA:()=>canvasTex('grassA',128,(g,S)=>{g.clearRect(0,0,S,S);g.strokeStyle='#fff';g.lineCap='round';const r=mulberry(5);for(let i=0;i<9;i++){const x=10+i*13+r()*6;g.lineWidth=3+r()*3;g.beginPath();g.moveTo(x,S);g.quadraticCurveTo(x+(r()-.5)*30,S*.5,x+(r()-.5)*40,r()*18);g.stroke()}}),
 glow:()=>canvasTex('glow',128,(g,S)=>{const gr=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,S,S)}),
 flame:()=>canvasTex('flame',128,(g,S)=>{g.clearRect(0,0,S,S);const gr=g.createRadialGradient(S/2,S*.68,0,S/2,S*.62,S*.42);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(S/2,S*.02);g.bezierCurveTo(S*.62,S*.3,S*.95,S*.5,S*.86,S*.74);g.bezierCurveTo(S*.78,S*.98,S*.22,S*.98,S*.14,S*.74);g.bezierCurveTo(S*.05,S*.5,S*.42,S*.34,S/2,S*.02);g.fill()}),
 spark:()=>canvasTex('spark',64,(g,S)=>{g.clearRect(0,0,S,S);g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?S*.14:S*.48;g.lineTo(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r)}g.closePath();g.fill()}),
 ground:(key,c1,c2,per=10)=>canvasTex('g_'+key,512,(g,S)=>{const img=g.createImageData(S,S),d=img.data,A=new THREE.Color(c1),B=new THREE.Color(c2);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S;const n=tfbm(u,v,per,4)*.7+tnoise(u,v,per*8)*.3;const i=(y*S+x)*4;d[i]=(A.r+(B.r-A.r)*n)*255;d[i+1]=(A.g+(B.g-A.g)*n)*255;d[i+2]=(A.b+(B.b-A.b)*n)*255;d[i+3]=255}g.putImageData(img,0,0)},{srgb:true}),
 iris:(col)=>canvasTex('iris_'+col,128,(g,S)=>{const c=S/2;g.fillStyle='#fdfcf6';g.fillRect(0,0,S,S);const gr=g.createRadialGradient(c,c,0,c,c,c*.62);const C=new THREE.Color(col),D=C.clone().multiplyScalar(.35);gr.addColorStop(0,'#'+D.getHexString());gr.addColorStop(.55,'#'+C.getHexString());gr.addColorStop(.92,'#'+D.getHexString());gr.addColorStop(1,'rgba(40,20,10,.9)');g.fillStyle=gr;g.beginPath();g.arc(c,c,c*.62,0,6.283);g.fill();
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;for(let i=0;i<48;i++){const a=i/48*6.283;g.beginPath();g.moveTo(c+Math.cos(a)*c*.26,c+Math.sin(a)*c*.26);g.lineTo(c+Math.cos(a+.05)*c*.6,c+Math.sin(a+.05)*c*.6);g.stroke()}
  g.fillStyle='#0a0806';g.beginPath();g.arc(c,c,c*.26,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(c-c*.16,c-c*.2,c*.09,0,6.283);g.fill()},{srgb:true}),
 slit:(col)=>canvasTex('slit_'+col,128,(g,S)=>{const c=S/2;g.fillStyle=col;g.fillRect(0,0,S,S);const gr=g.createRadialGradient(c,c,c*.2,c,c,c*.7);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,0,S,S);g.fillStyle='#050403';g.beginPath();g.ellipse(c,c,c*.09,c*.5,0,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(c-c*.18,c-c*.22,c*.08,0,6.283);g.fill()},{srgb:true})
};

/* ---------- 生きものの シェーダー（ゆれ・こきゅう・リムライト） ---------- */
export const CLOCK={value:0};
export function animate(mat,anim={}){
 mat.userData.anim=anim;
 mat.onBeforeCompile=(sh)=>{
  sh.uniforms.uT=CLOCK;sh.uniforms.uSway={value:anim.sway??.04};sh.uniforms.uBr={value:anim.breathe??.012};sh.uniforms.uWave={value:anim.wave??0};sh.uniforms.uCore={value:anim.core??.4};sh.uniforms.uRim={value:new THREE.Color(anim.rim||'#9fd8ff')};sh.uniforms.uRimS={value:anim.rimS??.13};sh.uniforms.uShell={value:anim.shell??0};sh.uniforms.uSil=anim.silRef||{value:mat.userData.sil0||0};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uSway,uBr,uWave,uCore,uShell;attribute float ao;varying float vAo;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   {float t=uT;vec3 Pp=transformed;float wx=smoothstep(uCore,uCore+1.2,abs(Pp.x))+smoothstep(uCore,uCore+1.2,Pp.y-.9)*.6;
    Pp.y+=uSway*wx*sin(t*1.7+Pp.x*1.3+Pp.y);Pp.z+=uSway*.7*wx*sin(t*1.1+Pp.x*.9+1.0);
    Pp.z+=uWave*sin(t*2.2+Pp.x*2.0)*.5;Pp.y+=uWave*.3*sin(t*2.2+Pp.x*2.0+1.57);
    Pp.xz*=1.0+uBr*(1.0+sin(t*1.4))*.5;
    #ifdef USE_INSTANCING
    #endif
    Pp+=normal*uShell;transformed=Pp;vAo=ao;}`)
  ;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uRim;uniform float uRimS,uSil;varying float vAo;').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=(1.0-uSil*.96);')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 nv=normalize(vNormal);vec3 vv=normalize(vViewPosition);float rim=pow(1.0-max(dot(nv,vv),0.0),3.2)*smoothstep(.55,.92,vAo);totalEmissiveRadiance=totalEmissiveRadiance*(1.0-uSil)+uRim*rim*uRimS*(1.0-uSil);}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,1.0,uSil);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=(1.0-uSil);')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directSpecular*=(1.0-uSil);reflectedLight.indirectSpecular*=(1.0-uSil);reflectedLight.indirectDiffuse*=(1.0-uSil*.8);');
  mat.userData.shader=sh};
 mat.customProgramCacheKey=()=>'cre'+(anim.shell?'s':'')+(anim.wave?'w':'');
 return mat}

/* ---------- 材質 ---------- */
export function mkMat(kind,col,o={}){
 const C=new THREE.Color(col);
 let m;
 switch(kind){
  case 'fur':case 'feather':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.95,metalness:0,sheen:.6,sheenRoughness:.7,sheenColor:C.clone().lerp(new THREE.Color('#fff'),.5),vertexColors:true});break;
  case 'scale':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.45,metalness:.08,normalMap:TEX.scaleN(),normalScale:new THREE.Vector2(.7,.7),clearcoat:.35,clearcoatRoughness:.35,vertexColors:true});break;
  case 'slime':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.22,metalness:0,clearcoat:1,clearcoatRoughness:.12,normalMap:TEX.slimeN(),normalScale:new THREE.Vector2(.5,.5),vertexColors:true,sheen:.3,sheenColor:new THREE.Color('#fff')});break;
  case 'jelly':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.3,metalness:0,transmission:.35,thickness:.8,ior:1.3,clearcoat:.8,vertexColors:true,transparent:true,opacity:.92});break;
  case 'shell':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.55,metalness:.05,normalMap:TEX.roughN(),normalScale:new THREE.Vector2(.6,.6),clearcoat:.2,vertexColors:true});break;
  case 'ghost':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.6,transparent:true,opacity:.72,emissive:C.clone().multiplyScalar(.25),vertexColors:true,depthWrite:false});break;
  case 'metal':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.3,metalness:.9,vertexColors:true});break;
  case 'bark':m=new THREE.MeshStandardMaterial({color:C,roughness:.95,normalMap:TEX.barkN(),normalScale:new THREE.Vector2(1,1)});break;
  case 'rock':m=new THREE.MeshStandardMaterial({color:C,roughness:.92,normalMap:TEX.rockN(),vertexColors:!!o.vc});break;
  case 'bone':m=new THREE.MeshPhysicalMaterial({color:C,roughness:.5,metalness:0,clearcoat:.15});break;
  default:m=new THREE.MeshPhysicalMaterial({color:C,roughness:.62,metalness:0,normalMap:TEX.skinN(),normalScale:new THREE.Vector2(.55,.55),sheen:.25,sheenColor:C.clone().lerp(new THREE.Color('#fff'),.6),vertexColors:true});
 }
 if(o.emissive){m.emissive=new THREE.Color(o.emissive);m.emissiveIntensity=o.ei??1}
 if(o.side)m.side=o.side;
 return m}
export const disposeAll=(obj)=>{obj.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material){const ms=Array.isArray(n.material)?n.material:[n.material];ms.forEach(m=>{m.dispose()})}})};
