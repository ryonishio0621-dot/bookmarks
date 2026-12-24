import { E, C, Bx, dark, light, mixc, tube, smooth, HB, HT, muzzleHead, horns, hornsAt, headAt, tailOf, rotZ, shift, mulberry } from './creutil.js?v=67625f23';
import { quad, biped, BH, roundHead } from './crea.js?v=67625f23';
import { serp } from './creb.js?v=67625f23';
import { pawAt } from './creh.js?v=67625f23';

const M=(g,p,s,col,o={})=>({t:'mesh',g,p,s,col,...o});

/* ============ クモ ============ sz ll=足の 長さ abd=おなか hairy soli=ヒヨケムシ */
export function spider(o){const g=[],ex=[],eyes=[];const S=o.sz||1,c=o.c,LL=o.ll||1,ab=o.abd||1,lt=o.lt||1;const by=.6*S*(o.high||1);
 const body=[E([.3*S,by,0],[.42*S,.3*S,.36*S],{k:.1}),E([.66*S,by-.05*S,0],[.17*S,.17*S,.2*S],{k:.08})];
 if(o.soli){for(let i=0;i<6;i++)body.push(E([(-.15-.22*i)*S,by+.04*S,0],[.2*S,(.3-.02*i)*S,(.3-.02*i)*S],{k:.03}));
  /* 大きな あご（はさみ）と 前に のばす うで */
  body.push(C([.7*S,by+.04*S,.1*S],[1.02*S,by-.02*S,.08*S],.13*S,.09*S,{m:1,k:.03}));ex.push({t:'horn',pts:[[1.0*S,by+.02*S,.08*S],[1.16*S,by-.02*S,.06*S],[1.2*S,by-.12*S,.03*S]],r0:.045*S,r1:.008,col:'#3a1a10',m:1},{t:'horn',pts:[[1.0*S,by-.06*S,.08*S],[1.14*S,by-.14*S,.06*S],[1.2*S,by-.1*S,.03*S]],r0:.04*S,r1:.008,col:'#3a1a10',m:1});
  body.push(C([.5*S,by,.3*S],[.95*S,by+.3*S,.5*S],.06*S,.05*S,{m:1}),C([.95*S,by+.3*S,.5*S],[1.5*S,by+.12*S,.42*S],.05*S,.035*S,{m:1}))}
 else body.push(E([-.58*S*ab**.6,by+.12*S,0],[.64*S*ab,.5*S*ab,.54*S*ab],{k:.07}));
 const n=4;for(let i=0;i<n;i++){const th=.5+i*.62;const dx=Math.cos(th),dz=Math.sin(th);const r0=[.3*S+dx*.24*S,by,dz*.28*S],k1=[r0[0]+dx*.62*LL*S,by+.56*LL*S,r0[2]+dz*.62*LL*S],k2=[r0[0]+dx*1.2*LL*S,by+.2*LL*S,r0[2]+dz*1.2*LL*S],f=[r0[0]+dx*1.5*LL*S,.03,r0[2]+dz*1.5*LL*S];
  const mid=(a,b,t,up)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+up,a[2]+(b[2]-a[2])*t];ex.push({t:'limb',pts:[r0,mid(r0,k1,.6,.06*S),k1,mid(k1,k2,.5,.05*S),k2,mid(k2,f,.5,0),f],r0:.08*S*lt,r1:.014*S,col:o.legC||dark(c,.8),m:1,seg:18,mat:o.hairy?'cloth':'shell'});body.push(E(r0,[.09*S,.08*S,.09*S],{m:1,k:.04}))}
 if(!o.soli)ex.push({t:'horn',pts:[[.78*S,by-.1*S,.08*S],[.87*S,by-.26*S,.07*S],[.8*S,by-.4*S,.04*S]],r0:.045*S,r1:.008,col:o.fangC||'#2a1410',m:1});
 eyes.push({p:[.79*S,by+.03*S,.09*S],r:.052*S,col:o.eye||'#c82020',glow:!!o.glow,black:!o.eye,m:1});
 for(const[x,y,z,r]of[[.74,.12,.16,.03],[.66,.17,.2,.026],[.75,.13,.04,.026]])ex.push({t:'eyedot',p:[x*S,by+y*S,z*S],r:r*S,col:o.eye||'#1a0a0a',m:1,dark:!o.eye});
 if(o.horn)horns(ex,o.horn,[.4*S,by+.26*S],S*1.2,o.acc||'#e9dcc0',{z:.12});
 if(o.spin)ex.push({t:'cone',p:[-1.2*S*ab,by+.05*S,0],len:.16*S,r:.06*S,col:dark(c,.5),rz:1.57});
 const paint=[...(o.paint||[])];if(o.mark)paint.push({c:o.mark,p:[-.6*S*ab**.6,by+.6*S*ab,0],r:.26*S*ab,f:.3,sx:1.2,sz:.6});if(o.kneeC)paint.push({c:o.kneeC,y0:by+.25*LL*S,f:.1,x1:9});
 g.push({prims:body,mat:{kind:o.hairy?'fur':'shell',col:c,belly:o.l||dark(c,.75),b0:0,b1:.3,pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,pk:o.pk,paint},fur:o.hairy?{len:.07*S,layers:7,sparse:1}:null});
 return{groups:g,eyes,extras:ex,anchors:{top:[.34*S,by+.34*S,0],topR:.3*S,neck:[.1*S,by+.1*S,0],neckR:.36*S,back:[-.5*S,by+.65*S*ab,0],h:by+.9*S},scale:o.k||1,anim:{sway:.02,core:.8,breathe:.02}}}

/* ============ 大ムカデ ============ water=1 で 海の 上を くねる */
export function centipede(o){const g=[],ex=[],eyes=[];const c=o.c,N=o.seg||11,S=o.sz||1;const water=!!o.water;
 const cp=water?[[1.7,.95,0],[1.2,.62,0],[.6,.08,.15],[0,.62,-.1],[-.6,.06,.15],[-1.2,.56,-.1],[-1.8,.02,.1],[-2.3,.4,0]]:[[1.5,.95,0],[1.15,.62,.1],[.65,.28,.32],[0,.26,-.28],[-.6,.26,.32],[-1.2,.26,-.28],[-1.8,.26,.2],[-2.3,.24,0]];
 const pts=smooth(cp,N);const plates=[],under=[],legs=[];
 for(let i=0;i<=N;i++){const p=pts[i],t=i/N,r=.25*S*(1-.3*t);plates.push(E([p[0],p[1]+.05,p[2]],[r*1.0,r*.7,r*1.22],{k:.015}));if(i<N)under.push(C(p,pts[i+1],r*.62,r*.6,{k:.05}));
  const q=pts[Math.max(0,i-1)],q2=pts[Math.min(N,i+1)];const tx=q[0]-q2[0],tz=q[2]-q2[2],L=Math.hypot(tx,tz)||1,nx=-tz/L,nz=tx/L;
  if(i>0)for(const sg of[1,-1]){const a=[p[0]+nx*r*.9*sg,p[1],p[2]+nz*r*.9*sg],b=[p[0]+nx*r*2.3*sg,p[1]+(water?.0:.14),p[2]+nz*r*2.3*sg],f=[p[0]+nx*r*3.0*sg+.06,water?p[1]-.24:.02,p[2]+nz*r*3.0*sg];
   ex.push({t:'limb',pts:[a,b,f],r0:.04*S,r1:water?.03*S:.01*S,col:o.legC||'#e0a040',seg:8})}}
 const p0=pts[0];plates.push(E([p0[0]+.14*S,p0[1]+.03,p0[2]],[.3*S,.21*S,.3*S],{k:.03}));
 ex.push({t:'horn',pts:[[p0[0]+.3*S,p0[1]+.14,.1*S],[p0[0]+.7*S,p0[1]+.5,.26*S],[p0[0]+1.05*S,p0[1]+.46,.36*S]],r0:.025*S,r1:.006,col:o.acc||dark(c,.5),m:1},
  {t:'horn',pts:[[p0[0]+.34*S,p0[1]-.1,.14*S],[p0[0]+.56*S,p0[1]-.22,.12*S],[p0[0]+.58*S,p0[1]-.2,.02*S]],r0:.05*S,r1:.008,col:o.fangC||'#2a1410',m:1});
 const e=pts[N];ex.push({t:'horn',pts:[[e[0],e[1],.05],[e[0]-.4*S,e[1]+.14,.2*S],[e[0]-.7*S,e[1]+.3,.26*S]],r0:.03*S,r1:.006,col:o.acc||dark(c,.5),m:1});
 eyes.push({p:[p0[0]+.34*S,p0[1]+.12,.17*S],r:.045*S,col:o.eye||'#ffcf3a',glow:!!o.glow,black:!o.eye,m:1});
 g.push({prims:under,mat:{kind:'skin',col:o.l||light(c,.3),belly:o.l||light(c,.3)}});
 g.push({prims:plates,mat:{kind:'shell',col:c,belly:dark(c,.7),b0:0,b1:.3,pat:o.pat,pc:o.pc||dark(c,.45),ps:o.ps,paint:o.headC?[{c:o.headC,p:[p0[0]+.14*S,p0[1],0],r:.4*S,f:.3}]:[]}});
 return{groups:g,eyes,extras:ex,anchors:{top:[p0[0]+.1,p0[1]+.26*S,0],topR:.26*S,neck:pts[1],neckR:.3*S,back:pts[Math.floor(N/2)],h:1.3},lid:c,scale:o.k||1,anim:{sway:.03,core:.5,wave:.02},water,waterY:water?0:undefined}}

/* ============ 光る 虫（ムノチュワ）============ */
export function bug(o){const g=[],ex=[],eyes=[];const c=o.c||'#3a3a44';const y=1.25;
 const body=[E([.42,y+.02,0],[.2,.17,.19],{k:.05}),E([.12,y+.03,0],[.26,.22,.24],{k:.05}),E([-.42,y-.02,0],[.42,.24,.27],{k:.05})];
 for(let i=0;i<3;i++){const x=.26-.2*i;body.push(C([x,y-.12,.14],[x+.04,y-.38,.3],.03,.025,{m:1}),C([x+.04,y-.38,.3],[x-.06,y-.6,.34],.025,.01,{m:1}))}
 g.push({prims:body,mat:{kind:'shell',col:c,belly:o.l||dark(c,.7),pat:'bands',pc:o.pc||'#e8a020',ps:1.5,paint:[{c:c,x0:-.02}]}});
 /* ひらいた かたい 羽と うすい 羽 */
 ex.push(M('sph',[-.25,y+.3,.34],[.5,.07,.2],o.wingC||dark(c,.8),{m:1,r:[.5,-.3,.2],mat:'shell'}),{t:'wing',kind:'insect',root:[-.05,y+.16,.16],span:1.3,col:'#dff3ff',m:1});
 ex.push({t:'horn',pts:[[.56,y+.12,.07],[.78,y+.36,.18],[.95,y+.3,.26]],r0:.014,r1:.005,col:'#1a1a1a',m:1});
 eyes.push({p:[.54,y+.06,.13],r:.075,col:'#101010',black:1,m:1});
 ex.push({t:'lamp',p:[-.78,y-.02,0],col:o.g1||'#ff4a3a',r:.1},{t:'lamp',p:[-.3,y+.24,0],col:o.g2||'#4a9aff',r:.06},{t:'sparks',p:[-.6,y,0],col:o.g1||'#ff6a4a'});
 return{groups:g,eyes,extras:ex,anchors:{top:[.4,y+.22,0],topR:.2,neck:[.25,y,0],neckR:.24,back:[-.2,y+.3,0],h:y+.6},scale:o.k||1,anim:{sway:.02,core:2,bob:.12,flap:1,fast:1}}}

/* ============ 大きな がいこつ（がしゃどくろ）：地面から 上半身 ============ */
export function skeleton(o){const g=[],ex=[],eyes=[],body=[];const c=o.c||'#ece4d0';
 /* せぼね */const sp=smooth([[-.2,0,0],[-.26,.7,0],[-.1,1.4,0],[.12,1.95,0]],8);for(let i=0;i<sp.length;i++)body.push(E(sp[i],[.1,.075,.11],{k:.02}));body.push(...tube(sp,()=>.055));
 /* ろっこつ */for(let i=0;i<5;i++){const y=.74+i*.2,r=.36+.1*Math.sin(i/4*Math.PI);const cx=sp[Math.min(sp.length-1,2+i)][0]+.2;ex.push(M('torus',[cx,y,0],[r,.038],c,{r:[1.57+.12,0,0],sc:[.72,1,1],mat:'bone'}))}
 body.push(C([.22,.72,.0],[.3,1.5,0],.05,.05));/* むねの ほね */
 /* かたと うで：右うでは 高く、左うでは 前へ */
 const shY=1.72;body.push(C([.02,shY,0],[.0,shY+.02,.62],.055,.07,{m:1}));
 const arm=(sg,el,hd)=>{const S=[0,shY+.02,.62*sg];body.push(C(S,el,.07,.05),E(el,[.08,.08,.08]),C(el,hd,.045,.04),C([el[0],el[1],el[2]+.05*sg],[hd[0],hd[1],hd[2]+.05*sg],.035,.03),E(hd,[.1,.06,.1],{k:.03}));for(let i=0;i<4;i++){const z=(i-1.5)*.06;const f1=[hd[0]+.2,hd[1]-.06,hd[2]+z],f2=[hd[0]+.32,hd[1]-.2,hd[2]+z*1.2];body.push(C(hd,f1,.024,.02),C(f1,f2,.02,.012))}};
 arm(1,[.3,shY+.42,.86],[.78,shY+.66,.74]);arm(-1,[.42,shY-.38,-.8],[.95,shY-.3,-.62]);
 /* どくろ */const hp=[.34,2.5,0],hs=o.hs||1.9;const h=HB(body,ex,eyes,hp,hs,-.12);const hd=roundHead(h,'skull',{eye:o.eye||'#ff5a3a'});
 body.push(E([hp[0]+.12*hs,hp[1]-.2*hs,0],[.13*hs,.07*hs,.13*hs],{k:.03}));
 g.push({prims:body,mat:{kind:'shell',col:c,belly:dark(c,.82),b0:0,b1:.4,pat:'mottle',pc:dark(c,.85),ps:.8,pk:.5}});
 ex.push({t:'mound',col:o.ground||'#7a6a58',r:1.1});
 return{groups:g,eyes,extras:ex,anchors:{top:hd.top,topR:hd.r*hs,neck:[.2,2.05,0],neckR:.14,back:[-.3,1.4,0],h:hd.top[1]+.1},scale:o.k||1,anim:{sway:.02,core:1.5}}}

/* ============ からかさ（かさの ようかい）============ */
export function umbrella(o){const g=[],ex=[],eyes=[];const c=o.c||'#b5482e';
 const body=[C([0,.78,0],[0,2.25,0],.56,.05,{k:.04}),E([0,.82,0],[.56,.1,.56],{k:.04})];
 /* 口 */body.push(E([.36,1.02,0],[.2,.06,.26],{sub:1,k:.03}));
 g.push({prims:body,mat:{kind:'skin',col:c,belly:dark(c,.8),b0:0,b1:.2,paint:[{c:dark(c,.55),y1:.86,f:.02},{c:o.top||'#3a2a22',y0:2.02,f:.03}]}});
 /* ほね */for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ex.push({t:'stick',a:[Math.cos(a)*.56,.8,Math.sin(a)*.56],b:[Math.cos(a)*.06,2.2,Math.sin(a)*.06],r:.012,col:dark(c,.5)})}
 ex.push(M('cyl',[0,2.3,0],[.035,.16,.035],'#2a1e18'));
 /* 一本足と げた */
 g.push({prims:[C([0,.8,0],[.02,.2,0],.085,.07),E([.06,.16,0],[.13,.06,.08]),C([0,1.15,.42],[.22,.9,.56],.04,.035,{m:1}),E([.26,.86,.58],[.06,.05,.05],{m:1})],mat:{kind:'skin',col:o.skin||'#e8c8a0',belly:o.skin||'#e8c8a0'}});
 ex.push(M('box',[.06,.08,0],[.34,.04,.2],'#8a5a32'),M('box',[.16,.035,0],[.04,.07,.18],'#8a5a32'),M('box',[-.04,.035,0],[.04,.07,.18],'#8a5a32'),M('box',[.12,.105,0],[.03,.02,.06],'#c8283a'));
 eyes.push({p:[.4,1.42,0],r:.15,col:o.eye||'#e8b020',m:0,big:1});
 ex.push({t:'tongue',p:[.52,1.0,0],len:.46,flat:1,droop:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.36,0],topR:.12,neck:[0,1.5,0],neckR:.34,back:[-.4,1.3,0],h:2.4},scale:o.k||1,anim:{sway:.03,core:1.2,bob:.1}}}

/* ============ ちょうちん（ちょうちんの ようかい）============ */
export function lantern(o){const g=[],ex=[],eyes=[];const c=o.c||'#f2e2b6';const y=1.3;
 const body=[E([0,y,0],[.56,.74,.56],{k:.04}),E([.38,y-.2,0],[.34,.13,.5],{sub:1,k:.04})];
 const paint=[];for(let i=0;i<9;i++){const yy=y-.62+i*.155;paint.push({c:o.rib||'#b89a5a',y0:yy-.008,y1:yy+.008,f:.012,k:.7})}
 paint.push({c:o.burn||'#8a5a2a',p:[.4,y-.2,0],r:.42,f:.5,k:.6});
 g.push({prims:body,mat:{kind:'skin',col:c,belly:mixc(c,'#ffb040',.35),b0:.1,b1:.6,paint}});
 ex.push(M('cyl',[0,y+.74,0],[.3,.1,.3],'#1e1a18'),M('cyl',[0,y-.74,0],[.26,.1,.26],'#1e1a18'),M('torus',[0,y+.98,0],[.2,.02,0],'#1e1a18',{r:[0,1.57,0]}));
 ex.push({t:'lamp',p:[.22,y-.2,0],col:'#ffb040',r:.12},{t:'tongue',p:[.5,y-.3,0],len:.5,flat:1,droop:1});
 eyes.push({p:[.47,y+.22,.2],r:.1,col:o.eye||'#e8a020',m:1});
 for(let i=0;i<4;i++)ex.push({t:'tooth',p:[.5,y-.07,(i-1.5)*.13],len:.07,col:'#fffdf2',down:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,y+1.02,0],topR:.3,neck:[0,y,0],neckR:.6,back:[-.4,y+.2,0],h:y+1.1},scale:o.k||1,anim:{sway:.04,core:.6,bob:.14}}}

/* ============ ぬりかべ（かべの ようかい）============ */
export function wall(o){const g=[],ex=[],eyes=[];const c=o.c||'#d9d4c6';
 const body=[Bx([0,1.25,0],[.2,1.0,.92],.09),C([.02,.3,.5],[.06,.08,.52],.14,.12,{m:1}),E([.14,.06,.52],[.2,.06,.14],{m:1}),C([.02,1.2,.95],[.12,.9,1.16],.1,.09,{m:1}),E([.14,.84,1.18],[.1,.09,.09],{m:1})];
 body.push(E([.2,.92,0],[.05,.02,.14],{sub:1,k:.02}));
 g.push({prims:body,mat:{kind:'shell',col:c,belly:dark(c,.85),b0:0,b1:.2,pat:'mottle',pc:dark(c,.88),ps:.6,pk:.6,paint:[{c:'#a8765a',p:[.2,.45,-.6],r:.34,f:.25,noise:9},{c:'#7a9a5a',p:[0,2.25,.5],r:.4,f:.6,noise:6},{c:dark(c,.7),p:[.2,1.9,.55],r:.2,f:.7,noise:14}]}});
 eyes.push({p:[.2,1.42,.24],r:.06,col:o.eye||'#2a1810',m:1});
 ex.push({t:'blush',p:[.215,1.2,.42],m:1,r:.09});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.26,0],topR:.5,neck:[0,1.5,0],neckR:.9,back:[-.2,1.5,0],h:2.3},scale:o.k||1,anim:{sway:.01,core:2,breathe:.01}}}

/* ============ いったんもめん（ぬのの ようかい）============ */
export function cloth(o){const g=[],ex=[],eyes=[];const c=o.c||'#f6f2e8';
 const pts=smooth([[1.35,1.55,0],[.95,1.6,.16],[.45,1.5,-.18],[-.15,1.62,.2],[-.75,1.42,-.2],[-1.35,1.5,.16],[-1.9,1.25,-.08],[-2.3,1.3,.06]],28);
 g.push({prims:[C([1.0,1.5,.14],[1.08,1.2,.36],.03,.025),E([1.09,1.16,.38],[.05,.045,.04]),C([1.0,1.5,.1],[1.2,1.22,-.16],.03,.025),E([1.22,1.18,-.18],[.05,.045,.04])],mat:{kind:'skin',col:c,belly:c}});
 ex.push({t:'ribbon',pts,w:.78,col:c,taper:.45,vert:1,wave:.06});
 for(const sg of[1,-1]){eyes.push({p:[1.12,1.72,.13+sg*.03],r:.05,col:o.eye||'#c82828',slit:2,flip:sg<0,lid:c},{p:[.9,1.74,.16+sg*.03],r:.05,col:o.eye||'#c82828',slit:2,flip:sg<0,lid:c})}
 return{groups:g,eyes,extras:ex,anchors:{top:[1.1,2.0,.12],topR:.2,neck:[.9,1.55,.1],neckR:.24,back:[-.2,1.75,0],h:2.2},scale:o.k||1,anim:{sway:.05,core:.4,bob:.12,wave:.03}}}

/* ============ わにゅうどう（ほのおの 車りん）============ */
export function wheel(o){const g=[],ex=[],eyes=[],body=[];const y=1.25,R=1.05;
 const hs=1.75;const h=HB(body,ex,eyes,[.1,y,0],hs,0);const hd=roundHead(h,'oni',{eye:o.eye||'#ffcf3a',glow:1});
 g.push({prims:body,mat:{kind:'skin',col:o.c||'#c86a4a',belly:o.l||'#d88a6a'}});
 g.push({prims:[E([.0,y+.26*hs,0],[.2*hs,.1*hs,.22*hs]),E([.28,y-.36*hs,0],[.12*hs,.13*hs,.2*hs])],mat:{kind:'fur',col:'#2a2420',belly:'#2a2420'},fur:{len:.1,layers:7,gravity:.05}});
 ex.push(M('torus',[0,y,0],[R,.09,0],'#4a3020',{r:[0,1.57,0],mat:'wood'}),M('cyl',[-.02,y,0],[.5,.2,.5],'#3a2418',{r:[0,0,1.57],mat:'wood'}));
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ex.push({t:'stick',a:[-.02,y+Math.sin(a)*.4,Math.cos(a)*.4],b:[-.02,y+Math.sin(a)*R,Math.cos(a)*R],r:.04,col:'#4a3020'})}
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3;ex.push({t:'flame',p:[-.02,y+Math.sin(a)*R,Math.cos(a)*R],s:.75,col:'#ff7a1a'})}
 return{groups:g,eyes,extras:ex,anchors:{top:[0,y+R+.1,0],topR:.4,neck:[0,y,0],neckR:1.0,back:[-.2,y+.5,0],h:y+R+.3},scale:o.k||1,anim:{sway:.02,core:1.5,bob:.06}}}

/* ============ ひとだま（火の 玉）============ */
export function flame(o){const g=[],ex=[],eyes=[];const c=o.c||'#7ad8ff';const y=1.25;
 const body=[E([0,y,0],[.34,.33,.34],{k:.1}),...tube(smooth([[-.1,y+.1,0],[-.45,y+.4,.05],[-.8,y+.5,-.05],[-1.1,y+.8,0]],7),t=>.25*(1-.92*t)+.015,{k:.1})];
 g.push({prims:body,mat:{kind:'ghost',col:c,belly:light(c,.6),b0:0,b1:.9,emit:1}});
 eyes.push({p:[.3,y+.06,.13],r:.05,col:'#0a0a0a',black:1,m:1});
 ex.push({t:'lamp',p:[-.1,y+.05,0],col:c,r:.001,soft:1,dim:1},{t:'flame',p:[.0,y+.26,0],s:.55,col:c},{t:'smile',p:[.345,y-.08,0],r:.04});
 if(o.n>1)for(let i=1;i<o.n;i++)ex.push({t:'lamp',p:[-.6-.5*i,y-.3+.5*(i%2),.5*(i%2?1:-1)],col:c,r:.1,soft:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,y+.4,0],topR:.3,neck:[0,y,0],neckR:.38,back:[-.3,y+.3,0],h:y+.9},scale:o.k||1,anim:{sway:.04,core:.3,bob:.18,breathe:.05}}}

/* ============ なぞの 光（マーファ・ライト）============ */
export function orbs(o){const g=[],ex=[],eyes=[];const cols=o.cols||['#fff2a8','#ffb04a','#ff6a4a'];const P=[[.3,1.25,.15],[-.3,1.8,.25],[-.05,.85,-.4]];
 P.forEach((p,i)=>ex.push({t:'lamp',p,col:cols[i%cols.length],r:.26-.05*i,soft:1,orb:1,orbit:i}));ex.push({t:'sparks',p:[0,1.3,0],col:'#fff2a8',n:14,spread:.9});
 return{groups:g,eyes,extras:ex,anchors:{top:[.3,1.55,.15],topR:.26,neck:[.3,1.25,.15],neckR:.28,back:[-.3,1.5,0],h:2.2},scale:o.k||1,anim:{sway:.02,core:3,bob:.16}}}

/* ============ こだま（木の せいれい）============ */
export function spirit(o){const g=[],ex=[],eyes=[];const c=o.c||'#e6f6dc';
 const body=[E([0,.42,0],[.25,.33,.23],{k:.1}),E([.02,.98,0],[.36,.33,.34],{k:.1}),C([0,.6,.2],[.1,.34,.32],.06,.05,{m:1}),C([0,.2,.1],[.03,.05,.12],.075,.065,{m:1}),E([.06,.04,.12],[.1,.04,.07],{m:1})];
 g.push({prims:body,mat:{kind:'slime',col:c,belly:light(c,.5),paint:[{c:o.foot||'#8a6a48',y1:.1,f:.05},{c:'#c8e8b0',top:1,n0:.6,n1:.95}]}});
 eyes.push({p:[.33,1.0,.14],r:.055,col:'#101810',black:1,m:1});
 ex.push({t:'smile',p:[.375,.86,0],r:.05},{t:'blush',p:[.33,.9,.24],m:1},{t:'tuft',p:[0,1.26,0],col:o.leaf||'#5ab04a',n:2},{t:'lamp',p:[0,.7,0],col:'#c8ffb0',r:.001,soft:1,dim:1},{t:'sparks',p:[0,1.0,0],col:'#d8ffc0',n:8,spread:.8});
 return{groups:g,eyes,extras:ex,anchors:{top:[.02,1.31,0],topR:.34,neck:[0,.72,0],neckR:.2,back:[-.2,.6,0],h:1.4},scale:o.k||.8,anim:{sway:.03,core:1.2,bob:.04,breathe:.02}}}

/* ============ のぶすま（空とぶ ムササビの ようかい）============ */
export function glider(o){const g=[],ex=[],eyes=[];const c=o.c||'#6a5038',y=1.25;const body=[E([0,y,0],[.2,.5,.26],{k:.1}),E([.06,y-.1,0],[.18,.36,.24],{k:.1})];
 const fp=[.12,y+.62,.95],bp=[.1,y-.6,.8];body.push(C([.02,y+.3,.2],fp,.075,.05,{m:1}),E(fp,[.06,.06,.075],{m:1}),C([.02,y-.34,.18],bp,.08,.05,{m:1}),E(bp,[.07,.05,.08],{m:1}));
 const H=headAt('mouse',[.12,y+.68,0],1.3,{eye:o.eye||'#ffcf3a',glow:1,eyeR:1.5,earL:.8},-.25);body.push(...H.prims);eyes.push(...H.eyes);ex.push(...H.extras);
 body.push(C([-.1,y-.42,0],[-.3,y-.8,0],.08,.13),E([-.4,y-1.1,0],[.16,.36,.2],{k:.08}));
 g.push({prims:body,mat:{kind:'fur',col:c,belly:o.l||'#e8dcc8',front:1},fur:{len:.06,layers:7}});
 for(const sg of[1,-1])ex.push({t:'poly',pts:[[.07,y+.62,.95*sg],[.0,y+.3,.2*sg],[.0,y-.36,.18*sg],[.05,y-.6,.8*sg],[.0,y,.62*sg]],fan:[0,1,2,3,4],col:o.mem||light(c,.18)});
 for(const z of[.05,-.05])ex.push({t:'tooth',p:[H.hd.snout[0]-.05,H.hd.snout[1]-.09,z],len:.06,col:'#fffdf2'});
 return{groups:g,eyes,extras:ex,anchors:{top:H.hd.top,topR:.24,neck:[.05,y+.4,0],neckR:.22,back:[-.2,y,0],h:y+1.0},scale:o.k||1,anim:{sway:.03,core:1,bob:.12}}}

/* ============ アマビエ ============ */
export function amabie(o){const g=[],ex=[],eyes=[];const c=o.c||'#8fd8c8',hc=o.hairCol||'#3a4a8a';
 const body=[E([0,.92,0],[.3,.48,.3],{k:.12}),E([.04,1.56,0],[.27,.26,.26],{k:.1})];
 for(const[a,dx]of[[0,.16],[2.1,-.1],[-2.1,-.1]]){const z=Math.sin(a)*.2,x=Math.cos(a)*.08+dx*.3;body.push(C([x,.55,z],[x+.06,.12,z*1.5],.1,.07),E([x+.14,.05,z*1.6],[.16,.045,.1],{k:.04}))}
 g.push({prims:body,mat:{kind:'scale',col:c,belly:o.l||'#f6e8d0',b0:.1,b1:.4,pat:'scutes',pc:mixc(c,'#f0a0c0',.6),ps:1.2,pk:.6,paint:[{c:o.face||'#f6e8d8',p:[.24,1.56,0],r:.3,f:.3}]}});
 g.push({prims:[E([-.08,1.64,0],[.26,.26,.29]),C([-.16,1.5,0],[-.26,.3,0],.24,.18),E([-.04,1.15,.29],[.07,.6,.07],{m:1})],mat:{kind:'fur',col:hc,belly:light(hc,.2)},fur:{len:.07,layers:8,gravity:.12}});
 ex.push({t:'beak',p:[.28,1.5,0],len:.17,r:.065,col:'#f0b040'});
 eyes.push({p:[.27,1.62,.12],r:.055,col:o.eye||'#2a4a8a',m:1,lid:o.face||'#f6e8d8'});
 ex.push({t:'sparks',p:[0,1.3,0],col:'#bfefff',n:10,spread:.9});
 return{groups:g,eyes,extras:ex,anchors:{top:[.02,1.9,0],topR:.28,neck:[0,1.34,0],neckR:.2,back:[-.3,1.1,0],h:1.95},scale:o.k||1,anim:{sway:.03,core:1.2,breathe:.015}}}

/* ============ スフィンクス：ねそべった ライオンの 体に 人の 頭 ============ */
export function sphinx(o){const g=[],ex=[],eyes=[],body=[];const c=o.c||'#d8b878';
 body.push(E([0,.42,0],[.8,.36,.4],{k:.16}),E([.5,.5,0],[.36,.4,.4],{k:.16}),E([-.6,.42,0],[.42,.4,.44],{k:.16}),
  C([.6,.3,.3],[1.26,.13,.3],.14,.115,{m:1}),C([-.5,.3,.42],[-.12,.14,.54],.16,.12,{m:1}),
  E([.46,.5,.3],[.24,.3,.15],{m:1,k:.14}),E([-.52,.46,.36],[.36,.34,.2],{m:1,k:.14}),E([.62,.62,0],[.2,.26,.3],{k:.14}),
  C([.6,.75,0],[.74,1.2,0],.2,.16));
 /* 前足・後ろ足の 先：指を 分けて、つめを 出す */
 for(const sg of[1,-1]){for(const[G,yw,S]of[[[1.3,0,.3*sg],.06*sg,.27],[[-.06,0,.56*sg],.3*sg,.25]]){const pw=pawAt(G,yw,S,.15);body.push(...pw.prims);ex.push(...pw.extras)}}
 body.push(...tube(smooth([[-.95,.4,0],[-1.3,.3,.2],[-1.2,.2,.5],[-.8,.2,.62]],6),t=>.05,{k:.03}));
 const hp=[.8,1.42,0],hs=1.15;const h=HB(body,ex,eyes,hp,hs,0);const hd=roundHead(h,'human',{eye:o.eye||'#2a4a3a',mouth:'line'});
 g.push({prims:body,mat:{kind:'fur',col:c,belly:light(c,.2)},fur:{len:.03,layers:4}});
 /* ネメス（ずきん）*/
 const nm=[E([hp[0]-.07,hp[1]+.05,0],[.23*hs,.24*hs,.25*hs],{k:.04}),C([hp[0]-.02,hp[1]-.02,.2*hs],[hp[0]+.1,hp[1]-.5,.3],.1,.12,{m:1,k:.04}),E([hp[0]-.2,hp[1]-.3,0],[.12,.3,.22],{k:.05})];
 g.push({prims:nm,mat:{kind:'skin',col:o.cloth||'#e8c040',belly:o.cloth||'#e8c040',paint:Array.from({length:9},(_,i)=>({c:o.stripe||'#2a5aa8',y0:hp[1]-.5+i*.1,y1:hp[1]-.46+i*.1,f:.012}))}});
 ex.push(M('cyl',[hp[0]+.13,hp[1]-.36,0],[.035,.2,.035],o.cloth||'#e8c040',{r:[0,0,-.1]}),{t:'ball',p:[-.78,.22,.64],r:.07,col:dark(c,.6),kind:'fur',m:0});
 if(o.wings)ex.push({t:'wing',kind:'feather',root:[.2,.8,.3],span:1.0,col:o.wc||'#f4e8c8',m:1,col2:o.wc2,dih:.8});
 return{groups:g,eyes,extras:ex,anchors:{top:hd.top,topR:.26*hs,neck:[.7,1.05,0],neckR:.22,back:[-.2,.85,0],h:hd.top[1]+.2},scale:o.k||1,anim:{sway:.01,core:2,breathe:.015}}}

/* ============ ヤマタノオロチ：8つの 頭 ============ */
export function orochi(o){const g=[],ex=[],eyes=[],body=[];const c=o.c||'#2a6a4a',hs=o.hs||.8,N=o.heads||8;
 body.push(E([-.3,.62,0],[1.25,.6,1.0],{k:.3}),E([.4,.7,0],[.7,.5,.9],{k:.3}));
 let topA=[0,0,0];
 for(let i=0;i<N;i++){const t=N===1?0:i/(N-1)-.5;const z=t*2.3;const hi=(i%2?2.75:2.0)+(1-Math.abs(t)*2)*.35;const fx=(i%2?1.0:1.65)-Math.abs(t)*.5;
  const pts=smooth([[.5,.8,z*.4],[.75,hi*.55,z*.75],[fx*.75,hi*.92,z],[fx+.2,hi,z*1.04]],7);body.push(...tube(pts,u=>.27-.13*u,{k:.1}));const b=pts[pts.length-1];
  const H=headAt('dragon',[b[0]+.1*hs,b[1]+.02,b[2]],hs,{eye:o.eye||'#ff3a2a',glow:1,whisk:0},i%2?-.05:-.28);body.push(...H.prims);eyes.push(...H.eyes);ex.push(...H.extras.filter(x=>x.t!=='whisk'));
  ex.push(...hornsAt('dragon',[H.hd.top[0]-.04,H.hd.top[1]-.05,H.hd.top[2]],hs*.9,o.acc||'#e8d8a0',{z:.1}));if(H.hd.top[1]>topA[1])topA=H.hd.top}
 for(let i=0;i<(o.tails||5);i++){const t=i/((o.tails||5)-1)-.5;const z=t*1.9;body.push(...tube(smooth([[-1.2,.6,z*.5],[-1.9,.45,z],[-2.5,.5+.25*Math.cos(i*2),z*1.25],[-3.0,.9+.2*Math.sin(i*3),z*1.3]],6),u=>.24*(1-.9*u)+.02,{k:.1}))}
 g.push({prims:body,mat:{kind:'scale',col:c,belly:o.l||'#c8402a',b0:.05,b1:.3,pat:o.pat||'mottle',pc:o.pc||dark(c,.5),ps:.7,paint:[{c:'#3a8a4a',top:1,n0:.7,n1:.98,k:.5,noise:5}]}});
 ex.push({t:'tuft',p:[-.5,1.2,.3],col:'#4a8a3a',n:4},{t:'tuft',p:[-.9,1.1,-.4],col:'#3a7a3a',n:3});
 return{groups:g,eyes,extras:ex,anchors:{top:topA,topR:.2*hs,neck:[.8,1.5,0],neckR:.3,back:[-.4,1.25,0],h:topA[1]+.3},scale:o.k||1,anim:{sway:.03,core:1.6}}}

/* ============ ナーガ：頭が いくつも ある コブラ ============ */
export function naga(o){const N=o.heads||5;const s=serp(Object.assign({mode:'rear',head:'snake',hs:1.05},o,{hood:0,tongue:1}));const body=s.groups[0].prims;const top=s.anchors.top,hp=s.anchors.hp,hs=s.anchors.hs||1;
 /* 大きな えり と ならんだ 頭 */
 body.push(E([hp[0]-.34,hp[1]-.3,0],[.09,.62,.9],{k:.1}));
 const n2=(N-1)/2;for(let i=1;i<=n2;i++)for(const sg of[1,-1]){const hp2=[hp[0]-.1*i,hp[1]-.02-.12*i*i,sg*.4*i*hs];body.push(C([hp[0]-.36,hp[1]-.6,sg*.24*i],hp2,.13,.11,{k:.06}));const H=headAt('snake',hp2,hs*(1-.07*i),{eye:o.eye||'#ffd23f',glow:o.glow},-.05);body.push(...H.prims);s.eyes.push(...H.eyes);s.extras.push(...H.extras,{t:'tongue',p:H.hd.snout,len:.14})}
 s.groups[0].mat.paint=[...(s.groups[0].mat.paint||[]),{c:o.hoodC||'#e8c040',front:1,y0:hp[1]-.95,n0:.2,n1:.7,k:.85}];
 if(o.crown)s.extras.push({t:'hat',p:[top[0],top[1]-.02,top[2]],r:.15,col:'#ffd34d',kind:'crown'});
 s.anchors.h+=.3;return s}

/* ============ 道具を もった 人がた に 足す 部品 ============ */
export { M as meshX };
