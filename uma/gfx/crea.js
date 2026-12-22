import { E, C, Bx, dark, light, mixc, tube, smooth, HB, HT, muzzleHead, horns, hornsAt, headAt, tailOf, rotZ, shift, mulberry } from './creutil.js?v=6719d592';

/* ============ 4本足の どうぶつ ============
 体つき（かけ算）：bl=どうの 長さ bg=太さ ll=足の 長さ lt=足の 太さ chest/hip=むね・こし belly=おなかの たるみ
 leg='paw'|'hoof'|'pillar'|'claw'  head=HTの かた hs=頭の 大きさ nl/na=首の 長さ・角ど
 build= からだの プリセット */
const BUILD={
 cat:{bg:.88,ll:.95,lt:.85,chest:.95,hip:.95},bigcat:{bg:1.05,ll:1.05,lt:1.15,chest:1.15,bl:1.08},
 dog:{bg:.9,ll:1.05,lt:.85},wolf:{bg:1,ll:1.15,lt:.95,chest:1.1,bl:1.05},fox:{bg:.75,ll:.9,lt:.65,bl:.95},
 bear:{bg:1.35,ll:.9,lt:1.6,chest:1.25,hip:1.25,bl:1.05},bull:{bg:1.3,ll:.95,lt:1.35,chest:1.35,hip:1.05,bl:1.1,hump:.5},
 boar:{bg:1.2,ll:.72,lt:1.1,chest:1.25,hip:1,bl:1},ele:{bg:1.55,ll:1.15,lt:2.1,chest:1.3,hip:1.3,bl:1.05,leg:'pillar'},
 rhino:{bg:1.45,ll:.85,lt:1.9,chest:1.3,hip:1.25,bl:1.15,leg:'pillar'},horse:{bg:1.05,ll:1.45,lt:.8,chest:1.1,hip:1.1,bl:1.1,leg:'hoof'},
 deer:{bg:.82,ll:1.5,lt:.55,chest:.95,hip:.95,bl:1,leg:'hoof'},goat:{bg:.9,ll:1.05,lt:.65,leg:'hoof'},
 weasel:{bg:.55,ll:.5,lt:.55,bl:1.45,chest:.8,hip:.8},rabbit:{bg:.8,ll:.6,lt:.7,bl:.8,hip:1.25},
 lizard:{bg:.8,ll:.5,lt:.85,bl:1.3,sprawl:1},hippo:{bg:1.6,ll:.6,lt:2,chest:1.3,hip:1.3,bl:1.15,leg:'pillar'},
 sloth:{bg:1.3,ll:.85,lt:1.5,chest:1.2,hip:1.2,leg:'claw'},camel:{bg:1.1,ll:1.6,lt:.7,bl:1.1,leg:'hoof',hump:1},
 pig:{bg:1.15,ll:.6,lt:.9},tapir:{bg:1.25,ll:.8,lt:1.1,bl:1.1}};
const HEAD2BUILD={cat:'cat',lion:'bigcat',dog:'dog',wolf:'wolf',fox:'fox',bear:'bear',bull:'bull',boar:'boar',ele:'ele',rhino:'rhino',horse:'horse',deer:'deer',goat:'goat',sheep:'goat',rabbit:'rabbit',mouse:'weasel',hippo:'hippo',tapir:'tapir',camel:'camel',lizard:'lizard',croc:'lizard',hyena:'wolf',sloth:'sloth',ant:'lizard',baboon:'dog',dino:'lizard',dragon:'lizard',kangaroo:'deer',monkey:'dog',seal:'pig',frog:'lizard',snake:'lizard'};
export function quad(o){const head=o.head||'dog';const B=Object.assign({},BUILD[o.build||HEAD2BUILD[head]||'dog'],o);
 const s=(o.k||1)*(o.big?1.25:1);const bl=B.bl||1,bg=B.bg||1,ll=B.ll||1,lt=B.lt||1,chest=B.chest||1,hip=B.hip||1,belly=B.belly||0,legK=B.leg||'paw';
 const g=[],ex=[],eyes=[],body=[];const T=Object.assign({},HT[head]||HT.dog,o.hd||{});
 const sx=.36*bl,hx=-.42*bl,lT=.6*ll,by=lT+.2*bg;/* 足の つけね の 高さ、どうの 中心の 高さ */
 const topY=by+.3*bg*Math.max(chest,hip)*.95;
 body.push(E([sx,by+.02,0],[.3*chest,.3*bg*chest**.5,.27*bg*chest**.4],{k:.18}),E([(sx+hx)/2,by-.05-belly*.08,0],[(sx-hx)*.64,.26*bg*(1+belly*.35),.25*bg*(1+belly*.3)],{k:.2}),E([hx,by,0],[.27*hip,.28*bg*hip**.5,.25*bg*hip**.4],{k:.18}),E([(sx+hx)/2,by+.2*bg,0],[(sx-hx)*.72,.1*bg,.1*bg],{k:.2}));
 if(B.hump)body.push(E([sx-.08,by+.3*bg,0],[.24*B.hump,.2*B.hump,.17*bg],{k:.16}));
 if(o.hump2)body.push(E([hx+.18,by+.32*bg,0],[.2,.18*o.hump2,.16*bg],{k:.14}));
 /* 足 */
 const lr=.082*lt,lr2=.062*lt,zl=(B.sprawl?.3:.165)*bg**.6;const feet=[];
 const legAt=(x0,hind,zo=0)=>{const z=zl+zo;
  if(legK==='pillar'){body.push(C([x0,lT+.12,z],[x0+.02,.12,z+.01],lr*1.15,lr,{m:1,k:.1}),E([x0+.03,.06,z+.01],[lr*1.25,.06,lr*1.2],{m:1,k:.05}));feet.push([x0+.03,.04,z]);return}
  const x1=x0+(hind?-.1:.05),x2=x0+(hind?-.03:.09),kn=lT*.52;
  if(B.sprawl){body.push(C([x0,lT+.02,z*.5],[x0+(hind?-.06:.06),lT*.7,z+.12],lr*1.2,lr,{m:1}),C([x0+(hind?-.06:.06),lT*.7,z+.12],[x0+(hind?-.02:.12),.06,z+.16],lr,lr2,{m:1}),E([x0+(hind?.04:.18),.045,z+.17],[.12*lt,.045,.09*lt],{m:1}));feet.push([x0+(hind?.06:.2),.04,z+.17]);return}
  body.push(C([x0,lT+.1,z],[x1,kn,z+.02],lr*1.3,lr,{m:1}),C([x1,kn,z+.02],[x2,.08,z+.03],lr,lr2,{m:1}));
  if(legK==='hoof')body.push(C([x2,.09,z+.03],[x2+.02,.03,z+.03],lr2*1.05,lr2*1.35,{m:1,k:.03}));
  else body.push(E([x2+.045,.05,z+.03],[.115*lt**.7,.05,.088*lt**.7],{m:1,k:.06}));
  feet.push([x2+.06,.04,z+.03])};
 legAt(sx+.02,0);legAt(hx,1);if(o.legs===6)legAt((sx+hx)/2,0,.02);
 if(legK==='claw'||o.claws)for(const f of feet)ex.push({t:'claws',p:[f[0]+.06,f[1]+.02,f[2]],n:3,len:.12*(o.claws||1),col:o.clawCol||'#e9dcc0',m:1});
 if(legK==='hoof'&&!o.nohoof)g.push({prims:feet.map(f=>E([f[0]-.04,.035,f[2]],[lr2*1.5,.04,lr2*1.4],{m:1})),mat:{kind:'bone',col:o.hoof||'#2a2420',belly:o.hoof||'#2a2420'}});
 /* 首と 頭 */
 const na=o.na??T.na??.5,nl=(o.nl??1)*(T.nl||.36)*bg**.3,hs=(o.hs||1)*(bg>1.2?1+(bg-1.2)*.35:1);
 const nb=[sx+.14*chest,by+.14*bg,0],hp=[nb[0]+Math.cos(na)*nl+T.sk[0]*.35*hs,nb[1]+Math.sin(na)*nl+.02,0];
 const [nr0,nr1]=T.nk||[.16,.14];const nm=(o.nr||1)*bg**.45;
 if(nl>.5){const mid=[(nb[0]+hp[0])/2-.04,(nb[1]+hp[1])/2+.0,0];body.push(C(nb,mid,nr0*nm*1.15,(nr0+nr1)/2*nm),C(mid,hp,(nr0+nr1)/2*nm,nr1*nm*hs))}else body.push(C(nb,hp,nr0*nm*1.1,nr1*nm*hs));
 const h=HB(body,ex,eyes,hp,hs,o.hpit||0);const hd=muzzleHead(h,head,o);
 /* 頭が 3つ（ケルベロス）・せなかの 頭（キマイラ）・アリの おなか（ミルメコレオ） */
 if(o.heads>1){const hz=.34*hs;for(const sg of[1,-1]){const hp2=[hp[0]-.12*hs,hp[1]-.07*hs,sg*hz];body.push(C([nb[0],nb[1],sg*.1],hp2,nr0*nm,nr1*nm*hs*.9));const H=headAt(head,hp2,hs*.9,o,(o.hpit||0)-.08);body.push(...H.prims);eyes.push(...H.eyes);ex.push(...H.extras)}}
 if(o.backHead){const bp=[(sx+hx)/2+.02,topY+.5,0];body.push(C([(sx+hx)/2-.1,topY-.1,0],[bp[0]-.1,bp[1]-.12,0],.13,.1));const H=headAt(o.backHead,bp,(o.backHs||.8)*hs,{eye:o.backEye||'#e8c030',glow:o.glow},.1);body.push(...H.prims);eyes.push(...H.eyes);ex.push(...H.extras);ex.push(...hornsAt(o.backHorn||'goat',[H.hd.top[0]-.02,H.hd.top[1]-.03,0],.8*hs,o.acc||'#e9dcc0',{z:.08}));if(o.backBeard)body.push(C(H.P([.3,-.2,0]),H.P([.28,-.4,0]),.04,.01))}
 if(o.abd){const ax=hx-.24*hip-.44*o.abd;body.push(E([hx-.24*hip-.03,by+.02,0],[.1,.1,.1],{k:.03}),E([ax,by+.1,0],[.5*o.abd,.36*o.abd,.36*o.abd],{k:.03}))}
 /* 頭の かざり */
 const ac=o.acc||'#e9dcc0';
 if(o.antenna)ex.push({t:'horn',pts:[h.P([.1,.16,.06]),h.P([.3,.42,.14]),h.P([.52,.46,.2])],r0:.018*hs,r1:.006*hs,col:o.antenna,m:1});
 if(head==='bull'&&o.horn===undefined)o=Object.assign({},o,{horn:'bull'});
 if(o.horn)horns(ex,o.horn,[hd.top[0]-.02*hs,hd.top[1]-.03*hs],hs*(o.hornS||1),o.hornCol||ac,{z:(o.hornZ??(o.horn==='uni'?0:.1)),len:o.hornL||1,two:o.horn2});
 if(head==='rhino'&&!o.nohorn)horns(ex,'rhino',[hd.snout[0]-.1*hs,hd.snout[1]+.08*hs],hs,o.hornCol||'#d8cdb4',{two:o.horn2});
 if((head==='boar'&&!o.notusk)||o.tusk)horns(ex,'tusk',[hd.jaw[0]-.06*hs,hd.jaw[1]+.06*hs],hs*(o.tusk||.55),'#f6f0e0',{z:.09});
 if(head==='ele'&&!o.notusk)ex.push({t:'horn',pts:[h.P([.22,-.2,.14]),h.P([.46,-.34,.2]),h.P([.62,-.3,.24]),...(o.tuskL>1?[h.P([.78,-.12,.22]),h.P([.8,.1,.16])]:[])],r0:.04*hs,r1:.01*hs,col:'#f6eedc',m:1});
 if(o.fangs)horns(ex,'saber',[hd.snout[0]-.08*hs,hd.mouth[1]+.03*hs],hs*(o.fangs===true?.5:o.fangs),'#fffdf2',{z:.055});
 if(o.beak)ex.push({t:'beak',p:[hd.snout[0]-.14*hs,hd.snout[1]-.02*hs,0],len:.34*hs,r:.1*hs,col:o.beak===1?'#ffc928':o.beak,hook:1});
 if(o.gem)ex.push({t:'lamp',p:[hd.top[0]+.14*hs,hd.top[1]-.06*hs,0],col:o.gem,r:.05*hs});
 if(o.tongue)ex.push({t:'tongue',p:hd.mouth,len:o.tongue===true?.3:o.tongue});
 /* しっぽ */
 const tb=[hx-.24*hip,by+.1*bg];let tailEnd;const tk=o.tail||'short';
 if(o.tails){const r=tailOf(body,ex,tb,'multi',{tails:o.tails,tl:o.tl,spread:o.spread});g.push({prims:r.tails,mat:{kind:'fur',col:o.tailCol||o.c,belly:o.tipCol||o.l||light(o.c,.3),b0:.55,b1:.9},fur:{len:.07,layers:7}});tailEnd=r.end}
 else tailEnd=tailOf(body,ex,tb,tk,{tl:o.tl,tr:(o.tr||1)*bg**.4,c:o.c,acc:ac,tuft:o.tuft,fan:o.fan,fanN:o.fanN,fanEye:o.fanEye});
 /* せなか */
 if(o.spines)ex.push({t:'spikes',pts:[[sx+.1,topY-.02,0],[hx-.1,topY-.04,0]],n:o.spinesN||6,len:.16*(o.spines===true?1:o.spines),col:o.spineCol||ac});
 if(o.plates)ex.push({t:'plates',a:[sx+.2,topY-.06,0],b:[hx-.3,topY-.12,0],n:o.platesN||6,h:.28*(o.plates===true?1:o.plates),col:o.plateCol||dark(o.c,.7)});
 if(o.sail)ex.push({t:'fin',pts:[[sx+.1,topY-.08,0],[(sx+hx)/2,topY-.06,0],[hx,topY-.1,0]],h:.38*(o.sail===true?1:o.sail),col:o.sailCol||light(o.c,.2)});
 if(o.warts){const r=mulberry(3);for(let i=0;i<14;i++){const x=hx+r()*(sx-hx),a=r()*Math.PI,y=by+Math.sin(a)*.27*bg,z=Math.cos(a)*.26*bg;body.push(E([x,y,z],[.05,.05,.05],{k:.03}))}}
 if(o.shell)g.push({prims:[E([(sx+hx)/2,by+.12*bg,0],[(sx-hx)*.78,.32*bg,.34*bg],{k:.1})],mat:{kind:'shell',col:o.shell,belly:dark(o.shell,.7),pat:'scutes',pc:dark(o.shell,.55),ps:.8}});
 if(o.wing)ex.push({t:'wing',kind:o.wing,root:[sx-.1,topY-.08,.16*bg],span:(o.span||1.25),col:o.wc||light(o.c,.2),m:1,col2:o.wc2,dih:o.dih??.55});
 if(o.dfin)ex.push({t:'dfin',p:[(sx+hx)/2+.05,topY-.06,0],h:.42*(o.dfin===true?1:o.dfin),col:o.dfinCol||dark(o.c,.5)});
 /* たてがみ・ひげ（毛の グループ） */
 if(o.mane){const mc=o.mane===true?dark(o.c,.6):o.mane;const mid=[(nb[0]+hp[0])/2,(nb[1]+hp[1])/2,0];const mp=head==='horse'||o.maneK==='ridge'?[C([nb[0]-.06,nb[1]+.14,0],[hp[0]-.1*hs,hp[1]+.14*hs,0],.07,.06),E([hp[0]+.02*hs,hp[1]+.2*hs,0],[.1,.06,.05])]:o.maneK==='back'?[C([hp[0]-.12,hp[1]+.08,0],[sx-.1,topY-.03,0],.06,.055),C([sx-.1,topY-.03,0],[hx+.05,topY-.08,0],.055,.03)]:[E([mid[0]-.02,mid[1]+.02,0],[.24*bg**.4+nl*.25,.3*bg**.4,.3*bg**.4]),E([hp[0]-.12*hs,hp[1]+.02,0],[.16*hs,.27*hs,.27*hs])];
  g.push({prims:mp,mat:{kind:'fur',col:mc,belly:mc},fur:{len:(o.maneL||.14)*s**.3,layers:8,gravity:.04}})}
 if(o.beard)g.push({prims:[E([hd.jaw[0]-.06*hs,hd.jaw[1]-.1*hs,0],[.07*hs,.14*hs,.06*hs])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.1,layers:6,gravity:.07}});
 if(o.ruff)g.push({prims:[E([nb[0]+.06,nb[1]+.02,0],[.16,.3*bg**.5,.3*bg**.5])],mat:{kind:'fur',col:o.ruff,belly:o.ruff},fur:{len:.12,layers:7,gravity:.03}});
 /* 色と もよう */
 const tex=o.tex==='uscl'?'scale':o.tex==='uskn'?'skin':o.tex||'fur';
 const paint=[...(o.paint||[])];
 if(o.socks)paint.push({c:o.socks,y1:lT*.42,f:.05});
 if(o.mask)paint.push({c:o.mask,p:[hp[0]+T.sk[0]*.5*hs,hp[1]-.02,0],r:.3*hs,f:.4});
 if(o.muzzle)paint.push({c:o.muzzle,p:[hd.snout[0]-.08*hs,hd.snout[1]-.04*hs,0],r:(T.mz[0]*.55+.1)*hs,f:.5});
 if(o.earIn&&hd.ear)paint.push({c:o.earIn,p:[hd.ear[0]+.04,hd.ear[1]-.05*hs,hd.ear[2]],r:.09*hs,f:.6,m:1});
 if(o.saddle)paint.push({c:o.saddle,top:1,x0:hx-.1,x1:sx+.1,n0:.1,n1:.6});
 if(o.backStripe)paint.push({c:o.backStripe,top:1,n0:.75,n1:.96});
 if(o.tipCol&&tailEnd&&!o.tails)paint.push({c:o.tipCol,p:tailEnd,r:.22*(o.tl||1),f:.5});
 if(o.rump)paint.push({c:o.rump,x1:hx+.02,f:.12});
 if(o.headC)paint.push({c:o.headC,p:[hp[0]+(T.mz[0]*.4)*hs,hp[1]-.03,0],r:(T.sk[0]+T.mz[0]*.75)*hs,f:.3});
 if(o.tailC)paint.push({c:o.tailC,p:[tb[0]-.4*(o.tl||1),tb[1]+.18*(o.tl||1),0],r:.44*(o.tl||1),f:.3});
 if(o.abdC)paint.push({c:o.abdC,x1:hx-.3*hip,f:.06});
 if(o.front)paint.push({c:o.front,x0:sx-.08,f:.1,k:o.frontK??1});
 if(o.chestC)paint.push({c:o.chestC,p:[sx+.22,by-.12,0],r:.3*bg,f:.5});
 g.unshift({prims:body,mat:{kind:tex,col:o.c,belly:o.l||light(o.c,.25),spots:!!o.spots,stripes:!!o.stripes,spotColor:o.pc,pat:o.pat,pc:o.pc||dark(o.c,.35),pc2:o.pc2,ps:o.ps,pk:o.pk,paint,b0:o.b0,b1:o.b1},fur:tex==='fur'?{len:(o.fl||.06)*s**.2*(bg>1.2?1.15:1),layers:o.shag?9:7,gravity:o.shag?.05:.015}:null});
 const spec={groups:g,eyes,extras:ex,anchors:{top:[hd.top[0],hd.top[1],0],topR:hd.r*hs,neck:[(nb[0]+hp[0])/2,(nb[1]+hp[1])/2,0],neckR:nr0*nm*1.15,back:[(sx+hx)/2,topY,0],h:Math.max(topY,hd.top[1])+.1,snout:hd.snout,tail:tailEnd,hp,hs},scale:s,anim:{sway:.02,core:.9,breathe:.015}};
 /* 後ろ足で 立ち上がる */
 if(o.rear){const piv=[hx-.03,.05,0];rotZ(spec,o.rear,piv);for(const k of['snout','tail','hp'])if(spec.anchors[k]){const p=spec.anchors[k],x=p[0]-piv[0],y=p[1]-piv[1],cs=Math.cos(o.rear),sn=Math.sin(o.rear);spec.anchors[k]=[piv[0]+x*cs-y*sn,piv[1]+x*sn+y*cs,p[2]||0]}spec.anchors.h+=Math.sin(o.rear)*(sx-hx+.5)}
 return spec}

/* ============ 2本足（人の ような 形）============
 ht=せの 高さ bw=かたはば th=太さ al=うでの 長さ ll2=足の 長さ
 head: 丸い 頭（BH）か どうぶつの 頭（HT） */
export const BH={
 human:{sk:[.19,.215,.185],eye:[.155,.03,.075,.026,0],nose:'small',mouth:'line',ear:'human'},
 child:{sk:[.2,.21,.2],eye:[.165,.0,.085,.03,0],nose:'dot',mouth:'smile',ear:'human'},
 grey:{sk:[.2,.25,.21],eye:[.14,-.02,.1,.07,0],black:1,chin:.6,nose:'none',mouth:'slit'},
 dome:{sk:[.24,.3,.24],eye:[.19,-.02,.1,.032,0],nose:'small',mouth:'line'},
 oni:{sk:[.24,.23,.23],eye:[.19,.05,.1,.04,0],nose:'big',mouth:'fangs',brow:1,ear:'point'},
 tengu:{sk:[.2,.22,.19],eye:[.16,.05,.08,.03,0],nose:'long',mouth:'frown',brow:1,ear:'human'},
 skull:{sk:[.2,.22,.19],eye:[.15,.02,.08,.05,0],socket:1,nose:'hole',mouth:'teeth'},
 blank:{sk:[.19,.22,.185],nose:'none',mouth:'none',ear:'human'},
 cyclops:{sk:[.22,.22,.21],eye1:[.2,.04,0,.085],nose:'dot',mouth:'tongue',ear:'human'},
 old:{sk:[.23,.2,.21],eye:[.19,.0,.09,.022,0],nose:'small',mouth:'line',ear:'human',wrinkle:1},
 goblin:{sk:[.2,.19,.2],eye:[.16,.03,.1,.04,0],nose:'big',mouth:'grin',ear:'point'},
 mask:{sk:[.2,.22,.18],eye:[.17,.04,.08,.03,0],nose:'none',mouth:'none'},
 owl:{sk:[.25,.24,.25],eye:[.21,.04,.1,.062,0],nose:'none',mouth:'none',disc:1},
};
export function roundHead(h,type,o){const T=Object.assign({},BH[type]||BH.human,o.hd||{});const[sx,sy,sz]=T.sk;const res={r:Math.max(sy,sz),top:h.P([0,sy,0]),T};
 h.e([0,0,0],T.sk);if(T.chin)h.e([.03,-sy*.62,0],[sx*.62*T.chin,sy*.5,sz*.6*T.chin],{k:.12});
 if(!T.chin)h.e([.03,-sy*.5,0],[sx*.8,sy*.55,sz*.78],{k:.1});
 if(T.brow)h.e([sx*.72,sy*.34,sz*.4],[.06,.03,.08],{m:1,k:.04});
 if(T.disc)h.e([sx*.72,.02,sz*.42],[.07,sy*.5,sz*.46],{m:1,k:.05});
 if(T.eye&&!o.noeye){const[x,y,z,r,sl]=T.eye;const er=r*(o.eyeR||1);if(T.socket){h.e([x+.03,y,z],[.05,er*1.1,er*1.15],{sub:1,m:1,k:.03});h.eye([x-.02,y,z],er*.45,{col:o.eye||'#ff5a3a',glow:1})}else h.eye([x,y,z],er,{col:o.eye||'#2a1810',slit:sl,glow:!!o.glow,black:!!(T.black||o.blackeye)});res.eye=h.P([x,y,z])}
 if(T.eye1&&!o.noeye){const[x,y,z,r]=T.eye1;h.eye([x-.03,y,0],r*(o.eyeR||1),{col:o.eye||'#c8a020',m:0,glow:!!o.glow,big:1});res.eye=h.P([x,y,0])}
 const nz=o.nose||T.nose;
 if(nz==='small')h.e([sx*.98,-.03,0],[.035,.04,.035],{k:.04});else if(nz==='dot')h.e([sx*.98,-.03,0],[.022,.022,.022],{k:.03});
 else if(nz==='big')h.e([sx*1.0,-.02,0],[.06,.06,.07],{k:.04});
 else if(nz==='long')h.c([sx*.9,-.0,0],[sx*.9+.42*(o.noseL||1),.04,0],.05,.04,{k:.03});
 else if(nz==='hole')h.e([sx*.98,-.05,0],[.04,.04,.025],{sub:1,k:.02});
 const mo=o.mouth||T.mouth,my=-sy*.48,mx=sx*.78;
 if(mo==='line'||mo==='slit')h.e([mx+.04,my,0],[.06,.008,mo==='slit'?.04:.07],{sub:1,k:.015});
 else if(mo==='frown')h.e([mx+.04,my-.01,0],[.06,.012,.09],{sub:1,k:.015});
 else if(mo==='smile')h.x({t:'smile',p:h.P([mx+.07,my+.01,0]),r:.06*h.s});
 else if(mo==='grin'||mo==='fangs'||mo==='teeth'){h.e([mx+.03,my,0],[.07,.035,.1],{sub:1,k:.02});const n=mo==='teeth'?6:mo==='grin'?5:2;for(let i=0;i<n;i++){const z=n===2?.07:(i/(n-1)-.5)*.16;h.x({t:'tooth',p:h.P([mx+.07,my+(mo==='fangs'?-.035:.03),z]),len:(mo==='fangs'?.075:.04)*h.s,col:'#fffdf2',m:n===2?1:0,down:mo==='fangs'?0:1})}}
 else if(mo==='tongue'){h.e([mx+.04,my,0],[.06,.02,.06],{sub:1,k:.02});h.x({t:'tongue',p:h.P([mx+.04,my-.01,0]),len:.16*h.s,flat:1})}
 if(T.ear==='human')h.e([-.02,-.02,sz*.96],[.04,.06,.025],{m:1,k:.03});else if(T.ear==='point')h.c([-.02,0,sz*.9],[-.1,.1,sz+.14],.045,.01,{m:1,k:.03});
 res.snout=h.P([sx+(nz==='long'?.42*(o.noseL||1):.05),-.02,0]);res.mouth=h.P([mx+.06,my,0]);res.jaw=h.P([sx*.5,-sy,0]);return res}
export function biped(o){const k=(o.k||1)*(o.small?.6:1)*(o.big?1.2:1),c=o.c||'#8a7a6a',l=o.l||light(c);const g=[],ex=[],eyes=[],body=[];
 const ht=o.ht||1,bw=o.bw||1,th=o.th||(o.thin?.75:o.bulky?1.35:1),al=o.al||1,L2=o.ll2||1;
 const hipY=.86*L2*ht,shY=hipY+.52*ht,flo=o.float?.3:0;const Y=y=>y+flo;
 const sz=.2*bw*th**.5;/* かたの 左右 */
 /* どう */
 body.push(E([0,Y(shY-.16*ht),0],[.2*th,.3*ht,.2*th*bw**.6],{k:.14}),E([0,Y(hipY+.04),0],[.19*th,.17*ht,.185*th*bw**.5],{k:.14}),E([0,Y(shY-.02),0],[.15*th,.1,sz*1.02],{k:.1}));
 if(o.belly)body.push(E([.08,Y(hipY+.16),0],[.24*th*o.belly,.24*ht,.22*th*o.belly],{k:.12}));
 if(o.chestB)body.push(E([.08,Y(shY-.14),0],[.16*th,.16,.2*th*bw],{k:.1}));
 /* うで：pose */
 const ar=.07*th*(o.armR||1),pose=o.pose||(o.robe?'kimono':'down');const sh=[0,Y(shY),sz];let el,hd;const AL=.4*al*ht;
 if(pose==='up'){el=[.06,Y(shY+AL*.7),sz+.16];hd=[.14,Y(shY+AL*1.45),sz+.1]}
 else if(pose==='fwd'){el=[.24,Y(shY-.12),sz+.05];hd=[.56*al,Y(shY-.06),sz]}
 else if(pose==='hold'){el=[.1,Y(shY-AL*.75),sz+.1];hd=[.36,Y(shY-AL*.75+.06),sz-.02]}
 else if(pose==='wide'){el=[.02,Y(shY-.1),sz+AL*.75];hd=[.1,Y(shY-.24),sz+AL*1.4]}
 else if(pose==='hips'){el=[-.06,Y(shY-AL*.7),sz+.2];hd=[.08,Y(hipY+.1),sz+.02]}
 else if(pose==='kimono'){el=[.04,Y(shY-AL*.85),sz+.17];hd=[.14,Y(shY-AL*1.6),sz+.24]}
 else{el=[.03,Y(shY-AL*.95),sz+.1];hd=[.1,Y(shY-AL*1.85),sz+.08]}
 const arms=o.noarms?[]:[C(sh,el,ar*1.15,ar,{m:1}),C(el,hd,ar,ar*.85,{m:1}),E([hd[0]+.03,hd[1]-.02,hd[2]],[.075*th**.5,.07*th**.5,.055*th**.5],{m:1,k:.06})];
 let armSeg=o.noarms?[]:[[sh,el,hd,1]];
 if(o.arm2){/* 右うで だけ べつの ポーズ（道具を もつ） */arms.length=0;const dn=(sg)=>{const e2=[.03,Y(shY-AL*.95),(sz+.1)*sg],h2=[.1,Y(shY-AL*1.85),(sz+.08)*sg];return[C([0,Y(shY),sz*sg],e2,ar*1.15,ar),C(e2,h2,ar,ar*.85),E([h2[0]+.03,h2[1]-.02,h2[2]],[.075,.07,.055],{k:.06})]};const up=(sg)=>{const e2=[.16,Y(shY-AL*.5),(sz+.12)*sg],h2=[.34,Y(shY-AL*.1+ (o.arm2==='high'?.3:0)),(sz+.06)*sg];return{pr:[C([0,Y(shY),sz*sg],e2,ar*1.15,ar),C(e2,h2,ar,ar*.85),E([h2[0]+.02,h2[1],h2[2]],[.075,.07,.055],{k:.06})],hand:h2}};const u=up(1);arms.push(...u.pr,...dn(-1));hd=u.hand;armSeg=[[[0,Y(shY),sz],[.16,Y(shY-AL*.5),sz+.12],hd,0],[[0,Y(shY),-sz],[.03,Y(shY-AL*.95),-(sz+.1)],[.1,Y(shY-AL*1.85),-(sz+.08)],0]]}
 body.push(...arms);
 /* 足 */
 const lr=.085*th*(o.legR||1),lz=.1*bw*th**.5;let footY=0;
 if(o.robe){/* きもの・ローブ：すそまで つつむ */}
 else if(o.digi){body.push(C([0,Y(hipY-.02),lz],[.14,Y(hipY*.55),lz+.03],lr*1.3,lr,{m:1}),C([.14,Y(hipY*.55),lz+.03],[-.06,Y(hipY*.24),lz+.03],lr,lr*.7,{m:1}),C([-.06,Y(hipY*.24),lz+.03],[.06,Y(.05),lz+.03],lr*.7,lr*.6,{m:1}),o.hoof?E([.08,Y(.05),lz+.03],[.09,.06,.07],{m:1}):E([.12,Y(.04),lz+.03],[.15,.045,.085],{m:1}))}
 else if(!o.nolegs){body.push(C([0,Y(hipY-.02),lz],[.04,Y(hipY*.5),lz+.02],lr*1.25,lr,{m:1}),C([.04,Y(hipY*.5),lz+.02],[.0,Y(.09),lz+.03],lr,lr*.8,{m:1}));if(!o.float)body.push(o.hoof?E([.06,.06,lz+.03],[.1,.06,.08],{m:1}):E([.1,.05,lz+.03],[.16*(o.foot||1),.055,.09*(o.foot||1)**.5],{m:1,k:.06}))}
 if(o.wisp)body.push(...tube(smooth([[0,Y(hipY-.05),0],[-.08,Y(hipY*.6),0],[-.3,Y(hipY*.3),0],[-.2,Y(.06),0],[.02,Y(.0),0]],9),t=>.2*th*(1-.9*t)+.02,{k:.1}));
 if(o.leg3)body.push(C([-.12,Y(hipY-.02),0],[-.16,Y(hipY*.5),0],lr*1.2,lr),C([-.16,Y(hipY*.5),0],[-.2,.09,0],lr,lr*.8),E([-.14,.05,0],[.15,.055,.09]));
 /* 首と 頭 */
 const hs=(o.hs||1);const useM=o.head&&HT[o.head]&&!BH[o.head];const hk=o.head||'human';
 const T0=useM?HT[hk]:Object.assign({},BH[hk]||BH.human,o.hd||{});const hpY=Y(shY+.12*ht*(o.neckL||1)+T0.sk[1]*hs*.92);const hp=[useM?.08:.03,hpY,0];
 if(o.longneck){const L=o.longneck;const np=smooth([[0,Y(shY-.02),0],[.1,Y(shY+.5*L),.1],[-.16,Y(shY+1.0*L),.22],[.12,Y(shY+1.45*L),.16],[.44,Y(shY+1.62*L),.05],[.7,Y(shY+1.5*L),0]],14);body.push(...tube(np,()=>.06,{k:.05}));hp[0]=.78;hp[1]=Y(shY+1.5*L)+.02;hp[2]=0}
 else body.push(C([0,Y(shY-.02),0],[hp[0]*.6,hpY-T0.sk[1]*hs*.5,0],.085*th**.5*(o.neckR||1),.075*th**.5*(o.neckR||1)));
 const h=HB(body,ex,eyes,hp,hs,o.hpit??(useM?-.12:0));const hdR=useM?muzzleHead(h,hk,o):roundHead(h,hk,o);
 const ac=o.acc||'#e9dcc0';
 if(o.horn)horns(ex,o.horn,[hdR.top[0]+(o.hornX||.02)*hs,hdR.top[1]-.05*hs],hs*(o.hornS||1),o.hornCol||ac,{z:o.hornZ??(o.horn==='uni'?0:.09),len:o.hornL||1});
 if(o.antlers)horns(ex,'antler',[hdR.top[0]-.02,hdR.top[1]-.05*hs],hs*1.1,o.antlers===1?'#d8cdb4':o.antlers,{z:.09});
 if(o.fangs&&useM)horns(ex,'saber',[hdR.snout[0]-.08*hs,hdR.mouth[1]+.03*hs],hs*.45,'#fffdf2',{z:.05});
 if(o.tusks)horns(ex,'tusk',[hdR.mouth[0]-.02,hdR.mouth[1]],hs*.4,'#fffdf2',{z:.07});
 if(o.beak)ex.push({t:'beak',p:[hdR.snout[0]-.1*hs,hdR.snout[1]-.03*hs,0],len:(o.beakL||.2)*hs,r:.07*hs,col:o.beak===1?'#ffc84a':o.beak,hook:o.beakHook});
 if(o.dish)ex.push({t:'dish',p:[hdR.top[0],hdR.top[1]+.0,0],r:.15*hs});
 if(o.lamp)ex.push({t:'lamp',p:[hdR.top[0]+.1,hdR.top[1]+.04,0],col:o.lamp===1?undefined:o.lamp});
 if(o.crestS)ex.push({t:'spikes',pts:[[hdR.top[0]+.08,hdR.top[1]-.02,0],[hdR.top[0]-.2*hs,hdR.top[1]-.2*hs,0]],n:o.crestN||4,len:.14*o.crestS,col:o.crestCol||ac});
 if(o.tongue)ex.push({t:'tongue',p:hdR.mouth,len:o.tongue===true?.3:o.tongue});
 /* かみの毛 */
 if(o.hair){const hc=o.hairCol||'#1a1418';const hp2=[];const R=hdR.r*hs;
  if(o.hair==='long')hp2.push(E([hp[0]-.1,hp[1]+.05,0],[R*.86,R*.98,R*1.0]),C([hp[0]-.15,hp[1],0],[-.16,Y(shY-.5*ht),0],R*.82,R*.68),E([hp[0]-.1,hp[1]-.22,R*.84],[.055,.34,.06],{m:1}));
  else if(o.hair==='bob')hp2.push(E([hp[0]-.1,hp[1]+.07,0],[R*.86,R*.96,R*1.04]),E([hp[0]-.13,hp[1]-.1,0],[R*.74,R*.78,R*1.08]),E([hp[0]+R*.5,hp[1]+R*.72,0],[R*.4,R*.2,R*.7]));
  else if(o.hair==='top')hp2.push(E([hp[0]-.04,hp[1]+R*.55,0],[R*.8,R*.5,R*.8]),E([hp[0]-.06,hp[1]+R*1.15,0],[.07,.09,.07]));
  else if(o.hair==='wild')hp2.push(E([hp[0]-.12,hp[1]+.1,0],[R*.9,R*.98,R*1.1]),E([hp[0]-.24,hp[1]-.1,0],[R*.66,R*.86,R*.96]));
  else if(o.hair==='side')hp2.push(E([hp[0]-.1,hp[1]+.02,R*.6],[R*.6,R*.7,R*.5],{m:1}));
  else if(o.hair==='cover')hp2.push(E([hp[0],hp[1]+.02,0],[R*1.06,R*1.06,R*1.08]),C([hp[0]+.06,hp[1],0],[.1,Y(shY-.4*ht),0],R*.95,R*.8));
  else hp2.push(E([hp[0]-.05,hp[1]+R*.45,0],[R*.9,R*.62,R*.95]));
  g.push({prims:hp2,mat:{kind:'fur',col:hc,belly:hc},fur:{len:o.hairL||(o.hair==='wild'?.14:.06),layers:7,gravity:o.hair==='long'||o.hair==='cover'?.1:.03}})}
 if(o.beard)g.push({prims:[E([hdR.jaw[0]+.08*hs,hdR.jaw[1]-.02,0],[.1*hs,.14*hs*(o.beardL||1),.13*hs])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.1*(o.beardL||1),layers:7,gravity:.09}});
 if(o.mane)g.push({prims:[E([-.04,Y(shY+.06),0],[.24,.24,.3*bw])],mat:{kind:'fur',col:o.mane,belly:o.mane},fur:{len:.16,layers:8,gravity:.05}});
 /* ふく */
 if(o.robe){const rc=o.robe,W=o.robeW||1;const rf=(o.fur||o.tex==='fur'||o.tex==='feather')?.07:0;/* 毛の ある 体は ふくを 少し 大きく（毛が つき出ない ように） */const rp=[C([0,Y(shY-.1),0],[0,Y(hipY+.05),0],.205*th+rf,.2*th*bw**.3+rf,{k:.06}),C([0,Y(hipY+.1),0],[0,Y(.13),0],.2*th+rf,.33*th*W+rf,{k:.06}),E([0,Y(shY-.06),0],[.17*th+rf,.12+rf,sz*1.08+rf],{k:.08})];
  if(o.sleeve!==0)for(const[S0,e0,h0,mm]of armSeg){const mo=mm?{m:1,k:.05}:{k:.05};const w=[h0[0]-(h0[0]-e0[0])*.22,h0[1]-(h0[1]-e0[1])*.22,h0[2]-(h0[2]-e0[2])*.22];rp.push(C(S0,e0,.1*th**.5+rf,.115*th**.5+rf,mo),C(e0,w,.115*th**.5+rf,.15*th**.5+rf,mo),E([w[0]-.02,w[1]-.14*(o.sleeveL||1),w[2]],[.085,.17*(o.sleeveL||1),.06],mm?{m:1,k:.07}:{k:.07}))}
  g.push({prims:rp,mat:{kind:o.robeKind||'skin',col:rc,belly:o.robe2||dark(rc,.82),b0:.0,b1:.22,pat:o.robePat,pc:o.robePc,ps:o.robePs,pk:o.robePk,paint:o.robePaint}});
  if(!o.float&&!o.nofeet)body.push(E([.13,.045,lz+.02],[.13,.045,.075],{m:1,k:.04}));
  if(o.obi)ex.push({t:'ring',p:[0,Y(hipY+.16),0],r:.2*th,tube:.065,col:o.obi,flat:1,mat:'cloth'});
  if(o.collar)ex.push({t:'vcollar',p:[.19*th,Y(shY-.08),0],s:.2,col:o.collar})}
 if(o.loin)g.push({prims:[C([0,Y(hipY-.02),0],[0,Y(hipY-.24),0],.195*th+.035,.205*th+.06,{k:.03})],mat:{kind:'skin',col:o.loin,belly:o.loin,pat:o.loinPat||'rays',pc:o.loinPc||'#2a1a10',ps:o.loinPs||1}});
 if(o.mino)ex.push({t:'straw',p:[0,Y(shY+.02),0],h:(o.minoH||.75)*ht,r0:.24*th,r1:.5*th,col:o.mino===1?'#c9a85a':o.mino,hood:o.minoHood?[hp[0],hp[1]+hdR.r*hs*.6,hdR.r*hs*1.25]:null});
 if(o.shell)g.push({prims:[E([-.17*th,Y(shY-.24*ht),0],[.13,.3*ht,.23*bw*th**.5],{k:.06})],mat:{kind:'shell',col:o.shell,belly:dark(o.shell,.7),pat:'scutes',pc:dark(o.shell,.55),ps:1.1}});
 if(o.cowl)g.push({prims:[C([hp[0]-.09,hp[1]-.16*hs,0],[hp[0]-.12,hp[1]+.62*hs,0],.36*hs,.03,{k:.04}),E([hp[0]-.12,hp[1]-.1*hs,0],[.16*hs,.3*hs,.4*hs],{k:.05})],mat:{kind:'skin',col:o.cowl,belly:dark(o.cowl,.8)}});
 if(o.tufts)ex.push({t:'cone',p:[hp[0]-.02,hp[1]+hdR.r*hs*.78,hdR.r*hs*.6],len:.2*hs*o.tufts,r:.06*hs,col:o.tuftCol||c,kind:'fur',rx:.5,m:1});
 if(o.cape)ex.push({t:'cape',col:o.cape,top:Y(shY+.02),len:(o.capeL||1.15)*ht,r0:.2*th,sweep:1.5});
 if(o.hat)ex.push({t:'hat',p:[hdR.top[0],hdR.top[1]-.03,0],r:hdR.r*hs*(o.hatR||1.05),col:o.hat===1?'#c9a85a':o.hat,kind:o.hatK||'cone'});
 if(o.wings)ex.push({t:'wing',kind:o.wings,root:[-.14,Y(shY-.06),.1],span:(o.span||(o.wings==='moth'?1.15:1.0)),col:o.wc||dark(c),m:1,col2:o.wc2,dih:o.dih??(o.wings==='moth'?.3:.9)});
 if(o.claws)ex.push({t:'claws',p:[hd[0]+.06,hd[1]-.06,hd[2]],n:3,len:.12*(o.claws===true?1:o.claws),col:'#e9dcc0',m:1,down:pose==='down'});
 if(o.tail==='fork'){body.push(...tube(smooth([[-.14,Y(hipY),0],[-.4,Y(hipY-.2),0],[-.62,Y(hipY-.1),0],[-.7,Y(hipY+.12),0]],5),()=>.035));ex.push({t:'beak',p:[-.7,Y(hipY+.12),0],len:.12,r:.05,col:dark(c,.6),up:1})}
 else if(o.tail){const te=tailOf(body,ex,[-.16*th,Y(hipY+.02)],o.tail,{tl:o.tl||1,tr:o.tr||1,c,tuft:o.tuft})}
 const fur=o.fur??(useM&&!['lizard','croc','frog','snake','dino','dragon'].includes(hk));
 const kind=o.tex==='uscl'?'scale':o.tex||(fur?'fur':o.smooth?'slime':'skin');
 const paint=[...(o.paint||[])];if(o.face)paint.push({c:o.face,p:[hp[0]+T0.sk[0]*.6*hs,hp[1]-.02,0],r:T0.sk[1]*hs*1.05,f:.35});if(o.hands)paint.push({c:o.hands,p:hd,r:.12,m:1,f:.4});if(o.feetC)paint.push({c:o.feetC,y1:.12,f:.04});if(o.chestC)paint.push({c:o.chestC,p:[.2*th,Y(shY-.26*ht),0],r:.25*th+.05,sy:1.35,f:.45});
 g.unshift({prims:body,mat:{kind,col:c,belly:l,spots:!!o.spots,pat:o.pat,pc:o.pc||dark(c,.4),ps:o.ps,pk:o.pk,paint,b0:o.b0,b1:o.b1},fur:kind==='fur'||kind==='feather'?{len:o.fl||.06,layers:o.shag?9:7,gravity:o.shag?.05:.02}:null});
 return{groups:g,eyes,extras:ex,anchors:{top:hdR.top,topR:hdR.r*hs,neck:[0,Y(shY+.04),0],neckR:.13*th**.5,back:[-.2*th,Y(shY-.2),0],h:hdR.top[1]+.05,hand:hd,snout:hdR.snout,hp,hs,shY:Y(shY),hipY:Y(hipY),sz},scale:k,anim:{sway:.03,core:1.2,bob:o.float?.08:0},water:o.wade!=null,waterY:o.wade!=null?o.wade:undefined}}

/* ============ 毛むくじゃらの 大きな 人（ビッグフットの なかま）============
 ht=せ sh=かたはば bl=太さ al=うでの 長さ ll2=足 cone=とんがり頭 mz=はな先 pose=stand|walk|hunch|up|sit|knuckle */
export function ape(o){const s=(o.big?1.15:1)*(o.small?.62:1)*(o.k||1),f=o.f||o.c||'#5a4030',d=o.d||dark(f),face=o.face||'#b08a6a';const g=[],ex=[],eyes=[];
 const pose=o.pose||'stand';const ht=o.ht||1,sh=o.sh||1,bl=o.bl||1,al=o.al||1,L2=(o.ll2||1)*(pose==='crouch'?.6:1);const lean={hunch:.22,knuckle:.42,walk:.1,crouch:.32,run:.34,carry:.08,think:.06}[pose]||0;
 const hipY=.74*L2*ht,chY=hipY+.42*ht,shY=hipY+.74*ht;const lx=lean*.55,zs=.42*sh;
 const body=[E([lx*.6,chY,0],[.44*bl,.48*ht,.4*bl*sh**.5],{k:.22}),E([.04,hipY+.08,0],[.4*bl,.33*ht,.34*bl],{k:.22}),E([lx-.04,shY,zs],[.24,.2,.22],{m:1,k:.16})];
 if(o.belly)body.push(E([.2,hipY+.14,0],[.36*bl*o.belly,.32,.3*bl*o.belly],{k:.2}));
 if(o.hump)body.push(E([lx-.2,shY+.02,0],[.3,.22,.34],{k:.2}));
 /* うで：右（+z）と 左で べつの 形に できる */
 const ar=.15*(o.armR||1),AL=.66*al*ht,hx0=lx+lean*.5+.05;
 const ARM={down:s=>[[lx+.12,shY-AL*.66,s*(zs+.12)],[lx+.2,shY-AL*1.36,s*(zs+.1)]],up:s=>[[lx+.1,shY+AL*.55,s*(zs+.24)],[lx+.2,shY+AL*1.15,s*(zs+.12)]],fwd:s=>[[lx+.34,shY-AL*.28,s*(zs+.08)],[lx+.3+.6*al,shY-AL*.1,s*(zs-.02)]],
  swingF:s=>[[lx+.18,shY-AL*.6,s*(zs+.12)],[lx+.46,shY-AL*1.2,s*(zs+.08)]],swingB:s=>[[lx-.16,shY-AL*.62,s*(zs+.12)],[lx-.34,shY-AL*1.22,s*(zs+.08)]],runF:s=>[[lx+.3,shY-AL*.5,s*(zs+.12)],[lx+.62,shY-AL*.3,s*(zs+.06)]],runB:s=>[[lx-.3,shY-AL*.4,s*(zs+.12)],[lx-.56,shY-AL*.9,s*(zs+.08)]],
  ground:s=>[[lx+.3,shY-AL*.55,s*(zs+.1)],[lx+.5,.14,s*(zs+.08)]],hold:s=>[[lx+.16,shY-AL*.62,s*(zs+.14)],[lx+.5,shY-AL*.72,s*(zs-.1)]],hip:s=>[[lx-.06,shY-AL*.55,s*(zs+.3)],[lx+.1,hipY+.2,s*(zs+.02)]],
  chin:s=>[[lx+.26,shY-AL*.62,s*(zs+.06)],[hx0+.3,shY+.14*ht,s*.14]],shoulder:s=>[[lx+.24,shY-AL*.4,s*(zs+.14)],[lx+.1,shY+.2,s*(zs+.04)]],hang:s=>[[lx+.04,shY+AL*.6,s*(zs+.08)],[lx,shY+AL*1.22,s*(zs-.04)]]};
 const POSE={stand:['down','down'],walk:['swingF','swingB'],hunch:['down','down'],up:['up','up'],sit:['down','down'],knuckle:['ground','ground'],hold:['hold','hold'],hips:['hip','hip'],wave:['up','down'],think:['chin','hip'],point:['fwd','down'],crouch:['ground','ground'],run:['runF','runB'],cheer:['up','hip'],carry:['shoulder','down'],hang:['hang','hang']};
 const[aR,aL]=POSE[pose]||POSE.stand;const armOf=(kind,sg)=>{const S=[lx,shY-.06,sg*zs];const[el,hh]=(ARM[kind]||ARM.down)(sg);body.push(C(S,el,ar,ar*.88),C(el,hh,ar*.88,ar*.75),E([hh[0]+.04,hh[1]-.06,hh[2]],[.15,.16,.12],{k:.1}));return hh};
 const hd=armOf(aR,1),hdL=armOf(aL,-1);
 /* 足 */
 const lr=.2*(o.legR||1),lz=.22*bl**.5,ft=o.foot||1;
 if(pose==='sit'){body.push(C([.1,hipY-.1,lz],[.55,.3,lz+.12],lr,lr*.8,{m:1}),C([.55,.3,lz+.12],[.6,.1,lz+.1],lr*.8,lr*.7,{m:1}),E([.74,.08,lz+.1],[.22*ft,.08,.13*ft],{m:1}))}
 else if(pose==='crouch'){body.push(C([.04,hipY-.04,lz],[.36,hipY*.9,lz+.26],lr,lr*.85,{m:1}),C([.36,hipY*.9,lz+.26],[.14,.12,lz+.24],lr*.85,lr*.7,{m:1}),E([.3,.08,lz+.24],[.26*ft,.09,.14*ft],{m:1,k:.08}))}
 else if(pose==='walk'||pose==='run'){const k=pose==='run'?1.6:1;body.push(C([.04,hipY-.06,lz],[.32*k,hipY*.5,lz+.03],lr,lr*.82),C([.32*k,hipY*.5,lz+.03],[.36*k,.12,lz+.04],lr*.82,lr*.7),E([.36*k+.14,.08,lz+.04],[.26*ft,.09,.14*ft]),C([.04,hipY-.06,-lz],[-.2*k,hipY*.5,-lz-.03],lr,lr*.82),C([-.2*k,hipY*.5,-lz-.03],[-.42*k,pose==='run'?.34:.16,-lz-.04],lr*.82,lr*.7),E([-.42*k+.06,pose==='run'?.3:.09,-lz-.04],[.24*ft,.09,.14*ft]))}
 else body.push(C([.04,hipY-.06,lz],[.1,hipY*.45,lz+.04],lr,lr*.82,{m:1}),C([.1,hipY*.45,lz+.04],[.04,.12,lz+.06],lr*.82,lr*.7,{m:1}),E([.2,.08,lz+.06],[.26*ft,.09,.14*ft],{m:1,k:.08}));
 /* 頭 */
 const hs=o.hs||1,hw=o.hw||1,hpx=lx+lean*.5+.05,hpy=shY+.3*ht*(o.neckL||.82),R=.26*hs;
 body.push(E([hpx,hpy,0],[R*1.05,R*1.08,R*hw]),E([hpx-.06,hpy+R*.5,0],[R*.85,R*.75,R*.82*hw],{k:.12}));
 if(o.cone)body.push(E([hpx-.08,hpy+R*(.95+.25*o.cone),0],[R*.6,R*(.5+.45*o.cone),R*.55],{k:.14}));
 if(o.crest)body.push(E([hpx-.04,hpy+R*1.2,0],[R*.7,R*.3,.05],{k:.08}));
 if(o.earS)body.push(E([hpx-.02,hpy+.02,R*hw*.98],[.05,.09*o.earS,.035],{m:1,k:.04}));
 if(o.gaunt)for(const p of body){if(p.t==='e'){p.r[2]*=.8;p.r[0]*=.86}}
 const mz=o.mz||1,brow=o.brow??.6;
 const fc=[E([hpx+R*.78,hpy+.0,0],[R*.46,R*.64,R*.62*hw]),E([hpx+R*(.92+.2*(mz-1)),hpy-R*.42,0],[R*.46*mz,R*.32,R*.5]),E([hpx+R*(1.2+.3*(mz-1)),hpy-R*.56,0],[R*.3,.012,R*.3],{sub:1,k:.02})];
 if(brow>0)fc.push(E([hpx+R*.98,hpy+R*.3,R*.36],[R*.2,R*.13*brow*1.6,R*.34],{m:1,k:.05}));
 const fur={len:(o.fl||(o.shag?.11:.07))*s**.3,layers:o.shag?10:7,gravity:(o.shag?.06:.02)};
 const paint=[...(o.paint||[])];if(o.chest)paint.push({c:typeof o.chest==='string'?o.chest:light(f,o.chest),p:[lx*.6+.36*bl,chY+.02,0],r:.42*bl,sy:1.25,f:.5});if(o.backC)paint.push({c:o.backC,x1:-.1,y0:hipY,f:.2});if(o.handsC)paint.push({c:o.handsC,p:hd,r:.22,m:1,f:.4});if(o.headC)paint.push({c:o.headC,p:[hpx-.04,hpy+R*.4,0],r:R*1.5,f:.4});if(o.feetC)paint.push({c:o.feetC,y1:.2,f:.06});if(o.stripeC)paint.push({c:o.stripeC,top:1,n0:.2,n1:.9,x1:.0});
 g.push({prims:body,mat:{kind:'fur',col:f,belly:o.l||d,stripes:!!o.stripe,pat:o.pat,pc:o.pc||dark(f,.4),ps:o.ps,pk:o.pk,paint,b0:o.b0,b1:o.b1},fur});
 g.push({prims:fc,mat:{kind:'skin',col:face,belly:face}});
 if(o.fringe)g.push({prims:[E([hpx+R*.5,hpy+R*.62,0],[R*.6,R*.34,R*.82*hw])],mat:{kind:'fur',col:o.fringe===1?f:o.fringe,belly:f},fur:{len:.16,layers:8,gravity:.07}});
 if(o.hair)g.push({prims:[E([hpx-.08,hpy+.04,0],[R*1.1,R*1.15,R*1.15*hw]),C([hpx-.14,hpy,0],[lx-.3,chY+.1,0],R*1.0,R*.9)],mat:{kind:'fur',col:o.hair===1?f:o.hair,belly:o.hair===1?d:o.hair},fur:{len:.2,layers:9,gravity:.1}});
 if(o.beard)g.push({prims:[E([hpx+R*.9,hpy-R*.9,0],[R*.5,R*.55*(o.beardL||1),R*.62*hw])],mat:{kind:'fur',col:o.beard,belly:o.beard},fur:{len:.14*(o.beardL||1),layers:7,gravity:.09}});
 if(o.mane)g.push({prims:[E([lx-.04,shY+.1,0],[.32,.28,.52*sh])],mat:{kind:'fur',col:o.mane,belly:o.mane},fur:{len:.18,layers:8,gravity:.05}});
 if(o.cape)ex.push({t:'cape',col:o.cape,top:shY+.14,len:1.1*ht,r0:.42*bl});
 if(o.leaves)ex.push({t:'tuft',p:[hpx-.02,hpy+R*1.05,0],col:o.leaves===1?'#5aa04a':o.leaves});
 if(o.moss)ex.push({t:'moss',pts:[[lx-.1,shY+.16,zs*.6],[lx-.3,shY,-zs*.3],[hpx-.1,hpy+R,0],[lx-.2,chY+.3,zs*.8]],col:o.moss===1?'#6aa84a':o.moss});
 if(o.snow)ex.push({t:'moss',pts:[[lx-.02,shY+.2,zs],[lx-.02,shY+.2,-zs],[hpx-.06,hpy+R*1.1,0]],col:'#ffffff',snow:1});
 const eyeR=(.036+(o.eyeR||0))*hs;eyes.push({p:[hpx+R*1.12,hpy+R*.12,R*.34*hw],r:eyeR,col:o.eye||'#2a1810',glow:!!o.glow,m:1});
 ex.push({t:'nose',p:[hpx+R*(1.36+.3*(mz-1)),hpy-R*.34,0],r:.03*hs*(o.noseR||1),col:o.noseC});
 if(o.fangs)for(const z of[.06,-.06])ex.push({t:'tooth',p:[hpx+R*(1.26+.3*(mz-1)),hpy-R*.62,z*hs],len:.07*hs*(o.fangs===true?1:o.fangs),col:'#fffdf2'});
 if(o.tusks)horns(ex,'tusk',[hpx+R*1.1,hpy-R*.62],hs*.5,'#fffdf2',{z:.08});
 if(o.horn)horns(ex,o.horn,[hpx-.02,hpy+R*.95],hs*(o.hornS||1.2),o.hornCol||'#e9dcc0',{z:.12,len:o.hornL||1});
 if(o.smell)ex.push({t:'smell'});
 if(o.tail)tailOf(body,ex,[-.34*bl,hipY+.1],o.tail,{tl:o.tl||1,tr:1.3,c:f,tuft:o.tuft});
 if(o.claws)for(const hh of[hd,hdL])ex.push({t:'claws',p:[hh[0]+.1,hh[1]-.18,hh[2]],n:3,len:.16*(o.claws===true?1:o.claws),col:'#e9dcc0',down:hh[1]<shY});
 const spec={groups:g,eyes,extras:ex,anchors:{top:[hpx-.04,hpy+R*(o.cone?1.4+.5*o.cone:1.2),0],topR:R,neck:[lx,shY+.08,0],neckR:.2,back:[lx-.4*bl,chY+.2,0],h:hpy+R*1.3,hand:hd,hp:[hpx,hpy,0],hs,R},lid:face,scale:s,anim:{sway:.02,core:1.4,breathe:.02}};
 if(pose==='hang'){/* えだに ぶらさがる */shift(spec,[0,.5,0]);spec.anchors.hand=[hd[0],hd[1]+.5,hd[2]];spec.anchors.hp=[hpx,hpy+.5,0];spec.anchors.h+=.6;spec.extras.push({t:'limb',pts:[[lx-.2,hd[1]+.62,-1.25],[lx,hd[1]+.66,0],[lx+.1,hd[1]+.6,1.3]],r0:.1,r1:.07,col:'#6b4a2e',mat:'wood'},{t:'tuft',p:[lx,hd[1]+.7,1.1],col:'#3f8a3a',n:4},{t:'tuft',p:[lx-.1,hd[1]+.72,-1.0],col:'#4a9a44',n:4})}
 return spec}
