import { E, C, dark, light, mixc, tube, smooth, HB, HT, muzzleHead, horns, hornsAt, headAt, tailOf, rotZ, shift, mulberry, bendSpec, REG, sstep } from './creutil.js?v=73d0f6c7';
import { clawLeg } from './creh.js?v=73d0f6c7';

/* 水の 生きものは 水めんを y=0 に して 作る（waterY:0）。下に ある 部分は 水の 中 */
const dirOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);

/* ============ みずうみの 大きな 生きもの（首長りゅう がた）============
 neck='up'|'fwd'|'arch'|'low'|'s' nl=首の 長さ nr=首の 太さ head=HT hs humps=こぶの 数 humpS body=1で 体が 見える flip=ひれ tail='tip'|'fluke' */
export function lake(o){const g=[],ex=[],eyes=[],body=[];const nl=o.nl||1,nr=o.nr||1,hs=o.hs||1,humps=o.humps??2,hS=o.humpS||1,bs=o.bs||1;const head=o.head||'snake';
 const showBody=o.body!==0;
 if(showBody)body.push(E([0,-.18*bs,0],[.95*bs,.5*bs,.56*bs],{k:.25}),E([.12,.02,0],[.55*bs,.3*bs,.4*bs],{k:.25}));
 for(let i=1;i<=humps;i++){const x=(showBody?-.75*bs:.2)-i*.72*hS;body.push(E([x,-.1+(i%2)*.06,Math.sin(i*1.9)*.06],[.42*hS,(.36-.03*i)*hS*(o.humpH||1),.32*hS],{k:.2}))}
 const endX=(showBody?-.75*bs:.2)-humps*.72*hS-.3;
 /* 水の 中の 体：こぶを せぼねで つなぎ、ひれ（前後 2つい）と しっぽを つける。水めんから 出て いるのは こぶと 首だけ */
 {const sp=[[showBody?-.35*bs:.35,-.34*bs,0]];for(let i=1;i<=humps;i++){const x=(showBody?-.75*bs:.2)-i*.72*hS;sp.push([x+.36*hS,-.4,Math.sin(i*1.9)*.03],[x,-.3,Math.sin(i*1.9)*.06])}sp.push([endX,-.36,0]);if(!o.tail)sp.push([endX-.42,-.3,.07],[endX-.8,-.2,.02]);
  const sq=smooth(sp,sp.length*3),r0=(showBody?.34*bs:.3*hS),r1=o.tail?.14:.035;body.push(...tube(sq,t=>r0+(r1-r0)*t**1.3,{k:.16}));
  const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  /* ひれ：かたから ななめ 後ろ下へ のびる ひらたい 板。前は 大きく、後ろは 小さい */
  const flipper=(root,dir,len,wd)=>{const a=nz(dir),b=nz(cr(a,[0,1,0])),n=cr(b,a),tip=[root[0]+a[0]*len,root[1]+a[1]*len,root[2]+a[2]*len],mid=[root[0]+a[0]*len*.6,root[1]+a[1]*len*.6,root[2]+a[2]*len*.6];
   body.push(C(root,[root[0]+a[0]*len*.86,root[1]+a[1]*len*.86,root[2]+a[2]*len*.86],.105*wd/.17,.045*wd/.17,{m:1,k:.1}),E(mid,[len*.5,.062*wd/.17,wd],{m:1,k:.09,R:[...a,...n,...b]}))};
  const fS=o.flipS||1;
  if(showBody){flipper([.38*bs,-.38*bs,.42*bs],[-.46,-.42,.78],.86*bs*fS,.2*bs*fS);flipper([-.5*bs,-.4*bs,.4*bs],[-.7,-.3,.65],.66*bs*fS,.16*bs*fS)}
  else flipper([.3,-.34,.3*hS],[-.5,-.4,.77],.6*hS*fS,.15*hS*fS)}
 if(o.log)body.push(E([-.7,-.08,0],[1.0,.26,.3],{k:.2}));
 /* 首 */
 const NK={up:[[.5,-.15,0],[.86,.4,0],[.98,.95,0],[1.14,1.42,0]],fwd:[[.5,-.15,0],[1.0,.28,0],[1.48,.66,0],[1.92,.84,0]],arch:[[.5,-.15,0],[.72,.6,0],[.98,1.2,0],[1.4,1.44,0],[1.74,1.24,0]],low:[[.6,-.15,0],[1.05,.08,0],[1.5,.2,0]],s:[[.5,-.15,0],[.95,.35,0],[.8,.95,0],[1.05,1.45,0],[1.4,1.62,0]],tall:[[.5,-.15,0],[.8,.6,0],[.88,1.3,0],[.98,2.0,0]]};
 const cp=(NK[o.neck||'up']).map((p,i)=>[.5+(p[0]-.5)*(i?(.75+.25*nl):1)*bs**.5,p[1]>0?p[1]*nl:p[1],0]);const pts=smooth(cp,9);const n=pts.length;
 const r0=.26*nr*bs**.6,r1=.135*nr*hs**.5;body.push(...tube(pts,t=>r0+(r1-r0)*t**.8,{k:.1}));
 const a=pts[n-2],b=pts[n-1];const T=HT[head]||HT.snake;const ang=dirOf(a,b);const pit=o.hpit??Math.max(-.5,Math.min(.35,ang*.35-.12));
 const hp=[b[0]+Math.cos(ang)*T.sk[0]*.5*hs,b[1]+Math.sin(ang)*T.sk[0]*.3*hs+.02,0];
 const h=HB(body,ex,eyes,hp,hs,pit);const hd=muzzleHead(h,head,Object.assign({eye:'#e8c030'},o));
 const ac=o.acc||'#d8c9a0';
 if(o.horn)horns(ex,o.horn,[hd.top[0]-.03,hd.top[1]-.04*hs],hs*(o.hornS||.8),o.hornCol||ac,{z:.07,len:o.hornL||1});
 if(o.horns)horns(ex,'nub',[hd.top[0]-.02,hd.top[1]-.03*hs],hs,typeof o.horns==='string'?o.horns:ac,{z:.08});
 if(o.fangs)horns(ex,'saber',[hd.snout[0]-.08*hs,hd.mouth[1]+.02*hs],hs*.4,'#fffdf2',{z:.05});
 if(o.tongue)ex.push({t:'tongue',p:hd.snout,len:.2});
 if(o.beard)g.push({prims:[E([hd.jaw[0]-.06,hd.jaw[1]-.08,0],[.07*hs,.13*hs,.06*hs])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.1,layers:6,gravity:.07}});
 if(o.mane){const mp=[];for(let i=2;i<n-1;i++){const p=pts[i],q=pts[i+1];mp.push(C([p[0]-.14*nr,p[1]+.03,0],[q[0]-.13*nr,q[1]+.03,0],.09,.08))}g.push({prims:mp,mat:{kind:'fur',col:o.mane,belly:o.mane},fur:{len:o.maneL||.14,layers:7,gravity:.05}})}
 if(o.fin)ex.push({t:'spikes',pts:[[pts[n-3][0]-.16*nr,pts[n-3][1],0],[pts[2][0]-.24*nr,pts[2][1],0]],n:o.finN||4,len:.2,col:o.fin,back:1});
 if(o.crest)ex.push({t:'fin',pts:pts.slice(2,n-1).map(p=>[p[0]-.12*nr,p[1],0]),h:.22,col:o.crest,along:1});
 if(o.spines)ex.push({t:'spikes',pts:[[.3,.34*bs,0],[endX+.5,.26,0]],n:o.spinesN||6,len:.16,col:o.spines});
 if(o.sail)ex.push({t:'fin',pts:[[.3,.28*bs,0],[-.3,.3*bs,0],[-.9,.2,0]],h:.4*o.sail,col:o.sailCol||light(o.c,.15)});
 if(o.frill)ex.push({t:'frill',p:[b[0]-.1,b[1]-.02,0],r:.34*hs*o.frill,col:o.frillCol||light(o.c,.2),ang});
 if(o.flip)body.push(E([.42,-.02,.62*bs],[.34,.05,.15],{m:1,k:.05}));
 if(o.tail==='tip')body.push(C([endX,-.2,0],[endX-.42,.22,.08],.13,.04));
 else if(o.tail==='fluke'){body.push(C([endX,-.2,0],[endX-.3,.16,0],.14,.08));ex.push({t:'fluke',p:[endX-.32,.18,0],s:.5,col:o.c,up:1})}
 else if(o.tail==='fin'){body.push(C([endX,-.2,0],[endX-.3,.1,0],.14,.06));ex.push({t:'tailfin',p:[endX-.28,.12,0],h:.5,col:light(o.c,.15)})}
 if(o.whisk)ex.push({t:'whisk',p:[hd.snout[0]-.08,hd.snout[1]-.04,.08*hs],len:.34*hs*o.whisk,m:1,col:o.whiskCol||'#f4f0e8',droop:1});
 const kind=o.log?'bark':o.tex==='uskn'?'skin':o.tex==='fur'?'fur':o.tex||'scale';
 const paint=[...(o.paint||[])];if(o.throat)paint.push({c:o.throat,front:1,y0:.1,n0:.3,n1:.8});if(o.headC)paint.push({c:o.headC,p:hp,r:.45*hs,f:.4});if(o.topC)paint.push({c:o.topC,top:1,n0:.3,n1:.8});
 g.unshift({prims:body,mat:{kind,col:o.c,belly:o.l||light(o.c,.3),spots:!!o.spots,stripes:!!o.stripes,pat:o.pat,pc:o.pc||dark(o.c,.4),ps:o.ps,pk:o.pk,paint},fur:kind==='fur'?{len:.06,layers:6}:null});
 const spec={groups:g,eyes,extras:ex,anchors:{top:hd.top,topR:hd.r*hs,neck:pts[Math.floor(n*.6)],neckR:(r0+r1)/2*1.05,back:[0,.35*bs,0],h:hd.top[1]+.1,snout:hd.snout,hp,hs},scale:o.k||1,anim:{sway:.03,core:.8,wave:0},water:true,waterY:0};
 /* 頭を こちらへ 向ける（首の 上の ほうから 曲げる） */
 {const q=pts[Math.max(1,n-4)],dv=[hp[0]-q[0],hp[1]-q[1]],dl=Math.hypot(dv[0],dv[1])||1,turn=o.turn??.36;if(turn)bendSpec(spec,{piv:q,dir:[dv[0]/dl,dv[1]/dl,0],x0:0,x1:dl*.9,ang:turn,axis:'y'})}
 return spec}

/* ============ へび・うみへび ============
 mode='ground'|'coil'|'rear'|'water'|'arch'|'fly' len r head=HT hs heads=2（両はしに 頭） fin horn mane hood rattle */
export function serp(o){const g=[],ex=[],eyes=[],body=[];const mode=o.mode||(o.coil?'coil':o.water?'water':'ground'),L=o.len||1,r=(o.r||1)*.28,hs=o.hs||1,head=o.head||'snake';let cp,water=false,y0=0;
 if(mode==='coil'){cp=[];const N=12;for(let i=0;i<=N;i++){const t=i/N,a=-t*Math.PI*2.7,R=(.95-.55*t)*L;cp.push([Math.cos(a)*R*.9,r*.8+t*1.15*L+(t>.85?(t-.85)*2.2:0),Math.sin(a)*R])}cp.push([cp[N][0]+.42,cp[N][1]+.3,cp[N][2]*.3]);cp.reverse()}
 else if(mode==='rear')cp=[[.5,1.5*L,0],[.18,1.2*L,0],[.1,.7*L,0],[.3,.25,0],[-.2,r*.8,.35],[-.8,r*.8,-.3],[-1.4*L,r*.8,.3],[-2.0*L,r*.7,-.1]];
 else if(mode==='water'){water=true;const nh=o.humps||3;cp=[[1.2,1.15,0],[.98,.55,0],[.6,-.2,0]];for(let i=0;i<nh;i++){const x=-.1-i*.9;cp.push([x,.3-.02*i,(i%2?-.08:.08)],[x-.45,-.3,0])}cp.push([cp[cp.length-1][0]-.35,.2,.06])}
 else if(mode==='arch'){water=true;cp=[[1.25,.75,0],[.95,.35,0],[.6,-.25,0],[0,.75*L,0],[-.6,-.25,0],[-1.2,.6*L,0],[-1.8,-.25,0],[-2.25,.2,0]]}
 else if(mode==='fly'){y0=1.2;cp=[[1.5,1.35,0],[1.0,1.15,.1],[.4,1.4,-.15],[-.2,1.1,.15],[-.8,1.35,-.15],[-1.4,1.1,.1],[-1.95,1.25,0]]}
 else if(o.heads===2)cp=[[1.25,.8,.1],[.95,.5,.12],[.5,r*.85,.34],[0,r*.85,0],[-.5,r*.85,-.34],[-.95,.5,-.12],[-1.25,.8,-.1]];
 else cp=[[1.15,.62,0],[.85,.42,0],[.5,r*.85,.28],[0,r*.85,-.3],[-.55,r*.85,.3],[-1.1,r*.8,-.28],[-1.6*L,r*.7,.15],[-2.0*L,r*.5,0]];
 const pts=smooth(cp,cp.length*3);const n=pts.length;const two=o.heads===2;
 const T=HT[head]||HT.snake;
 /* 首は 頭より 少し 細く しぼる（頭が どうに うもれて 目が かくれない ように） */
 const hR=T.sk[2]*hs*.84,nf0=Math.min(1,hR/(r+.02)),nkf=t=>nf0+(1-nf0)*sstep(.01,.13,t);
 body.push(...tube(pts,t=>two?r*(.85+.15*Math.sin(t*Math.PI))*nkf(Math.min(t,1-t)):(r*(1-.8*t**1.6)+.02)*nkf(t),{k:.1}));const mkHead=(p,q,flip)=>{let dx=p[0]-q[0];const dy=p[1]-q[1];if(flip)dx=-dx;const ang=Math.atan2(dy,dx);const pit=Math.max(-.4,Math.min(.4,ang*.4));const sg=flip?-1:1;
  const hp=[p[0]+sg*Math.cos(ang)*T.sk[0]*.45*hs,p[1]+Math.sin(ang)*T.sk[0]*.45*hs+.01,p[2]];const z0=REG.zones.length,h0=REG.heads.length,p0=REG.paints.length;const H=headAt(head,[0,0,0],hs,Object.assign({eye:'#e8c030'},o),pit);const mv=v=>[hp[0]+sg*v[0],hp[1]+v[1],hp[2]+v[2]];
  /* 頭の 細かい はこ・顔の 色ぬりも 頭と いっしょに うごかす */
  for(let i=z0;i<REG.zones.length;i++){const z=REG.zones[i],a=mv(z.min),b=mv(z.max);z.min=[Math.min(a[0],b[0]),a[1],a[2]];z.max=[Math.max(a[0],b[0]),b[1],b[2]]}
  for(let i=h0;i<REG.heads.length;i++){const q=REG.heads[i];q.c=mv(q.c);if(q.snout)q.snout=mv(q.snout);if(q.nose)q.nose=mv(q.nose);q.eyes=q.eyes.map(w=>({...w,p:mv(w.p)}))}
  for(let i=p0;i<REG.paints.length;i++){const q=REG.paints[i];if(q.p)q.p=mv(q.p)}
  for(const pr of H.prims){if(pr.t==='c'){pr.a=mv(pr.a);pr.b=mv(pr.b)}else pr.c=mv(pr.c);body.push(pr)}
  for(const e of H.eyes){e.p=mv(e.p);if(e.hc)e.hc=mv(e.hc);if(flip){e.back=1;if(e.nrm)e.nrm=[-e.nrm[0],e.nrm[1],e.nrm[2]]}eyes.push(e)}
  for(const x of H.extras){if(x.p)x.p=mv(x.p);if(x.pts)x.pts=x.pts.map(mv);if(flip)x.dir=-1;ex.push(x)}
  return{hp,top:mv(H.hd.top),snout:mv(H.hd.snout)}};
 const H1=mkHead(pts[0],pts[1],false);const top=H1.top,snout=H1.snout;
 if(two){const H2=mkHead(pts[n-1],pts[n-2],true);ex.push({t:'tongue',p:H2.snout,len:.2,dir:-1})}
 if(o.tongue!==0)ex.push({t:'tongue',p:snout,len:.22});
 const ac=o.acc||'#e9dcc0';
 if(o.horn)ex.push(...hornsAt(o.horn,[top[0]-.02,top[1]-.04*hs,top[2]],hs*(o.hornS||.8),o.hornCol||ac,{z:.07,len:o.hornL||1}));
 if(o.hood){const p=pts[3];body.push(E([p[0],p[1],p[2]],[.1,.42*o.hood,.5*o.hood],{k:.1}))}
 if(o.fin)ex.push({t:'fin',pts:pts.slice(1,Math.floor(n*.6)).filter((_,i)=>i%2===0).map(p=>[p[0],p[1]+r*.75,p[2]]),h:.22*(o.finH||1),col:o.fin,along:1});
 if(o.spines)ex.push({t:'spikes',pts:[[pts[2][0],pts[2][1]+r*.8,pts[2][2]],[pts[Math.floor(n*.45)][0],pts[Math.floor(n*.45)][1]+r*.7,pts[Math.floor(n*.45)][2]]],n:o.spinesN||6,len:.16,col:o.spines});
 if(o.mane){const mp=[];for(let i=1;i<Math.min(n-1,8);i++)mp.push(C([pts[i][0]-.02,pts[i][1]+r*.5,pts[i][2]],[pts[i+1][0],pts[i+1][1]+r*.5,pts[i+1][2]],r*.5,r*.45));g.push({prims:mp,mat:{kind:'fur',col:o.mane,belly:o.mane},fur:{len:.16,layers:7,gravity:.05}})}
 if(o.rattle){const e=pts[n-1];for(let i=0;i<4;i++)body.push(E([e[0]-.06*i,e[1]+.1+.06*i,e[2]],[.07-.01*i,.06-.008*i,.07-.01*i],{k:.01}))}
 if(o.wings)ex.push({t:'wing',kind:o.wings,root:[pts[5][0],pts[5][1]+r*.5,.14],span:o.span||1.9,col:o.wc||dark(o.c),m:1});
 if(o.whisk)for(const sg of[1,-1])ex.push({t:'whisk',p:[snout[0]-.08,snout[1]-.03,snout[2]+sg*.07*hs],len:.4*hs,col:o.whiskCol||'#f4f0e8',droop:1,flip:sg<0});
 if(o.beard)g.push({prims:[E([snout[0]-.2*hs,snout[1]-.18*hs,snout[2]],[.08*hs,.14*hs,.07*hs])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.1,layers:6,gravity:.08}});
 if(o.gem)ex.push({t:'lamp',p:[top[0]+.06,top[1]+.02,top[2]],col:o.gem,r:.06});
 const paint=[...(o.paint||[])];if(o.headC)paint.push({c:o.headC,p:H1.hp,r:.4*hs,f:.4});if(o.topC)paint.push({c:o.topC,top:1,n0:.35,n1:.85});
 g.unshift({prims:body,mat:{kind:o.tex==='uskn'?'skin':o.tex==='slime'?'slime':'scale',col:o.c,belly:o.l||light(o.c,.3),stripes:!!o.stripes,spots:!!o.spots,pat:o.pat,pc:o.pc||dark(o.c,.4),ps:o.ps,pk:o.pk,paint}});
 return{groups:g,eyes,extras:ex,anchors:{top,topR:T.sk[1]*hs*1.1,neck:pts[2],neckR:r*1.1,back:pts[Math.floor(n/2)],h:Math.max(top[1]+.1,1),snout,hp:H1.hp,hs},scale:o.k||1,anim:{wave:mode==='coil'||mode==='rear'?0:.03,sway:.03,core:.6,bob:mode==='fly'?.1:0},water,waterY:water?0:undefined}}

/* ============ 魚・サメ・クジラ ============
 kind='fish'|'shark'|'whale'|'eel'  L=長さ D=高さ W=はば snout=はな先 dorsal='tri'|'sail'|'spines'|'long'|0 tailK='fork'|'crescent'|'fluke'|'round'
 breach=水から とび上がる 角ど */
export function fish(o){const g=[],ex=[],eyes=[],body=[];const kind=o.kind||'fish',L=o.L||1,D=o.D||1,W=o.W||1;const c=o.c,fc=o.finC||light(c,.2);
 const hy=o.hy??(kind==='whale'?.24*D:kind==='eel'?.12:.16*D);/* 体の 中心（せなかが 水から 出る 高さ） */
 if(kind==='shark'){body.push(E([0,hy,0],[1.15*L,.36*D,.3*W],{k:.15}),E([.95*L,hy-.02,0],[.5*L,.24*D,.22*W],{k:.14}),E([1.38*L,hy-.06,0],[.2,.1*D,.14*W],{k:.1}),C([-.95*L,hy,0],[-1.5*L,hy+.04,0],.17*D,.07),E([.95*L,hy-.2*D,0],[.34*L,.03,.17*W],{sub:1,k:.03}));
  ex.push({t:'dfin',p:[.05,hy+.3*D,0],h:.55*D,col:c},{t:'dfin',p:[-.95*L,hy+.14*D,0],h:.2*D,col:c},{t:'tailfin',p:[-1.5*L,hy+.04,0],h:.75*D,col:c,kind:'shark'},{t:'pfin',p:[.5*L,hy-.16*D,.26*W],s:1.7,col:c,m:1});
  for(let i=0;i<7;i++)ex.push({t:'tooth',p:[(1.0+i*.055)*L,hy-.19*D,.15*W-.012*i],len:.06,col:'#fff',m:1});
  for(let i=0;i<4;i++)ex.push({t:'gill',p:[(.62-.07*i)*L,hy+.0,.27*W],h:.2*D,m:1});
  eyes.push({p:[1.12*L,hy+.07*D,.17*W],r:.04,col:'#0a0a0a',black:1,m:1})}
 else if(kind==='whale'){body.push(E([0,hy,0],[1.25*L,.5*D,.46*W],{k:.2}),E([.85*L,hy-.02,0],[.6*L,.44*D,.4*W],{k:.2}),C([-1.0*L,hy,0],[-1.6*L,hy+.1,0],.24*D,.09),E([1.0*L,hy-.22*D,0],[.5*L,.02,.3*W],{sub:1,k:.03}));
  ex.push({t:'fluke',p:[-1.62*L,hy+.1,0],s:.8*D,col:c},{t:'pfin',p:[.45*L,hy-.28*D,.4*W],s:1.9,col:c,m:1});if(o.dorsal)ex.push({t:'dfin',p:[-.4*L,hy+.44*D,0],h:.25*D,col:c});
  eyes.push({p:[.98*L,hy-.02,.37*W],r:.045,col:'#1a1410',m:1});if(o.spout)ex.push({t:'spout',p:[.6*L,hy+.5*D,0]})}
 else if(kind==='eel'){const pts=smooth([[1.2*L,hy+.1,0],[.7*L,hy,.2],[.1,hy,-.2],[-.5*L,hy,.2],[-1.1*L,hy,-.15],[-1.6*L,hy+.05,.05]],14);body.push(...tube(pts,t=>.2*D*(1-.7*t**1.5)+.02,{k:.1}),E([1.3*L,hy+.1,0],[.24,.15*D,.17*W]));ex.push({t:'fin',pts:pts.filter((_,i)=>i%2===0).map(p=>[p[0],p[1]+.16*D,p[2]]),h:.14,col:fc,along:1});eyes.push({p:[1.38*L,hy+.17,.12*W],r:.035,col:'#e8c030',m:1})}
 else{body.push(E([0,hy,0],[1.0*L,.38*D,.26*W],{k:.15}),E([.7*L,hy,0],[.42*L,.27*D*(o.headD||1),.2*W],{k:.14}),C([-.9*L,hy,0],[-1.3*L,hy,0],.14*D,.06),E([1.02*L,hy-.1*D,0],[.12,.015,.14*W],{sub:1,k:.02}));
  if(o.snout)body.push(C([.95*L,hy-.02,0],[(1.1+.3*o.snout)*L,hy-.06,0],.14*D,.07));
  const dk=o.dorsal??'tri';if(dk==='spines')ex.push({t:'spikes',pts:[[.45*L,hy+.34*D,0],[-.7*L,hy+.26*D,0]],n:o.spinesN||7,len:.3*D,col:o.acc||dark(c,.5)});else if(dk==='sail')ex.push({t:'fin',pts:[[.4*L,hy+.3*D,0],[0,hy+.36*D,0],[-.6*L,hy+.26*D,0]],h:.5*D,col:fc});else if(dk)ex.push({t:'fin',pts:[[.3*L,hy+.33*D,0],[-.2*L,hy+.36*D,0],[-.6*L,hy+.27*D,0]],h:.28*D,col:fc});
  ex.push({t:'tailfin',p:[-1.3*L,hy,0],h:.55*D,col:fc,kind:o.tailK},{t:'pfin',p:[.4*L,hy-.12*D,.2*W],s:1,col:fc,m:1},{t:'fin',pts:[[-.3*L,hy-.3*D,0],[-.55*L,hy-.28*D,0]],h:-.16*D,col:fc});
  eyes.push({p:[.86*L,hy+.08*D,.165*W],r:.06*(o.eyeR||1),col:o.eye||'#e8c030',m:1});
  if(o.teeth)for(let i=0;i<5;i++)ex.push({t:'tooth',p:[(.92+i*.035)*L,hy-.08*D,.12*W-.012*i],len:.05,col:'#fff',m:1,down:0});
  if(o.barbel)ex.push({t:'whisk',p:[1.05*L,hy-.12*D,.08],len:.3,m:1,col:dark(c,.6),droop:1})}
 if(o.trunk)body.push(...tube(smooth([[1.3*L,hy,0],[1.6*L,hy-.1,0],[1.75*L,hy-.4,0],[1.66*L,hy-.62,0]],5),t=>.12-.05*t));
 if(o.tent){/* うしろ半分が タコの 足（ルスカ） */for(let i=0;i<6;i++){const a=(i/5-.5)*2.2;const p0=[-.8*L,hy,Math.sin(a)*.2],p1=[-1.4*L,hy+Math.cos(a*1.3)*.3-.1,Math.sin(a)*.7],p2=[-2.0*L,hy+.2+Math.cos(i)*.25,Math.sin(a)*1.0+Math.sin(i*2)*.2],p3=[-2.3*L,hy+.5+.2*Math.sin(i*3),Math.sin(a)*.8];body.push(...tube(smooth([p0,p1,p2,p3],6),t=>.15*(1-.8*t)+.02,{k:.08}))}}
 const tex=o.tex||(kind==='whale'?'skin':kind==='shark'?'skin':'scale');
 const paint=[...(o.paint||[])];
 g.unshift({prims:body,mat:{kind:tex,col:c,belly:o.l||light(c,.45),b0:.3,b1:.62,pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,pk:o.pk,spots:!!o.spots,stripes:!!o.stripes,paint},fur:tex==='fur'?{len:o.fl||.07,layers:7,gravity:.03}:null});
 let spec={groups:g,eyes,extras:ex,anchors:{top:[.6*L,hy+.42*D,0],topR:.3,neck:[.5*L,hy,0],neckR:.34*D,back:[0,hy+.4*D,0],h:.9},scale:o.k||1,anim:{wave:kind==='eel'?.05:.03,sway:.02,core:.5},water:true,waterY:0};
 if(o.breach){rotZ(spec,o.breach,[-.2,hy,0]);shift(spec,[0,(o.lift??.35),0])}
 return spec}

/* ============ カメ ============ shellK='dome'|'flat'|'spike' neckL head */
export function turtle(o){const g=[],ex=[],eyes=[];const S=o.sz||1,nL=o.neckL||1;const shell=[E([0,.55*S,0],[1.05*S,(o.shellH||.5)*S,.85*S],{k:.12})];
 const body=[E([0,.35*S,0],[.95*S,.26*S,.75*S]),C([.9*S,.42*S,0],[(.9+.4*nL)*S,(.5+.1*nL)*S,0],.17*S,.15*S),E([(.9+.5*nL+.04)*S,(.52+.1*nL)*S,0],[.25*S,.19*S,.2*S]),E([(.9+.5*nL+.2)*S,(.5+.1*nL)*S,0],[.13*S,.012,.16*S],{sub:1,k:.02}),C([-.95*S,.35*S,0],[-1.25*S,.3*S,0],.09*S,.03*S)];
 for(const[x,z]of[[.62,.72],[-.62,.72]])for(const sg of[1,-1]){const dx=(x>0?1:-1)*sg*.08;const Lg=clawLeg([x*S,.3*S,sg*z*S],[(x+(x>0?.36:-.3)+dx)*S,0,sg*(z+.3)*S],.135*S,sg,{sprawl:1,hind:x<0,footS:.34*S,clawK:.2,spread:.5});body.push(...Lg.prims);ex.push(...Lg.extras)}
 const hx=(.9+.5*nL+.04)*S,hy=(.52+.1*nL)*S;
 g.push({prims:body,mat:{kind:'skin',col:o.c,belly:o.l||light(o.c,.3),pat:o.pat,pc:o.pc,ps:o.ps}});
 g.push({prims:shell,mat:{kind:'shell',col:o.d||dark(o.c,.7),belly:o.d2||dark(o.c,.5),pat:'scutes',pc:o.sc||dark(o.d||o.c,.45),ps:.55,b0:.0,b1:.2}});
 eyes.push({p:[hx+.12*S,hy+.06*S,.14*S],r:.04*S,col:o.eye||'#2a1810',m:1,glow:!!o.glow});
 if(o.spikes)for(let i=0;i<7;i++){const a=i/7*Math.PI*2;ex.push({t:'cone',p:[Math.cos(a)*.6*S,(.55+.4)*S-.05,Math.sin(a)*.5*S],len:.3*S,r:.09*S,col:o.spikes})}
 if(o.island){g.push({prims:[E([0,1.0*S,0],[.78*S,.14*S,.62*S],{k:.1})],mat:{kind:'fur',col:'#5aa848',belly:'#7ac860'},fur:{len:.05,layers:5}});g.push({prims:[C([-.2*S,1.0*S,-.15*S],[-.25*S,1.45*S,-.15*S],.05,.035),C([.3*S,1.0*S,.2*S],[.32*S,1.32*S,.2*S],.045,.03)],mat:{kind:'skin',col:'#7a5432',belly:'#8a6440'}});g.push({prims:[E([-.25*S,1.55*S,-.15*S],[.24,.2,.24]),E([.32*S,1.4*S,.2*S],[.18,.16,.18]),E([-.45*S,1.1*S,.3*S],[.14,.1,.14])],mat:{kind:'fur',col:'#3a8a3a',belly:'#5ab04a'},fur:{len:.05,layers:5}})}
 if(o.snake){/* げんぶ：こうらに まきつく ヘビ */const sp=[];for(let i=0;i<=14;i++){const t=i/14,a=t*Math.PI*2.6+1;sp.push([Math.cos(a)*(.85-.1*t)*S,(.5+.75*t)*S+(t>.8?(t-.8)*2.4:0),Math.sin(a)*(.7-.1*t)*S])}sp.push([sp[14][0]+.5,sp[14][1]+.2,sp[14][2]*.4]);const sm=smooth(sp,30);const sb=tube(sm,t=>.13-.04*t,{k:.06});const e=sm[sm.length-1];sb.push(E([e[0]+.12,e[1]+.02,e[2]],[.2,.11,.14]));g.push({prims:sb,mat:{kind:'scale',col:o.snake,belly:light(o.snake,.4),pat:'bands',pc:dark(o.snake,.5),ps:1.4}});eyes.push({p:[e[0]+.2,e[1]+.07,e[2]+.1],r:.03,col:'#ffd23f',slit:1,glow:1},{p:[e[0]+.2,e[1]+.07,e[2]-.1],r:.03,col:'#ffd23f',slit:1,glow:1});ex.push({t:'tongue',p:[e[0]+.32,e[1],e[2]],len:.18})}
 return{groups:g,eyes,extras:ex,anchors:{top:[hx,hy+.2*S,0],topR:.18*S,neck:[1.05*S,.48*S,0],neckR:.2*S,back:[0,1.05*S,0],h:1.1*S},scale:o.k||1,anim:{sway:.02,core:1.0}}}

/* ============ ワニ・大トカゲ・サンショウウオ ============ snout=口の 長さ flat=ひらたさ spines legs=足の 長さ */
export function croc(o){const g=[],ex=[],eyes=[];const sn=o.snout??1,fl=o.flat||1,W=o.W||1,lg=o.legs||1,TL=o.tl||1;const by=.3*lg+.02;
 const body=[E([0,by,0],[1.2,.28*fl,.42*W],{k:.14}),E([1.2,by,0],[.45,.2*fl,.32*W],{k:.12}),E([1.5+.25*sn,by-.02,0],[.3+.25*sn,.11*fl,.2*W*(o.round?1.3:1)],{k:.1}),E([1.5+.3*sn,by-.1*fl,0],[.3+.25*sn,.014,.24*W],{sub:1,k:.02})];
 body.push(...tube(smooth([[-1.1,by,0],[-1.7*TL,by-.04,.2],[-2.3*TL,by-.1,-.1],[-2.8*TL,by-.12,.1]],7),t=>.26*fl*(1-.85*t)+.02,{k:.1}));
 for(const x of[.75,-.75])for(const sg of[1,-1]){const dx=(x>0?1:-1)*sg*.1;const Lg=clawLeg([x,by-.02,sg*.36*W],[x+.3+dx,0,sg*.72*W],.11,sg,{sprawl:1,hind:x<0,footS:.3,clawK:.26});body.push(...Lg.prims);ex.push(...Lg.extras)}
 if(o.spines!==0)ex.push({t:'spikes',pts:[[.7,by+.27*fl,0],[-2.0*TL,by+.1,0]],n:o.spinesN||10,len:.1*(o.spines||1),col:o.spineCol||dark(o.c,.6)});
 if(o.spines3)for(const z of[.2,-.2])ex.push({t:'spikes',pts:[[.6,by+.22*fl,z*W],[-1.2,by+.18,z*W]],n:7,len:.09,col:dark(o.c,.6)});
 if(o.teeth!==0)for(let i=0;i<Math.round(4+3*sn);i++)ex.push({t:'tooth',p:[1.3+i*.13,by-.08*fl,.17*W],len:.05,col:'#fff',m:1});
 if(o.gill)for(let i=0;i<3;i++)ex.push({t:'horn',pts:[[1.0,by+.08,.3*W],[.8-.08*i,by+.24+.06*i,.5*W+.05*i],[.6-.1*i,by+.3+.08*i,.56*W+.06*i]],r0:.035,r1:.01,col:o.gill,m:1});
 if(o.sail)ex.push({t:'fin',pts:[[.6,by+.24,0],[0,by+.28,0],[-.8,by+.22,0]],h:.45*o.sail,col:o.sailCol||light(o.c,.2)});
 if(o.tongue)ex.push({t:'tongue',p:[1.82+.5*sn,by-.08,0],len:.3});
 const ex1=1.12+.1*sn;eyes.push({p:[ex1,by+.17*fl,.2*W],r:.048,col:o.eye||'#c9d84a',slit:1,m:1,glow:!!o.glow});
 const paint=[...(o.paint||[])];
 g.push({prims:body,mat:{kind:o.tex||'scale',col:o.c,belly:o.l||light(o.c,.35),b0:.2,b1:.5,pat:o.pat,pc:o.pc||dark(o.c,.4),ps:o.ps,pk:o.pk,spots:!!o.spots,paint}});
 return{groups:g,eyes,extras:ex,anchors:{top:[1.2,by+.24,0],topR:.3,neck:[.9,by+.1,0],neckR:.3,back:[0,by+.3,0],h:by+.4,snout:[2.0+.5*sn,by,0]},scale:o.k||1,anim:{sway:.04,core:1.4},water:!!o.water}}

/* ============ カエル ============ */
export function frog(o){const g=[],ex=[],eyes=[];const S=o.sz||1,up=o.up?1:0;const c=o.c;
 const body=[E([0,.42*S+up*.5,0],[.5*S,.36*S+up*.25,.46*S],{k:.2}),E([.42*S,.52*S+up*.95,0],[.36*S,.25*S,.4*S],{k:.18}),E([.6*S,.44*S+up*.95,0],[.28*S,.015,.36*S],{sub:1,k:.02}),E([.38*S,.74*S+up*.95,.24*S],[.13*S,.13*S,.12*S],{m:1,k:.08})];
 /* うしろ足（おりたたむ）と 前足 */
 body.push(C([-.2*S,.3*S,.36*S],[.2*S,.34*S,.62*S],.17*S,.14*S,{m:1}),C([.2*S,.34*S,.62*S],[-.26*S,.1,.62*S],.13*S,.1*S,{m:1}),E([-.1*S,.05,.68*S],[.3*S,.05,.14*S],{m:1}));
 if(up)body.push(C([.2*S,1.0*S,.4*S],[.4*S,.62*S,.56*S],.1*S,.085*S,{m:1}),E([.46*S,.56*S,.58*S],[.1*S,.08*S,.09*S],{m:1}));else body.push(C([.36*S,.34*S,.34*S],[.52*S,.08,.5*S],.1*S,.08*S,{m:1}),E([.6*S,.045,.52*S],[.14*S,.045,.13*S],{m:1}));
 eyes.push({p:[.44*S,.78*S+up*.95,.27*S],r:.085*S,col:o.eye||'#e8b830',slit:2,m:1});
 if(o.warts){const r=mulberry(5);for(let i=0;i<12;i++){const a=r()*Math.PI,x=-.4*S+r()*.7*S;body.push(E([x,(.5+up*.5)*S+Math.sin(a)*.28*S,Math.cos(a)*.42*S],[.05,.05,.05],{k:.03}))}}
 if(o.hat)ex.push({t:'hat',p:[.42*S,.76*S+up*.95,0],r:.3*S,col:o.hat,kind:'cone'});
 if(o.wand)ex.push({t:'stick',a:[.46*S,.56*S,.58*S],b:[.6*S,1.3*S,.62*S],r:.02,col:'#8a6a3a',spark:1});
 if(o.tongue)ex.push({t:'tongue',p:[.86*S,.46*S+up*.95,0],len:.5});
 g.push({prims:body,mat:{kind:o.tex||'slime',col:c,belly:o.l||light(c,.45),b0:.15,b1:.5,pat:o.pat,pc:o.pc||dark(c,.45),ps:o.ps,spots:!!o.spots}});
 return{groups:g,eyes,extras:ex,anchors:{top:[.4*S,.9*S+up*.95,0],topR:.3*S,neck:[.2*S,.55*S+up*.7,0],neckR:.4*S,back:[-.1,.8*S+up*.5,0],h:1.0*S+up},scale:o.k||1,anim:{sway:.02,core:1.2,breathe:.03}}}

/* ============ タコ・イカ ============ arms n squid=1（イカ） */
export function octopus(o){const g=[],ex=[],eyes=[];const S=o.sz||1,n=o.arms||8,c=o.c;const sq=o.squid;
 const body=sq?[E([0,1.8*S,0],[.5*S,1.1*S,.5*S],{k:.2}),E([0,.9*S,0],[.42*S,.36*S,.42*S],{k:.2})]:[E([0,1.45*S,0],[.72*S,.95*S,.7*S],{k:.25}),E([0,.75*S,0],[.8*S,.4*S,.75*S],{k:.3})];
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.2;const dx=Math.cos(a),dz=Math.sin(a);const up=(i%2?.5:.15)*(o.curl||1);const pts=smooth([[dx*.5*S,.6*S,dz*.5*S],[dx*1.25*S,.28*S,dz*1.25*S],[dx*1.85*S,.4*S+up*.4,dz*1.85*S],[dx*2.15*S,.75*S+up,dz*2.15*S+Math.sin(i*2)*.2]],7);body.push(...tube(pts,t=>(.2*(1-.82*t)+.025)*S,{k:.1}))}
 if(sq)ex.push({t:'pfin',p:[0,2.5*S,.4*S],s:2.4*S,col:light(c,.15),m:1,up:1});
 g.push({prims:body,mat:{kind:o.tex||'slime',col:c,belly:o.l||light(c,.25),spots:o.spots!==0,spotColor:o.pc||dark(c,.75),scale:4,pat:o.pat,pc:o.pc,ps:o.ps}});
 eyes.push({p:[.58*S*(sq?.7:1),(sq?1.0:1.3)*S,.3*S*(sq?.9:1)],r:.12*S*(o.eyeR||1),col:o.eye||'#e8c030',slit:2,m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,(sq?2.9:2.4)*S,0],topR:.7*S,neck:[0,1.0*S,0],neckR:.8*S,back:[-.5*S,1.8*S,0],h:2.5*S},scale:o.k||1,anim:{sway:.07,core:.9,breathe:.02},water:!!o.water}}

/* ============ ぶよぶよ・ドーム ============ */
export function blob(o){const g=[],ex=[],eyes=[];const body=[];const r=mulberry(o.seed||21);const S=o.sz||1;
 if(o.dome){/* うみぼうず：水から 出た 大きな 丸い 頭 */body.push(E([0,.5*S,0],[.95*S,1.25*S,.95*S],{k:.2}),E([0,-.1,0],[1.4*S,.5*S,1.2*S],{k:.3}));eyes.push({p:[.78*S,1.0*S,.36*S],r:.17*S,col:o.eye||'#fff6c0',glow:1,m:1});
  g.push({prims:body,mat:{kind:'slime',col:o.c,belly:o.l||light(o.c,.12),b0:0,b1:.3}});if(o.arms)g[0].prims.push(...tube(smooth([[.3,.0,1.0*S],[.7,.5,1.5*S],[1.0,1.0,1.7*S],[1.3,1.25,1.5*S]],6),t=>.26*S*(1-.5*t),{m:1,k:.15}));
  return{groups:g,eyes,extras:ex,anchors:{top:[0,1.75*S,0],topR:.8*S,neck:[0,.6*S,0],neckR:1.0*S,back:[-.6,1.2*S,0],h:1.9*S},scale:o.k||1,anim:{sway:.01,breathe:.02,core:3,bob:.05},water:true,waterY:0}}
 for(let i=0;i<12;i++){const a=r()*Math.PI*2,R=r()*.7;body.push(E([Math.cos(a)*R*S,(.2+r()*.25)*S,Math.sin(a)*R*.7*S],[(.4+r()*.3)*S,(.25+r()*.18)*S,(.36+r()*.25)*S],{k:.3}))}
 g.push({prims:body,mat:{kind:o.tex||'jelly',col:o.c,belly:o.l||light(o.c,.2)},fur:o.hair===0?null:{len:.12,layers:5,sparse:1}});
 if(o.eyes)eyes.push({p:[.7*S,.4*S,.2*S],r:.06*S,col:o.eye||'#2a1810',m:1});
 if(o.smile){ex.push({t:'smile',p:[.8*S,.3*S,0],r:.16*S})}
 return{groups:g,eyes,extras:ex,anchors:{top:[0,.7*S,0],topR:.5*S,neck:[.4,.4*S,0],neckR:.4*S,back:[0,.7*S,0],h:.8*S},scale:o.k||1,anim:{sway:0,breathe:.03,core:3}}}

/* ============ にんぎょ：上は 人、下は 魚 ============ */
export function mer(o){const g=[],ex=[],eyes=[];const c=o.c||'#f0c8a8',tc=o.tc||'#3aa8a0',hc=o.hairCol||'#1a1418';
 const torso=[E([.1,.62,0],[.17,.3,.19],{k:.12}),E([.12,.84,.2],[.11,.09,.1],{m:1,k:.08}),C([.12,.86,.2],[.3,.6,.3],.065,.055,{m:1}),C([.3,.6,.3],[.5,.42,.2],.055,.05,{m:1}),E([.54,.4,.2],[.06,.05,.05],{m:1}),C([.1,.88,0],[.13,1.04,0],.07,.065),E([.14,1.24,0],[.19,.21,.18]),E([.3,1.2,0],[.03,.035,.03],{k:.03})];
 const tail=[...tube(smooth([[.08,.36,0],[-.1,.0,0],[-.6,-.22,.1],[-1.15,-.12,-.05],[-1.5,.2,0],[-1.62,.52,0]],12),t=>.2*(1-.72*t)+.03,{k:.1})];
 g.push({prims:torso,mat:{kind:'skin',col:c,belly:c}});
 g.push({prims:tail,mat:{kind:'scale',col:tc,belly:light(tc,.4),pat:o.pat,pc:o.pc||dark(tc,.4)}});
 ex.push({t:'fluke',p:[-1.64,.56,0],s:.55,col:o.finC||light(tc,.25),up:1},{t:'smile',p:[.325,1.15,0],r:.022,col:'#c84a4a'});
 g.push({prims:[E([.06,1.3,0],[.19,.2,.2]),C([.0,1.2,0],[-.18,.55,0],.18,.15),E([.02,.98,.18],[.06,.3,.06],{m:1})],mat:{kind:'fur',col:hc,belly:hc},fur:{len:.04,layers:6,gravity:.08}});
 eyes.push({p:[.305,1.26,.08],r:.03,col:o.eye||'#2a1810',m:1,lid:c});
 if(o.shell)ex.push({t:'ring',p:[.12,.72,0],r:.19,tube:.05,col:o.shell,flat:1});
 if(o.rock)ex.push({t:'rock',p:[.0,.02,0],s:[.7,.34,.6],col:'#7a7a80'});
 return{groups:g,eyes,extras:ex,anchors:{top:[.14,1.46,0],topR:.2,neck:[.12,.96,0],neckR:.12,back:[-.1,.8,0],h:1.5},scale:o.k||1.15,anim:{sway:.02,core:1.4},water:true,waterY:0}}
