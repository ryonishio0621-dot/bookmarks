import * as THREE from 'three';
import { sdfGeometry, colorize, shellGeometry, shellGeometryMerged, taperTube } from './sdf.js?v=4400d519';
import { mkMat, animate, TEX, mulberry, noise3 } from './core.js?v=4400d519';

/* 向き：顔は +x、上は +y、右は +z。地面は y=0 */
const E=(c,r,o={})=>({t:'e',c,r:Array.isArray(r)?r:[r,r,r],...o});
const C=(a,b,ra,rb=ra,o={})=>({t:'c',a,b,ra,rb,...o});
const dark=(c,f=.55)=>'#'+new THREE.Color(c).multiplyScalar(f).getHexString();
const light=(c,f=.35)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),f).getHexString();
const hue=(c,h)=>{const col=new THREE.Color(c);const hsl={};col.getHSL(hsl);col.setHSL((hsl.h+h)%1,hsl.s,hsl.l);return '#'+col.getHexString()};

/* ===== からだの かた（アーキタイプ） ===== 返す：{groups,eyes,extras,anchors,anim,water,ground} */
const A={};
A.quad=o=>{const k=o.k||1,big=o.big?1.25:1,s=k*big,hy=(o.hy||0)/100*-1;const g=[],ex=[],eyes=[];const head=o.head||'dog';
 const heavy=['bull','ele','rhino','hyena','boar','sloth'].includes(head)?1.3:1,lr=.085*heavy,lr2=.065*heavy;
 const body=[E([.34,.82+hy,0],[.32,.3*heavy,.27*heavy],{k:.18}),E([-.02,.76+hy,0],[.48,.26*heavy,.25*heavy],{k:.2}),E([-.42,.8+hy,0],[.26,.28*heavy,.24*heavy],{k:.18}),E([-.04,.95+hy,0],[.56,.1,.09],{k:.2})];
 /* 足（上と 下に 分けて、ひざが わかるように） */
 for(const [x0,x1,x2] of [[.38,.44,.48],[-.42,-.54,-.46]]){body.push(C([x0,.7+hy,.16],[x1,.38+hy,.19],lr*1.2,lr,{m:1}),C([x1,.38+hy,.19],[x2,.07,.2],lr,lr2,{m:1}),E([x2+.04,.05,.2],[.12*heavy,.05,.085*heavy],{m:1}))}
 let hp=[.95,.98+hy,0],hr=.21;const neck=(a,b,ra,rb)=>C(a,b,ra,rb);
 if(head==='cat'){body.push(neck([.55,.84+hy,0],[.82,.96+hy,0],.14,.12),E([.97,1.0+hy,0],[.23,.2,.21]),E([1.14,.94+hy,0],[.11,.08,.11]),C([.92,1.16+hy,.11],[.95,1.32+hy,.14],.06,.01,{m:1}),E([1.22,.9+hy,0],[.08,.012,.07],{sub:1,k:.02}));hp=[.97,1.0+hy,0];hr=.21;ex.push({t:'nose',p:[1.25,.95+hy,0],r:.03})}
 else if(head==='dog'||head==='wolf'||head==='hyena'){body.push(neck([.55,.84+hy,0],[.84,.98+hy,0],.15,.13),E([1.0,1.0+hy,0],[.26,.19,.19]),C([1.12,.96+hy,0],[1.36,.9+hy,0],.11,.08),C([.94,1.14+hy,.1],[.93,1.32+hy,.13],.06,.015,{m:1}),E([1.3,.85+hy,0],[.12,.012,.08],{sub:1,k:.02}));hp=[1.0,1.0+hy,0];hr=.22;ex.push({t:'nose',p:[1.44,.92+hy,0],r:.035});if(head==='hyena')body.push(E([.1,.92+hy,0],[.4,.14,.1]))}
 else if(head==='bull'){body.push(neck([.55,.86+hy,0],[.82,.94+hy,0],.18,.17),E([1.02,.97+hy,0],[.28,.23,.25]),E([1.26,.88+hy,0],[.13,.1,.14]));hp=[1.02,.97+hy,0];hr=.25;ex.push({t:'horn',pts:[[.97,1.12,.2],[.97,1.22,.42],[1.07,1.37,.5]],r0:.05,r1:.012,col:o.acc||'#e9dcc0',m:1},{t:'nose',p:[1.38,.86+hy,.05],r:.025,m:1})}
 else if(head==='boar'){body.push(neck([.55,.84+hy,0],[.8,.9+hy,0],.17,.16),E([1.0,.92+hy,0],[.27,.21,.22]),C([1.12,.86+hy,0],[1.34,.8+hy,0],.12,.1),E([1.34,.8+hy,0],[.04,.08,.08]));hp=[1.0,.92+hy,0];hr=.22;ex.push({t:'horn',pts:[[1.22,.78,.09],[1.32,.86,.12],[1.36,.97,.13]],r0:.025,r1:.008,col:'#f0ead8',m:1})}
 else if(head==='ele'){body.push(neck([.55,.9+hy,0],[.78,1.0+hy,0],.22,.2),E([1.02,1.08+hy,0],[.32,.32,.3]),C([1.27,.93+hy,0],[1.47,.53+hy,0],.1,.07),C([1.47,.53+hy,0],[1.4,.2+hy,0],.07,.05),E([1.02,1.12+hy,.34],[.06,.3,.26],{m:1}));hp=[1.02,1.08+hy,0];hr=.3;ex.push({t:'horn',pts:[[1.22,.92,.14],[1.42,.82,.2],[1.52,.7,.24]],r0:.035,r1:.01,col:'#f3ead6',m:1})}
 else if(head==='rhino'){body.push(neck([.55,.86+hy,0],[.82,.92+hy,0],.22,.2),E([1.07,.92+hy,0],[.35,.24,.24]),E([1.32,.86+hy,0],[.14,.12,.16]));hp=[1.07,.92+hy,0];hr=.26;ex.push({t:'horn',pts:[[1.34,.97,0],[1.38,1.17,0],[1.32,1.32,0]],r0:.07,r1:.012,col:'#d8cdb4'})}
 else if(head==='seal'){body.push(neck([.55,.76+hy,0],[.8,.84+hy,0],.2,.18),E([.97,.88+hy,0],[.24,.2,.2]),E([1.14,.8+hy,0],[.1,.08,.1]));hp=[.97,.88+hy,0];hr=.22;ex.push({t:'nose',p:[1.24,.82+hy,0],r:.03})}
 else if(head==='sloth'){body.push(neck([.55,.86+hy,0],[.74,.98+hy,0],.17,.16),E([.92,1.04+hy,0],[.23,.22,.22]),E([1.07,.98+hy,0],[.09,.07,.1]));hp=[.92,1.04+hy,0];hr=.22;ex.push({t:'claws',p:[.5,.08,.22],n:3,len:.14,col:'#e9dcc0',m:1},{t:'nose',p:[1.16,.97+hy,0],r:.025})}
 else if(head==='rabbit'){body.push(neck([.55,.8+hy,0],[.74,.92+hy,0],.14,.13),E([.92,.98+hy,0],[.2,.18,.17]),E([1.08,.92+hy,0],[.08,.06,.09]),C([.9,1.12+hy,.07],[.84,1.52+hy,.11],.07,.03,{m:1}));hp=[.92,.98+hy,0];hr=.19;ex.push({t:'nose',p:[1.16,.93+hy,0],r:.02});if(o.antler)ex.push({t:'antler',p:[.94,1.12,.08],col:o.antler,m:1})}
 else if(head==='dino'){body.push(neck([.55,.86+hy,0],[1.12,1.32+hy,0],.18,.13),E([1.27,1.4+hy,0],[.2,.14,.14]),E([1.42,1.34+hy,0],[.1,.07,.1]));hp=[1.27,1.4+hy,0];hr=.16;if(o.plates)ex.push({t:'plates',col:o.acc||dark(o.c,.7)})}
 else if(head==='horse'){body.push(neck([.55,.86+hy,0],[.87,1.12+hy,0],.16,.14),E([1.02,1.17+hy,0],[.28,.17,.16]),E([1.24,1.1+hy,0],[.12,.09,.11]),C([.92,1.32+hy,.08],[.9,1.47+hy,.1],.05,.01,{m:1}));hp=[1.02,1.17+hy,0];hr=.2}
 else{body.push(neck([.55,.84+hy,0],[.82,.92+hy,0],.15,.13),E([.98,.97+hy,0],[.24,.19,.2]),C([1.1,.92+hy,0],[1.28,.88+hy,0],.1,.08));hp=[.98,.97+hy,0];hr=.21;ex.push({t:'nose',p:[1.36,.9+hy,0],r:.03})}
 if(o.flip){body.splice(4,6);body.push(E([.35,.22+hy,.36],[.3,.07,.16],{m:1}),E([-.5,.2+hy,.2],[.3,.06,.14],{m:1}));for(const p of body){if(p.t==='e')p.c[1]-=.28;else{p.a[1]-=.28;p.b[1]-=.28}}hp[1]-=.28;
  /* アシカの ように 首を 上げる */
  if(head==='seal'){body.push(C([.5,.55+hy,0],[.95,1.0+hy,0],.2,.16),E([1.08,1.12+hy,0],[.26,.22,.22]),E([1.28,1.04+hy,0],[.11,.09,.11]));hp=[1.08,1.12+hy,0];hr=.24;ex.length=0;ex.push({t:'nose',p:[1.4,1.06+hy,0],r:.035});for(const dz of[-1,1]){for(let k=0;k<3;k++)body.push(C([1.3,1.0+hy-.02*k,.08*dz],[1.4,.96+hy+.06*k-.05,.3*dz],.006,.003))}}}
 const tail=o.tail||'short';
 if(tail==='long')body.push(C([-.72,.8+hy,0],[-1.12,1.02+hy,0],.08,.05),C([-1.12,1.02+hy,0],[-1.42,1.17+hy,0],.05,.02));
 else if(tail==='bushy')body.push(E([-.95,.92+hy,0],[.32,.2,.17]),C([-.7,.77+hy,0],[-.95,.92+hy,0],.1,.14));
 else if(tail==='spike'){body.push(C([-.72,.77+hy,0],[-1.2,.87+hy,0],.1,.06));ex.push({t:'spikes',pts:[[-.95,.92,0],[-1.25,.97,0]],n:3,len:.12,col:o.acc||'#e9dcc0'})}
 else body.push(C([-.72,.8+hy,0],[-.95,.87+hy,0],.07,.03));
 if(o.spines)ex.push({t:'spikes',pts:[[.3,1.08+hy,0],[-.6,1.1+hy,0]],n:6,len:.16,col:o.acc||'#e9dcc0'});
 if(o.warts){const r=mulberry(3);for(let i=0;i<14;i++){const x=-.5+r()*1.1,a=r()*Math.PI*2,y=.72+hy+Math.sin(a)*.3,z=Math.cos(a)*.3;body.push(E([x,y,z],.05+r()*.03,{k:.05}))}}
 if(o.fangs)ex.push({t:'tooth',p:[hp[0]+.22,hp[1]-.12,.06],len:.07,col:'#fff',m:1});
 if(o.mane)g.push({prims:head==='horse'?[C([.48,1.08+hy,0],[.88,1.38+hy,0],.09,.07),E([.96,1.42+hy,0],[.1,.07,.06])]:[E([.62,.97+hy,0],[.28,.3,.3])],mat:{kind:'fur',col:o.mane},fur:{len:(head==='horse'?.1:.14)*s,layers:8}});
 if(o.ears==='long')body.push(C([hp[0]-.1,hp[1]+.12,.14],[hp[0]-.2,hp[1]-.1,.3],.08,.04,{m:1}));
 /* でんせつ用：1本角・つばさ・くちばし・ひたいの 宝石・9本の しっぽ・ヘビの しっぽ */
 if(o.uni)ex.push({t:'horn',pts:[[hp[0]+hr*.3,hp[1]+hr*.8,0],[hp[0]+hr*.75,hp[1]+hr*1.9,0],[hp[0]+hr*1.15,hp[1]+hr*2.9,0]],r0:.05,r1:.006,col:o.uni===1?(o.acc||'#ffe9a0'):o.uni});
 if(o.beak)ex.push({t:'beak',p:[hp[0]+hr*.85,hp[1]-hr*.05,0],len:.3,r:.085,col:o.beak===1?'#ffc928':o.beak});
 if(o.gem)ex.push({t:'lamp',p:[hp[0]+hr*.75,hp[1]+hr*.65,0],col:o.gem,r:.05});
 if(o.wing)ex.push({t:'wing',kind:o.wing,root:[.25,1.0+hy,.2],span:1.7,col:o.wc||light(o.c,.2),m:1});
 if(o.tails){const n=o.tails,tp=[];for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.6,b=[-.72,.86+hy,0],t=[-1.15,.9+hy+Math.cos(a)*.72,Math.sin(a)*.72],m=[(b[0]+t[0])/2-.08,(b[1]+t[1])/2,(b[2]+t[2])/2];tp.push(C(b,m,.05,.08),C(m,t,.08,.03))}g.push({prims:tp,mat:{kind:'fur',col:o.c,belly:o.l||light(o.c,.3)},fur:{len:.07,layers:7}})}
 if(o.tail==='snake'){body.push(C([-.72,.8+hy,0],[-1.12,.66+hy,.12],.08,.06),C([-1.12,.66+hy,.12],[-1.42,.96+hy,0],.06,.05),E([-1.52,1.04+hy,0],[.13,.08,.09]))}
 const tex=o.tex==='uscl'?'scale':o.tex==='uskn'?'skin':'fur';
 g.unshift({prims:body,mat:{kind:tex,col:o.c,belly:o.l||light(o.c,.25),spots:!!o.spots,stripes:!!o.stripes},fur:tex==='fur'?{len:.06*s,layers:7}:null});
 eyes.push({p:[hp[0]+hr*.55,hp[1]+hr*.3,hr*.72],r:hr*.21,col:o.eye||'#3a2410',glow:!!o.glow,slit:head==='cat'||head==='wolf'?1:0,m:1});
 if(o.beard)g.push({prims:[E([hp[0]+hr*.5,hp[1]-hr*.5,0],[hr*.5,hr*.3,hr*.5])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.12,layers:6,gravity:.08}});
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+hr,0],topR:hr,neck:[.62,.92+hy,0],neckR:.2,back:[-.1,1.05+hy,0],h:1.3},scale:s,anim:{sway:.05,core:.5}}};

A.ape=o=>{const s=(o.big?1.15:1)*(o.small?.62:1),f=o.f||'#5a4030',d=o.d||dark(f),face=o.face||'#b08a6a';const g=[],ex=[],eyes=[];const R=o.rnd||(()=>.5);
 const hw=.9+R(1)*.3,hd=.9+R(2)*.3,mz=.8+R(3)*.5,ear=R(4),sh=.9+R(5)*.25,bl=.9+R(6)*.3,tuft=R(7),arm=.9+R(8)*.2,brow=R(9),lean=R(10)*.12;
 const body=[E([0,1.08,0],[.46*bl,.5,.4*bl],{k:.22}),E([.06,.78,0],[.42*bl,.34,.34*bl],{k:.22}),E([-.04,1.46,.42*sh],[.24,.2,.22],{m:1}),C([-.02,1.42,.46*sh],[.1,.92,.56],.15,.12,{m:1}),C([.1,.92,.56],[.26*arm,.4,.5],.12,.1,{m:1}),E([.32*arm,.36,.5],[.16,.08,.12],{m:1}),C([0,.6,.2],[.04,.1,.24],.18,.15,{m:1}),E([.16,.07,.24],[.24,.07,.13],{m:1}),C([0,1.5,0],[.08+lean,1.66,0],.17,.16),E([.08+lean,1.78,0],[.26*hd,.27,.26*hw]),E([.22+lean,1.84,0],[.14,.07,.22*hw])];
 if(o.longarm){body[3]=C([0,1.38,.4*sh],[.14,.75,.52],.14,.12,{m:1});body[4]=C([.14,.75,.52],[.34,.25,.5],.12,.1,{m:1});body[5]=E([.4,.2,.5],[.14,.08,.11],{m:1})}
 if(o.crest||tuft>.72)body.push(E([.05+lean,2.06,0],[.1,.12*(o.crest?1:.7),.05]));
 if(ear>.55)body.push(E([.02+lean,1.8,.26*hw],[.07,.09,.03],{m:1}));
 if(o.gaunt)for(const p of body){if(p.t==='e'){p.r[2]*=.8;p.r[0]*=.85}}
 const fc=[E([.36+lean,1.7,0],[.12,.16,.16*hw]),E([.42+lean,1.58,0],[.12*mz,.08,.13]),E([.46+lean,1.55,0],[.08,.012,.07],{sub:1,k:.02})];if(brow>.5)fc.push(E([.38+lean,1.8,0],[.08,.03,.17*hw]));if(o.chest)fc.push(E([.4,1.15,0],[.12,.3,.25]));
 g.push({prims:body,mat:{kind:'fur',col:f,belly:o.chest?light(f,o.chest):d,stripes:!!o.stripe},fur:{len:(o.shag?.11:.06+R(11)*.03)*s,layers:o.shag?10:8}});
 g.push({prims:fc,mat:{kind:'skin',col:face,belly:face}});
 if(o.fringe||tuft<.2)g.push({prims:[E([.25+lean,1.9,0],[.14,.08,.2*hw])],mat:{kind:'fur',col:f,belly:f},fur:{len:.16,layers:8,gravity:.06}});
 if(o.beard)g.push({prims:[E([.42+lean,1.5,0],[.12,.1,.16*hw])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.14,layers:7,gravity:.08}});
 if(o.mane)g.push({prims:[E([-.02,1.55,0],[.3,.26,.5])],mat:{kind:'fur',col:o.mane,belly:o.mane},fur:{len:.18,layers:8,gravity:.05}});
 if(o.ears)body.push(E([.08+lean,1.84,.28*hw],[.06,.08,.03],{m:1}));
 if(o.belly)body.push(E([.2,.85,0],[.36*bl,.32,.3*bl],{k:.2}));
 if(o.cape)ex.push({t:'cape',col:o.cape,top:1.6,len:1.1,r0:.42});
 if(o.leaves)ex.push({t:'tuft',p:[.05+lean,2.0,0],col:o.leaves===1?'#5aa04a':o.leaves});
 eyes.push({p:[.45+lean,1.74,.08*hw],r:.036+R(12)*.014,col:o.eye||'#2a1810',glow:!!o.glow,m:1});ex.push({t:'nose',p:[.54+lean+.04*(mz-1),1.6,.03],r:.022,m:1});
 if(o.smell)ex.push({t:'smell'});
 return{groups:g,eyes,extras:ex,anchors:{top:[.08+lean,2.06,0],topR:.26,neck:[.05,1.52,0],neckR:.2,back:[-.4,1.3,0],h:2.1},scale:s,anim:{sway:.025,core:1.3,breathe:.01}}};

A.biped=o=>{const k=(o.k||1)*(o.small?.6:1)*(o.big?1.2:1),c=o.c||'#8a7a6a',d=o.d||dark(c),l=o.l||light(c);const g=[],ex=[],eyes=[];const th=o.thin||o.gaunt?.75:1;
 const body=[E([0,1.12,0],[.22*th,.3,.2*th],{k:.14}),E([0,.86,0],[.2*th,.18,.18*th],{k:.14}),C([0,1.3,.2],[.04,.98,.3],.08*th,.07*th,{m:1}),C([.04,.98,.3],[.14,.66,.28],.07*th,.06*th,{m:1}),E([.18,.6,.28],[.08,.05,.07],{m:1}),C([0,.8,.1],[0,.42,.12],.1*th,.08*th,{m:1}),C([0,.42,.12],[.02,.08,.13],.08*th,.07*th,{m:1}),C([0,1.4,0],[0,1.55,0],.08,.07)];
 if(o.belly)body.push(E([.06,.92,0],[.24,.22,.2]));
 if(o.float){for(const p of body){if(p.t==='e')p.c[1]+=.3;else{p.a[1]+=.3;p.b[1]+=.3}}}
 const head=o.head||'human';let hp=[0,1.75,0],hr=.2;const fc=[];
 if(head==='grey'||head==='small'){hp=[.02,1.82,0];hr=o.bighead?.3:.24;body.push(E(hp,[hr*.85,hr,hr*.9]),E([hp[0]+.1,hp[1]-.14,0],[.12,.1,.13]));if(o.bigears)body.push(E([hp[0]-.06,hp[1]+.1,hr*.95],[.05,.16,.1],{m:1}));eyes.push({p:[hp[0]+hr*.6,hp[1]+.02,hr*.45],r:hr*.3,col:o.eye||'#0a0a0a',glow:!!o.glow,black:!o.glow,m:1})}
 else if(head==='goat'){hp=[.02,1.74,0];body.push(E(hp,[.2,.2,.18]),C([.1,1.68,0],[.34,1.58,0],.1,.07),C([-.02,1.9,.08],[-.1,2.12,.12],.04,.01,{m:1}));ex.push({t:'horn',pts:[[-.04,1.9,.1],[-.12,2.1,.16],[-.25,2.2,.2]],r0:.04,r1:.01,col:'#d8cdb4',m:1});eyes.push({p:[.16,1.78,.13],r:.035,col:o.eye||'#e8c030',slit:1,m:1})}
 else if(head==='devil'){hp=[.02,1.76,0];body.push(E(hp,[.21,.21,.19]),E([.18,1.7,0],[.08,.06,.09]),C([.02,1.86,.16],[-.02,1.98,.3],.06,.01,{m:1}));ex.push({t:'horn',pts:[[-.02,1.94,.08],[-.06,2.14,.1],[.02,2.26,.11]],r0:.035,r1:.008,col:'#2a2228',m:1});eyes.push({p:[.17,1.8,.09],r:.035,col:o.eye||'#ff4d2a',glow:!!o.glow,m:1})}
 else if(head==='dog'||head==='bat'){hp=[.02,1.76,0];body.push(E(hp,[.22,.2,.2]),C([.14,1.7,0],[.36,1.64,0],.1,.07),C([-.02,1.9,.1],[-.06,2.12,.14],.06,.015,{m:1}));eyes.push({p:[.18,1.8,.1],r:.035,col:o.eye||'#ffd040',glow:!!o.glow,m:1});if(head==='bat')ex.push({t:'tooth',p:[.4,1.6,.04],len:.05,col:'#fff',m:1})}
 else if(head==='owl'){hp=[.02,1.78,0];body.push(E(hp,[.25,.25,.24]),E([.2,1.76,0],[.1,.12,.14]));ex.push({t:'beak',p:[.25,1.74,0],len:.1,r:.035,col:'#e0b060'});eyes.push({p:[.2,1.84,.1],r:.06,col:o.eye||'#ffb020',glow:!!o.glow,m:1})}
 else if(head==='horse'){hp=[.02,1.8,0];body.push(E(hp,[.28,.17,.17]),E([.24,1.72,0],[.12,.09,.11]),C([-.08,1.92,.07],[-.12,2.1,.1],.05,.01,{m:1}));eyes.push({p:[.12,1.86,.13],r:.035,col:o.eye||'#ff4d4d',glow:!!o.glow,m:1})}
 else if(head==='kappa'){hp=[0,1.72,0];body.push(E(hp,[.23,.21,.22]));ex.push({t:'beak',p:[.2,1.66,0],len:.12,r:.07,col:'#ffc84a'},{t:'dish',p:[0,1.9,0],r:.14});g.push({prims:[E([-.18,1.1,0],[.16,.3,.28])],mat:{kind:'shell',col:o.shell||'#3f8f4f',belly:o.shell||'#3f8f4f',spots:1,spotColor:'#2c6b3a'}});eyes.push({p:[.17,1.76,.1],r:.045,col:'#3a2410',m:1})}
 else if(head==='ningen'){hp=[0,1.9,0];hr=.26;body.push(E(hp,[.26,.3,.26]));eyes.push({p:[.2,1.95,.1],r:.05,col:'#0a0a0a',black:1,m:1});body.forEach(p=>{if(p.t==='e'){p.r[0]*=1.3;p.r[2]*=1.3}})}
 else if(head==='chupa'){hp=[.02,1.74,0];body.push(E(hp,[.24,.2,.2]),E([.2,1.66,0],[.1,.08,.1]));ex.push({t:'spikes',pts:[[-.05,1.98,0],[-.18,1.35,0],[-.14,.9,0]],n:8,len:.16,col:o.spines||'#8a4fbf'});eyes.push({p:[.18,1.8,.1],r:.06,col:o.eye||'#ff4d4d',glow:1,m:1});if(o.tail==='long')body.push(C([-.16,.75,0],[-.6,.5,0],.07,.02))}
 else if(head==='moth'){hp=[.02,1.74,0];body.push(E(hp,[.2,.22,.2]));eyes.push({p:[.2,1.25,.12],r:.075,col:o.eye||'#ff3b3b',glow:1,m:1})}
 else if(head==='spade'){hp=[0,1.95,0];hr=.35;g.push({prims:[E([0,1.95,0],[.08,.42,.42]),E([0,2.3,0],[.06,.18,.12])],mat:{kind:'metal',col:o.spade||'#c43b3b',belly:o.spade||'#c43b3b'}});g.push({prims:[E([0,1.7,0],[.13,.15,.13])],mat:{kind:'skin',col:'#c9f2b5',belly:'#c9f2b5'}});eyes.push({p:[.1,1.72,.06],r:.05,col:'#ff8a3d',glow:1,m:1})}
 else{hp=[.02,1.76,0];body.push(E(hp,[.2,.22,.19]),E([.17,1.7,0],[.07,.06,.08]));eyes.push({p:[.16,1.8,.08],r:.03,col:o.eye||'#2a1810',glow:!!o.glow,m:1});if(o.hair)g.push({prims:[E([-.02,1.9,0],[.18,.1,.18])],mat:{kind:'fur',col:o.hair,belly:o.hair},fur:{len:.12,layers:8,gravity:.05}});if(o.ears)body.push(C([-.02,1.8,.18],[-.06,1.98,.3],.04,.01,{m:1}))}
 if(o.hoof){body.push(E([.08,.07,.13],[.12,.07,.09],{m:1}))}else if(!o.float&&!o.robe)body.push(E([.12,.06,.13],[.16,.06,.09],{m:1}));
 if(o.robe)body.push(C([0,1.0,0],[0,.1,0],.3,.6));
 if(o.tail==='fork')body.push(C([-.2,.9,0],[-.7,.7,0],.05,.02));
 const fur=o.fur||head==='dog'||head==='bat'||head==='owl'||head==='devil';
 const kind=o.tex==='uscl'?'scale':fur?'fur':o.smooth?'slime':'skin';
 g.unshift({prims:body,mat:{kind:head==='owl'?'feather':kind,col:c,belly:l,spots:!!o.spots},fur:kind==='fur'||head==='owl'?{len:.06,layers:7}:null});
 if(o.wings)ex.push({t:'wing',kind:o.wings,root:[-.12,1.35,.12],span:o.wings==='moth'?1.3:1.5,col:o.wc||d,m:1});
 if(o.cape)ex.push({t:'cape',col:o.cape,top:1.5,len:1.15,r0:.2,sweep:1.5});
 if(o.antlers)ex.push({t:'antler',p:[hp[0]-.04,hp[1]+hr*.8,.1],col:o.antlers===1?'#d8cdb4':o.antlers,m:1});
 if(o.hat)ex.push({t:'hat',p:[hp[0],hp[1]+hr*.85,0],r:hr*1.05,col:o.hat});
 if(o.claws)ex.push({t:'claws',p:[.18,.58,.28],n:3,len:.12,col:'#e9dcc0',m:1});
 if(o.lamp)ex.push({t:'lamp',p:[hp[0]+.1,hp[1]+.22,0]});
 if(o.fangs)ex.push({t:'tooth',p:[hp[0]+.26,hp[1]-.1,.05],len:.05,col:'#fff',m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+hr,0],topR:hr,neck:[0,1.5,0],neckR:.12,back:[-.22,1.25,0],h:2.1},scale:k,anim:{sway:.02,core:1.2,bob:o.float?.08:0}}};

A.lake=o=>{const g=[],ex=[],eyes=[];const humps=o.humps??2,tall=o.tall?1.35:1;const body=[E([0,-.1,0],[.95,.55,.55],{k:.25}),E([.1,.1,0],[.5,.35,.4],{k:.3})];
 for(let i=1;i<=humps;i++)body.push(E([-.75-i*.7,.02+(i%2)*.08,0],[.42,.36,.32],{k:.22}));if(o.log)body.push(E([-.7,.0,0],[.9,.3,.3],{k:.2}));
 const nx=o.hx!=null?o.hx/50-1:0;
 body.push(C([.6,.05,0],[1.05,.7*tall,0],.24,.17),C([1.05,.7*tall,0],[1.2,1.35*tall,0],.17,.13));
 const hp=[1.3,1.42*tall,0];const head=o.head||'snake';
 if(head==='dino'){body.push(E([1.4,1.46*tall,0],[.3,.18,.18]),E([1.62,1.4*tall,0],[.14,.1,.12]),E([1.6,1.36*tall,0],[.12,.012,.1],{sub:1,k:.02}));eyes.push({p:[1.5,1.53*tall,.13],r:.055,col:'#2a1810',m:1})}
 else if(head==='horse'){body.push(E([1.4,1.48*tall,0],[.3,.17,.16]),E([1.62,1.4*tall,0],[.12,.09,.1]),C([1.25,1.6*tall,.07],[1.2,1.75*tall,.1],.05,.01,{m:1}));eyes.push({p:[1.46,1.54*tall,.12],r:.035,col:'#2a1810',m:1});if(o.mane)g.push({prims:[C([1.15,1.4*tall,0],[.9,.6,0],.1,.14)],mat:{kind:'fur',col:o.mane,belly:o.mane},fur:{len:.14,layers:8,gravity:.04}})}
 else if(head==='camel'){body.push(E([1.38,1.44*tall,0],[.26,.16,.15]),E([1.58,1.36*tall,0],[.1,.09,.1]),E([1.3,1.58*tall,0],[.1,.06,.1]));eyes.push({p:[1.42,1.5*tall,.11],r:.035,col:'#2a1810',m:1})}
 else{body.push(E([1.4,1.42*tall,0],[.3,.15,.19]),E([1.6,1.36*tall,0],[.12,.07,.13]),E([1.58,1.33*tall,0],[.14,.012,.11],{sub:1,k:.02}));eyes.push({p:[1.46,1.49*tall,.14],r:.055,col:o.eye||'#e8c030',slit:1,m:1})}
 if(o.horns)ex.push({t:'horn',pts:[[1.3,1.56*tall,.08],[1.22,1.72*tall,.14],[1.26,1.84*tall,.16]],r0:.03,r1:.008,col:o.horns,m:1});
 if(o.ears)body.push(C([1.3,1.5*tall,.1],[1.2,1.68*tall,.2],.05,.012,{m:1}));
 if(o.fin)ex.push({t:'spikes',pts:[[1.0,.95*tall,0],[.2,.45,0]],n:4,len:.2,col:o.fin});
 if(o.spines)ex.push({t:'spikes',pts:[[.3,.42,0],[-1.6,.45,0]],n:6,len:.16,col:o.spines});
 const kind=o.log?'bark':'scale';
 g.unshift({prims:body,mat:{kind,col:o.c,belly:o.l||light(o.c,.3),spots:!!o.spots}});
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+.2,0],topR:.22,neck:[1.1,.9*tall,0],neckR:.2,back:[0,.35,0],h:1.6*tall},scale:1,anim:{sway:.06,core:.8,wave:.03},water:true}};

A.serp=o=>{const g=[],ex=[],eyes=[];const body=[];const n=9,coil=o.coil;const pts=[];
 if(o.water&&!coil){ /* 海の 大ヘビ：首を 上げて、せなかの こぶが 水の 上に ならぶ */
  const nh=o.humps||3;body.push(C([.55,-.3,0],[.95,.55,0],.3,.24),C([.95,.55,0],[1.1,1.05,0],.24,.2),E([1.22,1.18,0],[.38,.26,.3]),E([1.55,1.1,0],[.2,.13,.19]),E([1.45,1.0,0],[.2,.012,.14],{sub:1,k:.02}));
  for(let i=0;i<nh;i++){const x=-.1-i*.85;body.push(E([x,-.05,Math.sin(i*1.7)*.08],[.46,.36-i*.04,.32-i*.03],{k:.2}))}
  body.push(C([-.1-nh*.85+.3,-.3,0],[-.1-nh*.85-.4,.25,.1],.14,.05));
  if(o.fin)ex.push({t:'spikes',pts:[[1.0,.9,0],[.6,.3,0]],n:4,len:.2,col:o.fin});if(o.fin)for(let i=0;i<nh;i++)ex.push({t:'spikes',pts:[[-.1-i*.85+.25,.3-i*.04,0],[-.1-i*.85-.25,.3-i*.04,0]],n:3,len:.16,col:o.fin});
  if(o.horse){g.push({prims:[C([1.0,1.2,0],[.75,.75,0],.1,.14)],mat:{kind:'fur',col:o.horse,belly:o.horse},fur:{len:.14,layers:7,gravity:.04}});body.push(C([1.15,1.35,.08],[1.1,1.52,.12],.05,.012,{m:1}))}
  eyes.push({p:[1.42,1.28,.2],r:.06,col:o.eye||'#e8c030',slit:1,m:1});ex.push({t:'nose',p:[1.72,1.14,.06],r:.025,m:1});
  g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.3),stripes:!!o.stripes,spots:!!o.spots}});
  return{groups:g,eyes,extras:ex,anchors:{top:[1.22,1.5,0],topR:.3,neck:[1.0,.8,0],neckR:.25,back:[-.1,.3,0],h:1.5},scale:1,anim:{sway:.03,core:.6,wave:.02},water:true}}
 for(let i=0;i<=n;i++){const t=i/n;let x,y,z;if(coil){const a=t*Math.PI*2.6;const R=.9-t*.25;x=Math.cos(a)*R;z=Math.sin(a)*R;y=.22+t*.9}else if(o.water){x=-1.9+t*3.6;const neck=Math.max(0,1-t*3.0);y=.2+Math.sin(t*Math.PI*2.8+.2)*.42+neck*neck*.75;z=Math.sin(t*4.5)*.1}else{x=-2.0+t*3.6;y=.28+Math.sin(t*Math.PI*2.2)*.18;z=Math.sin(t*5.5)*.22}pts.push([x,y,z])}
 for(let i=0;i<n;i++){const r0=.3-.22*Math.pow(i/n,1.4),r1=.3-.22*Math.pow((i+1)/n,1.4);body.push(C(pts[i],pts[i+1],r1,r0,{k:.1}))}
 const hd=pts[0],hx=hd[0],hy=hd[1],hz=hd[2];const dir=coil?[Math.cos(0)*.2,0,.2]:[-.3,0,0];
 body.push(E([hx+dir[0]*.6,hy+.04,hz+dir[2]*.6],[.36,.25,.3]),E([hx+dir[0]*1.5,hy-.02,hz+dir[2]*1.5],[.18,.12,.18]),E([hx+dir[0]*1.3,hy-.1,hz+dir[2]*1.3],[.18,.012,.13],{sub:1,k:.02}));
 if(o.water&&o.fin)ex.push({t:'spikes',pts:[[hx+.3,hy+.2,hz],[hx+1.4,pts[3][1]+.2,0]],n:5,len:.18,col:o.fin});
 if(o.fin)ex.push({t:'fin',pts:pts.slice(0,6).map(p=>[p[0],p[1]+.2,p[2]]),h:.25,col:o.fin});
 if(o.horse)body.push(C([hx-.05,hy+.2,hz+.1],[hx-.1,hy+.4,hz+.14],.05,.01,{m:1}));
 eyes.push({p:[hx+dir[0]*.75,hy+.13,hz+dir[2]*.75+.21],r:.06,col:o.eye||'#e8c030',slit:1,m:1});
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.3),stripes:!!o.stripes,spots:!!o.spots}});
 return{groups:g,eyes,extras:ex,anchors:{top:[hx,hy+.3,hz],topR:.25,neck:[hx+.5,hy+.1,hz],neckR:.25,back:[0,.6,0],h:1.0},scale:1,anim:{wave:o.coil?0:.04,sway:.03,core:.4},water:!!o.water,faceDir:coil?[.5,0,.85]:[-1,0,0]}};

A.fish=o=>{const g=[],ex=[],eyes=[];const body=[E([0,.25,0],[1.0,.38,.26],{k:.15}),E([.7,.25,0],[.4,.26,.2]),C([-.9,.25,0],[-1.3,.25,0],.14,.06)];
 ex.push({t:'fin',pts:[[.3,.6,0],[-.2,.62,0],[-.6,.5,0]],h:.3,col:o.l||light(o.c,.2)},{t:'tailfin',p:[-1.3,.25,0],h:.55,col:o.l||light(o.c,.2)},{t:'pfin',p:[.45,.12,.22],col:o.l||light(o.c,.2),m:1});
 eyes.push({p:[.85,.33,.16],r:.06,col:'#e8c030',m:1});
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.4),b0:.3,b1:.6}});
 return{groups:g,eyes,extras:ex,anchors:{top:[.6,.6,0],topR:.3,neck:[.5,.3,0],neckR:.3,back:[0,.6,0],h:.8},scale:1,anim:{wave:.04,sway:.02,core:.5},water:true}};

A.penguin=o=>{const g=[],ex=[],eyes=[];const body=[E([0,.95,0],[.5,.9,.52],{k:.2}),E([-.05,1.0,.5],[.1,.5,.14],{m:1})];
 const head=[E([.05,1.9,0],[.32,.32,.3])];const feet=[E([.2,.06,.18],[.28,.06,.14],{m:1})];
 ex.push({t:'beak',p:[.3,1.86,0],len:.22,r:.06,col:'#e0a040'});eyes.push({p:[.25,1.98,.12],r:.045,col:'#2a1810',m:1});
 g.push({prims:body,mat:{kind:'feather',col:'#1c1f26',belly:'#f4f4f0',front:1,b0:.3,b1:.7},fur:{len:.03,layers:4}});
 g.push({prims:head,mat:{kind:'feather',col:'#1c1f26',belly:'#1c1f26'},fur:{len:.025,layers:3}});g.push({prims:[E([.28,1.86,.1],[.08,.1,.08],{m:1})],mat:{kind:'skin',col:'#f4f4f0',belly:'#f4f4f0'}});g.push({prims:feet,mat:{kind:'skin',col:'#e0a040',belly:'#e0a040'}});
 return{groups:g,eyes,extras:ex,anchors:{top:[.05,2.22,0],topR:.3,neck:[.05,1.6,0],neckR:.3,back:[-.4,1.3,0],h:2.2},scale:1,anim:{sway:.01,core:2,breathe:.015}}};

A.iceman=o=>{const g=[],ex=[],eyes=[];const body=[E([0,.6,0],[.4,.35,.5],{k:.2}),E([.0,.6,-.6],[.3,.3,.3]),C([0,.6,.3],[.1,.55,1.0],.14,.12),C([0,.6,-.3],[.2,.55,-1.0],.12,.1,{m:0}),C([0,.6,.2],[-.4,.55,.9],.12,.1),E([.45,.55,-.1],[.22,.2,.22]),E([.6,.5,-.1],[.1,.1,.14])];
 g.push({prims:body,mat:{kind:'fur',col:'#3a2a1e',belly:'#2a1c12'},fur:{len:.07,layers:6}});
 ex.push({t:'ice'});eyes.push({p:[.68,.6,-.1],r:.03,col:'#1a1008',m:0});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,1.4,0],topR:.5,neck:[.3,.9,0],neckR:.3,back:[0,1.4,0],h:1.4},scale:1,anim:{sway:0,breathe:0}}};

A.turtle=o=>{const g=[],ex=[],eyes=[];const shell=[E([0,.55,0],[1.05,.5,.85],{k:.12})];const body=[E([0,.35,0],[.95,.26,.75]),C([.9,.42,0],[1.3,.5,0],.2,.15),E([1.4,.5,0],[.18,.14,.16]),C([.6,.3,.6],[.85,.1,.85],.14,.12,{m:1}),C([-.6,.3,.6],[-.85,.1,.85],.14,.12,{m:1}),C([-.95,.35,0],[-1.25,.3,0],.08,.03)];
 g.push({prims:body,mat:{kind:'skin',col:o.c,belly:o.l||light(o.c,.3)}});g.push({prims:shell,mat:{kind:'shell',col:o.d||dark(o.c,.7),belly:o.d||dark(o.c,.7),spots:1,spotColor:dark(o.c,.4),scale:2}});
 eyes.push({p:[1.5,.56,.1],r:.035,col:'#2a1810',m:1});
 if(o.island){g.push({prims:[E([0,.98,0],[.78,.14,.62],{k:.1})],mat:{kind:'fur',col:'#5aa848',belly:'#7ac860'},fur:{len:.05,layers:5}});g.push({prims:[C([-.2,1.0,-.15],[-.25,1.45,-.15],.05,.035),C([.3,1.0,.2],[.32,1.32,.2],.045,.03)],mat:{kind:'skin',col:'#7a5432',belly:'#8a6440'}});g.push({prims:[E([-.25,1.55,-.15],[.24,.2,.24]),E([.32,1.4,.2],[.18,.16,.18]),E([-.45,1.1,.3],[.14,.1,.14])],mat:{kind:'fur',col:'#3a8a3a',belly:'#5ab04a'},fur:{len:.05,layers:5}})}
 return{groups:g,eyes,extras:ex,anchors:{top:[1.4,.66,0],topR:.16,neck:[1.1,.5,0],neckR:.2,back:[0,1.05,0],h:1.1},scale:1,anim:{sway:.02,core:1.0}}};

A.croc=o=>{const g=[],ex=[],eyes=[];const body=[E([0,.3,0],[1.2,.28,.42],{k:.14}),E([1.3,.3,0],[.5,.16,.3]),E([1.75,.3,0],[.35,.11,.2]),C([-1.1,.3,0],[-1.8,.3,0],.22,.12),C([-1.8,.3,0],[-2.4,.3,0],.12,.03),C([.7,.22,.4],[.9,.04,.62],.11,.09,{m:1}),C([-.7,.22,.4],[-.9,.04,.62],.11,.09,{m:1})];
 ex.push({t:'spikes',pts:[[.6,.58,0],[-1.7,.5,0]],n:9,len:.1,col:dark(o.c,.6)},{t:'tooth',p:[1.95,.22,.12],len:.05,col:'#fff',m:1},{t:'tooth',p:[1.6,.22,.17],len:.05,col:'#fff',m:1});
 eyes.push({p:[1.05,.46,.2],r:.045,col:'#c9d84a',slit:1,m:1});
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.35),b0:.2,b1:.5}});
 return{groups:g,eyes,extras:ex,anchors:{top:[1.2,.5,0],topR:.3,neck:[.9,.4,0],neckR:.3,back:[0,.6,0],h:.7},scale:1,anim:{sway:.04,core:1.4},water:!!o.water}};

A.dino=o=>{const g=[],ex=[],eyes=[];let body,hp;
 if(o.sauro||!o.rex){body=[E([0,1.4,0],[1.15,.72,.7],{k:.25}),C([.6,.6,.4],[.7,.06,.42],.24,.22,{m:1}),C([-.6,.6,.4],[-.7,.06,.42],.26,.24,{m:1}),E([.75,.06,.42],[.3,.06,.26],{m:1}),E([-.75,.06,.42],[.3,.06,.26],{m:1}),C([.9,1.7,0],[1.6,2.3,0],.32,.22),C([1.6,2.3,0],[2.1,2.75,0],.22,.15),E([2.25,2.8,0],[.26,.16,.17]),C([-1.0,1.5,0],[-2.0,1.1,0],.3,.14),C([-2.0,1.1,0],[-2.9,.8,0],.14,.04)];hp=[2.25,2.8,0];eyes.push({p:[2.35,2.9,.12],r:.04,col:'#2a1810',m:1})}
 else{ /* ティラノサウルスの ような 2本足：大きな 頭、小さな 手、太い しっぽ */
  body=[E([-.1,1.55,0],[.9,.62,.55],{k:.22}),E([-.35,1.2,.34],[.3,.42,.26],{m:1}),C([-.3,.9,.36],[-.1,.45,.38],.17,.14,{m:1}),C([-.1,.45,.38],[.15,.08,.4],.14,.12,{m:1}),E([.32,.06,.4],[.38,.06,.2],{m:1}),C([.45,1.5,.3],[.78,1.28,.33],.1,.08,{m:1}),E([.84,1.22,.33],[.1,.05,.06],{m:1}),C([.7,1.85,0],[1.15,2.15,0],.3,.3),E([1.7,2.22,0],[.7,.42,.38]),E([2.1,1.95,0],[.46,.18,.3]),E([1.98,2.05,0],[.46,.024,.27],{sub:1,k:.03}),C([-.95,1.5,0],[-2.1,1.35,0],.38,.18),C([-2.1,1.35,0],[-3.1,1.25,0],.18,.04)];hp=[1.7,2.2,0];eyes.push({p:[1.55,2.36,.26],r:.055,col:'#e8c030',slit:1,m:1});for(let i=0;i<7;i++)ex.push({t:'tooth',p:[1.5+i*.12,2.0,.2],len:.09,col:'#fff',m:1});ex.push({t:'nose',p:[2.4,2.0,.1],r:.03,m:1})}
 if(o.plates)ex.push({t:'plates',col:o.acc||dark(o.c,.7),big:1});
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.3),spots:!!o.spots}});
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+.25,0],topR:.25,neck:[1.2,2.0,0],neckR:.3,back:[0,2.1,0],h:3.0},scale:1,anim:{sway:.04,core:1.6}}};

A.worm=o=>{const g=[],ex=[],eyes=[];const pts=[[-1.1,-.5,0],[-.7,.1,0],[-.2,.6,0],[.3,1.0,0],[.8,1.25,0],[1.25,1.2,0]];const body=[];for(let i=0;i<pts.length-1;i++)body.push(C(pts[i],pts[i+1],.36-i*.025,.34-i*.025,{k:.1}));
 /* ふし（セグメント）の ふくらみ */
 for(let i=0;i<pts.length;i++){const p=pts[i];body.push(E([p[0],p[1],0],[.4-i*.03,.36-i*.03,.4-i*.03],{k:.08}))}
 body.push(E([1.5,1.1,0],[.34,.32,.32]),E([1.74,1.08,0],[.17,.17,.17],{sub:1,k:.04}));
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ex.push({t:'tooth',p:[1.72,1.08+Math.sin(a)*.15,Math.cos(a)*.15],len:.06,col:'#fff'})}
 g.push({prims:body,mat:{kind:'slime',col:o.c,belly:o.l||light(o.c,.2)}});
 ex.push({t:'mound',col:o.ground||'#c9a86a'});
 return{groups:g,eyes,extras:ex,anchors:{top:[1.4,1.5,0],topR:.3,neck:[1.0,1.35,0],neckR:.3,back:[.3,1.4,0],h:1.7},scale:1,anim:{sway:.05,core:.3}}};

A.plant=o=>{const g=[],ex=[],eyes=[];const body=[C([0,0,0],[0,1.1,0],.42,.3,{k:.15}),E([0,1.25,0],[.5,.3,.5]),E([0,1.4,0],[.3,.2,.3],{sub:1,k:.06})];
 const r=mulberry(9);for(let i=0;i<8;i++){const a=i/8*Math.PI*2+r()*.4;const dx=Math.cos(a),dz=Math.sin(a);body.push(C([dx*.4,1.2,dz*.4],[dx*.9,1.8+r()*.4,dz*.9],.08,.06,{k:.1}),C([dx*.9,1.8,dz*.9],[dx*1.3,1.4+r()*.5,dz*1.3],.06,.025,{k:.1}))}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ex.push({t:'tooth',p:[Math.cos(a)*.3,1.45,Math.sin(a)*.3],len:.1,col:'#f3ead6',down:1})}
 g.push({prims:body,mat:{kind:'skin',col:o.c||'#4a8a3a',belly:o.l||'#8fc06a'}});ex.push({t:'leaves'});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,1.6,0],topR:.5,neck:[0,1.1,0],neckR:.45,back:[0,1.2,0],h:2.2},scale:1,anim:{sway:.1,core:.5}}};

A.fly=o=>{const g=[],ex=[],eyes=[];const type=o.type||'bird';const big=o.big?1.3:1;let body,hp;
 if(type==='bird'){body=[E([0,1.15,0],[.6,.32,.3],{k:.15}),C([.5,1.25,0],[.75,1.45,0],.15,.13),E([.85,1.5,0],[.22,.2,.2]),C([-.5,1.15,.08],[-1.05,1.0,.12],.08,.02,{m:1}),C([.1,.9,.14],[.15,.08,.16],.05,.04,{m:1})];hp=[.85,1.5,0];
  ex.push({t:'beak',p:[1.05,1.47,0],len:o.bill==='long'?.5:.25,r:.07,col:o.l||'#ffc928'},{t:'wing',kind:'feather',root:[-.1,1.3,.2],span:1.9*big,col:o.c,m:1},{t:'tailfan',p:[-.6,1.1,0],col:o.c});
  eyes.push({p:[.98,1.58,.12],r:.04,col:o.eye||'#e8c030',glow:!!o.glow,m:1});if(o.lightning)ex.push({t:'lightning'});if(o.crest)ex.push({t:'horn',pts:[[.82,1.68,0],[.7,1.92,0],[.52,2.08,0]],r0:.05,r1:.01,col:o.crest},{t:'horn',pts:[[.78,1.66,.05],[.6,1.86,.1],[.42,1.96,.12]],r0:.035,r1:.008,col:o.crest,m:1});if(o.ltail)g.push({prims:[C([-.5,1.12,0],[-1.3,.9,0],.07,.04),C([-1.3,.9,0],[-2.0,.75,0],.04,.015),C([-.5,1.12,.06],[-1.2,1.0,.22],.05,.03,{m:1}),C([-1.2,1.0,.22],[-1.8,.95,.34],.03,.01,{m:1})],mat:{kind:'feather',col:o.ltail,belly:o.ltail}});
  g.push({prims:body,mat:{kind:'feather',col:o.c,belly:o.l||light(o.c,.3)},fur:{len:.04,layers:5}})}
 else if(type==='bat'){body=[E([0,1.2,0],[.34,.3,.26],{k:.15}),E([.3,1.4,0],[.2,.19,.18]),(o.ears==='round'?E([.2,1.6,.17],[.1,.11,.04],{m:1}):C([.22,1.52,.08],[.18,1.85+(o.ears==='long'?.15:0),.14],.07,.015,{m:1})),E([.46,1.34,0],[.08,.06,.08]),C([-.1,.95,.1],[-.15,.4,.14],.05,.04,{m:1})];hp=[.3,1.4,0];if(o.gc)ex.push({t:'lamp',p:[.2,1.05,0],col:o.gc,r:.12});
  ex.push({t:'wing',kind:'bat',root:[-.05,1.35,.2],span:2.0*big,col:o.wc||dark(o.c),m:1},{t:'tooth',p:[.5,1.3,.04],len:.05,col:'#fff',m:1});eyes.push({p:[.44,1.46,.1],r:.05,col:o.eye||'#ff5a3a',glow:!!o.glow,m:1});
  if(o.tail==='diamond'){body.push(C([-.3,1.1,0],[-1.2,.95,0],.05,.02));ex.push({t:'tailfan',p:[-1.2,.95,0],col:o.acc||dark(o.c),diamond:1})}
  if(o.face)g.push({prims:[E([.42,1.4,0],[.1,.14,.14])],mat:{kind:'skin',col:o.face,belly:o.face}});
  g.push({prims:body,mat:{kind:'fur',col:o.c,belly:o.l||light(o.c,.2)},fur:{len:.05,layers:6}})}
 else if(type==='ptero'){body=[E([0,1.2,0],[.5,.28,.26],{k:.15}),C([.4,1.3,0],[.8,1.6,0],.14,.12),E([.95,1.65,0],[.3,.16,.15]),C([.6,1.75,0],[.3,2.1,0],.12,.02),C([-.5,1.15,0],[-1.6,1.05,0],.08,.03),C([.0,.95,.14],[.05,.3,.16],.05,.04,{m:1})];hp=[.95,1.65,0];
  ex.push({t:'beak',p:[1.2,1.62,0],len:.6,r:.1,col:o.acc||'#c8a060',teeth:1},{t:'wing',kind:'bat',root:[0,1.3,.2],span:2.4*big,col:o.wc||dark(o.c),m:1},{t:'tailfan',p:[-1.6,1.05,0],col:o.acc||dark(o.c),diamond:1});if(o.crest)ex.push({t:'horn',pts:[[.8,1.75,0],[.5,1.95,0],[.2,2.05,0]],r0:.07,r1:.015,col:o.crest===1?(o.acc||'#c8a060'):o.crest});
  eyes.push({p:[1.0,1.74,.1],r:.04,col:o.eye||'#e8c030',slit:1,m:1});g.push({prims:body,mat:{kind:'skin',col:o.c,belly:o.l||light(o.c,.25)}})}
 else if(type==='snake'){const s=A.serp({c:o.c,d:o.d,l:o.l,water:0});s.extras.push({t:'wing',kind:'bat',root:[-.2,.6,.15],span:1.9,col:o.wc||dark(o.c),m:1});if(o.acc)s.extras.push({t:'spikes',pts:[[-1.9,.5,0],[-1.2,.5,0]],n:4,len:.14,col:o.acc});s.anim.bob=.06;s.scale=1.25;return s}
 else{body=[E([0,1.2,0],[.35,.3,.3])];hp=[0,1.2,0];g.push({prims:body,mat:{kind:'jelly',col:o.c,belly:o.l||light(o.c,.3)}})}
 if(type==='rod'){const b=[C([-1.9,1.1,0],[1.7,1.1,0],.11,.08),E([1.85,1.1,0],[.24,.15,.15])];g.length=0;g.push({prims:b,mat:{kind:'slime',col:'#bfe4f7',belly:'#e8f7ff'}});ex.push({t:'rodfin',col:o.c});eyes.length=0;eyes.push({p:[1.05,1.14,.06],r:.025,col:'#0a0a0a',black:1,m:1});hp=[1.0,1.1,0]}
 return{groups:g,eyes,extras:ex,anchors:{top:[hp[0],hp[1]+.22,0],topR:.22,neck:[hp[0]-.2,hp[1]-.2,0],neckR:.18,back:[-.2,1.45,0],h:2.0},scale:1,anim:{sway:.03,core:.8,bob:type==='rod'?.1:.04,flap:type==='rod'?0:1}}};

A.dragon=o=>{const g=[],ex=[],eyes=[];const body=[E([0,1.05,0],[1.05,.5,.46],{k:.2}),C([.55,.55,.34],[.65,.06,.38],.18,.16,{m:1}),C([-.55,.55,.34],[-.65,.06,.38],.2,.18,{m:1}),E([.7,.06,.38],[.26,.06,.2],{m:1}),E([-.7,.06,.38],[.26,.06,.2],{m:1}),C([.85,1.3,0],[1.4,1.9,0],.26,.18),C([1.4,1.9,0],[1.7,2.3,0],.18,.14),E([1.9,2.35,0],[.34,.2,.19]),E([2.15,2.25,0],[.18,.1,.14]),C([-1.0,1.1,0],[-2.0,.9,0],.26,.12),C([-2.0,.9,0],[-2.9,1.1,0],.12,.03)];
 if(o.beard)body.push(C([2.1,2.1,0],[2.0,1.8,0],.06,.01));
 ex.push({t:'horn',pts:[[1.8,2.5,.12],[1.6,2.75,.2],[1.45,2.95,.22]],r0:.05,r1:.01,col:o.acc||'#d8c070',m:1},{t:'spikes',pts:[[.9,1.55,0],[-2.0,1.4,0]],n:10,len:.18,col:o.acc||'#d8c070'},{t:'tailfan',p:[-2.9,1.1,0],col:o.acc||dark(o.c),diamond:1});
 if(o.wings)ex.push({t:'wing',kind:o.wk||'bat',root:[-.2,1.45,.25],span:2.8,col:o.wc||dark(o.c),m:1});
 for(let i=0;i<4;i++)ex.push({t:'tooth',p:[1.95+i*.1,2.2,.14],len:.07,col:'#fff',m:1});
 eyes.push({p:[1.95,2.45,.15],r:.05,col:o.eye||'#ffc040',slit:1,glow:!!o.glow,m:1});
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.3)}});
 return{groups:g,eyes,extras:ex,anchors:{top:[1.9,2.6,0],topR:.3,neck:[1.3,1.8,0],neckR:.25,back:[0,1.6,0],h:3.0},scale:1,anim:{sway:.04,core:1.4},water:!!o.water}};

A.taifu=o=>{const g=[],ex=[],eyes=[];const body=[E([0,1.3,0],[.26,.42,.2],{k:.14}),E([0,1.95,0],[.2,.22,.19]),C([0,1.55,.2],[.1,1.0,.36],.08,.06,{m:1}),C([0,.95,.1],[0,.3,.14],.1,.07,{m:1})];
 g.push({prims:body,mat:{kind:'skin',col:'#f0b08a',belly:'#f6cfae'}});eyes.push({p:[.16,1.98,.07],r:.03,col:'#2a1810',m:1});ex.push({t:'tornado'});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.2,0],topR:.22,neck:[0,1.7,0],neckR:.14,back:[-.2,1.4,0],h:2.6},scale:1,anim:{sway:.03,core:1.2,bob:.05}}};

A.tsuchi=o=>{const g=[],ex=[],eyes=[];const body=[E([0,.32,0],[.72,.3,.34],{k:.18}),E([.78,.34,0],[.3,.22,.25]),E([1.02,.3,0],[.1,.07,.12]),C([-.65,.3,0],[-1.15,.28,0],.16,.05),C([-1.15,.28,0],[-1.4,.3,0],.05,.015)];
 g.push({prims:body,mat:{kind:'scale',col:o.c,belly:o.l||light(o.c,.35),spots:1,spotColor:dark(o.c,.6),scale:2.5}});
 ex.push({t:'tongue',p:[1.12,.28,0]});eyes.push({p:[.92,.42,.14],r:.045,col:'#e8c030',slit:1,m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[.78,.56,0],topR:.24,neck:[.5,.5,0],neckR:.3,back:[0,.62,0],h:.65},scale:1,anim:{sway:.04,core:.6,breathe:.02}}};

A.blob=o=>{const g=[],ex=[],eyes=[];const body=[];const r=mulberry(21);for(let i=0;i<12;i++){const a=r()*Math.PI*2,R=r()*.7;body.push(E([Math.cos(a)*R,.1+r()*.25,Math.sin(a)*R*.8],[.35+r()*.3,.22+r()*.2,.3+r()*.3],{k:.3}))}
 g.push({prims:body,mat:{kind:'jelly',col:o.c,belly:o.l||light(o.c,.2)},fur:{len:.12,layers:5,sparse:1}});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,.7,0],topR:.5,neck:[.4,.4,0],neckR:.4,back:[0,.7,0],h:.8},scale:1,anim:{sway:.0,breathe:.03,core:3}}};

A.fluff=o=>{const g=[],ex=[],eyes=[];g.push({prims:[E([0,1.0,0],[.4,.38,.4])],mat:{kind:'fur',col:'#ffffff',belly:'#eef3f8'},fur:{len:.42,layers:12,minL:9,gravity:.0}});
 eyes.push({p:[.36,1.02,.12],r:.03,col:'#0a0a0a',black:1,m:1});ex.push({t:'blush',p:[.36,.94,.2],m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,1.8,0],topR:.45,neck:[0,1.0,0],neckR:.6,back:[0,1.4,0],h:1.9},scale:1,anim:{bob:.12,breathe:.02,core:3}}};

A.octopus=o=>{const g=[],ex=[],eyes=[];const body=[E([0,1.45,0],[.72,.95,.7],{k:.25}),E([0,.75,0],[.8,.4,.75],{k:.3})];
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;const dx=Math.cos(a),dz=Math.sin(a);const p0=[dx*.6,.55,dz*.6],p1=[dx*1.3,.3,dz*1.3],p2=[dx*1.9,.6+(i%2)*.5,dz*1.9],p3=[dx*2.1,1.1+(i%3)*.3,dz*2.1+.2];body.push(C(p0,p1,.22,.16,{k:.12}),C(p1,p2,.16,.09,{k:.1}),C(p2,p3,.09,.03,{k:.1}))}
 g.push({prims:body,mat:{kind:'slime',col:o.c,belly:o.l||light(o.c,.25),spots:1,spotColor:dark(o.c,.75),scale:4}});
 eyes.push({p:[.58,1.3,.3],r:.12,col:'#e8c030',slit:2,m:1});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.4,0],topR:.7,neck:[0,1.0,0],neckR:.8,back:[-.5,1.8,0],h:2.5},scale:1,anim:{sway:.07,core:.9,breathe:.02},water:!!o.water}};

A.legs=o=>{const g=[],ex=[],eyes=[];const body=[E([0,2.05,0],[.14,.16,.2],{k:.12}),C([0,1.95,.12],[.04,.08,.3],.09,.07,{m:1}),E([.08,.06,.3],[.14,.06,.09],{m:1})];
 g.push({prims:body,mat:{kind:'ghost',col:o.c,belly:o.c}});
 return{groups:g,eyes,extras:ex,anchors:{top:[0,2.2,0],topR:.18,neck:[0,2.0,0],neckR:.2,back:[-.1,2.0,0],h:2.2},scale:1,anim:{sway:.05,core:1.2}}};

/* ===== 部品 ===== */
function mergeGeos(list,cols){const pos=[],col=[];list.forEach((g,gi)=>{const G=g.index?g.toNonIndexed():g;pos.push(...G.attributes.position.array);if(cols){const c=cols[gi];for(let k=0;k<G.attributes.position.count;k++)col.push(c.r,c.g,c.b)}});const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(cols)out.setAttribute('color',new THREE.Float32BufferAttribute(col,3));out.computeVertexNormals();return out}
function wingMesh(kind,span,col){const s=new THREE.Shape();const L=span;
 if(kind==='bat'){s.moveTo(0,0);s.lineTo(L*.25,L*.3);s.lineTo(L*.6,L*.36);s.lineTo(L*1.0,L*.3);s.quadraticCurveTo(L*.82,L*.1,L*.78,-L*.02);s.quadraticCurveTo(L*.6,L*.06,L*.52,-L*.1);s.quadraticCurveTo(L*.38,0,L*.27,-L*.16);s.quadraticCurveTo(L*.14,-L*.08,0,-L*.18);s.closePath()}
 else if(kind==='moth'){s.moveTo(0,0);s.quadraticCurveTo(L*.5,L*.55,L*1.0,L*.25);s.quadraticCurveTo(L*.9,-L*.1,L*.55,-L*.2);s.quadraticCurveTo(L*.7,-L*.5,L*.45,-L*.6);s.quadraticCurveTo(L*.1,-L*.45,0,-L*.15);s.closePath()}
 else{ /* 羽：1まい ずつの 羽を かさねる */
  const geos=[];const base=new THREE.Shape();base.moveTo(0,0);base.quadraticCurveTo(L*.35,L*.34,L*.8,L*.26);base.quadraticCurveTo(L*.6,L*.06,L*.42,-L*.1);base.quadraticCurveTo(L*.15,-L*.14,0,-L*.16);base.closePath();const bg=new THREE.ShapeGeometry(base,6);bg.translate(0,0,.012);geos.push(bg);
  /* 羽（先の 羽ほど 長く、ななめに ひらく） */
  const n=8;for(let i=0;i<n;i++){const t=i/(n-1);const ang=.22-t*.72;const rootX=L*(.14+.6*t),rootY=L*(.1-.02*t);const len=L*(.4+.3*t);const w=L*(.14-.03*t);const f=new THREE.Shape();f.moveTo(0,w*.3);f.quadraticCurveTo(len*.5,w*.7,len,0);f.quadraticCurveTo(len*.55,-w*.7,0,-w*.4);f.closePath();const g=new THREE.ShapeGeometry(f,5);g.rotateZ(ang);g.translate(rootX,rootY,-.005*i);geos.push(g)}
  const cc=new THREE.Color(col),cd=cc.clone().multiplyScalar(.72);const cols=geos.map((g,gi)=>gi===0?cd:cc.clone().lerp(cd,(gi-1)/(n-1)*.5));const merged=mergeGeos(geos,cols);
  const m2=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide,sheen:.3,sheenColor:new THREE.Color('#fff')});merged.rotateY(Math.PI/2);const mesh2=new THREE.Mesh(merged,m2);mesh2.castShadow=true;return mesh2}
 const g=new THREE.ShapeGeometry(s,8);g.rotateY(Math.PI/2);/* 形は x-y 平面 → よこ(z)へ 広げる */
 const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color(col),roughness:.7,side:THREE.DoubleSide,transparent:kind!=='feather',opacity:kind==='feather'?1:.9,sheen:.4,sheenColor:new THREE.Color('#fff'),alphaMap:kind==='feather'?null:null});
 const mesh=new THREE.Mesh(g,m);mesh.castShadow=true;
 if(kind==='bat'){const bones=new THREE.Group();for(const [ex,ey] of [[.25,.3],[.6,.36],[1,.3]]){const t=taperTube([[0,0,0],[0,ey*L*.5,-ex*L*.5],[0,ey*L,-ex*L]],.022,.008,6,6);bones.add(new THREE.Mesh(t,new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(.6),roughness:.8})))}mesh.add(bones)}
 return mesh}
function cone(len,r,col,o={}){const g=new THREE.ConeGeometry(r,len,8);g.translate(0,len/2,0);const m=new THREE.Mesh(g,mkMat(o.kind||'bone',col));m.castShadow=true;return m}

/* ===== くみ立て ===== */
export function buildCreature(uma,opt={}){
 const build=A[uma.tp]||A.quad;let hsh=0;for(const ch of String(uma.id||''))hsh=(hsh*31+ch.charCodeAt(0))>>>0;const rnd=(i)=>{let x=(hsh^(i*0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b)>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b)>>>0;return ((x^(x>>>16))>>>0)/4294967296};const o=Object.assign({rnd},uma.o||{});const spec=build(o);
 const look=opt.look||0,res=opt.res||52,withShells=opt.shells!==false,shellMul=opt.shellMul||1;
 const root=new THREE.Group();const upd=[];const sc=spec.scale||1;
 let palette=look===4?.11:0;
 const matsAnim=spec.anim||{};
 /* 本体 */
 for(const G of spec.groups){
  const geo=sdfGeometry(G.prims,{res,uvScale:1.8});
  let col=G.mat.col||'#888',belly=G.mat.belly||col;if(palette){col=hue(col,palette);belly=hue(belly,palette)}
  colorize(geo,col,belly,{spots:G.mat.spots,stripes:G.mat.stripes,spotColor:G.mat.spotColor,scale:G.mat.scale,b0:G.mat.b0,b1:G.mat.b1,front:G.mat.front});
  let kind=G.mat.kind||'skin';if(look===9)kind='metal';
  const base=animate(mkMat(kind,look===9?'#ffd34d':(G.fur&&withShells?dark(col,.55):col)),matsAnim);base.userData.isSdf=1;
  if(look===9)base.vertexColors=false;
  const mesh=new THREE.Mesh(geo,base);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
  if(G.fur&&withShells&&look!==9){const L=Math.max(G.fur.minL||3,Math.round(G.fur.layers*shellMul)),len=G.fur.len,grav=G.fur.gravity||0;const tex=kind==='feather'?TEX.featherA():TEX.furA();
   /* 毛の 層を ぜんぶ 1つの メッシュに：層ごとの すけぐあいは シェーダーで */
   const sg=shellGeometryMerged(geo,len,L,grav,[1,.973,.933]);const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.95,alphaMap:tex,alphaTest:.5,vertexColors:true,side:THREE.FrontSide});animate(m,matsAnim);m.userData.isSdf=1;const prev=m.onBeforeCompile;m.onBeforeCompile=(sh)=>{prev(sh);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aT;varying float vT;').replace('#include <begin_vertex>','vT=aT;\n#include <begin_vertex>');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vT;').replace('#include <alphatest_fragment>','if(diffuseColor.a<0.1+0.8*pow(vT,1.25))discard;')};m.customProgramCacheKey=()=>'creShell'+(matsAnim.wave?'w':'');const sm=new THREE.Mesh(sg,m);sm.castShadow=false;root.add(sm)}
 }
 /* 目 */
 const eyeL=spec.eyes.length&&spec.eyes.some(e=>e.glow)?new THREE.PointLight(spec.eyes.find(e=>e.glow).col,.9,3,2):null;
 const eyeGroups=[];
 for(const e of spec.eyes){const sides=e.m?[1,-1]:[1];for(const sgn of sides){const eg=new THREE.Group();eg.position.set(e.p[0],e.p[1],e.p[2]*sgn);
  const r=e.r;const mat=e.black?new THREE.MeshPhysicalMaterial({color:'#060606',roughness:.15,clearcoat:1}):e.glow?new THREE.MeshBasicMaterial({color:e.col}):new THREE.MeshPhysicalMaterial({map:e.slit?TEX.slit(e.col):TEX.iris(e.col),roughness:.12,clearcoat:1,clearcoatRoughness:.05});
  const ball=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),mat);
  if(!e.glow&&!e.black){const look=new THREE.Vector3(1,.05,sgn*.45).normalize();ball.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),look);ball.rotateZ(Math.PI/2)}
  eg.add(ball);
  if(e.glow){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:e.col,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(r*7);eg.add(sp)}
  else if(!e.black){const lidCol=(spec.groups[spec.groups.length-1].mat.col);const lid=new THREE.Mesh(new THREE.SphereGeometry(r*1.1,16,8,0,Math.PI*2,0,Math.PI*(look===1?.5:.34)),mkMat('skin',lidCol));lid.rotation.z=-Math.PI*.12;lid.rotation.x=look===1?.3:0;eg.add(lid)}
  root.add(eg);eyeGroups.push(eg)}}
 if(eyeL){const e=spec.eyes.find(x=>x.glow);eyeL.position.set(e.p[0]+.15,e.p[1],0);root.add(eyeL)}
 /* ついか部品 */
 const flaps=[];
 for(const x of spec.extras){const sides=x.m?[1,-1]:[1];
  for(const sgn of sides){
   const mz=v=>[v[0],v[1],v[2]*sgn];
   if(x.t==='horn'){const m=new THREE.Mesh(taperTube(x.pts.map(mz),x.r0,x.r1,10,10),mkMat('bone',x.col));m.castShadow=true;root.add(m)}
   else if(x.t==='hat'){const p=mz(x.p);const cone=new THREE.Mesh(new THREE.ConeGeometry(x.r,x.r*1.5,16),new THREE.MeshStandardMaterial({color:x.col,roughness:.8}));cone.position.set(p[0],p[1]+x.r*.6,p[2]);cone.rotation.z=-.15;cone.castShadow=true;root.add(cone);const brim=new THREE.Mesh(new THREE.TorusGeometry(x.r*.95,x.r*.12,8,24),new THREE.MeshStandardMaterial({color:x.col,roughness:.8}));brim.rotation.x=Math.PI/2;brim.position.set(p[0],p[1]-x.r*.1,p[2]);root.add(brim)}
   else if(x.t==='antler'){const p=mz(x.p);const main=taperTube([p,[p[0]-.05,p[1]+.25,p[2]+.08*sgn],[p[0]-.15,p[1]+.5,p[2]+.14*sgn]],.03,.012,8,8);const b1=taperTube([[p[0]-.05,p[1]+.25,p[2]+.08*sgn],[p[0]+.08,p[1]+.42,p[2]+.1*sgn]],.02,.008,6,6);const b2=taperTube([[p[0]-.1,p[1]+.38,p[2]+.11*sgn],[p[0]-.25,p[1]+.5,p[2]+.2*sgn]],.018,.007,6,6);for(const gg of[main,b1,b2]){const m=new THREE.Mesh(gg,mkMat('bone',x.col));m.castShadow=true;root.add(m)}}
   else if(x.t==='spikes'){const [a,b]=x.pts;for(let i=0;i<x.n;i++){const t=x.n===1?0:i/(x.n-1);const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];const c=cone(x.len*(1-Math.abs(t-.5)*.5),x.len*.3,x.col);c.position.set(p[0],p[1]-x.len*.2,p[2]);c.rotation.z=-.2;root.add(c)}}
   else if(x.t==='tooth'){const c=cone(x.len,x.len*.28,x.col);const p=mz(x.p);c.position.set(p[0],p[1],p[2]);c.rotation.x=x.down?0:Math.PI;if(x.down)c.rotation.x=Math.PI;root.add(c)}
   else if(x.t==='claws'){const p=mz(x.p);for(let i=0;i<x.n;i++){const c=cone(x.len,x.len*.25,x.col);c.position.set(p[0]+.02,p[1],p[2]+(i-1)*.06*sgn);c.rotation.z=-Math.PI/2;root.add(c)}}
   else if(x.t==='beak'){const g=new THREE.ConeGeometry(x.r,x.len,10);g.rotateZ(-Math.PI/2);g.translate(x.len/2,0,0);const m=new THREE.Mesh(g,mkMat('bone',x.col));m.position.set(x.p[0],x.p[1],x.p[2]);m.castShadow=true;root.add(m);if(x.teeth)for(let i=0;i<5;i++){const c=cone(.04,.012,'#fff');c.position.set(x.p[0]+.1+i*.09,x.p[1]-.03,x.r*.5);c.rotation.x=Math.PI;root.add(c);const c2=c.clone();c2.position.z=-x.r*.5;root.add(c2)}}
   else if(x.t==='wing'){const w=wingMesh(x.kind,x.span,x.col);const piv=new THREE.Group();piv.position.set(x.root[0],x.root[1],x.root[2]*sgn);if(sgn<0)w.scale.z=-1;piv.add(w);piv.userData.phase=sgn;root.add(piv);flaps.push(piv)}
   else if(x.t==='fin'){const s=new THREE.Shape();const pts=x.pts;s.moveTo(pts[0][0],pts[0][1]-.15);for(let i=0;i<pts.length;i++){s.lineTo(pts[i][0],pts[i][1]+x.h*Math.sin(i/(pts.length-1)*Math.PI+.3));}s.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]-.15);s.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshPhysicalMaterial({color:x.col,side:THREE.DoubleSide,roughness:.6,transparent:true,opacity:.92}));m.castShadow=true;root.add(m)}
   else if(x.t==='tailfin'||x.t==='tailfan'){const s=new THREE.Shape();const h=x.h||.4;if(x.diamond){s.moveTo(0,0);s.lineTo(-.25,h*.5);s.lineTo(-.5,0);s.lineTo(-.25,-h*.5);s.closePath()}else{s.moveTo(0,0);s.lineTo(-.45,h);s.lineTo(-.3,0);s.lineTo(-.45,-h);s.closePath()}const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshPhysicalMaterial({color:x.col,side:THREE.DoubleSide,roughness:.6}));m.position.set(x.p[0],x.p[1],x.p[2]);if(x.t==='tailfan'&&!x.diamond)m.rotation.x=Math.PI/2;root.add(m)}
   else if(x.t==='pfin'){const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(-.3,-.1);s.lineTo(-.25,.12);s.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshPhysicalMaterial({color:x.col,side:THREE.DoubleSide,roughness:.6}));m.position.set(x.p[0],x.p[1],x.p[2]*sgn);m.rotation.x=sgn*Math.PI/3;root.add(m)}
   else if(x.t==='plates'){const n=x.big?7:6;for(let i=0;i<n;i++){const t=i/(n-1);const s=new THREE.Shape();const h=(x.big?.5:.3)*(1-Math.abs(t-.45)*.8);s.moveTo(-.12,0);s.lineTo(-.14,h*.6);s.lineTo(0,h);s.lineTo(.14,h*.6);s.lineTo(.12,0);s.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(s),mkMat('shell',x.col));m.position.set(.8-t*2.4,x.big?1.95:1.0,0);m.castShadow=true;root.add(m)}}
   else if(x.t==='dish'){const m=new THREE.Mesh(new THREE.CylinderGeometry(x.r,x.r*.9,.04,24),new THREE.MeshPhysicalMaterial({color:'#dff3ff',roughness:.1,clearcoat:1,transmission:.2}));m.position.set(x.p[0],x.p[1],x.p[2]);root.add(m)}
   else if(x.t==='tongue'){const m=new THREE.Mesh(taperTube([[x.p[0],x.p[1],0],[x.p[0]+.16,x.p[1]-.02,0],[x.p[0]+.24,x.p[1],.04]],.012,.004,6,6),new THREE.MeshStandardMaterial({color:'#e0435b'}));root.add(m)}
   else if(x.t==='lamp'){const lc=x.col||'#ffe9a0';const m=new THREE.Mesh(new THREE.SphereGeometry(x.r||.07,12,10),new THREE.MeshBasicMaterial({color:x.col?lc:'#fff2b0'}));m.position.set(...x.p);const l=new THREE.PointLight(lc,1.2,4,2);l.position.set(...x.p);root.add(m,l);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:lc,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(.6);sp.position.set(...x.p);root.add(sp)}
   else if(x.t==='cape'){const g=new THREE.PlaneGeometry(1,1,14,18);const P=g.attributes.position;const top=x.top||1.5,len=x.len||1.35,r0=x.r0||.3,sw=x.sweep||2.2;for(let i=0;i<P.count;i++){const u=P.getX(i),v=.5-P.getY(i);const a=u*sw;const r=r0+.25*v;P.setXYZ(i,-Math.cos(a)*r+.05*v+Math.sin(v*7+u*5)*.025,top-v*len,Math.sin(a)*r*(1+.5*v))}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:x.col,side:THREE.DoubleSide,roughness:.75,sheen:.4}));m.castShadow=true;root.add(m)}
   else if(x.t==='ice'){const g=new THREE.BoxGeometry(1.7,1.4,2.4,1,1,1);const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:'#cfe9f7',roughness:.12,transmission:.55,thickness:1.2,ior:1.31,transparent:true,opacity:.78,clearcoat:1}));m.position.set(0,.7,0);root.add(m)}
   else if(x.t==='mound'){const g=new THREE.SphereGeometry(1.3,24,12,0,Math.PI*2,0,Math.PI/2);const m=new THREE.Mesh(g,mkMat('rock',x.col));m.scale.set(1,.3,1);m.receiveShadow=true;root.add(m)}
   else if(x.t==='tuft'){const p=mz(x.p);for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.4;const g=new THREE.PlaneGeometry(.22,.4);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:x.col,map:TEX.leaf(),alphaMap:TEX.leaf(),alphaTest:.5,side:THREE.DoubleSide,roughness:.8}));m.position.set(p[0]+Math.cos(a)*.1,p[1]+.12,p[2]+Math.sin(a)*.1);m.rotation.y=-a+Math.PI/2;m.rotation.x=-.5-i*.08;root.add(m)}}
   else if(x.t==='leaves'){for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const g=new THREE.PlaneGeometry(.5,1.2);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#5aa04a',map:TEX.leaf(),alphaMap:TEX.leaf(),alphaTest:.5,side:THREE.DoubleSide,roughness:.8}));m.position.set(Math.cos(a)*.5,.5,Math.sin(a)*.5);m.rotation.y=-a+Math.PI/2;m.rotation.x=-.6;root.add(m)}}
   else if(x.t==='rodfin'){for(const sg of[1,-1]){const g=new THREE.PlaneGeometry(3.4,.42,60,1);const P=g.attributes.position;for(let i=0;i<P.count;i++){const px=P.getX(i),py=P.getY(i);if(py>0)P.setY(i,py*(.55+.45*Math.sin(px*7)))}const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:'#9fd8f0',transparent:true,opacity:.7,side:THREE.DoubleSide,roughness:.3,emissive:'#9fd8f0',emissiveIntensity:.15}));m.position.set(0,1.1+sg*.14,0);if(sg<0)m.rotation.x=Math.PI;root.add(m);flaps.push(m)}}
   else if(x.t==='nose'){const p=mz(x.p);const m=new THREE.Mesh(new THREE.SphereGeometry(x.r,12,10),new THREE.MeshPhysicalMaterial({color:'#17110e',roughness:.25,clearcoat:1}));m.position.set(p[0],p[1],p[2]);root.add(m)}
   else if(x.t==='blush'){const m=new THREE.Mesh(new THREE.CircleGeometry(.05,12),new THREE.MeshBasicMaterial({color:'#ffb3c6',transparent:true,opacity:.7}));m.position.set(x.p[0],x.p[1],x.p[2]*sgn);m.rotation.y=Math.PI/2;root.add(m)}
   else if(x.t==='smell'){const g=new THREE.Group();for(let i=0;i<4;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow(),color:'#9ad06a',transparent:true,opacity:.35,depthWrite:false}));sp.scale.setScalar(.5);sp.position.set(-.3+Math.random()*.6,1.4+i*.3,-.2+Math.random()*.4);sp.userData.ph=i;g.add(sp)}root.add(g);upd.push(t=>{g.children.forEach((s,i)=>{s.position.y=1.5+((t*.4+i*.25)%1)*1.4;s.material.opacity=.4*(1-((t*.4+i*.25)%1))})})}
   else if(x.t==='lightning'){const l=new THREE.PointLight('#cfe6ff',0,6);l.position.set(.5,2.2,0);root.add(l);upd.push(t=>{l.intensity=(Math.sin(t*7)>.97)?6:0})}
   else if(x.t==='tornado'){const g=new THREE.Group();for(let i=0;i<9;i++){const r=.35+i*.17,y=.2+i*.3;const m=new THREE.Mesh(new THREE.TorusGeometry(r,.08+i*.012,8,40),new THREE.MeshPhysicalMaterial({color:i%2?'#e6f6ff':'#b7dcf2',transparent:true,opacity:.42,roughness:.4,depthWrite:false}));m.rotation.x=Math.PI/2;m.position.y=y;m.userData.r=r;g.add(m)}root.add(g);upd.push(t=>{g.children.forEach((m,i)=>{m.rotation.z=t*(2.2+i*.15);m.position.x=Math.sin(t*2+i)*.06;m.position.z=Math.cos(t*2+i)*.06})})}
  }}
 if(flaps.length)upd.push(t=>{for(const f of flaps){if(f.isMesh){f.material.opacity=.45+.2*Math.sin(t*20);continue}const a=Math.sin(t*(matsAnim.flap===0?0:2.4))*.45;f.rotation.x=a*(f.userData.phase||1)}});
 /* まばたき */
 if(eyeGroups.length)upd.push(t=>{const b=(t%3.7)>3.55?.12:1;for(const e of eyeGroups)e.scale.y=b});
 /* すがた（なかよしで ふえる） */
 const an=spec.anchors;
 if(look===2){const rb=new THREE.Group();const m=mkMat('skin','#ff4f9a');for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),m);e.scale.set(1.4,.9,.7);e.position.set(.05,.03,s*.1);e.rotation.x=s*.5;rb.add(e)}const k=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),m);rb.add(k);rb.position.set(an.top[0]-an.topR*.3,an.top[1]-.02,an.topR*.55);root.add(rb)}
 if(look===3){const sc2=new THREE.Mesh(new THREE.TorusGeometry(an.neckR*1.15,an.neckR*.32,10,28),mkMat('fur','#e8473b'));sc2.position.set(an.neck[0],an.neck[1],an.neck[2]);sc2.rotation.x=Math.PI/2;sc2.rotation.z=.2;root.add(sc2);const tail=new THREE.Mesh(new THREE.PlaneGeometry(an.neckR*.6,an.neckR*1.6),new THREE.MeshStandardMaterial({color:'#e8473b',side:THREE.DoubleSide,roughness:.9}));tail.position.set(an.neck[0]-an.neckR*.8,an.neck[1]-an.neckR*.8,0);tail.rotation.y=Math.PI/2;root.add(tail)}
 if(look===5){const hat=new THREE.Group();const r=an.topR*1.05;const brim=new THREE.Mesh(new THREE.CylinderGeometry(r*1.5,r*1.6,.05,28),mkMat('fur','#d9b26a'));const crown=new THREE.Mesh(new THREE.SphereGeometry(r*.95,24,14,0,Math.PI*2,0,Math.PI/2),mkMat('fur','#d9b26a'));crown.position.y=.03;const band=new THREE.Mesh(new THREE.CylinderGeometry(r*.96,r*.98,.08,28),mkMat('skin','#5a3a1e'));band.position.y=.07;hat.add(brim,crown,band);hat.position.set(an.top[0],an.top[1]-r*.15,an.top[2]);hat.rotation.z=-.08;root.add(hat)}
 if(look===6){const g=new THREE.PlaneGeometry(an.neckR*4,an.h*.55,8,12);const P=g.attributes.position;for(let i=0;i<P.count;i++){const px=P.getX(i),py=P.getY(i);P.setZ(i,-Math.abs(px)*.3-(py<0?-py*.06:0))}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:'#c62a3d',side:THREE.DoubleSide,roughness:.7,sheen:.5,sheenColor:new THREE.Color('#ffd')}));m.position.set(an.back[0]-.05,an.neck[1]-an.h*.28,0);m.rotation.y=-Math.PI/2;m.castShadow=true;root.add(m);const clasp=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),mkMat('metal','#ffd34d'));clasp.position.set(an.neck[0]+an.neckR*.6,an.neck[1]+.05,0);root.add(clasp)}
 if(look===7){const r=an.topR*.8;const cr=new THREE.Group();const ring=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,.1,24,1,true),new THREE.MeshPhysicalMaterial({color:'#ffd34d',metalness:.9,roughness:.25,side:THREE.DoubleSide}));cr.add(ring);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const c=cone(.14,.04,'#ffd34d',{kind:'metal'});c.position.set(Math.cos(a)*r,.05,Math.sin(a)*r);cr.add(c);const gem=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),new THREE.MeshPhysicalMaterial({color:i%2?'#ff4f9a':'#4fc3f0',roughness:.1,clearcoat:1}));gem.position.set(Math.cos(a)*r*1.02,.02,Math.sin(a)*r*1.02);cr.add(gem)}cr.position.set(an.top[0],an.top[1]-r*.3,an.top[2]);root.add(cr)}
 if(look===8||look===9){const N=28,pos=new Float32Array(N*3),ph=[];for(let i=0;i<N;i++){ph.push(Math.random()*Math.PI*2)}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({size:.14,map:TEX.spark(),transparent:true,depthWrite:false,color:look===9?'#ffe08a':'#fff6b0',blending:THREE.AdditiveBlending,sizeAttenuation:true});const pts=new THREE.Points(pg,pm);root.add(pts);upd.push(t=>{for(let i=0;i<N;i++){const a=ph[i]+t*.5,R=an.topR*2.2+Math.sin(t+ph[i])*.3;pos[i*3]=an.top[0]*.5+Math.cos(a)*R;pos[i*3+1]=an.h*.2+((t*.25+ph[i]/6.28)%1)*an.h;pos[i*3+2]=Math.sin(a)*R}pg.attributes.position.needsUpdate=true;pm.size=.1+.06*Math.sin(t*6)})}
 /* 向き・大きさ */
 root.scale.setScalar(sc);
 const bb=new THREE.Box3().setFromObject(root);
 return{group:root,anchors:an,anim:matsAnim,water:!!spec.water,faceDir:spec.faceDir||[1,0,0],bbox:bb,update:(t)=>{for(const f of upd)f(t)},spec};
}
export const ARCHETYPES=A;
