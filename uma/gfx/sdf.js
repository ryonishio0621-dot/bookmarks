import * as THREE from 'three';
import { triTable, edgeTable } from 'three/addons/objects/MarchingCubes.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise3 } from './core.js?v=5bcd6656';

/* ---------- SDF プリミティブ ----------
 e: {t:'e',c:[x,y,z],r:[rx,ry,rz]}            だ円（からだ・頭）
 c: {t:'c',a:[..],b:[..],ra,rb}                カプセル／まるい円すい（手足・首・しっぽ）
 共通: k=なめらかさ, sub=けずる, m=左右に うつす, g=グループ */
const sdEll=(px,py,pz,c,r)=>{const x=(px-c[0])/r[0],y=(py-c[1])/r[1],z=(pz-c[2])/r[2];const k0=Math.sqrt(x*x+y*y+z*z);if(k0<1e-6)return -Math.min(r[0],r[1],r[2]);const k1=Math.sqrt(x*x/(r[0]*r[0])+y*y/(r[1]*r[1])+z*z/(r[2]*r[2]));return k0*(k0-1)/k1};
function sdCone(px,py,pz,p){const a=p.a,b=p.b,r1=p.ra,r2=p.rb;const bax=b[0]-a[0],bay=b[1]-a[1],baz=b[2]-a[2];const l2=bax*bax+bay*bay+baz*baz;const rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
 const pax=px-a[0],pay=py-a[1],paz=pz-a[2];const y=pax*bax+pay*bay+paz*baz;const z=y-l2;const qx=pax*l2-bax*y,qy=pay*l2-bay*y,qz=paz*l2-baz*y;const x2=qx*qx+qy*qy+qz*qz;const y2=y*y*l2,z2=z*z*l2;const k=Math.sign(rr)*rr*rr*x2;
 if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return(Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
const sdBox=(px,py,pz,c,r,rd)=>{const x=Math.abs(px-c[0])-r[0]+rd,y=Math.abs(py-c[1])-r[1]+rd,z=Math.abs(pz-c[2])-r[2]+rd;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-rd};
/* かたむけた だ円：R は 3x3（行＝だ円の x・y・z じくの 向き） */
function sdEllR(px,py,pz,p){const c=p.c,R=p.R,r=p.r,dx=px-c[0],dy=py-c[1],dz=pz-c[2];const x=(R[0]*dx+R[1]*dy+R[2]*dz)/r[0],y=(R[3]*dx+R[4]*dy+R[5]*dz)/r[1],z=(R[6]*dx+R[7]*dy+R[8]*dz)/r[2];const k0=Math.sqrt(x*x+y*y+z*z);if(k0<1e-6)return -Math.min(r[0],r[1],r[2]);const k1=Math.sqrt(x*x/(r[0]*r[0])+y*y/(r[1]*r[1])+z*z/(r[2]*r[2]));return k0*(k0-1)/k1}
function evalPrim(p,x,y,z){if(p.t==='e')return p.R?sdEllR(x,y,z,p):sdEll(x,y,z,p.c,p.r);if(p.t==='b')return sdBox(x,y,z,p.c,p.r,p.rd||.03);return sdCone(x,y,z,p)}
function fieldAt(prims,x,y,z){let d=1e9;for(const p of prims){if(p.sub)continue;let v=evalPrim(p,x,y,z);if(p.m)v=Math.min(v,evalPrim(p,x,y,-z));d=smin(d,v,p.k||.12)}
 for(const p of prims){if(!p.sub)continue;let v=evalPrim(p,x,y,z);if(p.m)v=Math.min(v,evalPrim(p,x,y,-z));d=smax(d,-v,p.k||.06)}return d}
function bboxOf(prims){const bb=new THREE.Box3();const v=new THREE.Vector3();const add=(x,y,z,rx,ry,rz)=>{bb.expandByPoint(v.set(x-rx,y-ry,z-rz));bb.expandByPoint(v.set(x+rx,y+ry,z+rz))};
 for(const p of prims){if(p.sub)continue;const k=(p.k||.12)*.6;if(p.t==='e'||p.t==='b'){const r=p.R?[Math.max(p.r[0],p.r[1],p.r[2]),Math.max(p.r[0],p.r[1],p.r[2]),Math.max(p.r[0],p.r[1],p.r[2])]:p.r;add(p.c[0],p.c[1],p.c[2],r[0]+k,r[1]+k,r[2]+k);if(p.m)add(p.c[0],p.c[1],-p.c[2],r[0]+k,r[1]+k,r[2]+k)}else{const ra=p.ra+k,rb=p.rb+k;add(p.a[0],p.a[1],p.a[2],ra,ra,ra);add(p.b[0],p.b[1],p.b[2],rb,rb,rb);if(p.m){add(p.a[0],p.a[1],-p.a[2],ra,ra,ra);add(p.b[0],p.b[1],-p.b[2],rb,rb,rb)}}}return bb}

/* ---------- マーチングキューブ ---------- */
export function sdfGeometry(prims,opt={}){
 const res=opt.res||56,bb=bboxOf(prims),pad=opt.pad??.08;bb.expandByScalar(pad);
 const size=new THREE.Vector3();bb.getSize(size);const maxDim=Math.max(size.x,size.y,size.z);const h=maxDim/res;
 const nx=Math.max(4,Math.ceil(size.x/h)),ny=Math.max(4,Math.ceil(size.y/h)),nz=Math.max(4,Math.ceil(size.z/h));
 const ox=bb.min.x,oy=bb.min.y,oz=bb.min.z;
 const NX=nx+1,NY=ny+1,NZ=nz+1;const F=new Float32Array(NX*NY*NZ);
 for(let k=0;k<NZ;k++){const z=oz+k*h;for(let j=0;j<NY;j++){const y=oy+j*h;const base=(k*NY+j)*NX;for(let i=0;i<NX;i++)F[base+i]=fieldAt(prims,ox+i*h,y,z)}}
 const idx=(i,j,k)=>(k*NY+j)*NX+i;
 const pos=[];const vl=new Array(12);
 const corner=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
 const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
 const cv=new Float32Array(8);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  let cube=0;for(let c=0;c<8;c++){const v=F[idx(i+corner[c][0],j+corner[c][1],k+corner[c][2])];cv[c]=v;if(v<0)cube|=1<<c}
  const em=edgeTable[cube];if(!em)continue;
  for(let e=0;e<12;e++){if(!(em&(1<<e)))continue;const [a,b]=edges[e];const va=cv[a],vb=cv[b];const t=Math.abs(vb-va)<1e-9?.5:(0-va)/(vb-va);
   vl[e]=[ox+(i+corner[a][0]+(corner[b][0]-corner[a][0])*t)*h,oy+(j+corner[a][1]+(corner[b][1]-corner[a][1])*t)*h,oz+(k+corner[a][2]+(corner[b][2]-corner[a][2])*t)*h]}
  const o=cube*16;for(let n=0;triTable[o+n]!==-1;n+=3){const p0=vl[triTable[o+n]],p1=vl[triTable[o+n+1]],p2=vl[triTable[o+n+2]];pos.push(p0[0],p0[1],p0[2],p2[0],p2[1],p2[2],p1[0],p1[1],p1[2])}
 }
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g=mergeVertices(g,h*.05);
 /* 法線は SDF の こうばい から（なめらか） */
 const P=g.attributes.position,n=P.count,N=new Float32Array(n*3),eps=h*.6;
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let gx=fieldAt(prims,x+eps,y,z)-fieldAt(prims,x-eps,y,z),gy=fieldAt(prims,x,y+eps,z)-fieldAt(prims,x,y-eps,z),gz=fieldAt(prims,x,y,z+eps)-fieldAt(prims,x,y,z-eps);const L=Math.hypot(gx,gy,gz)||1;N[i*3]=gx/L;N[i*3+1]=gy/L;N[i*3+2]=gz/L}
 g.setAttribute('normal',new THREE.BufferAttribute(N,3));
 /* かんたんな AO：法線ほうこうに すすんで ほかの からだが 近いと くらく */
 const AO=new Float32Array(n);const ds=[.06,.13,.24,.4].map(v=>v*Math.max(size.x,size.y,size.z)*.5);
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];let occ=0;for(let k=0;k<4;k++){const d=ds[k];const f=fieldAt(prims,x+nx*d,y+ny*d,z+nz*d);occ+=Math.max(0,(d-f)/d)*(1/(k+1))}AO[i]=Math.max(0,1-occ*.55)}
 g.setAttribute('ao',new THREE.BufferAttribute(AO,1));
 /* UV: 法線の 向きで 平面に うつす（ノイズの もようなので つぎ目は 目立たない） */
 const UV=new Float32Array(n*2),sc=opt.uvAuto?Math.max(2.2,Math.min(5.5,opt.uvAuto/maxDim)):(opt.uvScale||1.6);
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(N[i*3]),ay=Math.abs(N[i*3+1]),az=Math.abs(N[i*3+2]);let u,v;if(ax>=ay&&ax>=az){u=z;v=y}else if(ay>=az){u=x;v=z}else{u=x;v=y}UV[i*2]=u*sc;UV[i*2+1]=v*sc}
 g.setAttribute('uv',new THREE.BufferAttribute(UV,2));
 g.computeBoundingBox();
 return g}

/* ====== HQ：表面の 近くだけ 計算し、顔・手足の はこ（zones）だけ 細かく する マーチングキューブ ======
   zones:[{min:[x,y,z],max:[x,y,z],h:目の 細かさ（res=48の とき）}]。はこの 外は ふつうの 細かさ。
   ・表面から 遠い ブロックは とばす（ブロックの 角だけ 計算）
   ・ブロックごとに「形に かかわる 部品」だけを えらんで 計算する
   ・頂点は 格子の 辺ごとに 1つ（つなぎ目なし）。法線は SDFの こうばい、AOは 近く（正かくに）＋遠く（あらい 格子） */
const ECORN=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],EEDGE=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],EBASE=[0,1,3,0,4,5,7,4,0,1,2,3],EAX=[0,1,0,1,0,1,0,1,2,2,2,2];
function fieldL(U,S,x,y,z){let d=1e9;for(let i=0;i<U.length;i++){const e=U[i];d=smin(d,evalPrim(e.p,x,y,e.s<0?-z:z),e.k)}for(let i=0;i<S.length;i++){const e=S[i];d=smax(d,-evalPrim(e.p,x,y,e.s<0?-z:z),e.k)}return d}
export function sdfGeometryHQ(prims,opt={}){
 const res=opt.res||48,q=Math.max(.8,48/res),pad=opt.pad??.08,bb=bboxOf(prims);bb.expandByScalar(pad);
 const size=new THREE.Vector3();bb.getSize(size);const maxDim=Math.max(size.x,size.y,size.z),h0=maxDim/res;
 /* 部品を「たす／けずる」に 分け、左右に うつす ものは 2つに する。かこむ 球も 作って おく */
 const U=[],S=[];let kmax=.12;
 for(const p of prims){let c,r;if(p.t==='c'){c=[(p.a[0]+p.b[0])/2,(p.a[1]+p.b[1])/2,(p.a[2]+p.b[2])/2];r=Math.hypot(p.a[0]-p.b[0],p.a[1]-p.b[1],p.a[2]-p.b[2])/2+Math.max(p.ra,p.rb)}else{c=p.c;r=p.t==='b'?Math.hypot(p.r[0],p.r[1],p.r[2]):Math.max(p.r[0],p.r[1],p.r[2])}
  const k=p.k||(p.sub?.06:.12);if(!p.sub)kmax=Math.max(kmax,k);for(const s of p.m?[1,-1]:[1])(p.sub?S:U).push({p,s,k,c:[c[0],c[1],s*c[2]],r})}
 const near=(e,mn,mx,mg)=>{const c=e.c,rr=e.r+mg;return c[0]+rr>mn[0]&&c[0]-rr<mx[0]&&c[1]+rr>mn[1]&&c[1]-rr<mx[1]&&c[2]+rr>mn[2]&&c[2]-rr<mx[2]};
 const B=4,snap=(v,h,up)=>(up?Math.ceil(v/h-1e-6):Math.floor(v/h+1e-6));
 /* 細かく する はこ：ふつうの 格子（h0）の 線に そろえる（あらい 面と ぴったり つなぐ ため） */
 const zones=(opt.zones||[]).map(z=>({min:z.min,max:z.max,h:z.h*q})).filter(z=>z.h<h0*.85);
 for(const z of zones){z.lo=[0,1,2].map(i=>snap(Math.max(z.min[i],bb.min.getComponent(i)),h0,0)*h0);z.hi=[0,1,2].map(i=>snap(Math.min(z.max[i],bb.max.getComponent(i)),h0,1)*h0)}
 const regs=[{lo:[0,1,2].map(i=>snap(bb.min.getComponent(i),h0,0)*h0),hi:[0,1,2].map(i=>snap(bb.max.getComponent(i),h0,1)*h0),h:h0,skip:zones}];
 for(const z of zones)if(z.hi[0]>z.lo[0]&&z.hi[1]>z.lo[1]&&z.hi[2]>z.lo[2])regs.push({lo:z.lo,hi:z.hi,h:z.h});
 const pos=[],ind=[],vAct=[],vSub=[],vH=[];let C0=null,c0=null,G0=null;const bw=1.3*h0;
 /* あらい 格子（region 0）の 値を 線形ほかんで 読む。まだ 計算して いない 点は その場で 計算 */
 const coarse=(x,y,z)=>{const g=G0,fx=(x-g.ox)/g.h,fy=(y-g.oy)/g.h,fz=(z-g.oz)/g.h,i=Math.max(0,Math.min(g.NX-2,Math.floor(fx))),j=Math.max(0,Math.min(g.NY-2,Math.floor(fy))),k=Math.max(0,Math.min(g.NZ-2,Math.floor(fz))),u=fx-i,v=fy-j,w=fz-k;let r=0;
  for(let c=0;c<8;c++){const ii=i+(c&1),jj=j+((c>>1)&1),kk=k+((c>>2)&1),id=(kk*g.NY+jj)*g.NX+ii;let f=g.F[id];if(f!==f)f=g.F[id]=fieldL(g.RU,g.RS,g.ox+ii*g.h,g.oy+jj*g.h,g.oz+kk*g.h);r+=f*((c&1)?u:1-u)*(((c>>1)&1)?v:1-v)*(((c>>2)&1)?w:1-w)}return r};
 for(let ri=0;ri<regs.length;ri++){const r=regs[ri],lo=r.lo,hi=r.hi;
  /* ますの 数は 4の ばい数。細かい はこは、はこに ちょうど おさまる ように ますの 大きさを 少し ちぢめる */
  const nx=Math.max(B,Math.ceil((hi[0]-lo[0])/r.h/B-1e-6)*B),ny=Math.max(B,Math.ceil((hi[1]-lo[1])/r.h/B-1e-6)*B),nz=Math.max(B,Math.ceil((hi[2]-lo[2])/r.h/B-1e-6)*B);
  const hx=ri?(hi[0]-lo[0])/nx:r.h,hy=ri?(hi[1]-lo[1])/ny:r.h,hz=ri?(hi[2]-lo[2])/nz:r.h,hm=Math.max(hx,hy,hz),hn=Math.min(hx,hy,hz),ox=lo[0],oy=lo[1],oz=lo[2];
  const NX=nx+1,NY=ny+1,NZ=nz+1,F=new Float32Array(NX*NY*NZ).fill(NaN),EV=new Int32Array(NX*NY*NZ*3).fill(-1);
  const rhi=[ox+nx*hx,oy+ny*hy,oz+nz*hz],RU=U.filter(e=>near(e,lo,rhi,e.k+.4)),RS=S.filter(e=>near(e,lo,rhi,e.k+.15));
  const hd=B*hm*.8661,thr=hd*(opt.thrK||1.3)+kmax*(opt.thrS??.02);const cv=new Float32Array(8),ev=new Int32Array(12),HH=[hx,hy,hz];
  /* 細かい はこの 中の 値：ふちに 近いほど あらい 格子の 値に 近づける（→ あらい 面と ぴったり つながる） */
  const val=ri?(A,Sb,x,y,z)=>{const v=fieldL(A,Sb,x,y,z),df=Math.min(x-lo[0],hi[0]-x,y-lo[1],hi[1]-y,z-lo[2],hi[2]-z);if(df>=bw)return v;const t=Math.max(0,Math.min(1,(df-.2*bw)/(.8*bw))),w=1-t*t*(3-2*t);return v*(1-w)+coarse(x,y,z)*w}:fieldL;
  const skip=r.skip&&r.skip.length?r.skip:null;
  for(let bk=0;bk<nz;bk+=B)for(let bj=0;bj<ny;bj+=B)for(let bi=0;bi<nx;bi+=B){
   /* ブロックの 8つの 角（ぜんぶの 部品で 計算）→ 表面から 遠ければ とばす */
   let mn=1e9,neg=0;for(let c=0;c<8;c++){const i=bi+ECORN[c][0]*B,j=bj+ECORN[c][1]*B,k=bk+ECORN[c][2]*B,id=(k*NY+j)*NX+i;let v=F[id];if(v!==v)v=F[id]=val(RU,RS,ox+i*hx,oy+j*hy,oz+k*hz);if(v<0)neg++;const a=v<0?-v:v;if(a<mn)mn=a}
   if((neg===0||neg===8)&&mn>thr)continue;
   /* この ブロックの 形に かかわる 部品だけ えらぶ */
   const cx=ox+(bi+B/2)*hx,cy=oy+(bj+B/2)*hy,cz=oz+(bk+B/2)*hz;let dmin=1e9;const dd=new Float32Array(RU.length);
   for(let n=0;n<RU.length;n++){const e=RU[n],c=e.c;const far=Math.hypot(cx-c[0],cy-c[1],cz-c[2])-e.r;let v;if(far>dmin+2*hd+e.k+.02)v=far;else v=evalPrim(e.p,cx,cy,e.s<0?-cz:cz);dd[n]=v;if(v<dmin)dmin=v}
   const act=[];for(let n=0;n<RU.length;n++){const kk=RU[n].k;if(dd[n]<=dmin+2*hd+kk+.004&&(dd[n]<=hd*1.15+kk+.004||dd[n]<=dmin+.004))act.push(RU[n])}
   const ad=Math.abs(dmin),acs=[];for(let n=0;n<RS.length;n++){const e=RS[n],c=e.c;if(Math.hypot(cx-c[0],cy-c[1],cz-c[2])-e.r<e.k+ad+2*hd+.004)acs.push(e)}
   for(let k=bk;k<bk+B;k++)for(let j=bj;j<bj+B;j++)for(let i=bi;i<bi+B;i++){
    if(skip){const x0=ox+i*hx,y0=oy+j*hy,z0=oz+k*hz;let ins=false;for(const z of skip){if(x0>=z.lo[0]-1e-6&&x0+hx<=z.hi[0]+1e-6&&y0>=z.lo[1]-1e-6&&y0+hy<=z.hi[1]+1e-6&&z0>=z.lo[2]-1e-6&&z0+hz<=z.hi[2]+1e-6){ins=true;break}}if(ins)continue}
    let cube=0;for(let c=0;c<8;c++){const ii=i+ECORN[c][0],jj=j+ECORN[c][1],kk=k+ECORN[c][2],id=(kk*NY+jj)*NX+ii;let v=F[id];if(v!==v)v=F[id]=val(act,acs,ox+ii*hx,oy+jj*hy,oz+kk*hz);cv[c]=v;if(v<0)cube|=1<<c}
    const em=edgeTable[cube];if(!em)continue;
    for(let e=0;e<12;e++){if(!(em&(1<<e)))continue;const bc=ECORN[EBASE[e]],key=(((k+bc[2])*NY+(j+bc[1]))*NX+(i+bc[0]))*3+EAX[e];let vi=EV[key];
     if(vi<0){const a=EEDGE[e][0],b=EEDGE[e][1],va=cv[a],vb=cv[b],t=Math.abs(vb-va)<1e-9?.5:(0-va)/(vb-va),ca=ECORN[a],cb=ECORN[b];vi=pos.length/3;pos.push(ox+(i+ca[0]+(cb[0]-ca[0])*t)*hx,oy+(j+ca[1]+(cb[1]-ca[1])*t)*hy,oz+(k+ca[2]+(cb[2]-ca[2])*t)*hz);vAct.push(act);vSub.push(acs);vH.push(hn);EV[key]=vi}ev[e]=vi}
    const o=cube*16;for(let n=0;triTable[o+n]!==-1;n+=3)ind.push(ev[triTable[o+n]],ev[triTable[o+n+2]],ev[triTable[o+n+1]])}}
  if(globalThis.__hqlog)console.log('[hq] region',ri,'h',hm.toFixed(4),'cells',nx,ny,nz,'tris so far',ind.length/3,'prims',RU.length,RS.length);
  if(ri===0){/* 遠くの かげ（AO）用：ブロックの 角の 値を あらい 格子として とって おく */
   const cx2=nx/B+1,cy2=ny/B+1,cz2=nz/B+1;C0=new Float32Array(cx2*cy2*cz2);for(let k=0;k<cz2;k++)for(let j=0;j<cy2;j++)for(let i=0;i<cx2;i++){const id=((k*B)*NY+j*B)*NX+i*B;let v=F[id];if(v!==v)v=F[id]=fieldL(RU,RS,ox+i*B*hx,oy+j*B*hy,oz+k*B*hz);C0[(k*cy2+j)*cx2+i]=v}
   c0={ox,oy,oz,s:B*hx,nx:cx2,ny:cy2,nz:cz2};G0={F,NX,NY,NZ,ox,oy,oz,h:hx,RU,RS}}}
 const _tv=performance.now();const n=pos.length/3,P=new Float32Array(pos),N=new Float32Array(n*3),AO=new Float32Array(n),UV=new Float32Array(n*2);
 const tri=(x,y,z)=>{const fx=(x-c0.ox)/c0.s,fy=(y-c0.oy)/c0.s,fz=(z-c0.oz)/c0.s;if(fx<0||fy<0||fz<0||fx>c0.nx-1||fy>c0.ny-1||fz>c0.nz-1)return 9;const i=Math.min(c0.nx-2,Math.floor(fx)),j=Math.min(c0.ny-2,Math.floor(fy)),k=Math.min(c0.nz-2,Math.floor(fz)),u=fx-i,v=fy-j,w=fz-k,a=(k*c0.ny+j)*c0.nx+i,b=a+c0.nx*c0.ny;
  return(C0[a]*(1-u)+C0[a+1]*u)*(1-v)*(1-w)+(C0[a+c0.nx]*(1-u)+C0[a+c0.nx+1]*u)*v*(1-w)+(C0[b]*(1-u)+C0[b+1]*u)*(1-v)*w+(C0[b+c0.nx]*(1-u)+C0[b+c0.nx+1]*u)*v*w};
 const half=maxDim*.5,dN=[.035,.085],dF=[.24*half,.4*half],sc=opt.uvAuto?Math.max(2.2,Math.min(5.5,opt.uvAuto/maxDim)):(opt.uvScale||1.6);
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],A=vAct[i],Sb=vSub[i],eps=vH[i]*.55;
  let gx=fieldL(A,Sb,x+eps,y,z)-fieldL(A,Sb,x-eps,y,z),gy=fieldL(A,Sb,x,y+eps,z)-fieldL(A,Sb,x,y-eps,z),gz=fieldL(A,Sb,x,y,z+eps)-fieldL(A,Sb,x,y,z-eps);const L=Math.hypot(gx,gy,gz)||1;gx/=L;gy/=L;gz/=L;N[i*3]=gx;N[i*3+1]=gy;N[i*3+2]=gz;
  let occ=0;if(!opt.noAO)for(let k=0;k<2;k++){const d=dN[k],f=fieldL(A,Sb,x+gx*d,y+gy*d,z+gz*d);occ+=Math.max(0,(d-f)/d)*(k?.55:.8)}
  for(let k=0;k<2;k++){const d=dF[k],f=tri(x+gx*d,y+gy*d,z+gz*d);occ+=Math.max(0,(d-f)/d)*(k?.25:.34)}
  AO[i]=Math.max(0,1-occ*.55);
  const ax=Math.abs(gx),ay=Math.abs(gy),az=Math.abs(gz);let u,v;if(ax>=ay&&ax>=az){u=z;v=y}else if(ay>=az){u=x;v=z}else{u=x;v=y}UV[i*2]=u*sc;UV[i*2+1]=v*sc}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('ao',new THREE.BufferAttribute(AO,1));g.setAttribute('uv',new THREE.BufferAttribute(UV,2));
 g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(ind):new Uint16Array(ind),1));g.computeBoundingBox();if(globalThis.__hqlog)console.log('[hq] verts',n,'vertexPhase',(performance.now()-_tv).toFixed(0),'ms');return g}

/* からだの 色：下は うすく（カウンターシェード）、少し むらを つける。
   もよう pat：tiger（しま）/ zebra / leopard（ヒョウ）/ giraffe（あみ目）/ dapple（ぶち）/ speckle（こまかい 点）/ bands（わ）/ mottle（まだら）/ rings（しっぽの わ）
   ぬりわけ paint：[{c,p:[x,y,z],r,f,m}]（玉の はんい）[{c,y0,y1}]（高さ）[{c,x0,x1}]（前後）[{c,top:1}]（せなか）[{c,front:1}]（むね） */
const hash3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
/* いちばん 近い 点と 2番目の 点までの きょり（あみ目・ヒョウがら 用） */
function cell3(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);let d1=9,d2=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const X=xi+a,Y=yi+b,Z=zi+c;const px=X+hash3(X,Y,Z),py=Y+hash3(X+7.1,Y+3.3,Z+1.7),pz=Z+hash3(X+2.9,Y+9.2,Z+5.4);const d=Math.hypot(px-x,py-y,pz-z);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}return[d1,d2]}
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function colorize(g,main,belly,o={}){
 const P=g.attributes.position,n=P.count,C=new Float32Array(n*3),A=new THREE.Color(main),B=new THREE.Color(belly||main),bb=g.boundingBox,y0=bb.min.y,y1=bb.max.y,h=Math.max(1e-3,y1-y0);
 const N=g.attributes.normal,AOa=g.attributes.ao,sp=o.spots,st=o.stripes,sc=o.scale||3,tint=new THREE.Color(o.spotColor||o.pc||'#2a2018');
 const pat=o.pat,ps=o.ps||1,pc=new THREE.Color(o.pc||o.spotColor||'#2a2018'),pc2=o.pc2?new THREE.Color(o.pc2):null,pk=o.pk??1;
 const paint=(o.paint||[]).map(q=>({...q,C:new THREE.Color(q.c)}));const c=new THREE.Color();
 const xbf=(q,x)=>(q.x0!=null?sstep(q.x0-(q.f??.03),q.x0+(q.f??.03),x):1)*(q.x1!=null?1-sstep(q.x1-(q.f??.03),q.x1+(q.f??.03),x):1),ybf=(q,y)=>(q.y0!=null?sstep(q.y0-(q.f??.06),q.y0+(q.f??.06),y):1)*(q.y1!=null?1-sstep(q.y1-(q.f??.06),q.y1+(q.f??.06),y):1);
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const f=(y-y0)/h;const ny=N.getY(i),nx=N.getX(i),down=Math.max(0,-ny);
  let t=o.front?THREE.MathUtils.smoothstep(-nx,-.2,.5):THREE.MathUtils.smoothstep(f,o.b0??.12,o.b1??.5);t=Math.min(1,t+ (1-down)*.15);t=Math.max(0,t-down*.35);
  c.copy(B).lerp(A,t);
  const nz=noise3(x*sc,y*sc,z*sc)*.08;c.offsetHSL(0,0,nz);
  if(sp){const s=noise3(x*sc*2.2+7,y*sc*2.2,z*sc*2.2);if(s>.28&&t>.4)c.lerp(tint,Math.min(1,(s-.28)*6))}
  if(st){const s=Math.sin((x*2.6+z*.6)*3.1+noise3(x*4,y*4,z*4)*2);if(s>.55&&t>.35)c.lerp(tint,Math.min(1,(s-.55)*3))}
  if(pat){let m=0;
   if(pat==='tiger'){const w=noise3(x*1.6,y*1.6,z*1.6)*1.6;const s=Math.sin((x*9*ps+w*2.2)+Math.abs(z)*2.2);m=sstep(.45,.75,s)*sstep(.18,.5,t+.15)*(.55+.45*sstep(-.2,.6,ny+.35))}
   else if(pat==='zebra'){const s=Math.sin(x*13*ps+noise3(x*2,y*2,z*2)*1.5+y*1.5);m=sstep(.0,.25,s)}
   else if(pat==='leopard'){const[d1,d2]=cell3(x*7*ps,y*7*ps,z*7*ps);const ring=sstep(.2,.3,d1)*(1-sstep(.4,.5,d1));m=ring*sstep(.3,.6,t)*(hash3(Math.floor(x*7*ps),Math.floor(y*7*ps),Math.floor(z*7*ps))>.25?1:0);if(pc2&&d1<.22)c.lerp(pc2,.6*sstep(.3,.6,t))}
   else if(pat==='giraffe'){const[d1,d2]=cell3(x*4.2*ps,y*4.2*ps,z*4.2*ps);m=sstep(.07,.16,d2-d1)*sstep(.15,.4,t)}
   else if(pat==='dapple'){const s=noise3(x*3.2*ps+3,y*3.2*ps,z*3.2*ps);m=sstep(.12,.22,s)*sstep(.25,.5,t)}
   else if(pat==='speckle'){const s=noise3(x*14*ps,y*14*ps,z*14*ps);m=sstep(.3,.42,s)}
   else if(pat==='bands'){const s=Math.sin(x*7.5*ps);m=sstep(.1,.35,s)}
   else if(pat==='rays'){const s=Math.sin(Math.atan2(z,x)*Math.round(7*ps)+y*3);m=sstep(.15,.4,s)}
   else if(pat==='hbands'){const s=Math.sin(y*14*ps);m=sstep(.1,.35,s)}
   else if(pat==='mottle'){const s=noise3(x*5*ps,y*5*ps,z*5*ps)*.6+noise3(x*11*ps,y*11*ps,z*11*ps)*.4;m=sstep(.02,.2,s)}
   else if(pat==='scutes'){const[d1,d2]=cell3(x*6*ps,y*6*ps,z*6*ps);m=1-sstep(.05,.14,d2-d1)}
   if(m>0)c.lerp(pc,Math.min(1,m*pk))}
  for(let qi=0;qi<paint.length;qi++){const q=paint[qi];let m=0;
   if(q.p){let dz=z-q.p[2];if(q.m)dz=Math.abs(z)-Math.abs(q.p[2]);const d=Math.hypot((x-q.p[0])/(q.sx||1),(y-q.p[1])/(q.sy||1),dz/(q.sz||1));m=1-sstep(q.r*(1-(q.f??.35)),q.r,d)}
   else if(q.fn)m=q.fn(x,y,z,nx,ny,N.getZ(i));
   else if(q.top)m=sstep(q.n0??.25,q.n1??.7,ny)*xbf(q,x)*ybf(q,y);
   else if(q.under)m=sstep(q.n0??.2,q.n1??.7,-ny)*xbf(q,x)*ybf(q,y);
   else if(q.front)m=sstep(q.n0??.3,q.n1??.8,nx)*ybf(q,y)*xbf(q,x);
   else if(q.y0!=null||q.y1!=null)m=ybf(q,y)*xbf(q,x);
   else if(q.x0!=null||q.x1!=null)m=xbf(q,x);
   if(q.noise)m*=sstep(-.1,.25,noise3(x*q.noise,y*q.noise,z*q.noise)+ (q.nb??.1));
   if(m>0)c.lerp(q.C,Math.min(1,m*(q.k??1)))}
  const ao=AOa?AOa.getX(i):1;const m=.5+.5*ao;C[i*3]=c.r*m;C[i*3+1]=c.g*m;C[i*3+2]=c.b*m}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));return g}

/* 毛皮シェル：法線ほうこうに すこしずつ ふくらませた コピー */
/* 毛の 層を 1つの ジオメトリに まとめる（ドローコールを 1回に） */
export function shellGeometryMerged(g,len,layers,gravity=0,tint){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,UV=g.attributes.uv,n=P.count;const idx=g.index?g.index.array:null;
 const pos=new Float32Array(n*3*layers),nor=new Float32Array(n*3*layers),col=new Float32Array(n*3*layers),uv=new Float32Array(n*2*layers),aT=new Float32Array(n*layers),ao=new Float32Array(n*layers);const AOa=g.attributes.ao;const ind=idx?new (n*layers>65535?Uint32Array:Uint16Array)(idx.length*layers):null;
 const nz=new Float32Array(n);for(let i=0;i<n;i++)nz[i]=.72+.56*(noise3(P.getX(i)*7+3,P.getY(i)*7,P.getZ(i)*7)*.5+.5);
 for(let L=0;L<layers;L++){const t=(L+1)/layers,off=len*Math.pow(t,.85),gr=gravity*t*t,o=L*n;const br=.28+.82*t,wm=t>.75?(t-.75)*1.2:0;
  for(let i=0;i<n;i++){const v=off*nz[i];const nx=N.getX(i),ny=N.getY(i),nzz=N.getZ(i);pos[(o+i)*3]=P.getX(i)+nx*v;pos[(o+i)*3+1]=P.getY(i)+ny*v-gr;pos[(o+i)*3+2]=P.getZ(i)+nzz*v;nor[(o+i)*3]=nx;nor[(o+i)*3+1]=ny;nor[(o+i)*3+2]=nzz;
   const cr=C?C.getX(i):1,cg=C?C.getY(i):1,cb=C?C.getZ(i):1;const lu=Math.min(1,Math.max(.06,(cr*.3+cg*.55+cb*.15)*2.2)),w2=wm*lu;col[(o+i)*3]=(cr*br)*(1-w2)+tint[0]*w2;col[(o+i)*3+1]=(cg*br)*(1-w2)+tint[1]*w2;col[(o+i)*3+2]=(cb*br)*(1-w2)+tint[2]*w2;
   if(UV){uv[(o+i)*2]=UV.getX(i);uv[(o+i)*2+1]=UV.getY(i)}aT[o+i]=t;ao[o+i]=AOa?AOa.getX(i):1}
  if(ind){for(let k=0;k<idx.length;k++)ind[L*idx.length+k]=idx[k]+o}}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('color',new THREE.BufferAttribute(col,3));if(UV)out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setAttribute('aT',new THREE.BufferAttribute(aT,1));out.setAttribute('ao',new THREE.BufferAttribute(ao,1));if(ind)out.setIndex(new THREE.BufferAttribute(ind,1));return out}
/* 毛皮シェル HQ：頂点ごとに 毛の 長さ（lenAt）と ながれる 向き（flow）を かえる。毛の ない 所（顔・手の ひら）には 作らない。
   fur:{len,gravity,comb(ねかせる 強さ 0〜1),lenAt(x,y,z,nx,ny,nz)→ばい率,flow(x,y,z,nx,ny,nz)→[x,y,z],uv} */
export function shellGeometryHQ(g,fur,layers,tint){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,AOa=g.attributes.ao,n=P.count,idx=g.index.array;
 const len=fur.len,grav=fur.gravity||0,comb=fur.comb??.35,sc=fur.uv||2.0;const fl=new Float32Array(n),FT=new Float32Array(n*3),UV0=new Float32Array(n*2),nzv=new Float32Array(n);
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);fl[i]=Math.max(0,fur.lenAt?fur.lenAt(x,y,z,nx,ny,nz):1);nzv[i]=.76+.48*(noise3(x*7+3,y*7,z*7)*.5+.5);
  let f=fur.flow?fur.flow(x,y,z,nx,ny,nz):null;if(!f)f=[-.2,-1,0];let d=f[0]*nx+f[1]*ny+f[2]*nz,tx=f[0]-nx*d,ty=f[1]-ny*d,tz=f[2]-nz*d,L=Math.hypot(tx,ty,tz);
  if(L<.05){/* 向きが 法線と ほぼ 同じ：下向きで 代用 */d=-ny;tx=-nx*d;ty=-1-ny*d;tz=-nz*d;L=Math.hypot(tx,ty,tz);if(L<.05){tx=1;ty=0;tz=0;L=1}}tx/=L;ty/=L;tz/=L;FT[i*3]=tx;FT[i*3+1]=ty;FT[i*3+2]=tz;
  const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;UV0[i*2]=(x*bx+y*by+z*bz)*sc;UV0[i*2+1]=-(x*tx+y*ty+z*tz)*sc}
 /* 毛の ある 三角形だけ。短い 所は 1だん おきに して 軽く する */
 const tris=[],thin=[];for(let k=0;k<idx.length;k+=3){const a=fl[idx[k]],b=fl[idx[k+1]],c2=fl[idx[k+2]],m=Math.max(a,b,c2);if(Math.min(a,b,c2)<.05)continue;tris.push(k);thin.push(m<(fur.thin??.62)?1:0)}
 const map=new Int32Array(n).fill(-1);let nu=0;const used=[];for(const k of tris)for(let j=0;j<3;j++){const v=idx[k+j];if(map[v]<0){map[v]=nu++;used.push(v)}}
 const pos=new Float32Array(nu*3*layers),nor=new Float32Array(nu*3*layers),col=new Float32Array(nu*3*layers),uv=new Float32Array(nu*2*layers),aT=new Float32Array(nu*layers),ao=new Float32Array(nu*layers),ind=[];
 for(let L=0;L<layers;L++){const t=(L+1)/layers,up=Math.pow(t,.85)*(1-comb*.55*t),al=comb*Math.pow(t,1.6),o=L*nu,br=.28+.82*t,wm=t>.75?(t-.75)*1.2:0;
  for(let u=0;u<nu;u++){const i=used[u],l=len*fl[i]*nzv[i],nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i),q=(o+u)*3;
   pos[q]=P.getX(i)+nx*l*up+FT[i*3]*l*al;pos[q+1]=P.getY(i)+ny*l*up+FT[i*3+1]*l*al-grav*t*t*Math.min(1.5,fl[i]);pos[q+2]=P.getZ(i)+nz*l*up+FT[i*3+2]*l*al;nor[q]=nx;nor[q+1]=ny;nor[q+2]=nz;
   const cr=C?C.getX(i):1,cg=C?C.getY(i):1,cb=C?C.getZ(i):1,lu=Math.min(1,Math.max(.06,(cr*.3+cg*.55+cb*.15)*2.2)),w2=wm*lu;col[q]=(cr*br)*(1-w2)+tint[0]*w2;col[q+1]=(cg*br)*(1-w2)+tint[1]*w2;col[q+2]=(cb*br)*(1-w2)+tint[2]*w2;
   uv[(o+u)*2]=UV0[i*2];uv[(o+u)*2+1]=UV0[i*2+1];const fd=Math.min(1,Math.max(0,(fl[i]-.05)/.4));aT[o+u]=t+(1-fd*fd*(3-2*fd))*(1-t)*.92;ao[o+u]=AOa?AOa.getX(i):1}
  for(let m=0;m<tris.length;m++){if(thin[m]&&(L&1)===0&&L<layers-1)continue;const k=tris[m];ind.push(map[idx[k]]+o,map[idx[k+1]]+o,map[idx[k+2]]+o)}}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('color',new THREE.BufferAttribute(col,3));out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setAttribute('aT',new THREE.BufferAttribute(aT,1));out.setAttribute('ao',new THREE.BufferAttribute(ao,1));
 out.setIndex(new THREE.BufferAttribute(nu*layers>65535?new Uint32Array(ind):new Uint16Array(ind),1));out.userData.fl=fl;return out}
export function shellGeometry(g,offset,gravity=0){const P=g.attributes.position,N=g.attributes.normal,n=P.count,out=g.clone();const Q=new Float32Array(n*3);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const v=offset*(.72+.56*(noise3(x*7+3,y*7,z*7)*.5+.5));Q[i*3]=x+N.getX(i)*v;Q[i*3+1]=y+N.getY(i)*v-gravity;Q[i*3+2]=z+N.getZ(i)*v}out.setAttribute('position',new THREE.BufferAttribute(Q,3));return out}

/* 曲線にそった 先ぼそりの チューブ（角・つの・きば） */
export function taperTube(points,r0,r1,seg=8,rad=10){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const pts=curve.getPoints(seg);const fr=curve.computeFrenetFrames(seg,false);const pos=[],nor=[],uv=[],idx=[];
 for(let i=0;i<=seg;i++){const t=i/seg,r=r0+(r1-r0)*Math.pow(t,.9),p=pts[i],N=fr.normals[i],B=fr.binormals[i];for(let j=0;j<=rad;j++){const a=j/rad*Math.PI*2,cx=Math.cos(a),sx=Math.sin(a);const nx=cx*N.x+sx*B.x,ny=cx*N.y+sx*B.y,nz=cx*N.z+sx*B.z;pos.push(p.x+nx*r,p.y+ny*r,p.z+nz*r);nor.push(nx,ny,nz);uv.push(j/rad,t*3)}}
 for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 /* 先を とじる */
 const tip=new THREE.SphereGeometry(Math.max(r1,.002),8,6);tip.translate(pts[seg].x,pts[seg].y,pts[seg].z);
 return g}
