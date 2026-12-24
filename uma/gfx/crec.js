import { E, C, dark, light, mixc, tube, smooth, HB, HT, muzzleHead, horns, hornsAt, headAt, tailOf, rotZ, shift, mulberry } from './creutil.js?v=67625f23';
import { quad } from './crea.js?v=67625f23';
import { clawLeg, birdLeg } from './creh.js?v=67625f23';
import { serp } from './creb.js?v=67625f23';

/* ============ 空を とぶ もの ============
 type='bird'|'bat'|'ptero'|'snake'|'rod'|'moth'
 鳥：sz=大きさ neckL bill='short'|'hook'|'long'|'spear'|'wide' crest tailK='fan'|'long'|'fork'|'stream' legs='tuck'|'hang'|'long' owl=1 face=人の 顔 */
export function fly(o){const g=[],ex=[],eyes=[];const type=o.type||'bird';const big=o.big?1.3:1;let body,hp,topR=.22;const c=o.c;
 if(type==='bird'){const S=(o.sz||1)*1.28,nL=o.neckL||1,by=1.15;body=[E([0,by,0],[.6*S,.32*S,.3*S],{k:.15}),E([.2*S,by-.06,0],[.36*S,.26*S,.26*S],{k:.14})];
  const nb=[.45*S,by+.1*S,0],hp0=[nb[0]+.28*nL*S,nb[1]+.26*nL*S+.04,0];hp=hp0;const hs=(o.hs||1)*S**.5;
  if(nL>1.6){const mid=[nb[0]+.28*nL*S*.3+.12,nb[1]+.26*nL*S*.55,0];body.push(C(nb,mid,.14*S,.1*S),C(mid,hp0,.1*S,.09*S))}else body.push(C(nb,hp0,.16*S,.12*S*hs));
  if(o.owl){body.push(E(hp0,[.24*hs,.24*hs,.25*hs]),E([hp0[0]+.16*hs,hp0[1]-.01,.11*hs],[.07*hs,.12*hs,.12*hs],{m:1,k:.04}));topR=.25*hs;if(o.tufts)body.push(C([hp0[0]-.02,hp0[1]+.18*hs,.14*hs],[hp0[0]-.1,hp0[1]+.4*hs,.22*hs],.05*hs,.008,{m:1}));
   eyes.push({p:[hp0[0]+.2*hs,hp0[1]+.02,.11*hs],r:.065*hs,col:o.eye||'#ffb020',glow:!!o.glow,m:1});ex.push({t:'beak',p:[hp0[0]+.2*hs,hp0[1]-.05*hs,0],len:.12*hs,r:.045*hs,col:o.bill2||'#d8b060',hook:1})}
  else if(o.face){/* 人の 顔を した 鳥 */body.push(E(hp0,[.19*hs,.21*hs,.18*hs]),E([hp0[0]+.17*hs,hp0[1]-.03,0],[.03,.035,.03],{k:.03}));eyes.push({p:[hp0[0]+.155*hs,hp0[1]+.03,.075*hs],r:.027*hs,col:o.eye||'#2a1810',m:1});ex.push({t:'smile',p:[hp0[0]+.17*hs,hp0[1]-.1*hs,0],r:.035*hs});
   g.push({prims:[E([hp0[0]-.05,hp0[1]+.03,0],[.19*hs,.21*hs,.2*hs]),C([hp0[0]-.1,hp0[1],0],[.1,by+.2,0],.17*hs,.14*hs)],mat:{kind:'fur',col:o.hairCol||'#2a1a14',belly:o.hairCol||'#2a1a14'},fur:{len:.06,layers:6,gravity:.08}});g.push({prims:[E([hp0[0]+.02,hp0[1]-.01,0],[.175*hs,.2*hs,.17*hs])],mat:{kind:'skin',col:o.face,belly:o.face}});topR=.21*hs}
  else if(o.dogface){const h=HB(body,ex,eyes,hp0,hs*.85,0);muzzleHead(h,'dog',{eye:o.eye,glow:o.glow});topR=.2*hs}
  else{body.push(E(hp0,[.22*hs,.2*hs,.2*hs]));topR=.21*hs;const bk=o.bill||'short';const bc=o.billC||o.l||'#ffc928';const bp=[hp0[0]+.17*hs,hp0[1]-.03*hs,0];
   if(bk==='long')ex.push({t:'beak',p:bp,len:.55*hs,r:.065*hs,col:bc});else if(bk==='spear')ex.push({t:'beak',p:bp,len:.7*hs,r:.05*hs,col:bc});else if(bk==='hook')ex.push({t:'beak',p:bp,len:.3*hs,r:.085*hs,col:bc,hook:1});else if(bk==='wide')ex.push({t:'beak',p:bp,len:.3*hs,r:.1*hs,col:bc,wide:1});else if(bk==='teeth')ex.push({t:'beak',p:bp,len:.42*hs,r:.08*hs,col:bc,teeth:1});else ex.push({t:'beak',p:bp,len:.25*hs,r:.07*hs,col:bc});
   eyes.push({p:[hp0[0]+.13*hs,hp0[1]+.07*hs,.13*hs],r:.042*hs,col:o.eye||'#e8c030',glow:!!o.glow,m:1})}
  if(o.crest){const cc=o.crest===1?dark(c,.6):o.crest;if(o.crestK==='fan'){for(let i=0;i<5;i++){const a=(i/4-.5)*1.3;ex.push({t:'horn',pts:[[hp0[0]-.04,hp0[1]+.16*hs,0],[hp0[0]-.1+Math.sin(a)*.0,hp0[1]+.4*hs,Math.sin(a)*.3*hs],[hp0[0]-.16,hp0[1]+.56*hs,Math.sin(a)*.45*hs]],r0:.03,r1:.012,col:cc})}}else if(o.crestK==='two'){ex.push({t:'horn',pts:[[hp0[0]-.1,hp0[1]+.12*hs,.03],[hp0[0]-.4,hp0[1]+.2*hs,.04],[hp0[0]-.7,hp0[1]+.12*hs,.05]],r0:.025,r1:.008,col:cc,m:1})}else ex.push({t:'horn',pts:[[hp0[0]-.03,hp0[1]+.16*hs,0],[hp0[0]-.15,hp0[1]+.4*hs,0],[hp0[0]-.33,hp0[1]+.56*hs,0]],r0:.05,r1:.01,col:cc},{t:'horn',pts:[[hp0[0]-.07,hp0[1]+.14*hs,.05],[hp0[0]-.25,hp0[1]+.34*hs,.1],[hp0[0]-.43,hp0[1]+.44*hs,.12]],r0:.035,r1:.008,col:cc,m:1})}
  /* 尾 */
  const tk=o.tailK||'fan';const tc=o.tailC||dark(c,.75);const tp=[-.5*S,by,0];
  if(tk==='long'||tk==='stream'){const n=tk==='stream'?3:2;const tg=[];for(let i=0;i<n;i++){const z=(i-(n-1)/2)*.2;tg.push(...tube(smooth([[tp[0],tp[1],z*.3],[tp[0]-.7*S,tp[1]-.14,z],[tp[0]-1.4*S,tp[1]-.3+Math.abs(z)*.2,z*1.5],[tp[0]-1.9*S,tp[1]-.2,z*1.8]],7),t=>.07*(1-.8*t)+.012))}g.push({prims:tg,mat:{kind:'feather',col:o.tailC||c,belly:o.tailC||c},fur:{len:.035,layers:4}})}
  else if(tk==='fork'){ex.push({t:'tailfin',p:[tp[0]-.1,tp[1],0],h:.5*S,col:tc,flat:1})}
  else if(tk==='peacock'){ex.push({t:'fan',p:[tp[0],tp[1]+.05,0],s:1.5*S,col:o.tailC||c,n:11,eye:o.fanEye||'#2a6ad8',up:1})}
  else{body.push(C(tp,[tp[0]-.5*S,tp[1]-.14,0],.12*S,.04));ex.push({t:'fan',p:[tp[0]-.2*S,tp[1]-.06,0],s:.62*S,col:tc,n:7,flat:1})}
  /* 足 */
  const lk=o.legs||'hang';const lc=o.legC||'#e0a040';if(lk==='long'||lk==='hang'){/* 足：ももの 羽・すね・指3本＋後ろ指・つめ */const LP=[],LZ=[];for(const sg of[1,-1]){const Lg=lk==='long'?birdLeg([.05,by-.25*S,sg*.1],[-.02+sg*.04,.07,sg*.13],.024,sg,{footS:.2,talon:o.talon||'#3a2a20'}):birdLeg([.05,by-.24*S,sg*.1*S],[.1+sg*.03,by-.6*S,sg*.12*S],.027*S,sg,{hang:1,footS:.22*S,talon:o.talon||'#2a2420'});LP.push(...Lg.prims);LZ.push(Lg.zone);ex.push(...Lg.extras)}g.push({prims:LP,zones:LZ,mat:{kind:'skin',col:lc,belly:lc,noShade:1}})}
  ex.push({t:'wing',kind:'feather',root:[-.05,by+.16*S,.2*S],span:(o.span||1.3)*big*S**.4,col:o.wc||dark(c,.8),m:1,col2:o.wc2,dih:o.dih??.5});
  if(o.lightning)ex.push({t:'lightning'});
  if(o.flame)ex.push({t:'flame',p:[-.1,by+.1,0],s:1.1*S,col:o.flame===1?'#ff8a2a':o.flame,body:1});
  if(o.halo)ex.push({t:'ring',p:[hp0[0],hp0[1]+.42*hs,0],r:.2,tube:.02,col:'#ffe08a',glow:1,flat:1});
  if(o.leg3)ex.push({t:'stick',a:[-.05,by-.26*S,0],b:[.0,by-.62*S,0],r:.026*S,col:lc},{t:'claws',p:[.0,by-.62*S,0],n:3,len:.1*S,col:'#2a2420',down:1});
  const paint=[...(o.paint||[])];if(o.headC)paint.push({c:o.headC,p:hp0,r:.36*hs,f:.3});if(o.breast)paint.push({c:o.breast,under:1,n0:.0,n1:.6});if(o.neckC)paint.push({c:o.neckC,p:[(nb[0]+hp0[0])/2,(nb[1]+hp0[1])/2,0],r:.22*S,f:.4});
  g.unshift({prims:body,mat:{kind:'feather',col:c,belly:o.l||light(c,.3),pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,paint},fur:{len:.04*S**.3,layers:5}})}
 else if(type==='bat'){const S=(o.sz||1)*1.3,eL=o.earL||1;body=[E([0,1.2,0],[.34*S,.3*S,.26*S],{k:.15}),E([.3*S,1.4,0],[.2*S,.19*S,.18*S]),(o.ears==='round'?E([.2*S,1.6,.17*S],[.1,.11*eL,.04],{m:1}):C([.22*S,1.52,.1*S],[.18*S,1.52+.36*eL*S,.18*S],.08*S,.012,{m:1})),E([.44*S,1.36,0],[.1*S,.08*S,.09*S]),C([-.1,1.0,.1],[-.14,.72,.14],.05,.03,{m:1})];hp=[.3*S,1.4,0];topR=.2*S;
  ex.push({t:'wing',kind:'bat',root:[-.05,1.35,.2*S],span:(o.span||1.45)*big,col:o.wc||dark(c),m:1,dih:o.dih??.48},{t:'tooth',p:[.5*S,1.3,.04],len:.05,col:'#fff',m:1});eyes.push({p:[.42*S,1.45,.1*S],r:.035*S*(o.eyeR||1),col:o.eye||'#ff5a3a',glow:!!o.glow,m:1});
  if(o.tail==='diamond'){body.push(C([-.3,1.1,0],[-1.2,.95,0],.05,.02));ex.push({t:'tailfan',p:[-1.2,.95,0],col:o.acc||dark(c),diamond:1})}
  if(o.nose)body.push(E([.52*S,1.38,0],[.05,.09*o.nose,.07],{k:.03}));
  if(o.face)g.push({prims:[E([.42*S,1.4,0],[.1,.14,.14])],mat:{kind:'skin',col:o.face,belly:o.face}});
  g.push({prims:body,mat:{kind:'fur',col:c,belly:o.l||light(c,.2),paint:o.paint},fur:{len:.05,layers:6}})}
 else if(type==='ptero'){const cr=o.crestL??1;body=[E([0,1.2,0],[.5,.28,.26],{k:.15}),C([.4,1.3,0],[.8,1.6,0],.14,.12),E([.95,1.65,0],[.3,.16,.15]),C([-.1,1.0,.12],[-.3,.7,.14],.06,.03,{m:1}),C([-.45,1.15,0],[-1.0*(o.tl||1),1.0,0],.08,.02)];if(cr>0)body.push(C([.6,1.75,0],[.6-.3*cr,1.75+.35*cr,0],.06,.01));hp=[.95,1.65,0];topR=.18;
  ex.push({t:'beak',p:[1.2,1.62,0],len:.6*(o.beakL||1),r:.1,col:o.acc||'#c8a060',teeth:o.teeth!==0},{t:'wing',kind:'bat',root:[0,1.3,.2],span:(o.span||1.7)*big,col:o.wc||dark(c),m:1,dih:o.dih??.45});
  if(o.tail==='diamond')ex.push({t:'tailfan',p:[-1.0*(o.tl||1),1.0,0],col:o.acc||dark(c),diamond:1});
  eyes.push({p:[1.0,1.74,.1],r:.04,col:o.eye||'#e8c030',slit:1,m:1,glow:!!o.glow});g.push({prims:body,mat:{kind:'skin',col:c,belly:o.l||light(c,.25),pat:o.pat,pc:o.pc,ps:o.ps,paint:o.paint}})}
 else if(type==='snake'){const s=serp(Object.assign({mode:'fly'},o,{wings:o.wk||'bat'}));s.anim.bob=.12;return s}
 else if(type==='moth'){/* 大きな ガ */body=[E([0,1.2,0],[.5,.24,.24],{k:.14}),E([.5,1.25,0],[.2,.19,.19]),E([-.5,1.15,0],[.36,.18,.18],{k:.1})];hp=[.5,1.25,0];eyes.push({p:[.6,1.3,.13],r:.07,col:o.eye||'#ff3b3b',glow:1,m:1});ex.push({t:'wing',kind:'moth',root:[0,1.3,.14],span:o.span||1.7,col:o.wc||c,m:1,col2:o.wc2,dih:o.dih??.5},{t:'horn',pts:[[.6,1.4,.06],[.8,1.7,.16],[.7,1.9,.24]],r0:.015,r1:.006,col:dark(c,.5),m:1});g.push({prims:body,mat:{kind:'fur',col:c,belly:o.l||light(c,.25)},fur:{len:.07,layers:6}})}
 else{body=[E([0,1.2,0],[.35,.3,.3])];hp=[0,1.2,0];g.push({prims:body,mat:{kind:'jelly',col:c,belly:o.l||light(c,.3)}})}
 if(type==='rod'){const b=[C([-1.9,1.1,0],[1.7,1.1,0],.11,.08),E([1.85,1.1,0],[.24,.15,.15])];g.length=0;g.push({prims:b,mat:{kind:'slime',col:'#bfe4f2',belly:'#e8f6fb'}});ex.push({t:'rodfin'});eyes.push({p:[1.95,1.15,.1],r:.03,col:'#1a2a3a',m:1});hp=[1.5,1.1,0]}
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+topR,0],topR,neck:[hp[0]-.2,hp[1]-.2,0],neckR:.18,back:[-.2,1.45,0],h:2.0},scale:o.k||1,anim:{sway:.02,core:2,bob:.1,breathe:.01,flap:type==='rod'?0:1}}}

/* ============ ドラゴン（西の ドラゴン）：4本足＋つばさ ============ heads=頭の 数 */
export function dragon(o){const g=[],ex=[],eyes=[],body=[];const c=o.c,S=o.sz||1,nl=o.nl||1,hs=o.hs||1;const heads=o.heads||1;
 body.push(E([0,1.05,0],[1.05,.5*S,.46*S],{k:.2}),E([.5,1.1,0],[.5,.46*S,.42*S],{k:.2}));
 for(const[x0,,x2,hind]of(o.wyv?[[-.45,-.3,-.38,1]]:[[.55,.62,.68,0],[-.55,-.72,-.6,1]]))for(const sg of[1,-1]){const dx=o.wyv?sg*.05:(hind?-1:1)*sg*.12;const Lg=clawLeg([x0,.9,sg*.32*S],[x2+.06+dx,0,sg*.4*S],.17,sg,{hind,footS:.42,clawK:.26,clawCol:o.clawCol||o.acc});body.push(...Lg.prims);ex.push(...Lg.extras)}
 if(!o.notail)body.push(...tube(smooth([[-.9,1.0,0],[-1.6,.8,.15],[-2.2,.5,-.1],[-2.8,.4,.1],[-3.2*(o.tl||1),.55,0]],9),t=>.32*(1-.9*t)+.02,{k:.1}));
 const paint=[...(o.paint||[])];let topA=null,hpA=null;
 for(let i=0;i<heads;i++){const za=heads===1?0:(i-(heads-1)/2)*.62;const hk2=heads>1?(i%2?1:.74):1,fx=heads>1?(i%2?0:.25):0;const cp=[[.9,1.2,za*.3],[1.3+fx*.3,1.75*nl*hk2,za*.7],[1.65+fx*.7,2.2*nl*hk2,za],[1.95+fx,2.38*nl*hk2,za*1.1]];const pts=smooth(cp,6);body.push(...tube(pts,t=>.3-.14*t,{k:.1}));const b=pts[pts.length-1];const hp=[b[0]+.1*hs,b[1]+.04,b[2]];
  const H=headAt(o.head||'dragon',hp,hs*1.05,Object.assign({eye:'#ffc040'},o),o.hpit??-.05);body.push(...H.prims);eyes.push(...H.eyes);ex.push(...H.extras);const top=H.hd.top;
  if(!o.nohorn)ex.push(...hornsAt(o.horn||'dragon',[top[0]-.04,top[1]-.05,top[2]],hs*1.1,o.acc||'#d8c070',{z:.1,len:o.hornL||1}));
  if(o.beard)body.push(C(H.P([.3,-.2,0]),H.P([.26,-.42,0]),.05,.01));
  if(o.beak)ex.push({t:'beak',p:H.P([.13,-.03,0]),len:.46*hs,r:.11*hs,col:o.beak,teeth:1,hook:1});
  if(o.eye1)eyes.push({p:H.P([.2,.07,0]),r:.085*hs,col:o.eye||'#ff3a2a',big:1,m:0,glow:!!o.glow});
  if(i===Math.floor(heads/2)){topA=top;hpA=hp}
  ex.push({t:'spikes',pts:[[pts[5][0]-.2,pts[5][1]+.05,pts[5][2]],[pts[1][0]-.22,pts[1][1]+.1,pts[1][2]]],n:4,len:.2,col:o.acc||'#d8c070'})}
 ex.push({t:'spikes',pts:[[.6,1.55*S**.5,0],[-2.0,.9,0]],n:8,len:.24,col:o.acc||'#d8c070'});
 if(o.wings)ex.push({t:'wing',kind:o.wk||'bat',root:[-.1,1.45*S**.4,.22],span:o.span||1.9,col:o.wc||dark(c),m:1,col2:o.wc2,dih:o.dih??.55});
 if(o.fire)ex.push({t:'flame',p:[hpA[0]+.75*hs,hpA[1]-.1,0],s:.5,col:'#ff8a2a'});
 if(o.orb)ex.push({t:'lamp',p:[.75,.5,.5],col:o.orb,r:.14});
 if(o.barb){const tl=o.tl||1;ex.push({t:'tailfan',p:[-3.2*tl,.55,0],col:o.acc||'#d8c070',diamond:1,h:.5})}
 g.push({prims:body,mat:{kind:'scale',col:c,belly:o.l||light(c,.3),pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,pk:o.pk,paint}});
 const spec={groups:g,eyes,extras:ex,anchors:{top:topA,topR:.24*hs,neck:[1.3,1.8*nl,0],neckR:.25,back:[0,1.6,0],h:topA[1]+.3},scale:o.k||1,anim:{sway:.04,core:1.4},water:!!o.water};
 if(o.wyv){rotZ(spec,.3,[-.38,.08,0]);spec.anchors.h+=.3}
 return spec}

/* ============ りゅう（東の りゅう）：長い 体・みじかい 足・たてがみ・ひげ・えだ角 ============ */
export function ryu(o){const g=[],ex=[],eyes=[],body=[];const c=o.c,hs=o.hs||1,R=(o.r||1)*.3;
 const cp=o.path==='coil'?[[1.5,2.2,0],[1.05,1.8,.1],[.9,1.2,.5],[.2,.9,.8],[-.6,1.0,.3],[-.8,1.5,-.4],[-.2,1.9,-.7],[.5,1.6,-.5],[.6,.9,-.2],[0,.5,.3],[-.9,.45,.4],[-1.7,.7,0],[-2.3,1.1,-.2]]:[[1.7,1.9,0],[1.25,1.6,.1],[.9,1.05,.25],[.2,.75,-.2],[-.5,1.25,.2],[-1.2,1.75,-.2],[-1.9,1.3,.2],[-2.5,.75,-.1],[-3.0,.95,.1],[-3.4,1.4,0]];
 const pts=smooth(cp,cp.length*3);const n=pts.length;body.push(...tube(pts,t=>R*(1-.82*t**1.5)+.03,{k:.1}));
 const hp=[pts[0][0]+.12*hs,pts[0][1]+.02,pts[0][2]];const H=headAt('dragon',hp,hs*1.1,Object.assign({eye:'#ffc040',whisk:1.6,whiskCol:o.whiskCol||o.acc||'#fff2c0'},o),o.hpit??.05);
 body.push(...H.prims);eyes.push(...H.eyes);for(const x of H.extras){if(x.t==='whisk')x.long=1;ex.push(x)}
 const top=H.hd.top;ex.push(...hornsAt(o.horn||'antler',[top[0]-.05,top[1]-.05,top[2]],hs,o.acc||'#e8d8a0',{z:.1}));
 /* 足（4本、みじかい）と かぎづめ */
 for(const i of[Math.floor(n*.2),Math.floor(n*.55)]){const p=pts[i];body.push(C([p[0],p[1]-R*.5,p[2]+R*.6],[p[0]+.2,p[1]-R*1.9,p[2]+R*1.3],.1,.07,{k:.06}),C([p[0],p[1]-R*.5,p[2]-R*.6],[p[0]+.2,p[1]-R*1.9,p[2]-R*1.3],.1,.07,{k:.06}));for(const sg of[1,-1])ex.push({t:'claws',p:[p[0]+.24,p[1]-R*1.95,p[2]+sg*R*1.3],n:3,len:.12,col:o.acc||'#fff2c0'})}
 /* せびれ・たてがみ */
 if(o.mane!==0){const mp=[];for(let i=1;i<Math.floor(n*.75);i+=1)mp.push(C([pts[i][0],pts[i][1]+R*(.8-.5*i/n),pts[i][2]],[pts[i+1][0],pts[i+1][1]+R*(.8-.5*(i+1)/n),pts[i+1][2]],.09,.08));mp.push(E([hp[0]-.2*hs,hp[1]+.05,hp[2]],[.2*hs,.26*hs,.3*hs]));g.push({prims:mp,mat:{kind:'fur',col:o.mane||o.acc||'#fff2c0',belly:o.mane||o.acc||'#fff2c0'},fur:{len:.13,layers:7,gravity:.03}})}
 {const e=pts[n-1];ex.push({t:'fan',p:e,s:.45,col:o.tailC||o.mane||o.acc||'#fff2c0',n:5,flat:1})}
 if(o.orb)ex.push({t:'lamp',p:[pts[Math.floor(n*.2)][0]+.3,pts[Math.floor(n*.2)][1]-R*2.2,pts[Math.floor(n*.2)][2]+R*1.3],col:o.orb,r:.12});
 if(o.wings)ex.push({t:'wing',kind:o.wk||'feather',root:[pts[5][0],pts[5][1]+R*.6,.16],span:o.span||1.6,col:o.wc||light(c,.2),m:1,col2:o.wc2,dih:.5});
 if(o.cloud)ex.push({t:'cloud',p:[-.6,.35,0],s:1.6});
 g.unshift({prims:body,mat:{kind:'scale',col:c,belly:o.l||light(c,.35),pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,pk:o.pk,paint:o.paint}});
 return{groups:g,eyes,extras:ex,anchors:{top,topR:.24*hs,neck:pts[3],neckR:R*1.1,back:pts[Math.floor(n*.4)],h:Math.max(top[1]+.3,2.2)},scale:o.k||1,anim:{sway:.03,core:.8,wave:.02,bob:.1}}}

/* ============ きょうりゅう ============ kind='sauro'|'rex'|'cerato'|'stego' */
export function dino(o){const g=[],ex=[],eyes=[];let body,hp,topR=.25;const c=o.c;const kind=o.kind||(o.rex?'rex':'sauro');
 if(kind==='rex'){body=[E([-.1,1.55,0],[.9,.62,.55],{k:.22}),E([-.35,1.2,.34],[.3,.42,.26],{m:1}),C([.55,1.75,0],[.95,2.1,0],.36,.3),E([1.25,2.25,0],[.5,.36,.34]),E([1.7,2.12,0],[.32,.22,.26]),E([1.55,1.95,0],[.42,.02,.28],{sub:1,k:.03}),E([1.45,1.88,0],[.42,.11,.24]),C([.5,1.5,.34],[.8,1.3,.4],.07,.05,{m:1}),C([.8,1.3,.4],[.92,1.38,.4],.05,.04,{m:1}),...tube(smooth([[-.8,1.5,0],[-1.6,1.3,0],[-2.3,1.2,0],[-2.9,1.3,0]],6),t=>.42*(1-.9*t)+.03,{k:.1})];hp=[1.25,2.25,0];topR=.34;for(const sg of[1,-1]){const Lg=clawLeg([-.3,1.0,sg*.36],[.12+sg*.16,0,sg*.4],.165,sg,{hind:1,footS:.5,clawK:.24});body.push(...Lg.prims);ex.push(...Lg.extras)}
  for(let i=0;i<7;i++)ex.push({t:'tooth',p:[1.25+i*.09,1.98,.2],len:.09,col:'#fffdf2',m:1});eyes.push({p:[1.3,2.44,.25],r:.055,col:o.eye||'#e8c030',slit:1,m:1,glow:!!o.glow});
  body.push(E([1.3,2.56,.22],[.12,.06,.1],{m:1,k:.05}));ex.push({t:'claws',p:[.95,1.36,.4],n:2,len:.1,col:'#e9dcc0',m:1})}
 else if(kind==='cerato'){const s=quad(Object.assign({head:'rhino',build:'rhino',tex:'uscl',tail:'thick',tl:.8,nohorn:1,noeye:0},o,{horn:null}));const an=s.anchors,hp2=an.hp,hs=an.hs;
  /* えりかざり と 角 */s.extras.push({t:'frill',p:[hp2[0]-.12*hs,hp2[1]+.1*hs,0],r:.52*hs*(o.frill||1),col:o.frillC||mixc(c,'#d8a060',.4),ang:1.35,spikes:o.frillSp});
  const sn=an.snout;const hn=o.horns??3;if(hn>=1)s.extras.push({t:'horn',pts:[[sn[0]-.12,sn[1]+.08,0],[sn[0]-.06,sn[1]+.3,0],[sn[0]+.02,sn[1]+.46,0]],r0:.07,r1:.012,col:o.acc||'#e9dcc0'});
  if(hn>=3)s.extras.push({t:'horn',pts:[[hp2[0]+.08,hp2[1]+.16*hs,.12],[hp2[0]+.3,hp2[1]+.46*hs,.18],[hp2[0]+.56,hp2[1]+.62*hs,.2]],r0:.06,r1:.01,col:o.acc||'#e9dcc0',m:1});
  if(hn>=6){s.extras.push({t:'horn',pts:[[hp2[0]-.2,hp2[1]+.44*hs,.3],[hp2[0]-.3,hp2[1]+.74*hs,.4]],r0:.05,r1:.01,col:o.acc||'#e9dcc0',m:1},{t:'horn',pts:[[hp2[0]-.22,hp2[1]+.54*hs,.08],[hp2[0]-.34,hp2[1]+.86*hs,.1]],r0:.05,r1:.01,col:o.acc||'#e9dcc0',m:1})}
  return s}
 else{const nl=o.nl||1;const st=kind==='stego';body=[E([0,1.4,0],[1.15,.72,.7],{k:.25}),E([.5,1.3,0],[.6,.6,.62],{k:.2}),E([-.55,1.35,0],[.6,.62,.62],{k:.2})];
  for(const[x,r0,hind]of[[.62,.25,0],[-.66,.28,1]])for(const sg of[1,-1]){const dx=(hind?-1:1)*sg*.1;const Lg=clawLeg([x,1.02,sg*.42],[x+.05+dx,0,sg*.44],r0*.82,sg,{pillar:1,hind});body.push(...Lg.prims);ex.push(...Lg.extras)}
  if(st){body.push(...tube(smooth([[.9,1.5,0],[1.4,1.45,0],[1.8,1.1,0],[2.05,.8,0]],5),t=>.34-.16*t,{k:.12}),E([2.25,.74,0],[.3,.17,.2]),E([2.48,.7,0],[.14,.1,.14]),E([2.42,.64,0],[.2,.012,.17],{sub:1,k:.02}));hp=[2.25,.74,0];eyes.push({p:[2.34,.84,.15],r:.045,col:o.eye||'#2a1810',m:1})}
  else{body.push(...tube(smooth([[.9,1.7,0],[1.4,2.2*nl,0],[1.7,2.8*nl,0],[2.05,3.15*nl,0]],6),t=>.36-.2*t,{k:.12}),E([2.3,3.2*nl,0],[.34,.2,.22]),E([2.55,3.12*nl,0],[.16,.11,.16]),E([2.5,3.06*nl,0],[.2,.012,.18],{sub:1,k:.02}));hp=[2.3,3.2*nl,0];eyes.push({p:[2.4,3.3*nl,.16],r:.05,col:o.eye||'#2a1810',m:1});
   if(o.horn)ex.push({t:'horn',pts:[[2.5,3.3*nl,0],[2.6,3.55*nl,0],[2.56,3.75*nl,0]],r0:.05,r1:.01,col:o.acc||'#e9dcc0'})}
  body.push(...tube(smooth([[-.9,1.4,0],[-1.8,1.0,.1],[-2.6,.55,-.1],[-3.3,.35,0]],7),t=>.44*(1-.92*t)+.03,{k:.12}));
  if(o.plates||st){const pp=[];for(let i=0;i<9;i++){const x=1.25-i*.42;const y=x>-1.1?1.4+.7*Math.sqrt(Math.max(0,1-(x/1.3)**2))+(x>.9?-.1:0):1.3+(x+1.1)*.42;pp.push([x,y-.06,0])}ex.push({t:'plates',pts:pp,h:.62,col:o.acc||dark(c,.7)})}
  if(st)ex.push({t:'spikes',pts:[[-2.9,.6,.1],[-3.3,.5,.12]],n:2,len:.4,col:'#e9dcc0',m:1})}
 g.push({prims:body,mat:{kind:'scale',col:c,belly:o.l||light(c,.3),spots:!!o.spots,pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,pk:o.pk,paint:o.paint}});
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+topR,0],topR,neck:[1.2,2.0,0],neckR:.3,back:[0,2.1,0],h:hp[1]+.5},scale:o.k||1,anim:{sway:.04,core:1.6},water:!!o.water}}

/* ============ 大ミミズ ============ */
export function worm(o){const g=[],ex=[],eyes=[];const N=o.seg||6,S=o.sz||1;const pts=smooth([[-1.1,-.5,0],[-.7,.1,0],[-.2,.6*S,0],[.3,1.0*S,0],[.8,1.25*S,0],[1.25,1.2*S,0]],N+2);const body=[];for(let i=0;i<pts.length-1;i++)body.push(C(pts[i],pts[i+1],.34,.32,{k:.1}));
 for(let i=0;i<pts.length;i++){const p=pts[i];body.push(E([p[0],p[1],0],[.4-i*.02,.36-i*.02,.4-i*.02],{k:.08}))}
 const e=pts[pts.length-1];body.push(E([e[0]+.25,e[1]-.1,0],[.34,.32,.32]),E([e[0]+.49,e[1]-.12,0],[.17,.17,.17],{sub:1,k:.04}));
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ex.push({t:'tooth',p:[e[0]+.47,e[1]-.12+Math.sin(a)*.15,Math.cos(a)*.15],len:.06,col:'#fff'})}
 if(o.spark)ex.push({t:'lightning',p:[e[0]+.3,e[1]+.4,0]},{t:'sparks',p:[e[0]+.5,e[1],0],col:'#fff46a'});
 if(o.horns)ex.push({t:'horn',pts:[[e[0]+.2,e[1]+.18,.16],[e[0]+.4,e[1]+.4,.26],[e[0]+.62,e[1]+.44,.3]],r0:.05,r1:.01,col:'#2a1a10',m:1});
 if(o.plates)for(let i=1;i<pts.length-1;i++)ex.push({t:'ring',p:pts[i],r:.4-i*.02,tube:.04,col:o.plates,rz:Math.atan2(pts[i+1][1]-pts[i-1][1],pts[i+1][0]-pts[i-1][0])});
 g.push({prims:body,mat:{kind:o.tex||'slime',col:o.c,belly:o.l||light(o.c,.2),pat:o.pat,pc:o.pc,ps:o.ps}});
 ex.push({t:'mound',col:o.ground||'#c9a86a'});
 return{groups:g,eyes,extras:ex,anchors:{top:[e[0]+.1,e[1]+.3,0],topR:.3,neck:[1.0,1.35*S,0],neckR:.3,back:[.3,1.4*S,0],h:1.7*S},scale:o.k||1,anim:{sway:.05,core:.3}}}

/* ============ 人くい 植物 ============ */
export function plant(o){const g=[],ex=[],eyes=[];const body=[C([0,0,0],[0,1.1,0],.42,.3,{k:.15}),E([0,1.25,0],[.5,.3,.5]),E([0,1.4,0],[.3,.2,.3],{sub:1,k:.06})];
 const r=mulberry(9);for(let i=0;i<9;i++){const a=i/9*Math.PI*2+r()*.4;const dx=Math.cos(a),dz=Math.sin(a);const h1=1.8+r()*.4,h2=2.4+r()*.4;ex.push({t:'limb',pts:[[dx*.36,1.2,dz*.36],[dx*.8,h1*.85,dz*.8],[dx*1.0,h1,dz*1.0],[dx*1.15+r()*.2,h2,dz*1.05],[dx*.95,h2+.25,dz*.85]],r0:.09,r1:.02,col:o.vine||'#3f8a3a',mat:'cloth',seg:14})}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ex.push({t:'tooth',p:[Math.cos(a)*.3,1.45,Math.sin(a)*.3],len:.1,col:'#f3ead6',down:1})}
 g.push({prims:body,mat:{kind:'skin',col:o.c||'#4a8a3a',belly:o.l||'#8fc06a'}});ex.push({t:'leaves'});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,1.6,0],topR:.5,neck:[0,1.1,0],neckR:.45,back:[0,1.2,0],h:2.2},scale:1,anim:{sway:.1,core:.5}}}

/* ============ ペンギン・とべない 大きな 鳥 ============ kind='penguin'|'moa' */
export function penguin(o){const g=[],ex=[],eyes=[];
 if(o.kind==='moa'){const c=o.c||'#7a5a3a';const body=[E([0,1.25,0],[.62,.5,.46],{k:.18}),E([-.35,1.2,0],[.4,.36,.36],{k:.16}),...tube(smooth([[.4,1.5,0],[.62,2.1,0],[.6,2.7,0],[.74,3.1,0]],6),t=>.17-.07*t,{k:.08}),E([.84,3.16,0],[.17,.14,.14])];
  const legs=[C([.02,.95,.2],[.12,.55,.22],.13,.08,{m:1}),C([.12,.55,.22],[.04,.08,.22],.07,.06,{m:1})];
  g.push({prims:body,mat:{kind:'feather',col:c,belly:o.l||light(c,.25),paint:o.paint},fur:{len:.1,layers:8,gravity:.06}});g.push({prims:legs,mat:{kind:'skin',col:o.legC||'#8a7a5a',belly:'#8a7a5a'}});
  ex.push({t:'beak',p:[.96,3.12,0],len:.26,r:.07,col:'#c8b080',hook:1},{t:'claws',p:[.06,.05,.22],n:3,len:.18,col:'#6a5a40',m:1});eyes.push({p:[.92,3.22,.11],r:.035,col:'#2a1810',m:1});
  return{groups:g,eyes,extras:ex,anchors:{top:[.84,3.32,0],topR:.16,neck:[.6,2.3,0],neckR:.16,back:[-.3,1.7,0],h:3.3},scale:o.k||.8,anim:{sway:.02,core:1.6,breathe:.015}}}
 const body=[E([0,.95,0],[.5,.9,.52],{k:.2}),E([-.05,1.0,.5],[.1,.5,.14],{m:1})];
 const head=[E([.05,1.9,0],[.32,.32,.3])];const feet=[E([.2,.06,.18],[.28,.06,.14],{m:1})];
 ex.push({t:'beak',p:[.3,1.86,0],len:.22,r:.06,col:'#e0a040'});eyes.push({p:[.25,1.98,.12],r:.045,col:'#2a1810',m:1});
 g.push({prims:body,mat:{kind:'slime',col:'#1c1f26',belly:'#f4f4f0',front:1}});
 g.push({prims:head,mat:{kind:'slime',col:'#1c1f26',belly:'#1c1f26',paint:[{c:'#ffb020',p:[.0,1.86,.3],r:.16,m:1,f:.5}]}});g.push({prims:feet,mat:{kind:'skin',col:'#e0a040',belly:'#e0a040'}});
 return{groups:g,eyes,extras:ex,anchors:{top:[.05,2.22,0],topR:.3,neck:[.05,1.6,0],neckR:.3,back:[-.4,1.3,0],h:2.2},scale:1,anim:{sway:.01,core:2,breathe:.015}}}

export function iceman(o){const g=[],ex=[],eyes=[];const body=[E([0,.6,0],[.4,.35,.5],{k:.2}),E([.0,.6,-.6],[.3,.3,.3]),C([0,.6,.3],[.1,.55,1.0],.14,.12),C([0,.6,-.2],[.25,.6,.3],.13,.1),C([-.1,.6,.4],[-.3,.5,1.0],.14,.12),C([-.2,.6,-.1],[-.5,.5,.4],.13,.1)];
 g.push({prims:body,mat:{kind:'fur',col:'#3a2a1e',belly:'#2a1c12'},fur:{len:.07,layers:6}});
 ex.push({t:'ice'});eyes.push({p:[.68,.6,-.1],r:.03,col:'#1a1008',m:0});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,1.4,0],topR:.5,neck:[.3,.9,0],neckR:.3,back:[0,1.4,0],h:1.4},scale:1,anim:{sway:0,breathe:0}}}

export function taifu(o){const g=[],ex=[],eyes=[];const body=[E([0,1.3,0],[.26,.42,.2],{k:.14}),E([0,1.95,0],[.2,.22,.19]),C([0,1.55,.2],[.1,1.0,.36],.08,.06,{m:1}),C([0,.95,.1],[.04,.3,.14],.1,.07,{m:1}),E([.1,.24,.14],[.14,.06,.08],{m:1})];
 g.push({prims:body,mat:{kind:'skin',col:'#f0b08a',belly:'#f6cfae'}});eyes.push({p:[.16,1.98,.07],r:.03,col:'#2a1810',m:1});ex.push({t:'tornado'},{t:'smile',p:[.19,1.88,0],r:.04});
 g.push({prims:[E([-.03,2.05,0],[.19,.16,.2])],mat:{kind:'fur',col:'#2a2420',belly:'#2a2420'},fur:{len:.05,layers:5}});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.2,0],topR:.22,neck:[0,1.7,0],neckR:.14,back:[-.2,1.4,0],h:2.6},scale:1,anim:{sway:.03,core:1.2,bob:.1}}}

export function tsuchi(o){const g=[],ex=[],eyes=[];const body=[E([0,.32,0],[.72,.3,.34],{k:.18}),E([.78,.34,0],[.3,.22,.25]),E([1.02,.3,0],[.1,.07,.12]),C([-.65,.3,0],[-1.0,.26,0],.1,.03),E([.95,.26,0],[.18,.012,.2],{sub:1,k:.02})];
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.35),pat:'dapple',pc:dark(o.c,.55),ps:1.3,uv:14,paint:[{c:dark(o.c,.6),top:1,n0:.75,n1:.98}]}});
 ex.push({t:'tongue',p:[1.12,.28,0],len:.2});eyes.push({p:[.92,.42,.14],r:.045,col:'#e8c030',slit:1,m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[.78,.56,0],topR:.24,neck:[.5,.5,0],neckR:.3,back:[0,.62,0],h:.65},scale:1,anim:{sway:.04,core:.6,breathe:.03}}}

export function fluff(o){const g=[],ex=[],eyes=[];const c=o.c||'#ffffff';g.push({prims:[E([0,1.0,0],[.4,.38,.4])],mat:{kind:'fur',col:c,belly:o.l||'#eef3f8'},fur:{len:o.fl||.42,layers:12,minL:8,gravity:o.grav??-.02}});
 eyes.push({p:[.36,1.02,.12],r:.03*(o.eyeR||1),col:o.eye||'#0a0a0a',black:!o.eye,glow:!!o.glow,m:1});if(!o.noblush)ex.push({t:'blush',p:[.36,.94,.2],m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,1.8,0],topR:.45,neck:[0,1.0,0],neckR:.6,back:[0,1.4,0],h:1.9},scale:o.k||1,anim:{bob:.12,breathe:.02,core:3}}}

export function legs(o){const g=[],ex=[],eyes=[];const body=[E([0,2.05,0],[.14,.16,.2],{k:.12}),C([0,1.95,.12],[.04,.08,.3],.09,.07,{m:1}),E([.08,.06,.3],[.14,.06,.08],{m:1})];
 g.push({prims:body,mat:{kind:'ghost',col:o.c,belly:o.c}});eyes.push({p:[.1,2.08,.07],r:.022,col:'#1a1a22',black:1,m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.2,0],topR:.18,neck:[0,2.0,0],neckR:.2,back:[-.1,2.0,0],h:2.2},scale:1,anim:{sway:.05,core:1.2}}}

/* ============ 空の クラゲ（クリッター）============ */
export function jelly(o){const g=[],ex=[],eyes=[];const c=o.c||'#c8a8ff';const body=[E([0,1.9,0],[.75,.5,.75],{k:.2}),E([0,1.7,0],[.62,.3,.62],{sub:1,k:.1})];
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const dx=Math.cos(a)*.5,dz=Math.sin(a)*.5;body.push(...tube(smooth([[dx,1.7,dz],[dx*1.15,1.2,dz*1.15+Math.sin(i)*.1],[dx*.9,.7,dz*.9],[dx*1.1+Math.cos(i*2)*.1,.25,dz*1.1]],6),t=>.05*(1-.6*t)+.012,{k:.04}))}
 g.push({prims:body,mat:{kind:'jelly',col:c,belly:o.l||light(c,.4),pat:'speckle',pc:light(c,.6),ps:.6}});
 ex.push({t:'lamp',p:[0,1.85,0],col:o.glowC||'#fff0ff',r:.16});eyes.push({p:[.6,1.95,.22],r:.05,col:'#1a1030',black:1,m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.4,0],topR:.6,neck:[0,1.6,0],neckR:.7,back:[0,2.3,0],h:2.5},scale:o.k||1,anim:{sway:.06,core:.4,bob:.16,breathe:.04}}}
