import * as THREE from 'three';
import { triTable, edgeTable } from 'three/addons/objects/MarchingCubes.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise3 } from './core.js?v=95e25ad3';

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
function evalPrim(p,x,y,z){if(p.t==='e')return sdEll(x,y,z,p.c,p.r);return sdCone(x,y,z,p)}
function fieldAt(prims,x,y,z){let d=1e9;for(const p of prims){if(p.sub)continue;let v=evalPrim(p,x,y,z);if(p.m)v=Math.min(v,evalPrim(p,x,y,-z));d=smin(d,v,p.k||.12)}
 for(const p of prims){if(!p.sub)continue;let v=evalPrim(p,x,y,z);if(p.m)v=Math.min(v,evalPrim(p,x,y,-z));d=smax(d,-v,p.k||.06)}return d}
function bboxOf(prims){const bb=new THREE.Box3();const add=(x,y,z,r)=>{bb.expandByPoint(new THREE.Vector3(x-r,y-r,z-r));bb.expandByPoint(new THREE.Vector3(x+r,y+r,z+r))};
 for(const p of prims){if(p.sub)continue;const k=(p.k||.12)*.6;if(p.t==='e'){const r=Math.max(...p.r)+k;add(p.c[0],p.c[1],p.c[2],r);if(p.m)add(p.c[0],p.c[1],-p.c[2],r)}else{add(p.a[0],p.a[1],p.a[2],p.ra+k);add(p.b[0],p.b[1],p.b[2],p.rb+k);if(p.m){add(p.a[0],p.a[1],-p.a[2],p.ra+k);add(p.b[0],p.b[1],-p.b[2],p.rb+k)}}}return bb}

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
 const UV=new Float32Array(n*2),sc=opt.uvScale||1.6;
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(N[i*3]),ay=Math.abs(N[i*3+1]),az=Math.abs(N[i*3+2]);let u,v;if(ax>=ay&&ax>=az){u=z;v=y}else if(ay>=az){u=x;v=z}else{u=x;v=y}UV[i*2]=u*sc;UV[i*2+1]=v*sc}
 g.setAttribute('uv',new THREE.BufferAttribute(UV,2));
 g.computeBoundingBox();
 return g}

/* からだの 色：下は うすく（カウンターシェード）、少し むらを つける */
export function colorize(g,main,belly,o={}){
 const P=g.attributes.position,n=P.count,C=new Float32Array(n*3),A=new THREE.Color(main),B=new THREE.Color(belly||main),bb=g.boundingBox,y0=bb.min.y,y1=bb.max.y,h=Math.max(1e-3,y1-y0);
 const N=g.attributes.normal,AOa=g.attributes.ao,sp=o.spots,st=o.stripes,sc=o.scale||3,tint=new THREE.Color(o.spotColor||'#2a2018');
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const f=(y-y0)/h;const down=Math.max(0,-N.getY(i));
  let t=o.front?THREE.MathUtils.smoothstep(-N.getX(i),-.2,.5):THREE.MathUtils.smoothstep(f,o.b0??.12,o.b1??.5);t=Math.min(1,t+ (1-down)*.15);t=Math.max(0,t-down*.35);
  const c=B.clone().lerp(A,t);
  const nz=noise3(x*sc,y*sc,z*sc)*.08;c.offsetHSL(0,0,nz);
  if(sp){const s=noise3(x*sc*2.2+7,y*sc*2.2,z*sc*2.2);if(s>.28&&t>.4)c.lerp(tint,Math.min(1,(s-.28)*6))}
  if(st){const s=Math.sin((x*2.6+z*.6)*3.1+noise3(x*4,y*4,z*4)*2);if(s>.55&&t>.35)c.lerp(tint,Math.min(1,(s-.55)*3))}
  const ao=AOa?AOa.getX(i):1;const m=.5+.5*ao;C[i*3]=c.r*m;C[i*3+1]=c.g*m;C[i*3+2]=c.b*m}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));return g}

/* 毛皮シェル：法線ほうこうに すこしずつ ふくらませた コピー */
/* 毛の 層を 1つの ジオメトリに まとめる（ドローコールを 1回に） */
export function shellGeometryMerged(g,len,layers,gravity=0,tint){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,UV=g.attributes.uv,n=P.count;const idx=g.index?g.index.array:null;
 const pos=new Float32Array(n*3*layers),nor=new Float32Array(n*3*layers),col=new Float32Array(n*3*layers),uv=new Float32Array(n*2*layers),aT=new Float32Array(n*layers);const ind=idx?new (n*layers>65535?Uint32Array:Uint16Array)(idx.length*layers):null;
 const nz=new Float32Array(n);for(let i=0;i<n;i++)nz[i]=.72+.56*(noise3(P.getX(i)*7+3,P.getY(i)*7,P.getZ(i)*7)*.5+.5);
 for(let L=0;L<layers;L++){const t=(L+1)/layers,off=len*Math.pow(t,.85),gr=gravity*t*t,o=L*n;const br=.28+.82*t,wm=t>.75?(t-.75)*1.2:0;
  for(let i=0;i<n;i++){const v=off*nz[i];const nx=N.getX(i),ny=N.getY(i),nzz=N.getZ(i);pos[(o+i)*3]=P.getX(i)+nx*v;pos[(o+i)*3+1]=P.getY(i)+ny*v-gr;pos[(o+i)*3+2]=P.getZ(i)+nzz*v;nor[(o+i)*3]=nx;nor[(o+i)*3+1]=ny;nor[(o+i)*3+2]=nzz;
   const cr=C?C.getX(i):1,cg=C?C.getY(i):1,cb=C?C.getZ(i):1;col[(o+i)*3]=(cr*br)*(1-wm)+tint[0]*wm;col[(o+i)*3+1]=(cg*br)*(1-wm)+tint[1]*wm;col[(o+i)*3+2]=(cb*br)*(1-wm)+tint[2]*wm;
   if(UV){uv[(o+i)*2]=UV.getX(i);uv[(o+i)*2+1]=UV.getY(i)}aT[o+i]=t}
  if(ind){for(let k=0;k<idx.length;k++)ind[L*idx.length+k]=idx[k]+o}}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('color',new THREE.BufferAttribute(col,3));if(UV)out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setAttribute('aT',new THREE.BufferAttribute(aT,1));if(ind)out.setIndex(new THREE.BufferAttribute(ind,1));return out}
export function shellGeometry(g,offset,gravity=0){const P=g.attributes.position,N=g.attributes.normal,n=P.count,out=g.clone();const Q=new Float32Array(n*3);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const v=offset*(.72+.56*(noise3(x*7+3,y*7,z*7)*.5+.5));Q[i*3]=x+N.getX(i)*v;Q[i*3+1]=y+N.getY(i)*v-gravity;Q[i*3+2]=z+N.getZ(i)*v}out.setAttribute('position',new THREE.BufferAttribute(Q,3));return out}

/* 曲線にそった 先ぼそりの チューブ（角・つの・きば） */
export function taperTube(points,r0,r1,seg=8,rad=10){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const pts=curve.getPoints(seg);const fr=curve.computeFrenetFrames(seg,false);const pos=[],nor=[],uv=[],idx=[];
 for(let i=0;i<=seg;i++){const t=i/seg,r=r0+(r1-r0)*Math.pow(t,.9),p=pts[i],N=fr.normals[i],B=fr.binormals[i];for(let j=0;j<=rad;j++){const a=j/rad*Math.PI*2,cx=Math.cos(a),sx=Math.sin(a);const nx=cx*N.x+sx*B.x,ny=cx*N.y+sx*B.y,nz=cx*N.z+sx*B.z;pos.push(p.x+nx*r,p.y+ny*r,p.z+nz*r);nor.push(nx,ny,nz);uv.push(j/rad,t*3)}}
 for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 /* 先を とじる */
 const tip=new THREE.SphereGeometry(Math.max(r1,.002),8,6);tip.translate(pts[seg].x,pts[seg].y,pts[seg].z);
 return g}
