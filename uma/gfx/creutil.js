import * as THREE from 'three';
import { mulberry } from './core.js?v=aa81bee1';

/* 向き：顔は +x、上は +y、右は +z。地面は y=0
   E=だ円体, C=カプセル（先ぼそり）, Bx=かどの まるい はこ。m:1 で 左右に うつす、sub:1 で けずる、k=なめらかさ */
export const E=(c,r,o={})=>({t:'e',c,r:Array.isArray(r)?r:[r,r,r],...o});
export const C=(a,b,ra,rb=ra,o={})=>({t:'c',a,b,ra,rb,...o});
export const Bx=(c,r,rd=.04,o={})=>({t:'b',c,r,rd,...o});
export const dark=(c,f=.55)=>'#'+new THREE.Color(c).multiplyScalar(f).getHexString();
export const light=(c,f=.35)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),f).getHexString();
export const mixc=(a,b,t=.5)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
export const hue=(c,h)=>{const col=new THREE.Color(c);const hsl={};col.getHSL(hsl);col.setHSL((hsl.h+h)%1,hsl.s,hsl.l);return '#'+col.getHexString()};
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
/* sRGBの 数字を そのまま かける（見た目どおりに 暗く・明るく） */
export const shade=(hex,f)=>{const h=hex.length===4?'#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3]:hex;return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('')};
export const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* 細かく する はこ：部品の 外わく ＋ よゆう（m:1 の 部品は 左右 両方） */
export function zoneOfPrims(prims,h,pad=.04){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];const ex=(p,r,m)=>{for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]-r);mx[i]=Math.max(mx[i],p[i]+r)}if(m){mn[2]=Math.min(mn[2],-p[2]-r);mx[2]=Math.max(mx[2],-p[2]+r)}};
 for(const p of prims){if(p.sub)continue;if(p.t==='e')ex(p.c,Math.max(p.r[0],p.r[1],p.r[2]),p.m);else if(p.t==='c'){ex(p.a,p.ra,p.m);ex(p.b,p.rb,p.m)}else if(p.t==='b')ex(p.c,Math.max(p.r[0],p.r[1],p.r[2])+(p.rd||0),p.m)}
 return{min:mn.map(v=>v-pad),max:mx.map(v=>v+pad),h}}
/* 頭の 登ろく：細かい メッシュの はこ・毛を 短く する 場所・目の まわりの 色 に 使う（部品の 配列に くっつけて 運ぶ） */
export const REG={zones:[],heads:[],joints:[],paints:[]};
export function regReset(){REG.zones=[];REG.heads=[];REG.joints=[];REG.paints=[]}
/* 色の ぬり足し（体の 色に 対する こさ sh か、色 c）。はなの あな・口もと など */
export function regPaint(q){REG.paints.push(q)}
export function regHead(body,i0,info){if(!body)return;const part=body.slice(i0);if(!part.length)return;const R=info.R,h=Math.max(.0125,Math.min(.024,R*.062));const z=zoneOfPrims(part,h,Math.min(.05,R*.2));z.head=1;REG.zones.push(z);REG.heads.push(info)}
/* 手足など ほかの 細かい 場所 */
export function regZone(prims,h,pad=.03){if(!prims.length)return;REG.zones.push(zoneOfPrims(prims,h,pad))}
/* 関節（色を 少し こく する 場所） */
export function regJoint(p,r){REG.joints.push({p,r})}
export const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export { mulberry };

/* まがった チューブ：点を むすぶ カプセルの くさり（r は 点ごとの 太さ か 関数） */
export function tube(pts,r,o={}){const out=[],n=pts.length,R=i=>typeof r==='function'?r(i/(n-1)):Array.isArray(r)?r[i]:r;for(let i=0;i<n-1;i++)out.push(C(pts[i],pts[i+1],R(i),R(i+1),o));return out}
/* なめらかな 曲線（Catmull-Rom）で 点を ふやす */
export function smooth(pts,n){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return cv.getPoints(n).map(v=>[v.x,v.y,v.z])}
/* 全体を z じく まわりに かたむける（立ち上がる・とび上がる ポーズ） */
export function rotZ(spec,ang,piv=[0,0,0]){return bendSpec(spec,{piv,ang,axis:'z',all:1})}
/* 体の 一部を なめらかに 曲げる：頭を こちらへ 向ける・首を かしげる・背や しっぽを しならせる。
   piv＝回す 中心、dir＝曲げが すすむ 向き、x0〜x1＝曲がり はじめ〜曲がり きる きょり、ang＝角ど、axis＝回す じく（'y'：+で +z がわへ向く、'z'：+で 上へ、'x'：かしげる） */
export function bendSpec(spec,{piv,dir=[1,0,0],x0=0,x1=1,ang=0,axis='y',all=0}){if(!ang)return spec;const keepM=axis==='z'&&Math.abs(dir[2])<1e-6;
 const Wt=p=>all?1:sstep(x0,x1,(p[0]-piv[0])*dir[0]+(p[1]-piv[1])*dir[1]+(p[2]-piv[2])*dir[2]);
 const rv=(v,a)=>{const c=Math.cos(a),n=Math.sin(a);return axis==='y'?[v[0]*c-v[2]*n,v[1],v[0]*n+v[2]*c]:axis==='z'?[v[0]*c-v[1]*n,v[0]*n+v[1]*c,v[2]]:[v[0],v[1]*c-v[2]*n,v[1]*n+v[2]*c]};
 const rp=(p,a)=>{if(!a)return p;const v=rv([p[0]-piv[0],p[1]-piv[1],p[2]-piv[2]],a);return[piv[0]+v[0],piv[1]+v[1],piv[2]+v[2]]};
 const R=p=>rp(p,ang*Wt(p)),mz=p=>[p[0],p[1],-p[2]];
 for(const G of spec.groups){const out=[];for(const p0 of G.prims){const cen=p0.t==='c'?[(p0.a[0]+p0.b[0])/2,(p0.a[1]+p0.b[1])/2,(p0.a[2]+p0.b[2])/2]:p0.c;
   const w=p0.t==='c'?Math.max(Wt(p0.a),Wt(p0.b)):Wt(cen);if(w<=0){out.push(p0);continue}
   const cps=[{...p0}];if(p0.m&&!keepM){const a={...p0};delete a.m;const b={...p0};delete b.m;if(b.t==='c'){b.a=mz(b.a);b.b=mz(b.b)}else{b.c=mz(b.c);if(b.R)b.R=[b.R[0],b.R[1],-b.R[2],b.R[3],b.R[4],-b.R[5],b.R[6],b.R[7],-b.R[8]]}cps.length=0;cps.push(a,b)}
   for(const q of cps){if(q.t==='c'){q.a=R(q.a);q.b=R(q.b)}else{const a=ang*Wt(q.c);q.c=rp(q.c,a);if(q.t==='e'&&a&&!(q.r[0]===q.r[1]&&q.r[1]===q.r[2])){const M=q.R||[1,0,0,0,1,0,0,0,1],r0=rv([M[0],M[1],M[2]],a),r1=rv([M[3],M[4],M[5]],a),r2=rv([M[6],M[7],M[8]],a);q.R=[...r0,...r1,...r2]}}out.push(q)}}
  if(G.prims._keep)out._keep=G.prims._keep;G.prims=out}
 const ey=[];for(const e of spec.eyes){if(e.hq){ey.push(e);continue}const w=Wt(e.p);if(w<=0){ey.push(e);continue}
  const cps=keepM?[{...e}]:e.m?[{...e,m:0,nf:1},{...e,m:0,nf:1,flip:!e.flip,p:mz(e.p),hc:e.hc?mz(e.hc):e.hc,nrm:e.nrm?mz(e.nrm):e.nrm}]:[{...e,nf:1,nrm:e.nrm&&e.flip?mz(e.nrm):e.nrm}];
  for(const q of cps){const a=ang*Wt(q.p);q.p=rp(q.p,a);if(q.nrm)q.nrm=rv(q.nrm,a);if(q.fw)q.fw=rv(q.fw,a);if(q.hc)q.hc=rp(q.hc,a);ey.push(q)}}
 spec.eyes=ey;
 const xs=[];for(const x of spec.extras){const pt=x.p||x.root||x.a||(x.pts&&x.pts[0]);const w=pt&&typeof pt[0]==='number'?Math.max(Wt(pt),x.pts?Wt(x.pts[x.pts.length-1]):0):0;if(w<=0){xs.push(x);continue}
  for(const q of(x.m&&!keepM?unmirrorX([x]):[{...x}])){for(const k of['p','root','a','b'])if(Array.isArray(q[k])&&typeof q[k][0]==='number')q[k]=R(q[k]);if(q.pts)q.pts=q.pts.map(R);if(q.d)q.d=rv(q.d,ang*w);if(axis==='y')q.ry=(q.ry||0)+ang*w;else if(axis==='z')q.rz=(q.rz||0)+ang*w;xs.push(q)}}
 spec.extras=xs;
 const an=spec.anchors||{};for(const k in an)if(Array.isArray(an[k])&&an[k].length===3&&typeof an[k][0]==='number')an[k]=R(an[k]);
 for(const z of REG.zones){const c=[(z.min[0]+z.max[0])/2,(z.min[1]+z.max[1])/2,(z.min[2]+z.max[2])/2];if(Wt(c)<=0&&Wt([z.max[0],c[1],c[2]])<=0)continue;const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(let i=0;i<8;i++){const q=R([i&1?z.max[0]:z.min[0],i&2?z.max[1]:z.min[1],i&4?z.max[2]:z.min[2]]);for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],q[k]);mx[k]=Math.max(mx[k],q[k])}}z.min=mn;z.max=mx}
 for(const H of REG.heads){const a=ang*Wt(H.c);if(!a)continue;const es=[];for(const e of H.eyes){if(keepM){es.push({...e,p:rp(e.p,a)});continue}es.push({...e,m:0,p:rp(e.p,a)});if(e.m)es.push({...e,m:0,p:rp(mz(e.p),a)})}H.eyes=es;if(H.snout)H.snout=rp(H.snout,a);if(H.nose)H.nose=rp(H.nose,a);H.c=rp(H.c,a);if(H.fw)H.fw=rv(H.fw,a)}
 for(const j of REG.joints)j.p=R(j.p);
 {const ps=[];for(const q of REG.paints){if(!q.p||Wt(q.p)<=0){ps.push(q);continue}for(const c of(q.m&&!keepM?[{...q,m:0},{...q,m:0,p:mz(q.p)}]:[{...q}])){c.p=R(c.p);ps.push(c)}}REG.paints=ps}
 return spec}
export function shift(spec,d){const T=p=>[p[0]+d[0],p[1]+d[1],p[2]+d[2]];
 for(const G of spec.groups)for(const p of G.prims){if(p.t==='c'){p.a=T(p.a);p.b=T(p.b)}else p.c=T(p.c)}
 for(const e of spec.eyes)e.p=T(e.p);for(const x of spec.extras){for(const k of['p','root','a','b'])if(Array.isArray(x[k])&&typeof x[k][0]==='number')x[k]=T(x[k]);if(x.pts)x.pts=x.pts.map(T)}
 const an=spec.anchors;for(const k of['top','neck','back'])if(an[k])an[k]=T(an[k]);return spec}

/* ===== 頭ビルダー：頭の 中心 hp、大きさ s、うつむき pitch（+で 上むき）に 合わせて 部品を おく ===== */
export function HB(body,ex,eyes,hp,s=1,pitch=0){const cs=Math.cos(pitch),sn=Math.sin(pitch);
 const P=p=>[hp[0]+(p[0]*cs-p[1]*sn)*s,hp[1]+(p[0]*sn+p[1]*cs)*s,p[2]*s];
 const h={P,s,hp,pitch,body,eyesOf:[],
  e:(c,r,o)=>body.push(E(P(c),(Array.isArray(r)?r:[r,r,r]).map(v=>v*s),o)),
  c:(a,b,ra,rb,o)=>body.push(C(P(a),P(b),ra*s,(rb??ra)*s,o)),
  /* 目：頭の 中心から 見た 向きに 少し しずめて、まわりを くぼませる（まぶたが なじむ） */
  eye:(p,r,o={})=>{const L=Math.hypot(p[0],p[1],p[2])||1,sink=o.sink??(o.black?.25:.42),q=[p[0]-p[0]/L*r*sink,p[1]-p[1]/L*r*sink,p[2]-p[2]/L*r*sink],W=P(q),m=o.m??1;
   if(!o.nosock&&!h.noSock)body.push(E(P([q[0]+p[0]/L*r*.1,q[1]+p[1]/L*r*.1,q[2]+p[2]/L*r*.1]),r*s*1.04,{sub:1,k:r*s*.35,...(m&&p[2]!==0?{m:1}:{})}));
   const nrm=[(p[0]*cs-p[1]*sn)/L,(p[0]*sn+p[1]*cs)/L,p[2]/L];eyes.push({p:W,r:r*s,m,hc:hp,nrm,fw:[cs,sn,0],human:h.human,...o});h.eyesOf.push({p:W,r:r*s,m:m&&p[2]!==0})},
  x:d=>{ex.push(d);return d},
  nose:(p,r,col)=>ex.push({t:'nose',p:P(p),r:r*s*.86,col,wide:1}),
 };return h}

/* ===== はな先の ある 頭（どうぶつ）：データで 形を きめる =====
 sk=ずがい[前後,上下,左右] mz=[長さ,ねもとの 太さ,先の 太さ,下がり,はば] ear=[かた,x,y,z,長さ,はば] eye=[x,y,z,r,ひとみ(0丸 1たて 2よこ)]
 nk=[首の ねもと,首の 先] na=首の 角ど nl=首の 長さ */
export const HT={
 cat:  {sk:[.22,.2,.21],mz:[.13,.1,.085,-.07,1.15],ear:['tri',-.03,.14,.12,.17,.075],eye:[.14,.045,.14,.047,1],nose:.026,cheek:.07,wh:1,nk:[.15,.13],na:.45,nl:.36},
 lion: {sk:[.25,.23,.23],mz:[.2,.14,.12,-.08,1.15],ear:['round',-.08,.19,.17,.08,.07],eye:[.16,.06,.15,.042,0],nose:.04,cheek:.06,nk:[.2,.17],na:.42,nl:.38},
 dog:  {sk:[.24,.19,.19],mz:[.3,.11,.08,-.07,1],ear:['tri',-.07,.13,.1,.17,.06],eye:[.14,.06,.125,.04,0],nose:.035,nk:[.16,.14],na:.5,nl:.36},
 wolf: {sk:[.25,.2,.2],mz:[.36,.115,.075,-.08,1],ear:['tri',-.08,.14,.11,.22,.065],eye:[.15,.07,.13,.038,1],nose:.036,cheek:.06,nk:[.18,.15],na:.5,nl:.38},
 fox:  {sk:[.21,.18,.19],mz:[.3,.085,.05,-.06,1],ear:['tri',-.06,.13,.11,.26,.085],eye:[.12,.06,.13,.038,1],nose:.028,cheek:.07,nk:[.13,.11],na:.5,nl:.34},
 bear: {sk:[.28,.26,.26],mz:[.2,.13,.1,-.08,1.1],ear:['round',-.1,.21,.18,.075,.07],eye:[.2,.07,.13,.032,0],nose:.045,nk:[.24,.22],na:.3,nl:.34},
 bull: {sk:[.27,.23,.24],mz:[.26,.16,.14,-.12,1.2],ear:['leaf',-.1,.08,.22,.16,.06],eye:[.14,.08,.19,.04,0],nostril:1,nk:[.22,.2],na:.22,nl:.36},
 boar: {sk:[.26,.21,.21],mz:[.34,.13,.1,-.09,1],ear:['tri',-.1,.15,.13,.14,.06],eye:[.12,.08,.15,.03,0],disc:1,nk:[.2,.19],na:.15,nl:.34},
 ele:  {sk:[.31,.32,.3],mz:[0,0,0,0,1],ear:['ele',-.02,.04,.31,.3,.26],eye:[.2,.02,.2,.034,0],trunk:1,nk:[.25,.23],na:.4,nl:.36},
 rhino:{sk:[.3,.23,.23],mz:[.32,.17,.14,-.1,1.1],ear:['tri',-.18,.19,.14,.12,.05],eye:[.1,.05,.2,.03,0],nostril:1,nk:[.25,.23],na:.12,nl:.42},
 horse:{sk:[.22,.18,.16],mz:[.3,.13,.09,-.16,.95],ear:['tri',-.1,.14,.08,.17,.045],eye:[.08,.05,.13,.04,0],nostril:1,nk:[.18,.14],na:1.0,nl:.6},
 deer: {sk:[.19,.16,.15],mz:[.24,.1,.065,-.1,.95],ear:['leaf',-.1,.08,.13,.2,.07],eye:[.07,.05,.125,.04,0],nose:.03,nk:[.13,.1],na:1.05,nl:.55},
 goat: {sk:[.2,.17,.16],mz:[.24,.11,.075,-.12,.95],ear:['leaf',-.08,.05,.14,.17,.05],eye:[.08,.05,.13,.038,2],nostril:1,nk:[.14,.12],na:.9,nl:.42},
 rabbit:{sk:[.2,.18,.17],mz:[.12,.09,.07,-.06,1.1],ear:['long',-.04,.13,.07,.42,.07],eye:[.1,.05,.14,.042,0],nose:.02,cheek:.06,wh:1,nk:[.15,.14],na:.55,nl:.3},
 mouse:{sk:[.18,.16,.16],mz:[.2,.09,.04,-.05,1],ear:['round',-.06,.13,.13,.1,.09],eye:[.1,.05,.12,.035,0],nose:.022,wh:1,nk:[.13,.12],na:.3,nl:.3},
 baboon:{sk:[.22,.21,.2],mz:[.26,.13,.11,-.1,1],ear:['round',-.06,.02,.19,.05,.05],eye:[.14,.08,.1,.032,0],nostril:1,brow:1,nk:[.18,.17],na:.5,nl:.32},
 hippo:{sk:[.3,.26,.27],mz:[.34,.25,.26,-.1,1.25],ear:['round',-.16,.23,.17,.05,.045],eye:[.02,.21,.16,.04,0],nostril:1,nk:[.28,.27],na:.1,nl:.36},
 tapir:{sk:[.23,.2,.19],mz:[.3,.12,.08,-.14,1],ear:['round',-.12,.16,.13,.07,.05],eye:[.08,.06,.15,.03,0],droop:1,nk:[.2,.18],na:.2,nl:.36},
 camel:{sk:[.19,.17,.15],mz:[.3,.12,.1,-.1,1],ear:['round',-.12,.13,.12,.05,.04],eye:[.06,.07,.13,.035,0],nostril:1,droop:.5,nk:[.15,.12],na:1.15,nl:.8},
 lizard:{sk:[.2,.14,.17],mz:[.3,.12,.07,-.04,1.25],ear:null,eye:[.08,.08,.15,.04,1],nostril:1,nk:[.17,.14],na:.2,nl:.34},
 croc: {sk:[.22,.13,.2],mz:[.6,.13,.09,-.02,1.5],ear:null,eye:[-.02,.12,.13,.045,1],nostril:1,teeth:1,nk:[.2,.18],na:.05,nl:.3},
 hyena:{sk:[.25,.2,.2],mz:[.28,.13,.1,-.08,1.05],ear:['round',-.08,.16,.14,.1,.08],eye:[.14,.06,.13,.038,0],nose:.038,nk:[.2,.17],na:.5,nl:.4},
 sloth:{sk:[.23,.22,.22],mz:[.1,.1,.08,-.06,1.1],ear:null,eye:[.16,.04,.11,.03,0],nose:.03,nk:[.18,.17],na:.5,nl:.3},
 seal: {sk:[.24,.2,.2],mz:[.14,.11,.09,-.08,1.15],ear:null,eye:[.14,.06,.14,.045,0],nose:.03,wh:1,nk:[.21,.19],na:.35,nl:.34},
 ant:  {sk:[.17,.14,.14],mz:[.5,.07,.035,-.12,1],ear:['round',-.08,.11,.1,.05,.04],eye:[.06,.04,.11,.025,0],nk:[.14,.12],na:.1,nl:.32},
 dino: {sk:[.2,.14,.14],mz:[.2,.1,.07,-.06,1],ear:null,eye:[.06,.05,.12,.035,1],nostril:1,nk:[.18,.13],na:.85,nl:.75},
 dragon:{sk:[.24,.19,.2],mz:[.42,.15,.1,-.06,1.1],ear:['leaf',-.14,.08,.17,.16,.05],eye:[.1,.1,.16,.045,1],nostril:1,brow:1,teeth:1,nk:[.2,.16],na:.9,nl:.7},
 frog: {sk:[.24,.15,.26],mz:[.16,.14,.12,-.02,1.6],ear:null,eye:[.06,.15,.17,.07,2],nk:[.22,.22],na:.1,nl:.2},
 monkey:{sk:[.2,.2,.19],mz:[.1,.1,.09,-.1,1.1],ear:['round',-.04,0,.19,.07,.06],eye:[.15,.04,.08,.03,0],nostril:1,nk:[.15,.14],na:.6,nl:.3},
 snake:{sk:[.22,.13,.19],mz:[.24,.12,.08,-.03,1.3],ear:null,eye:[.08,.07,.15,.042,1],nostril:1,nk:[.18,.16],na:.3,nl:.3},
 sheep:{sk:[.21,.19,.18],mz:[.2,.11,.09,-.12,1],ear:['leaf',-.06,.02,.16,.15,.05],eye:[.1,.05,.13,.036,2],nostril:1,nk:[.17,.15],na:.7,nl:.36},
 bat:  {sk:[.2,.19,.19],mz:[.11,.1,.085,-.06,1.1],ear:['bat',-.04,.12,.12,.3,.1],eye:[.14,.05,.11,.034,0],nose:.03,teeth:1,nk:[.14,.13],na:.5,nl:.3},
 bird: {sk:[.2,.2,.19],mz:[0,0,0,0,1],ear:null,eye:[.12,.05,.14,.04,0],nk:[.12,.1],na:.6,nl:.3},
 tanuki:{sk:[.23,.2,.22],mz:[.16,.1,.075,-.07,1.1],ear:['round',-.06,.16,.15,.08,.07],eye:[.15,.05,.12,.04,0],nose:.03,cheek:.08,nk:[.17,.16],na:.5,nl:.3},
 otter:{sk:[.2,.17,.18],mz:[.12,.11,.09,-.05,1.2],ear:['round',-.08,.1,.15,.04,.04],eye:[.13,.06,.11,.03,0],nose:.035,wh:1,nk:[.17,.16],na:.4,nl:.36},
 kangaroo:{sk:[.19,.16,.15],mz:[.26,.1,.07,-.08,1],ear:['long',-.08,.12,.08,.26,.07],eye:[.08,.05,.12,.038,0],nose:.03,nk:[.13,.1],na:1.1,nl:.4},
};
export function muzzleHead(h,type,o={}){const T=Object.assign({},HT[type]||HT.dog,o.hd||{});const [sx,sy,sz]=T.sk,[ml,m0,m1,md,mw]=T.mz;const res={r:Math.max(sy,sz),top:h.P([0,sy,0]),T};const _i0=h.body?h.body.length:0;
 h.e([0,0,0],T.sk);
 const mx=sx*.55;
 if(ml>0){h.e([mx+ml*.42,md*.5,0],[ml*.62,m0,m0*mw],{k:.1});h.e([mx+ml*.9,md,0],[m1*1.05,m1*.9,m1*mw],{k:.08});
  /* 下あご と 口の すきま */
  if(!o.nojaw){h.e([mx+ml*.5,md-m0*.62,0],[ml*.52,m0*.36,m0*mw*.78],{k:.05});h.e([mx+ml*.62,md-m0*.36,0],[ml*.6,.011,m0*mw*1.2],{sub:1,k:.02})}
  if(T.disc)h.e([mx+ml+m1*.7,md,0],[.035,m1*1.15,m1*1.15]);
  if(T.droop)h.c([mx+ml*.95,md,0],[mx+ml*1.02,md-.13*T.droop,0],m1*.85,m1*.6);
  res.snout=h.P([mx+ml+m1*.95,md+m1*.2,0]);res.jaw=h.P([mx+ml*.85,md-m0*.7,0]);res.mouth=h.P([mx+ml*.5,md-m0*.36,0])}
 else{res.snout=h.P([sx*.95,-.1,0]);res.jaw=h.P([sx*.6,-sy*.8,0]);res.mouth=res.jaw}
 const fam=T.fam||(['cat','lion','dog','wolf','fox','bear','hyena','tanuki','otter','seal','bat','mouse','rabbit','sloth','kangaroo','monkey','baboon'].includes(type)?'pred':['lizard','croc','dino','dragon','frog','snake'].includes(type)?'rept':type==='bird'?'bird':'herb');res.fam=fam;
 if(ml>0&&!o.plainFace){h.c([sx*.6,sy*.3,0],[mx+ml*.86,md+m1*.5,0],m0*.6,m1*.52,{k:.09});/* はなすじ */
  if(fam==='pred'){h.e([mx+ml*.84,md-m1*.22,m1*mw*.52],[m1*.8,m1*.64,m1*.6],{m:1,k:.05});/* 上くちびるの ふくらみ */h.e([mx+ml*.52,md-m0*.84,0],[ml*.36,m0*.3,m0*mw*.5],{k:.06});/* あご */
   h.c([mx+ml+m1*.82,md-m1*.02,0],[mx+ml+m1*.5,md-m1*.8,0],.011,.011,{sub:1,k:.018})}
  h.c([mx+ml*.14,md-m0*.36,m0*mw*.84],[mx-ml*.04,md-m0*.16,m0*mw*.9],.011,.011,{m:1,sub:1,k:.02});/* 口の はし：少し 上げる */
  if(T.nostril){const np=[mx+ml+m1*.7,md+m1*.3,m1*mw*.56];h.e(np,[m1*.13,m1*.085,m1*.1],{m:1,sub:1,k:.02});regPaint({sh:.42,p:h.P(np),r:m1*.2*h.s,f:.6,k:.7,m:1})}}
 if(T.trunk){const tl=o.trunk??1;h.c([sx*.75,-.12,0],[sx*.95+.12,-.5*tl,0],.11,.075);h.c([sx*.95+.12,-.5*tl,0],[sx*.95+.08,-.85*tl,0],.075,.055);h.c([sx*.95+.08,-.85*tl,0],[sx*.95+.17,-.93*tl,0],.055,.04);res.snout=h.P([sx*.95+.2,-.93*tl,0]);res.mouth=h.P([sx*.7,-.3,0])}
 if(T.cheek)h.e([.05,-.07,sz*.6],[T.cheek*1.2,T.cheek,T.cheek*.8],{m:1,k:.08});
 if(T.brow)h.e([T.eye[0]-.01,T.eye[1]+T.eye[3]*1.5,T.eye[2]*.85],[T.eye[3]*1.9,T.eye[3]*.75,T.eye[3]*1.5],{m:1,k:.05});
 const ek=o.ear||(T.ear&&T.ear[0]);
 if(ek&&ek!=='none'&&T.ear!==null||o.ear){const[,ex,ey,ez,el0,ew0]=T.ear||['tri',-.06,sy*.75,sz*.55,.16,.06];const el=el0*(o.earL||1),ew=ew0*(o.earW||1);
  if(ek==='tri')h.c([ex,ey,ez],[ex-.03,ey+el,ez+el*.22],ew,.014,{m:1,k:.06});
  else if(ek==='round')h.e([ex,ey+el*.45,ez],[.04,el,ew],{m:1,k:.05});
  else if(ek==='leaf')h.c([ex,ey,ez],[ex-.05,ey+el*.4,ez+el],ew,.02,{m:1,k:.06});
  else if(ek==='long')h.c([ex,ey,ez],[ex-.1,ey+el,ez+.05],ew,ew*.5,{m:1,k:.06});
  else if(ek==='drop')h.c([ex,ey-.02,ez+.03],[ex+.03,ey-el*.9,ez+.1],ew,ew*.7,{m:1,k:.06});
  else if(ek==='ele')h.e([ex,ey,ez+ew*.55],[.05,el,ew],{m:1,k:.06});
  else if(ek==='bat')h.e([ex-.02,ey+el*.55,ez+el*.18],[.035,el*.75,ew*1.5],{m:1,k:.05});
  else if(ek==='tuft'){h.c([ex,ey,ez],[ex-.03,ey+el,ez+el*.22],ew,.014,{m:1,k:.06});h.c([ex-.03,ey+el,ez+el*.22],[ex-.05,ey+el*1.45,ez+el*.3],.012,.003,{m:1,k:.02})}
  res.ear=h.P([ex-.03,ey+el,ez])}
 if(T.eye&&!o.noeye){let[x,y,z,r,sl]=T.eye;const er=r*(o.eyeR||1)*(fam==='pred'?1.42:fam==='rept'?(type==='snake'||type==='dino'?1.75:1.5):1.32);{/* 目を ずがいの 表面に おす（毛に うもれない ように） */const q=Math.sqrt((x/sx)**2+(y/sy)**2+(z/sz)**2);if(q<1.04&&q>.3){const f=1.04/q;x*=f;y*=f;z*=f}}if(!o.plainFace){if(fam==='rept')h.e([x-.005,y+er*1.12,z*.86],[er*1.3,er*.34,er*1.0],{m:1,k:.05});else h.e([x+.005,y+er*1.02,z*.9],[er*1.45,er*.5,er*1.25],{m:1,k:.05});/* まゆの 出っぱり */h.e([x-.01,y-er*1.45,z*1.0],[er*1.5,er*.9,er*.9],{m:1,k:.08})/* ほお骨 */}
  h.eye([x,y,z],er,{col:o.eye||T.eyeCol||'#3a2410',slit:sl,glow:!!o.glow,black:!!o.blackeye,fk:o.eyeFw??(fam==='pred'?.85:fam==='rept'?.55:.4),tilt:o.eyeTilt??(fam==='pred'?-.16:fam==='rept'?-.22:.06)});res.eye=h.P([x,y,z]);res.eyeR=er*h.s}
 if(T.nose&&ml>0)h.nose([mx+ml+m1*.95,md+m1*.25,0],T.nose,o.noseCol);
 if(T.wh||o.whisk)h.x({t:'whisk',p:h.P([mx+ml*.75,md-.01,m0*mw*.75]),len:(o.whisk||1)*.26*h.s,m:1,col:o.whiskCol||'#f4f0e8'});
 if(T.teeth||o.teeth)for(let i=0;i<(o.teethN||5);i++){const t=(i+.5)/(o.teethN||5);h.x({t:'tooth',p:h.P([mx+ml*(.25+.7*t),md-m0*.3,m0*mw*(.8-.25*t)]),len:.05*h.s*(o.teeth||1),col:'#fffdf2',m:1})}
 if(h.body)regHead(h.body,_i0,{c:h.hp,R:Math.max(sx,sy,sz)*h.s,snout:res.snout,eyes:h.eyesOf.slice(),nose:(T.nose&&ml>0)?h.P([mx+ml+m1*.95,md+m1*.25,0]):null,noseR:(T.nose||0)*h.s,fw:[Math.cos(h.pitch),Math.sin(h.pitch),0],muz:1});
 return res}

/* ===== つの ===== かた：bull / long / ram / goat / oni / uni / devil / dragon / gazelle / antler / moose / stag / rhino / tri / nub */
export function horns(ex,kind,top,s,col='#e9dcc0',o={}){const[x,y]=top;const z0=(o.z??.1)*s;const L=(o.len||1)*s;const P=(dx,dy,dz)=>[x+dx*L,y+dy*L,dz*L+z0];const r0=(o.r||1)*s;
 const H=(pts,ra,rb,m=1)=>ex.push({t:'horn',pts,r0:ra*r0,r1:rb*r0,col,m});
 if(kind==='bull')H([P(-.02,-.02,0),P(-.02,.1,.2),P(.1,.26,.26)],.055,.012);
 else if(kind==='long')H([P(-.02,-.02,0),P(-.04,.06,.3),P(.06,.2,.55),P(.16,.4,.6)],.05,.01);
 else if(kind==='ram')H([P(-.04,0,0),P(-.2,.14,.08),P(-.34,.0,.16),P(-.26,-.2,.22),P(-.06,-.22,.26),P(.02,-.1,.28)],.07,.016);
 else if(kind==='goat')H([P(-.04,0,0),P(-.14,.2,.03),P(-.32,.36,.06),P(-.5,.4,.08)],.045,.01);
 else if(kind==='oni')H([P(0,-.02,0),P(.02,.14,.02),P(.05,.26,.03)],.055,.008);
 else if(kind==='uni'){ex.push({t:'horn',pts:[[x,y-.02*L,0],[x+.12*L,y+.3*L,0],[x+.22*L,y+.62*L,0]],r0:.05*r0,r1:.006*r0,col,spiral:1})}
 else if(kind==='devil')H([P(-.02,0,0),P(-.06,.12,.06),P(.0,.24,.1),P(.08,.3,.1)],.04,.008);
 else if(kind==='dragon')H([P(-.06,0,0),P(-.24,.14,.05),P(-.46,.2,.1),P(-.66,.32,.12)],.05,.01);
 else if(kind==='gazelle')H([P(-.02,0,0),P(-.08,.24,.04),P(-.04,.46,.1),P(.04,.62,.08)],.035,.008);
 else if(kind==='antler'||kind==='stag'){const big=kind==='stag'?1.35:1;const p0=P(-.03,0,0),p1=P(-.08,.24*big,.1),p2=P(-.2,.5*big,.2),p3=P(-.3,.72*big,.22);H([p0,p1,p2,p3],.035,.01);H([p1,P(.08,.4*big,.12)],.022,.007);H([p2,P(-.04,.7*big,.3)],.02,.006);H([p2,P(-.36,.56*big,.34)],.018,.006);if(big>1)H([p1,P(.14,.2,.1)],.02,.006)}
 else if(kind==='moose'){const p0=P(-.03,0,0),p1=P(-.05,.1,.16);H([p0,p1],.045,.035);ex.push({t:'palm',p:P(-.05,.08,.14),s:.4*L,col,m:1})}
 else if(kind==='rhino'){ex.push({t:'horn',pts:[[x,y,0],[x+.04*L,y+.2*L,0],[x-.02*L,y+.38*L,0]],r0:.07*r0,r1:.012*r0,col});if(o.two)ex.push({t:'horn',pts:[[x-.2*L,y+.02*L,0],[x-.19*L,y+.14*L,0],[x-.22*L,y+.22*L,0]],r0:.05*r0,r1:.012*r0,col})}
 else if(kind==='nub')H([P(0,-.02,0),P(0,.07,.01)],.035,.02);
 else if(kind==='tusk')H([P(0,0,0),P(.16,-.08,.06),P(.3,.02,.1),P(.36,.18,.1)],.04,.01);
 else if(kind==='saber')H([P(0,0,0),P(.02,-.18,.0),P(-.02,-.34,0)],.028,.006)}

/* ===== しっぽ（SDF）：ねもと p、かた ===== */
export function tailOf(body,ex,p,kind,o={}){const[x,y]=p;const L=o.tl||1,r=(o.tr||1)*.08;const col=o.c;
 if(kind==='none')return[x,y,0];
 if(kind==='long'||kind==='whip'){const pts=smooth([[x,y,0],[x-.3*L,y+.12*L,0],[x-.6*L,y+.16*L,0],[x-.85*L,y+.34*L,0]],6);body.push(...tube(pts,t=>r*(1-.75*t)+.012));return pts[pts.length-1]}
 if(kind==='down'){const pts=smooth([[x,y,0],[x-.16*L,y-.1*L,0],[x-.22*L,y-.4*L,0],[x-.18*L,y-.62*L,0]],5);body.push(...tube(pts,t=>r*(1-.6*t)+.01));return pts[pts.length-1]}
 if(kind==='bushy'){body.push(C([x,y,0],[x-.26*L,y+.14*L,0],r*1.2,r*1.8),E([x-.38*L,y+.2*L,0],[.3*L,.19*L,.17*L]));return[x-.62*L,y+.26*L,0]}
 if(kind==='fox'){const pts=[[x,y,0],[x-.22*L,y+.02*L,0],[x-.5*L,y+.1*L,0],[x-.74*L,y+.24*L,0]];body.push(C(pts[0],pts[1],r,r*1.9),C(pts[1],pts[2],r*1.9,r*2.1),C(pts[2],pts[3],r*2.1,r*.5));return pts[3]}
 if(kind==='tuft'){const pts=smooth([[x,y,0],[x-.28*L,y+.02*L,0],[x-.52*L,y+.14*L,0],[x-.68*L,y+.38*L,0]],5);body.push(...tube(pts,()=>r*.55));ex.push({t:'ball',p:pts[pts.length-1],r:.085*L,col:o.tuft||dark(col||'#5a4030',.6),kind:'fur'});return pts[pts.length-1]}
 if(kind==='curl'){const pts=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI*2.4;pts.push([x-.1-.1*Math.sin(a)*(1-i/14),y+.06+.1-.1*Math.cos(a)*(1-i/14),i*.012])}body.push(...tube(pts,()=>r*.42));return pts[8]}
 if(kind==='club'){body.push(C([x,y,0],[x-.5*L,y+.02,0],r*1.2,r*.8),E([x-.62*L,y+.02,0],[.16*L,.13*L,.15*L]));return[x-.76*L,y,0]}
 if(kind==='spike'){body.push(C([x,y,0],[x-.5*L,y+.06,0],r*1.2,r*.7));ex.push({t:'spikes',pts:[[x-.3*L,y+.12,0],[x-.56*L,y+.12,0]],n:3,len:.16*L,col:o.acc||'#e9dcc0'});return[x-.55*L,y+.06,0]}
 if(kind==='thick'){const pts=smooth([[x,y,0],[x-.4*L,y-.08*L,0],[x-.8*L,y-.24*L,0],[x-1.15*L,y-.3*L,0]],6);body.push(...tube(pts,t=>r*2.2*(1-.85*t)+.02));return pts[pts.length-1]}
 if(kind==='snake'){const pts=smooth([[x,y,0],[x-.3*L,y-.1,.1],[x-.56*L,y+.08,.04],[x-.68*L,y+.32,0]],6);body.push(...tube(pts,()=>r*.85),E([x-.74*L,y+.4,0],[.12,.075,.085]));ex.push({t:'eyedot',p:[x-.78*L,y+.43,.06],r:.018,col:'#ffd23f',m:1},{t:'tongue',p:[x-.85*L,y+.39,0],dir:-1});return[x-.8*L,y+.4,0]}
 if(kind==='scorpion'){const pts=[[x,y,0],[x-.3*L,y+.2*L,0],[x-.42*L,y+.55*L,0],[x-.28*L,y+.86*L,0],[x-.04*L,y+.98*L,0]];for(let i=0;i<4;i++)body.push(C(pts[i],pts[i+1],r*1.15,r*1.05,{k:.03}),E(pts[i+1],r*1.4,{k:.03}));ex.push({t:'horn',pts:[pts[4],[x+.12*L,y+.98*L,0],[x+.2*L,y+.82*L,0]],r0:.05,r1:.005,col:o.acc||'#2a1a10'});return pts[4]}
 if(kind==='fluke'){body.push(C([x,y,0],[x-.4*L,y+.06,0],r*1.6,r*.7));ex.push({t:'fluke',p:[x-.42*L,y+.06,0],s:.5*L,col:col||'#555'});return[x-.5*L,y,0]}
 if(kind==='fan'){body.push(C([x,y,0],[x-.2*L,y+.06,0],r,r*.8));ex.push({t:'fan',p:[x-.16*L,y+.06,0],s:.7*L,col:o.fan||col,n:o.fanN||9,eye:o.fanEye});return[x-.6*L,y+.5*L,0]}
 if(kind==='hand'){const pts=smooth([[x,y,0],[x-.3*L,y+.2*L,0],[x-.4*L,y+.6*L,0],[x-.2*L,y+.9*L,0]],6);body.push(...tube(pts,()=>r*.6));const e=pts[pts.length-1];body.push(E(e,[.08,.07,.07]));for(let i=-1;i<=1;i++)body.push(C(e,[e[0]+.14,e[1]+.08+i*.0,e[2]+i*.07],.025,.018));body.push(C(e,[e[0]+.02,e[1]-.1,e[2]+.06],.025,.018));return e}
 if(kind==='rat'){const pts=smooth([[x,y,0],[x-.3*L,y-.14,0],[x-.6*L,y-.2,.06],[x-.95*L,y-.12,.1]],6);body.push(...tube(pts,t=>r*.5*(1-.6*t)+.008));return pts[pts.length-1]}
 if(kind==='multi'){const n=o.tails||2,tp=[];for(let i=0;i<n;i++){const a=n===1?0:(i/(n-1)-.5)*(o.spread||2.6),b=[x,y+.04,0],t=[x-.42*L,y+.04+Math.cos(a)*.72*L,Math.sin(a)*.72*L],m=[(b[0]+t[0])/2-.08,(b[1]+t[1])/2,(b[2]+t[2])/2];tp.push(C(b,m,.05,.085),C(m,t,.085,.03))}return{tails:tp,end:[x-.42*L,y+.76*L,0]}}
 /* short */body.push(C([x,y,0],[x-.2*L,y+.07*L,0],r*.9,r*.4));return[x-.22*L,y+.08*L,0]}

/* m:1 の 部品を 左右 2つに ひらく（頭などを まん中 いがいに おく とき） */
export function unmirror(prims){const out=[];for(const p of prims){if(p.m){const q={...p};delete q.m;out.push(q);const r={...p};delete r.m;if(r.t==='c'){r.a=[r.a[0],r.a[1],-r.a[2]];r.b=[r.b[0],r.b[1],-r.b[2]]}else r.c=[r.c[0],r.c[1],-r.c[2]];out.push(r)}else out.push({...p})}return out}
export function unmirrorX(list){const out=[];for(const x of list){if(x.m){out.push({...x,m:0});const b={...x,m:0,flip:1};for(const k of['p','root','a','b'])if(Array.isArray(b[k])&&typeof b[k][0]==='number')b[k]=[b[k][0],b[k][1],-b[k][2]];if(b.pts)b.pts=b.pts.map(p=>[p[0],p[1],-p[2]]);out.push(b)}else out.push({...x})}return out}
/* 頭を 作って 好きな 場所に おく（z が 0で なくても 左右が ずれない）。fn=頭を 作る 関数（なければ muzzleHead）
   もどり：{prims,eyes,extras,hd,P}  P=頭の 中の 点を 外の 点に なおす */
export function headAt(type,hp,hs,o={},pitch=0,fn=null){const b=[],e=[],x=[];const z0=REG.zones.length,h0=REG.heads.length,p0=REG.paints.length;const h=HB(b,x,e,[0,0,0],hs,pitch);const hd=(fn||muzzleHead)(h,type,o);const T=p=>[hp[0]+p[0],hp[1]+p[1],hp[2]+p[2]];
 for(let i=p0;i<REG.paints.length;i++){const q=REG.paints[i];if(q.p)q.p=T(q.p)}
 for(let i=z0;i<REG.zones.length;i++){const z=REG.zones[i];z.min=T(z.min);z.max=T(z.max)}for(let i=h0;i<REG.heads.length;i++){const H=REG.heads[i];H.c=T(H.c);if(H.snout)H.snout=T(H.snout);if(H.nose)H.nose=T(H.nose);H.eyes=H.eyes.map(q=>({...q,p:T(q.p)}))}
 const prims=unmirror(b);for(const p of prims){if(p.t==='c'){p.a=T(p.a);p.b=T(p.b)}else p.c=T(p.c)}
 const eyes=unmirrorX(e);for(const q of eyes){q.p=T(q.p);if(q.hc)q.hc=T(q.hc)}
 const extras=unmirrorX(x);for(const q of extras){for(const k of['p','root','a','b'])if(Array.isArray(q[k])&&typeof q[k][0]==='number')q[k]=T(q[k]);if(q.pts)q.pts=q.pts.map(T)}
 const res={};for(const k of['top','snout','jaw','mouth','ear','eye'])if(hd[k])res[k]=T(hd[k]);res.r=hd.r;res.T=hd.T;
 return{prims,eyes,extras,hd:res,P:p=>T(h.P(p))}}
/* つのを 好きな 場所に（左右に ひらいて おく） */
export function hornsAt(kind,top,s,col,o={}){const tmp=[];horns(tmp,kind,[0,0],s,col,o);const out=unmirrorX(tmp);for(const q of out){if(q.pts)q.pts=q.pts.map(p=>[p[0]+top[0],p[1]+top[1],p[2]+(top[2]||0)]);if(q.p)q.p=[q.p[0]+top[0],q.p[1]+top[1],q.p[2]+(top[2]||0)]}return out}
