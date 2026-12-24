{
/* ===================== きほん ===================== */
const $=(s,r=document)=>r.querySelector(s);
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dkey=(t=new Date())=>`${t.getFullYear()}-${t.getMonth()+1}-${t.getDate()}`;
const dnum=k=>{const[a,b,c]=k.split('-').map(Number);return Math.round(new Date(a,b-1,c,12).getTime()/864e5)};
const byId=id=>UMA.find(u=>u.id===id);
/* スーパーでんせつ i番目に 会うのに ひつような でんせつの 数（3・6・9 … 30） */
const SUPN=i=>3*(i+1);
const AR=id=>AREAS.find(a=>a.id===id)||{id,n:'でんせつ'};
const SUB=id=>SUBJ.find(s=>s.id===id);
const isK=c=>/[一-鿿]/.test(c);
const NEED=[40,80,130,170];
const ITN={berry:'木のみ',flower:'お花',star:'星の かけら',fish:'お魚',cucumber:'きゅうり',shell:'貝がら',acorn:'どんぐり',snow:'雪玉',moon:'お月さま'};
const LOOK=['ふつう','にっこり','おめかし','お気に入り','色ちがい','ぼうし','マント','かんむり','キラキラ','ゴールド'];
const TH=[0,4,10,18,28,40,55,72,92,115],MAXH=10;
const SK=[[2,'おうえん','れんぞく 正かいの ボーナスが +2pt'],[3,'ヒント','えらぶ もんだいで、まちがいを 1つ けしてくれる（1回の たんけんで 1回）'],[4,'スタートダッシュ','たんけんの はじめから ゲージが 10pt'],[6,'レアさがし','めずらしい UMAに 会いやすく なる'],[8,'えさ名人','もらえる えさが 1.5ばい'],[10,'でんせつの におい','★★★ いじょうで でんせつの UMAに 会いやすく なる']];
const MAXLV=10;
const ROOMS=[['room','おへや',0],['tent','森の キャンプ',10],['beach','海べ',30],['night','星空',60],['castle','おしろ',0]];
const EFD={hint:'えらぶ もんだいで まちがいを 1つ けす（1回）',hint2:'えらぶ もんだいで まちがいを けす（2回）',wise:'かんがえかた ヒントを 見ても 点が へらない',retry:'まちがえても 1回だけ もう一ど 答えられる',shield:'さいしょの まちがいで れんぞくが とぎれない',start10:'たんけんの はじめから ゲージ +10pt',start20:'たんけんの はじめから ゲージ +20pt',streak:'れんぞく 正かいの ボーナスが +3pt',double:'さいしょの 正かいの 点が 2ばい',rare:'めずらしい UMAに 会いやすく なる',legend:'★★★ いじょうで でんせつの UMAに 会いやすく なる',food:'もらえる えさが 1.5ばい',item:'おみやげが 1こ ふえる',xp:'パートナーの けいけんちが 2ばい',home:'すんでいる エリアで 正かいごとに +5pt',night:'夜の あれち・夜の まち・空で 正かいごとに +4pt'};
const USK={taifu:[['つむじ風','streak'],['空から さがす','rare'],['空の ぬし','home']],tsuchi:[['ジャンプ','double'],['まるのみ','food'],['かくれんぼ','shield']],jacka:[['ぴょんぴょん','streak'],['角の ちえ','wise'],['おみやげ あつめ','item']],jersey:[['よぞらの はね','night'],['ひづめダッシュ','start10'],['こわい 声','retry']],yamapika:[['光る 目','night'],['山の かり','hint'],['しのびあし','shield']],bigfoot:[['大きな 足','rare'],['ちからもち','start20'],['森の ちえ','wise']],dover:[['大きな 頭','hint2'],['オレンジの 光','night'],['ふしぎな 目','wise']],kappa:[['おさらの 水','retry'],['きゅうり 大すき','food'],['すもう','start20']],globster:[['ぶよぶよ','shield'],['はまべの たから','item'],['なぞの 正体','rare']],ogopogo:[['なみのり','retry'],['みずうみの ぬし','home'],['こぶ ジャンプ','double']],serpent:[['大うみへび','start20'],['しおかぜ','xp'],['うずまき','double']],nessie:[['長い 首','rare'],['ネスこの ぬし','home'],['なみのり','retry']],kraken:[['8本の うで','hint2'],['大うず','double'],['しんかいの たから','item']],hibagon:[['山の ちえ','wise'],['かくれんぼ','shield'],['山の ぬし','home']],kesaran:[['しあわせを よぶ','item'],['ふわふわ','retry'],['おしろい','food']],thunder:[['かみなり','double'],['大きな つばさ','xp'],['いなずま','streak']],almas:[['草原の ちえ','wise'],['やせいの 力','start10'],['あしあと名人','rare']],yeti:[['雪の あしあと','rare'],['ふぶき','start20'],['ヒマラヤの ちえ','wise']],ningen:[['こおりの 海','home'],['まっ白な まもり','shield'],['海の なぞ','hint']],skyfish:[['ちょうこうそく','streak'],['見えない 体','shield'],['ざんぞう','hint2']],fresno:[['長い 足','start10'],['夜の さんぽ','night'],['すたすた','xp']],chupa:[['トゲの せなか','shield'],['夜の かり','night'],['大きな 目','hint']],worm:[['すなもぐり','retry'],['でんきビリビリ','double'],['さばくの ぬし','home']],moth:[['赤い 目','night'],['よぞらの はね','xp'],['ふしぎな よげん','wise']],flat:[['スペードの 頭','hint'],['ふしぎな 光','night'],['うちゅうの ちえ','wise']],mbembe:[['でんせつの いぶき','double'],['ジャングルの ぬし','home'],['でんせつを よぶ','legend']]};
/* 3Dの 作りなおしで かたちの しゅるいが かわった UMAは、前と 同じ とくぎを そのまま のこす */
Object.assign(USK,{"seaape":[["のんびり","retry"],["おおぐい","food"],["ずっしり","start20"]],"lizardman":[["光る 目","night"],["ふしぎな ちから","hint"],["なぞの まもり","shield"]],"mbielu":[["のんびり","retry"],["おおぐい","food"],["ずっしり","start20"]],"flysnake":[["空から さがす","rare"],["おいかぜ","xp"],["すばやい","streak"]],"vanmeter":[["光る 目","night"],["ふしぎな ちから","hint"],["なぞの まもり","shield"]]});
const USL=[3,6,9];
const LVT=[0,10,25,45,70,100,140,190,250,320];
const PRAISE=['よく 考えたね！','ていねいに できたね！','がんばったね！','その ちょうし！','れんしゅうの 力だね！','ばっちり！'];
const OSHII=['おしい！','まちがいは のびる チャンス！','だいじょうぶ！ つぎは できるよ'];
/* 「こ」で 数える ものだけ（魚は「ひき」、きゅうりは「本」なので 入れない） */
const CNT=['木のみ','どんぐり','貝がら','星の かけら','まつぼっくり','おにぎり'];
const FRIEND=()=>pick(UMA.filter(u=>u.r===0)).n;
function uskOf(id){if(USK[id])return USK[id];const u=byId(id),tp=u.tp,o=u.o||{},k=UMA.indexOf(u);
 if(u.a==='*')return[['でんせつの いぶき','double'],['たからの 山','item'],['でんせつを よぶ','legend']];
 if(tp==='ape')return k%2?[['森の ちえ','wise'],['ちからもち','start20'],['あしあと名人','rare']]:[['毛ぶかい まもり','shield'],['大また 歩き','start10'],[`${AR(u.a).n.replace('みずうみと ','')}の ぬし`,'home']];
 if(tp==='quad')return['cat','dog','hyena','bull','wolf'].includes(o.head)?[['するどい はな','hint'],['しのびあし','shield'],o.glow?['光る 目','night']:['ダッシュ','start10']]:[['のんびり','retry'],['おおぐい','food'],['ずっしり','start20']];
 if(tp==='lake'||tp==='serp'||tp==='fish')return[['なみのり','retry'],['水しぶき','double'],k%2?['水の そこの たから','item']:['水べの ぬし','home']];
 if(tp==='fly')return[['空から さがす','rare'],['おいかぜ','xp'],o.glow?['夜空の 光','night']:['すばやい','streak']];
 if(tp==='biped')return o.glow?[['光る 目','night'],['ふしぎな ちから','hint'],['なぞの まもり','shield']]:[['ふしぎな ちから','hint'],['かくれんぼ','shield'],['ちえ','wise']];
 if(tp==='turtle')return[['こうらの まもり','shield'],['のんびり','retry'],['長生きの ちえ','wise']];
 if(tp==='croc')return[['大きな 口','double'],['水の かり','hint'],['ぬまの ぬし','home']];
 if(tp==='penguin')return[['大きな 足あと','rare'],['すべりこみ','start10'],['こおりの 海','retry']];
 if(tp==='iceman')return[['こおりの まもり','shield'],['ふしぎな 毛','wise'],['見せもの','item']];
 if(tp==='plant')return[['つるの わな','hint2'],['ねっこの 力','start20'],['花の みつ','food']];
 if(tp==='worm')return[['すなもぐり','retry'],['地めんの ゆれ','double'],['土の 中の たから','item']];
 if(tp==='dino'||tp==='dragon')return[['きょうりゅうの 力','start20'],['大きな きば','double'],['ジャングルの ぬし','home']];
 if(tp==='spider'||tp==='centipede'||tp==='bug')return[['すばやい 足','streak'],['かくれんぼ','shield'],['夜の かり','night']];
 if(['umbrella','lantern','wall','cloth','wheel','flame','orbs','spirit','skeleton','amabie'].includes(tp))return[['おどろかす','double'],['ふしぎな 力','hint'],k%2?['夜の あかり','night']:['おまもり','shield']];
 if(['mer','frog','octopus','blob','jelly'].includes(tp))return[['なみのり','retry'],['ぷかぷか','shield'],['水の そこの たから','item']];
 if(tp==='glider')return[['空から さがす','rare'],['おいかぜ','xp'],['夜空の 光','night']];
 return[['ふしぎな 力','hint'],['かくれんぼ','shield'],['ちえ','wise']]}

/* ===================== セーブ ===================== */
const KEY='uma-tanken-v3';
const fresh=()=>({v:3,food:12,cap:{tsuchi:1},f:{tsuchi:0},look:{},partner:'tsuchi',area:'mori',subj:'keisan',diff:0,runs:0,seen:{},ng:[],st:{days:[],run:0,tot:0},sc:{},pb:{},hist:{},px:{},items:{},nick:{},fed:{},fedN:{},cnt:{},kdOk:{},el:{},st2:{},drl:{d:'',n:0,tot:0},req:null,reqN:0,pat:{d:'',n:0},room:'room',inp:'pen',esc:null,ms:null,kd:0,log:[],rl:[],badges:{},snd:true,pin:null,perfects:0,revOk:0,allDays:0,recent:{},q3d:'auto',created:Date.now()});
let S=null;
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
 if(!S){/* 前の バージョンから ひきつぐ */
  let old=null;try{old=JSON.parse(localStorage.getItem('uma-tanken-v1')||'null')}catch(e){}
  if(old&&old.cap){S=Object.assign(fresh(),old);S.v=3}
  else{let v2=null;try{v2=JSON.parse(localStorage.getItem('uma-tanken-v2')||'null')}catch(e){}
   S=fresh();if(v2){S.food=Math.max(12,Math.floor((v2.pts||0)/2));for(const id in(v2.found||{})){if(byId(id)){S.cap[id]=v2.found[id];S.f[id]=S.f[id]||0}}if(Array.isArray(v2.stamps)){S.st.days=v2.stamps.map(k=>k.replace(/-0(\d)/g,'-$1'));S.st.tot=S.st.days.length}if(Array.isArray(v2.nig))S.ng=v2.nig.filter(n=>n&&n.q&&SUB(n.s)).map(n=>({s:n.s,d:1,due:0,q:n.q}));if(v2.sel){S.subj=SUB(v2.sel.subj)?v2.sel.subj:'keisan';S.area=AR(v2.sel.area).n?v2.sel.area:'mori';S.diff=v2.sel.diff||0}if(v2.sound===false)S.snd=false}}}
 migrate()}
function migrate(){const F=fresh();for(const k in F)if(S[k]==null)S[k]=F[k];dkInit();
 /* v1（前の ゲーム）からの ひきつぎ：教科の 名前が かわった */
 const SMAP={kaku:'kaki',tani:'sansu2',yoru:'are',jungle:'mitsu'};const remapKeys=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){let nk=k;for(const ok in SMAP){if(k===ok)nk=SMAP[ok];else if(k.startsWith(ok)&&/^[\d:]/.test(k.slice(ok.length)))nk=SMAP[ok]+k.slice(ok.length)}if(nk!==k){if(o[nk]==null)o[nk]=o[k];else if(typeof o[k]==='number')o[nk]+=o[k];delete o[k]}}};
 if(SMAP[S.subj])S.subj=SMAP[S.subj];if(SMAP[S.area])S.area=SMAP[S.area];if(S.seen&&typeof S.seen==='object')for(const k in S.seen)if(!Array.isArray(S.seen[k]))delete S.seen[k];remapKeys(S.sc);remapKeys(S.pb);remapKeys(S.hist);remapKeys(S.recent);remapKeys(S.seen);
 if(Array.isArray(S.ng))S.ng=S.ng.filter(n=>n&&n.q&&typeof n.q==='object').map(n=>{if(SMAP[n.s])n.s=SMAP[n.s];return n}).filter(n=>SUB(n.s)&&(n.q.type!=='wr'||(typeof REF!=='undefined'&&REF[n.q.ch])));
 if(S.ms&&(!S.ms.bonus||!Array.isArray(S.ms.list)))S.ms=null;if(S.esc&&(!S.esc.id||!byId(S.esc.id)))S.esc=null;
 if(S.lv&&typeof S.lv==='object'){for(const id in S.lv){const o=S.lv[id]||{};if(!S.px[id])S.px[id]=Math.max(0,Math.round(((o.lv||1)-1)*((o.lv||1))*2.5+(o.xp||0)))}delete S.lv}
 if(!S.cap[S.partner])S.partner=Object.keys(S.cap)[0]||'tsuchi';if(!S.cap[S.partner]){S.cap.tsuchi=1;S.partner='tsuchi'}
 for(const id in S.cap)if(S.f[id]==null)S.f[id]=0;
 if(!SUB(S.subj))S.subj='keisan';if(!AREAS.some(a=>a.id===S.area))S.area='mori';if(!(S.diff>=0&&S.diff<DIFF.length))S.diff=0;
 if(S.area==='yoru')S.area='are';if(S.area==='jungle')S.area='mitsu';if(!AREAS.some(a=>a.id===S.area))S.area='mori';
 if(S.room==='castle'&&!Object.keys(S.cap).some(k=>heart(k)>=MAXH))S.room='room';
 if(!S.cnt||typeof S.cnt!=='object')S.cnt={};if(!S.el||typeof S.el!=='object')S.el={};if(!S.kdOk||typeof S.kdOk!=='object')S.kdOk={};if(!Array.isArray(S.ng))S.ng=[];if(!S.inp)S.inp=Math.min(screen.width,screen.height)>=700?'pen':'key';
 S.ng=S.ng.filter(x=>x&&x.q&&SUB(x.s));}
const save=()=>{if(saveT){clearTimeout(saveT);saveT=null}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* 少し あとで 保存（もんだいに 答えた しゅん間の 反応を おそく しない）。画面を はなれる ときは すぐ 保存 */
let saveT=null;const saveSoon=()=>{if(!saveT)saveT=setTimeout(()=>{saveT=null;save()},400)};
/* セーブデータを 消されにくく する おねがい（Safariは 7日 つかわないと サイトの データを 消す ことが ある。ホーム画面に 追加した ときは 消されない） */
try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(p=>{if(!p&&navigator.storage.persist)return navigator.storage.persist()}).catch(()=>{})}catch(e){}
const saveFlush=()=>{if(saveT)save()};addEventListener('pagehide',saveFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveFlush()});

/* ===================== なつき<ruby>度<rt>ど</rt></ruby>・Lv・わざ ===================== */
/* つかまえる 目ひょう：むずかしさ ごとに「何もん 正かい すれば いいか」で きめる（れんぞく ボーナスが あれば もっと 早く とどく）
   ★ ふつう3もん・めずらしい4もん・とてもめずらしい5もん ／ ★★ 3・4・5 ／ ★★★ 2・3・4・でんせつ5 ／ ★★★★ 2・3・4・でんせつ4・スーパーでんせつ5 */
const NEEDK=[[3,4,5,5,5],[3,4,5,5,5],[2,3,4,5,5],[2,3,4,4,5]];const NEED5=[40,80,130,170,200];
const need=(u,d=S.diff)=>NEEDK[d]?NEEDK[d][u.r]*DIFF[d].p:NEED5[u.r];
const heart=id=>TH.filter(t=>(S.f[id]||0)>=t).length;
const pBonus=()=>heart(S.partner)+(heart(S.partner)>=MAXH?5:0);
const lookOf=id=>Math.min(S.look[id]??9,heart(id)-1);
const pxT=n=>Math.round(2.5*n*(n+1));
const plv=id=>{const x=S.px[id]||0;let l=1;while(l<MAXLV&&x>=pxT(l))l++;return l};
const pxRange=l=>[l>1?pxT(l-1):0,pxT(l)];
function giveX(id,n){const b=plv(id);S.px[id]=(S.px[id]||0)+n;const a=plv(id);return a>b?a:0}
/* えさ：なつき度が 上がるほど、ハート1つ分に ひつような えさが ふえる（♥0→2こ、♥1→4こ … ♥9→20こ）。マックス後は Lvで ふえる（6＋Lv×2）。1日に あげられるのは 5回分 */
const feedCost=id=>heart(id)>=MAXH?6+2*plv(id):2+2*heart(id);
const FEEDTIMES=5;const fedN=id=>{const o=S.fedN&&S.fedN[id];return o&&o.d===dkey()?o.n:0};const feedCapOf=id=>feedCost(id)*FEEDTIMES;const feedLeft=id=>Math.max(0,feedCapOf(id)-fedN(id));function addFed(id,n){if(!S.fedN)S.fedN={};const o=S.fedN[id];S.fedN[id]=o&&o.d===dkey()?{d:o.d,n:o.n+n}:{d:dkey(),n}}
function giveF(id,n){const before=heart(id);S.f[id]=Math.min(TH[MAXH-1],(S.f[id]||0)+n);const after=heart(id);if(after>before){S.look[id]=after-1;const u=byId(id);S.items[u.it]=(S.items[u.it]||0)+1;return after-1}return -1}
/* ===== そだてる：ステータス・すきな きょうか・おねがい・とっくん ===== */
const STN=[['p','ちから','💪','#ff8a5c','算数の 正かいで そだつ。正かいの 点が ふえる'],['w','かしこさ','📖','#7aa8ff','国語・ちしきの 正かいで そだつ。ヒントが ふえる'],['e','げんき','⚡','#ffd23f','えさ・なでる・ぜんもん正かいで そだつ。めずらしい UMAに 会いやすく なる']];
const STMAX=100;
const statOf=(id,k)=>Math.min(STMAX,(S.st2[id]&&S.st2[id][k])||0);
const statLv=v=>Math.min(10,Math.floor(v/10)+1);
function addStat(id,k,n){if(!n)return 0;S.st2[id]=S.st2[id]||{p:0,w:0,e:0};const b=statLv(S.st2[id][k]||0);S.st2[id][k]=Math.min(STMAX,(S.st2[id][k]||0)+n);const a=statLv(S.st2[id][k]);return a>b?a:0}
const MATHS=['keisan','kuku','hissan','bun','tokei','sansu2'];
const favOf=id=>{const L=SUBJ.filter(x=>x.id!=='umaq');let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return L[h%L.length].id};
/* きょうの おねがい：パートナーが 行きたい きょうか（1日 1つ） */
function reqSync(){const t=dkey();if(!S.req||S.req.d!==t){const fav=favOf(S.partner);const pool=SUBJ.filter(x=>x.id!=='umaq').map(x=>x.id);const subj=Math.random()<.4?fav:pick(pool);S.req={d:t,subj,done:0,pid:S.partner}}return S.req}
/* とっくん：1日 DRILLCAP 回 まで */
const DRILLCAP=3;
function drillSync(){const t=dkey();if(!S.drl||S.drl.d!==t)S.drl={d:t,n:0,tot:(S.drl&&S.drl.tot)||0}}
const drillLeft=()=>{drillSync();return Math.max(0,DRILLCAP-S.drl.n)};
/* ごきげん：えさ・なでる・とっくん で きまる */
function moodOf(id){const fed=S.fed[id]===dkey(),pats=S.pat.d===dkey()?S.pat.n:0;drillSync();const dr=S.drl.n;const sc=(fed?1:0)+(pats>=3?1:0)+(dr>=1?1:0);return[['おなか ぺこぺこ','#d9681f','😣'],['ごきげん','#3fb950','🙂'],['るんるん','#2a95c4','😊'],['大まんぞく','#ff6fae','🤩']][sc]}
function effOf(){const id=S.partner,E={hint:0,wise:0,retry:0,shield:0,start:0,streak:0,double:0,rare:0,legend:0,food:0,item:0,xp:0,home:'',night:0,names:[],stat:0,food2:0},pl=plv(id),h=heart(id);
 /* ステータスの 力 */{const lp=statLv(statOf(id,'p')),lw=statLv(statOf(id,'w')),le=statLv(statOf(id,'e'));E.stat=Math.floor(lp/2);if(lw>=3)E.hint+=1;if(lw>=6)E.wise=1;if(lw>=9)E.hint+=1;E.rare+=le;if(moodOf(id)[0]==='大まんぞく')E.food2=2}
 if(pl>=2)E.streak+=2;if(pl>=3)E.hint+=1;if(pl>=4)E.start+=10;if(pl>=6)E.rare+=10;if(pl>=8)E.food=1;if(pl>=10)E.legend+=.06;
 uskOf(id).forEach(([n,k],i)=>{if(h<USL[i])return;E.names.push(n);if(k==='hint')E.hint+=1;else if(k==='hint2')E.hint+=2;else if(k==='start10')E.start+=10;else if(k==='start20')E.start+=20;else if(k==='streak')E.streak+=3;else if(k==='rare')E.rare+=10;else if(k==='legend')E.legend+=.06;else if(k==='home')E.home=byId(id).a;else E[k]=(E[k]||0)+1});return E}
const lvOf=k=>LVT.filter(t=>(S.sc[k]||0)>=t).length;
const lvFrac=k=>{const l=lvOf(k);if(l>=LVT.length)return 1;return((S.sc[k]||0)-LVT[l-1])/(LVT[l]-LVT[l-1])};
const rankOf=()=>{const tot=Object.values(S.sc).reduce((a,b)=>a+b,0);let r=RANKS[0],nx=null;for(const x of RANKS){if(tot>=x[0])r=x;else{nx=x;break}}return{r,nx,tot}};

/* ===================== まいにち・ミッション ===================== */
let homeMsg='',noteMsg='';
function dcSync(){const t=dkey();if(!S.dc||S.dc.d!==t)S.dc={d:t,n:{}}}
function dcLeft(sj,d){dcSync();return Math.max(0,dcapOf(d)-(S.dc.n[sj+d]||0))}
function dcLeftSubj(sj){return DIFF.reduce((a,_,i)=>a+dcLeft(sj,i),0)}
function dcUse(sj,d){dcSync();S.dc.n[sj+d]=(S.dc.n[sj+d]||0)+1}
const mNew=(k,g,v)=>{const m={k,g,n:0,ok:false};if(v!==undefined)m.v=v;return m};
/* 月曜日 はじまりの 週の 番ごう */
const wkey=()=>{const d=new Date();return dnum(dkey(d))-(d.getDay()+6)%7};
function ensureDay(){const t=dkey();dcSync();
 if(!S.wk||S.wk.w!==wkey()||!Array.isArray(S.wk.list))S.wk={w:wkey(),all:false,list:WPOOL.map(g=>{const c=pick(g);return mNew(c[0],c[1],c[2])})};
 if(S.ms&&S.ms.d===t)return;
 /* おかえり：3日 いじょう あいた ときは、せめずに むかえる（えさを 5こ） */
 {const ds=(S.st&&S.st.days)||[];const last=ds.length?Math.max(...ds.map(dnum)):0,gap=last?dnum(t)-last:0;if(gap>=3&&S.wb!==t){S.wb=t;S.food+=5;cnt('wb');homeMsg=`おかえり！ ${gap}日ぶりだね。まってたよ。えさを 5こ とって おいたよ`}}
 const sj=()=>pick(SUBJ.filter(s=>s.id!=='hissan'&&s.id!=='bun'&&s.id!=='umaq')).id,left=UMA.some(u=>u.r<3&&!S.cap[u.id]);
 /* 日がわり：べんきょう・たんけん・そだてる から 1つずつ */
 const A=pick([['streak',3],['streak',5],['cor',10],['subj',3,sj()],['perfect',1]]);
 const Bq=pick([['subj2',2],['area2',2],['star',1],['catch',1],...(left?[['newuma',1]]:[])]);
 const C=pick([['feed',1],['pat',1],['drill',1],['req',1],...(S.ng.length?[['rv',1],['rv',1]]:[])]);
 /* きほん 3つ（たんけん・ひっ算・文しょうだい）＋ 日がわり 2つ（べんきょう か たんけん／そだてる） */
 const list=[mNew('round',2),mNew('hissan',3),mNew('subj',3,'bun'),mNew(...pick([A,Bq])),mNew(...C)];
 /* ボーナス：少し むずかしめ。上と 同じ ものは えらばない */
 const used=new Set(list.map(m=>m.k));const bp=[['perfect',1],['hard',1],['sup',1],['cor',15],['streak',7],['catch',2],['subj2',3],['subj',5,sj()],...(S.ng.length>=2?[['rv',2]]:[])].filter(c=>!used.has(c[0]));
 S.ms={d:t,all:false,list,bonus:mNew(...pick(bp))}}
const mText=m=>MDEF[m.k]?MDEF[m.k].t(m):m.k;
let gains=[];
/* ミッションの お知らせ：たんけん中は けっかの 画面に、それ いがいは 小さな お知らせで */
let mNoteQ=[],mNoteT=null;
function mNote(t,r){if(typeof B!=='undefined'&&B)gains.push(['msn',t,r]);else{mNoteQ.push(`${t}（${r}）`);clearTimeout(mNoteT);mNoteT=setTimeout(()=>{if(typeof toast==='function')toast(mNoteQ.join('\n'),2400+mNoteQ.length*1100);mNoteQ=[]},60)}setTimeout(()=>beep('mission'),500)}
function mUp(k,val,max){if(!S.ms)return;
 const one=(m,kind)=>{if(m.ok)return;let hit=m.k===k;if(k==='subjok')hit=m.k==='cor'||(m.k==='hissan'&&S.subj==='hissan')||(m.k==='subj'&&m.v===S.subj);if(!hit)return;
  if(MDEF[m.k]&&MDEF[m.k].set){m.s=m.s||[];if(!m.s.includes(val))m.s.push(val);m.n=m.s.length}else m.n=max?Math.max(m.n,val):m.n+val;
  if(m.n>=m.g){m.n=m.g;m.ok=true;const fd=kind==='w'?8:3;S.food+=fd;cnt('msn');if(kind==='b')cnt('bonus');mNote(`${kind==='w'?'今週の チャレンジ':'ミッション'} クリア！ ${mText(m)}`,`えさ +${fd}`)}};
 S.ms.list.forEach(m=>one(m,'d'));one(S.ms.bonus,'b');if(S.wk)S.wk.list.forEach(m=>one(m,'w'));
 if(!S.ms.all&&S.ms.list.every(m=>m.ok)){S.ms.all=true;S.food+=5;S.allDays=(S.allDays||0)+1;mNote('きょうの ミッション ぜんぶ クリア！','えさ +5');mUp('msall',1)}
 if(S.wk&&!S.wk.all&&S.wk.list.every(m=>m.ok)){S.wk.all=true;S.food+=15;cnt('wkall');const it=pick(Object.keys(ITN));S.items[it]=(S.items[it]||0)+1;mNote('今週の チャレンジ ぜんぶ クリア！',`えさ +15・${ITN[it]}`)}}
function stampToday(){const t=dkey();if(S.st.days.includes(t))return;const last=S.st.days[S.st.days.length-1];
 S.st.run=last&&dnum(t)-dnum(last)===1?S.st.run+1:1;S.st.days.push(t);S.st.days=S.st.days.slice(-60);S.st.tot=(S.st.tot||0)+1;mUp('stamp',1);
 S.food+=3;gains.unshift(['stp',`きょうの スタンプ ゲット！${S.st.run>=2?` ${S.st.run}日 れんぞく！`:''}`,'えさ +3']);
 if([3,7,14,21,30,50,100].includes(S.st.tot)){S.food+=10;gains.push(['stp',`スタンプ ${S.st.tot}こ きねん！`,'えさ +10'])}}
function runNow(){const d=S.st.days,last=d[d.length-1];if(!last)return 0;const g=dnum(dkey())-dnum(last);return g<=1?S.st.run:0}
/* バッジ */
function badgeStats(){const foundN=Object.keys(S.cap).filter(k=>byId(k)).length;const areaDone={};for(const a of AREAS){const L=UMA.filter(u=>u.a===a.id);areaDone[a.id]=L.every(u=>S.cap[u.id])}
 const okBy=Object.assign({},S.sc);const okAll=Object.values(S.sc).reduce((a,b)=>a+b,0);const c=S.cnt||{};const caps=Object.keys(S.cap).filter(k=>byId(k));
 const _kz=Object.values(S.kz||{}),_kq=S.kq||{};
 return{kzR:_kz.filter(v=>v&3).length,kzW:_kz.filter(v=>v&4).length,danM:[1,2,3,4,5,6,7,8,9].filter(a=>dkLv(_kq[a])===3).length,foundN,cap:S.cap,rareN:UMA.filter(u=>u.r===2&&S.cap[u.id]).length,legendN:UMA.filter(u=>u.r===3&&S.cap[u.id]).length,superN:UMA.filter(u=>u.r===4&&S.cap[u.id]).length,drills:(S.drl&&S.drl.tot)||0,statP:Math.max(0,...Object.values(S.st2||{}).map(o=>statLv(o.p||0))),statW:Math.max(0,...Object.values(S.st2||{}).map(o=>statLv(o.w||0))),reqs:S.reqN||0,areaDone,areaDoneN:Object.values(areaDone).filter(Boolean).length,trips:S.runs||0,hard:c.hard||0,bunSup:c.bunsup||0,superRuns:c.sup||0,superPf:c.suppf||0,r0N:UMA.filter(u=>u.r===0&&S.cap[u.id]).length,r1N:UMA.filter(u=>u.r===1&&S.cap[u.id]).length,capTot:caps.reduce((a,id)=>a+(+S.cap[id]||0),0),areaV:Object.keys(S.av||{}).filter(k=>AREAS.some(a=>a.id===k)).length,supSub:Object.keys(S.supSub||{}).filter(k=>SUBJ.some(x=>x.id===k)).length,pen:c.pen||0,msn:c.msn||0,wkAll:c.wkall||0,day5:c.day5||0,day10:c.day10||0,recap:c.recap||0,
  bestStreak:S.bestStreak||0,perfects:S.perfects||0,revOk:S.revOk||0,okBy,okAll,kukuDan:Object.keys(S.kdOk||{}).length,subj10:SUBJ.filter(x=>(S.sc[x.id]||0)>=10).length,think:c.think||0,say:c.say||0,
  stampRun:Math.max(S.st.run||0,S.bestRun||0),stampTot:S.st.tot||0,allDays:S.allDays||0,bonus:c.bonus||0,
  heartMax:caps.filter(id=>heart(id)>=MAXH).length,lv5:caps.filter(id=>plv(id)>=5).length,lv10:caps.filter(id=>plv(id)>=10).length,feed:c.feed||0,pat:c.pat||0,give:c.give||0,nickN:Object.keys(S.nick||{}).filter(k=>S.nick[k]).length,castle:caps.some(id=>heart(id)>=MAXH)?1:0,lookN:c.look||0,det:c.det||0,
  morning:c.morning||0,night:c.night||0,weekend:c.weekend||0,nightArea:c.nightArea||0,tsuchiMax:heart('tsuchi')>=MAXH?1:0,japanN:JPN.filter(id=>S.cap[id]).length,yokaiN:YOKAI.filter(id=>S.cap[id]).length,items:c.items||0,kuku9:c.kuku9||0,badgeN:Object.keys(S.badges||{}).length,el:S.el||{},elN:Object.keys(S.el||{}).filter(k=>EBY[k]).length}}
function checkBadges(){const st=badgeStats();const got=[];for(const b of BADGES){if(S.badges[b.id])continue;try{if(b.v(st)){S.badges[b.id]=dkey();const tier=BTIER[b.t]||BTIER[1];S.food+=tier[1];let r=`えさ +${tier[1]}`;if(b.t>=3){const k=pick(Object.keys(ITN));S.items[k]=(S.items[k]||0)+1;r+=`・${ITN[k]}`}b.reward=r;got.push(b);gains.push(['bdg',`${tier[0]}バッジ「${b.n}」を 手に 入れた！`,r])}}catch(e){}}return got}
const cnt=(k,n=1)=>{if(!S.cnt)S.cnt={};S.cnt[k]=(S.cnt[k]||0)+n};
/* ===== できた！ノート：九九の だん・かん字の「できた」を ずっと おぼえて おく（答えの きろく log は 900こで 古い ものが 消えるので、べつに もつ） =====
   S.kq[だん]=[正かい, 回数, じゅんばんの れんしゅうで 正かいした 数]（さいきんの 分を おもく 見る） ／ S.kz[字]=1:読めた 2:えらべた 4:書けた（たし合わせ）
   九九の ★（1のだんから じゅんばんに 出る）は「れんしゅう」。マスターは、ばらばらの じゅんばん（★★ いじょう）で 8もん いじょう・9わり 正かいの とき */
const KZB={yomi:1,kaki:2,wr:4};
const dkLv=r=>!r||!(r[1]||r[2])?0:r[1]>=8&&r[0]/r[1]>=.9?3:(r[1]>=5&&r[0]/r[1]>=.7)||(r[2]||0)>=9?2:1;
const dkAdd=(r,ok,seq)=>{if(seq){if(ok)r[2]=(r[2]||0)+1;return r}r[0]+=ok?1:0;r[1]++;if(r[1]>12){r[0]=Math.round(r[0]*80)/100;r[1]=Math.round(r[1]*80)/100}return r};
function dkNote(q,ok){const m=q&&q.m;if(!m)return;
 if(m.op==='x'&&m.a>=1&&m.a<=9){S.kq=S.kq||{};const r=S.kq[m.a]||[0,0,0],b=dkLv(r);dkAdd(r,ok,S.subj==='kuku'&&S.diff===0);S.kq[m.a]=r;if(dkLv(r)===3&&b<3){if(B)(B.dk=B.dk||[]).push(m.a);const nw=S.dkn=S.dkn||{};(nw.d=nw.d||[]).push(m.a)}}
 if(ok&&KZB[m.op]&&m.w&&[...m.w].length===1&&STROKES[m.w]){S.kz=S.kz||{};const o=S.kz[m.w]||0,n=o|KZB[m.op];if(n!==o){S.kz[m.w]=n;if(B)(B.dkk=B.dkk||[]).push(m.w);const nw=S.dkn=S.dkn||{};nw.k=nw.k||[];if(!nw.k.includes(m.w))nw.k.push(m.w)}}}
/* 前から あそんで いる 人：のこって いる きろくから 作る（1回だけ） */
function dkInit(){if(S.kz&&S.kq)return;S.kz=S.kz||{};S.kq=S.kq||{};for(const e of S.log||[]){if(e.s==='kuku'&&e.m>=1&&e.m<=9){S.kq[e.m]=dkAdd(S.kq[e.m]||[0,0,0],!!e.o,e.d===0)}
  else if((e.s==='kanji'||e.s==='kaki')&&e.o&&e.k){const c=e.k[0],w=[...e.k][1],bit=c==='y'?1:c==='k'?2:c==='w'?4:0;if(bit&&w&&STROKES[w])S.kz[w]=(S.kz[w]||0)|bit}}}
/* 今週・先週の まとめ（月曜 はじまり） */
function weekSum(off=0){const now=new Date(),wd=(now.getDay()+6)%7,d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()-wd-7*off).getTime(),d1=d0+7*864e5;const L=(S.log||[]).filter(e=>e.t>=d0&&e.t<d1),R=(S.rl||[]).filter(e=>e.t>=d0&&e.t<d1);
 return{ok:L.filter(e=>e.o).length,n:L.length,days:new Set(L.map(e=>dkey(new Date(e.t)))).size,got:R.filter(e=>e.g).length,runs:R.length}}
/* きょうかごとの のび：さいきんの 20もんと、その 前の 20もんの 正かいの わりあいを くらべる */
function growList(){const out=[];for(const s of SUBJ){if(s.id==='umaq')continue;const e=(S.log||[]).filter(x=>x.s===s.id);if(e.length<24)continue;const a=e.slice(-20),b=e.slice(-40,-20);if(b.length<8)continue;const pa=a.filter(x=>x.o).length/a.length,pb=b.filter(x=>x.o).length/b.length;if(pa-pb>=.1)out.push({s,pa:Math.round(pa*100),pb:Math.round(pb*100)})}return out.sort((x,y)=>(y.pa-y.pb)-(x.pa-x.pb))}
/* たんけん中 いがい（そだてる など）で バッジを とったら、すぐ 見せる */
let badgeQ=[];
function showBadges(bd,back){if(!bd.length)return;badgeQ.push(...bd.slice(1));over={k:'badge',b:bd[0],back:back||null};render();beep('badge')}
function badgeTick(){const bd=checkBadges();if(!bd.length)return;gains=[];save();setTimeout(()=>showBadges(bd),250)}

/* ===================== 音 ===================== */

let AC=null,BUS=null;
/* iPad：消音モードでも 鳴るように「再生」あつかいにする＋さいしょの タッチで 音の 回路を ひらく */
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
let SIL=null;
function acNew(){try{if(AC&&AC.state==='closed'){AC=null;BUS=null}if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();BUS=null;AC.onstatechange=()=>{}}return AC}catch(_){return null}}
function acWake(){const a=acNew();if(!a)return null;if(a.state!=='running'){try{const p=a.resume();if(p&&p.catch)p.catch(()=>{})}catch(_){}}return a}
function acUnlock(){if(!S||!S.snd)return;const a=acWake();if(!a)return;try{const b=a.createBuffer(1,1,22050),n=a.createBufferSource();n.buffer=b;n.connect(a.destination);n.start(0)}catch(_){}
 try{if(!SIL){SIL=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=');SIL.setAttribute('playsinline','');SIL.loop=false;SIL.volume=0}const p=SIL.play();if(p&&p.catch)p.catch(()=>{})}catch(_){}}
['pointerdown','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,acUnlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')acWake()});
window.addEventListener('pageshow',()=>{if(AC&&AC.state!=='running')acWake()});
function acx(){if(!S.snd)return null;const a=acWake();if(!a)return null;try{if(!BUS)makeBus(a);return a}catch(_){return null}}
/* =====================================================================
   音：ぜんぶ その場で 作る（ファイルは つかわない）。
   ・出口：リバーブ（さいしょの はね返り＋だんだん こもる ひびき）→ リミッター → 音量。
   ・iPadの 小さい スピーカーは 200Hzより 下が ほとんど 出ないので、ひくい 音には かならず 中くらいの 高さの 音を 重ねる。
   ・大きさは 4だんかい：そうさ音（小）＜ 正かい・まちがい ＜ ごほうび ＜ とくべつな 場面。SFXTR／CRYTR の 数字で そろえる（はかって 決めた）。
   ・音の 高さは ハ長調（ド レ ミ ソ ラ）に そろえる。正かいは「ピンポン」（ミ→ド）。れんぞく 正かいで 高く なる。
   ===================================================================== */
function makeBus(a){const lim=a.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.16;const master=a.createGain();master.gain.value=.8;const dry=a.createGain();dry.gain.value=1;const wet=a.createGain();wet.gain.value=.2;
 const conv=a.createConvolver();const sr=a.sampleRate,len=Math.floor(sr*1.15),ir=a.createBuffer(2,len,sr);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/len,w=Math.random()*2-1;lp+=(w-lp)*(.85-.7*t);d[i]=lp*Math.pow(1-t,3)*(.6+.4*Math.min(1,t*30))}
  for(const[ms,g]of c?[[11,.55],[23,.4],[37,.28],[53,.2]]:[[13,.55],[19,.42],[31,.3],[47,.2]]){const i=Math.floor(ms/1000*sr);if(i<len)d[i]+=g}}
 conv.buffer=ir;const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=220;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5600;
 dry.connect(lim);wet.connect(hp).connect(lp).connect(conv).connect(lim);lim.connect(master).connect(a.destination);
 BUS={dry,wet,in:(n,rv=1,pan=0)=>{let x=n;if(pan&&a.createStereoPanner){const pn=a.createStereoPanner();pn.pan.value=pan;x=n.connect(pn)}x.connect(dry);if(rv>0){const g=a.createGain();g.gain.value=rv;x.connect(g).connect(wet)}}}}
let PITCH=1,TRIM=1;
function env(a,g,t,d,o){const v=Math.max(.0002,(o.v||.16)*TRIM),atk=o.atk||.01,rel=o.rel||d;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+atk);if(o.hold)g.gain.setValueAtTime(v,t+atk+o.hold);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(atk+.01,rel))}
/* ふつうの 音（サイン・三角・のこぎり）。to＝高さを すべらせる、lp＝こもらせる、vib＝ふるわせる、detune＝2つ 重ねて 厚く */
function tone(f,d,o={}){const a=acx();if(!a)return;f*=PITCH;if(o.to)o={...o,to:o.to*PITCH};const t=a.currentTime+(o.at||0),os=a.createOscillator(),g=a.createGain();os.type=o.w||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);if(o.vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.vib;lg.gain.value=f*(o.vibd||.03);l.connect(lg).connect(os.frequency);l.start(t);l.stop(t+d+.05)}
 env(a,g,t,d,o);let last=os.connect(g);if(o.lp){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;last=last.connect(fl)}BUS.in(last,o.rv??1,o.pan||0);os.start(t);os.stop(t+d+.05);if(o.detune){const o2=a.createOscillator(),g2=a.createGain();o2.type=os.type;o2.frequency.setValueAtTime(f*1.005,t);if(o.to)o2.frequency.exponentialRampToValueAtTime(o.to*1.005,t+d);o2.detune.value=o.detune;env(a,g2,t,d,{...o,v:(o.v||.16)*.5});let l2=o2.connect(g2);if(o.lp){const f2=a.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o.lp;l2=l2.connect(f2)}BUS.in(l2,o.rv??1,-(o.pan||0));o2.start(t);o2.stop(t+d+.05)}}
/* ベル（FM）：てっきん・チャイムの ような すんだ 音 */
function bell(f,d,o={}){const a=acx();if(!a)return;const t=a.currentTime+(o.at||0),car=a.createOscillator(),mod=a.createOscillator(),mg=a.createGain(),g=a.createGain();car.frequency.value=f;mod.frequency.value=f*(o.ratio||2.01);mg.gain.setValueAtTime(f*(o.idx||1.8),t);mg.gain.exponentialRampToValueAtTime(f*.05,t+d*.6);mod.connect(mg).connect(car.frequency);env(a,g,t,d,{v:o.v||.14,atk:.006,rel:d});BUS.in(car.connect(g),o.rv??1.2,o.pan||0);car.start(t);mod.start(t);car.stop(t+d+.05);mod.stop(t+d+.05)}
/* マリンバ（木の 音）：あたたかくて、小さい スピーカーでも はっきり 聞こえる。そうさ音の 土台 */
function mal(f,d,o={}){const v=o.v||.14,at=o.at||0;tone(f,d,{v,atk:.004,at,rv:o.rv??.5,pan:o.pan});tone(f*4,Math.min(.08,d*.45),{v:v*.3,atk:.002,at,rv:.2,pan:o.pan});noise(.014,{f:3200,ft:'bandpass',q:.8,v:v*.35,atk:.002,at,rv:.1})}
function noise(d,o={}){const a=acx();if(!a)return;const t=a.currentTime+(o.at||0),n=Math.floor(a.sampleRate*d),bf=a.createBuffer(1,n,a.sampleRate),ch=bf.getChannelData(0);let b0=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(o.pink){b0=.98*b0+w*.05;ch[i]=b0*6}else ch[i]=w}
 const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=bf;fl.type=o.ft||'bandpass';fl.frequency.setValueAtTime(o.f||1200,t);if(o.to)fl.frequency.exponentialRampToValueAtTime(o.to,t+d);fl.Q.value=o.q||1;env(a,g,t,d,{v:o.v||.2,atk:o.atk||.015,rel:d});BUS.in(s.connect(fl).connect(g),o.rv??.8,o.pan||0);s.start(t);s.stop(t+d+.02)}
/* たいこ：ひくい「ドン」に、中くらいの 高さの「コッ」を 重ねる（小さい スピーカー用） */
function drum(f,d,o={}){const a=acx();if(!a)return;const v=o.v||.3,t=a.currentTime+(o.at||0),os=a.createOscillator(),g=a.createGain();os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(Math.max(30,f*.3),t+d);env(a,g,t,d,{v:v*.65,atk:.004,rel:d});BUS.in(os.connect(g),.4);os.start(t);os.stop(t+d+.02);
 tone(f*2.6,d*.5,{w:'triangle',to:f*1.3,v:v*.7,atk:.003,at:o.at||0,rv:.3});noise(Math.min(.05,d),{f:1500,ft:'bandpass',q:.7,v:v*.3,atk:.002,at:o.at||0,rv:.3})}
const arp=(fs,step,o={})=>fs.forEach((f,i)=>tone(f,o.d||step*1.6,{...o,at:(o.at||0)+i*step}));
const barp=(fs,step,o={})=>fs.forEach((f,i)=>bell(f,o.d||step*2.2,{...o,at:(o.at||0)+i*step,pan:o.spread?(i/(fs.length-1||1)-.5)*o.spread:0}));
const marp=(fs,step,o={})=>fs.forEach((f,i)=>mal(f,o.d||step*2,{...o,at:(o.at||0)+i*step}));
/* きらきら：高い ベルを 左右に ちらす */
const shimmer=(at=0,v=.05)=>{for(let i=0;i<6;i++)bell(2093*Math.pow(2,[0,4,7,12,16,19][i]/12),.35,{v,at:at+i*.045,ratio:3.01,idx:.6,pan:(i%2?1:-1)*(.25+i*.1)})};
/* 和音の しきもの（のこぎりを 2つ 重ねて こもらせる）：とくべつな 場面の 広がり */
const pad=(fs,d,o={})=>fs.forEach((f,i)=>tone(f,d,{w:'sawtooth',lp:o.lp||1700,v:(o.v||.03),atk:o.atk||.12,detune:9,at:o.at||0,rv:1.6,pan:(i%2?.4:-.4)}));
const NT={C4:261.63,E4:329.63,G4:392,A4:440,C5:523.25,D5:587.33,E5:659.25,G5:783.99,A5:880,B5:987.77,C6:1046.5,D6:1174.66,E6:1318.51,G6:1567.98,A6:1760,B6:1975.53,C7:2093,D7:2349.32,E7:2637.02,G7:3135.96};
/* 正かいの「ピンポン」：ミ→ド。tr＝半音で いくつ 上げるか（れんぞく 正かいで 高く なる） */
const pinpon=(tr=0,at=0,v=.15)=>{const k=Math.pow(2,tr/12),hi=NT.E6*k,lo=NT.C6*k;bell(hi,.2,{v,at,idx:1.4});mal(hi,.16,{v:v*.55,at});bell(lo,.42,{v,at:at+.13,idx:1.4});mal(lo,.3,{v:v*.55,at:at+.13})};
const SFXDEF={
 /* --- そうさ音（小さく、じゃまを しない） --- */
 tap:()=>{mal(NT.A5,.05,{v:.1,rv:.15})},
 tab:()=>{mal(NT.G5,.09,{v:.1,rv:.3});mal(NT.C6,.13,{v:.1,at:.055,rv:.3})},
 page:()=>{noise(.14,{f:1300,to:3400,ft:'bandpass',q:.7,v:.12,rv:.3});mal(NT.E6,.06,{v:.04,at:.06,rv:.3})},
 pop:()=>{tone(540,.07,{to:1150,v:.12,rv:.3});tone(1080,.05,{to:2300,v:.04,rv:.2});noise(.02,{f:2800,v:.06,atk:.002,rv:.2})},
 close:()=>{tone(920,.09,{to:480,v:.1,rv:.2});noise(.05,{f:900,ft:'lowpass',v:.07,rv:.2})},
 clock:()=>{mal(1800,.03,{v:.09,rv:.1});mal(1350,.035,{v:.09,at:.1,rv:.1})},
 stroke:()=>{noise(.045,{f:2500,ft:'bandpass',q:1.4,v:.1,atk:.004,rv:.1});tone(950+Math.random()*250,.03,{v:.03,rv:.1})},
 write:()=>noise(.07,{f:2300,to:3100,ft:'bandpass',q:1.2,v:.09,rv:.1,pink:1}),
 erase:()=>{noise(.11,{f:1500,to:800,ft:'bandpass',q:.9,v:.12,rv:.2});noise(.11,{f:1300,to:700,ft:'bandpass',q:.9,v:.1,at:.1,rv:.2})},
 note:()=>{noise(.16,{f:1200,to:3600,ft:'bandpass',q:.7,v:.11,rv:.3});bell(NT.E6,.22,{v:.07,at:.1});bell(NT.G6,.34,{v:.07,at:.19})},
 /* --- 正かい・まちがい --- */
 ok:()=>pinpon(0),
 ok2:()=>{pinpon(2);bell(NT.E7*1.122,.25,{v:.04,at:.3,ratio:3,idx:.5,pan:.4})},
 ok3:()=>{pinpon(4);shimmer(.3,.035)},
 streak:()=>{pinpon(5,0,.13);pinpon(5,.3,.15);shimmer(.62,.04)},
 ng:()=>{tone(NT.G4,.2,{w:'triangle',v:.13,lp:2200});mal(NT.G4,.16,{v:.07});tone(311.13,.34,{w:'triangle',v:.12,at:.17,lp:2000,to:290,vib:5,vibd:.012});mal(311.13,.22,{v:.06,at:.17})},
 hint:()=>{marp([NT.E6,NT.A6],.055,{v:.09});bell(NT.C7,.3,{v:.08,at:.11,ratio:3,idx:.7});noise(.25,{f:6500,ft:'highpass',v:.025,at:.1})},
 think:()=>{bell(NT.A5,.2,{v:.1});bell(NT.C6,.22,{v:.1,at:.13});bell(NT.E6,.36,{v:.09,at:.27})},
 retry:()=>{tone(400,.17,{to:800,w:'triangle',v:.11});tone(800,.17,{to:500,w:'triangle',v:.09,at:.16});mal(NT.E6,.2,{v:.09,at:.33})},
 coin:()=>{bell(NT.B6,.1,{v:.1,ratio:2,idx:.4});bell(NT.E7,.26,{v:.1,at:.07,ratio:2,idx:.4})},
 bonus:()=>{marp([NT.C6,NT.E6,NT.G6],.05,{v:.11})},
 pat:()=>{noise(.24,{f:2400,to:3800,ft:'bandpass',q:.7,v:.07,pink:1});tone(NT.C6,.15,{to:1400,v:.08,at:.05});bell(NT.A6,.26,{v:.07,at:.13,ratio:3,idx:.5})},
 feed:()=>{for(let i=0;i<3;i++){noise(.07,{f:900+i*160,q:1.3,v:.2,at:i*.13,rv:.2});tone(260+i*40,.07,{w:'square',v:.045,at:i*.13,lp:1100})}bell(NT.E6,.2,{v:.09,at:.43});bell(NT.A6,.28,{v:.08,at:.53})},
 give:()=>{barp([NT.B5,NT.E6],.08,{v:.12});noise(.06,{f:800,v:.13,at:.2});noise(.06,{f:1000,v:.13,at:.32});bell(NT.G6,.32,{v:.09,at:.45})},
 full:()=>{tone(320,.3,{to:190,w:'triangle',v:.14,lp:1400});tone(640,.22,{to:380,w:'triangle',v:.06});noise(.14,{f:500,ft:'lowpass',v:.1,at:.1})},
 shake:()=>{noise(.13,{f:900,to:1900,ft:'bandpass',q:.9,v:.18});noise(.13,{f:900,to:1700,ft:'bandpass',q:.9,v:.15,at:.15})},
 /* --- ごほうび --- */
 start:()=>{drum(170,.2,{v:.26});drum(170,.2,{v:.22,at:.17});marp([NT.E5,NT.G5,NT.C6],.075,{v:.1,at:.3});barp([NT.E5,NT.G5,NT.C6,NT.E6],.075,{v:.1,at:.3,spread:.8});noise(.4,{f:600,to:3800,ft:'bandpass',q:.7,v:.07,at:.3})},
 reveal:()=>{noise(.3,{f:1100,to:2800,ft:'bandpass',q:.8,v:.14});drum(210,.16,{v:.24,at:.25});bell(NT.A6,.32,{v:.1,at:.3,ratio:3,idx:.7})},
 stamp:()=>{drum(230,.12,{v:.3});noise(.06,{f:700,ft:'lowpass',v:.2});barp([NT.A5,NT.D6,NT.G6],.07,{v:.11,at:.09,spread:.6})},
 hana:()=>{noise(.32,{f:900,to:2600,ft:'bandpass',q:1.1,v:.1,pink:1});drum(230,.12,{v:.26,at:.34});barp([NT.G5,NT.C6,NT.E6,NT.G6,NT.C7],.06,{v:.1,at:.42,spread:.8});shimmer(.7,.035)},
 mission:()=>{barp([NT.G5,NT.B5,NT.D6,NT.G6,NT.B6],.07,{v:.11,spread:.8});shimmer(.3,.04)},
 room:()=>{marp([NT.G4,NT.C5,NT.E5,NT.G5],.07,{v:.1});barp([NT.G5,NT.C6],.14,{v:.06,at:.14});noise(.3,{f:3000,ft:'highpass',v:.03,at:.1})},
 power:()=>{tone(220,.3,{to:880,w:'sawtooth',v:.05,lp:2500});tone(440,.3,{to:1760,w:'triangle',v:.04});barp([NT.A5,NT.E6],.06,{v:.11,at:.28});shimmer(.4,.03)},
 dash:()=>{noise(.35,{f:400,to:3200,v:.13,ft:'bandpass',q:.6});drum(190,.2,{v:.2,at:.05});bell(NT.C6,.2,{v:.09,at:.25});bell(NT.G6,.3,{v:.09,at:.33})},
 shield:()=>{tone(1400,.25,{w:'square',v:.04,lp:3000});tone(1405,.25,{v:.09});noise(.08,{f:4000,v:.07});bell(NT.C7,.32,{v:.07,at:.1,ratio:3})},
 lvup:()=>{barp([NT.C5,NT.E5,NT.G5,NT.C6,NT.E6,NT.G6],.065,{v:.11,spread:.9});marp([NT.C5,NT.E5,NT.G5,NT.C6],.065,{v:.06});shimmer(.36,.05);tone(NT.G6,.5,{v:.05,at:.42,vib:6})},
 esc:()=>{tone(720,.35,{to:220,w:'sawtooth',v:.05,lp:2000});noise(.4,{f:2500,to:500,v:.12});tone(NT.E5,.16,{w:'triangle',v:.1,at:.3});tone(NT.C5,.3,{w:'triangle',v:.1,at:.44,to:500})},
 /* --- とくべつな 場面 --- */
 win:()=>{drum(150,.25,{v:.26});marp([NT.C5,NT.E5,NT.G5],.09,{v:.09});barp([NT.C5,NT.E5,NT.G5,NT.C6],.09,{v:.13,spread:.8});bell(NT.G6,.6,{v:.11,at:.4,idx:.9});shimmer(.45,.045);noise(.5,{f:5000,ft:'highpass',v:.03,at:.4})},
 legend:()=>{drum(90,.6,{v:.34});pad([NT.C4,NT.G4,NT.E5],1.5,{v:.035,at:.05});barp([NT.G4,NT.C5,NT.E5,NT.G5,NT.C6],.12,{v:.12,at:.2,spread:.9});marp([NT.G4,NT.C5,NT.E5,NT.G5,NT.C6],.12,{v:.06,at:.2});shimmer(.82,.05);bell(NT.E7,.9,{v:.09,at:1,idx:.8})},
 badge:()=>{drum(130,.3,{v:.26});barp([NT.G5,NT.C6,NT.E6,NT.G6],.09,{v:.13,spread:.8});marp([NT.G5,NT.C6,NT.E6],.09,{v:.06});bell(NT.C7,.6,{v:.09,at:.4});shimmer(.5,.05)},
 rank:()=>{drum(110,.4,{v:.3});pad([NT.C4,NT.E4,NT.G4],1.1,{v:.03});barp([NT.C5,NT.E5,NT.G5,NT.C6,NT.E6],.1,{v:.13,at:.1,spread:.9});bell(NT.C7,.8,{v:.09,at:.62});shimmer(.72,.05)},
 unlock:()=>{for(let i=0;i<10;i++)bell(NT.A5*Math.pow(2,[0,2,4,7,9,12,14,16,19,21][i]/12),.22,{v:.08,at:i*.045,ratio:2.5,idx:.9,pan:(i/9-.5)*1.2});shimmer(.5,.05);noise(.6,{f:6000,ft:'highpass',v:.03,at:.2})}};
/* 大きさを そろえる 倍りつ（はかって 決めた。render.js で たしかめる） */
const SFXTR={"tap":9.016,"tab":1.603,"page":3.589,"pop":5.957,"close":4.519,"clock":2.427,"stroke":13.49,"write":12.025,"erase":4.842,"note":2.213,"ok":1.718,"ok2":2.041,"ok3":2.089,"streak":1.289,"ng":1.718,"hint":2.188,"think":1.842,"retry":2.661,"coin":2.214,"bonus":3.09,"pat":2.884,"feed":1.996,"give":2.238,"full":6.531,"shake":13.964,"start":1.928,"reveal":2.266,"stamp":3.427,"hana":2.513,"mission":2.291,"room":2.631,"power":2.951,"dash":2.425,"shield":3.672,"lvup":2.089,"esc":4.365,"win":2.188,"legend":1.905,"badge":2.065,"rank":2.019,"unlock":2.786};
const SFX={};for(const k in SFXDEF)SFX[k]=()=>{TRIM=SFXTR[k]||1;try{SFXDEF[k]()}finally{TRIM=1}};
function beep(k){if(!S.snd)return;try{(SFX[k]||SFX.tap)()}catch(_){}}
const VOICE_ID={taifu:'wind',tsuchi:'hiss',jacka:'squeak',jersey:'screech',yamapika:'meow',bigfoot:'roar',dover:'mystic',kappa:'kappa',globster:'blob',ogopogo:'splash',serpent:'splash',nessie:'splash',kraken:'blob',hibagon:'roar',kesaran:'twinkle',thunder:'thunder',almas:'roar',yeti:'roar',ningen:'mystic',skyfish:'zip',fresno:'mystic',chupa:'screech',worm:'rumble',moth:'screech',flat:'mystic',mbembe:'dragon',ninki:'dragon',piasa:'dragon',jevaudan:'howl'};
function voiceOf(id){const u=byId(id);if(VOICE_ID[id])return VOICE_ID[id];const tp=u.tp,o=u.o||{};
 if(tp==='ape')return'roar';if(tp==='quad')return o.head==='cat'?'meow':o.head==='dog'||o.head==='hyena'||o.head==='wolf'?'howl':o.head==='bull'||o.head==='boar'?'snort':o.head==='ele'?'trumpet':o.head==='seal'?'bark':'grunt';
 if(tp==='lake'||tp==='serp'||tp==='fish')return'splash';if(tp==='fly')return o.type==='bird'?'caw':o.type==='jelly'?'mystic':o.type==='snake'?'hiss':'screech';
 if(tp==='biped')return o.head==='owl'?'hoot':o.head==='dog'?'howl':o.head==='small'||o.head==='grey'?'mystic':o.head==='goat'?'bleat':'grunt';
 if(tp==='dragon'||tp==='dino')return'dragon';if(tp==='plant'||tp==='worm')return'rumble';if(tp==='penguin')return'squawk';return'grunt'}
/* なき声：のどの ひびき（フォルマント）を 通した 声。f＝高さ、fc＝高さの うごき [時間の わりあい, 高さ]、fm＝ひびきの 山 [高さ, するどさ, 大きさ]、am＝うなりの はやさ */
function voice(o){const a=acx();if(!a)return;const t=a.currentTime+(o.at||0),d=o.d||.6,P=PITCH,src=a.createOscillator();src.type=o.w||'sawtooth';src.frequency.setValueAtTime(o.f*P,t);for(const[tt,ff]of o.fc||[])src.frequency.exponentialRampToValueAtTime(ff*P,t+d*tt);
 if(o.vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.vib;lg.gain.value=o.f*P*(o.vibd||.03);l.connect(lg).connect(src.frequency);l.start(t);l.stop(t+d+.05)}
 let node=src;if(o.am){const am=a.createGain();am.gain.value=1-(o.amd||.5)/2;const l=a.createOscillator(),lg=a.createGain();l.type='triangle';l.frequency.value=o.am;lg.gain.value=(o.amd||.5)/2;l.connect(lg).connect(am.gain);l.start(t);l.stop(t+d+.05);node=src.connect(am)}
 const g=a.createGain();env(a,g,t,d,{v:o.v||.2,atk:o.atk||.03,hold:o.hold,rel:d});
 for(const[ff,q,gg,f2]of o.fm||[[800,2,1]]){const b=a.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(ff,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d*.8);b.Q.value=q;const bg=a.createGain();bg.gain.value=gg;node.connect(b).connect(bg).connect(g)}
 BUS.in(g,o.rv??.7);src.start(t);src.stop(t+d+.05)}
const CRYDEF={
 roar:()=>{voice({f:150,fc:[[.25,185],[1,95]],d:.75,am:38,amd:.7,fm:[[620,2.2,1,430],[1150,3,.7,850],[2500,4,.25]],v:.5});noise(.6,{f:900,to:500,ft:'bandpass',q:.8,v:.1})},
 grunt:()=>{voice({f:170,fc:[[1,120]],d:.26,am:45,amd:.6,fm:[[520,2.5,1],[1000,3,.6]],v:.5});voice({f:150,fc:[[1,105]],d:.3,am:45,amd:.6,fm:[[480,2.5,1],[950,3,.6]],v:.45,at:.3})},
 howl:()=>{voice({f:330,fc:[[.3,620],[.75,640],[1,470]],d:1.1,w:'triangle',vib:5,vibd:.012,atk:.12,fm:[[520,2,1,640],[1000,3,.8,1150],[2300,4,.2]],v:.55,rv:1.2})},
 meow:()=>{voice({f:520,fc:[[.3,860],[1,440]],d:.5,w:'sawtooth',atk:.04,fm:[[850,3,1,560],[2100,4,.7,1300],[3100,5,.2]],v:.5})},
 bark:()=>{for(const at of[0,.2])voice({f:360,fc:[[.3,430],[1,240]],d:.14,atk:.01,am:60,amd:.4,fm:[[750,2.5,1],[1250,3,.7]],v:.55,at})},
 snort:()=>{noise(.14,{f:700,ft:'bandpass',q:1.2,v:.3});noise(.2,{f:550,ft:'bandpass',q:1.2,v:.3,at:.2});voice({f:120,fc:[[1,95]],d:.3,am:50,amd:.8,fm:[[450,2,1],[900,3,.6]],v:.4,at:.2})},
 trumpet:()=>{voice({f:340,fc:[[.25,560],[.7,600],[1,480]],d:.8,w:'sawtooth',vib:9,vibd:.02,atk:.05,fm:[[900,2,1],[1800,3,.8],[2800,4,.4]],v:.4})},
 hiss:()=>{noise(.6,{f:3600,to:5200,ft:'bandpass',q:.8,v:.22,atk:.08});noise(.6,{f:1800,ft:'bandpass',q:1.5,v:.07,atk:.08})},
 squeak:()=>{tone(1400,.08,{to:1900,w:'triangle',v:.16});tone(1500,.1,{to:1200,w:'triangle',v:.14,at:.12});tone(1700,.07,{to:2100,w:'triangle',v:.12,at:.26})},
 screech:()=>{voice({f:900,fc:[[.5,1500],[1,1100]],d:.42,w:'sawtooth',vib:14,vibd:.04,atk:.02,am:70,amd:.5,fm:[[1700,2.5,1],[2900,3,.7]],v:.4})},
 mystic:()=>{barp([440,554.37,659.25,880],.12,{v:.1,d:.6,ratio:3.01,idx:.7,spread:1});noise(.6,{f:3000,ft:'highpass',v:.03})},
 kappa:()=>{voice({f:420,fc:[[.5,640],[1,560]],d:.12,w:'square',atk:.01,fm:[[900,3,1],[1900,4,.6]],v:.45});voice({f:420,fc:[[.5,700],[1,500]],d:.16,w:'square',atk:.01,fm:[[900,3,1],[1900,4,.6]],v:.45,at:.17});noise(.2,{f:1400,to:600,v:.14,at:.3})},
 blob:()=>{tone(160,.3,{to:95,w:'triangle',v:.26});tone(480,.22,{to:260,w:'sine',v:.14});noise(.3,{f:500,to:260,ft:'bandpass',q:1.5,v:.2});tone(380,.12,{to:760,v:.1,at:.3})},
 splash:()=>{noise(.5,{f:1500,to:450,ft:'bandpass',q:.7,v:.3});noise(.3,{f:2800,to:1000,ft:'bandpass',q:.8,v:.18,at:.18});tone(700,.12,{to:1500,v:.06,at:.34});tone(900,.1,{to:1800,v:.05,at:.46})},
 twinkle:()=>{barp([NT.G6,NT.B6,NT.D7,NT.G7],.07,{v:.1,ratio:3,idx:.5,spread:1});shimmer(.25,.04)},
 thunder:()=>{noise(.9,{f:420,to:160,ft:'bandpass',q:.6,v:.4});noise(.45,{f:1500,to:400,ft:'bandpass',q:.7,v:.24,at:.04});noise(.08,{f:3500,ft:'highpass',v:.18,atk:.002})},
 zip:()=>{tone(2400,.16,{to:500,w:'sawtooth',v:.16,lp:5000});noise(.16,{f:3500,to:900,ft:'bandpass',q:1,v:.12})},
 rumble:()=>{voice({f:70,fc:[[1,55]],d:.8,am:22,amd:.8,fm:[[380,2,1],[760,2.5,.8],[1500,3,.3]],v:.6});noise(.8,{f:520,to:320,ft:'bandpass',q:1,v:.2})},
 dragon:()=>{voice({f:120,fc:[[.3,160],[1,80]],d:.85,am:30,amd:.8,fm:[[560,2,1,400],[1050,2.5,.8,800],[2200,3,.35]],v:.5});noise(.75,{f:1400,to:500,ft:'bandpass',q:.7,v:.16})},
 caw:()=>{for(const at of[0,.2])voice({f:760,fc:[[1,560]],d:.15,atk:.01,am:80,amd:.6,fm:[[1400,2.5,1],[2500,3,.7]],v:.45,at})},
 hoot:()=>{tone(520,.24,{v:.2,atk:.04});tone(1040,.2,{v:.04,atk:.04});tone(470,.4,{v:.2,at:.3,atk:.05,to:440});tone(940,.3,{v:.04,at:.3,atk:.05})},
 bleat:()=>{voice({f:520,fc:[[1,470]],d:.55,vib:11,vibd:.05,atk:.04,fm:[[850,3,1],[1900,4,.6],[2900,5,.2]],v:.42})},
 squawk:()=>{voice({f:900,fc:[[1,1300]],d:.1,w:'square',atk:.01,fm:[[1500,3,1],[2600,4,.6]],v:.4});voice({f:1200,fc:[[1,850]],d:.13,w:'square',atk:.01,fm:[[1500,3,1],[2600,4,.6]],v:.4,at:.13})},
 wind:()=>{noise(1,{f:500,to:2400,ft:'bandpass',q:.8,v:.3,atk:.2});noise(.8,{f:2200,to:600,ft:'bandpass',q:.8,v:.18,at:.45,atk:.15});tone(600,.9,{to:900,w:'sine',v:.03,atk:.3})}};
const CRYTR={"hiss":2.066,"squeak":2.755,"screech":5.433,"meow":1.738,"roar":4.315,"mystic":1.862,"kappa":2.601,"blob":3.428,"splash":2.851,"twinkle":2.114,"thunder":3.02,"zip":8.317,"rumble":5.07,"dragon":3.427,"snort":5.624,"grunt":4.075,"howl":0.462,"squawk":1.659,"bark":4.364,"bleat":3.349,"trumpet":1.641,"caw":5.888,"hoot":1.397,"wind":2.6};
const CRY={};for(const k in CRYDEF)CRY[k]=()=>{TRIM=CRYTR[k]||1;try{CRYDEF[k]()}finally{TRIM=1}};
function cry(id){if(!S.snd)return;try{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;PITCH=.9+(h%21)/100;(CRY[voiceOf(id)]||CRY.grunt)()}catch(_){}PITCH=1}
/* 読み上げ */
const canSpeak=()=>'speechSynthesis'in window;
function speak(text){if(!canSpeak())return;try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/[＊＿]/g,'なになに').replace(/\s+/g,''));u.lang='ja-JP';u.rate=.88;u.pitch=1.1;const v=window.speechSynthesis.getVoices().find(v=>/ja/i.test(v.lang));if(v)u.voice=v;window.speechSynthesis.speak(u)}catch(e){}}

/* ===================== もんだいを 作る ===================== */
const BOX=v=>`<span class="box${v?' full':''}" id="slot">${v||'？'}</span>`;
const num=(o)=>Object.assign({type:'num'},o);
/* --- たしひき --- */
function qKeisan(d){let a,b,c,add=Math.random()<.5,ans,ask='？に 入る 数は 何？';
 const P=o=>o==='+'?'＋':'−';
 const plain=(a,b,op,extra)=>{const ans=op==='+'?a+b:a-b;return num(Object.assign({ask,html:`<div class="big pop">${a} ${P(op)} ${b} ＝ ${BOX()}</div>`,ans,show:`${a} ${P(op)} ${b} ＝ ${ans}`,key:`${a}${op}${b}`,m:{op,a,b}},extra||{}))};
 const story=(a,b,add)=>{const it=pick(CNT),who=FRIEND();const ans=add?a+b:a-b;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">${add?`${who}は ${it}を <span class="n">${a}</span>こ もっています。<span class="n">${b}</span>こ もらうと、ぜんぶで 何こ？`:`${it}が <span class="n">${a}</span>こ あります。${who}が <span class="n">${b}</span>こ つかうと、のこりは 何こ？`}</div><div class="big pop">${BOX()} こ</div>`,ans,show:`${a}${add?'＋':'−'}${b}＝${ans}`,key:`w${a}${add?'+':'-'}${b}`,unit:'こ',m:{op:'story',a,b,add}})};
 /* 3つの 数：a o1 b o2 c */
 const three=(a,o1,b,o2,c,ask2)=>{const ans=(o1==='+'?a+b:a-b)+(o2==='+'?c:-c);return num({ask:ask2||'前から じゅんに 計算しよう',html:`<div class="big pop">${a} ${P(o1)} ${b} ${P(o2)} ${c} ＝ ${BOX()}</div>`,ans,show:`${a} ${P(o1)} ${b} ${P(o2)} ${c} ＝ ${ans}`,key:`${a}${o1}${b}${o2}${c}`,m:{op:o1+o2,a,b,c}})};
 /* ★ 1年の おわり〜2年の はじめ：くり上がり・くり下がりの ある 1けた、何十＋何十、2けた＋1けた（くり上がり なし） */
 if(d===0){const t=R(0,3);
  if(t===0){if(add){a=R(2,9);b=R(11-a,9)}else{a=R(11,18);b=R(a-9,9)}return plain(a,b,add?'+':'-')}
  if(t===1){if(add){a=R(1,8)*10;b=R(1,10-a/10)*10}else{a=R(3,10)*10;b=R(1,a/10-1)*10}return plain(a,b,add?'+':'-')}
  if(t===2){if(add){a=R(1,8)*10+R(1,8);b=R(1,9-a%10)}else{a=R(1,9)*10+R(2,9);b=R(1,a%10)}return plain(a,b,add?'+':'-')}
  if(add){a=R(2,9);b=R(11-a,9)}else{a=R(11,18);b=R(a-9,9)}return story(a,b,add)}
 /* ★★ 2年の 前半：2けた±1けた（くり上がり・くり下がり あり）、2けた＋2けた（くり上がり なし）、3つの 数、何十の 3つ、お話 */
 if(d===1){const t=R(0,4);
  if(t===0){if(add){a=R(1,8)*10+R(2,9);b=R(10-a%10,9)}else{a=R(2,9)*10+R(0,7);b=R(a%10+1,9)}return plain(a,b,add?'+':'-')}
  if(t===1){if(add){a=R(1,5)*10+R(1,8);b=R(1,9-Math.floor(a/10))*10+R(1,9-a%10)}else{a=R(3,9)*10+R(3,9);b=R(1,Math.floor(a/10)-1)*10+R(1,a%10)}return plain(a,b,add?'+':'-')}
  if(t===2){a=R(2,9);b=R(1,9);c=R(1,Math.min(9,a+b-1));return three(a,'+',b,'-',c)}
  if(t===3){a=R(1,5)*10;b=R(1,4)*10;c=R(1,Math.min(5,10-(a+b)/10))*10;if(Math.random()<.5)return three(a,'+',b,'+',c);return three(a+b+c,'-',b,'-',c)}
  if(add){a=R(12,40);b=R(3,30)}else{a=R(20,60);b=R(3,a-5)}return story(a,b,add)}
 /* ★★★ 2年の 後半：2けた±2けた（くり上がり・くり下がり あり）、100を こえる 何十、3つの 2けた、（ ）の ある しき、ちがいの お話 */
 if(d===2){const t=R(0,4);
  if(t===0){if(add){a=R(1,8)*10+R(2,9);b=R(1,9)*10+R(10-a%10,9)}else{a=R(3,9)*10+R(0,7);b=R(1,Math.floor(a/10)-1)*10+R(a%10+1,9)}return plain(a,b,add?'+':'-')}
  if(t===1){const u=R(0,2);if(u===0){a=R(5,9)*10;b=R(11-a/10,9)*10;return plain(a,b,'+')}if(u===1){a=R(11,18)*10;b=R(a/10-9,9)*10;return plain(a,b,'-')}return plain(100,R(11,89),'-')}
  if(t===2){a=R(10,40);b=R(10,40);c=R(5,a+b-5);return three(a,'+',b,'-',c)}
  if(t===3){a=R(10,60);b=R(1,9);c=R(1,9);ans=a+(b+c);return num({ask:'（ ）の 中を 先に 計算しよう',html:`<div class="big pop">${a} ＋ （${b} ＋ ${c}） ＝ ${BOX()}</div>`,ans,show:`${a}＋（${b}＋${c}）＝${a}＋${b+c}＝${ans}`,key:`${a}+(${b}+${c})`,m:{op:'paren',a,b,c}})}
  {const it=pick(CNT),who=FRIEND();let who2=FRIEND();for(let i=0;i<9&&who2===who;i++)who2=FRIEND();const more=Math.random()<.5;if(more){a=R(20,70);b=R(3,30);ans=a+b;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">${who}は ${it}を <span class="n">${a}</span>こ もっています。${who2}は ${who}より <span class="n">${b}</span>こ 多く もっています。${who2}は 何こ？</div><div class="big pop">${BOX()} こ</div>`,ans,show:`${a}＋${b}＝${ans}`,key:`more${a}+${b}`,unit:'こ',m:{op:'diff',a,b,more:1}})}a=R(30,90);b=R(5,a-10);ans=a-b;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">赤い ${it}が <span class="n">${a}</span>こ、青い ${it}が <span class="n">${b}</span>こ あります。ちがいは 何こ？</div><div class="big pop">${BOX()} こ</div>`,ans,show:`${a}−${b}＝${ans}`,key:`dif${a}-${b}`,unit:'こ',m:{op:'diff',a,b,more:0}})}}
 /* ★★★★ スーパー：□を つかった しき（ぎゃく算）、何百何十の 計算、くふうして 計算、3つの 2けた、2だんかいの お話、ぎゃくに 考える お話（3年の 先どりも 少し） */
 const t=R(0,5);
 if(t===0){const u=R(0,2);
  if(u===0){b=R(12,48);ans=R(13,49);c=ans+b;return num({ask:'？に 入る 数は 何？',html:`<div class="big pop">${BOX()} ＋ ${b} ＝ ${c}</div>`,ans,show:`${ans} ＋ ${b} ＝ ${c}`,key:`h?+${b}=${c}`,m:{op:'hole',kind:'?+',b,c}})}
  if(u===1){a=R(40,99);ans=R(12,a-11);c=a-ans;return num({ask:'？に 入る 数は 何？',html:`<div class="big pop">${a} − ${BOX()} ＝ ${c}</div>`,ans,show:`${a} − ${ans} ＝ ${c}`,key:`h${a}-?=${c}`,m:{op:'hole',kind:'a-',a,c}})}
  b=R(12,45);c=R(12,45);ans=b+c;return num({ask:'？に 入る 数は 何？',html:`<div class="big pop">${BOX()} − ${b} ＝ ${c}</div>`,ans,show:`${ans} − ${b} ＝ ${c}`,key:`h?-${b}=${c}`,m:{op:'hole',kind:'?-',b,c}})}
 if(t===1){const u=R(0,3);
  if(u===0){do{a=R(11,89)*10;b=R(2,9)*10}while(a/10%10+b/10<10);return plain(a,b,'+',{ask:'10の まとまりで 考えよう'})}
  if(u===1){do{a=R(21,95)*10;b=R(2,9)*10}while(a/10%10>=b/10);return plain(a,b,'-',{ask:'10の まとまりで 考えよう'})}
  if(u===2){do{a=R(2,9)*100;b=R(2,9)*100}while(a+b<1000);return plain(a,b,'+',{ask:'100の まとまりで 考えよう'})}
  return plain(1000,R(1,9)*100,'-',{ask:'100の まとまりで 考えよう'})}
 if(t===2){const s=R(3,7)*10;b=R(11,s-3);c=s-b;a=R(15,59);if(b%10===0)b+=1,c-=1;ans=a+b+c;return num({ask:'くふうして 計算しよう<br><small>たすと ちょうど 何十に なる 2つを 先に たすと かんたん</small>',html:`<div class="big pop">${a} ＋ ${b} ＋ ${c} ＝ ${BOX()}</div>`,ans,show:`${a}＋（${b}＋${c}）＝${a}＋${b+c}＝${ans}`,key:`kf${a}+${b}+${c}`,m:{op:'kufu',a,b,c}})}
 if(t===3){if(add){a=R(12,45);b=R(12,45);c=R(12,45);return three(a,'+',b,'+',c)}a=R(70,99);b=R(12,30);c=R(12,a-b-5);return three(a,'-',b,'-',c)}
 if(t===4){if(Math.random()<.5){a=R(18,35);b=R(5,a-8);c=R(6,19);ans=a-b+c;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">バスに <span class="n">${a}</span>人 のっています。<span class="n">${b}</span>人 おりて、<span class="n">${c}</span>人 のりました。今、何人 のっていますか。</div><div class="big pop">${BOX()} 人</div>`,ans,show:`${a}−${b}＋${c}＝${ans}`,key:`bus${a}-${b}+${c}`,unit:'人',m:{op:'two',a,b,c,s1:'-',s2:'+'}})}
  const it=pick(CNT),who=FRIEND();a=R(25,60);b=R(6,19);c=R(6,19);ans=a+b-c;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">${who}は ${it}を <span class="n">${a}</span>こ もっています。<span class="n">${b}</span>こ ひろって、そのあと <span class="n">${c}</span>こ 友だちに あげました。今、何こ もっていますか。</div><div class="big pop">${BOX()} こ</div>`,ans,show:`${a}＋${b}−${c}＝${ans}`,key:`two${a}+${b}-${c}`,unit:'こ',m:{op:'two',a,b,c,s1:'+',s2:'-'}})}
 {const it=pick(CNT);b=R(8,29);c=R(12,45);if(Math.random()<.5){ans=c-b>5?c-b:(c=b+R(6,30),c-b);return num({ask:'お話を 読んで 答えよう<br><small>はじめの 数を □に して、図に かいて みよう</small>',html:`<div class="story kl">${it}が 何こか ありました。<span class="n">${b}</span>こ もらったので、ぜんぶで <span class="n">${c}</span>こに なりました。はじめに 何こ ありましたか。</div><div class="big pop">${BOX()} こ</div>`,ans,show:`□＋${b}＝${c} → ${c}−${b}＝${ans}`,key:`rev+${b}=${c}`,unit:'こ',m:{op:'rev',got:1,b,c}})}
  ans=b+c;return num({ask:'お話を 読んで 答えよう<br><small>はじめの 数を □に して、図に かいて みよう</small>',html:`<div class="story kl">${it}が 何こか ありました。<span class="n">${b}</span>こ つかったら、のこりが <span class="n">${c}</span>こに なりました。はじめに 何こ ありましたか。</div><div class="big pop">${BOX()} こ</div>`,ans,show:`□−${b}＝${c} → ${c}＋${b}＝${ans}`,key:`rev-${b}=${c}`,unit:'こ',m:{op:'rev',got:0,b,c}})}}
/* --- 九九 --- */
function qKukuSeq(n){const a=Math.floor(n/9)+1,b=n%9+1,p=a*b;return num({ask:`${a}の だん（${b}ばんめ）`,html:`<div class="big pop">${a} × ${b} ＝ ${BOX()}</div>`,ans:p,show:`${a} × ${b} ＝ ${p}`,key:`${a}x${b}`,m:{op:'x',a,b}})}
const kukuNext=()=>`${(S.kd||0)%9+1}の だん`;
function qKuku(d){const a=R(2,9),b=R(1,9),p=a*b;
 if(d===2){const m=R(0,3);
  if(m===0){const it=pick(CNT),b1=Math.max(2,b),p1=a*b1;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">1ふくろに ${it}が <span class="n">${b1}</span>こずつ 入っています。<span class="n">${a}</span>ふくろでは ぜんぶで 何こ？</div><div class="big pop">${BOX()} こ</div>`,ans:p1,show:`${b1} × ${a} ＝ ${p1}`,key:`s${a}x${b1}`,unit:'こ',m:{op:'xs',a,b:b1}})}
  if(m===3){const [n,f,u,qu]=pick([[8,'タコの 足は 8本','本','何本'],[6,'カブトムシの 足は 6本','本','何本'],[4,'犬の 足は 4本','本','何本'],[2,'ウサギの 耳は 2つ','つ','いくつ']]);const k=R(2,9);return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">${f}です。<span class="n">${k}</span>ひきでは ぜんぶで ${qu}？</div><div class="big pop">${BOX()} ${u}</div>`,ans:n*k,show:`${n} × ${k} ＝ ${n*k}`,key:`f${n}x${k}`,unit:u,m:{op:'xs',a:k,b:n}})}
  const left=m===1;return num({ask:'？に 入る 数は 何？',html:`<div class="big pop">${left?BOX():a} × ${left?b:BOX()} ＝ ${p}</div>`,ans:left?a:b,show:`${a} × ${b} ＝ ${p}`,key:`${left?'L':'R'}${a}x${b}`,m:{op:'xinv',k:left?b:a,p}})}
 /* ★★★★ スーパー：かけ算の きまり、九九を こえる かけ算（10〜12の だん・何十×）、かけ算と たしひき、分ける お話（わり算の 先どり）、おつり */
 if(d===3){const m=R(0,5);
  if(m===0){const b2=R(2,9);return num({ask:'かけ算の きまりを つかおう',html:`<div class="big pop" style="--bs:.82">${a} × ${b2} は、${a} × ${b2-1} より<br>${BOX()} 大きい</div>`,ans:a,show:`${a}×${b2}＝${a*b2}、${a}×${b2-1}＝${a*(b2-1)} → ${a} 大きい`,key:`km${a}x${b2}`,m:{op:'kimari',a,b:b2}})}
  if(m===1){const A=R(10,12),b2=R(2,9),sw=Math.random()<.5;return num({ask:'九九を こえる かけ算<br><small>10と いくつに 分けて 考えよう</small>',html:`<div class="big pop">${sw?b2:A} × ${sw?A:b2} ＝ ${BOX()}</div>`,ans:A*b2,show:`${sw?b2:A} × ${sw?A:b2} ＝ ${A*b2}`,key:`xb${A}x${b2}${sw?'s':''}`,m:{op:'xbig',a:A,b:b2}})}
  if(m===2){const c=R(1,9),plus=Math.random()<.5||p<=c;const ans=plus?p+c:p-c;return num({ask:'かけ算を 先に 計算しよう',html:`<div class="big pop">${a} × ${b} ${plus?'＋':'−'} ${c} ＝ ${BOX()}</div>`,ans,show:`${a}×${b}＝${p}、${p}${plus?'＋':'−'}${c}＝${ans}`,key:`xp${a}x${b}${plus?'+':'-'}${c}`,m:{op:'x+',a,b,c,plus:plus?1:0}})}
  if(m===3){const it=pick(CNT),b2=R(2,9),pp=a*b2;return num({ask:'お話を 読んで 答えよう<br><small>3年の 先どり：同じ 数ずつ 分ける</small>',html:`<div class="story kl">${it}が <span class="n">${pp}</span>こ あります。<span class="n">${a}</span>人で 同じ 数ずつ 分けると、1人分は 何こ？</div><div class="big pop">${BOX()} こ</div>`,ans:b2,show:`${a} × ${b2} ＝ ${pp} だから 1人分は ${b2}こ`,key:`dv${pp}/${a}`,unit:'こ',m:{op:'div',p:pp,a,b:b2}})}
  if(m===4){const A=R(2,9)*10,b2=R(2,9);return num({ask:'何十の かけ算<br><small>10が 何こ分か 考えよう</small>',html:`<div class="big pop">${A} × ${b2} ＝ ${BOX()}</div>`,ans:A*b2,show:`${A} × ${b2} ＝ ${A*b2}`,key:`xt${A}x${b2}`,m:{op:'x10',a:A,b:b2}})}
  {const a2=R(5,9),b2=R(2,9),cost=a2*b2;return num({ask:'お話を 読んで 答えよう',html:`<div class="story kl">1こ <span class="n">${a2}</span>円の あめを <span class="n">${b2}</span>こ 買います。100円 出すと、おつりは 何円？</div><div class="big pop">${BOX()} 円</div>`,ans:100-cost,show:`${a2}×${b2}＝${cost}、100−${cost}＝${100-cost}`,key:`ot${a2}x${b2}`,unit:'円',m:{op:'otsuri',a:a2,b:b2}})}}
 return num({ask:`${a}の だんの 九九だよ`,html:`<div class="big pop">${a} × ${b} ＝ ${BOX()}</div>`,ans:p,show:`${a} × ${b} ＝ ${p}`,key:`${a}x${b}`,m:{op:'x',a,b}})}
/* --- ひっ算 --- */
function qHissan(d){const add=Math.random()<.5;let a,b,note='';const T=v=>Math.floor(v/10)%10;
 if(d===0){if(add){const a1=R(1,7),b1=R(1,8-a1),a0=R(0,9),b0=R(0,9-a0);a=a1*10+a0;b=b1*10+b0}else{const a1=R(2,9),b1=R(1,a1-1),a0=R(0,9),b0=R(0,a0);a=a1*10+a0;b=b1*10+b0}}
 else if(d===1){if(add){const a0=R(1,9),b0=R(10-a0,9);a=R(1,8)*10+a0;b=R(1,9-Math.floor(a/10))*10+b0}else{const a0=R(0,8),b0=R(a0+1,9),a1=R(2,9),b1=R(1,a1-1);a=a1*10+a0;b=b1*10+b0}}
 else if(d===2){/* ★★★：2年の はんい（2けた＋2けた＝3けた、3けた±2けた）＋ 3けた どうしの くり上がり・くり下がり 1回（3年の 先どり） */const u=R(0,3);if(add){if(u===0){do{a=R(35,99);b=R(35,99)}while(a+b<100||a%10+b%10<10)}else if(u===1){do{a=R(100,699);b=R(15,99)}while(a%10+b%10<10)}else if(u===2){do{a=R(100,599);b=R(100,399)}while(a%10+b%10>=10||T(a)+T(b)>=10)}else{do{a=R(100,850);b=R(100,999-a)}while(a%10+b%10<10)}}else{if(u===0){do{a=R(100,199);b=R(15,99)}while(a%10>=b%10||a-b<0)}else if(u===1){do{a=R(200,999);b=R(15,99)}while(a%10>=b%10)}else if(u===2){do{a=R(300,999);b=R(100,a-100)}while(a%10<b%10||T(a)<T(b))}else{do{a=R(200,999);b=R(100,a-100)}while(a%10>=b%10)}}}
 else{/* ★★★★ スーパー（3年の 先どり）：くり上がり・くり下がりが 2回、0を またぐ くり下がり、答えが 4けた、1000から ひく */const u=R(0,3);
  if(add){if(u<=1){do{a=R(100,799);b=R(100,899-a)}while(a%10+b%10<10||T(a)+T(b)+1<10);note='くり上がりが 2回 あるよ'}
   else if(u===2){do{a=R(400,999);b=R(300,999)}while(a+b<1000||a%10+b%10<10);note='答えは 4けたに なるよ'}
   else{do{a=R(1,8)*100+R(55,99);b=R(15,99)}while(a%10+b%10<10||T(a)+T(b)+1<10);note='くり上がりが 2回 あるよ'}}
  else{if(u===0){do{a=R(310,999);b=R(111,a-50)}while(a%10>=b%10||T(a)-1>=T(b)||T(a)===0);note='くり下がりが 2回 あるよ'}
   else if(u===1){do{a=R(2,9)*100+R(0,8);b=R(101,a-11)}while(a%10>=b%10);note='十のくらいが 0。百のくらいから じゅんに かりて こよう'}
   else if(u===2){a=R(3,9)*100;do{b=R(111,a-11)}while(b%10===0);note='何百から ひくよ。上の くらいから じゅんに かりて こよう'}
   else{a=1000;do{b=R(101,989)}while(b%10===0);note='1000から ひくよ。上の くらいから じゅんに かりて こよう'}}}
 const ans=add?a+b:a-b,n=Math.max(String(a).length,String(b).length,String(ans).length);
 return{type:'hs',a,b,add,n,ans,show:`${a} ${add?'＋':'−'} ${b} ＝ ${ans}`,key:`${a}${add?'+':'-'}${b}`,ask:d===0?'ひっ算で 計算しよう':(note||(add?'くり上がりに 気を つけよう':'くり下がりに 気を つけよう'))+(d>=2&&a>=100&&b>=100?'<br><small>3年の 先どり</small>':''),m:{op:'hs',a,b,add}}}
/* --- とけい --- */
function clockSVG(h,m){const ma=m*6,ha=(h%12)*30+m*.5;const nums=Array.from({length:12},(_,i)=>{const a=(i+1)*30*Math.PI/180;return`<text x="${(60+Math.sin(a)*40).toFixed(1)}" y="${(60-Math.cos(a)*40+5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#24323b">${i+1}</text>`}).join('');
 const ticks=Array.from({length:60},(_,i)=>{const a=i*6*Math.PI/180,r1=i%5?49.5:46;return`<path d="M${(60+Math.sin(a)*r1).toFixed(1)} ${(60-Math.cos(a)*r1).toFixed(1)}L${(60+Math.sin(a)*53.5).toFixed(1)} ${(60-Math.cos(a)*53.5).toFixed(1)}" stroke="#24323b" stroke-width="${i%5?1.1:2.2}"/>`}).join('');
 return`<svg class="clock" viewBox="0 0 120 120" aria-label="とけい ${h}時${m}分"><circle cx="60" cy="60" r="56" fill="#fffdf3" stroke="#24323b" stroke-width="4"/>${ticks}${nums}<path d="M60 60L${(60+Math.sin(ha*Math.PI/180)*26).toFixed(1)} ${(60-Math.cos(ha*Math.PI/180)*26).toFixed(1)}" stroke="#d62828" stroke-width="5" stroke-linecap="round"/><path d="M60 60L${(60+Math.sin(ma*Math.PI/180)*42).toFixed(1)} ${(60-Math.cos(ma*Math.PI/180)*42).toFixed(1)}" stroke="#24323b" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="60" r="3.5" fill="#24323b"/></svg>`}
const tstr=(h,m)=>`${h}時${m?`${m}分`:''}`;
function qTokei(d){
 const choices=(h,m,step)=>{const ans=tstr(h,m);const set=new Set([ans]);const cand=[tstr(h%12+1,m),tstr(h===1?12:h-1,m),tstr(Math.max(1,Math.min(12,Math.round(m/5)||12)),h*5%60),tstr(h,(m+step)%60),tstr(h,(m+60-step)%60),tstr(h,(m+30)%60)];for(const c of shuf(cand)){if(set.size>=4)break;set.add(c)}while(set.size<4)set.add(tstr(R(1,12),m));return shuf([...set])};
 /* えらぶ もんだいの まちがい 3つ（正かいと かぶらない ように） */
 const pick4=(ans,cand,fill)=>{const set=new Set([ans]);for(const c of shuf(cand)){if(set.size>=4)break;set.add(c)}let g=0;while(set.size<4&&g++<40)set.add(fill());return shuf([...set])};
 const H12=h=>((h-1)%12+12)%12+1;
 /* ★ 5分きざみ（何時・何時半 も まぜる） */
 if(d===0){const h=R(1,12),m=Math.random()<.35?pick([0,30]):R(0,11)*5,ans=tstr(h,m);return{type:'ch',ask:'この とけいは 何時何分？<br><small>みじかい はり＝時、長い はり＝分</small>',html:clockSVG(h,m),ans,ch:choices(h,m,5),show:ans,key:`t${h}:${m}`,m:{op:'tokei',h,m}}}
 /* ★★ 1分きざみ の 読みとり、何分後（1時間の 中で） */
 if(d===1){if(Math.random()<.55){const h=R(1,12);let m=R(1,59);if(m%5===0)m+=R(1,4);const ans=tstr(h,m);return{type:'ch',ask:'この とけいは 何時何分？<br><small>小さい 目もり 1つで 1分</small>',html:clockSVG(h,m),ans,ch:pick4(ans,[tstr(h,m-m%5),tstr(h,Math.min(59,m-m%5+5)),tstr(h%12+1,m),tstr(h,(m+10)%60),tstr(h,m>1?m-1:m+2)],()=>tstr(R(1,12),m)),show:ans,key:`t1${h}:${m}`,m:{op:'tokei',h,m}}}
  const h=R(1,12),add=pick([5,10,15,20,30]),m=R(0,Math.floor((55-add)/5))*5;const ans=tstr(h,m+add);return{type:'ch',ask:`この とけいの <b>${add}分後</b>は 何時何分？`,html:clockSVG(h,m),ans,ch:pick4(ans,[tstr(h,m),tstr(h,(m+add+5)%60),tstr(h%12+1,m+add),tstr(h,Math.max(0,m-add)),tstr(h,(m+add+10)%60)],()=>tstr(R(1,12),m+add)),show:`${tstr(h,m)} の ${add}分後 → ${ans}`,key:`ta${h}:${m}+${add}`,m:{op:'tokei',h,m,add}}}
 /* ★★★ 時を またぐ 何分後・何分前、あと何分、午前・午後、何時間 */
 if(d===2){const k=R(0,4);
  if(k===0){const h=R(1,11),m=R(1,11)*5;const left=60-m;return num({ask:`いま ${tstr(h,m)}。${h+1}時まで あと 何分？`,html:clockSVG(h,m)+`<div class="big pop">あと ${BOX()} 分</div>`,ans:left,show:`${tstr(h,m)} → ${h+1}時 まで ${left}分`,key:`tl${h}:${m}`,unit:'分',m:{op:'tokei2',h,m,left}})}
  if(k===1){const h=R(1,11),m=R(7,11)*5,add=pick([10,15,20,30,40,45].filter(x=>m+x>=60));const tm=h*60+m+add,h2=H12(Math.floor(tm/60)),m2=tm%60;const ans=tstr(h2,m2);return{type:'ch',ask:`この とけいの <b>${add}分後</b>は 何時何分？<br><small>12を こえたら 「時」が 1つ すすむよ</small>`,html:clockSVG(h,m),ans,ch:pick4(ans,[tstr(h,(m+add)%60),tstr(h2,(m2+5)%60),tstr(h,m),tstr(H12(h2+1),m2)],()=>tstr(R(1,12),m2)),show:`${tstr(h,m)} の ${add}分後 → ${ans}`,key:`ta${h}:${m}+${add}`,m:{op:'tokei',h,m,add}}}
  if(k===2){const h=R(2,12),m=R(0,4)*5,sub=pick([10,15,20,30].filter(x=>x>m));const tm=h*60+m-sub,h2=Math.floor(tm/60),m2=tm%60;const ans=tstr(h2,m2);return{type:'ch',ask:`この とけいの <b>${sub}分前</b>は 何時何分？`,html:clockSVG(h,m),ans,ch:pick4(ans,[tstr(h,(m+sub)%60),tstr(h2,(m2+5)%60),tstr(h,m),tstr(H12(h2-1),m2),tstr(h,m2)],()=>tstr(R(1,12),m2)),show:`${tstr(h,m)} の ${sub}分前 → ${ans}`,key:`tb${h}:${m}-${sub}`,m:{op:'tokeiB',h,m,sub}}}
  if(k===3){const items=[['朝ごはんを 食べる',7,'午前'],['学校へ 行く',8,'午前'],['学校から 帰る',3,'午後'],['夕ごはんを 食べる',6,'午後'],['ねる',9,'午後'],['おきる',6,'午前'],['おやつを 食べる',3,'午後'],['2時間目の べんきょうを する',10,'午前'],['おふろに 入る',7,'午後']];const [what,h,ap]=pick(items);return{type:'ch',c1:1,ask:`「${what}」のは たいてい いつ？`,html:`<div class="big kl" style="--bs:1.1">${h}時に ${what}</div>`,ans:`${ap}${h}時`,ch:shuf([`午前${h}時`,`午後${h}時`]),show:`${ap}${h}時`,key:`ap${what}`,m:{op:'ampm',h,ap}}}
  {const h1=R(1,8),len=R(1,4),h2=h1+len;return num({ask:`${h1}時から ${h2}時まで、何時間？`,html:`<div class="big pop" style="--bs:.9">${h1}時 → ${h2}時<br>${BOX()} 時間</div>`,ans:len,show:`${h1}時から ${h2}時までは ${len}時間`,key:`hr${h1}-${h2}`,unit:'時間',m:{op:'hours',h1,h2}})}}
 /* ★★★★ スーパー：何時間何分、午前から 午後まで、時間の たんい、時こくの お話（行き・ぎゃく算）、1分きざみの あと何分 */
 const k=R(0,5);
 if(k===0){const h1=R(1,8),m1=R(0,10)*5,hh=R(1,3),mm=R(1,11)*5,tm=h1*60+m1+hh*60+mm,h2=Math.floor(tm/60),m2=tm%60;if(h2>12)return qTokei(3);const F=(a,b)=>`${a}時間${b}分`,ans=F(hh,mm);
  return{type:'ch',ask:`${tstr(h1,m1)}から ${tstr(h2,m2)}まで、<b>何時間何分</b>？`,html:`<div class="clk2">${clockSVG(h1,m1)}<b class="pop">→</b>${clockSVG(h2,m2)}</div>`,ans,ch:pick4(ans,[F(hh+1,mm),F(hh,(mm+30)%60||30),F(hh===1?2:hh-1,mm),F(hh,60-mm===mm?mm+5:60-mm),F(hh+1,60-mm)],()=>F(R(1,4),R(1,11)*5)),show:`${tstr(h1,m1)} → ${tstr(h2,m2)} は ${ans}`,key:`du${h1}:${m1}+${hh}:${mm}`,m:{op:'dur',h1,m1,h2,m2,hh,mm}}}
 if(k===1){const h1=R(7,11),h2=R(1,7),len=12-h1+h2;return num({ask:`午前${h1}時から 午後${h2}時まで、何時間？<br><small>お昼の 12時で 分けて 考えよう</small>`,html:`<div class="big pop" style="--bs:.8">午前${h1}時 → 午後${h2}時<br>${BOX()} 時間</div>`,ans:len,show:`午前${h1}時→お昼の 12時 が ${12-h1}時間、12時→午後${h2}時 が ${h2}時間。あわせて ${len}時間`,key:`apl${h1}-${h2}`,unit:'時間',m:{op:'ampmlen',h1,h2}})}
 if(k===2){const u=R(0,4);
  if(u===0){const m=R(1,11)*5;return num({ask:'？に 入る 数は？',html:`<div class="big pop">1時間${m}分 ＝ ${BOX()} 分</div>`,ans:60+m,show:`1時間${m}分 ＝ 60分＋${m}分 ＝ ${60+m}分`,key:`tc1h${m}`,unit:'分',m:{op:'tconv'}})}
  if(u===1){const m=R(13,23)*5;return num({ask:'？に 入る 数は？',html:`<div class="big pop">${m}分 ＝ 1時間 ${BOX()} 分</div>`,ans:m-60,show:`${m}分 ＝ 60分＋${m-60}分 ＝ 1時間${m-60}分`,key:`tcm${m}`,unit:'分',m:{op:'tconv'}})}
  if(u===2){const[t,a,sh]=pick([['1日 ＝',24,'1日は 午前 12時間と 午後 12時間で 24時間'],['午前は',12,'午前は 夜の 0時から お昼の 12時までの 12時間'],['2時間 ＝',120,'1時間＝60分。60＋60＝120分'],['1時間半 ＝',90,'1時間＝60分、半分は 30分。60＋30＝90分'],['3時間 ＝',180,'60＋60＋60＝180分']]);const un=a<=24?'時間':'分';return num({ask:'？に 入る 数は？',html:`<div class="big pop">${t} ${BOX()} ${un}</div>`,ans:a,show:sh,key:`tcx${t}`,unit:un,m:{op:'tconv'}})}
  if(u===3){const s=R(1,5)*10;return num({ask:'？に 入る 数は？<br><small>3年の 先どり：1分 ＝ 60びょう</small>',html:`<div class="big pop" style="--bs:.85">1分${s}びょう ＝ ${BOX()} びょう</div>`,ans:60+s,show:`1分${s}びょう ＝ 60びょう＋${s}びょう ＝ ${60+s}びょう`,key:`tcs${s}`,unit:'びょう',m:{op:'tconv'}})}
  {const h=R(2,4),m=R(1,5)*10;return num({ask:'？に 入る 数は？',html:`<div class="big pop">${h}時間${m}分 ＝ ${BOX()} 分</div>`,ans:h*60+m,show:`${h}時間 ＝ ${h*60}分。${h*60}＋${m} ＝ ${h*60+m}分`,key:`tch${h}:${m}`,unit:'分',m:{op:'tconv'}})}}
 if(k===3){const h=R(6,10),m=R(7,11)*5,add=pick([15,20,25,35,40].filter(x=>m+x>=60&&(m+x)%60!==0)),tm=h*60+m+add,h2=Math.floor(tm/60),m2=tm%60,ans=tstr(h2,m2);const [st,en]=pick([['家を 出て','歩くと 学校に つきます。ついたのは'],['公園を 出て','歩くと 家に つきます。ついたのは'],['本を 読みはじめて','読みました。読みおわったのは']]);
  return{type:'ch',ask:'お話を 読んで 答えよう',html:`<div class="story kl"><span class="n">${tstr(h,m)}</span>に ${st}、<span class="n">${add}</span>分 ${en} 何時何分？</div>`,ans,ch:pick4(ans,[tstr(h,(m+add)%60),tstr(h2,(m2+10)%60),tstr(h2+1,m2),tstr(h2,(m2+55)%60),tstr(h,m2)],()=>tstr(R(6,11),m2)),show:`${tstr(h,m)} の ${add}分後 → ${ans}`,key:`ts${h}:${m}+${add}`,m:{op:'tokei',h,m,add}}}
 if(k===4){const h=R(7,11),m=R(0,5)*5,sub=pick([15,20,25,35,40,45].filter(x=>x>m&&(m-x+60)%60!==0)),tm=h*60+m-sub,h2=Math.floor(tm/60),m2=tm%60,ans=tstr(h2,m2);const [goal,way]=pick([['えき','家から えきまで'],['学校','家から 学校まで'],['プール','家から プールまで']]);
  return{type:'ch',ask:'お話を 読んで 答えよう<br><small>つきたい 時こくから、かかる 時間だけ もどそう</small>',html:`<div class="story kl"><span class="n">${tstr(h,m)}</span>に ${goal}に つきたいです。${way} <span class="n">${sub}</span>分 かかります。何時何分に 家を 出れば いいですか。</div>`,ans,ch:pick4(ans,[tstr(h,(m+sub)%60),tstr(h2,(m2+10)%60),tstr(h,m2),tstr(H12(h2-1),m2),tstr(h2,(m2+50)%60)],()=>tstr(R(6,11),m2)),show:`${tstr(h,m)} の ${sub}分前 → ${ans}`,key:`tsb${h}:${m}-${sub}`,m:{op:'tokeiB',h,m,sub}}}
 {const h=R(1,11);let m=R(3,57);if(m%5===0)m+=R(1,2);const left=60-m;return num({ask:`いま ${tstr(h,m)}。${h+1}時まで あと 何分？`,html:clockSVG(h,m)+`<div class="big pop">あと ${BOX()} 分</div>`,ans:left,show:`${tstr(h,m)} → ${h+1}時 まで ${left}分（60−${m}）`,key:`tl1${h}:${m}`,unit:'分',m:{op:'tokei2',h,m,left}})}}
/* --- かず・たんい・かたち（2年〜） --- */
function rulerWin(L){const s=Math.max(0,Math.min(130,L-10));return[s,s+20]}
function rulerSVG(L){const O=12,W=236;let t='';for(let i=0;i<=150;i++){const x=O+i*W/150,hh=i%10?(i%5?6:9):14;t+=`<path d="M${x.toFixed(1)} 36v-${hh}" stroke="#24323b" stroke-width="${i%10?.5:1.1}"/>`;if(i%10===0)t+=`<text x="${x.toFixed(1)}" y="50" font-size="10" text-anchor="middle" font-weight="800" fill="#24323b">${i/10}</text>`}
 const[zs,ze]=rulerWin(L),zx=O+zs*W/150,zw=(ze-zs)*W/150;
 return`<svg class="ruler" viewBox="0 0 260 56"><rect x="${O}" y="5" width="${(L*W/150).toFixed(1)}" height="12" rx="2" fill="#ff9ac0" stroke="#d6428a"/><rect x="${O-6}" y="20" width="${W+12}" height="34" rx="4" fill="#fff6c9" stroke="#24323b" stroke-width="1.4"/>${t}<rect x="${(zx-3).toFixed(1)}" y="1.5" width="${(zw+6).toFixed(1)}" height="53" rx="5" fill="none" stroke="#e5484d" stroke-width="1.6" stroke-dasharray="4 2.5"/></svg>`}
/* はしの ところを 大きく（2cmぶんを かくだい）。cmの 数字が 切れないよう 左右に よゆう */
function rulerZoom(L){const O=18,W=224,[s,e]=rulerWin(L),win=e-s,X=v=>O+(v-s)*W/win;let t='';
 for(let i=s;i<=e;i++){const x=X(i),hh=i%10?(i%5?14:22):34;t+=`<path d="M${x.toFixed(1)} 40v${hh}" stroke="${i%10?'#24323b':'#2a6fd6'}" stroke-width="${i%10?(i%5?1.3:1.9):2.8}"/>`;if(i%10===0)t+=`<text x="${x.toFixed(1)}" y="92" font-size="19" text-anchor="middle" font-weight="900" fill="#2a6fd6">${i/10}</text>`}
 const x0=X(s),x1=X(L);
 return`<div class="zoomwrap"><span class="zl">🔍 赤い わくの 中を 大きく したよ（青い 線と 数字が 1cm ごと）</span><svg class="ruler zoom" viewBox="0 0 260 100"><rect x="${O-12}" y="38" width="${W+24}" height="60" rx="6" fill="#fff6c9" stroke="#24323b" stroke-width="1.6"/>${t}<rect x="${(s>0?O-12:x0).toFixed(1)}" y="12" width="${(x1-(s>0?O-12:x0)).toFixed(1)}" height="22" rx="3" fill="#ff9ac0" stroke="#d6428a" stroke-width="1.2"/>${s>0?`<path d="M${(O-9).toFixed(1)} 12 l-3 4 3 4 -3 4 3 4 -3 4 3 2" fill="#fff" stroke="#d6428a" stroke-width="1"/>`:''}<path d="M${x1.toFixed(1)} 34 V 74" stroke="#e5484d" stroke-width="2" stroke-dasharray="3 2"/><path d="M${(x1-6).toFixed(1)} 3 l6 7 6-7z" fill="#e5484d"/></svg></div>`}
const SHAPES={tri:(c)=>`<polygon points="50,10 92,88 8,88" fill="${c}" stroke="#24323b" stroke-width="3" stroke-linejoin="round"/>`,rtri:(c)=>`<polygon points="12,10 12,90 90,90" fill="${c}" stroke="#24323b" stroke-width="3" stroke-linejoin="round"/><path d="M12 76h14v14" fill="none" stroke="#24323b" stroke-width="2"/>`,sq:(c)=>`<rect x="14" y="14" width="72" height="72" fill="${c}" stroke="#24323b" stroke-width="3"/>`,rect:(c)=>`<rect x="6" y="26" width="88" height="48" fill="${c}" stroke="#24323b" stroke-width="3"/>`,quad:(c)=>`<polygon points="20,18 88,28 78,88 10,70" fill="${c}" stroke="#24323b" stroke-width="3" stroke-linejoin="round"/>`,penta:(c)=>`<polygon points="50,8 92,40 76,90 24,90 8,40" fill="${c}" stroke="#24323b" stroke-width="3" stroke-linejoin="round"/>`,circ:(c)=>`<circle cx="50" cy="50" r="40" fill="${c}" stroke="#24323b" stroke-width="3"/>`,open:(c)=>`<path d="M14 14 L86 20 L80 86 L22 74" fill="none" stroke="#24323b" stroke-width="3" stroke-linejoin="round"/>`};
const shapeSVG=(k,c='#ffd23f')=>`<svg class="shape" viewBox="0 0 100 100">${SHAPES[k](c)}</svg>`;
const SHN={tri:'三角形',rtri:'直角三角形',sq:'正方形',rect:'長方形',quad:'四角形',penta:'五角形',circ:'まる',open:'とじていない 形'};
function kanNum(n){const u=['','一','二','三','四','五','六','七','八','九'];let s='';const th=Math.floor(n/1000),h=Math.floor(n%1000/100),t=Math.floor(n%100/10),o=n%10;if(th)s+=(th>1?u[th]:'')+'千';if(h)s+=(h>1?u[h]:'')+'百';if(t)s+=(t>1?u[t]:'')+'十';if(o)s+=u[o];return s||'〇'}
function qSansu2(d){const k=d===2?pick([0,1,2,3,4,4,5,5,6,6,7,7]):R(0,d===0?5:7);
 if(d===0){
  if(k===0){const L=R(2,14)*10;return num({ask:'テープの 長さは 何cm？',fig:`${rulerSVG(L)}${rulerZoom(L)}`,html:`<div class="big pop">${BOX()} cm</div>`,ans:L/10,show:`${L/10}cm`,key:`r${L}`,unit:'cm',m:{op:'ruler'}})}
  if(k===1){const c=R(1,9);return num({ask:'？に 入る 数は？',html:`<div class="big pop">${c}cm ＝ ${BOX()} mm</div>`,ans:c*10,show:`${c}cm＝${c*10}mm`,key:`cm${c}`,unit:'mm',m:{op:'tani'}})}
  if(k===2){const n=R(101,999);return{type:'ch',ask:'この 数を 数字で 書くと？',html:`<div class="big kl" style="--bs:1.6">${kanNum(n)}</div>`,ans:String(n),ch:(()=>{const c=[String(n),String(n+10>999?n-10:n+10),String(n%10===0?n+1:n-n%10),String(Math.floor(n/100)*100+n%10),String(n+100>999?n-100:n+100),String(n%10===9?n-1:n+1)].filter((v,i,a)=>a.indexOf(v)===i);return shuf([c[0],...shuf(c.slice(1)).slice(0,3)])})(),show:`${kanNum(n)} ＝ ${n}`,key:`kn${n}`,m:{op:'kazu',n}}}
  if(k===3){const n=R(201,898);const bigger=Math.random()<.5;const o=n+pick([1,10,100,-1,-10,-100]);const ans=bigger?String(Math.max(n,o)):String(Math.min(n,o));return{type:'ch',c1:1,ask:`${bigger?'大きい':'小さい'}のは どっち？`,html:'',ans,ch:shuf([String(n),String(o)]),show:`${ans} の ほうが ${bigger?'大きい':'小さい'}`,key:`cmp${n}:${o}`,m:{op:'cmp'}}}
  if(k===5){const h=R(1,9),t=R(1,9);const n=h*100+t*10;return num({ask:'？に 入る 数は？',html:`<div class="big pop" style="--bs:.85">100を ${h}こ、10を ${t}こ あわせた 数は ${BOX()}</div>`,ans:n,show:`100が ${h}こで ${h*100}、10が ${t}こで ${t*10} → ${n}`,key:`ko${n}`,m:{op:'kousei',h,t}})}
  const want=pick(['tri','sq','circ','rect']);const others=shuf(Object.keys(SHAPES).filter(x=>x!==want&&x!=='open'&&x!=='penta'&&!(want==='sq'&&x==='rect')&&!(want==='rect'&&x==='sq')&&!(want==='tri'&&x==='rtri'))).slice(0,2);return{type:'ch',ask:`${SHN[want]}は どれ？`,html:'',ans:want,ch:shuf([want,...others]),svg:1,show:SHN[want],key:`sh${want}${others.join('')}`,m:{op:'shape',want}}}
 if(d===1){
  if(k===0){const L=R(11,145);return num({ask:'テープの 長さは 何mm？',fig:`${rulerSVG(L)}${rulerZoom(L)}`,html:`<div class="big pop">${BOX()} mm</div>`,ans:L,show:`${Math.floor(L/10)}cm${L%10?L%10+'mm':''}＝${L}mm`,key:`rm${L}`,unit:'mm',m:{op:'ruler'}})}
  if(k===1){const c=R(1,9),mm=R(1,9);return num({ask:'？に 入る 数は？',html:`<div class="big pop">${c}cm${mm}mm ＝ ${BOX()} mm</div>`,ans:c*10+mm,show:`${c}cm${mm}mm＝${c*10+mm}mm`,key:`cmm${c}.${mm}`,unit:'mm',m:{op:'tani'}})}
  if(k===2){const l=R(1,5);return num({ask:'？に 入る 数は？',html:`<div class="big pop">${l}L ＝ ${BOX()} dL</div>`,ans:l*10,show:`${l}L＝${l*10}dL`,key:`L${l}`,unit:'dL',m:{op:'tani'}})}
  if(k===3){const n=R(1001,9999);return{type:'ch',ask:'この 数を 数字で 書くと？',html:`<div class="big kl" style="--bs:1.4">${kanNum(n)}</div>`,ans:String(n),ch:(()=>{const c=[String(n),String(n+1000>9999?n-1000:n+1000),String(n%100===0?n+1:n-n%100),String(n+(n%10===9?-1:1)),String(n%10===0?n+10:n-n%10),String(n+100>9999?n-100:n+100)].filter((v,i,a)=>a.indexOf(v)===i);return shuf([c[0],...shuf(c.slice(1)).slice(0,3)])})(),show:`${kanNum(n)} ＝ ${n}`,key:`kn${n}`,m:{op:'kazu',n}}}
  if(k===4){const n=R(1000,9999);const pos=R(0,3),nm=['一','十','百','千'][pos],dg=Math.floor(n/[1,10,100,1000][pos])%10;return num({ask:`${n} の ${nm}のくらいの 数字は？`,html:`<div class="big pop" style="letter-spacing:.12em">${n}</div><div class="big pop"><span style="font-size:.55em">${nm}のくらいの 数字は</span> ${BOX()}</div>`,ans:dg,show:`${n} の ${nm}のくらいは ${dg}`,key:`pl${n}.${pos}`,m:{op:'kurai',n,pos}})}
  if(k===5){const want=pick(['rtri','rect','sq','quad']);const others=shuf(Object.keys(SHAPES).filter(x=>x!==want&&x!=='penta'&&x!=='open'&&!(want==='quad'&&(x==='sq'||x==='rect'))&&!(want==='rect'&&x==='sq'))).slice(0,2);return{type:'ch',ask:`${SHN[want]}は どれ？`,html:'',ans:want,ch:shuf([want,...others]),svg:1,show:SHN[want],key:`sh${want}${others.join('')}`,m:{op:'shape',want}}}
  if(k===7){const n=R(11,99)*10;return num({ask:'？に 入る 数は？',html:`<div class="big pop" style="--bs:.9">${n}は 10を ${BOX()}こ あつめた 数</div>`,ans:n/10,show:`${n}は 10が ${n/10}こ`,key:`ten${n}`,m:{op:'kousei',n}})}
  const vals=graphVals();const best=vals.reduce((a,b)=>b[1]>a[1]?b:a);return{type:'ch',ask:'グラフを 見て 答えよう。いちばん 多いのは？',html:graphSVG(vals),ans:best[0],ch:shuf(vals.map(v=>v[0])),show:`${best[0]}（${best[1]}こ）`,key:`gr${vals.map(v=>v[1]).join('')}`,m:{op:'graph'}}}
 if(d===2){
  if(k===0){const a=R(1,6),b=R(1,9),c=R(1,5),e=R(1,9),s=(a+c)*10+b+e;return num({ask:'あわせた 長さは 何mm？',html:`<div class="big pop" style="--bs:.8">${a}cm${b}mm ＋ ${c}cm${e}mm<br>＝ ${BOX()} mm</div>`,ans:s,show:`${a*10+b}mm＋${c*10+e}mm＝${s}mm`,key:`add${a}${b}${c}${e}`,unit:'mm',m:{op:'tani'}})}
  if(k===1){const dl=R(1,9);return num({ask:'のこりは 何dL？',html:`<div class="big pop">1L − ${dl}dL ＝ ${BOX()} dL</div>`,ans:10-dl,show:`10dL−${dl}dL＝${10-dl}dL`,key:`sub${dl}`,unit:'dL',m:{op:'tani'}})}
  if(k===2){const a=R(1,4),b=R(10,90);return num({ask:'？に 入る 数は？',html:`<div class="big pop">${a}m${b}cm ＝ ${BOX()} cm</div>`,ans:a*100+b,show:`${a}m${b}cm＝${a*100+b}cm`,key:`mm${a}.${b}`,unit:'cm',m:{op:'tani'}})}
  if(k===3){const dl=R(1,9);return num({ask:'？に 入る 数は？',html:`<div class="big pop">${dl}dL ＝ ${BOX()} mL</div>`,ans:dl*100,show:`${dl}dL＝${dl*100}mL`,key:`ml${dl}`,unit:'mL',m:{op:'tani'}})}
  if(k===4){const shape=pick([['sq',4],['tri',3],['rect',4],['rtri',3]]);const which=Math.random()<.5;return num({ask:`この ${SHN[shape[0]]}の ${which?'へん':'ちょう点'}は いくつ？`,html:shapeSVG(shape[0],'#8fd14f')+`<div class="big pop">${BOX()} つ</div>`,ans:shape[1],show:`${SHN[shape[0]]}の ${which?'へん':'ちょう点'}は ${shape[1]}つ`,key:`hen${shape[0]}${which?1:0}`,unit:'つ',m:{op:'hen'}})}
  if(k===5){const [q,a,w]=pick([['はこの 形の めんは いくつ？',6,[4,8]],['はこの 形の へんは いくつ？',12,[8,6]],['はこの 形の ちょう点は いくつ？',8,[6,12]],['さいころの 形の めんは ぜんぶ 何の 形？','正方形',['長方形','三角形']]]);return{type:'ch',ask:q,html:boxSVG(),ans:String(a),ch:shuf([String(a),...w.map(String)]),show:`${q} → ${a}`,key:`box${a}`,m:{op:'hako'}}}
  if(k===7){const big=Math.random()<.4,step=big?100:10,a0=big?0:R(1,8)*100,i=pick([1,2,3,4,6,7,8,9]);return num({ask:'数の 線。？の ところの 数は 何？<br><small>1目もりが いくつ分かを 先に 考えよう</small>',html:numlineSVG(a0,step,i)+`<div class="big pop">${BOX()}</div>`,ans:a0+step*i,show:`1目もりは ${step}。${a0+step*(i<5?0:5)}から ${Math.abs(i-(i<5?0:5))}目もり すすんで ${a0+step*i}`,key:`nl${a0}.${step}.${i}`,m:{op:'numline',step}})}
  const m=pick([2,3,4,8]);const wrong=shuf([2,3,4,8].filter(x=>x!==m)).slice(0,2);return{type:'ch',ask:`色が ぬってある ところは ぜんたいの 何分の一？`,html:fracSVG(m),ans:`${m}分の1`,ch:shuf([m,...wrong].map(x=>`${x}分の1`)),show:`同じ 大きさ ${m}こに 分けた 1つ分 → ${m}分の1`,key:`fr${m}`,m:{op:'frac',m}}}
 /* ★★★★ スーパー：10000までの 数、＞＜＝、長さ・かさの 計算、3年の たんい（km・kg）、まわりの 長さ、分数の 大きさ、グラフの 計算、はこの へん */
 if(k===0){const u=R(0,5);
  if(u>=4){const[step,a0]=pick([[1000,0],[100,R(1,8)*1000],[100,R(1,8)*1000],[50,R(0,8)*500],[5,R(1,18)*50]]),i=pick([1,2,3,4,6,7,8,9]);return num({ask:'数の 線。？の ところの 数は 何？<br><small>1目もりが いくつ分かを 先に 考えよう</small>',html:numlineSVG(a0,step,i)+`<div class="big pop">${BOX()}</div>`,ans:a0+step*i,show:`1目もりは ${step}。${a0+step*(i<5?0:5)}から ${Math.abs(i-(i<5?0:5))}目もり すすんで ${a0+step*i}`,key:`nl${a0}.${step}.${i}`,m:{op:'numline',step}})}
  if(u===0){const n=R(2,10);return num({ask:'？に 入る 数は？',html:`<div class="big pop" style="--bs:.85">1000を ${n}こ あつめた 数は ${BOX()}</div>`,ans:n*1000,show:`1000が ${n}こで ${n*1000}`,key:`b1k${n}`,m:{op:'big',t:`1000が 10こで 10000（一万）だよ。`}})}
  if(u===1){const n=R(11,99);return num({ask:'？に 入る 数は？',html:`<div class="big pop" style="--bs:.85">${n*100}は 100を ${BOX()}こ あつめた 数</div>`,ans:n,show:`${n*100}は 100が ${n}こ`,key:`b100${n}`,m:{op:'big',t:n%10?`100が 10こで 1000。${Math.floor(n/10)*1000}は 100が ${Math.floor(n/10)*10}こ、のこりの ${n%10*100}は 100が ${n%10}こ。`:`100が 10こで 1000。${n*100}は 1000が ${n/10}こ だから、100が ${n}こ。`}})}
  if(u===2){const dd=pick([1,10,100,1000]);return num({ask:'？に 入る 数は？',html:`<div class="big pop" style="--bs:.85">10000より ${dd} 小さい 数は ${BOX()}</div>`,ans:10000-dd,show:`10000 − ${dd} ＝ ${10000-dd}`,key:`b10k-${dd}`,m:{op:'big',t:`10000は 1000が 10こ。数の 線で ${dd}だけ 左に もどると ${10000-dd}。`}})}
  {const [n,dd]=pick([[R(1,8)*1000+999,1],[R(1,8)*1000+990,10],[R(1,8)*1000+900,100],[R(1,8)*1000+R(1,8)*100+99,1],[R(1,8)*1000+R(1,8)*100+90,10]]);return num({ask:'？に 入る 数は？',html:`<div class="big pop" style="--bs:.85">${n}より ${dd} 大きい 数は ${BOX()}</div>`,ans:n+dd,show:`${n} ＋ ${dd} ＝ ${n+dd}`,key:`bup${n}+${dd}`,m:{op:'big',t:`${n}に ${dd}を たすと、くらいが くり上がって ${n+dd}。`}})}}
 if(k===1){const u=R(0,3);let L,Rt,lv,rv,ex;
  if(u===0){const a=R(1,4),b=a*100+pick([-30,-10,0,10,30,60]);L=`${a}m`;Rt=`${b}cm`;lv=a*100;rv=b;ex=`${a}m＝${a*100}cm。${a*100}cm と ${b}cm を くらべる`}
  else if(u===1){const l=R(1,3),dl=R(1,9),x=l*10+dl+pick([-2,-1,0,1,2]);L=`${l}L${dl}dL`;Rt=`${x}dL`;lv=l*10+dl;rv=x;ex=`${l}L${dl}dL＝${l*10+dl}dL。${l*10+dl}dL と ${x}dL を くらべる`}
  else if(u===2){const a=R(2,9),b=R(2,9),c=R(2,9),e=R(2,9);L=`${a}×${b}`;Rt=`${c}×${e}`;lv=a*b;rv=c*e;ex=`${a}×${b}＝${a*b}、${c}×${e}＝${c*e}`}
  else{const n=R(1000,9989),o=Math.max(1000,n+pick([1,-1,10,-10,100,-100,0]));L=String(n);Rt=String(o);lv=n;rv=o;ex='上の くらいから じゅんに くらべる'}
  const ans=lv>rv?'＞':lv<rv?'＜':'＝';return{type:'ch',ask:'？に 入る しるしは どれ？<br><small>口が ひらいて いる ほうが 大きい</small>',html:`<div class="big pop" style="--bs:.9">${L} <span class="box">？</span> ${Rt}</div>`,ans,ch:['＞','＜','＝'],chh:{'＞':'<b class="pop" style="font-size:1.5em">＞</b><br><small>左が 大きい</small>','＜':'<b class="pop" style="font-size:1.5em">＜</b><br><small>右が 大きい</small>','＝':'<b class="pop" style="font-size:1.5em">＝</b><br><small>同じ</small>'},show:`${L} ${ans} ${Rt}`,key:`fj${L}:${Rt}`,m:{op:'fuji',ex}}}
 if(k===2){const u=R(0,3);
  if(u===0){const a=R(1,3),b=R(4,9)*10,c=R(4,9)*10;const s=a*100+b+c;return num({ask:'あわせた 長さは 何cm？',html:`<div class="big pop" style="--bs:.8">${a}m${b}cm ＋ ${c}cm<br>＝ ${BOX()} cm</div>`,ans:s,show:`${a*100+b}cm＋${c}cm＝${s}cm`,key:`a2m${a}.${b}+${c}`,unit:'cm',m:{op:'tani'}})}
  if(u===1){const a=R(2,5),b=R(1,a-1),c=R(1,9)*10;const s=a*100-(b*100+c);return num({ask:'のこりの 長さは 何cm？',html:`<div class="big pop" style="--bs:.8">${a}m − ${b}m${c}cm<br>＝ ${BOX()} cm</div>`,ans:s,show:`${a*100}cm−${b*100+c}cm＝${s}cm`,key:`s2m${a}-${b}.${c}`,unit:'cm',m:{op:'tani'}})}
  if(u===2){const a=R(1,4),b=R(3,9),c=R(1,4),e=R(11-b,9);const s=(a+c)*10+b+e;return num({ask:'あわせた かさは 何dL？',html:`<div class="big pop" style="--bs:.8">${a}L${b}dL ＋ ${c}L${e}dL<br>＝ ${BOX()} dL</div>`,ans:s,show:`${a*10+b}dL＋${c*10+e}dL＝${s}dL`,key:`a2L${a}${b}${c}${e}`,unit:'dL',m:{op:'tani'}})}
  {const a=R(5,9),b=R(0,7),c=R(1,a-2),e=R(b+1,9);const s=a*10+b-(c*10+e);return num({ask:'ちがいは 何mm？',html:`<div class="big pop" style="--bs:.8">${a}cm${b?b+'mm':''} − ${c}cm${e}mm<br>＝ ${BOX()} mm</div>`,ans:s,show:`${a*10+b}mm−${c*10+e}mm＝${s}mm`,key:`s2c${a}${b}${c}${e}`,unit:'mm',m:{op:'tani'}})}}
 if(k===3){const u=R(0,2);
  if(u===0){const a=R(1,5),b=R(1,9)*100;return num({ask:'？に 入る 数は？<br><small>3年の 先どり：1km ＝ 1000m</small>',html:`<div class="big pop" style="--bs:.85">${a}km${b}m ＝ ${BOX()} m</div>`,ans:a*1000+b,show:`${a}km＝${a*1000}m。${a*1000}＋${b}＝${a*1000+b}m`,key:`km${a}.${b}`,unit:'m',m:{op:'tani3'}})}
  if(u===1){const a=R(1,9);return num({ask:'？に 入る 数は？<br><small>3年の 先どり：1kg ＝ 1000g</small>',html:`<div class="big pop">${a}kg ＝ ${BOX()} g</div>`,ans:a*1000,show:`1kg＝1000g だから ${a}kg＝${a*1000}g`,key:`kg${a}`,unit:'g',m:{op:'tani3'}})}
  {const a=R(2,9);return num({ask:'？に 入る 数は？<br><small>3年の 先どり：1km ＝ 1000m</small>',html:`<div class="big pop">${a*1000}m ＝ ${BOX()} km</div>`,ans:a,show:`1000mが ${a}こで ${a}km`,key:`mk${a}`,unit:'km',m:{op:'tani3'}})}}
 if(k===4){const u=R(0,2);
  if(u===0){const a=R(2,12);return num({ask:'正方形の まわりの 長さは 何cm？',html:periSVG('sq',a)+`<div class="big pop">${BOX()} cm</div>`,ans:a*4,show:`正方形は 4つの へんが 同じ 長さ。${a}＋${a}＋${a}＋${a}＝${a*4}cm`,key:`prs${a}`,unit:'cm',m:{op:'mawari'}})}
  if(u===1){const a=R(2,9),b=R(a+1,14);return num({ask:'長方形の まわりの 長さは 何cm？',html:periSVG('rect',a,b)+`<div class="big pop">${BOX()} cm</div>`,ans:(a+b)*2,show:`むかいあう へんは 同じ 長さ。${a}＋${b}＋${a}＋${b}＝${(a+b)*2}cm`,key:`prr${a}x${b}`,unit:'cm',m:{op:'mawari'}})}
  {const a=R(3,9),b=R(3,9),c=R(Math.abs(a-b)+2,Math.min(12,a+b-1));return num({ask:'三角形の まわりの 長さは 何cm？',html:periSVG('tri',a,b,c)+`<div class="big pop">${BOX()} cm</div>`,ans:a+b+c,show:`${a}＋${b}＋${c}＝${a+b+c}cm`,key:`prt${a}.${b}.${c}`,unit:'cm',m:{op:'mawari'}})}}
 if(k===5){const m=pick([2,3,4]),q=R(2,m===2?9:m===3?6:5),n=m*q,it=pick(CNT);return num({ask:'分数の 大きさ<br><small>同じ 数ずつ 分けた 1つ分</small>',html:`${dotsSVG(n)}<div class="big pop" style="--bs:.85">${it} ${n}この ${m}分の1は ${BOX()} こ</div>`,ans:q,show:`${n}こを 同じ 数ずつ ${m}つに 分けると 1つ分は ${q}こ（${m}×${q}＝${n}）`,key:`bun${n}/${m}`,unit:'こ',m:{op:'bun',n,mm:m,q}})}
 if(k===6){const vals=graphVals();const srt=vals.slice().sort((a,b)=>b[1]-a[1]);if(Math.random()<.5){const tot=vals.reduce((a,b)=>a+b[1],0);return num({ask:'グラフを 見て 答えよう。ぜんぶで 何こ？',html:graphSVG(vals)+`<div class="big pop">${BOX()} こ</div>`,ans:tot,show:`${vals.map(v=>v[1]).join('＋')}＝${tot}こ`,key:`grt${vals.map(v=>v[1]).join('')}`,unit:'こ',m:{op:'graph2'}})}
  const A=srt[0],Bm=srt[2];return num({ask:`グラフを 見て 答えよう。${A[0]}と ${Bm[0]}の ちがいは 何こ？`,html:graphSVG(vals)+`<div class="big pop">${BOX()} こ</div>`,ans:A[1]-Bm[1],show:`${A[0]} ${A[1]}こ − ${Bm[0]} ${Bm[1]}こ ＝ ${A[1]-Bm[1]}こ`,key:`grd${vals.map(v=>v[1]).join('')}`,unit:'こ',m:{op:'graph2'}})}
 {const a=R(2,5),b=R(a+1,7),c=R(b+1,9);const u=R(0,2);
  if(u===0){const w=pick([a,b,c]);return num({ask:`はこの 形。${w}cmの へんは 何本？`,html:boxSVG()+`<div class="story kl">たて ${a}cm・よこ ${b}cm・高さ ${c}cmの はこ</div><div class="big pop">${BOX()} 本</div>`,ans:4,show:`同じ 長さの へんは 4本ずつ（たて 4本・よこ 4本・高さ 4本で ぜんぶ 12本）`,key:`hk4${a}${b}${c}${w}`,unit:'本',m:{op:'hako'}})}
  if(u===1){const e=R(2,9);return num({ask:'さいころの 形。へんを ぜんぶ あわせた 長さは 何cm？',html:boxSVG()+`<div class="story kl">1つの へんが ${e}cmの さいころの 形</div><div class="big pop">${BOX()} cm</div>`,ans:e*12,show:`へんは ぜんぶで 12本。${e}cmが 12本で ${e*12}cm（${e}×10＝${e*10} と ${e}×2＝${e*2}）`,key:`hk12${e}`,unit:'cm',m:{op:'hako'}})}
  return num({ask:'はこの 形。へんを ぜんぶ あわせた 長さは 何cm？',html:boxSVG()+`<div class="story kl">たて ${a}cm・よこ ${b}cm・高さ ${c}cmの はこ</div><div class="big pop">${BOX()} cm</div>`,ans:(a+b+c)*4,show:`たて・よこ・高さが 4本ずつ。${a}＋${b}＋${c}＝${a+b+c}、${a+b+c}が 4つ分で ${(a+b+c)*4}cm`,key:`hkall${a}${b}${c}`,unit:'cm',m:{op:'hako'}})}}
/* グラフの 数（3つとも ちがう 数に する） */
function graphVals(){let v;do{v=[R(2,9),R(2,9),R(2,9)]}while(v[0]===v[1]||v[1]===v[2]||v[0]===v[2]);return v.map((x,i)=>[['りんご','みかん','バナナ'][i],x])}
function graphSVG(vals){const W=240,H=120,bw=40;return`<svg class="graph" viewBox="0 0 ${W} ${H+30}">${[0,1,2,3,4,5,6,7,8,9,10].map(v=>`<line x1="30" x2="${W}" y1="${H-v*10}" y2="${H-v*10}" stroke="${v%2?'#eee':'#ccc'}"/>${v%2?'':`<text x="24" y="${H-v*10+4}" font-size="10" text-anchor="end">${v}</text>`}`).join('')}${[0,1,2].map(i=>{const h=vals[i][1]*10;return`<rect x="${40+i*70}" y="${H-h}" width="${bw}" height="${h}" fill="${['#e5484d','#ff9a4d','#ffd23f'][i]}" stroke="#24323b" stroke-width="2"/><text x="${60+i*70}" y="${H+18}" text-anchor="middle" font-size="12" font-weight="800">${vals[i][0]}</text>`}).join('')}<line x1="30" x2="${W}" y1="${H}" y2="${H}" stroke="#24323b" stroke-width="2"/></svg>`}
const boxSVG=()=>`<svg class="shape" viewBox="0 0 100 100"><polygon points="20,35 60,35 60,85 20,85" fill="#9fd8ff" stroke="#24323b" stroke-width="3"/><polygon points="20,35 40,15 80,15 60,35" fill="#c9ecff" stroke="#24323b" stroke-width="3"/><polygon points="60,35 80,15 80,65 60,85" fill="#6fb8e8" stroke="#24323b" stroke-width="3"/></svg>`;
/* まわりの 長さの 図（へんに 長さを 書く） */
function periSVG(kind,a,b,c){const T=(x,y,t,an='middle')=>`<text x="${x}" y="${y}" text-anchor="${an}" font-size="14" font-weight="800" fill="#24323b">${t}cm</text>`;
 if(kind==='sq')return`<svg class="shape peri" viewBox="0 0 180 124"><rect x="50" y="14" width="80" height="80" fill="#ffd9a8" stroke="#24323b" stroke-width="3"/><path d="M50 82h12v12" fill="none" stroke="#24323b" stroke-width="1.5"/>${T(90,112,a)}</svg>`;
 if(kind==='rect')return`<svg class="shape peri" viewBox="0 0 180 124"><rect x="16" y="24" width="112" height="62" fill="#bfe6ff" stroke="#24323b" stroke-width="3"/><path d="M16 74h12v12" fill="none" stroke="#24323b" stroke-width="1.5"/>${T(72,106,b)}${T(134,60,a,'start')}</svg>`;
 return`<svg class="shape peri" viewBox="0 0 180 124"><polygon points="34,96 144,96 70,18" fill="#c9f0b0" stroke="#24323b" stroke-width="3" stroke-linejoin="round"/>${T(89,114,a)}${T(114,52,b,'start')}${T(46,52,c,'end')}</svg>`}
/* ○を ならべた 図（分数の 大きさ） */
function dotsSVG(n){const cols=n<=10?n:Math.ceil(n/2),rows=Math.ceil(n/cols),s=22;let t='';for(let i=0;i<n;i++){t+=`<circle cx="${12+(i%cols)*s}" cy="${12+Math.floor(i/cols)*s}" r="8" fill="#ffb3c7" stroke="#24323b" stroke-width="2"/>`}return`<svg class="dots" viewBox="0 0 ${cols*s+2} ${rows*s+2}" style="width:min(100%,${cols*30}px);display:block;margin:4px auto">${t}</svg>`}
/* 数の 線（数直線）：10目もり。はしと まん中に 数字、？の ところに 赤い やじるし */
function numlineSVG(a0,step,idx){const X=i=>24+i*27.2;let t='';for(let i=0;i<=10;i++){const big=i%5===0;t+=`<path d="M${X(i).toFixed(1)} ${big?30:36}V58" stroke="#24323b" stroke-width="${big?2.6:1.6}"/>`;if(big)t+=`<text x="${X(i).toFixed(1)}" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#24323b">${a0+step*i}</text>`}
 return`<svg class="numline" viewBox="0 0 320 86"><path d="M10 47H310" stroke="#24323b" stroke-width="2.6" stroke-linecap="round"/>${t}<path d="M${X(idx).toFixed(1)} 30l-7-11h14z" fill="#e5484d"/><text x="${X(idx).toFixed(1)}" y="15" text-anchor="middle" font-size="16" font-weight="900" fill="#e5484d">？</text></svg>`}
function fracSVG(m){if(m===3||m===8||m===4&&Math.random()<.5){return`<svg class="shape" viewBox="0 0 100 100">${Array.from({length:m},(_,i)=>`<rect x="${10+i*80/m}" y="30" width="${80/m}" height="40" fill="${i===0?'#ff8fc0':'#fff'}" stroke="#24323b" stroke-width="2"/>`).join('')}</svg>`}
 return`<svg class="shape" viewBox="0 0 100 100">${Array.from({length:m},(_,i)=>{const a0=i/m*Math.PI*2-Math.PI/2,a1=(i+1)/m*Math.PI*2-Math.PI/2;return`<path d="M50 50L${50+Math.cos(a0)*40} ${50+Math.sin(a0)*40}A40 40 0 0 1 ${50+Math.cos(a1)*40} ${50+Math.sin(a1)*40}Z" fill="${i===0?'#ff8fc0':'#fff'}" stroke="#24323b" stroke-width="2"/>`}).join('')}</svg>`}
/* --- かんじ --- */
const KALL=[...KJ1.map(x=>[...x,0]),...KJ2.map(x=>[...x,1])];
function yomiChoices(y,wy){const all=[...new Set(KALL.map(x=>x[2]))].filter(r=>r!==y&&!wy.includes(r));const near=shuf(all.filter(r=>Math.abs(r.length-y.length)<=1));return shuf([y,...wy,...near].filter((v,i,a)=>a.indexOf(v)===i).slice(0,4))}
/* えらぶ 字：その 字と 同じ 学年の かん字から 足す（1年の もんだいに 2年の 字を まぜない） */
function kanjiChoices(k,wk){const g=(KALL.find(x=>x[1]===k)||[])[5],all=[...new Set(KALL.filter(x=>g===undefined||x[5]===g).map(x=>x[1]))].filter(r=>r!==k&&!wk.includes(r));return shuf([k,...wk,pick(all)].slice(0,4))}
const sentK=(s,y,fill,emk)=>s.replace('＊',fill?`<em class="kj">${fill}</em>`:`<ruby><span class="blank"></span><rt>${y}</rt></ruby>`);
function qKanji(d){
 if(d<2){const L=d===0?KJ1:KJ2,[s,w,y,wk,wy]=pick(L);
  if(Math.random()<.5)return{type:'ch',ask:'<b>赤い 字</b>の 読み方は どれ？',html:`<div class="sent kl">${s.replace('＊',`<em>${w}</em>`)}</div>`,ans:y,ch:yomiChoices(y,wy),show:`${w}（${y}）`,key:'y'+w+s,m:{op:'yomi',w,y,s}};
  return{type:'ch',kl:1,ask:'<b>しかく</b>に 入る かん字は どれ？',html:`<div class="sent kl">${sentK(s,y)}</div>`,ans:w,ch:kanjiChoices(w,wk),show:`${y} → ${w}`,key:'k'+w+s,m:{op:'kaki',w,y,s}}}
 if(d===2){
  if(Math.random()<.62){const[s,w,y,wk]=pick(KJ3);return{type:'ch',kl:1,ask:'<b>しかく</b>に 合う かん字は どれ？<br><small>同じ 読み・にた 形に ちゅうい。いみを 考えよう</small>',html:`<div class="sent kl">${sentK(s,y)}</div>`,ans:w,ch:shuf([w,...wk]),show:`${y} → ${w}`,key:'k3'+w+s,m:{op:'kaki',w,y,s}}}
  const[s,w,y,wy]=pick(KJY);return{type:'ch',ask:'<b>赤い ことば</b>の 読み方は どれ？',html:`<div class="sent kl">${s.replace('＊',`<em>${w}</em>`)}</div>`,ans:y,ch:shuf([y,...wy,pick(KJY.filter(x=>x[2]!==y&&!wy.includes(x[2])))[2]]),show:`${w}（${y}）`,key:'kj'+w,m:{op:'yomi',w,y,s}}}
 /* ★★★★ スーパー：はんたいの かん字、おくりがな、同じ 字で ことば作り、とくべつな 読み、画数（字は ぜんぶ 1・2年生の かん字） */
 const t=R(0,9);
 if(t<=1){const[k,o,w]=pick(KJANT);const ex=pick(KJANT.filter(x=>x[0]!==k&&x[1]!==o&&x[0]!==o&&!w.includes(x[0])))[0];return{type:'ch',kl:1,ask:`<b class="kl" style="font-size:1.5em">「${k}」</b>と <b>はんたいの いみ</b>の かん字は どれ？`,html:'',ans:o,ch:shuf(w.length>=3?[o,...w]:[o,...w,ex]),show:`${k} ⇔ ${o}`,key:'ant'+k,m:{op:'ant',k,o}}}
 if(t<=3){const[y,c,w]=pick(KJOKU);return{type:'ch',kl:1,c1:1,ask:`<b>「${y}」</b>を かん字と おくりがなで 正しく 書いて あるのは？`,html:'',ans:c,ch:shuf([c,...w]),show:`${y} → ${c}`,key:'oku'+c,m:{op:'oku',y,c}}}
 if(t<=5){const[a,ps,w]=pick(KJJUKU);return{type:'ch',kl:1,ask:'□に <b>同じ かん字</b>を 入れて、3つの ことばを 作ろう',html:`<div class="juku kl">${ps.map(p=>`<span>${p.replace('□','<i></i>')}</span>`).join('')}</div>`,ans:a,ch:shuf([a,...w]),show:ps.map(p=>p.replace('□',a)).join('・'),key:'jk'+a,m:{op:'juku',a,ps}}}
 if(t<=7){const[s,w,y,wy]=pick(KJT);return{type:'ch',ask:'<b>赤い ことば</b>の 読み方は どれ？<br><small>とくべつな 読み方に ちゅうい</small>',html:`<div class="sent kl">${s.replace('＊',`<em>${w}</em>`)}</div>`,ans:y,ch:shuf([y,...wy]),show:`${w}（${y}）`,key:'kt4'+w,m:{op:'yomi',w,y,s}}}
 {const ks=Object.keys(STROKES).filter(c=>STROKES[c]>=6),k=pick(ks),n=STROKES[k];const F=v=>`${v}画`;return{type:'ch',ask:'この かん字は <b>何画</b>？<br><small>書きじゅんを 思い出して 数えよう</small>',html:`<div class="big kl" style="--bs:2.3;line-height:1.1">${k}</div>`,ans:F(n),ch:shuf([F(n),F(n+1),F(n-1),F(n+(Math.random()<.5?2:-2))]),show:`${k} は ${n}画`,key:'kaku'+k,m:{op:'kakusu',w:k,n}}}}
/* --- かきとり：1年の かん字 ＋ 2年の かん字 --- */
const strokesOf=k=>KVG[k]?KVG[k].length:0;
const WR=[[],[],[],[]];
for(const [s,w,y] of KJ1){const n=strokesOf(w);if(!n)continue;WR[0].push([s,w,y,n]);if(n>=7)WR[1].push([s,w,y,n])}
for(const [s,w,y] of KJ2){const n=strokesOf(w);if(!n)continue;if(n<=8)WR[1].push([s,w,y,n]);if(n>=7)WR[2].push([s,w,y,n]);if(n>=10)WR[3].push([s,w,y,n])}
function qKaku(d){const[s,k,y,n]=pick(WR[d]);const ask=['お手本を 見ながら 書こう（書きじゅんは 気に しなくて OK）','お手本 なし！ 形を 思い出して 書こう（書きじゅんは 気に しなくて OK）','お手本 なし！ 書きじゅんも 見るよ','画数の 多い 字。お手本 なしで、書きじゅんも バランスも しっかり 見るよ'][d];
 return{type:'wr',ch:k,n,ask:`<b>しかく</b>に 入る かん字を 書こう<br><small>${ask}</small>`,html:`<div class="sent kl">${sentK(s,y)}</div>`,ans:k,show:`${y} → ${k}`,key:'w'+k+s,m:{op:'wr',w:k,y,s}}}
/* --- ことば --- */
function qKotoba(d){const L=KOTOBA.filter(q=>q[3]===d),i=R(0,L.length-1),[q,a,w,,ex]=L[i];const kl=/[一-鿿]/.test(q+a)||d>=2;return{type:'ch',kl:kl?1:0,c1:a.length>6||w.some(x=>x.length>6)?1:0,ask:q.includes('＿')?'<b>＿</b>に 入るのは？':'',html:q.includes('＿')?`<div class="sent kl">${q.replace(/＿/g,'<span class="blank wide"></span>')}</div>`:`<div class="sent kl">${q}</div>`,ans:a,ch:shuf([a,...w]),show:a,key:'kt'+q+'|'+a,tip:ex,m:{op:'kotoba',ex}}}
/* --- UMAクイズ --- */
function qUma(d){
 const known=UMA.filter(x=>x.r<3||S.cap[x.id]);
 if(d===0&&Math.random()<.6){const u=pick(known);const same=UMA.filter(x=>x.id!==u.id&&x.a===u.a),oth=UMA.filter(x=>x.id!==u.id&&x.a!==u.a);const w=shuf(same).slice(0,1).concat(shuf(oth).slice(0,2)).map(x=>x.n);
  return{type:'ch',c1:1,ask:'この UMAの 名前は どれ？',html:`<div class="qart" data-uma="${u.id}"></div>`,ans:u.n,ch:shuf([u.n,...w]),show:u.n,key:'p'+u.id,tip:u.mm,m:{op:'uma',id:u.id}}}
 /* ★★★★ スーパー：かげ（シルエット）当て、せつめい・ばしょ・まめちしき から 当てる（図かんを よく 読むと 強く なる） */
 if(d>=3){const t=R(0,9);const others=(u,n,near)=>{const a=shuf(UMA.filter(x=>x.id!==u.id&&x.n!==u.n&&(near?x.tp===u.tp:x.a===u.a))),b=shuf(UMA.filter(x=>x.id!==u.id&&!a.includes(x)));return a.concat(b).slice(0,n)};
  const clean=(t,u)=>t&&!t.includes(u.n)&&!t.includes(u.n.replace(/[・ ].*/,''));
  if(t<=2){const u=pick(known);const w=others(u,3,1).map(x=>x.n);return{type:'ch',c1:1,ask:'この <b>かげ</b>は どの UMA？',html:`<div class="qart sil" data-uma="${u.id}" data-sil="1"></div>`,ans:u.n,ch:shuf([u.n,...w]),show:u.n,key:'sil'+u.id,tip:u.mm,m:{op:'uma',id:u.id}}}
  if(t<=4){const u=pick(UMA.filter(x=>clean(x.ft,x)));const w=others(u,3).map(x=>x.n);return{type:'ch',c1:1,ask:'この せつめいは どの UMA？',html:`<div class="story kl">${u.ft}</div>`,ans:u.n,ch:shuf([u.n,...w]),show:u.n,key:'ft'+u.id,tip:u.mm,m:{op:'uma',id:u.id}}}
  if(t<=6){const u=pick(UMA.filter(x=>x.pl&&x.a!=='*'));const seen=new Set([u.pl]);const w=[];for(const x of shuf(UMA)){if(w.length>=2)break;if(!x.pl||seen.has(x.pl)||x.pl.slice(0,3)===u.pl.slice(0,3))continue;seen.add(x.pl);w.push(x.pl)}return{type:'ch',c1:1,ask:`<b>${u.n}</b>が 目げきされたと いわれる ばしょは？`,html:'',ans:u.pl,ch:shuf([u.pl,...w]),show:`${u.n}：${u.pl}`,key:'pl'+u.id,tip:u.mm,m:{op:'uma',id:u.id}}}
  if(t<=7){const u=pick(UMA.filter(x=>clean(x.mm,x)));const w=others(u,3).map(x=>x.n);return{type:'ch',c1:1,ask:'この まめちしきは どの UMA？',html:`<div class="story kl">${u.mm}</div>`,ans:u.n,ch:shuf([u.n,...w]),show:u.n,key:'mm'+u.id,tip:u.sh,m:{op:'uma',id:u.id}}}}
 const lv=d===0?0:d===1?1:d===2?(Math.random()<.7?2:1):2,pool=UQ.map((q,i)=>[q,i]).filter(([q])=>q[3]===lv),[q,i]=pick(pool);
 const u=byId(q[4]);return{type:'ch',c1:1,ask:q[0],html:'',ans:q[1],ch:shuf([q[1],...q[2]]),show:q[1],key:'q'+i,tip:u?u.mm:'',m:{op:'uma',id:q[4]}}}
/* ===== げんそ（元素）クイズ ===== */
const erb=e=>e[3]?`<ruby>${e[2]}<rt>${e[3]}</rt></ruby>`:e[2];
function qGenso(d){const pool=ELEZ[Math.min(d,ELEZ.length-1)];const types=d===0?['s2n','s2n','n2s','num']:d===1?['s2n','n2s','num','fact','fact']:d===2?['s2n','n2s','num','fact','cat','ord']:['n2s','num','fact','cat','ord','next','next','state','use','use'];const t=pick(types);
 let e=EBY[pick(pool)];if(t==='num'){const mx=d===0?10:d===1?20:d===2?36:54;e=EBY[pick(pool.filter(s=>EBY[s][0]<=mx))]}if(t==='fact'){const cand=pool.filter(s=>EBY[s][5]&&!/人が 作った|めずらしい/.test(EBY[s][5]));e=EBY[pick(cand)]}
 if(t==='next')e=EBY[pick(pool.filter(s=>EBY[s][0]<=85))];if(t==='state')e=EBY[pick(pool.filter(s=>EBY[s][0]<=86&&EX[s]&&EX[s][0]!=='u'&&ESTATE[EX[s][0]]))];
 let useT='';if(t==='use'){const cand=pool.filter(s=>EBY[s][0]<=83&&EX[s]&&EX[s][2]);for(let i=0;i<30&&!useT;i++){const c=EBY[pick(cand)];const us=EX[c[1]][2].split('|').map(x=>x.replace(/^[^\u3040-\u30ff\u4e00-\u9fffA-Za-z0-9]+/,'').trim()).filter(x=>x&&!x.includes(c[2])&&!(c[3]&&x.includes(c[3])));if(us.length){e=c;useT=pick(us)}}if(!useT)return qGenso(d)}
 const others=(k,fn)=>{const out=[],seen=new Set([e[1]]);const src=shuf(pool.slice());for(const s of src){const o=EBY[s];if(seen.has(s))continue;if(fn&&!fn(o))continue;seen.add(s);out.push(o);if(out.length>=k)break}if(out.length<k)for(const s of src){const o=EBY[s];if(seen.has(s))continue;seen.add(s);out.push(o);if(out.length>=k)break}return out};
 const chh={};const names=list=>list.map(o=>{chh[o[2]]=erb(o);return o[2]});const sym=e[1];const base={type:'ch',kl:0,key:'el'+t+sym,m:{op:'genso',sym},tip:e[5]?`${e[2]}：${e[5]}`:'',show:`${sym} ${e[2]}（${e[0]}番）`,html:d<2&&EPH[e[0]]?`<div class="qph">${eph(e[0],'big')}<span>ヒント：${erbT((EX[sym]||[])[1])}</span></div>`:''};
 const nx=d>=3?3:2;
 if(t==='s2n'){const o=others(nx,x=>x[1][0]===sym[0])||[];return{...base,ask:`きごう <b class="esym">${sym}</b> は どの げんそ？`,ans:e[2],ch:shuf(names([e,...o])),chh}}
 if(t==='n2s'){const o=others(nx,x=>x[1][0]===sym[0]);return{...base,ask:`${erb(e)} の きごうは？`,ans:sym,ch:shuf([e,...o].map(x=>x[1])),chh:{}}}
 if(t==='num'){const o=others(nx,x=>Math.abs(x[0]-e[0])<=4);return{...base,ask:`<b class="esym">${e[0]}</b>番の げんそは？`,ans:e[2],ch:shuf(names([e,...o])),chh}}
 if(t==='fact'){const o=others(nx);return{...base,ask:`「${e[5]}」<br>これは どの げんそ？`,ans:e[2],ch:shuf(names([e,...o])),chh}}
 if(t==='cat'){const o=others(2,x=>x[4]!==e[4]);return{...base,ask:`「${ECAT[e[4]][0]}」の なかまは どれ？`,ans:e[2],ch:shuf(names([e,...o])),chh,key:'elcat'+sym}}
 if(t==='next'){const n1=ELEM.find(x=>x[0]===e[0]+1),o=[ELEM.find(x=>x[0]===e[0]+2),ELEM.find(x=>x[0]===e[0]-1)||ELEM.find(x=>x[0]===e[0]+3),ELEM.find(x=>x[0]===e[0]+(e[0]>8?-8:8))].filter((x,i,a)=>x&&x!==n1&&a.indexOf(x)===i);return{...base,ask:`${erb(e)}（${e[0]}番）の <b>つぎの 番ごう</b>の げんそは？`,ans:n1[2],ch:shuf(names([n1,...o])),chh,m:{op:'genso',sym:n1[1]},show:`${n1[1]} ${n1[2]}（${n1[0]}番）`,tip:n1[5]?`${n1[2]}：${n1[5]}`:''}}
 if(t==='state'){const st=EX[sym][0],nm=k=>ESTATE[k][0];return{...base,ask:`${erb(e)}は、ふつうの おんど（へやの 中）で どの すがた？`,ans:nm(st),ch:['g','l','s'].map(nm),chh:{},c1:0,show:`${e[2]}は ${nm(st)}`,key:'elst'+sym}}
 if(t==='use'){const o=others(3);return{...base,ask:`つかわれて いる もの：「${useT}」<br>これは どの げんそ？`,ans:e[2],ch:shuf(names([e,...o])),chh,key:'eluse'+sym}}
 const o=others(1,x=>x[0]!==e[0])[0];const big=o[0]>e[0]?o:e;return{...base,ask:`番ごうが 大きいのは どっち？`,ans:big[2],ch:shuf(names([e,o])),chh,c1:1,m:{op:'genso',sym:big[1]},show:`${big[1]} ${big[2]}（${big[0]}番）`,key:'elord'+e[1]+o[1]}}
const GEN={keisan:qKeisan,kuku:qKuku,hissan:qHissan,tokei:qTokei,sansu2:qSansu2,kanji:qKanji,kaki:qKaku,kotoba:qKotoba,umaq:qUma,genso:qGenso};
function poolSize(s,d){if(s==='genso')return ELEZ[Math.min(d,ELEZ.length-1)].length*3;if(s==='kanji')return d===0?KJ1.length*2:d===1?KJ2.length*2:d===2?KJ3.length+KJY.length:KJANT.length+KJOKU.length+KJJUKU.length+KJT.length+60;if(s==='kaki')return WR[d].length;if(s==='kotoba')return KOTOBA.filter(q=>q[3]===d).length;if(s==='umaq')return d===0?UMA.length:d>=3?UMA.length*3:UQ.filter(q=>q[3]===d).length;
 return({keisan:[60,80,200,300],kuku:[36,72,200,250],hissan:[300,300,600,800],bun:[120,300,300,300],tokei:[24,140,300,400],sansu2:[60,160,200,300]})[s][d]}
/* 5もんを えらぶ：にがてノート（間を あけて ふくしゅう）＋ 新しい もんだい */
function makeRound(rvMode){const sub=S.subj,d=S.diff,id=sub+d;
 if(sub==='kuku'&&d===0&&!rvMode){const dan=(S.kd||0)%9;S.kd=(dan+1)%9;return Array.from({length:9},(_,i)=>qKukuSeq(dan*9+i))}
 const seen=S.seen[id]||[],keys=new Set(),qs=[];
 /* ふだんの たんけん：リベンジは 1回に 1もんだけ（出る じゅんばんは ランダム、前の 回と 同じ ものは さける）
    にがてタブからの「リベンジ たんけん」：まだ 出る 日じゃなくても、にがてな もんだいを 3もんまで かならず 出す（まちがえた 回数が 多い もの・古い もの から） */
 let rvSrc;if(rvMode){rvSrc=S.ng.filter(x=>x.s===sub).map((x,i)=>[x,i]).sort((a,b)=>(b[0].f||1)-(a[0].f||1)||a[1]-b[1]).map(a=>a[0]).slice(0,3)}
 else{const due=S.ng.filter(x=>x.s===sub&&x.due<=S.runs&&x.q.key!==S.lastRv);rvSrc=due.length?[pick(due)]:[]}
 const rv=rvSrc.map(x=>{const q={...x.q,rv:1};if(q.ch)q.ch=shuf(q.ch);return q});S.lastRv=rv.length?rv[rv.length-1].key:null;
 rv.forEach(q=>keys.add(q.key));
 for(let n=0;n<5-rv.length;n++){let best=null;for(let t=0;t<80;t++){const q=GEN[sub](d,n);if(keys.has(q.key))continue;if(!best)best=q;if(!seen.includes(q.key)){best=q;break}}if(!best)best=GEN[sub](d);qs.push(best);keys.add(best.key)}
 rv.forEach((q,i)=>qs.splice(Math.min(qs.length,1+Math.floor(Math.random()*3)+i*2),0,q));
 const cap=Math.max(8,Math.floor(poolSize(sub,d)*.9));S.seen[id]=seen.filter(k=>!keys.has(k)).concat([...keys]).slice(-cap);return qs}

/* ===================== かんがえかた ヒント（答えは 言わない） ===================== */
function thinkOf(q){const m=q.m||{};
 if(m.op==='wp')return bunThink(m);
 if(m.op==='genso'){const e=EBY[m.sym];return e&&e[5]?`ヒント：${e[5]}`:'きごうは 名前の はじめの 文字から できている ことが 多いよ（Hは すいそ、Oは さんそ）'}
 if(q.type==='hs')return q.add?'1の くらいから 計算しよう。10を こえたら、上の くらいに 1 くり上げて、上の はこに 小さく メモ！':'1の くらいから 計算しよう。ひけない ときは、となりの くらいから 10 かりて くる（くり下げ）よ。';
 if(m.op==='+'){if(m.a<10&&m.b<10&&m.a+m.b>=10)return`さくらんぼ 計算：${m.a}は あと ${10-m.a}で 10。${m.b}を ${10-m.a}と ${m.b-(10-m.a)}に 分けて 考えよう。`;if(m.a>=10&&m.a%10)return`${m.a}の 1の くらい（${m.a%10}）と ${m.b}を 先に たして みよう。10を こえたら 10の くらいが 1 ふえるよ。`;if(m.a>=10)return'10の まとまりが いくつ あるか 数えよう。';return`${m.a}から ${m.b}こ 数えて すすもう。ゆびや ○を かいても いいよ。`}
 if(m.op==='-'){if(m.a>=10&&m.a<20&&m.a-10<m.b)return`${m.a}を 10と ${m.a-10}に 分けて、10から ${m.b}を ひいて、のこりに ${m.a-10}を たそう。`;if(m.a>=20&&m.a%10<m.b%10)return'1の くらいが ひけない ときは、10の くらいから 1 かりて 10を 作ろう。';if(m.a>=10&&m.a%10===0&&m.b%10===0)return'10の まとまりで 考えよう。';return`${m.a}から ${m.b}こ もどって 数えよう。`}
 if(m.op==='hole')return m.kind==='?+'?`たし算の □は、ひき算で もとめられるよ。ぜんぶ（${m.c}）から わかっている 数（${m.b}）を ひこう。`:m.kind==='a-'?`${m.a}から いくつ ひくと ${m.c}に なる？ ${m.a}と ${m.c}の ちがいを 考えよう。`:`ひく 前の 数は、のこり（${m.c}）に ひいた 数（${m.b}）を たすと わかるよ。`;
 if(m.op==='kufu')return`${m.b}と ${m.c}を 先に たすと、ちょうど ${m.b+m.c}に なるよ。それに ${m.a}を たそう。`;
 if(m.op==='two')return`じゅんばんに 考えよう。まず ${m.a}${m.s1==='+'?'＋':'−'}${m.b}。その 答え${m.s2==='+'?'に':'から'} ${m.c}を ${m.s2==='+'?'たす':'ひく'}よ。`;
 if(m.op==='rev')return m.got?'「もらって ふえた」お話。はじめの 数は、ぜんぶの 数から もらった 数を ひくと わかるよ。':'「つかって へった」お話。はじめの 数は、のこりの 数に つかった 数を たすと わかるよ。';
 if(m.op==='kimari')return`かける数が 1 ふえると、答えは かけられる数（${m.a}）だけ ふえるよ。`;
 if(m.op==='xbig')return m.a===10?`10の まとまりが ${m.b}こ分 と 考えよう。`:`${m.a}を 10と ${m.a-10}に 分けよう。10×${m.b} と ${m.a-10}×${m.b} を たすと 答えに なるよ。`;
 if(m.op==='x+')return`かけ算（${m.a}×${m.b}）を 先に 計算して、その 答え${m.plus?'に':'から'} ${m.c}を ${m.plus?'たそう':'ひこう'}。`;
 if(m.op==='div')return`${m.a}の だんで、答えが ${m.p}に なる 九九を さがそう（${m.a}×□＝${m.p}）。`;
 if(m.op==='x10')return`${m.a}は 10が ${m.a/10}こ。10が（${m.a/10}×${m.b}）こ分 と 考えよう。`;
 if(m.op==='otsuri')return'まず かけ算で だい金を 出そう。それを 100円から ひくと おつりだよ。';
 if(m.op==='dur')return`まず ちょうどの 時こくまで すすめよう。「何時間」と「何分」に 分けて 数えると わかりやすいよ。`;
 if(m.op==='ampmlen')return`お昼の 12時で 2つに 分けよう。午前${m.h1}時から 12時まで と、12時から 午後${m.h2}時まで を たすよ。`;
 if(m.op==='tconv')return'1時間＝60分、1日＝24時間（午前 12時間＋午後 12時間）、1分＝60びょう だよ。';
 if(m.op==='numline')return'はしの 数字と まん中の 数字を 見て、1目もりが いくつ分かを 考えよう。そこから 目もりを 数えて すすむよ。';
 if(m.op==='big')return'1000が 10こで 10000（一万）。100が 10こで 1000。くらいの へやを 思いうかべよう。';
 if(m.op==='fuji')return'たんいが ちがう ときは、同じ たんいに そろえてから くらべよう。かけ算は 答えを 出してから くらべるよ。';
 if(m.op==='tani3')return'1km＝1000m、1kg＝1000g だよ（3年生で ならう たんい）。';
 if(m.op==='mawari')return'まわりの 長さは、ぜんぶの へんの 長さを たした 数。正方形は 4つの へんが 同じ、長方形は むかいあう へんが 同じ 長さ。';
 if(m.op==='bun')return`${m.n}こを 同じ 数ずつ ${m.mm}つに 分けよう。${m.mm}の だんで 答えが ${m.n}に なる 九九を さがすと 早いよ。`;
 if(m.op==='graph2')return'ぼうの 高さを 目もりで 読もう。「ぜんぶで」は たし算、「ちがい」は ひき算。';
 if(m.op==='ant')return'はんたいの いみの ことばを 思いうかべよう（「大きい ⇔ 小さい」のように）。形の にた 字に ちゅうい。';
 if(m.op==='oku')return'声に 出して 読んで、かん字の 読みは どこまでかを 考えよう。「あかるい」は「明（あか）」＋「るい」。';
 if(m.op==='juku')return'1つずつ 字を 入れて、3つとも 知っている ことばに なるか たしかめよう。';
 if(m.op==='kakusu')return'ゆびで 空に 書いて、1画ずつ 数えて みよう。つづけて 書く ところは 1画だよ。';
 if(m.op==='+-')return`まず ${m.a}＋${m.b} を 計算して、その 答えから ${m.c}を ひこう。`;
 if(m.op==='++')return`まず ${m.a}＋${m.b}。その 答えに ${m.c}を たそう。何十 どうしは 10の まとまりで 数えると 早いよ。`;
 if(m.op==='--')return`まず ${m.a}−${m.b}。その 答えから ${m.c}を ひこう。`;
 if(m.op==='paren')return`（ ）の 中（${m.b}＋${m.c}）を 先に 計算して、それを ${m.a}に たそう。`;
 if(m.op==='diff')return m.more?'「〜より 多い」は たし算。もとの 数に 多い ぶんを たそう。':'「ちがいは」は ひき算。大きい 数から 小さい 数を ひこう。';
 if(m.op==='tokeiB')return'「〜分前」は 長い はりを ぎゃくに もどすよ。0を こえて もどったら 「時」が 1つ もどる。';
 if(m.op==='ampm')return'お昼の 12時より 前が 午前、あとが 午後 だよ。';
 if(m.op==='hours')return'時計の みじかい はりが いくつ すすんだか 数えよう。1目もり（数字 1つ分）で 1時間。';
 if(m.op==='kousei')return'100が いくつ、10が いくつ で 考えよう。10が 10こで 100 だよ。';
 if(m.op==='x'){if(m.b===1)return'どんな 数に 1を かけても、その 数の ままだよ。';return`${m.a}の だんは ${m.a}ずつ ふえるよ。${m.a}×${m.b-1}＝${m.a*(m.b-1)} に ${m.a}を たそう。`}
 if(m.op==='xs')return`「1つに ${m.b}」が ${m.a}つ だから、${m.b}の まとまりが ${m.a}こ。かけ算の しきに して みよう。`;
 if(m.op==='xinv')return`${m.k}の だんを じゅんに となえて、答えが ${m.p}に なる ところを さがそう。`;
 if(m.op==='story')return'「ぜんぶで」「あわせて」は たし算、「のこりは」「ちがいは」は ひき算 だよ。';
 if(m.op==='tokei'||m.op==='tokei2')return'みじかい はりが「何時」、長い はりが「何分」。長い はりは 数字1つで 5分、1目もりで 1分 すすむよ。';
 if(m.op==='tani')return'1cm＝10mm、1m＝100cm、1L＝10dL、1dL＝100mL だよ。同じ たんいに そろえて 考えよう。';
 if(m.op==='ruler')return'テープの はしを 0に 合わせて、もう 一方の はしの 目もりを 読もう。大きい 目もりが 1cmだよ。';
 if(m.op==='kazu')return'千・百・十・一の くらいを じゅんばんに 見よう。「三百」は 百が 3こ、「五」は 一が 5こ。';
 if(m.op==='kurai')return'右から 一のくらい、十のくらい、百のくらい、千のくらい だよ。';
 if(m.op==='cmp')return'まず 百のくらいを くらべよう。同じなら 十のくらい、それも 同じなら 一のくらいを くらべよう。';
 if(m.op==='shape')return'かどの 数を 数えよう。3つなら 三角形、4つなら 四角形。かどが みんな 直角で へんの 長さが 同じなら 正方形。';
 if(m.op==='hen')return'まわりの 直線が「へん」、かどの 点が「ちょう点」だよ。';
 if(m.op==='hako')return'はこの 形は、めんが 6つ、へんが 12本、ちょう点が 8つ。さいころの めんは みんな 正方形。';
 if(m.op==='frac')return'同じ 大きさに いくつに 分けたかを 数えよう。4つに 分けた 1つ分が 四分の一。';
 if(m.op==='graph')return'ぼうの 高さを くらべよう。いちばん 高い ぼうが いちばん 多いよ。';
 if(m.op==='kotoba')return m.ex||'文を 声に 出して 読んで みよう。';
 if(q.type==='wr')return'お手本を もう一ど 見せるよ。書きじゅんは「上から 下」「左から 右」が きほん。';
 if(m.op==='yomi')return`文の いみを 考えて、ことばを 声に 出して 読んで みよう。答えは「${q.ans[0]}」から はじまるよ。`;
 if(m.op==='kaki')return'ことばの いみを 考えよう。にた 字は、形の ちがう ところ（へんや 点の 数）を よく 見て くらべよう。';
 if(q.ans)return`答えは「${String(q.ans)[0]}」から はじまるよ。`;return'もんだいを ゆっくり 読みなおして みよう。'}
/* ===================== かいせつ（まちがえた あとに） ===================== */
function explainOf(q){const m=q.m||{};
 if(m.op==='wp')return bunEx(m);
 if(m.op==='genso'&&EBY[m.sym]){const e=EBY[m.sym];return `${e[1]}＝${e[2]}（${e[0]}番）。${e[5]||''}`}
 if(m.op==='+'&&m.a<10&&m.b<10&&m.a+m.b>=10)return`${m.a}＋${m.b}：${m.a}に ${10-m.a}を たして 10。のこりの ${m.b-(10-m.a)}を たして ${m.a+m.b}。`;
 if(m.op==='-'&&m.a>=10&&m.a<20&&m.a-10<m.b)return`${m.a}−${m.b}：${m.a}を 10と ${m.a-10}に 分ける。10−${m.b}＝${10-m.b}。${10-m.b}＋${m.a-10}＝${m.a-m.b}。`;
 if(m.op==='+'&&m.a>=10&&m.b>=10&&m.a%10===0&&m.b%10===0){const u=m.a%100===0&&m.b%100===0?100:10;return`${m.a}は ${u}が ${m.a/u}こ、${m.b}は ${u}が ${m.b/u}こ。あわせて ${u}が ${(m.a+m.b)/u}こ → ${m.a+m.b}。`}
 if(m.op==='-'&&m.a>=10&&m.b>=10&&m.a%10===0&&m.b%10===0){const u=m.a%100===0&&m.b%100===0?100:10;return`${m.a}は ${u}が ${m.a/u}こ、${m.b}は ${u}が ${m.b/u}こ。ひくと ${u}が ${(m.a-m.b)/u}こ → ${m.a-m.b}。`}
 if(m.op==='+'&&m.a>=10&&m.b<10)return`${m.a}の 一のくらい ${m.a%10}と ${m.b}で ${m.a%10+m.b}。${m.a-m.a%10}＋${m.a%10+m.b}＝${m.a+m.b}。`;
 if(m.op==='+'&&m.a>=10&&m.b>=10)return`くらいごとに たす：${m.a-m.a%10}＋${m.b-m.b%10}＝${m.a-m.a%10+m.b-m.b%10}、${m.a%10}＋${m.b%10}＝${m.a%10+m.b%10}。あわせて ${m.a+m.b}。`;
 if(m.op==='-'&&m.a>=20&&m.b<10&&m.a%10<m.b)return`${m.a}を ${m.a-m.a%10-10}と ${10+m.a%10}に 分ける。${10+m.a%10}−${m.b}＝${10+m.a%10-m.b}。${m.a-m.a%10-10}＋${10+m.a%10-m.b}＝${m.a-m.b}。`;
 if(m.op==='-'&&m.a>=20&&m.b>=10)return`まず 何十を ひく：${m.a}−${m.b-m.b%10}＝${m.a-(m.b-m.b%10)}。つぎに のこりを ひく：${m.a-(m.b-m.b%10)}−${m.b%10}＝${m.a-m.b}。`;
 if(m.op==='hole')return m.kind==='?+'?`□＋${m.b}＝${m.c} → ${m.c}−${m.b}＝${m.c-m.b}。`:m.kind==='a-'?`${m.a}−□＝${m.c} → ${m.a}−${m.c}＝${m.a-m.c}。`:`□−${m.b}＝${m.c} → ${m.c}＋${m.b}＝${m.c+m.b}。`;
 if(m.op==='kufu')return`${m.b}＋${m.c}＝${m.b+m.c} を 先に 計算。${m.a}＋${m.b+m.c}＝${m.a+m.b+m.c}。`;
 if(m.op==='two'){const x=m.s1==='+'?m.a+m.b:m.a-m.b,y=m.s2==='+'?x+m.c:x-m.c;return`${m.a}${m.s1==='+'?'＋':'−'}${m.b}＝${x}。${x}${m.s2==='+'?'＋':'−'}${m.c}＝${y}。`}
 if(m.op==='rev')return m.got?`はじめ ＋ ${m.b} ＝ ${m.c}。だから はじめは ${m.c}−${m.b}＝${m.c-m.b}。`:`はじめ − ${m.b} ＝ ${m.c}。だから はじめは ${m.c}＋${m.b}＝${m.c+m.b}。`;
 if(m.op==='kimari')return`${m.a}×${m.b}＝${m.a*m.b}、${m.a}×${m.b-1}＝${m.a*(m.b-1)}。ちがいは ${m.a}（かけられる数の 分だけ ふえる）。`;
 if(m.op==='xbig')return m.a===10?`10が ${m.b}こで ${10*m.b}。`:`10×${m.b}＝${10*m.b}、${m.a-10}×${m.b}＝${(m.a-10)*m.b}。あわせて ${m.a*m.b}。`;
 if(m.op==='x+')return`${m.a}×${m.b}＝${m.a*m.b}。${m.a*m.b}${m.plus?'＋':'−'}${m.c}＝${m.plus?m.a*m.b+m.c:m.a*m.b-m.c}。`;
 if(m.op==='div')return`${m.a}×${m.b}＝${m.p} だから、${m.p}こを ${m.a}人で 分けると 1人分は ${m.b}こ。`;
 if(m.op==='x10')return`${m.a/10}×${m.b}＝${m.a/10*m.b}。10が ${m.a/10*m.b}こで ${m.a*m.b}。`;
 if(m.op==='otsuri')return`だい金は ${m.a}×${m.b}＝${m.a*m.b}円。おつりは 100−${m.a*m.b}＝${100-m.a*m.b}円。`;
 if(m.op==='dur'){const toH=60-m.m1;return m.m1&&m.m2>=0?`${tstr(m.h1,m.m1)}に ${m.hh}時間 たすと ${tstr(m.h1+m.hh,m.m1)}。そこから ${tstr(m.h2,m.m2)}まで ${m.mm}分。`:`${tstr(m.h1,m.m1)}に ${m.hh}時間 たすと ${tstr(m.h1+m.hh,m.m1)}。そこから ${m.mm}分 すすむと ${tstr(m.h2,m.m2)}。`}
 if(m.op==='ampmlen')return`午前${m.h1}時→お昼の 12時 が ${12-m.h1}時間。12時→午後${m.h2}時 が ${m.h2}時間。あわせて ${12-m.h1+m.h2}時間。`;
 if(m.op==='tconv')return q.show||'';
 if(m.op==='big')return m.t||'';
 if(m.op==='fuji')return m.ex||'';
 if(m.op==='numline'||m.op==='tani'||m.op==='tani3'||m.op==='mawari'||m.op==='bun'||m.op==='graph2'||m.op==='hako')return q.show||'';
 if(m.op==='ant')return`「${m.k}」の はんたいは「${m.o}」。`;
 if(m.op==='oku')return`「${m.y}」は「${m.c}」と 書く。`;
 if(m.op==='juku')return m.ps.map(p=>p.replace('□',m.a)).join('・');
 if(m.op==='kakusu')return`「${m.w}」は ${m.n}画。`;
 if(m.op==='+-')return`${m.a}＋${m.b}＝${m.a+m.b}。${m.a+m.b}−${m.c}＝${m.a+m.b-m.c}。`;
 if(m.op==='++')return`${m.a}＋${m.b}＝${m.a+m.b}。${m.a+m.b}＋${m.c}＝${m.a+m.b+m.c}。`;
 if(m.op==='--')return`${m.a}−${m.b}＝${m.a-m.b}。${m.a-m.b}−${m.c}＝${m.a-m.b-m.c}。`;
 if(m.op==='paren')return`（${m.b}＋${m.c}）＝${m.b+m.c}。${m.a}＋${m.b+m.c}＝${m.a+m.b+m.c}。`;
 if(m.op==='diff')return m.more?`「${m.b}こ 多い」だから ${m.a}＋${m.b}＝${m.a+m.b}。`:`ちがいは ひき算：${m.a}−${m.b}＝${m.a-m.b}。`;
 if(m.op==='tokeiB'){const tm=m.h*60+m.m-m.sub;return m.sub>m.m?`まず ${m.m}分 もどして ${m.h}時。のこり ${m.sub-m.m}分 もどすと ${tstr(Math.floor(tm/60),tm%60)}。`:`${tstr(m.h,m.m)}から 長い はりを ${m.sub/5}つ もどすと ${tstr(Math.floor(tm/60),tm%60)}。`}
 if(m.op==='ampm')return`${m.h}時に それを するのは、ふつう ${m.ap}。`;
 if(m.op==='hours')return`${m.h1}時から ${m.h2}時まで、みじかい はりは ${m.h2-m.h1}目もり すすむから ${m.h2-m.h1}時間。`;
 if(m.op==='kousei')return m.n?`${m.n}は 10が ${m.n/10}こ。`:`100が ${m.h}こで ${m.h*100}、10が ${m.t}こで ${m.t*10}。あわせて ${m.h*100+m.t*10}。`;
 if(m.op==='x')return`${m.a}の だん：${Array.from({length:m.b},(_,i)=>m.a*(i+1)).join('・')} → ${m.a}×${m.b}＝${m.a*m.b}`;
 if(m.op==='xinv')return`${m.k}の だんで 答えが ${m.p}に なるのは ${m.k}×${m.p/m.k}。`;
 if(m.op==='xs')return`${m.b}が ${m.a}こ分 だから ${m.b}×${m.a}＝${m.a*m.b}。`;
 if(m.op==='story')return(m.add?`「ぜんぶで」は たし算：${m.a}＋${m.b}＝${m.a+m.b}`:`「のこり」は ひき算：${m.a}−${m.b}＝${m.a-m.b}`);
 if(m.op==='hs'){const a=m.a,b=m.b;const A=String(a).padStart(4,' '),B=String(b).padStart(4,' '),KN=['一','十','百','千'];let out=[];if(m.add){let c=0;const L=Math.max(String(a).length,String(b).length);for(let i=0;i<4;i++){const x=+A[3-i]||0,y=+B[3-i]||0;if(i>=L&&!c)break;const s=x+y+c;out.push(`${KN[i]}のくらい：${x}＋${y}${c?`＋${c}`:''}＝${s}${s>=10?` → ${s%10}を 書いて 1 くり上げ`:''}`);c=s>=10?1:0}}else{let br=0;const L=String(a).length;for(let i=0;i<L;i++){const x0=+A[3-i]||0,y=+B[3-i]||0,x=x0-br;if(i===L-1&&!y&&x===0)break;const pre=br?(x<0?`1 かしたので 0は、上から 10 かりて 9。`:`1 かしたので ${x0}は ${x}。`):'';if(x<0){out.push(`${KN[i]}のくらい：${pre}9−${y}＝${9-y}`);br=1}else if(x<y){out.push(`${KN[i]}のくらい：${pre}${x}から ${y}は ひけない → 10 かりて ${x+10}−${y}＝${x+10-y}`);br=1}else{out.push(`${KN[i]}のくらい：${pre}${x}−${y}＝${x-y}`);br=0}}}return out.join('<br>')}
 if(m.op==='tokei'){const h=m.h,mm=m.m;const pos=mm%5?`${Math.floor(mm/5)||12}から 小さい 目もり ${mm%5}つ分`:`${mm/5||12}の ところ`;let s=`みじかい はりは ${h}と ${h%12+1}の 間 → ${h}時。長い はりは ${pos} → ${mm}分。`;if(m.add){const tm=h*60+mm+m.add,h2=((Math.floor(tm/60)-1)%12)+1;s+=mm+m.add>=60?`${m.add}分後：まず ${60-mm}分で ${h2}時。のこり ${m.add-(60-mm)}分 すすんで ${tstr(h2,tm%60)}。`:`${m.add}分後は、長い はりを ${m.add/5}つ すすめるよ。`}return s}
 if(m.op==='tokei2')return m.left%5?`1時間は 60分。60−${m.m}＝${m.left}分。`:`${m.h+1}時まで、長い はりは あと ${m.left/5}つ（${m.left}分）すすむよ。`;
 if(m.op==='kazu'){const n=m.n;return`${kanNum(n)}：千が ${Math.floor(n/1000)}こ、百が ${Math.floor(n%1000/100)}こ、十が ${Math.floor(n%100/10)}こ、一が ${n%10}こ → ${n}`}
 if(m.op==='kurai')return`${m.n}は 右から 一・十・百・千の くらい。`;
 if(m.op==='shape')return`${SHN[m.want]}の とくちょう：${{tri:'かどが 3つ',sq:'4つの かどが 直角で、へんの 長さが みんな 同じ',rect:'4つの かどが 直角で、むかいあう へんの 長さが 同じ',rtri:'直角の かどが 1つ ある 三角形',quad:'4本の 直線で かこまれた 形（かどが 4つ）',circ:'かどが ない まるい 形',penta:'かどが 5つ'}[m.want]}。`;
 if(m.op==='frac')return`同じ 大きさに ${m.m}つに 分けた 1つ分 → ${m.m}分の1。`;
 if(m.op==='kotoba')return m.ex||'';
 if(m.op==='yomi'||m.op==='kaki'||m.op==='wr'){const w=m.w;const n=strokesOf(w);return`${w}（${m.y}）${n?`・${n}かく`:''}：「${m.s.replace('＊',w)}」`}
 if(m.op==='uma'){const u=byId(m.id);return u?`${u.n}：${u.mm}`:''}
 return q.tip||''}

/* ===================== 手書き（かん字） ===================== */
const REF={};for(const k in KVG)REF[k]=KVG[k].map(fl=>{const p=[];for(let i=0;i<fl.length;i+=2)p.push([fl[i],fl[i+1]]);return{p}});
function bboxNorm(strokes){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;strokes.forEach(s=>s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}));const sz=Math.max(x1-x0,y1-y0)||1,cx=(x0+x1)/2,cy=(y0+y1)/2;return strokes.map(s=>s.map(p=>[(p[0]-cx)/sz+.5,(p[1]-cy)/sz+.5]))}
function maskOf(strokes,lw=5){const c=document.createElement('canvas');c.width=c.height=60;const x=c.getContext('2d');x.strokeStyle='#000';x.lineWidth=lw;x.lineCap=x.lineJoin='round';bboxNorm(strokes).forEach(s=>{x.beginPath();s.forEach((p,i)=>{const X=p[0]*50+5,Y=p[1]*50+5;i?x.lineTo(X,Y):x.moveTo(X,Y)});if(s.length===1)x.lineTo(s[0][0]*50+5.1,s[0][1]*50+5);x.stroke()});const d=x.getImageData(0,0,60,60).data,m=new Uint8Array(3600);for(let i=0;i<3600;i++)m[i]=d[i*4+3]>60?1:0;return m}
function dil(m,r){const N=60,o=new Uint8Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(m[y*N+x])for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const a=x+dx,b=y+dy;if(a>=0&&a<N&&b>=0&&b<N)o[b*N+a]=1}return o}
function overlap(ref,kid){const M=maskOf(ref),K=maskOf(kid),kd=dil(K,3),md=dil(M,3);let mt=0,mh=0,kt=0,kh=0;for(let i=0;i<3600;i++){if(M[i]){mt++;if(kd[i])mh++}if(K[i]){kt++;if(md[i])kh++}}return Math.min(mh/(mt||1),kh/(kt||1))}
const plen=s=>{let L=0;for(let i=1;i<s.length;i++)L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);return L};
function back(s,dist){let acc=0;for(let i=s.length-1;i>0;i--){acc+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);if(acc>=dist)return s[i-1]}return s[0]}
function isHook(s){const L=plen(s);if(L<.08)return false;const e=s[s.length-1];for(const w of[.025,.04,.06,.09]){if(w>L*.4)continue;const a=back(s,w),b=back(s,Math.min(L*.9,w*3));const v1=[a[0]-b[0],a[1]-b[1]],v2=[e[0]-a[0],e[1]-a[1]],n1=Math.hypot(...v1),n2=Math.hypot(...v2);if(n1&&n2&&(v1[0]*v2[0]+v1[1]*v2[1])/(n1*n2)<Math.cos(65*Math.PI/180))return true}return false}
/* 書いた 字の バランスを 100点で 見る（ゆるめ）。かく数・ばしょ・長さは アドバイスだけ */
const PASS=[62,64,66,70];
function balance(ch,kid){const ref=REF[ch].map(r=>r.p.map(p=>[p[0]/100,p[1]/100])),cl=v=>Math.max(0,Math.min(1,v));
 const bb=S=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;S.forEach(s=>s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}));return[Math.max(x1-x0,.02),Math.max(y1-y0,.02)]};
 const shape=cl((overlap(ref,kid)-.3)/.62);
 const[rw,rh]=bb(ref),[kw,kh]=bb(kid),ar=Math.log((kw/kh)/(rw/rh));const prop=cl(1-Math.abs(ar)/1.0);
 const nk=bboxNorm(kid),nr=bboxNorm(ref),n=nr.length,m=nk.length,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const mid=s=>{const L=plen(s);let acc=0;for(let i=1;i<s.length;i++){const d=dist(s[i],s[i-1]);if(acc+d>=L/2){const t=(L/2-acc)/(d||1);return[s[i-1][0]+(s[i][0]-s[i-1][0])*t,s[i-1][1]+(s[i][1]-s[i-1][1])*t]}acc+=d}return s[0]};
 const cost=(u,r)=>Math.min(dist(u[0],r[0])+dist(u[u.length-1],r[r.length-1]),dist(u[0],r[r.length-1])+dist(u[u.length-1],r[0]))/2*.6+dist(mid(u),mid(r))*.4;
 const pairs=[];for(let i=0;i<m;i++)for(let j=0;j<n;j++)pairs.push([cost(nk[i],nr[j]),i,j]);pairs.sort((a,b)=>a[0]-b[0]);const as=Array(m).fill(-1),used=new Set();for(const[c,i,j]of pairs)if(as[i]<0&&!used.has(j)){as[i]=j;used.add(j)}
 const tk=nk.reduce((a,s)=>a+plen(s),0)||1,tr=nr.reduce((a,s)=>a+plen(s),0)||1;let pc=0,lc=0,k=0,worstP=-1,wp=0,worstL=-1,wl=0;
 for(let i=0;i<m;i++){if(as[i]<0)continue;const j=as[i],c=cost(nk[i],nr[j]),dl=Math.abs(plen(nk[i])/tk-plen(nr[j])/tr);pc+=c;lc+=dl;k++;if(c>wp){wp=c;worstP=j}if(dl>wl){wl=dl;worstL=j}}
 const place=cl(1-(k?pc/k:1)/.26),lens=cl(1-(k?lc/k:1)/.14);const miss=Math.abs(n-m);
 /* 書きじゅん：i番めに 書いた 線が、お手本の i番めの 線と 合うか（べつの 線の ほうが はっきり 近ければ ちがう）。むきが ぎゃくも ちがい */
 let order=0,firstBad=-1,rev=0;const fwd=(u,r)=>(dist(u[0],r[0])+dist(u[u.length-1],r[r.length-1]))/2,bwd=(u,r)=>(dist(u[0],r[r.length-1])+dist(u[u.length-1],r[0]))/2;
 for(let i=0;i<Math.min(m,n);i++){const cd=cost(nk[i],nr[i]),cb=as[i]>=0?cost(nk[i],nr[as[i]]):cd;const wrong=as[i]>=0&&as[i]!==i&&cd>cb*1.5+.06;const r=nr[as[i]>=0?as[i]:i];const reversed=plen(r)>.12&&fwd(nk[i],r)>bwd(nk[i],r)+.12;if(wrong||reversed){order++;if(reversed)rev++;if(firstBad<0)firstBad=i}}
 let sc=100*(.35*shape+.35*place+.05*prop+.25*lens)-Math.min(miss,3)*(n>=9?10:14);return{sc,shape,place,prop,lens,ar,miss,n,m,order,firstBad,rev,as,worstP,worstL,wp,wl}}
/* ペンが とちゅうで はなれて 1かくが 2本に なった ときは、つないで みる */
function mergeStrokes(kid,n){let S=kid.map(s=>s.slice());const nb=bboxNorm(S);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;kid.forEach(s=>s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}));const sz=Math.max(x1-x0,y1-y0)||1;
 while(S.length>n){let best=-1,bd=1e9;for(let i=0;i<S.length-1;i++){const a=S[i][S[i].length-1],b=S[i+1][0];const d=Math.hypot(a[0]-b[0],a[1]-b[1])/sz;if(d<bd){bd=d;best=i}}if(best<0||bd>.14)break;S[best]=S[best].concat(S[best+1]);S.splice(best+1,1)}return S}
function checkW(ch,kid,d){let b=balance(ch,kid);const n=REF[ch].length;if(kid.length>n){const alt=mergeStrokes(kid,n);if(alt.length<kid.length){const b2=balance(ch,alt);if(b2.sc>b.sc){b=b2;kid=alt}}}let sc=b.sc;sc=Math.max(0,Math.min(100,Math.round(sc)));const tips=[];const hardMiss=b.miss>1||(d>=2&&b.miss>0);const badOrder=d>=2&&!b.miss&&b.order>0;if(hardMiss||badOrder)sc=Math.min(sc,PASS[d]-1);
 if(b.miss)tips.push(`この 字は ${b.n}かく だよ（今は ${b.m}かく）`);if(b.prop<.55)tips.push(b.ar>0?'字が よこに 長いみたい。たてにも のばそう':'字が たてに 長いみたい。よこにも 広げよう');
 if(b.place<.7&&b.worstP>=0)tips.push(`${b.worstP+1}かくめの ばしょを お手本と くらべよう`);if(b.lens<.65&&b.worstL>=0)tips.push(`${b.worstL+1}かくめの 長さを 見なおそう`);if(b.shape<.5)tips.push(d===0?'お手本の 上を なぞる ように 書いてね':'形を 思い出して、お手本に 近づけよう');if(badOrder)tips.unshift(b.rev&&b.order===b.rev?`${b.firstBad+1}かくめの 書く むきが ぎゃくだよ`:`書きじゅんが ちがうよ。${b.firstBad+1}かくめから 見なおそう（お手本の 番ごうを 見てね）`);
 if(!b.miss&&d>0)for(let i=0;i<kid.length;i++){const j=b.as[i];if(j<0)continue;}
 const ok=sc>=PASS[d],head=badOrder?'形は いいけど…':hardMiss?'かくすうが ちがうよ':`バランス ${sc}点${ok?(sc>=85?' すばらしい！':sc>=70?' きれい！':' 合かく！'):`（あと ${PASS[d]-sc}点）`}`;return{ok,sc,msg:head+(tips.length?'<br>'+tips.slice(0,2).join('<br>'):''),bad:ok?-1:badOrder?b.firstBad:(b.place<.7?b.worstP:b.lens<.65?b.worstL:-1)}}
/* ===================== 手書き（数字：ペンで 答える） ===================== */
const DIGREF={};
/* 手書きの お手本（子どもが よく 書く 形） */
const DTEMPL={0:[[[[.5,.1],[.25,.2],[.18,.5],[.25,.8],[.5,.9],[.75,.8],[.82,.5],[.75,.2],[.5,.1]]],[[[.5,.12],[.72,.3],[.72,.7],[.5,.88],[.28,.7],[.28,.3],[.5,.12]]]],
 1:[[[[.5,.1],[.5,.9]]],[[[.35,.25],[.5,.1],[.5,.9]]]],
 2:[[[[.22,.3],[.35,.15],[.6,.12],[.78,.3],[.7,.5],[.4,.7],[.2,.9],[.8,.9]]],[[[.22,.3],[.4,.12],[.65,.12],[.78,.3],[.6,.55],[.25,.85],[.4,.78],[.5,.9],[.82,.88]]]],
 3:[[[[.25,.18],[.5,.1],[.75,.25],[.55,.48],[.78,.7],[.55,.9],[.25,.82]]],[[[.2,.12],[.78,.12],[.45,.45],[.78,.7],[.55,.9],[.22,.85]]]],
 4:[[[[.6,.1],[.2,.62],[.82,.62]],[[.6,.1],[.6,.9]]],[[[.25,.1],[.25,.55],[.78,.55]],[[.7,.1],[.7,.9]]]],
 5:[[[[.75,.12],[.3,.12],[.27,.48],[.55,.42],[.78,.6],[.6,.88],[.25,.85]]],[[[.72,.12],[.3,.12],[.3,.5]],[[.3,.5],[.6,.42],[.78,.62],[.6,.88],[.25,.85]]]],
 6:[[[[.7,.12],[.4,.35],[.25,.62],[.4,.88],[.7,.85],[.75,.6],[.45,.52],[.25,.62]]],[[[.72,.1],[.45,.3],[.25,.6],[.35,.88],[.65,.88],[.75,.65],[.55,.5],[.3,.6]]]],
 7:[[[[.22,.14],[.78,.14],[.45,.9]]],[[[.2,.15],[.8,.15],[.5,.9]],[[.3,.55],[.7,.55]]]],
 8:[[[[.5,.5],[.28,.3],[.5,.1],[.72,.3],[.5,.5],[.26,.72],[.5,.9],[.74,.72],[.5,.5]]],[[[.5,.1],[.3,.3],[.5,.5],[.72,.72],[.5,.9],[.28,.72],[.5,.5],[.7,.3],[.5,.1]]]],
 9:[[[[.72,.35],[.5,.12],[.28,.32],[.5,.5],[.72,.35],[.7,.6],[.55,.9]]],[[[.75,.3],[.55,.1],[.3,.25],[.3,.45],[.55,.55],[.75,.35],[.72,.9]]]]};
function digitRefs(){if(DIGREF.ok)return DIGREF;const fonts=['500 44px "M PLUS Rounded 1c",sans-serif','400 44px "Mochiy Pop One",sans-serif','500 44px sans-serif'];for(let d=0;d<=9;d++){DIGREF[d]=fonts.map(f=>{const c=document.createElement('canvas');c.width=c.height=60;const g=c.getContext('2d');g.font=f;g.textAlign='center';g.textBaseline='middle';g.fillText(String(d),30,32);const dd=g.getImageData(0,0,60,60).data;let x0=60,y0=60,x1=0,y1=0;for(let y=0;y<60;y++)for(let x=0;x<60;x++)if(dd[(y*60+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}const w=x1-x0+1,h=y1-y0+1,sz=Math.max(w,h);const c2=document.createElement('canvas');c2.width=c2.height=60;const g2=c2.getContext('2d');g2.drawImage(c,x0,y0,w,h,5+(50-w*50/sz)/2,5+(50-h*50/sz)/2,w*50/sz,h*50/sz);const d2=g2.getImageData(0,0,60,60).data,m=new Uint8Array(3600);for(let i=0;i<3600;i++)m[i]=d2[i*4+3]>80?1:0;return{m,ar:w/h}});for(const t of DTEMPL[d]){const sq=t.map(s=>s.map(p=>[p[0]*60,p[1]*100]));DIGREF[d].push({m:maskOf(sq,6),ar:.6,hand:1})}}DIGREF.ok=1;return DIGREF}
function dtf60(b){const N=60,d=new Float32Array(N*N);for(let i=0;i<N*N;i++)d[i]=b[i]?0:1e9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=d[y*N+x];if(x>0)v=Math.min(v,d[y*N+x-1]+1);if(y>0)v=Math.min(v,d[(y-1)*N+x]+1);d[y*N+x]=v}for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){let v=d[y*N+x];if(x<N-1)v=Math.min(v,d[y*N+x+1]+1);if(y<N-1)v=Math.min(v,d[(y+1)*N+x]+1);d[y*N+x]=v}return d}
/* 線の 中の わ（ループ）を 見つける：0,6,8,9 と 1,2,3,5,7 の 見分けに つかう */
function loopsOf(strokes){const ns=bboxNorm(strokes),out=[];const rs=s=>{if(s.length<=40)return s;const o=[];for(let i=0;i<40;i++)o.push(s[Math.round(i*(s.length-1)/39)]);return o};
 const area=pts=>{let a=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
 const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);const d1=o(a,b,c),d2=o(a,b,d),d3=o(c,d,a),d4=o(c,d,b);return d1*d2<0&&d3*d4<0};
 for(const s0 of ns){const s=rs(s0);
  for(let i=0;i<s.length-1;i++){let hit=-1;for(let j=i+3;j<s.length;j++){const near=Math.hypot(s[i][0]-s[j][0],s[i][1]-s[j][1])<.09;const cr=j<s.length-1&&cross(s[i],s[i+1],s[j],s[j+1]);if(near||cr){const seg=s.slice(i,j+1);if(area(seg)>.012){hit=j;break}}}if(hit>0){const seg=s.slice(i,hit+1);out.push({y:seg.reduce((t,p)=>t+p[1],0)/seg.length,a:area(seg)});i=hit}}}
 return out}
/* 何けたでも 読む：線を 左から 右へ グループに 分けて、1けた ずつ 読む */
function readNumber(strokes){if(!strokes||!strokes.length)return null;const bb=s=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});return{x0,x1,y0,y1,cx:(x0+x1)/2,w:x1-x0,h:y1-y0}};
 const items=strokes.map(s=>({s,b:bb(s)}));const hs=items.map(i=>i.b.h).filter(h=>h>3).sort((a,b)=>a-b);const H=Math.max(8,hs.length?hs[hs.length>>1]:8);
 items.sort((a,b)=>a.b.cx-b.b.cx);const groups=[];
 for(const it of items){const g=groups[groups.length-1];if(g){const ov=Math.min(g.x1,it.b.x1)-Math.max(g.x0,it.b.x0);const minw=Math.max(2,Math.min(g.w,it.b.w));const gap=it.b.x0-g.x1;if(ov>minw*.3||gap<H*.12||(it.b.w<H*.25&&gap<H*.3)){g.s.push(it.s);g.x0=Math.min(g.x0,it.b.x0);g.x1=Math.max(g.x1,it.b.x1);g.w=g.x1-g.x0;continue}}groups.push({s:[it.s],x0:it.b.x0,x1:it.b.x1,w:it.b.w})}
 let out='';for(const g of groups){const d=readDigit(g.s);if(d==null)return null;out+=d}return out}
function readDigit(strokes){if(!strokes.length)return null;const refs=digitRefs();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;strokes.forEach(s=>s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}));const w=x1-x0,h=y1-y0;
 /* ほそ長い 1本線は「1」 */
 if(strokes.length===1&&h>0&&w/h<.22)return 1;
 if(strokes.length===2){const bbs=strokes.map(s=>{let a=1e9,b=1e9,c=-1e9,e=-1e9;s.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[1])});return{w:c-a,h:e-b,y0:b,y1:e}});const tall=bbs.findIndex(q=>q.h>0&&q.w/q.h<.35),base=bbs.findIndex(q=>q.w>0&&q.h/q.w<.3&&q.y0>y0+h*.75);if(tall>=0&&base>=0&&tall!==base)return 1}
 const K=maskOf(strokes,6),dk=dtf60(K);let best=null;
 const loops=loopsOf(strokes),top=loops.some(l=>l.y<.44&&l.a>.03),bot=loops.some(l=>l.y>.56&&l.a>.03),mid=loops.some(l=>l.y>=.38&&l.y<=.62&&l.a>.2),big=loops.some(l=>l.a>.06),any=loops.length>0;
 const nrm=bboxNorm(strokes),lastS=nrm[nrm.length-1],endP=lastS[lastS.length-1],startP=nrm[0][0];
 const plen0=strokes.reduce((a,s)=>{let L=0;for(let i=1;i<s.length;i++)L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);return a+L},0),curvy=plen0>Math.max(h,w)*1.45;
 /* 2本がき：1本目が「まる」で とじていて、2本目が 下へ のびる 線なら 9（とじた 4 とは ちがう） */
 let circleTail=false;if(strokes.length===2){const pl=s=>{let L=0;for(let i=1;i<s.length;i++)L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);return L};const s0=strokes[0],s1=strokes[1],M=Math.max(h,w);const c0=Math.hypot(s0[0][0]-s0[s0.length-1][0],s0[0][1]-s0[s0.length-1][1])<M*.3&&pl(s0)>M*1.1;const c1=Math.hypot(s1[0][0]-s1[s1.length-1][0],s1[0][1]-s1[s1.length-1][1])<M*.3&&pl(s1)>M*1.1;let b1=1e9,e1=-1e9;s1.forEach(p=>{b1=Math.min(b1,p[1]);e1=Math.max(e1,p[1])});circleTail=c0&&!c1&&(e1-b1)>h*.35&&e1>y0+h*.8}
 for(let d=0;d<=9;d++){for(const r of refs[d]){const dr=dtf60(r.m);let a=0,na=0,b=0,nb=0;for(let i=0;i<3600;i++){if(K[i]){a+=dr[i];na++}if(r.m[i]){b+=dk[i];nb++}}let sc=Math.max(a/(na||1),b/(nb||1));
  if(d===1&&w/h>.5)sc+=3;if((d===0||d===6||d===8||d===9)&&strokes.length>2)sc+=1;if(d===4&&strokes.length===1)sc+=.8;if(d===5&&strokes.length===1)sc+=.5;
  /* わの ある なしで 見分ける */
  if((d===1||d===7)&&any)sc+=2.5;if(d===1&&curvy)sc+=2.2;if(d===7&&curvy&&strokes.length===1)sc+=.8;if((d===2||d===3||d===5)&&big)sc+=1.6;if((d===2||d===3||d===5)&&top&&bot)sc+=1.5;
  if(d===9&&!top&&any)sc+=1.2;if(d===6&&!bot&&any)sc+=1.2;if(d===8&&top&&bot)sc-=1.2;else if(d===8&&(top||bot))sc-=.5;if(d===9&&top)sc-=.7;if(d===6&&bot)sc-=.7;if(d===0&&mid)sc-=.9;if((d===6||d===9)&&mid)sc+=.8;
  /* 2は 右下で おわる、7は 左下で おわる */
  if(d===2&&endP[0]<.45&&endP[1]>.6)sc+=1.3;if(d===7&&endP[0]>.62&&endP[1]>.6)sc+=1.3;if(d===7&&startP[0]>.5)sc+=.6;
  /* 2本で 書く 4・7 と 1本の 9 */
  if(strokes.length===2){if(circleTail){if(d===9)sc-=2.4;if(d===4)sc+=2.5;if(d===6)sc-=.6}else{if(d===9)sc+=1.6;if(d===4)sc-=.6;if(d===7&&!any)sc-=.4}}
  if(!best||sc<best.sc)best={d,sc}}}
 return best?best.d:null}

/* ===================== 文しょうだい（2年生：たし算・ひき算・かけ算） =====================
   ねらい：「お話を 読む → 図に する → なに算か きめる → しきを 作る → 計算する」の 力を つける。
   ・1回の たんけん（5もん）に、たし算・ひき算・かけ算が まざる（場所で なに算か 当てられない ように じゅんばんは まぜる）
   ・「あわせて」と 書いて あっても ひき算に なる もんだい など、ことばだけで きめると まちがえる ものを 入れる
   ・ヒントと かいせつに テープ図（かけ算は まとまりの 図）を 出す
   ★    1だんかい・小さい 数。まず「なに算？」を えらんでから 計算する（足場つき）
   ★★   1だんかい・2けたや 九九 ぜんぶ。もとめる 大きい・小さい、ばい、いらない 数、しきを えらぶ
   ★★★  ぎゃくに 考える（はじめの 数・ふえた 数）、2だんかい（かけ算と たし算・ひき算）、ならび方、おつり
   ★★★★ 2年の まとめ：2だんかい〜3だんかい、ばいと ちがい、m・cm／L・dL、何百の 計算、□を つかった しき */
const BN=v=>`<span class="n">${v}</span>`;
let BSHORT=null;
const two=()=>{if(!BSHORT){BSHORT=UMA.filter(u=>u.r===0&&u.n.length<=6&&!/[・ ]/.test(u.n)).map(u=>u.n);if(BSHORT.length<6)BSHORT=UMA.filter(u=>u.r===0).map(u=>u.n)}const a=pick(BSHORT);let b=pick(BSHORT);for(let i=0;i<20&&b===a;i++)b=pick(BSHORT);return[a,b]};
const KID=()=>pick(['みきさん','けんさん','ゆいさん','はなさん','そうたさん','りくさん','あやさん','たくやさん']);
/* ---- 数の えらび方（むずかしさ べつ） ---- */
const bAdd=d=>{if(d===0){const t=R(0,2);if(t===0){const a=R(3,9);return[a,R(11-a,9)]}if(t===1){const a=R(1,7)*10;return[a,R(1,9-a/10)*10]}const a=R(1,8)*10+R(1,7);return[a,R(1,9-a%10)]}
 if(d===1){let a,b;do{a=R(12,69);b=R(11,79)}while(a+b>99);return[a,b]}
 let a,b;do{a=R(25,95);b=R(15,95)}while(a+b>180||a+b<60);return[a,b]};
const bSub=d=>{if(d===0){const t=R(0,2);if(t===0){const a=R(11,18);return[a,R(a-9,9)]}if(t===1){const a=R(3,9)*10;return[a,R(1,a/10-1)*10]}const a=R(1,9)*10+R(3,9);return[a,R(1,a%10-1)]}
 if(d===1){const a=R(30,99);return[a,R(11,a-8)]}
 const a=R(101,165);return[a,R(25,95)]};
const bCmp=d=>{if(d===0){const a=R(7,18);return[a,R(Math.max(2,a-9),a-2)]}if(d===1){const a=R(26,95);return[a,Math.max(11,a-R(4,38))]}const a=R(101,150);return[a,a-R(15,60)]};
const bMul=d=>d===0?[pick([2,5,3,4]),R(2,5)]:[R(2,9),R(2,9)];
/* ---- 図 ----
   t:1 テープ図（1本）：segs=[[数,？か,名前]] tot=[数,？か,名前]
   t:2 テープ図（2本を くらべる）：bars=[[名前,数,？か],[名前,数,？か]] dif=[数,？か]
   t:3 まとまりの 図（かけ算）：a こずつ b つ分 */
function bunFig(f,rev){if(!f)return'';const u=f.u||'',L=(v,q)=>(q&&!rev?'？':v)+u,QC='#fff3b8',C1='#ffd9a8',C2='#bfe3ff',TX='#4a3442';
 const box=(x,y,w,h,fill,q)=>`<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="5" fill="${q&&!rev?QC:fill}" stroke="${q?'#e0a400':'#8a6a7c'}" stroke-width="${q?2.2:1.4}" ${q&&!rev?'stroke-dasharray="5 3"':''}/>`;
 const tx=(x,y,t,s=13,b=1,col=TX)=>`<text x="${x.toFixed(1)}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="${b?800:500}" fill="${col}">${t}</text>`;
 if(f.t===1){const X0=14,W=272,sum=f.segs.reduce((a,s)=>a+s[0],0);let ws=f.segs.map(s=>Math.max(54,W*s[0]/sum));const k=W/ws.reduce((a,b)=>a+b,0);ws=ws.map(w=>w*k);let x=X0,g='';
  f.segs.forEach((s,i)=>{g+=box(x,40,ws[i],30,i%2?C2:C1,s[1])+tx(x+ws[i]/2,60,L(s[0],s[1]),14)+(s[2]?tx(x+ws[i]/2,35,s[2],11,0,'#8a6a7c'):'');x+=ws[i]});
  if(f.tot){const t=f.tot;g+=`<path d="M${X0} 22v-7h${W}v7" fill="none" stroke="${t[1]?'#e0a400':'#8a6a7c'}" stroke-width="1.6"/><rect x="${X0+W/2-58}" y="3" width="116" height="20" rx="10" fill="${t[1]&&!rev?QC:'#fff'}" stroke="${t[1]?'#e0a400':'#d9c7d1'}" stroke-width="1.4"/>`+tx(X0+W/2,18,(t[2]||'ぜんぶ')+' '+L(t[0],t[1]),12.5)}
  return`<svg class="tape" viewBox="0 0 300 76" role="img" aria-label="テープ図">${g}</svg>`}
 if(f.t===2){const X0=62,W=224,mx=Math.max(f.bars[0][1],f.bars[1][1]);const w=f.bars.map(b=>Math.max(58,W*b[1]/mx));if(Math.abs(w[0]-w[1])<44){if(f.bars[0][1]>f.bars[1][1])w[1]=w[0]-44;else w[0]=w[1]-44}let g='';
  f.bars.forEach((b,i)=>{const y=8+i*40;g+=tx(31,y+20,b[0],b[0].length>=6?9.5:b[0].length===5?11:12,1,'#8a6a7c')+box(X0,y,w[i],30,i?C2:C1,b[2])+tx(X0+w[i]/2,y+20,L(b[1],b[2]),14)});
  if(f.dif){const s=w[0]<w[1]?0:1,x1=X0+Math.min(w[0],w[1]),x2=X0+Math.max(w[0],w[1]),y=8+s*40,q=f.dif[1];g+=`<rect x="${x1.toFixed(1)}" y="${y}" width="${(x2-x1).toFixed(1)}" height="30" rx="5" fill="${q&&!rev?QC:'none'}" stroke="${q?'#e0a400':'#b0a0a8'}" stroke-width="1.6" stroke-dasharray="5 3"/>`+tx((x1+x2)/2,y+13,'ちがい',9.5,0,'#8a6a7c')+tx((x1+x2)/2,y+26,L(f.dif[0],q),12)}
  return`<svg class="tape" viewBox="0 0 300 88" role="img" aria-label="テープ図">${g}</svg>`}
 if(f.t===3){const a=f.a,b=f.b,cols=Math.min(b,5),rows=Math.ceil(b/cols),bw=Math.min(54,280/cols-6),bh=a>10?26:bw*.78,gx=(300-cols*(bw+6)+6)/2;let g='';
  for(let i=0;i<b;i++){const x=gx+(i%cols)*(bw+6),y=6+Math.floor(i/cols)*(bh+6);g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="7" fill="#fff" stroke="#8a6a7c" stroke-width="1.4"/>`;
   if(a>10)g+=tx(x+bw/2,y+bh/2+5,a+u,12);else{const dc=a<=3?a:Math.ceil(a/2),dr=Math.ceil(a/dc),r=Math.min(4.6,bw/(dc*2.9));for(let k=0;k<a;k++){const cx=x+bw*(k%dc+.5)/dc,cy=y+bh*(Math.floor(k/dc)+.5)/dr;g+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#ff8fb8"/>`}}}
  const H=6+rows*(bh+6)+20;g+=tx(150,H-5,`${a}${u}の まとまりが ${b}つ分`+(rev?` → ${a} × ${b} ＝ ${a*b}`:''),12.5);
  return`<svg class="tape" viewBox="0 0 300 ${H.toFixed(0)}" role="img" aria-label="まとまりの 図">${g}</svg>`}
 return''}
const bunThink=m=>bunFig(m.fig,0)+(m.th||'');
const bunEx=m=>bunFig(m.fig,1)+(m.ex||'');
/* ---- もんだいの 形に まとめる ---- */
const bq=o=>num({ask:o.ask||'お話を 読んで 答えよう',html:`<div class="story kl">${o.s}</div><div class="big pop">${BOX()} ${o.u}</div>`,ans:o.ans,show:o.show,key:'b'+o.key,unit:o.u,m:{op:'wp',k:o.k,th:o.th,ex:o.ex,fig:o.fig}});
const bch=o=>({type:'ch',ask:o.ask,html:o.s?`<div class="story kl">${o.s}</div>`:'',ans:o.ans,ch:shuf(o.ch),show:o.show||o.ans,key:'b'+o.key,c3:o.c3,c1:o.c1,sm:o.sm,m:{op:'wp',k:o.k,th:o.th,ex:o.ex,fig:o.fig}});
const E=(a,op,b)=>`${a} ${op} ${b}`;
/* ================= お話の たね ================= */
const BK={
 /* --- たし算：あわせて いくつ --- */
 join(d){const[a,b]=bAdd(d),[w,w2]=two(),c=a+b;const T=[
   ()=>[`赤い 花が ${BN(a)}本、白い 花が ${BN(b)}本 さいて います。花は あわせて 何本 さいて いますか。`,'本'],
   ()=>[`男の子が ${BN(a)}人、女の子が ${BN(b)}人 います。みんなで 何人 いますか。`,'人'],
   ()=>[`${w}は どんぐりを ${BN(a)}こ、${w2}は ${BN(b)}こ ひろいました。あわせて 何こ ひろいましたか。`,'こ'],
   ()=>[`絵本が ${BN(a)}さつ、図かんが ${BN(b)}さつ あります。本は ぜんぶで 何さつ ありますか。`,'さつ']];
  T.push(()=>[`赤い 色紙が ${BN(a)}まい、青い 色紙が ${BN(b)}まい あります。色紙は ぜんぶで 何まい ありますか。`,'まい'],()=>[`なわとびを、きのうは ${BN(a)}回、今日は ${BN(b)}回 とびました。あわせて 何回 とびましたか。`,'回']);if(d>=1)T.push(()=>[`${BN(a)}円の えんぴつと ${BN(b)}円の けしゴムを 買います。あわせて 何円ですか。`,'円']);
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'+',e:E(a,'＋',b),show:`${a}＋${b}＝${c}`,key:`j${i}.${a}+${b}`,k:'join',fig:{t:1,u,segs:[[a,0],[b,0]],tot:[c,1]},
   th:'2つの 数を 1つに まとめる お話だよ。図の「ぜんぶ」を もとめるには なに算かな？',ex:`2つを あわせるから たし算。${a} ＋ ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- たし算：ふえると いくつ --- */
 inc(d){const[a,b]=bAdd(d),w=KID(),c=a+b;const T=[
   ()=>[`公園で 子どもが ${BN(a)}人 あそんで います。そこへ ${BN(b)}人 来ました。みんなで 何人に なりましたか。`,'人'],
   ()=>[`${w}は シールを ${BN(a)}まい もって います。お姉さんから ${BN(b)}まい もらいました。ぜんぶで 何まいに なりましたか。`,'まい'],
   ()=>[`池に あひるが ${BN(a)}わ います。そこへ ${BN(b)}わ 来ました。あひるは ぜんぶで 何わに なりましたか。`,'わ'],
   ()=>[`バスに ${BN(a)}人 のって います。つぎの バスていで ${BN(b)}人 のって きました。バスには 何人 のって いますか。`,'人'],
   ()=>[`${w}は 本を きのうまでに ${BN(a)}ページ 読みました。今日 ${BN(b)}ページ 読むと、ぜんぶで 何ページ 読んだ ことに なりますか。`,'ページ']];
  T.push(()=>[`ちょ金ばこに ${BN(a)}円 入って います。お手つだいを して ${BN(b)}円 入れました。ちょ金ばこの お金は 何円に なりましたか。`,'円'],()=>[`花だんに 花が ${BN(a)}本 さいて います。今日、新しく ${BN(b)}本 さきました。花は ぜんぶで 何本 さいて いますか。`,'本']);
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'+',e:E(a,'＋',b),show:`${a}＋${b}＝${c}`,key:`i${i}.${a}+${b}`,k:'inc',fig:{t:1,u,segs:[[a,0,'はじめ'],[b,0,'ふえた']],tot:[c,1]},
   th:'はじめの 数から ふえる お話だよ。ふえた あとの 数を もとめるには なに算かな？',ex:`ふえるから たし算。${a} ＋ ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- ひき算：のこりは いくつ --- */
 rest(d){const[a,b]=bSub(d),w=KID(),c=a-b;const T=[
   ()=>[`色紙が ${BN(a)}まい あります。${BN(b)}まい つかいました。のこりは 何まいですか。`,'まい'],
   ()=>[`あめが ${BN(a)}こ あります。${BN(b)}こ 食べると、のこりは 何こに なりますか。`,'こ'],
   ()=>[`木に 鳥が ${BN(a)}わ とまって います。${BN(b)}わ とんで いきました。木に のこって いる 鳥は 何わですか。`,'わ'],
   ()=>[`本だなに 本が ${BN(a)}さつ あります。友だちに ${BN(b)}さつ かしました。本だなの 本は 何さつに なりましたか。`,'さつ']];
  T.push(()=>[`お店に パンが ${BN(a)}こ あります。${BN(b)}こ 売れました。のこりは 何こですか。`,'こ'],()=>[`おり紙が ${BN(a)}まい あります。かざりを 作るのに ${BN(b)}まい つかいました。おり紙は 何まい のこって いますか。`,'まい']);if(d>=1)T.push(()=>[`${w}は ${BN(a)}円 もって います。${BN(b)}円の おかしを 買いました。のこりは 何円ですか。`,'円']);
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'-',e:E(a,'−',b),show:`${a}−${b}＝${c}`,key:`r${i}.${a}-${b}`,k:'rest',fig:{t:1,u,segs:[[b,0,'へった'],[c,1,'のこり']],tot:[a,0,'はじめ']},
   th:'はじめの 数から へる お話だよ。のこりを もとめるには なに算かな？',ex:`へるから ひき算。${a} − ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- ひき算：ぜんぶと かたほうが わかって いる（「あわせて」と 書いて あっても ひき算） --- */
 part(d){const[a,b]=bSub(d),c=a-b;const T=[
   ()=>[`子どもが ぜんぶで ${BN(a)}人 います。そのうち 男の子は ${BN(b)}人です。女の子は 何人ですか。`,'人','男の子','女の子'],
   ()=>[`赤い 花と 白い 花が あわせて ${BN(a)}本 さいて います。赤い 花は ${BN(b)}本です。白い 花は 何本ですか。`,'本','赤','白'],
   ()=>[`${BN(a)}ページ ある 本を 読んで います。${BN(b)}ページまで 読みました。あと 何ページ のこって いますか。`,'ページ','読んだ','のこり'],
   ()=>[`子どもが ${BN(a)}人 います。いすは ${BN(b)}こ あります。1人ずつ すわると、すわれない 子どもは 何人ですか。`,'人','すわれる','すわれない'],
   ()=>[`大きい はこと 小さい はこに、ボールが あわせて ${BN(a)}こ 入って います。大きい はこには ${BN(b)}こ 入って います。小さい はこには 何こ 入って いますか。`,'こ','大きい','小さい']];
  T.push(()=>[`赤い カードと 青い カードが あわせて ${BN(a)}まい あります。そのうち 赤い カードは ${BN(b)}まいです。青い カードは 何まいですか。`,'まい','赤','青']);
  const i=R(0,T.length-1),[s,u,n1,n2]=T[i]();return{s,u,ans:c,op:'-',e:E(a,'−',b),show:`${a}−${b}＝${c}`,key:`p${i}.${a}-${b}`,k:'part',fig:{t:1,u,segs:[[b,0,n1],[c,1,n2]],tot:[a,0]},
   th:'ぜんぶの 数と、その 中の かたほうの 数が わかって いるよ。図を 見て、のこりの かたほうを もとめる しきを 考えよう。',ex:`ぜんぶから わかって いる 分を ひく。${a} − ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- ひき算：ちがいは いくつ（小さい 数が 先に 出て くる ことも ある） --- */
 diff(d){const[a,b]=bCmp(d),[w,w2]=two(),c=a-b,sw=d>=1&&Math.random()<.5;const T=[
   ()=>[sw?`みかんが ${BN(b)}こ、りんごが ${BN(a)}こ あります。数の ちがいは 何こですか。`:`りんごが ${BN(a)}こ、みかんが ${BN(b)}こ あります。りんごは みかんより 何こ 多いですか。`,'こ','りんご','みかん'],
   ()=>[sw?`青い テープは ${BN(b)}cm、赤い テープは ${BN(a)}cmです。長さの ちがいは 何cmですか。`:`赤い テープは ${BN(a)}cm、青い テープは ${BN(b)}cmです。長さの ちがいは 何cmですか。`,'cm','赤','青'],
   ()=>[sw?`玉入れで、白組は ${BN(b)}こ、赤組は ${BN(a)}こ 入れました。入った 数の ちがいは 何こですか。`:`玉入れで、赤組は ${BN(a)}こ、白組は ${BN(b)}こ 入れました。赤組は 白組より 何こ 多く 入れましたか。`,'こ','赤組','白組'],
   ()=>[sw?`2組は ${BN(b)}人、1組は ${BN(a)}人です。人数の ちがいは 何人ですか。`:`1組は ${BN(a)}人、2組は ${BN(b)}人です。人数の ちがいは 何人ですか。`,'人','1組','2組']];
  T.push(()=>[sw?`なわとびで、${w2}は ${BN(b)}回、${w}は ${BN(a)}回 とびました。とんだ 回数の ちがいは 何回ですか。`:`なわとびで、${w}は ${BN(a)}回、${w2}は ${BN(b)}回 とびました。${w}は ${w2}より 何回 多く とびましたか。`,'回',w,w2]);
  const i=R(0,T.length-1),[s,u,n1,n2]=T[i]();return{s,u,ans:c,op:'-',e:E(a,'−',b),show:`${a}−${b}＝${c}`,key:`d${i}${sw?'s':''}.${a}-${b}`,k:'diff',fig:{t:2,u,bars:[[n1,a,0],[n2,b,0]],dif:[c,1]},
   th:'2つの 数を くらべる お話だよ。ちがいは、大きい 数から 小さい 数を ひくと わかるよ。',ex:`ちがいは 大きい 数 − 小さい 数。${a} − ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- たし算：○より △ 多い --- */
 more(d){let[a,b]=bAdd(d);const w=KID();const T=[
   ()=>[`赤い 花が ${BN(a)}本 さいて います。白い 花は 赤い 花より ${BN(b)}本 多く さいて います。白い 花は 何本ですか。`,'本','赤','白'],
   ()=>[`きのう、本を ${BN(a)}ページ 読みました。今日は きのうより ${BN(b)}ページ 多く 読みました。今日は 何ページ 読みましたか。`,'ページ','きのう','今日'],
   ()=>[`${w}は 貝がらを ${BN(a)}こ ひろいました。お兄さんは ${w}より ${BN(b)}こ 多く ひろいました。お兄さんは 何こ ひろいましたか。`,'こ',w,'お兄さん'],
   ()=>[`青い テープは ${BN(a)}cmです。赤い テープは 青い テープより ${BN(b)}cm 長いです。赤い テープは 何cmですか。`,'cm','青','赤']];
  T.push(()=>[`${w}は カードを ${BN(a)}まい もって います。お姉さんは ${w}より ${BN(b)}まい 多く もって います。お姉さんは 何まい もって いますか。`,'まい',w,'お姉さん']);
  if(b>a)[a,b]=[b,a];const c=a+b,i=R(0,T.length-1),[s,u,n1,n2]=T[i]();return{s,u,ans:c,op:'+',e:E(a,'＋',b),show:`${a}＋${b}＝${c}`,key:`m${i}.${a}+${b}`,k:'more',fig:{t:2,u,bars:[[n1,a,0],[n2,c,1]],dif:[b,0]},
   th:'どちらが 多いかな？ 多い ほうは、少ない ほうに ちがいを たした 数だよ。',ex:`${n2}は ${n1}より ${b}${u} ${u==='cm'?'長い':'多い'} → たし算。${a} ＋ ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- ひき算：○より △ 少ない --- */
 less(d){const[a,b]=bSub(d),c=a-b;const T=[
   ()=>[`りんごが ${BN(a)}こ あります。みかんは りんごより ${BN(b)}こ 少ないです。みかんは 何こですか。`,'こ','りんご','みかん'],
   ()=>[`赤い テープは ${BN(a)}cmです。青い テープは 赤い テープより ${BN(b)}cm みじかいです。青い テープは 何cmですか。`,'cm','赤','青'],
   ()=>[`大人が ${BN(a)}人 います。子どもは 大人より ${BN(b)}人 少ないです。子どもは 何人ですか。`,'人','大人','子ども'],
   ()=>[`ノートは ${BN(a)}円です。えんぴつは ノートより ${BN(b)}円 やすいです。えんぴつは 何円ですか。`,'円','ノート','えんぴつ']];
  T.push(()=>[`なわとびを、きのうは ${BN(a)}回 とびました。今日は きのうより ${BN(b)}回 少なかったです。今日は 何回 とびましたか。`,'回','きのう','今日']);
  const i=d>=1?R(0,T.length-1):pick([0,1,2,4]),[s,u,n1,n2]=T[i]();return{s,u,ans:c,op:'-',e:E(a,'−',b),show:`${a}−${b}＝${c}`,key:`l${i}.${a}-${b}`,k:'less',fig:{t:2,u,bars:[[n1,a,0],[n2,c,1]],dif:[b,0]},
   th:'どちらが 少ないかな？ 少ない ほうは、多い ほうから ちがいを ひいた 数だよ。',ex:`${n2}は ${n1}より ${b}${u} ${u==='cm'?'みじかい':u==='円'?'やすい':'少ない'} → ひき算。${a} − ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- かけ算：1つ分の 数 × いくつ分 --- */
 each(d){const[a,b]=bMul(d),c=a*b;const T=[
   ()=>[`1さらに いちごが ${BN(a)}こずつ のって います。${BN(b)}さら分では、いちごは ぜんぶで 何こですか。`,'こ'],
   ()=>[`1ふくろに あめが ${BN(a)}こずつ 入って います。${BN(b)}ふくろでは、あめは ぜんぶで 何こですか。`,'こ'],
   ()=>[`1つの 長いすに ${BN(a)}人ずつ すわります。長いすは ${BN(b)}つ あります。みんなで 何人 すわれますか。`,'人'],
   ()=>[`えんぴつを 1人に ${BN(a)}本ずつ くばります。${BN(b)}人に くばるには、えんぴつは 何本 いりますか。`,'本'],
   ()=>[`1日に ドリルを ${BN(a)}ページずつ します。${BN(b)}日間では 何ページ できますか。`,'ページ'],
   ()=>[`1こ ${BN(a)}円の あめを ${BN(b)}こ 買います。ぜんぶで 何円ですか。`,'円']];
  T.push(()=>[`1パックに たまごが ${BN(a)}こずつ 入って います。${BN(b)}パックでは、たまごは ぜんぶで 何こですか。`,'こ']);
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'x',e:E(a,'×',b),show:`${a}×${b}＝${c}`,key:`e${i}.${a}x${b}`,k:'each',fig:{t:3,a,b,u},
   th:`同じ 数の まとまりが いくつも ある お話だよ。「1つ分の 数」と「いくつ分」を 見つけよう。`,ex:`${a}${u}ずつが ${b}つ分 → かけ算。${a} × ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- かけ算：「いくつ分」が 先に 書いて ある --- */
 swap(d){let[a,b]=bMul(d);if(a===b)b=b<9?b+1:b-1;const c=a*b;const T=[
   ()=>[`${BN(b)}人の 子どもに、えんぴつを ${BN(a)}本ずつ くばります。えんぴつは ぜんぶで 何本 いりますか。`,'本'],
   ()=>[`はこが ${BN(b)}つ あります。1つの はこに ケーキが ${BN(a)}こずつ 入って います。ケーキは ぜんぶで 何こですか。`,'こ'],
   ()=>[`${BN(b)}台の 車に ${BN(a)}人ずつ のります。みんなで 何人 のれますか。`,'人'],
   ()=>[`花たばを ${BN(b)}つ 作ります。1つの 花たばに 花を ${BN(a)}本ずつ つかいます。花は ぜんぶで 何本 いりますか。`,'本']];
  T.push(()=>[`${BN(b)}まいの さらに、りんごを ${BN(a)}こずつ のせます。りんごは ぜんぶで 何こ いりますか。`,'こ']);
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'x',e:E(a,'×',b),a,b,show:`${a}×${b}＝${c}`,key:`s${i}.${a}x${b}`,k:'swap',fig:{t:3,a,b,u},
   th:'「〜ずつ」と 書いて ある 数が「1つ分の 数」だよ。それが いくつ分 あるかな？',ex:`1つ分は ${a}${u}、それが ${b}つ分。${a} × ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- かけ算：ばい --- */
 bai(d){const a=R(2,9),b=R(2,d>=2?6:4),c=a*b,[w,w2]=two();const T=[
   ()=>[`赤い テープの 長さは ${BN(a)}cmです。青い テープは 赤い テープの ${BN(b)}ばいの 長さです。青い テープは 何cmですか。`,'cm'],
   ()=>[`${w}は どんぐりを ${BN(a)}こ もって います。${w2}は その ${BN(b)}ばいの 数を もって います。${w2}は 何こ もって いますか。`,'こ'],
   ()=>[`小さい はこには ボールが ${BN(a)}こ 入って います。大きい はこには その ${BN(b)}ばいの 数の ボールが 入って います。大きい はこの ボールは 何こですか。`,'こ']];
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'x',e:E(a,'×',b),show:`${a}×${b}＝${c}`,key:`b${i}.${a}x${b}`,k:'bai',fig:{t:3,a,b,u},
   th:`「${b}ばい」は、同じ 数が ${b}つ分と いう いみだよ。`,ex:`${a}${u}の ${b}ばいは、${a}${u}が ${b}つ分。${a} × ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- かけ算：ならんで いる 数 --- */
 arr(d){const[a,b]=bMul(d),c=a*b;const T=[
   ()=>[`いすが 1れつに ${BN(a)}こずつ、${BN(b)}れつ ならんで います。いすは ぜんぶで 何こですか。`,'こ'],
   ()=>[`シールを 1だんに ${BN(a)}まいずつ、${BN(b)}だん はりました。シールは ぜんぶで 何まいですか。`,'まい'],
   ()=>[`子どもが 1れつに ${BN(a)}人ずつ、${BN(b)}れつに ならんで います。子どもは みんなで 何人ですか。`,'人']];
  T.push(()=>[`タイルを 1れつに ${BN(a)}まいずつ、${BN(b)}れつ ならべました。タイルは ぜんぶで 何まいですか。`,'まい']);
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:c,op:'x',e:E(a,'×',b),show:`${a}×${b}＝${c}`,key:`a${i}.${a}x${b}`,k:'arr',fig:{t:3,a,b,u},
   th:'1れつ（1だん）の 数が「1つ分」。それが 何れつ（何だん）分 あるかな？',ex:`1れつ ${a}${u}が ${b}れつ分。${a} × ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- いらない 数が まざって いる --- */
 extra(d){const t=R(0,3),[w,w2]=two();
  if(t===0){const[a,b]=bSub(Math.min(d,1)),x=R(2,9);return{s:`公園に 子どもが ${BN(a)}人 います。そのうち ${BN(b)}人が 男の子です。ボールは ${BN(x)}こ あります。女の子は 何人ですか。`,u:'人',ans:a-b,op:'-',e:E(a,'−',b),show:`${a}−${b}＝${a-b}`,key:`x0.${a}-${b}.${x}`,k:'extra',fig:{t:1,u:'人',segs:[[b,0,'男の子'],[a-b,1,'女の子']],tot:[a,0]},th:'きかれて いるのは「女の子の 人数」。つかわない 数が 1つ まざって いるよ。',ex:`ボールの 数（${x}こ）は つかわない。${a} − ${b} ＝ ${a-b}　答え ${a-b}人`}}
  if(t===1){const[a,b]=bMul(1),x=R(3,9)*10;return{s:`1ふくろ ${BN(a)}こ入りの あめが ${BN(b)}ふくろ あります。ねだんは 1ふくろ ${BN(x)}円です。あめは ぜんぶで 何こ ありますか。`,u:'こ',ans:a*b,op:'x',e:E(a,'×',b),show:`${a}×${b}＝${a*b}`,key:`x1.${a}x${b}.${x}`,k:'extra',fig:{t:3,a,b,u:'こ'},th:'きかれて いるのは「あめの 数」。ねだんは つかうかな？',ex:`ねだん（${x}円）は つかわない。${a} × ${b} ＝ ${a*b}　答え ${a*b}こ`}}
  if(t===2){const[a,b]=bAdd(Math.min(d,1)),x=R(6,9);return{s:`${w}は ${BN(x)}才です。どんぐりを ${BN(a)}こ ひろいました。そのあと、${w2}から ${BN(b)}こ もらいました。どんぐりは ぜんぶで 何こに なりましたか。`,u:'こ',ans:a+b,op:'+',e:E(a,'＋',b),show:`${a}＋${b}＝${a+b}`,key:`x2.${a}+${b}.${x}`,k:'extra',fig:{t:1,u:'こ',segs:[[a,0,'ひろった'],[b,0,'もらった']],tot:[a+b,1]},th:'きかれて いるのは「どんぐりの 数」。年れいは つかうかな？',ex:`年れい（${x}才）は つかわない。${a} ＋ ${b} ＝ ${a+b}　答え ${a+b}こ`}}
  const[a,b]=bSub(Math.min(d,1)),x=R(2,5);return{s:`色紙が ${BN(a)}まい あります。${BN(x)}人で ${BN(b)}まい つかいました。のこりは 何まいですか。`,u:'まい',ans:a-b,op:'-',e:E(a,'−',b),show:`${a}−${b}＝${a-b}`,key:`x3.${a}-${b}.${x}`,k:'extra',fig:{t:1,u:'まい',segs:[[b,0,'つかった'],[a-b,1,'のこり']],tot:[a,0,'はじめ']},th:'きかれて いるのは「のこりの まい数」。人数は つかうかな？',ex:`人数（${x}人）は つかわない。${a} − ${b} ＝ ${a-b}　答え ${a-b}まい`}},
 /* --- ぎゃくに 考える：はじめの 数／ふえた 数／へった 数 --- */
 rev(d){const t=R(0,3),big=d>=3;
  if(t===0){const b=R(8,big?45:29),x=R(12,big?75:45),c=x+b;return{s:`シールを 何まいか もって いました。${BN(b)}まい もらったので、ぜんぶで ${BN(c)}まいに なりました。はじめに 何まい もって いましたか。`,u:'まい',ans:x,show:`${c}−${b}＝${x}`,key:`v0.${b}.${c}`,k:'rev',fig:{t:1,u:'まい',segs:[[x,1,'はじめ'],[b,0,'もらった']],tot:[c,0]},th:'「もらって ふえた」お話。はじめの 数を □に して 図に かくと、□＋もらった 数＝ぜんぶ。□は なに算で わかるかな？',ex:`□ ＋ ${b} ＝ ${c} → はじめは ${c} − ${b} ＝ ${x}　答え ${x}まい`}}
  if(t===1){const b=R(8,big?45:29),c=R(12,big?75:45),x=b+c;return{s:`あめが 何こか ありました。${BN(b)}こ 食べたら、のこりが ${BN(c)}こに なりました。はじめに 何こ ありましたか。`,u:'こ',ans:x,show:`${b}＋${c}＝${x}`,key:`v1.${b}.${c}`,k:'rev',fig:{t:1,u:'こ',segs:[[b,0,'食べた'],[c,0,'のこり']],tot:[x,1,'はじめ']},th:'「食べて へった」お話なのに、きかれて いるのは はじめの 数。図を 見ると、はじめの 数は 食べた 数と のこりを あわせた 数だね。',ex:`□ − ${b} ＝ ${c} → はじめは ${b} ＋ ${c} ＝ ${x}　答え ${x}こ`}}
  if(t===2){const a=R(12,big?75:45),x=R(6,big?45:28),c=a+x;return{s:`公園に 子どもが ${BN(a)}人 いました。あとから 何人か 来たので、みんなで ${BN(c)}人に なりました。あとから 来たのは 何人ですか。`,u:'人',ans:x,show:`${c}−${a}＝${x}`,key:`v2.${a}.${c}`,k:'rev',fig:{t:1,u:'人',segs:[[a,0,'はじめ'],[x,1,'来た']],tot:[c,0]},th:'ふえた お話だけど、きかれて いるのは「ふえた 数」。ぜんぶの 数から はじめの 数を とると わかるよ。',ex:`${a} ＋ □ ＝ ${c} → 来たのは ${c} − ${a} ＝ ${x}　答え ${x}人`}}
  const a=R(30,big?150:95),c=R(8,a-9),x=a-c;return{s:`色紙が ${BN(a)}まい ありました。何まいか つかったら、のこりが ${BN(c)}まいに なりました。つかったのは 何まいですか。`,u:'まい',ans:x,show:`${a}−${c}＝${x}`,key:`v3.${a}.${c}`,k:'rev',fig:{t:1,u:'まい',segs:[[x,1,'つかった'],[c,0,'のこり']],tot:[a,0,'はじめ']},th:'はじめの 数と のこりの 数が わかって いるよ。つかった 数は、その ちがいだね。',ex:`${a} − □ ＝ ${c} → つかったのは ${a} − ${c} ＝ ${x}　答え ${x}まい`}},
 /* --- ぎゃくの 言い方：「AはBより 多い」で Aが わかって いる → Bは ひき算 --- */
 revMore(d){const[a,b]=bSub(1),c=a-b,[w,w2]=two();const T=[
   ()=>[`赤い 花が ${BN(a)}本 さいて います。赤い 花は 白い 花より ${BN(b)}本 多いです。白い 花は 何本ですか。`,'本','赤','白'],
   ()=>[`${w}は どんぐりを ${BN(a)}こ ひろいました。${w}は ${w2}より ${BN(b)}こ 多く ひろいました。${w2}は 何こ ひろいましたか。`,'こ',w,w2],
   ()=>[`ノートは ${BN(a)}円です。ノートは えんぴつより ${BN(b)}円 高いです。えんぴつは 何円ですか。`,'円','ノート','えんぴつ']];
  const i=R(0,T.length-1),[s,u,n1,n2]=T[i]();return{s,u,ans:c,show:`${a}−${b}＝${c}`,key:`vm${i}.${a}-${b}`,k:'revMore',fig:{t:2,u,bars:[[n1,a,0],[n2,c,1]],dif:[b,0]},
   th:'「多い」と 書いて あっても、すぐ たし算に しないでね。多いのは どっち？ 図に かいて、きかれて いる 方が 長いか みじかいか たしかめよう。',ex:`${u==='円'?'高い':'多い'}のは ${n1}。きかれて いる ${n2}は ${u==='円'?'やすい':'少ない'} 方 → ひき算。${a} − ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- ぎゃくの 言い方：「AはBより 少ない」で Aが わかって いる → Bは たし算 --- */
 revLess(d){let[a,b]=bAdd(1);if(b>a)[a,b]=[b,a];const c=a+b;const T=[
   ()=>[`青い テープは ${BN(a)}cmです。青い テープは 赤い テープより ${BN(b)}cm みじかいです。赤い テープは 何cmですか。`,'cm','青','赤'],
   ()=>[`みかんが ${BN(a)}こ あります。みかんは りんごより ${BN(b)}こ 少ないです。りんごは 何こですか。`,'こ','みかん','りんご'],
   ()=>[`子どもが ${BN(a)}人 います。子どもは 大人より ${BN(b)}人 少ないです。大人は 何人ですか。`,'人','子ども','大人']];
  const i=R(0,T.length-1),[s,u,n1,n2]=T[i]();return{s,u,ans:c,show:`${a}＋${b}＝${c}`,key:`vl${i}.${a}+${b}`,k:'revLess',fig:{t:2,u,bars:[[n1,a,0],[n2,c,1]],dif:[b,0]},
   th:'「少ない」「みじかい」と 書いて あっても、すぐ ひき算に しないでね。少ないのは どっち？ 図に かいて たしかめよう。',ex:`${u==='cm'?'みじかい':'少ない'}のは ${n1}。きかれて いる ${n2}は ${u==='cm'?'長い':'多い'} 方 → たし算。${a} ＋ ${b} ＝ ${c}　答え ${c}${u}`}},
 /* --- 2だんかい：かけ算と たし算 --- */
 mulAdd(d){const a=R(2,9),b=R(2,d>=3?9:6),c=R(2,9),p=a*b,x=p+c;const T=[
   ()=>[`1はこ ${BN(a)}こ入りの ドーナツが ${BN(b)}はこ あります。ほかに、ばらの ドーナツが ${BN(c)}こ あります。ドーナツは ぜんぶで 何こですか。`,'こ'],
   ()=>[`1ふくろ ${BN(a)}こ入りの みかんを ${BN(b)}ふくろ 買いました。おまけに ${BN(c)}こ もらいました。みかんは ぜんぶで 何こですか。`,'こ'],
   ()=>[`${BN(a)}人がけの 長いすが ${BN(b)}つ あります。ぜんぶの いすに すわって、まだ ${BN(c)}人 立って います。みんなで 何人 いますか。`,'人']];
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:x,show:`${a}×${b}＝${p}、${p}＋${c}＝${x}`,key:`ma${i}.${a}x${b}+${c}`,k:'mulAdd',fig:{t:3,a,b,u},
   th:'2回 計算する お話だよ。まず 同じ 数の まとまりを かけ算で もとめて、そのあと のこりの 数を たそう。',ex:`まず ${a} × ${b} ＝ ${p}。つぎに ${p} ＋ ${c} ＝ ${x}　答え ${x}${u}`}},
 /* --- 2だんかい：かけ算と ひき算 --- */
 mulSub(d){let a,b,c,p;do{a=R(2,9);b=R(2,d>=3?9:6);p=a*b;c=R(2,Math.min(p-2,d>=3?28:12))}while(p<6);const x=p-c;const T=[
   ()=>[`${BN(a)}こ入りの あめの ふくろが ${BN(b)}ふくろ あります。そのうち ${BN(c)}こ 食べました。あめは 何こ のこって いますか。`,'こ'],
   ()=>[`1つの 長いすに ${BN(a)}人ずつ すわれます。長いすは ${BN(b)}つ あります。今 ${BN(c)}人 すわって います。あと 何人 すわれますか。`,'人'],
   ()=>[`色紙を 1人に ${BN(a)}まいずつ、${BN(b)}人に くばる つもりです。今、色紙は ${BN(c)}まい あります。あと 何まい たりませんか。`,'まい']];
  const i=R(0,T.length-1),[s,u]=T[i]();return{s,u,ans:x,show:`${a}×${b}＝${p}、${p}−${c}＝${x}`,key:`ms${i}.${a}x${b}-${c}`,k:'mulSub',fig:{t:3,a,b,u},
   th:'2回 計算する お話だよ。まず かけ算で ぜんぶの 数を もとめて、そこから ひこう。',ex:`まず ${a} × ${b} ＝ ${p}。つぎに ${p} − ${c} ＝ ${x}　答え ${x}${u}`}},
 /* --- 2だんかい：たし算・ひき算を 2回 --- */
 addsub(d){const t=R(0,3),[w]=two(),kd=KID(),big=d>=3;
  if(t===0){const a=R(18,big?60:35),b=R(5,a-8),c=R(6,big?35:19),x=a-b+c;return{s:`バスに ${BN(a)}人 のって います。バスていで ${BN(b)}人 おりて、${BN(c)}人 のりました。今、バスには 何人 のって いますか。`,u:'人',ans:x,show:`${a}−${b}＋${c}＝${x}`,key:`as0.${a}.${b}.${c}`,k:'addsub',th:'じゅんばんに 考えよう。おりると へる、のると ふえるよ。',ex:`${a} − ${b} ＝ ${a-b}。${a-b} ＋ ${c} ＝ ${x}　答え ${x}人`}}
  if(t===1){const b=R(6,big?35:19),c=R(6,big?35:19),a=b+c+R(8,big?60:40),x=a-b-c;return{s:`色紙を ${BN(a)}まい もって います。きのう ${BN(b)}まい、今日 ${BN(c)}まい つかいました。のこりは 何まいですか。`,u:'まい',ans:x,show:`${a}−${b}−${c}＝${x}`,key:`as1.${a}.${b}.${c}`,k:'addsub',fig:{t:1,u:'まい',segs:[[b,0,'きのう'],[c,0,'今日'],[x,1,'のこり']],tot:[a,0,'はじめ']},th:'2回 つかったね。じゅんに ひいても、つかった 数を まとめて から ひいても いいよ。',ex:`${a} − ${b} − ${c} ＝ ${x}（まとめて ひくと ${a} −（${b} ＋ ${c}）＝ ${x}）　答え ${x}まい`}}
  if(t===2){const b=R(2,big?8:6)*10,c=R(1,big?6:3)*10,a=big?pick([200,300,500]):100,x=a-b-c;return{s:`${kd}は ${BN(a)}円 もって います。${BN(b)}円の ノートと ${BN(c)}円の えんぴつを 買いました。のこりは 何円ですか。`,u:'円',ans:x,show:`${b}＋${c}＝${b+c}、${a}−${b+c}＝${x}`,key:`as2.${a}.${b}.${c}`,k:'addsub',fig:{t:1,u:'円',segs:[[b,0,'ノート'],[c,0,'えんぴつ'],[x,1,'のこり']],tot:[a,0,'はじめ']},th:'まず、買った ものの だい金を あわせよう。それを もって いる お金から ひくと のこりが わかるよ。',ex:`だい金は ${b} ＋ ${c} ＝ ${b+c}。のこりは ${a} − ${b+c} ＝ ${x}　答え ${x}円`}}
  const a=R(15,big?60:40),b=R(6,big?35:19),c=R(5,Math.min(a+b-6,big?40:19)),x=a+b-c;return{s:`${w}は 木のみを ${BN(a)}こ もって います。${BN(b)}こ ひろって、そのあと ${BN(c)}こ 友だちに あげました。今、何こ もって いますか。`,u:'こ',ans:x,show:`${a}＋${b}−${c}＝${x}`,key:`as3.${a}.${b}.${c}`,k:'addsub',th:'じゅんばんに 考えよう。ひろうと ふえる、あげると へるよ。',ex:`${a} ＋ ${b} ＝ ${a+b}。${a+b} − ${c} ＝ ${x}　答え ${x}こ`}},
 /* --- おつり（かけ算 → ひき算） --- */
 otsuri(d){let a,b;do{a=R(2,9);b=R(2,9)}while(a*b>=96||a*b<12);const p=a*b,x=100-p,it=pick(['あめ','ガム','シール','クッキー']);return{s:`1こ ${BN(a)}円の ${it}を ${BN(b)}こ 買います。${BN(100)}円 出すと、おつりは 何円ですか。`,u:'円',ans:x,show:`${a}×${b}＝${p}、100−${p}＝${x}`,key:`ot.${a}x${b}`,k:'otsuri',fig:{t:3,a,b,u:'円'},th:'まず かけ算で だい金を もとめよう。おつりは、出した お金から だい金を ひいた のこりだよ。',ex:`だい金は ${a} × ${b} ＝ ${p}円。おつりは 100 − ${p} ＝ ${x}　答え ${x}円`}},
 /* --- ならび方（前から 何番目） --- */
 order(d){const t=R(0,d>=3?3:2),w=KID();
  if(t===0){const a=R(3,12),b=R(3,12);return{s:`子どもが 1れつに ならんで います。${w}は 前から ${BN(a)}番目です。${w}の 後ろには ${BN(b)}人 います。みんなで 何人 ならんで いますか。`,u:'人',ans:a+b,show:`${a}＋${b}＝${a+b}`,key:`o0.${a}.${b}`,k:'order',fig:{t:1,u:'人',segs:[[a,0,'本人まで'],[b,0,'後ろ']],tot:[a+b,1,'みんな']},th:`「前から ${a}番目」は、${w}を 入れて 前から ${a}人と いう こと。図に ○を かいて たしかめよう。`,ex:`前から ${a}人（${w}を 入れて）と、後ろの ${b}人。${a} ＋ ${b} ＝ ${a+b}　答え ${a+b}人`}}
  if(t===1){const n=R(12,25),a=R(3,n-3);return{s:`${BN(n)}人が 1れつに ならんで います。${w}は 前から ${BN(a)}番目です。${w}の 後ろには 何人 いますか。`,u:'人',ans:n-a,show:`${n}−${a}＝${n-a}`,key:`o1.${n}.${a}`,k:'order',fig:{t:1,u:'人',segs:[[a,0,'本人まで'],[n-a,1,'後ろ']],tot:[n,0,'みんな']},th:`前から ${a}人（${w}を 入れて）を みんなの 数から とると、後ろの 人数が わかるよ。`,ex:`${n} − ${a} ＝ ${n-a}　答え ${n-a}人`}}
  if(t===2){const a=R(3,12),b=R(3,12);return{s:`${w}の 前に ${BN(a)}人、後ろに ${BN(b)}人 ならんで います。みんなで 何人 ならんで いますか。`,u:'人',ans:a+b+1,show:`${a}＋1＋${b}＝${a+b+1}`,key:`o2.${a}.${b}`,k:'order',fig:{t:1,u:'人',segs:[[a,0,'前'],[1,0,'本人'],[b,0,'後ろ']],tot:[a+b+1,1,'みんな']},th:`前の 人と 後ろの 人だけ 数えると、${w} 本人を わすれて しまうよ。`,ex:`前 ${a}人 ＋ 本人 1人 ＋ 後ろ ${b}人。${a} ＋ 1 ＋ ${b} ＝ ${a+b+1}　答え ${a+b+1}人`}}
  const n=R(12,25),a=R(3,n-3),x=n-a+1;return{ask:'お話を 読んで 答えよう',s:`${BN(n)}人が 1れつに ならんで います。${w}は 前から ${BN(a)}番目です。${w}は 後ろから 数えると 何番目ですか。`,u:'番目',ans:x,show:`${n}−${a}＝${n-a}、${n-a}＋1＝${x}`,key:`o3.${n}.${a}`,k:'order',fig:{t:1,u:'人',segs:[[a,0,'本人まで'],[n-a,1,'後ろ']],tot:[n,0,'みんな']},th:`まず ${w}の 後ろに 何人 いるかを もとめよう。後ろから 数える ときは、その 人たちの つぎが ${w}だよ。`,ex:`後ろには ${n} − ${a} ＝ ${n-a}人。${w}は その つぎだから ${n-a} ＋ 1 ＝ ${x}　答え ${x}番目`}},
 /* --- ★★★★：かけ算が 2つ --- */
 mulMul(d){let a,b,c,e;do{a=R(2,9);b=R(2,6);c=R(2,9);e=R(2,6)}while(a===c);const x=a*b+c*e;return{s:`${BN(a)}こ入りの はこが ${BN(b)}はこと、${BN(c)}こ入りの はこが ${BN(e)}はこ あります。おかしは ぜんぶで 何こ ありますか。`,u:'こ',ans:x,show:`${a}×${b}＝${a*b}、${c}×${e}＝${c*e}、${a*b}＋${c*e}＝${x}`,key:`mm.${a}x${b}+${c}x${e}`,k:'mulMul',th:'はこの しゅるいが 2つ あるね。それぞれ かけ算で もとめてから、さいごに あわせよう。',ex:`${a} × ${b} ＝ ${a*b}、${c} × ${e} ＝ ${c*e}。あわせて ${a*b} ＋ ${c*e} ＝ ${x}　答え ${x}こ`}},
 /* --- ★★★★：買いものを 2しゅるい して おつり（3だんかい） --- */
 otsuri2(d){let a,b,c;do{a=R(2,9);b=R(2,8);c=R(1,4)*10}while(a*b+c>=96);const p=a*b,t=p+c,x=100-t;return{s:`1こ ${BN(a)}円の あめを ${BN(b)}こと、${BN(c)}円の ガムを 1こ 買います。${BN(100)}円 出すと、おつりは 何円ですか。`,u:'円',ans:x,show:`${a}×${b}＝${p}、${p}＋${c}＝${t}、100−${t}＝${x}`,key:`ot2.${a}x${b}+${c}`,k:'otsuri2',th:'3回 計算するよ。①あめの だい金（かけ算）②ガムを たして ぜんぶの だい金 ③100円から ひいて おつり。',ex:`あめ ${a} × ${b} ＝ ${p}円。ぜんぶで ${p} ＋ ${c} ＝ ${t}円。おつりは 100 − ${t} ＝ ${x}　答え ${x}円`}},
 /* --- ★★★★：ぎゃくに 考える（2だんかい） --- */
 rev2(d){const[w]=two();if(Math.random()<.5){const b=R(5,19),c=R(5,19),t=R(c+6,48),x=t-c+b;return{s:`バスに 何人か のって いました。バスていで ${BN(b)}人 おりて、${BN(c)}人 のったので、${BN(t)}人に なりました。はじめに 何人 のって いましたか。`,u:'人',ans:x,show:`${t}−${c}＝${t-c}、${t-c}＋${b}＝${x}`,key:`r2a.${b}.${c}.${t}`,k:'rev2',th:'さいごから じゅんに もどって 考えよう。のった 人を もどす（ひく）、おりた 人を もどす（たす）。',ex:`のる 前は ${t} − ${c} ＝ ${t-c}人。おりる 前は ${t-c} ＋ ${b} ＝ ${x}人　答え ${x}人`}}
  const b=R(6,25),c=R(5,19),t=R(15,45),x=t+c-b;if(x<3)return BK.rev2(d);return{s:`${w}は 木のみを 何こか もって いました。${BN(b)}こ ひろって、${BN(c)}こ 友だちに あげたら、${BN(t)}こに なりました。はじめに 何こ もって いましたか。`,u:'こ',ans:x,show:`${t}＋${c}＝${t+c}、${t+c}−${b}＝${x}`,key:`r2b.${b}.${c}.${t}`,k:'rev2',th:'さいごから じゅんに もどって 考えよう。あげた 分を もどす（たす）、ひろった 分を もどす（ひく）。',ex:`あげる 前は ${t} ＋ ${c} ＝ ${t+c}こ。ひろう 前は ${t+c} − ${b} ＝ ${x}こ　答え ${x}こ`}},
 /* --- ★★★★：ばいと ちがい／あわせて --- */
 baiDiff(d){const a=R(3,9),b=R(2,5),p=a*b,sum=Math.random()<.4,x=sum?p+a:p-a,[w,w2]=two();const T=[
   ()=>[`赤い テープは ${BN(a)}cmです。青い テープは 赤い テープの ${BN(b)}ばいの 長さです。2本の 長さ${sum?'を あわせると':'の ちがいは'} 何cmですか。`,'cm'],
   ()=>[`${w}は どんぐりを ${BN(a)}こ ひろいました。${w2}は その ${BN(b)}ばい ひろいました。${sum?'あわせて 何こ ひろいましたか。':'ひろった 数の ちがいは 何こですか。'}`,'こ']];
  const i=R(0,1),[s,u]=T[i]();return{s,u,ans:x,show:`${a}×${b}＝${p}、${p}${sum?'＋':'−'}${a}＝${x}`,key:`bd${i}${sum?'s':'d'}.${a}x${b}`,k:'baiDiff',fig:{t:3,a,b,u},th:`まず「${b}ばい」の 方の 数を かけ算で もとめよう。そのあと ${sum?'2つを あわせる':'2つを くらべる'}よ。`,ex:`${b}ばいの 方は ${a} × ${b} ＝ ${p}${u}。${sum?'あわせて':'ちがいは'} ${p} ${sum?'＋':'−'} ${a} ＝ ${x}　答え ${x}${u}`}},
 /* --- ★★★★：たんい（1m＝100cm、1L＝10dL）と 2だんかい --- */
 unitM(d){const a=R(4,9),b=R(2,9),p=a*b,x=100-p;return{s:`${BN('1m')}の テープから、${BN(a)}cmずつ ${BN(b)}本 切りとりました。のこりの テープは 何cmですか。`,u:'cm',ans:x,show:`${a}×${b}＝${p}、100−${p}＝${x}`,key:`um.${a}x${b}`,k:'unitM',fig:{t:3,a,b,u:'cm'},th:'1mは 100cmだよ。まず 切りとった 長さを かけ算で もとめて、100cmから ひこう。',ex:`切りとったのは ${a} × ${b} ＝ ${p}cm。1m＝100cm だから 100 − ${p} ＝ ${x}　答え ${x}cm`}},
 unitL(d){const[a,b]=pick([[2,2],[2,3],[2,4],[3,2],[3,3],[4,2]]),p=a*b,x=10-p;return{s:`${BN('1L')}の ジュースを、${BN(b)}人で ${BN(a)}dLずつ のみました。のこりの ジュースは 何dLですか。`,u:'dL',ans:x,show:`${a}×${b}＝${p}、10−${p}＝${x}`,key:`ul.${a}x${b}`,k:'unitL',fig:{t:3,a,b,u:'dL'},th:'1Lは 10dLだよ。まず のんだ かさを かけ算で もとめて、10dLから ひこう。',ex:`のんだのは ${a} × ${b} ＝ ${p}dL。1L＝10dL だから 10 − ${p} ＝ ${x}　答え ${x}dL`}},
 tsunagi(d){const a=R(25,60),b=R(20,55),c=R(2,6),x=a+b-c;return{s:`${BN(a)}cmの テープと ${BN(b)}cmの テープを つなぎます。つなぎ目を ${BN(c)}cm かさねると、ぜんたいの 長さは 何cmに なりますか。`,u:'cm',ans:x,show:`${a}＋${b}＝${a+b}、${a+b}−${c}＝${x}`,key:`ts.${a}.${b}.${c}`,k:'tsunagi',th:'かさねた ところは 2本の テープが だぶって いるよ。ただ たした 長さより、かさねた 分だけ みじかく なるね。',ex:`${a} ＋ ${b} ＝ ${a+b}cm。かさねた ${c}cmを ひいて ${a+b} − ${c} ＝ ${x}　答え ${x}cm`}},
 /* --- ★★★★：何百の 計算 --- */
 hyaku(d){const w=KID(),t=R(0,2);
  if(t===0){const a=R(2,6)*100,b=R(1,9-a/100)*100;return{s:`${BN(a)}円の 本と ${BN(b)}円の ノートを 買います。あわせて 何円ですか。`,u:'円',ans:a+b,show:`${a}＋${b}＝${a+b}`,key:`h0.${a}+${b}`,k:'hyaku',fig:{t:1,u:'円',segs:[[a,0,'本'],[b,0,'ノート']],tot:[a+b,1]},th:'100の まとまりが いくつ あるかで 考えよう。',ex:`100が ${a/100}こと ${b/100}こで ${(a+b)/100}こ。${a} ＋ ${b} ＝ ${a+b}　答え ${a+b}円`}}
  if(t===1){const a=R(2,5)*100,b=R(1,9-a/100-1)*100,x=1000-a-b;return{s:`${w}は ${BN(1000)}円 もって います。${BN(a)}円の 本と ${BN(b)}円の ふでばこを 買いました。のこりは 何円ですか。`,u:'円',ans:x,show:`${a}＋${b}＝${a+b}、1000−${a+b}＝${x}`,key:`h1.${a}.${b}`,k:'hyaku',fig:{t:1,u:'円',segs:[[a,0,'本'],[b,0,'ふでばこ'],[x,1,'のこり']],tot:[1000,0,'はじめ']},th:'まず 買った ものの だい金を あわせよう。1000は 100が 10こだよ。',ex:`だい金は ${a} ＋ ${b} ＝ ${a+b}円。のこりは 1000 − ${a+b} ＝ ${x}　答え ${x}円`}}
  const a=R(6,9)*10,b=R(11-a/10,9)*10;return{s:`きのう ${BN(a)}こ、今日 ${BN(b)}この 木のみを ひろいました。あわせて 何こ ひろいましたか。`,u:'こ',ans:a+b,show:`${a}＋${b}＝${a+b}`,key:`h2.${a}+${b}`,k:'hyaku',fig:{t:1,u:'こ',segs:[[a,0,'きのう'],[b,0,'今日']],tot:[a+b,1]},th:'10の まとまりが いくつ あるかで 考えよう。10が 10こで 100だよ。',ex:`10が ${a/10}こと ${b/10}こで ${(a+b)/10}こ。${a} ＋ ${b} ＝ ${a+b}　答え ${a+b}こ`}}};
/* ---- しきを えらぶ もんだい ---- */
function bunPick(d){const o=BK[pick(d<=1?['join','inc','rest','part','diff','more','less','each','swap','bai']:['part','diff','more','less','swap','bai','extra'])](Math.min(d,1));
 const ns=o.e.split(' '),a=+ns[0],b=+ns[2];if(a===b)return bunPick(d);const hi=Math.max(a,b),lo=Math.min(a,b);
 const set=new Set([o.e,E(a,'＋',b),E(hi,'−',lo),E(a,'×',b)]);
 return bch({ask:'答えを 出す <b>しき</b>は どれ？',s:o.s,ans:o.e,ch:[...set],c3:1,show:o.e,key:'pk'+o.key,k:'pick',fig:o.fig,th:o.th,ex:o.ex.replace(/　答え.*$/,'')+`　しきは「${o.e}」`})}
/* ---- かけ算の しきの 書き方（1つ分の 数 × いくつ分） ---- */
function bunOrder(d){const o=BK.swap(1),a=o.a,b=o.b;
 return bch({ask:'しきに 書くと どれ？<br><small>かけ算の しきは「1つ分の 数 × いくつ分」の じゅんに 書くよ</small>',s:o.s,ans:E(a,'×',b),ch:[E(a,'×',b),E(b,'×',a),E(a,'＋',b)],c3:1,key:'od'+o.key,k:'mulOrder',fig:o.fig,th:'「〜ずつ」と 書いて ある 数が「1つ分の 数」。それを しきの 前に 書くよ。',ex:`1つ分の 数は ${a}、いくつ分は ${b}。だから「${a} × ${b}」。答えは 同じでも、いみが つたわる じゅんに 書こう。`})}
/* ---- しきに 合う お話を えらぶ ---- */
function bunStory(d){let a=R(3,9),b=R(2,8);if(a===b)b=b>2?b-1:b+1;const hi=Math.max(a,b),lo=Math.min(a,b),t=R(0,2),it=pick(['いちご','あめ','みかん','クッキー']);
 const st={x:`1さらに ${a}こずつ、${b}さら分の ${it}`,p:`${it}が ${hi}こ。そこへ ${lo}こ もらった`,m:`${it}が ${hi}こ。そのうち ${lo}こ 食べた`};
 const ex=t===0?E(a,'×',b):t===1?E(hi,'＋',lo):E(hi,'−',lo),ans=t===0?st.x:t===1?st.p:st.m;
 return bch({ask:`「${ex}」の しきに なる お話は どれ？`,ans,ch:[st.x,st.p,st.m],c1:1,sm:1,show:ans,key:`st${t}.${a}.${b}`,k:'storyFor',th:'それぞれの お話を 読んで、たし算・ひき算・かけ算の どれに なるか 考えよう。',ex:`「〜ずつ、〜つ分」は かけ算、「もらった（ふえた）」は たし算、「食べた（へった）」は ひき算。`})}
/* ---- □を つかった しき ---- */
function bunBox(d){const t=R(0,2),b=R(8,35),c=R(40,90);
 if(t===0)return bch({ask:'わからない 数を □に して、お話の とおりに しきに 書くと どれ？',s:`シールを 何まいか もって いました。${BN(b)}まい もらったので、ぜんぶで ${BN(c)}まいに なりました。`,ans:`□ ＋ ${b} ＝ ${c}`,ch:[`□ ＋ ${b} ＝ ${c}`,`□ − ${b} ＝ ${c}`,`${c} ＋ ${b} ＝ □`],c1:1,key:`bx0.${b}.${c}`,k:'box',fig:{t:1,u:'まい',segs:[[c-b,1,'はじめ'],[b,0,'もらった']],tot:[c,0]},th:'お話の じゅんばんの とおりに 書こう。はじめの 数（□）に、もらった 数を たしたら、ぜんぶの 数に なったね。',ex:`はじめ（□）＋ もらった（${b}）＝ ぜんぶ（${c}）。□は ${c} − ${b} ＝ ${c-b}。`});
 if(t===1)return bch({ask:'わからない 数を □に して、お話の とおりに しきに 書くと どれ？',s:`あめが 何こか ありました。${BN(b)}こ 食べたら、のこりが ${BN(c)}こに なりました。`,ans:`□ − ${b} ＝ ${c}`,ch:[`□ − ${b} ＝ ${c}`,`□ ＋ ${b} ＝ ${c}`,`${c} − ${b} ＝ □`],c1:1,key:`bx1.${b}.${c}`,k:'box',fig:{t:1,u:'こ',segs:[[b,0,'食べた'],[c,0,'のこり']],tot:[b+c,1,'はじめ']},th:'お話の じゅんばんの とおりに 書こう。はじめの 数（□）から、食べた 数を ひいたら、のこりの 数に なったね。',ex:`はじめ（□）− 食べた（${b}）＝ のこり（${c}）。□は ${c} ＋ ${b} ＝ ${c+b}。`});
 const a=c;return bch({ask:'わからない 数を □に して、お話の とおりに しきに 書くと どれ？',s:`色紙が ${BN(a)}まい ありました。何まいか つかったら、のこりが ${BN(b)}まいに なりました。`,ans:`${a} − □ ＝ ${b}`,ch:[`${a} − □ ＝ ${b}`,`${a} ＋ □ ＝ ${b}`,`□ − ${a} ＝ ${b}`],c1:1,key:`bx2.${a}.${b}`,k:'box',fig:{t:1,u:'まい',segs:[[a-b,1,'つかった'],[b,0,'のこり']],tot:[a,0,'はじめ']},th:'お話の じゅんばんの とおりに 書こう。はじめの 数から、つかった 数（□）を ひいたら、のこりの 数に なったね。',ex:`はじめ（${a}）− つかった（□）＝ のこり（${b}）。□は ${a} − ${b} ＝ ${a-b}。`})}
/* ================= 場面に 合う 数だけを 出す =================
   数は「むずかしさ」で きめ、お話は あとで えらぶので、そのまま だと「バスに 69人 のって きた」「男の子は 1人だけ」「あめを 95こ 食べた」の ような
   ありえない 場面が できる。しゅるい＋お話の 番ごう（キーの 先頭）ごとに、数が 合うかを たしかめて、合わなければ えらび直す。 */
const BRULE={
 j1:(a,b)=>Math.min(a,b)>=Math.max(a,b)*.3,          /* 男の子と 女の子の 人数は 近い 数 */
 j6:(a,b)=>a>=20&&b>=20,                              /* えんぴつ・けしゴムの ねだん */
 i0:(a,b)=>a<=40&&b<=30, i2:(a,b)=>a+b<=50,          /* 公園の 子ども・池の あひる */
 i4:(a,b)=>b<=40, i6:(a,b)=>b<=30,                   /* 1日に 読む ページ・1日に さく 花 */
 i3:(a,b)=>a<=40&&b<=20&&a+b<=55,                    /* バスに のって くる 人 */
 r1:(a,b)=>b<=12, r2:(a,b)=>a<=40, r3:(a,b)=>a<=99&&b<=12, r6:(a,b)=>b>=10,   /* 食べる あめ・木の 鳥・友だちに かす 本・おかしの ねだん */
 p0:(a,b)=>b>=a*.3&&a-b>=a*.3, p3:(a,b)=>a<=99, p4:(a,b)=>b>a-b,              /* 男の子と 女の子・いす・大きい はこの 方が 多い */
 d2:(a,b)=>a<=99, d3:(a,b)=>a<=40&&b>=20&&a-b<=9,                             /* 玉入れ・1組と 2組の 人数 */
 l3:(a,b)=>a-b>=20,                                                          /* えんぴつの ねだん */
 e2:(a,b)=>a<=5, e3:(a,b)=>a<=6, e5:(a,b)=>a>=5, e6:(a,b)=>a>=4,                             /* 長いす・くばる えんぴつ・あめの ねだん */
 s2:(a,b)=>a<=6,                                                             /* 1台の 車に のる 人 */
 x0:(a,b)=>b>=a*.3&&a-b>=a*.3,
 ma2:(a,b)=>a<=6, ms1:(a,b)=>a<=6,
 as0:(a,b,c)=>a<=45&&a-b+c<=55, r2a:(b,c,t)=>t<=50&&t-c+b<=55,               /* バス */
 ot:(a,b)=>a>=5, ot2:(a,b)=>a>=5};
const bunOK=o=>{const m=/^([a-z]+\d?[a-z]?)\.(.*)$/.exec(o&&o.key||'');if(!m)return true;const f=BRULE[m[1]]||BRULE[m[1].replace(/s$/,'')];return!f||f(...(m[2].match(/\d+/g)||[]).map(Number))};
for(const k of Object.keys(BK)){const f=BK[k];BK[k]=d=>{let o;for(let t=0;t<80;t++){o=f(d);if(bunOK(o))break}return o}}
/* ================= 1回の たんけんの 組み立て =================
   5もんの「わく」ごとに 出す しゅるいを きめて、じゅんばんは まぜる */
const BPLAN=[
 [['join','inc'],['rest'],['each'],['part','diff'],['arr','each','inc','join']],
 [['join','inc','more'],['rest','part','diff','less'],['each','swap','bai','arr'],['#pick'],['extra','diff','more','less','part','swap']],
 [['rev'],['mulAdd','mulSub'],['revMore','revLess'],['order','otsuri','addsub'],['extra','#order','#story','rev','part']],
 [['mulMul','otsuri2'],['rev2','rev'],['baiDiff'],['unitM','unitL','tsunagi'],['hyaku','order','#box','mulSub','addsub']]];
let bunPlan=null;
/* にがてな しゅるいは 少し 多めに 出す（まだ あまり やって いない しゅるいも 少し 多め） */
const BKEY={'#pick':'pick','#order':'mulOrder','#story':'storyFor','#box':'box'};
const bunW=k=>{const r=S&&S.bk&&S.bk[BKEY[k]||k];return!r||r[1]<3?1.3:1+2.5*(1-r[0]/r[1])};
const wpick=ks=>{const ws=ks.map(bunW),t=ws.reduce((a,b)=>a+b,0);let x=Math.random()*t;for(let i=0;i<ks.length;i++){x-=ws[i];if(x<=0)return ks[i]}return ks[ks.length-1]};
/* おうちの人の ページ：しゅるいの まとめ方 */
const BGRP=[['たし算（あわせて・ふえると）',['join','inc']],['ひき算（のこり・全体と部分）',['rest','part']],['くらべる（ちがい・多い少ない）',['diff','more','less']],['かけ算（ずつ・倍・列）',['each','swap','bai','arr']],['逆の言い方・逆に考える',['rev','revMore','revLess','rev2']],['2段階以上',['mulAdd','mulSub','addsub','otsuri','otsuri2','mulMul','baiDiff']],['いらない数・ならび方',['extra','order']],['式を えらぶ・作る',['pick','mulOrder','storyFor','box']],['単位・何百の計算',['unitM','unitL','tsunagi','hyaku']]];
function qBun(d,n){d=Math.max(0,Math.min(3,d|0));let kinds;
 if(n===undefined)kinds=pick(BPLAN[d]);
 else{if(n===0||!bunPlan||bunPlan.d!==d)bunPlan={d,p:shuf(BPLAN[d]),sel:[]};kinds=bunPlan.p[n%5];
  /* 同じ 回の ほかの わくで もう 出た しゅるい（と、ほかの わくで かならず 出る しゅるい）は さける */
  const used=bunPlan.sel.filter((k,i)=>i!==n%5&&k).concat(bunPlan.p.filter((ks,i)=>i!==n%5&&ks.length===1).map(ks=>ks[0])),av=kinds.filter(k=>!used.includes(k));if(av.length)kinds=av}
 const k=wpick(kinds);if(n!==undefined)bunPlan.sel[n%5]=k;
 if(k==='#pick')return bunPick(d);if(k==='#order')return bunOrder(d);if(k==='#story')return bunStory(d);if(k==='#box')return bunBox(d);
 const o=BK[k](d),q=bq(o);
 /* ★は、まず「なに算で もとめるか」を えらんでから 計算する */
 if(d===0&&o.op)q.pre={a:o.op,e:o.e};
 return q}
GEN.bun=qBun;

/* ===================== アイコン ===================== */
const IC={
 star:'<svg viewBox="0 0 40 40"><path d="M20 3l5.2 10.8 11.8 1.4-8.7 8.1 2.3 11.7L20 29.2 9.4 35l2.3-11.7L3 15.2l11.8-1.4z" fill="#ffc928" stroke="#25303b" stroke-width="3" stroke-linejoin="round"/></svg>',
 paw:'<svg viewBox="0 0 40 40"><g fill="#ff8a3d" stroke="#25303b" stroke-width="2.5"><ellipse cx="20" cy="27" rx="9" ry="8"/><circle cx="8.5" cy="17" r="4.3"/><circle cx="15.5" cy="9.5" r="4.3"/><circle cx="24.5" cy="9.5" r="4.3"/><circle cx="31.5" cy="17" r="4.3"/></g></svg>',
 food:'<svg viewBox="0 0 40 40"><circle cx="15" cy="25" r="10" fill="#e23b54" stroke="#25303b" stroke-width="2.5"/><circle cx="26" cy="23" r="9" fill="#ff7a3d" stroke="#25303b" stroke-width="2.5"/><path d="M15 15q2-6 8-7" fill="none" stroke="#2a7a3a" stroke-width="3" stroke-linecap="round"/></svg>',
 book:'<svg viewBox="0 0 40 40"><path d="M6 8q7-3 14 1v25q-7-4-14-1z" fill="#5cc8f5" stroke="#25303b" stroke-width="2.6" stroke-linejoin="round"/><path d="M34 8q-7-3-14 1v25q7-4 14-1z" fill="#8fd14f" stroke="#25303b" stroke-width="2.6" stroke-linejoin="round"/></svg>',
 note:'<svg viewBox="0 0 40 40"><rect x="8" y="5" width="25" height="31" rx="4" fill="#ffd3e6" stroke="#25303b" stroke-width="2.6"/><path d="M13 14h15M13 20h15M13 26h9" stroke="#c42a6d" stroke-width="2.6" stroke-linecap="round"/></svg>',
 on:'<svg viewBox="0 0 40 40"><path d="M7 16h7l9-7v22l-9-7H7z" fill="#ffc928" stroke="#25303b" stroke-width="2.6" stroke-linejoin="round"/><path d="M28 14q4 6 0 12M32 10q7 10 0 20" fill="none" stroke="#25303b" stroke-width="2.6" stroke-linecap="round"/></svg>',
 off:'<svg viewBox="0 0 40 40"><path d="M7 16h7l9-7v22l-9-7H7z" fill="#d8d2c2" stroke="#25303b" stroke-width="2.6" stroke-linejoin="round"/><path d="M28 15l8 10M36 15l-8 10" stroke="#25303b" stroke-width="2.6" stroke-linecap="round"/></svg>',
 pen:'<svg viewBox="0 0 40 40"><path d="M8 32l3-9L27 7l6 6-16 16z" fill="#fff" stroke="#25303b" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 32l3-9 6 6z" fill="#25303b"/><path d="M24 10l6 6" stroke="#25303b" stroke-width="2.6"/></svg>',
 hs:'<svg viewBox="0 0 40 40"><text x="34" y="15" text-anchor="end" font-size="13" font-weight="800" fill="#25303b" font-family="sans-serif">24</text><text x="34" y="27" text-anchor="end" font-size="13" font-weight="800" fill="#25303b" font-family="sans-serif">+13</text><path d="M8 30h28" stroke="#25303b" stroke-width="2.6"/><rect x="17" y="32" width="8" height="6" rx="1.5" fill="#fff" stroke="#25303b" stroke-width="1.6"/><rect x="27" y="32" width="8" height="6" rx="1.5" fill="#fff" stroke="#25303b" stroke-width="1.6"/></svg>',
 clock:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#fff" stroke="#25303b" stroke-width="2.6"/><path d="M20 20V11M20 20l6 4" stroke="#25303b" stroke-width="2.6" stroke-linecap="round"/><path d="M20 20v-7" stroke="#d62828" stroke-width="3" stroke-linecap="round"/></svg>',
 ruler:'<svg viewBox="0 0 40 40"><rect x="4" y="14" width="32" height="12" rx="2" fill="#fff6c9" stroke="#25303b" stroke-width="2.4"/><path d="M10 14v5M16 14v8M22 14v5M28 14v8M34 14v5" stroke="#25303b" stroke-width="1.8"/><polygon points="6,36 14,30 22,36" fill="#8fd14f" stroke="#25303b" stroke-width="1.6"/><rect x="26" y="29" width="8" height="7" fill="#5cc8f5" stroke="#25303b" stroke-width="1.6"/></svg>',
 logo:'<svg viewBox="0 0 48 48"><path d="M30 30l12 12" stroke="#25303b" stroke-width="8" stroke-linecap="round"/><path d="M30 30l12 12" stroke="#ffc928" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="20" r="15" fill="#bfe9ff" stroke="#25303b" stroke-width="4"/><g fill="#ff8a3d"><ellipse cx="20" cy="24" rx="5" ry="4.4"/><circle cx="13.5" cy="18" r="2.4"/><circle cx="17.5" cy="13.6" r="2.4"/><circle cx="22.5" cy="13.6" r="2.4"/><circle cx="26.5" cy="18" r="2.4"/></g></svg>',
 badge:'<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="12" fill="#ffc928" stroke="#25303b" stroke-width="2.6"/><path d="M14 27l-3 11 9-5 9 5-3-11" fill="#e8473b" stroke="#25303b" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 10l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L13 15.2l5-.7z" fill="#fff"/></svg>',
 home:'<svg viewBox="0 0 40 40"><path d="M6 20L20 7l14 13v14H6z" fill="#8fd14f" stroke="#25303b" stroke-width="2.6" stroke-linejoin="round"/><rect x="16" y="22" width="8" height="12" fill="#fff" stroke="#25303b" stroke-width="2"/></svg>',
 lock:'<svg viewBox="0 0 40 40"><rect x="9" y="17" width="22" height="18" rx="4" fill="#b8c0c8" stroke="#25303b" stroke-width="2.6"/><path d="M14 17v-4a6 6 0 0112 0v4" fill="none" stroke="#25303b" stroke-width="2.6"/></svg>',
 check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5 9.5-10" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 stamp:'<svg viewBox="0 0 40 40"><g transform="rotate(-14 20 20)" fill="#e8473b"><ellipse cx="20" cy="25" rx="8" ry="7"/><circle cx="10" cy="16" r="3.8"/><circle cx="16" cy="10" r="3.8"/><circle cx="24" cy="10" r="3.8"/><circle cx="30" cy="16" r="3.8"/></g></svg>'};
const ITEMI={berry:'<circle cx="-4" cy="2" r="6" fill="#d6336c"/><circle cx="5" cy="-2" r="6" fill="#e5484d"/><path d="M0-8q2-5 6-6" stroke="#2a7a3a" stroke-width="2" fill="none"/>',flower:'<g fill="#ff8fc0"><circle cx="0" cy="-7" r="4.5"/><circle cx="7" cy="-2" r="4.5"/><circle cx="4" cy="6" r="4.5"/><circle cx="-4" cy="6" r="4.5"/><circle cx="-7" cy="-2" r="4.5"/></g><circle r="3.5" fill="#ffd23f"/>',star:'<path d="M0-10l2.9 6 6.6.9-4.8 4.6 1.2 6.5L0 5l-5.9 3 1.2-6.5-4.8-4.6 6.6-.9z" fill="#ffd23f" stroke="#c98f00"/>',fish:'<path d="M-9 0q7-8 14 0q-7 8-14 0z" fill="#59c8f5"/><path d="M5 0l6-5v10z" fill="#2a95c4"/><circle cx="-5" cy="-1.5" r="1.3" fill="#24323b"/>',cucumber:'<rect x="-10" y="-4" width="20" height="8" rx="4" fill="#3f9a4a"/><path d="M-6-1h12" stroke="#8fd14f" stroke-width="1.5"/>',shell:'<path d="M-9 4q9-14 18 0z" fill="#ffd9b0" stroke="#d6a070"/><path d="M0 4v-9M-5 4l2-8M5 4l-2-8" stroke="#d6a070"/>',acorn:'<ellipse cx="0" cy="3" rx="6" ry="7" fill="#a0692a"/><path d="M-7-2q7-4 14 0v-2q-7-5-14 0z" fill="#5a3a1a"/><path d="M0-6v-3" stroke="#5a3a1a" stroke-width="2"/>',snow:'<circle r="8" fill="#f2f6fb" stroke="#a9bccf"/><circle cx="-3" cy="-2" r="1.2" fill="#a9bccf"/><circle cx="3" cy="3" r="1.2" fill="#a9bccf"/>',moon:'<circle r="9" fill="#ffe27a"/><circle cx="4" cy="-3" r="8" fill="#fff4d6"/>'};
const itemSVG=k=>`<svg viewBox="-14 -14 28 28">${ITEMI[k]}</svg>`;
const hearts=n=>`<span class="hearts" aria-label="なつき<ruby>度<rt>ど</rt></ruby> ${n}">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<i class="${i<n?'on':''}">♥</i>`).join('')}</span>`;
const rareTag=r=>`<span class="rare r${r}">${'★'.repeat(r+1)} ${RAR[r]}</span>`;
const CK='<span class="ck"></span>';
const WD=['月','火','水','木','金','土','日'];

/* ===================== 画めんの 状たい ===================== */
let tab='go',B=null,over=null,careMsg='',zkF='all',bF='all',zkMode='uma',timer=null,adminOK=false,noteF='all';
const nameOf=id=>S.nick[id]||byId(id).n;

/* ===================== 3D の つなぎ ===================== */
let g3sig='',thumbReqs=new Set();
function want3D(){return window.GFX&&window.GFX.init&&S.q3d!=='off'}
function sync3D(){const el=document.querySelector('.over [data-g3]')||document.querySelector('main [data-g3]');if(!el){if(window.GFX&&window.GFX.unmount)window.GFX.unmount();g3sig='';return}
 const sig=el.dataset.g3;if(sig===g3sig&&window.GFX&&window.GFX.current()){if(window.GFX.attach)window.GFX.attach(el);return}g3sig=sig;if(!want3D())return;
 /* 画面を 先に 出してから、つぎの フレームで 3Dを 作る（タップの 反応を はやく） */
 if(!el.dataset.now){requestAnimationFrame(()=>{const e2=document.querySelector(`[data-g3="${sig}"]`);if(!e2||g3sig!==sig)return;e2.dataset.now=1;g3sig='';sync3D()});return}
 const kind=el.dataset.kind;try{
  if(kind==='strip'){window.GFX.mount('strip',el,{area:S.area,uma:B.qz||B.drill?null:B.uma,partner:byId(S.partner),look:lookOf(S.partner),level:Math.min(3,B.streak),progress:B.qz||B.drill?0:B.pts/need(B.uma),hide:B.hide||0})}
  else if(kind==='enc'){const o=over;window.GFX.mount('encounter',el,{area:S.area,uma:o.u,look:o.got?lookOf(o.u.id):0,escape:!o.got,hide:o.hide,onReveal:()=>{if(o.quiet)return;if(o.got){beep(o.u.a==='*'?'legend':'win');setTimeout(()=>cry(o.u.id),o.u.a==='*'?900:400)}else beep('esc')}})}
  else if(kind==='elem'){const e=EBY[el.dataset.sym];const cg=ecgOf(e);const mode=el.dataset.g3.split('|')[2]||'atom';window.GFX.mount('elem',el,{z:e[0],sym:e[1],k:cg.k,c:cg.c,g:cg.g,sh:ESH[e[0]-1],mass:EMASS[e[0]-1],nmax:ENUC,mode,dark:cg.k==='gas'||cg.k==='mystery'||mode==='atom'})}
  else if(kind==='viewer'){window.GFX.mount('viewer',el,{uma:byId(el.dataset.uma),look:+el.dataset.look||0,sil:el.dataset.sil==='1'})}
  else if(kind==='home'){window.GFX.mount('home',el,{uma:byId(S.partner),look:lookOf(S.partner),room:S.room||'room'})}
 }catch(e){console.warn('3D',e)}}
function fillThumbs(){if(!want3D())return;document.querySelectorAll('[data-thumb]').forEach(el=>{const id=el.dataset.thumb,look=+el.dataset.look||0,sil=el.dataset.sil==='1';const key=id+'|'+look+'|'+(sil?1:0);if(el.dataset.done===key)return;el.dataset.done=key;const u=byId(id);if(!u)return;const set=url=>{if(url&&el.isConnected&&el.dataset.done===key){el.style.setProperty('--th',`url(${url})`);el.classList.add('ok')}};
  /* きがえた すがたは その場で 作るので 少し かかる。できる までは ふつうの すがたを 見せて おく */
  if(look&&!sil){let got=false;window.GFX.thumb(u,{look:0}).then(url=>{if(!got)set(url)});window.GFX.thumb(u,{look}).then(url=>{got=true;set(url)})}else window.GFX.thumb(u,{look,sil}).then(set)});
 document.querySelectorAll('[data-athumb]').forEach(el=>{const a=el.dataset.athumb;if(el.dataset.done)return;el.dataset.done=1;window.GFX.areaThumb(a).then(url=>{if(url&&el.isConnected){el.style.backgroundImage=`url(${url})`;el.classList.add('ok')}})})}
/* 3Dの えがき先が 消えた とき：せっていは かえず、作りなおして もう一度 出す（gfx の 方で たて直す） */
window.addEventListener('gfx-lost',()=>{g3sig='';render()});

/* ===================== 画めん：たんけん（ホーム） ===================== */
function vDaily(){ensureDay();const t=dkey(),tn=dnum(t),now=new Date(),wd=(now.getDay()+6)%7,done=S.st.days.includes(t),rn=runNow();
 const cells=WD.map((w,i)=>{const dn=tn-wd+i,on=S.st.days.some(k=>dnum(k)===dn);return`<li class="${on?'on':''}${i===wd?' today':''}"><span class="dot">${on?IC.stamp:''}</span>${w}</li>`}).join('');
 const ms=S.ms.list,nd=ms.filter(m=>m.ok).length,bn=S.ms.bonus;
 const li=(m,ex='',tag='')=>`<li class="${ex}${m.ok?' done':''}"><span class="ck2">${m.ok?IC.check:''}</span><span>${tag}${mText(m)}</span><b class="cnt pop">${m.n}/${m.g}</b><span class="bar"><i style="width:${m.n/m.g*100}%"></i></span></li>`;
 const wk=S.wk,wl=wk?wk.list:[],wn=wl.filter(m=>m.ok).length,dleft=7-wd;
 return`<section class="card stc"><h2>まいにち スタンプ <span class="got${done?'':' no'}">${done?(rn>=2?`${rn}日 れんぞく！`:'きょうは ゲット！'):(rn>=1?`きょうで ${rn+1}日 れんぞく！`:'たんけん 1回で ゲット')}</span></h2><ol class="week">${cells}</ol></section>
 <section class="card msc"><h2>きょうの ミッション <span class="mc pop">${nd}/${ms.length}${S.ms.all?' クリア！':''}</span></h2><ul class="mis">${ms.map(m=>li(m)).join('')}${li(bn,'bonus','<small class="bl">ボーナス</small>')}</ul><p class="note mnote">1つ クリアで えさ +3。${ms.length}つ ぜんぶで さらに +5！</p></section>
 ${wl.length?`<section class="card wkc"><h2>今週の チャレンジ <span class="mc pop wk">${wn}/${wl.length}${wk.all?' クリア！':''}</span></h2><ul class="mis">${wl.map(m=>li(m,'wkm')).join('')}</ul><p class="note mnote">1つ クリアで えさ +8。ぜんぶで えさ +15と おみやげ！ ${dleft<=1?'きょうまで':`あと ${dleft}日`}（月曜日に 新しく なるよ）</p></section>`:''}`}
/* パートナーの ひとこと：できた！ノートの「あと 少し」を 教える */
function dkSay(){const kq=S.kq||{};const near=[1,2,3,4,5,6,7,8,9].filter(a=>dkLv(kq[a])===2);if(near.length&&R(0,1))return`九九の ${pick(near)}のだん、あと 少しで マスター！ ★★で ためして みよう`;const n=Object.values(S.kz||{}).filter(v=>v&3).length;if(n>=5&&R(0,1))return`読めた かん字が ${n}字に なったよ。「できた！ノート」を 見て みて！`;return''}
function vGo(){const p=byId(S.partner),h=heart(S.partner);ensureDay();const left=S.ms.list.filter(m=>!m.ok).length,ngAll=S.ng.length;
 const lines=['きょうは どこへ 行く？','いっしょに さがそう！','まだ 見たことない UMAに 会いたいな','★★★だと レアに 会えるかも！','きみと いると 楽しい！'];
 const say=homeMsg?homeMsg:S.esc&&S.esc.area===S.area&&!S.cap[S.esc.id]?`${AR(S.area).n}に この前 にげた UMAが いるよ！`:ngAll&&R(0,1)?`にがてノートに ${ngAll}もん。リベンジで なつき<ruby>度<rt>ど</rt></ruby>が 上がるよ！`:left&&R(0,2)?`きょうの ミッション あと ${left}こ！ いっしょに やろう`:dkSay()||(left?`きょうの ミッション あと ${left}こ！ いっしょに やろう`:lines[Math.min(4,h-1+(S.runs%2))]);
 const {r:rk,nx,tot}=rankOf();
 return`<div class="wrap homeGrid"><div class="side">
 <section class="hero"><div class="pet3d" data-g3="home|${S.partner}|${lookOf(S.partner)}|${S.room}" data-kind="home"><div class="pet2d" data-thumb="${p.id}" data-look="${lookOf(p.id)}"></div></div><div class="bubble"><span class="who">${esc(nameOf(p.id))}</span><p>${say}</p><small>${hearts(h)} Lv${plv(p.id)}</small></div></section>
 ${vDaily()}
 <section class="card rankc"><h2>たんけんたい ランク</h2><b class="pop">${rk[1]}</b><span class="nx">${nx?`つぎの「${nx[1]}」まで 正かい あと ${nx[0]-tot}もん`:'いちばん 上の ランク！'}</span></section>
 ${(()=>{const nb=nextBadges(2);if(!nb.length)return'';return`<section class="card nbc"><h2>もうすぐ もらえる バッジ</h2>${nb.map(({b,p})=>`<button class="nb" data-a="bdet" data-v="${b.id}"><span class="bi">${badgeSVG(b,false)}</span><span class="nbt"><b>${b.n}</b><small>${b.d}</small><span class="bp"><b style="width:${Math.round(p.r*100)}%"></b></span></span><i>あと ${p.g-p.c}</i></button>`).join('')}</section>`})()}
 ${(()=>{const st=dkStat(),g=dkGoals()[0];return`<section class="card dkc"><h2>できた！ノート${st.newN?`<span class="got">新しい しるし ${st.newN}こ！</span>`:''}</h2><button class="dkopen" data-a="dk" aria-label="できた！ノートを ひらく"><span class="dkm"><span><b class="pop">${st.danM}<small>/9</small></b><i>九九 マスター</i></span><span><b class="pop">${st.r1+st.r2}<small>/${KZ1.length+KZ2.length}</small></b><i>読めた かん字</i></span><span><b class="pop">${st.w1+st.w2}<small>/${KZ1.length+KZ2.length}</small></b><i>書けた かん字</i></span></span>${g?`<span class="dknx"><em>つぎの めあて</em>${g.t}</span>`:''}<span class="dkbt">ノートを ひらく ▶</span></button></section>`})()}
 </div><div class="mainCol">
 <section class="step" id="st-area"><h2><i class="pop">1</i>どこを たんけんする？</h2><div class="areas">${AREAS.map(a=>{const all=UMA.filter(u=>u.a===a.id),n=all.filter(u=>S.cap[u.id]).length;const escH=S.esc&&S.esc.area===a.id&&!S.cap[S.esc.id];return`<button class="opt area" data-a="area" data-v="${a.id}" aria-pressed="${S.area===a.id}"><div class="pic" data-athumb="${a.id}"></div>${escH?'<span class="escb">にげた UMA</span>':''}<div class="nm">${a.n}<small>${n===all.length?'コンプリート！':`見つけた ${n}/${all.length}`}</small><span class="abar"><b style="width:${Math.round(n/all.length*100)}%"></b></span></div></button>`}).join('')}</div></section>
 <section class="step" id="st-subj"><h2><i class="pop">2</i>何で しょうぶ？</h2><div class="subs">${SUBJ.map(s=>{const ng=S.ng.filter(x=>x.s===s.id).length;const hsLeft=false,bonusHit=[...S.ms.list,S.ms.bonus].some(m=>!m.ok&&((m.k==='hissan'&&s.id==='hissan')||(m.k==='subj'&&m.v===s.id)));const dl=dcLeftSubj(s.id);const rq0=reqSync();return`<button class="opt sub ${dl?'':'used'}" data-a="subj" data-v="${s.id}" aria-pressed="${S.subj===s.id}">${ng?`<span class="pkn pop" aria-label="にがて ${ng}こ">${ng}</span>`:''}${!rq0.done&&rq0.subj===s.id?`<span class="reqm pop">おねがい</span>`:favOf(S.partner)===s.id?`<span class="favm pop">♥ すき</span>`:''}<span class="ic pop" style="background:${s.c}">${IC[s.ic]||s.ic}</span><span><b>${s.n}</b><small>${s.g}・はかせ Lv${lvOf(s.id)}</small><span class="dcl ${dl?'':'zero'}">${dl?`きょう あと ${dl}回`:'きょうは おわり'}</span><span class="lvb"><b style="width:${Math.round(lvFrac(s.id)*100)}%"></b></span>${hsLeft||bonusHit?'<span class="flag">ミッション</span>':''}</span></button>`}).join('')}</div>
 ${S.subj==='kuku'&&S.diff===0?`<p class="note">九九 ★は 1の だんから じゅんばんに 9もん 出るよ。つぎは <b>${kukuNext()}</b> から！</p>`:''}
 ${S.subj==='umaq'?'<p class="note qz">UMAクイズは <b>あそびモード</b>。もらえる ポイント・えさ・けいけんちは ほんの 少しだけ。UMAを つかまえたり そだてたり したい ときは、べんきょうの もんだいに ちょうせん しよう！</p>':''}
 <p class="note"><span class="pk">ピンクの 数字</span>は にがてノート。もう一ど 出てきたら リベンジの チャンス！</p></section>
 <section class="step" id="st-diff"><h2><i class="pop">3</i>むずかしさ</h2><div class="diffs">${DIFF.map((x,i)=>{const dl=dcLeft(S.subj,i);return`<button class="opt dif d${i} ${dl?'':'used'}" data-a="diff" data-v="${i}" aria-pressed="${S.diff===i}">${i===3?'<span class="dtag pop">でんせつ チャンス</span>':''}<span class="st">${x.s}</span><b>${x.n.replace('スーパー','スーパー<wbr>')}</b><small class="dd">${x.d}</small><span class="dchips"><i class="dch f">えさ ×${x.rw.c}</i><i class="dch r">レア ${x.odds[2]}%</i></span><span class="dcl ${dl?'':'zero'}">${dl?`あと ${dl}回`:'きょうは おわり'}</span></button>`}).join('')}</div><p class="note">むずかしい ほど えさが たくさん もらえるよ。1日に ちょうせん できるのは、きょうか ごとに ★ 2回・★★ 3回・★★★ 4回・★★★★ 5回まで。いろいろな きょうかに ちょうせん しよう！</p>${S.subj==='kaki'?`<p class="note">かきとり：★ お手本を 見ながら ／ ★★ お手本 なし ／ ★★★ お手本 なしで 書きじゅんも 見る ／ ★★★★ 画数の 多い 字を、お手本 なし・書きじゅんも 見る</p>`:''}${(()=>{const e=S.esc&&S.esc.area===S.area&&!S.cap[S.esc.id]&&byId(S.esc.id);if(!e)return'';const mx=5*(DIFF[S.diff].p+pBonus())+30+effOf().start,nd=e.r>=2?2:1;return mx<need(e)&&S.diff<nd?`<p class="note" style="color:var(--pink2)">にげた UMAは つかまえるのに ${need(e)}pt いるよ。${DIFF[nd].s} に すると つかまえやすい！</p>`:''})()}</section>
 ${(()=>{const dl=dcLeft(S.subj,S.diff);return dl?`<button class="go pop" data-a="start">たんけんに 出ぱつ！<small>${AR(S.area).n} ・ ${SUB(S.subj).n} ・ ${DIFF[S.diff].s} ・ きょう あと ${dl}回</small></button>`:`<button class="go pop off" data-a="start">きょうの ${SUB(S.subj).n} ${DIFF[S.diff].s} は おわり<small>ほかの きょうかや むずかしさを えらんでね</small></button>`})()}
 <div class="gobar" id="gobar"><div class="gsel"><button class="gj" data-a="jump" data-v="st-area" aria-label="エリアを えらぶ ところへ">${AR(S.area).n}</button><button class="gj" data-a="jump" data-v="st-subj" aria-label="きょうかを えらぶ ところへ">${SUB(S.subj).n}</button><button class="gj st" data-a="jump" data-v="st-diff" aria-label="むずかしさを えらぶ ところへ">${DIFF[S.diff].s}</button></div>${dcLeft(S.subj,S.diff)?`<button class="go pop" data-a="start">出ぱつ！ ▶</button>`:`<button class="go pop off" data-a="start">きょうは おわり</button>`}</div>
 </div></div>`}

/* ===================== 画めん：たんけん中 ===================== */
function vHs(q){const h=B.h,n=q.n,A=String(q.a).padStart(n,' '),Bs=String(q.b).padStart(n,' ');const cur=(r,c)=>h.cur.r===r&&h.cur.c===c&&!B.fb?' cur':'';
 let g=`<span class="op"></span>`+Array.from({length:n},(_,i)=>`<button class="memo${cur('m',i)}" data-a="hc" data-r="m" data-c="${i}" aria-label="メモ">${h.memo[i]}</button>`).join('');
 g+=`<span class="op"></span>`+[...A].map((c,i)=>c===' '?'<span></span>':`<button class="dg${h.st[i]?' st':''}" data-a="hst" data-c="${i}">${c}</button>`).join('');
 g+=`<span class="op">${q.add?'＋':'−'}</span>`+[...Bs].map(c=>`<span>${c===' '?'':c}</span>`).join('');
 g+=`<div class="ln"></div><span class="op"></span>`+Array.from({length:n},(_,i)=>`<button class="ans${cur('a',i)}" data-a="hc" data-r="a" data-c="${i}" aria-label="答え">${h.ans[i]}</button>`).join('');
 if(S.inp==='pen')return`<div class="hswrap pen"><div class="hs pop pen" style="grid-template-columns:auto repeat(${n},auto);--n:${n}">${g}</div><canvas id="hc"></canvas></div><p class="hhelp">答えの <b>はこの 中に、ペンで そのまま 数字を 書こう</b>。書きなおす ときは 上から もう一ど 書けば OK。くり上がり・くり下がりの メモは、はこの まわりに すきに 書けるよ。</p>`;
 return`<div class="hs pop" style="grid-template-columns:auto repeat(${n},auto)">${g}</div><p class="hhelp">答えは <b>右の はこ（一のくらい）</b>から 入れよう。<b>左の はこ</b>を タップすれば 左から 入れても OK。てんせんの はこは メモに つかえるよ。上の 数字を タップすると、くり下がりの しるしが つくよ。</p>`}
function vNpad(q,lab){return`<div class="npad"><div class="nrow"><span class="nread" id="nread">${B.n.read==null?(lab?'下の わくに 答えの 数字を 書いてね。書けたら「答える」':'ここに 数字を 書いてね（2けた・3けたは ならべて 書いて OK）。書けたら「答える」'):`「${B.n.read}」かな？`}</span><button class="sbtn" data-a="nundo">1本 もどす</button><button class="sbtn" data-a="nclr">けす</button></div><div class="ncv">${lab?'<b class="nlab pop">答えは ここに 書く</b>':''}<canvas id="nc"></canvas></div><div class="nbtns"><button class="sbtn" data-a="ndel">1文字 けす</button><button class="sbtn ok pop" data-a="nok">この 数字で</button><button class="sbtn go2 pop" data-a="ok">答える</button><button class="sbtn tog" data-a="nkey">⌨ キーで 答える</button></div></div>`}
/* よこむきで 2れつに なる 画面か（CSSの 区切りと 同じ） */
const LANDQ=window.matchMedia('(orientation:landscape) and (min-width:900px)');
function vBattle(){const q=B.qs[B.i],u=B.uma,nd=B.qz||B.drill?1:need(u),max=Math.max(nd*1.35,B.pts+10);let body,ans='';
 /* 文しょうだい（数を 答える もの）：ペンで 自ゆうに 書ける 計算スペース。
    よこむき＝左の れつ（ゲージの 下）／たてむき＝もんだいの すぐ 下。同じ もんだいの 間は 書いた ものが のこる */
 const kpOn=q.type==='num'&&!!(q.m&&q.m.op==='wp'),land=LANDQ.matches;
 const kp=kpOn?`<div class="kpad" data-q="${B.t0}.${B.i}"><div class="kph"><b class="pop">計算スペース</b><span>ペンで 計算や 図を 書いて いいよ</span><button class="sbtn" data-a="kundo">1本 もどす</button><button class="sbtn" data-a="kclr">ぜんぶ けす</button></div><div class="kcv"><canvas id="kc"></canvas></div></div>`:'';
 const keys=`<div class="keys pop">${[7,8,9,4,5,6,1,2,3].map(n=>`<button data-a="k" data-v="${n}">${n}</button>`).join('')}<button class="del" data-a="del">けす</button><button data-a="k" data-v="0">0</button><button class="ok" data-a="ok">答える</button><button class="tog" data-a="npen">✎ ペンで 書いて 答える</button></div>`;
 const pad=S.inp==='pen'?vNpad(q,kpOn):keys;
 if(q.type==='hs'){body=vHs(q);ans=S.inp==='pen'?`<div class="nbtns hsb"><button class="sbtn" data-a="hundo">1つ もどす</button><button class="sbtn" data-a="hclr">ぜんぶ けす</button><button class="sbtn go2 pop" data-a="ok">答える</button><button class="sbtn tog" data-a="nkey">⌨ キーで 答える</button></div>`:keys}
 else if(q.type==='num'){body=(q.fig&&pad!==keys?q.fig:'')+q.html;ans=pad;
  /* 文しょうだい ★：まず「なに算で もとめるか」を えらぶ → しきが 出る → 計算する */
  if(q.pre){if(!B.pre&&!B.fb){const X=B.preX||[];body=`<div class="prewait">${q.html}</div><p class="preq pop">まず、なに算で もとめるか えらぼう</p>`;ans=`<div class="chs c3 prech">${[['+','たし算','＋'],['-','ひき算','−'],['x','かけ算','×']].map(([v,t,s])=>`<button class="pop ${X.includes(v)?'gone':''}" data-a="pre" data-v="${v}" ${X.includes(v)?'disabled':''}><i>${s}</i>${t}</button>`).join('')}</div>`}
   else body=q.html.replace('<div class="big pop">',`<p class="preok pop">しき：${q.pre.e} ＝ ？</p><div class="big pop">`)}}
 else if(q.type==='wr'){const n=q.n;body=`${q.html}<div class="wrow"><div class="wbox"><canvas id="wc"></canvas></div><div class="wside">${S.diff===0?`<span>お手本</span><b class="wsample kl">${q.ch}</b>`:''}${S.diff<2?`<span>ぜんぶで</span><b>${n}かく</b>`:''}<span>今</span><b><span id="wcount">${B.w.strokes.length}</span>かく</b></div></div><p class="hhelp" id="whint" aria-live="polite"></p>`;
  ans=`<div class="wtools"><button data-a="wundo">もどす</button><button data-a="wclr">ぜんぶ けす</button><button data-a="word" ${S.diff>=2&&!B.thk?'disabled':''}>書きじゅん</button><button class="ok pop" data-a="wok">できた！</button></div>`}
 else{body=q.html+(B.hintLeft>0&&!B.fb?`<button class="hintb" data-a="hint">わざ：まちがいを けす（のこり ${B.hintLeft}）</button>`:'');ans=`<div class="chs ${q.c1?'c1':''} ${q.c3?'c3 ex3':''} ${q.sm?'lng':''} ${q.ch.length===3&&!q.c1&&!q.svg&&q.ch.every(c=>String(c).replace(/<[^>]+>/g,'').length<=4)?'c3':''} ${q.kl?'kl':''} ${q.svg?'svg':''} ${!q.chh&&!q.svg&&q.ch.every(c=>String(c).replace(/<[^>]+>/g,'').length<=5)?'big':''}">${q.ch.map(c=>`<button data-a="ch" data-v="${esc(c)}" class="${q.kl?'kl':'pop'} ${B.fb&&c===q.ans?'right':B.fb&&c===B.chosen?'wrong':B.fb?'dim':B.rm.includes(c)?'gone':''}" ${!B.fb&&B.rm.includes(c)?'disabled':''}>${q.svg?shapeSVG(c):q.chh&&q.chh[c]?q.chh[c]:esc(c)}</button>`).join('')}</div>`}
 if(B.fb==='x')ans=`<button class="nextb pop" data-a="next">${B.i<B.qs.length-1?'つぎの もんだいへ ▶':'けっかを 見る ▶'}</button>`;
 const fb=B.fb?`<div class="praise pop ${B.fb}" ${B.fb==='o'?'data-a="next" role="button"':''}>${B.praise}${B.fb==='o'?'<small class="tapnext">タップで つぎへ ▶</small>':''}</div>`:'';
 const tipb=!B.fb?(B.tip?`<div class="tipbox"><b>かんがえかた</b>${B.tip}</div>`:`<button class="thinkb" data-a="think">かんがえかた ヒント${B.E.wise?'':'（点は 半分に なるよ）'}</button>`):'';
 const ex=B.fb==='x'?explainOf(q):'';
 const fix=B.fb==='x'?`<div class="fix">${B.msg?B.msg+'<br>':''}答えは <b class="${q.kl||q.type==='wr'?'kl':''}">${q.svg?SHN[q.show]||q.show:q.show}</b>${ex?`<div class="kai"><i class="pop">かいせつ</i>${ex}</div>`:''}<small>${q.rv?'また こんど リベンジしよう！':'にがてノートに 入れたよ。あとで また 出るから とりかえそう！'}</small></div>`:B.fb==='o'&&(B.msg||q.tip)?`<div class="fix ok">${B.msg||q.tip}</div>`:'';
 const sayBtn=canSpeak()?`<button class="say" data-a="say" aria-label="読み上げ">🔈 よむ</button>`:'';
 return`<div class="bL"><div class="scene${q.type==='wr'?' wq':''}" data-g3="strip|${S.area}|${B.qz||B.drill?'':u.id}" data-kind="strip"><div class="qnum${B.qs.length>5?' q9':''}">${B.qs.map((_,i)=>`<span class="${i<B.res.length?(B.res[i]?'ok':'ng'):i===B.i?'now':''}">${i+1}</span>`).join('')}</div><div class="tag">${B.rvMode?'<b style="color:#ff9ad0">リベンジ</b>・':''}${AR(S.area).n}・<span style="color:var(--gold)">${DIFF[S.diff].s}</span></div>${B.cheer?`<div class="cheer">${B.cheer}</div>`:''}${B.fb==='o'?`<div class="plus pop">+${B.last}</div>`:''}</div>
 ${B.drill?`<div class="gauge qzg"><div class="grow"><span>いっしょに とっくん（${SUB(S.subj).n}）</span><span style="color:var(--sky3)">正かい ${B.res.filter(Boolean).length}/${B.qs.length}</span></div><p class="note" style="margin:2px 0 0">正かいした ぶんだけ ${nameOf(S.partner)}の ステータスが 上がるよ</p></div>`:B.qz?`<div class="gauge qzg"><div class="grow"><span>UMAクイズ（あそびモード）</span><span style="color:#7a4ad0">+${B.pts}pt</span></div><p class="note" style="margin:2px 0 0">あそびなので ポイントは 少しだけ。UMAは つかまらないよ</p></div>`:`<div class="gauge${q.type==='wr'?' wq':''}"><div class="grow"><span>つかまえ ゲージ <b class="pop" style="color:var(--lime3)">${B.pts}</b>pt</span><span style="color:var(--org3)">目ひょう ${nd}pt</span></div><div class="gbar"><b style="width:${Math.min(100,B.pts/max*100)}%"></b><i style="left:${nd/max*100}%"></i></div><div class="grow"><span style="color:var(--mute)">${B.streak>=2?`${B.streak}れんぞく中！`:'れんぞく 正かいで ボーナス'}</span><span style="color:var(--mute)">${B.pts>=nd?'つかまえられる！':`あと ${nd-B.pts}pt`}</span></div></div>`}
 ${kp&&land?kp:''}</div><div class="bR${ans===keys?' kcol':''}${kp?(land?' wkl':' wk'+(S.inp==='pen'?' pn':'')):''}">${q.fig&&ans===keys?`<div class="card rcard">${q.fig}</div>`:''}<div class="card qcard" style="--qc:${SUB(S.subj).c}"><div class="qh"><span class="qno">もんだい ${B.i+1}/${B.qs.length}</span>${q.rv?'<span class="rvb">リベンジ +5pt</span>':''}${sayBtn}${B.fb?`<span class="mark ${B.fb}">${B.fb==='o'?'○':'×'}</span>`:''}</div>${q.ask?`<div class="ask">${q.ask}</div>`:''}${body}${tipb}${fb}${fix}</div>${kp&&!land&&B.fb!=='x'?kp:''}${ans}${kp&&!land&&B.fb==='x'?kp:''}</div>`}

/* ===================== 画めん：そだてる ===================== */
function vCare(){ensureDay();const id=S.partner,u=byId(id),h=heart(id),f=S.f[id]||0,lv=lookOf(id),pl=plv(id),[x0,x1]=pxRange(pl),xp=S.px[id]||0;
 const nextT=h<MAXH?TH[h]:null,prevT=TH[h-1],nm=nameOf(id),fedToday=S.fed[id]===dkey(),pats=S.pat.d===dkey()?S.pat.n:0;
 const mood=moodOf(id);const rq=reqSync();const fav=favOf(id);const dl=drillLeft();
 const say=careMsg||(!fedToday?pick(['おなか すいたな…','なにか 食べたいな',`${ITN[u.it]}が 大すきなんだ`]):!rq.done?`きょうは「${SUB(rq.subj).n}」の たんけんに 行きたいな！`:dl>0?pick(['いっしょに とっくん しよう！',`${SUB(fav).n}が だいすき！`]):pick([`${nm}は きょうも 元気！`,'いっしょに たんけん 行こう！',`Lv${pl} に なったよ。もっと つよく なりたい！`,'なでて くれると うれしいな']));
 const inv=Object.keys(ITN).filter(k=>(S.items[k]||0)>0);
 const rooms=ROOMS.map(([k,n,need])=>{const ok=k==='castle'?Object.keys(S.cap).some(x=>heart(x)>=MAXH):Object.keys(S.cap).length>=need;return`<button class="${S.room===k?'on':''}" data-a="room" data-v="${k}" ${ok?'':'disabled'}>${ok?n:`？ <small>${k==='castle'?'なつき<ruby>度<rt>ど</rt></ruby>10':'図かん'+need}</small>`}</button>`}).join('');
 return`<div class="wrap careGrid"><div class="cjump" aria-label="この ページの 中を いどう"><button class="jmp" data-a="jump" data-v="c-drill">とっくん</button><button class="jmp" data-a="jump" data-v="c-waza">わざ</button><button class="jmp" data-a="jump" data-v="c-room">おへや・すがた</button><button class="jmp" data-a="jump" data-v="c-mate">パートナーを かえる</button></div><div class="gL"><div class="home3d" data-g3="home|${id}|${lv}|${S.room}" data-kind="home"><div class="pet2d" data-thumb="${id}" data-look="${lv}"></div><div class="lvtag">${hearts(h)}<span>${LOOK[lv]}</span></div><span class="mood" style="background:${mood[1]}">${mood[2]} ${mood[0]}</span><div class="say">${say}</div><button class="patb pop" data-a="pat">なでる</button></div>
 <div class="nbox"><div class="grow"><span class="pop" style="font-size:20px">${esc(nm)}${S.nick[id]?` <small style="color:var(--mute);font-size:13px">${u.n}</small>`:''}</span>${rareTag(u.r)}</div>
 <div class="grow"><span>なつき<ruby>度<rt>ど</rt></ruby> ${h}/${MAXH}</span><span style="color:var(--pink2)">${h<MAXH?`あと ${nextT-f}で ${USL.includes(h+1)?'わざと ':''}新しい すがた！`:'なつき<ruby>度<rt>ど</rt></ruby> マックス！'}</span></div><div class="xp"><b style="width:${h<MAXH?(f-prevT)/(nextT-prevT)*100:100}%"></b></div>
 <div class="grow" style="margin-top:4px"><span class="pop" style="color:var(--sky3)">Lv ${pl}</span><span style="color:var(--mute)">${pl<MAXLV?`つぎの Lvまで ${x1-xp}`:'Lv マックス！'}</span></div><div class="xp lvx"><b style="width:${pl<MAXLV?(xp-x0)/(x1-x0)*100:100}%"></b></div></div>
 ${(()=>{const cost=feedCost(id),left=feedLeft(id),times=Math.floor(left/cost);return`<div class="btns2 pop"><button data-a="feed" data-v="1" ${S.food<cost||left<cost?'disabled':''}>${IC.food}えさ ${cost}こ</button><button class="b2" data-a="feed" data-v="n" ${S.food<cost||left<cost?'disabled':''}>${IC.food}まとめて</button></div><p class="note" style="margin-top:-4px">${times>0?`いまは えさ ${cost}こで ${h>=MAXH?'Lvの けいけん 1つ分':'なつき<ruby>度<rt>ど</rt></ruby>の ハート1つ分'}。きょうは あと ${times}回 食べられるよ（大きく なるほど たくさん 食べるよ）`:'きょうは おなか いっぱい。あしたも 食べさせてね'}</p>`})()}
 <section class="stats"><h3 class="pop">${esc(nm)}の ステータス <small>べんきょうで そだつ！</small></h3>${STN.map(([k,n,ic,c,d])=>{const v=statOf(id,k),lv=statLv(v),nx=lv<10?lv*10:STMAX;return`<div class="strow"><span class="sti" style="background:${c}">${ic}</span><div class="stb"><div class="sth"><b>${n} Lv${lv}</b><small>${lv<10?`つぎまで あと ${nx-v}`:'マックス！'}</small></div><div class="xp"><b style="width:${lv<10?((v-(lv-1)*10)/10*100):100}%;background:${c}"></b></div><small class="std">${d}</small></div></div>`}).join('')}</section>
 <section class="req ${rq.done?'done':''}"><h3 class="pop">きょうの おねがい</h3>${rq.done?`<p>✅ 「${SUB(rq.subj).n}」の たんけん、ありがとう！ また あした おねがいするね。</p>`:`<p>「<b>${SUB(rq.subj).n}</b>」の たんけんに つれて行って！（3もん いじょう 正かい）<br><small>ごほうび：${ITN[u.it]}（大すき）・なつき<ruby>度<rt>ど</rt></ruby> +1・げんき +3</small></p><button class="sub small" data-a="goSubj" data-v="${rq.subj}">${SUB(rq.subj).n}の たんけんへ ▶</button>`}</section>
 <section class="drill" id="c-drill"><h3 class="pop">いっしょに とっくん <small>きょう あと ${dl}回</small></h3><p class="note">UMAは 出ない みじかい れんしゅう（5もん）。正かいした ぶんだけ ステータスと えさが もらえて、4もん いじょう 正かいで なつき<ruby>度<rt>ど</rt></ruby> +1。<b>すきな きょうか（${SUB(fav).n}）</b>なら さらに ボーナス！ たんけんの 1日の 回数には 入らないよ。</p><div class="drills">${SUBJ.filter(x=>x.id!=='umaq').map(x=>`<button class="dr ${x.id===fav?'fav':''}" data-a="drill" data-v="${x.id}" ${dl?'':'disabled'} style="--c:${x.c}"><span class="ic pop" style="background:${x.c}">${IC[x.ic]||x.ic}</span><b>${x.n}</b>${x.id===fav?'<i>♥ すき</i>':''}</button>`).join('')}</div></section>
 <section class="diary"><h3 class="pop">そだてノート <small>この 1週間</small></h3><div class="days">${(()=>{const out=[];const now=new Date();const dk=t=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;for(let i=6;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);const key=dk(d);const L=(S.rl||[]).filter(r=>dk(new Date(r.t))===key);const cor=L.reduce((a,r)=>a+(r.c||0),0),subs=[...new Set(L.map(r=>r.s))];out.push(`<div class="day ${L.length?'on':''} ${i===0?'today':''}"><b>${'日月火水木金土'[d.getDay()]}</b><span class="n">${L.length?`${L.length}回`:'−'}</span><span class="c">${L.length?`${cor}もん`:''}</span><span class="ics">${subs.slice(0,5).map(sj=>{const x=SUB(sj);return x?`<i style="background:${x.c}" title="${x.n}"></i>`:''}).join('')}</span></div>`)}return out.join('')})()}</div></section>
 <div class="items"><b class="pop">おみやげ</b>${inv.length?inv.map(k=>`<button data-a="give" data-v="${k}" class="${k===u.it?'fav':''}">${itemSVG(k)}<span>${ITN[k]}</span><small>×${S.items[k]}</small>${k===u.it?'<i>大すき</i>':''}</button>`).join(''):'<span class="note">たんけんで おみやげが 手に 入るよ</span>'}</div>
 <p class="note">${UMA.length}しゅるいの UMAが いるよ。「なでる」か UMAを タッチすると なでられるよ（1日 3回 なつき<ruby>度<rt>ど</rt></ruby> +1・きょう ${pats}/3）。すきな おみやげを あげると、なつき<ruby>度<rt>ど</rt></ruby>と Lvが ぐんと 上がる！</p></div><div class="gR">
 <section class="card csec" id="c-waza"><h2 class="pop">${esc(nm)}だけの わざ</h2><div class="skills us">${uskOf(id).map(([n,k],i)=>`<div class="${h>=USL[i]?'on':''}"><b>♥${USL[i]}</b><span><b class="pop">${h>=USL[i]?n:'？？？'}</b><small>${k==='home'?`${AR(u.a).n}で 正かいごとに +5pt`:EFD[k]}</small></span></div>`).join('')}</div><p class="note">なつき<ruby>度<rt>ど</rt></ruby>を 3・6・9に すると、${esc(nm)}だけの わざを おぼえるよ。パートナーを たんけんに つれて行くと、なつき<ruby>度<rt>ど</rt></ruby>と Lvが 上がるよ（どちらも さいだい 10）。</p></section>
 <section class="card csec"><h2 class="pop">Lvで おぼえる わざ</h2><div class="skills">${SK.map(([l,n,d])=>`<div class="${pl>=l?'on':''}"><b>Lv${l}</b><span><b class="pop">${pl>=l?n:'？？？'}</b><small>${d}</small></span></div>`).join('')}</div></section>
 <section class="card csec" id="c-room"><h2 class="pop">おへや</h2><div class="rooms">${rooms}</div></section>
 <section class="card csec"><h2 class="pop">すがた アルバム</h2><div class="album">${LOOK.map((n,i)=>i<h?`<button class="${i===lv?'on':''}" data-a="look" data-v="${i}"><span class="th" data-thumb="${id}" data-look="${i}"></span>${n}</button>`:`<button class="lock" disabled><span class="q pop">?</span>♥${i+1}</button>`).join('')}</div></section>
 <section class="card csec"><h2 class="pop">名前を つける</h2><div class="nick"><input id="nick" maxlength="8" placeholder="${u.n}" value="${esc(S.nick[id]||'')}" autocomplete="off"><button class="sub" data-a="nick">けってい</button></div></section>
 <section class="card csec" id="c-mate"><h2 class="pop">パートナーを えらぶ</h2><div class="mates">${UMA.filter(m=>S.cap[m.id]).sort((a,b)=>plv(b.id)-plv(a.id)||heart(b.id)-heart(a.id)).map(m=>`<button class="${m.id===id?'on':''}" data-a="mate" data-v="${m.id}"><span class="th" data-thumb="${m.id}" data-look="${lookOf(m.id)}"></span><span class="mlv">Lv${plv(m.id)}</span>${hearts(heart(m.id))}<small>${esc(nameOf(m.id))}</small></button>`).join('')}</div></section></div></div>`}

/* ===================== 画めん：図かん ===================== */
/* げんそひょう（周期表） */
const ELPOS=(()=>{const pos={};const P=(z,r,c)=>pos[z]=[r,c];P(1,1,1);P(2,1,18);P(3,2,1);P(4,2,2);for(let z=5;z<=10;z++)P(z,2,z+8);P(11,3,1);P(12,3,2);for(let z=13;z<=18;z++)P(z,3,z);for(let z=19;z<=36;z++)P(z,4,z-18);for(let z=37;z<=54;z++)P(z,5,z-36);P(55,6,1);P(56,6,2);for(let z=72;z<=86;z++)P(z,6,z-68);P(87,7,1);P(88,7,2);for(let z=104;z<=118;z++)P(z,7,z-100);for(let z=57;z<=71;z++)P(z,9,z-54);for(let z=89;z<=103;z++)P(z,10,z-86);return pos})();
/* げんその しゃしん（スプライト 12れつ×10だん）。しゃしんの ない げんそは 原子の マーク */
/* 文の 中の 元素名に ふりがなを つける（長い 名前から） */
const ERBN=ELEM.filter(e=>e[3]).sort((a,b)=>b[2].length-a[2].length);
/* 1回の 置きかえで すませる（長い 名前を 先に 見る）。置きかえた あとの 文字を もう 1度 置きかえない（白金の 中の 金 など） */
const ERBMAP={};ERBN.forEach(e=>ERBMAP[e[2]]=e[3]);const ERBRE=ERBN.length?new RegExp(ERBN.map(e=>e[2].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'):null;
function erbT(t){if(!t)return'';return ERBRE?t.replace(ERBRE,m=>`<ruby>${m}<rt>${ERBMAP[m]}</rt></ruby>`):t}
function ephPos(z){const i=z-1;return`background-position:${(i%12)*100/11}% ${Math.floor(i/12)*100/9}%`}
function eph(z,cls=''){return`<span class="ph ${cls}" style="${ephPos(z)}"></span>`}
function vElem(){const got=ELEM.filter(e=>S.el[e[1]]).length;const cells=ELEM.map(e=>{const[r,c]=ELPOS[e[0]];const on=!!S.el[e[1]];return`<button class="ec ${on?'on':''}" style="grid-row:${r};grid-column:${c};--cc:${ECAT[e[4]][1]}" data-a="edet" data-v="${e[1]}" aria-label="${e[2]}">${eph(e[0])}<i>${e[0]}</i><b>${e[1]}</b></button>`}).join('');
 const legend=Object.entries(ECAT).map(([k,v])=>`<span class="el-lg"><i style="background:${v[1]}"></i>${v[0]}</span>`).join('');
 return`<div class="wrap"><div class="zh"><h2 class="pop">げんそ ずかん</h2><b class="pop" style="font-size:24px;color:var(--sky3)">${got} <span style="font-size:15px;color:var(--mute)">/ ${ELEM.length}</span></b></div><div class="zbar"><b style="width:${got/ELEM.length*100}%;background:#2a95c4"></b></div>
 <div class="tabs"><button class="tab" data-a="zkm" data-v="uma">UMA 図かん</button><button class="tab" data-a="zkm" data-v="elem" aria-pressed="true">げんそ ずかん</button></div>
 <p class="lead">せかいの すべての ものは、118しゅるいの「げんそ」が あつまって できているよ。タップすると、しゃしんや CGで どんな ものか 見られる。「げんそ」の たんけんで 正かいすると カードに 色が つくよ。</p>
 <div class="elwrap"><div class="elgrid">${cells}<span class="el-note" style="grid-row:8;grid-column:3/19">↓ 57〜71（ランタノイド）と 89〜103（アクチノイド）は 下に ならべて あるよ</span></div></div>
 <div class="el-legend">${legend}</div></div>`}
function vZk(){if(zkMode==='elem')return vElem();const n=UMA.filter(u=>S.cap[u.id]).length;const rs=[0,1,2,3].map(r=>{const a=UMA.filter(u=>u.r===r);return`<span class="rare r${r}">${RAR[r]} ${a.filter(u=>S.cap[u.id]).length}/${a.length}</span>`}).join(' ');
 const list=UMA.filter(u=>zkF==='all'||u.a===zkF).sort((a,b)=>a.no-b.no);
 return`<div class="wrap"><div class="zh"><h2 class="pop">UMA 図かん</h2><b class="pop" style="font-size:24px;color:var(--lime3)">${n} <span style="font-size:15px;color:var(--mute)">/ ${UMA.length}</span></b></div><div class="zbar"><b style="width:${n/UMA.length*100}%"></b></div><div class="tabs"><button class="tab" data-a="zkm" data-v="uma" aria-pressed="true">UMA 図かん</button><button class="tab" data-a="zkm" data-v="elem">げんそ ずかん <small>${ELEM.filter(e=>S.el[e[1]]).length}/${ELEM.length}</small></button></div><div class="rares">${rs}</div>
 <p class="note">つかまえた UMAを タッチすると、3Dで くるくる 回して 見られるよ。くわしい ひみつも 読めるよ。UMAには 1ぴきずつ 図かんの 番ごう（No.）が ついて いるよ。</p>
 <div class="tabs">${[['all','ぜんぶ'],...AREAS.map(a=>[a.id,a.n]),['*','でんせつ']].map(([k,nm])=>{const L=k==='all'?UMA:UMA.filter(u=>u.a===k);return`<button class="tab" data-a="zkf" data-v="${k}" aria-pressed="${zkF===k}">${nm} <small>${L.filter(u=>S.cap[u.id]).length}/${L.length}</small></button>`}).join('')}</div>
 <div class="zg">${list.map(u=>{const g=S.cap[u.id];return`<button class="zc b${u.r}${g?'':' lock'}" data-a="det" data-v="${u.id}"><i class="zno">${ZNO(u)}</i><div class="art" data-thumb="${u.id}" data-look="${g?lookOf(u.id):0}" data-sil="${g?0:1}"></div><b>${g?esc(nameOf(u.id)):'？？？'}</b><div class="rs">${'★'.repeat(u.r+1)} ${RAR[u.r]}</div>${g?hearts(heart(u.id)):`<small class="note">${u.a==='*'?'★★★から':AR(u.a).n.replace('みずうみと ','')}</small>`}</button>`}).join('')}</div></div>`}

/* ===================== 画めん：にがてノート ===================== */
function vNote(){const tot=S.ng.length;const subs=SUBJ.filter(s=>S.ng.some(n=>n.s===s.id));
 return`<div class="wrap"><div class="zh"><h2 class="pop">にがてノート</h2><b class="pop" style="font-size:24px;color:var(--pink2)">${tot}</b></div><button class="dklink" data-a="dk">できた ことは「できた！ノート」に たまって いるよ ▶</button>
 <p class="lead">まちがえた もんだいが ここに たまるよ。「リベンジ たんけん」を おすと、にがてな もんだいが 3もんまで かならず 出る（ふだんの たんけんでも 1もんずつ 出てくるよ）。正かいすると ノートから きえて、パートナーの なつき<ruby>度<rt>ど</rt></ruby>が 上がるよ。</p>
 ${noteMsg?`<p class="note warn">${noteMsg}</p>`:''}
 ${tot?subs.map(s=>{const L=S.ng.filter(n=>n.s===s.id);return`<section class="nsec"><h3><span class="ic pop" style="background:${s.c}">${IC[s.ic]||s.ic}</span>${s.n}<span class="pkn pop">${L.length}</span><button class="bt r pop rv ${dcLeftSubj(s.id)?'':'off'}" data-a="revgo" data-v="${s.id}">リベンジ たんけん<small>${dcLeftSubj(s.id)?`きょう あと ${dcLeftSubj(s.id)}回`:'きょうは おわり'}</small></button></h3><ul>${L.slice(-12).reverse().map(n=>`<li class="${n.q.kl||n.q.type==='wr'?'kl':''}">${n.q.show}${n.f>1?`<small class="xn">×${n.f}</small>`:''}<small class="due">${n.due<=S.runs?'つぎの たんけんで 出るよ':'リベンジ たんけんなら すぐ 出るよ'}</small></li>`).join('')}</ul></section>`}).join(''):`<div class="empty">にがては ないよ！ すごい！</div>`}</div>`}
/* ===================== 画めん：バッジ ===================== */
/* バッジの 絵：なかま（色）× ランク（わく）。とる前は 灰色 */
const BGLYPH={tan:'<circle cx="24" cy="24" r="4.2" fill="#4a3442"/><circle cx="18.5" cy="18" r="2.6" fill="#4a3442"/><circle cx="24" cy="15.5" r="2.6" fill="#4a3442"/><circle cx="29.5" cy="18" r="2.6" fill="#4a3442"/><circle cx="16" cy="24.5" r="2.2" fill="#4a3442"/><circle cx="32" cy="24.5" r="2.2" fill="#4a3442"/>',
 ben:'<path d="M17 29l9-9 3 3-9 9-4 1z" fill="#4a3442"/><path d="M27.5 18.5l2-2 3 3-2 2z" fill="#ff6fae" stroke="#4a3442" stroke-width="1.2"/>',
 mai:'<rect x="15" y="16" width="18" height="15" rx="3" fill="#fff" stroke="#4a3442" stroke-width="2"/><rect x="15" y="16" width="18" height="5" rx="2" fill="#4a3442"/><path d="M19 26l3 3 6-6" fill="none" stroke="#ff6fae" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 sod:'<path d="M24 31s-8-5-8-10.5a4.5 4.5 0 0 1 8-2.5 4.5 4.5 0 0 1 8 2.5C32 26 24 31 24 31z" fill="#ff6fae" stroke="#4a3442" stroke-width="2" stroke-linejoin="round"/>',
 toku:'<path d="M24 13l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="#ffd23f" stroke="#4a3442" stroke-width="2" stroke-linejoin="round"/>'};
const BCOL={tan:'#59c27a',ben:'#5fb3ff',mai:'#ffb347',sod:'#ff8fc0',toku:'#b388ff'};
function badgeSVG(b,on){const t=BTIER[b.t]||BTIER[1];const ring=on?(b.t===4?'url(#rbg)':t[2]):'#d6d9df';const rib=on?BCOL[b.cat]:'#e3e5ea';
 const hid=b.h&&!on;const g=on?BGLYPH[b.cat]:hid?'<text x="24" y="30" text-anchor="middle" font-size="17" font-weight="900" fill="#b4b8c2" font-family="M PLUS Rounded 1c,sans-serif">?</text>':`<g opacity=".32" style="filter:grayscale(1)">${BGLYPH[b.cat]}</g>`;
 return `<svg viewBox="0 0 48 56" class="bsvg"><defs><linearGradient id="rbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6fae"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#5fb3ff"/></linearGradient></defs><path d="M15 33l-4 20 13-6 13 6-4-20" fill="${rib}" stroke="#4a3442" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="23" r="18" fill="${ring}" stroke="#4a3442" stroke-width="2.4"/><circle cx="24" cy="23" r="13" fill="#fff" opacity="${on?.92:.7}"/>${g}${on&&b.t>=3?'<circle cx="33" cy="10" r="2.2" fill="#fff"/><circle cx="12" cy="30" r="1.6" fill="#fff" opacity=".8"/>':''}</svg>`}
const bStat=()=>badgeStats();
function bProg(b,st){const c=Math.min(b.g,Math.max(0,Math.floor(b.c(st))));return{c,g:b.g,r:c/b.g}}
/* もうすぐ とれる バッジ（ホームで 見せる） */
function nextBadges(n=2){const st=bStat();return BADGES.filter(b=>!S.badges[b.id]&&!b.h).map(b=>({b,p:bProg(b,st)})).filter(x=>x.p.c>0&&x.p.r<1).sort((a,b)=>b.p.r-a.p.r||a.b.g-b.b.g).slice(0,n)}
function vBadge(){const got=BADGES.filter(b=>S.badges[b.id]).length;const st=bStat();const list=BADGES.filter(b=>bF==='all'||b.cat===bF);
 const tier=[1,2,3,4].map(t=>`<span class="tier t${t}">${BTIER[t][0]} ${BADGES.filter(b=>b.t===t&&S.badges[b.id]).length}/${BADGES.filter(b=>b.t===t).length}</span>`).join('');
 return`<div class="wrap"><div class="zh"><h2 class="pop">バッジ</h2><b class="pop" style="font-size:24px;color:var(--gold2)">${got} <span style="font-size:15px;color:var(--mute)">/ ${BADGES.length}</span></b></div><div class="zbar"><b style="width:${got/BADGES.length*100}%;background:var(--sun2)"></b></div><div class="rares">${tier}</div>
 <p class="lead">がんばった しるし。手に 入れると えさや おみやげが もらえるよ。ゲージが いっぱいに なると ゲット！</p>
 <div class="tabs">${[['all','ぜんぶ'],...BCAT].map(([k,nm])=>{const L=k==='all'?BADGES:BADGES.filter(b=>b.cat===k);return`<button class="tab" data-a="bf" data-v="${k}" aria-pressed="${bF===k}">${nm} <small>${L.filter(b=>S.badges[b.id]).length}/${L.length}</small></button>`}).join('')}</div>
 <div class="bg">${list.map(b=>{const on=!!S.badges[b.id];const p=bProg(b,st);const hid=b.h&&!on;return`<button class="bd t${b.t} ${on?'on':''}${hid?' hid':''}" data-a="bdet" data-v="${b.id}"><span class="bi">${badgeSVG(b,on)}</span><b class="pop">${hid?'？？？':b.n}</b><small>${hid?b.h:b.d}</small>${on?`<i>${S.badges[b.id]}</i>`:hid?'<i class="hint">ひみつの バッジ</i>':`<span class="bp"><b style="width:${Math.round(p.r*100)}%"></b></span><i>${p.c} / ${p.g}</i>`}</button>`}).join('')}</div></div>`}

/* ===================== 画めん：おうちの人 ===================== */
function vAdmin(){if(!adminOK)return`<div class="wrap"><div class="card" style="max-width:520px;margin:20px auto;text-align:center"><h2 class="pop">おうちの人の ページ</h2><p class="note">学しゅうの きろくや せっていが 見られます。${S.pin?'暗証番号を 入れて ください。':'さいしょに 暗証番号（4けた）を きめて ください。'}</p><button class="go pop" data-a="pinopen" style="font-size:22px">${S.pin?'ひらく':'暗証番号を きめる'}</button></div></div>`;
 const L=S.log||[],pc=(o,n)=>n?Math.round(o/n*100):null,fp=p=>p==null?'—':p+'%',cnt=a=>[a.filter(x=>x.o).length,a.length];
 const today=new Date(),days=[...Array(14)].map((_,i)=>{const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()-13+i);return{k:dkey(d),l:`${d.getDate()}`,w:'日月火水木金土'[d.getDay()]}});
 const byDay={};L.forEach(e=>{const k=dkey(new Date(e.t));(byDay[k]=byDay[k]||[0,0]);byDay[k][1]++;if(e.o)byDay[k][0]++});const mx=Math.max(5,...days.map(d=>(byDay[d.k]||[0,0])[1]));
 const wk=days.slice(-7).reduce((a,d)=>a+((byDay[d.k]||[0,0])[1]),0),[ao,an]=cnt(L);
 const rows=SUBJ.map(s=>{const e=L.filter(x=>x.s===s.id),[o,n]=cnt(e),r=e.slice(-20),[ro,rn]=cnt(r),dd=[0,1,2,3].map(d=>{const[a,b]=cnt(e.filter(x=>x.d===d));return b?`${pc(a,b)}%<small>(${b})</small>`:'—'});const p=pc(o,n),w=n>=5&&p<70;return`<tr><td>${s.n}</td><td>${n}</td><td class="${w?'weak':''}">${fp(p)}</td><td class="${rn>=5&&pc(ro,rn)<70?'weak':''}">${fp(pc(ro,rn))}</td>${dd.map(x=>`<td>${x}</td>`).join('')}<td>Lv${lvOf(s.id)}</td></tr>`}).join('');
 const kk=L.filter(e=>e.s==='kuku'&&e.m),dan=[1,2,3,4,5,6,7,8,9].map(a=>{const[o,n]=cnt(kk.filter(e=>e.m===a)),p=pc(o,n);return`<div class="${!n?'na':p<70?'w':''}">${a}のだん<b>${n?p+'%':'—'}</b><small>${n}問</small></div>`}).join('');
 const bl=L.filter(e=>e.s==='bun'&&e.bk),bunT=bl.length?BGRP.map(([n,ks])=>{const[o,c2]=cnt(bl.filter(e=>ks.includes(e.bk))),p=pc(o,c2);return`<div class="${!c2?'na':p<70?'w':''}">${n}<b>${c2?p+'%':'—'}</b><small>${c2}問</small></div>`}).join(''):'';
 const kjw={};L.filter(e=>(e.s==='kanji'||e.s==='kaki')&&!e.o).forEach(e=>{kjw[e.sh]=(kjw[e.sh]||0)+1});const kjl=Object.entries(kjw).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,n])=>`<div><span class="kl">${k}</span><small>${n}回</small></div>`).join('');
 const rl=(S.rl||[]).slice(-12).reverse().map(r=>`<tr><td>${new Date(r.t).toLocaleDateString('ja-JP',{month:'numeric',day:'numeric'})} ${new Date(r.t).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'})}</td><td>${SUB(r.s)?SUB(r.s).n:r.s}</td><td>${DIFF[r.d].s}</td><td>${r.c}/${r.n}</td><td>${r.g?'つかまえた':r.s==='umaq'?'—':'にげた'}</td></tr>`).join('');
 let code='';try{code=btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){}
 return`<div class="wrap admin"><div class="zh"><h2 class="pop">おうちの人の ページ</h2><button class="sub" data-a="adminclose">とじる</button></div>
 <section class="card"><h3>この 14日間</h3><div class="bars">${days.map(d=>{const[o,n]=byDay[d.k]||[0,0];return`<div><i style="height:${n/mx*100}%"><b style="height:${n?o/n*100:0}%"></b></i><span>${d.l}</span><small>${d.w}</small></div>`}).join('')}</div><p class="note">7日間で ${wk}問（ぜんぶで ${an}問・正答率 ${fp(pc(ao,an))}）。色の こい 部分が 正解。</p></section>
 ${(()=>{const w=weekSum(0),gr=growList(),st=dkStat(),tips=[];if(w.days>=3)tips.push(`今週は ${w.days}日 取り組みました。「${w.days}日も つづけたね」と、続けたこと そのものを 言葉に して あげて ください。`);if(gr[0])tips.push(`${gr[0].s.n}の 正答率が ${gr[0].pb}% → ${gr[0].pa}% に 上がっています。「前より できるように なったね」と、のびた ところを 具体的に 伝えると 効果的です。`);if(st.danM)tips.push(`九九は ${st.dan.map((l,i)=>l===3?(i+1):0).filter(Boolean).join('・')}の段が マスターに なりました。お子さんに「できた！ノート」を 見せて もらって ください。`);if((S.revOk||0)>0)tips.push(`まちがえた 問題に もう一度 挑戦して、これまでに ${S.revOk}問 克服しています。「まちがいを そのままに しなかったね」と、やり直した こと を ほめて あげて ください。`);if(!tips.length)tips.push('記録が たまると、ここに 具体的な 声かけの ヒントが 出ます。結果（点数）よりも、取り組んだこと・工夫したこと・前より のびたことを ほめると、やる気が 続きやすいと 言われています。');return`<section class="card"><h3>声かけの ヒント</h3>${tips.slice(0,3).map(t=>`<p class="note" style="margin:6px 0 0">・${t}</p>`).join('')}</section>`})()}
 <section class="card"><h3>教科ごと</h3><div class="scroll"><table class="tbl"><thead><tr><th>教科</th><th>問題数</th><th>正答率</th><th>最近20問</th><th>★</th><th>★★</th><th>★★★</th><th>★★★★</th><th>はかせ</th></tr></thead><tbody>${rows}</tbody></table></div><p class="note">赤い 数字は 70%未満。やさしい 段階に もどすか、いっしょに 見てあげると 効果的です。</p></section>
 <section class="card"><h3>九九の だんごと</h3><div class="dans">${dan}</div></section>
 ${bunT?`<section class="card"><h3>文章題の タイプごと</h3><div class="dans wide">${bunT}</div><p class="note">赤い タイプは 正答率 70%未満。苦手な タイプは、たんけんで 少し 多めに 出るように なっています。まちがえた 問題の 解説には テープ図が 出るので、いっしょに 図を 見ながら「何が わかっていて、何を 聞かれているか」を 話すと 効果的です。</p></section>`:''}
 ${kjl?`<section class="card"><h3>まちがえやすい 漢字</h3><div class="kjl">${kjl}</div></section>`:''}
 <section class="card"><h3>さいきんの たんけん</h3><div class="scroll"><table class="tbl"><thead><tr><th>日時</th><th>教科</th><th>むずかしさ</th><th>正解</th><th>結果</th></tr></thead><tbody>${rl||'<tr><td colspan="5">まだ ありません</td></tr>'}</tbody></table></div></section>
 <section class="card"><h3>せってい</h3><div class="setrow"><span>音</span><button class="sub" data-a="snd">${S.snd?'オン':'オフ'}</button></div><div class="setrow"><span>数字の 入力</span><button class="sub" data-a="setinp">${S.inp==='pen'?'ペンで 手書き':'キーボード'}</button></div><div class="setrow"><span>3D 表示</span><button class="sub" data-a="set3d">${S.q3d==='off'?'オフ（かるい）':'オン'}</button></div><div class="setrow"><span>暗証番号</span><button class="sub" data-a="pinchg">変える</button></div></section>
 <section class="card"><h3>データ</h3><p class="note">別の 端末に うつすときは、この コードを コピーして、うつし先の「読みこむ」に はりつけます。</p><textarea class="code" id="code" readonly>${code}</textarea><div class="setrow"><button class="sub" data-a="copy">コピー</button><button class="sub" data-a="load">読みこむ</button><button class="sub danger" data-a="reset">さいしょから やりなおす</button></div><textarea class="code" id="loadbox" placeholder="ここに コードを はりつけて「読みこむ」"></textarea></section>
 <section class="card"><h3>iPadで 遊びやすく する コツ</h3><p class="note">Safariの「共有」→「ホーム画面に追加」で 入れると、全画面で 開けて、画面の 端の スワイプで 戻ってしまう ことも 減ります。一度 開いた あとは、電波が なくても 遊べます（更新は 次に つながった ときに 自動で 入ります）。</p><p class="note">Safariは、しばらく 開いて いない サイトの データを 消す ことが あります（Safariを 使った 日で 7日が 目安）。ホーム画面に 追加して おくと、セーブデータは 消されません。念のため、上の「データ」の コードを ときどき 控えて おくと 安心です。</p></section>
 <section class="card"><h3>げんその 写真の 出どころ</h3><p class="note">元素の 写真は <a href="https://images-of-elements.com/" target="_blank" rel="noopener">images-of-elements.com</a>（<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>）の ものです。一部は パブリックドメインの 写真（炭素の ダイヤモンド、テクネチウム、ウラン、ネプツニウム、プルトニウム、バークリウム、カリホルニウム、アインスタイニウム）。写真の ない 元素は、この ページの 中で 作った CGだけを 出しています。</p><details><summary>元素ごとの リンク</summary><p class="note" style="line-height:2">${Object.entries(EPAGE).map(([z,pg])=>`<a href="https://images-of-elements.com/${pg}.php" target="_blank" rel="noopener">${EBY&&ELEM[z-1]?ELEM[z-1][1]:z}</a>`).join(' ')}</p></details></section>
 <p class="note">UMAの 3D・絵・音は すべて この ページの 中で 作っています。字の 書きじゅんは KanjiVG（CC BY-SA 3.0）の データを もとに しています。</p></div>`}

/* ===================== 重ねて 出す 画めん ===================== */
function FACT(t,c,b){return`<div class="fact"><i style="background:${c}">${t}</i><span>${b}</span></div>`}
/* ===================== できた！ノート ===================== */
const KZ1=[...new Set(KJ1.map(x=>x[1]))],KZ2=[...new Set(KJ2.map(x=>x[1]))];
const dkStat=()=>{const kz=S.kz||{},kq=S.kq||{};const rd=L=>L.filter(k=>(kz[k]||0)&3).length,wr=L=>L.filter(k=>(kz[k]||0)&4).length;const dan=[1,2,3,4,5,6,7,8,9].map(a=>dkLv(kq[a]));const bun=BGRP.map(([n,ks])=>{let o=0,c=0;for(const k of ks){const r=S.bk&&S.bk[k];if(r){o+=r[0];c+=r[1]}}return dkLv([o,c])});
 const st={r1:rd(KZ1),w1:wr(KZ1),r2:rd(KZ2),w2:wr(KZ2),dan,danM:dan.filter(x=>x===3).length,bun,bunM:bun.filter(x=>x===3).length};const nk=KZ1.length+KZ2.length;st.fill=st.danM+st.bunM+st.r1+st.r2+st.w1+st.w2;st.tot=9+BGRP.length+nk*2;st.pct=Math.floor(st.fill/st.tot*100);const nw=S.dkn||{};st.newN=(nw.k||[]).length+(nw.d||[]).length;return st};
const DKL=['まだ','れんしゅう中','あと 少し','マスター'];
/* 文しょうだいの しゅるいの、子ども向けの 名前（BGRP と 同じ じゅん） */
const DKN=['あわせて・ふえると','のこりは・ぜんぶと ぶぶん','ちがい・多い 少ない','ずつ・ばい・れつ','ぎゃくに 考える','2回 計算する','いらない 数・ならび方','しきを えらぶ・作る','たんい・何百の 計算'];
/* はなまる（マスターの しるし）：うずまきと 花びら */
const HANA=(()=>{const P=[];for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,b=a+Math.PI/4,m=a+Math.PI/8,f=(t,r)=>`${(50+Math.cos(t)*r).toFixed(1)} ${(50+Math.sin(t)*r).toFixed(1)}`;P.push(`M${f(a,31)}Q${f(m,53)} ${f(b,31)}`)}
 return`<svg class="hana" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#e8404f" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 51c-2-5 5-8 8-3 4 7-6 14-14 9-10-7-4-24 10-25 17-1 25 19 15 31"/><path d="${P.join('')}"/></g></svg>`})();
/* 今週の 1日ごとの 正かいの 数（月〜日） */
const dkWeek=()=>{const now=new Date(),wd=(now.getDay()+6)%7,d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()-wd).getTime(),a=[0,0,0,0,0,0,0];for(const e of S.log||[]){if(e.o&&e.t>=d0){const i=Math.floor((e.t-d0)/864e5);if(i>=0&&i<7)a[i]++}}return{a,wd}};
/* つぎの めあて：あと 少しで できる ことを 3つまで（おすと その きょうかを えらぶ） */
function dkGoals(){const g=[],kq=S.kq||{},st=dkStat();
 {let best=null;for(let a=1;a<=9;a++){const r=kq[a];if(dkLv(r)===3)continue;const n=r?r[1]:0,o=r?r[0]:0,sq=r?(r[2]||0):0;const sc=n?Math.min(1,n/8)*(o/n)+.2:sq?.15:0;if(!best||sc>best.sc)best={a,n,o,sq,sc}}
  if(best){const{a,n,o,sq}=best;if(n>=1){const need=Math.max(1,8-Math.floor(n));g.push({ic:'×',c:'#ffd23f',t:`九九の ${a}のだんを マスター`,d:o/n>=.9?`ばらばら（★★）で あと ${need}もん 正かいで 金の しるし！`:`ばらばら（★★）で ${Math.floor(n)}もん中 ${Math.round(o)}もん 正かい。10もん中 9もんを めざそう`,v:'kuku|1',b:'九九 ★★を えらぶ'})}
   else g.push({ic:'×',c:'#ffd23f',t:`九九の ${a}のだんを れんしゅう`,d:sq?'じゅんばんは できたね。つぎは ばらばら（★★）で ためそう':'まずは ★で、じゅんばんに となえて みよう',v:sq?'kuku|1':'kuku|0|'+a,b:sq?'九九 ★★を えらぶ':`${a}のだんを えらぶ`})}}
 const ms=(n,max)=>{for(const m of[5,10,20,30,40,60,80,100,120,140,160])if(m>n&&m<=max)return m;return max};
 {const g1=st.r1<KZ1.length,n=g1?st.r1:st.r2,max=g1?KZ1.length:KZ2.length;if(n<max){const m=ms(n,max);g.push({ic:'字',c:'#ff8fc0',t:`${g1?1:2}年の かん字を ${m===max?'ぜんぶ':m+'字'} 読む`,d:`今 ${n}字。あと ${m-n}字！`,v:'kanji|'+(g1?0:1),b:'かんじを えらぶ'})}}
 {const g1=st.w1<KZ1.length,n=g1?st.w1:st.w2,max=g1?KZ1.length:KZ2.length;if(n<max){const m=ms(n,max);g.push({ic:'✎',c:'#8fd46a',t:`${g1?1:2}年の かん字を ${m===max?'ぜんぶ':m+'字'} 書く`,d:`今 ${n}字。あと ${m-n}字！`,v:'kaki|'+(g1?0:1),b:'かきとりを えらぶ'})}}
 {const i=st.bun.findIndex(l=>l===2);const k=i>=0?i:st.bun.findIndex(l=>l===1);if(k>=0&&g.length<3)g.push({ic:'文',c:'#6fb1f5',t:`文しょうだい「${DKN[k]}」を マスター`,d:'10もん中 9もん 正かいを めざそう',v:'bun',b:'文しょうだいを えらぶ'})}
 return g.slice(0,3)}
/* 書きじゅんの アニメーション（1画ずつ なぞる。おすと もう一ど） */
function kzSvg(k){const st=typeof KVG!=='undefined'&&KVG[k];if(!st)return`<b class="kl kzbig">${k}</b>`;let d=.15;const pt=s=>s.map((v,j)=>j%2?v+' ':v+',').join('').trim();
 return`<svg class="kzsv" viewBox="0 0 100 100" data-a="dkrep" role="img" aria-label="${k}の 書きじゅん"><path class="gd" d="M50 4V96M4 50H96"/>${st.map(s=>`<polyline class="g" points="${pt(s)}"/>`).join('')}${st.map((s,i)=>{let len=0;for(let j=2;j<s.length;j+=2)len+=Math.hypot(s[j]-s[j-2],s[j+1]-s[j-1]);const t=len/95+.12,dl=d;d+=t+.16;return`<polyline class="s" points="${pt(s)}" style="--l:${len.toFixed(1)};--d:${dl.toFixed(2)}s;--t:${t.toFixed(2)}s"/><text x="${Math.min(93,Math.max(3,s[0]-7)).toFixed(1)}" y="${Math.min(97,Math.max(9,s[1]-1)).toFixed(1)}" style="--d:${dl.toFixed(2)}s">${i+1}</text>`}).join('')}</svg>`}
function vDekita(o){const st=dkStat(),kz=S.kz||{},kq=S.kq||{},w=weekSum(0),w1=weekSum(1),gr=growList(),nm=nameOf(S.partner),nw=S.dkn||{},nwk=new Set(nw.k||[]),nwd=new Set(nw.d||[]),wk=dkWeek(),mx=Math.max(5,...wk.a),goals=dkGoals(),g2=o.g===2||(o.g==null&&st.r1>=KZ1.length);
 const cell=k=>{const v=kz[k]||0;return`<button class="kzc${v&3?' r':''}${v&4?' w':''}${o.sel===k?' sel':''}${nwk.has(k)?' nw':''}" data-a="dkk" data-v="${k}" aria-label="${k}${v&4?' 書けた':v&3?' 読めた':''}">${k}</button>`};
 const selBox=()=>{const k=o.sel;if(!k)return`<div class="kzd emp"><p>字を おすと、書きじゅんと れいの 文が 見られるよ</p></div>`;const v=kz[k]||0,ex=[...KJ1,...KJ2].filter(x=>x[1]===k).slice(0,3),n=typeof STROKES!=='undefined'&&STROKES[k];
  return`<div class="kzd"><div class="kzv">${kzSvg(k)}<small>${n?n+'画・':''}おすと もう一ど</small></div><div class="kzi"><p class="kzs">${v&3?'<i class="r">読めた</i>':'<i>読むのは まだ</i>'}${v&4?'<i class="w">書けた</i>':'<i>書くのは まだ</i>'}</p>${ex.map(x=>`<p class="kze kl">${x[0].replace('＊',`<em>${k}</em>`)}<small>（${x[2]}）</small></p>`).join('')}<button class="sub kzgo" data-a="dkgo" data-v="${v&3?'kaki':'kanji'}|${KZ1.includes(k)?0:1}">${v&3?'かきとりで 書いて みる':'かんじで 読んで みる'}</button></div></div>`};
 const L=g2?KZ2:KZ1,rN=g2?st.r2:st.r1,wN=g2?st.w2:st.w1;
 const danSel=o.dan?(()=>{const a=o.dan,r=kq[a]||[0,0,0],lv=dkLv(r),n=Math.floor(r[1]||0);return`<div class="dkx"><p><b class="pop">${a}のだん</b>${lv===3?'マスター！ ばらばらに 出ても すらすら 言えるね。':n?`ばらばら（★★）で ${n}もん中 ${Math.round(r[0])}もん 正かい。${r[0]/r[1]>=.9?`あと ${Math.max(1,8-n)}もんで マスター！`:'10もん中 9もんを めざそう。'}`:(r[2]?'じゅんばん（★）は れんしゅう できたね。つぎは ばらばら（★★）で ためそう。':'まだ やって いないよ。まずは ★で じゅんばんに。')}</p><div class="dkxb"><button class="sub" data-a="dkgo" data-v="kuku|0|${a}">★ ${a}のだんを じゅんばんに</button><button class="sub" data-a="dkgo" data-v="kuku|1">★★ ばらばらで ためす</button></div></div>`})():'';
 return`<div class="over"><div class="res dkn${o.re?' re':''}">
 <header class="dkt"><div class="dkp" data-thumb="${S.partner}" data-look="${lookOf(S.partner)}"></div><div class="dktt"><h3 class="pop">できた！ノート</h3><p>${esc(nm)}と いっしょに できる ように なった ことが、ここに たまって いくよ。</p></div><div class="dkr" role="img" aria-label="ノートの ${st.pct}パーセントが うまった"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="33" class="b"/><circle cx="40" cy="40" r="33" class="f" style="stroke-dasharray:${(Math.max(st.fill?1.5:0,st.fill/st.tot*100)*2.0735).toFixed(1)} 300"/></svg><b class="pop">${st.pct}<small>%</small></b><span>うまった</span></div></header>
 ${goals.length?`<section class="dks dkg"><h3 class="pop">つぎの めあて</h3><div class="dkgl">${goals.map(g=>`<button class="dkgo" data-a="dkgo" data-v="${g.v}"><i class="pop" style="background:${g.c}">${g.ic}</i><span><b>${g.t}</b><small>${g.d}</small></span><em>${g.b} ▶</em></button>`).join('')}</div></section>`:''}
 <section class="dks"><h3 class="pop">今週の がんばり</h3><div class="dkwk"><div class="dkbars">${wk.a.map((n,i)=>`<div class="${i===wk.wd?'td':''}${i>wk.wd?' ft':''}"><b>${n||''}</b><i style="height:${Math.round(n/mx*100)}%"></i><span>${WD[i]}</span></div>`).join('')}</div><div class="dkw"><div><b class="pop">${w.days}</b><span>日 あそんだ</span></div><div><b class="pop">${w.ok}</b><span>もん 正かい</span></div><div><b class="pop">${w.got}</b><span>ひき つかまえた</span></div></div></div>${w1.n&&w.ok>w1.ok?`<p class="dkup">先週より ${w.ok-w1.ok}もん 多く 正かい した！</p>`:''}${gr.slice(0,2).map(g=>`<p class="dkup">${g.s.n}が のびて いる！ 正かい ${g.pb}% → ${g.pa}%</p>`).join('')}</section>
 <section class="dks"><h3 class="pop">九九 <small>マスター ${st.danM}／9</small></h3><div class="dkd">${st.dan.map((lv,i)=>{const r=kq[i+1],n=r?Math.floor(r[1]||0):0,pr=lv===3?1:n?Math.min(.95,n/8*Math.min(1,(r[0]/r[1])/.9)):r&&r[2]?.12:0;return`<button class="l${lv}${o.dan===i+1?' sel':''}${nwd.has(i+1)?' nw':''}" data-a="dkd" data-v="${i+1}" aria-label="${i+1}のだん ${DKL[lv]}">${lv===3?HANA:''}<b class="pop">${i+1}</b><span>のだん</span><i>${DKL[lv]}</i><u><s style="width:${Math.round(pr*100)}%"></s></u></button>`}).join('')}</div>${danSel}<p class="note">★（じゅんばんに 出る）は れんしゅう。★★ いじょう（ばらばらに 出る）で 8もん いじょう といて、10もん中 9もん 正かいできる くらいに なると マスター！ だんを おすと、くわしく 見られるよ。</p></section>
 <section class="dks"><h3 class="pop">かん字 <small>読めた ${st.r1+st.r2}字・書けた ${st.w1+st.w2}字</small></h3><div class="dkseg"><button class="${g2?'':'on'}" data-a="dkg" data-v="1" aria-pressed="${!g2}">1年 <small>${st.r1}/${KZ1.length}</small></button><button class="${g2?'on':''}" data-a="dkg" data-v="2" aria-pressed="${g2}">2年 <small>${st.r2}/${KZ2.length}</small></button></div>
 <div class="kzbar"><span><i class="kzl r"></i>読めた ${rN}</span><u><s class="r" style="width:${rN/L.length*100}%"></s></u><span><i class="kzl w"></i>書けた ${wN}</span><u><s class="w" style="width:${wN/L.length*100}%"></s></u></div>
 <div class="kzg">${L.map(cell).join('')}</div>${selBox()}</section>
 <section class="dks"><h3 class="pop">文しょうだい <small>マスター ${st.bunM}／${BGRP.length}</small></h3><div class="dkb">${BGRP.map(([n],i)=>`<div class="l${st.bun[i]}">${st.bun[i]===3?HANA:''}<span>${DKN[i]||n}</span><i>${DKL[st.bun[i]]}</i></div>`).join('')}</div></section>
 <section class="dks"><h3 class="pop">ぜんぶの きょうか <small>おすと えらべるよ</small></h3><div class="dksj">${SUBJ.filter(x=>x.id!=='umaq').map(x=>`<button data-a="dkgo" data-v="${x.id}"><span class="ic pop" style="background:${x.c}">${IC[x.ic]||x.ic}</span><span class="tx"><b>${x.n}</b><small>はかせ Lv${lvOf(x.id)}・正かい ${S.sc[x.id]||0}もん</small><span class="lvb"><b style="width:${Math.round(lvFrac(x.id)*100)}%"></b></span></span></button>`).join('')}</div></section>
 <div class="row"><button class="go pop" data-a="close" style="font-size:20px">とじる</button></div></div></div>`}
function vOver(){const o=over;
 if(o.k==='dk')return vDekita(o);
 if(o.k==='drill'){const id=S.partner,nm=nameOf(id),stn=STN.find(x=>x[0]===o.sk)||STN[0];const perfect=o.cor===o.nq;return`<div class="over">${perfect?confetti():''}<div class="res"><span class="new pop" style="background:#2a95c4">とっくん おわり！</span><div class="v3d sm" data-g3="viewer|${id}|${lookOf(id)}|0" data-kind="viewer" data-uma="${id}" data-look="${lookOf(id)}" data-sil="0"><div class="pet2d" data-thumb="${id}" data-look="${lookOf(id)}"></div></div><h3 class="pop" style="font-size:24px;color:${perfect?'var(--good)':'var(--ink)'}">${perfect?'ぜんもん 正かい！ すごい！':o.cor>=o.nq-1?'いい ちょうし！':'よく がんばった！'}</h3>
  <span class="pill">正かい ${o.cor}/${o.nq}・えさ +${o.food}</span>
  <div class="gets"><div class="lv"><span>${nm}の ${stn[1]} +${o.cor}${o.fav?`（すきな きょうか ボーナス +2）`:''}${o.stUp?` → Lv${o.stUp} に なった！`:''}</span><b>${stn[2]}</b></div>${o.eUp||perfect?`<div class="lv"><span>ぜんもん 正かいで げんき +3${o.eUp?` → Lv${o.eUp}！`:''}</span><b>⚡</b></div>`:''}${o.bond?`<div class="rv"><span>なつき<ruby>度<rt>ど</rt></ruby> +${o.bond}${o.unl!=null&&o.unl>=0?'・新しい すがたに なったよ！':''}</span><b>♥ +${o.bond}</b></div>`:'<div class="pb"><span>4もん いじょう 正かいで なつき<ruby>度<rt>ど</rt></ruby>が 上がるよ</span></div>'}${o.badges&&o.badges.length?`<div class="lv"><span>🏅 新しい バッジ ${o.badges.length}こ！（とじると 見られるよ）</span></div>`:''}</div>
  <div class="row">${drillLeft()?`<button class="go pop" data-a="drillagain" data-v="${S.subj}" style="font-size:20px">もう一回<small>きょう あと ${drillLeft()}回</small></button>`:''}<button class="sub" data-a="close">もどる</button></div></div></div>`}
 if(o.k==='quiz'){const p=byId(S.partner);return`<div class="over"><div class="res"><h3 class="pop" style="color:#7a4ad0">UMAクイズ おしまい！</h3><div class="pic" data-thumb="${p.id}" data-look="${lookOf(p.id)}"></div><p class="pmsg">${o.cor}/${o.nq}もん 正かい！ ${o.cor===o.nq?'UMAはかせだね！':'UMAに くわしく なったね。'}</p><p class="note qz">あそびモードなので、ごほうびは 少しだけ。えさ +${o.food}${o.xp?'・けいけんち +1':''}</p>${o.gains.length?`<div class="gets">${o.gains.map(([c,t,r],i)=>`<div class="${c}"${c==='dk'?' data-a="dk" role="button" tabindex="0"':''} style="animation-delay:${.15+i*.12}s"><span>${t}</span>${c==='dk'?`<b>${r||''} 見る ▶</b>`:r?`<b>${r}</b>`:''}</div>`).join('')}</div>`:''}<div class="row"><button class="go pop" data-a="again">もう一回</button><button class="sub" data-a="close">もどる</button></div></div></div>`}
 if(o.k==='pin'){const T={set:'暗証番号を きめる',in:'暗証番号を 入れて ください',fg:'大人の方の 確認'}[o.mode];
  const body=o.mode==='set'?`<p class="note">おうちの人用の 暗証番号（4けたの 数字）を きめて ください。お子さんには 教えないで ください。</p><input class="pinin" id="pin1" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4けた"><input class="pinin" id="pin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="もう一度"><button class="go pop" data-a="pinset" style="width:100%">きめる</button>`
   :o.mode==='in'?`<input class="pinin" id="pin1" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4けた"><button class="go pop" data-a="pinin" style="width:100%">ひらく</button><button class="sm" data-a="pinforgot">番号を 忘れたとき</button>`
   :`<p class="note">次の 計算の 答えを 入れると、暗証番号を きめ直せます。</p><p class="pmsg" style="font-size:26px">${o.a} × ${o.b} ＝ ?</p><input class="pinin" id="pin1" inputmode="numeric" maxlength="5" autocomplete="off"><button class="go pop" data-a="pinfq" style="width:100%">確認</button>`;
  return`<div class="over"><div class="res"><h3 class="pop" style="font-size:24px">${T}</h3>${body}${o.msg?`<p class="adv">${o.msg}</p>`:''}<button class="sub" data-a="close" style="width:100%">やめる</button></div></div>`}
 if(o.k==='det'){const u=byId(o.id),g=S.cap[u.id],h=heart(u.id);return`<div class="over"><div class="res det two"><div class="rL"><div class="v3d" data-g3="viewer|${u.id}|${g?lookOf(u.id):0}|${g?0:1}" data-kind="viewer" data-uma="${u.id}" data-look="${g?lookOf(u.id):0}" data-sil="${g?0:1}"></div><h3 class="pop" style="font-size:24px">${g?esc(nameOf(u.id)):'？？？'}</h3><div><span class="zno2">${ZNO(u)}</span>${rareTag(u.r)} ${g?hearts(h):''}</div>${g?'<p class="note">ゆびで 回したり、ひろげたり できるよ</p>':'<p class="note">まだ 会っていない UMA。すがたは ひみつ</p>'+(u.r===4?`<p class="note" style="color:#8a5a00;font-weight:800">でんせつの UMAを ${SUPN(UMA.filter(x=>x.r===4).indexOf(u))}しゅるい つかまえると、★★★ いじょうの たんけんで あらわれる らしい…（★★★★だと 会いやすい）（今 ${UMA.filter(x=>x.r===3&&S.cap[x.id]).length}しゅるい）</p>`:u.r===3?'<p class="note" style="color:#7a3ab8;font-weight:800">★★★ いじょうの たんけんで 会える らしい…（★★★★だと 会いやすい）</p>':'')}</div><div class="rR">${g?`${u.id!==S.partner?`<div class="btns2 pop" style="margin-bottom:8px"><button data-a="feedz" data-v="${u.id}" ${S.food<feedCost(u.id)||feedLeft(u.id)<feedCost(u.id)?'disabled':''}>${IC.food}えさを あげる（${feedCost(u.id)}こ）</button><button class="b2" data-a="mate" data-v="${u.id}">パートナーに する</button></div>`:''}${o.msg?`<div class="note" style="color:var(--pink2)">${o.msg}</div>`:''}<div class="facts">${FACT('どんな UMA？','#2f6b4f',u.ft)}${FACT('どこに いる？','#2a95c4',u.pl)}${FACT('いつから？','#d9681f',u.yr)}${FACT('大きさ','#7a4ad0',u.sz)}${FACT('まめちしき','#c98f00',u.mm)}${FACT('本当は？','#d6428a',u.sh)}</div>`:`<div class="facts">${FACT('どこに いる？','#2a95c4',u.a==='*'?'★★★ いじょうの たんけんで、ときどき（★★★★だと 会いやすい）':AR(u.a).n+'の たんけんで 会えるかも')}${FACT('ヒント','#c98f00',u.ft)}</div>`}<button class="sub" data-a="close" style="width:100%;margin-top:10px">とじる</button></div></div></div>`}
 if(o.k==='unlock'){const u=byId(o.id);return`<div class="over">${confetti()}<div class="res"><span class="new pop">新しい すがた！</span><div class="v3d sm" data-g3="viewer|${u.id}|${o.v}|0" data-kind="viewer" data-uma="${u.id}" data-look="${o.v}"></div><h3 class="pop" style="font-size:26px">${LOOK[o.v]}</h3><p class="note">${esc(nameOf(u.id))}が もっと なつき<ruby>度<rt>ど</rt></ruby>に なった！（なつき<ruby>度<rt>ど</rt></ruby> ${o.v+1}/${MAXH}）</p><button class="go pop" data-a="close" style="width:100%">やったー！</button></div></div>`}
 if(o.k==='badge'&&o.list){const L=o.list;return`<div class="over">${confetti()}<div class="res"><span class="new pop" style="background:#ffb03a">バッジ ${L.length>1?L.length+'こ ':''}ゲット！</span><div class="blist">${L.map(b=>{const t=BTIER[b.t]||BTIER[1];return`<div class="bl"><div class="bigbadge sm">${badgeSVG(b,true)}</div><div><b class="pop">${b.n}</b><small>${t[0]}・${b.d}</small>${b.reward?`<em>ごほうび：${b.reward}</em>`:''}</div></div>`}).join('')}</div><button class="go pop" data-a="close" style="width:100%">やったー！</button></div></div>`}
 if(o.k==='resume'){const o2=o.o;const u=byId(o2.umaId);return`<div class="over"><div class="res"><span class="new pop" style="background:#59c8f5">とちゅうの たんけん</span><h3 class="pop" style="font-size:24px">つづきから やる？</h3><p class="note">${AR(o2.area).n}で ${SUB(o2.subj).n} ${DIFF[o2.diff].s}の たんけんが、もんだい ${o2.i+1}/${o2.qs.length} の ところで とまっているよ。</p><div class="row"><button class="go pop" data-a="resume">つづきから</button><button class="sub" data-a="noresume">やめる</button></div></div></div>`}
 if(o.k==='badge'){const t=BTIER[o.b.t]||BTIER[1];return`<div class="over">${confetti()}<div class="res"><span class="new pop" style="background:${t[2]}">${t[0]} バッジ ゲット！</span><div class="bigbadge">${badgeSVG(o.b,true)}</div><h3 class="pop" style="font-size:26px">${o.b.n}</h3><p class="note">${o.b.d}</p>${o.b.reward?`<p class="brew">ごほうび：${o.b.reward}</p>`:''}<button class="go pop" data-a="close" style="width:100%">やったー！</button></div></div>`}
 if(o.k==='edet'){const e=EBY[o.id];if(!e)return'';const z=e[0],sym=e[1];const on=!!S.el[sym];const cat=ECAT[e[4]];const x=EX[sym]||['s','',''];const ph=EPH[z];const st=ESTATE[x[0]];const cg=ecgOf(e);const mode=o.mode||'atom';
  const near=ELEM.filter(q=>Math.abs(q[0]-z)===1).map(q=>`<button class="sub small" data-a="edet" data-v="${q[1]}">${q[0]<z?'◀':''} ${q[1]} ${q[2]} ${q[0]>z?'▶':''}</button>`).join('');
  const uses=(x[2]||'').split('|').filter(Boolean).map(u=>`<span>${erbT(u)}</span>`).join('');
  const photos=ph?`<div class="ephs ${ph[1]?'two':''}"><figure class="eph"><img src="elem/${z}.webp" alt="${e[2]}" loading="lazy" decoding="async"><figcaption>${erbT(x[3])||erb(e)+'の しゃしん'}</figcaption></figure>${ph[1]?`<figure class="eph"><img src="elem/${z}b.webp" alt="" loading="lazy" decoding="async"><figcaption>${erbT(x[4])}</figcaption></figure>`:''}</div>${ph[1]?`<div class="ecreds"><p class="ecred">${epdOf(z,0)}</p><p class="ecred">${epdOf(z,1)}</p></div><p class="ecred">しゃしん：images-of-elements.com</p>`:`<p class="ecred">しゃしん：images-of-elements.com（${epdOf(z,0)}）</p>`}`:`<div class="ephs"><div class="eph nophoto" style="background:${cat[1]}">${eph(z,'big')}<span>この げんそは とても めずらしくて、<br>しゃしんが ないんだ。下の CGは そうぞうだよ</span></div></div>`;
  const dark=cg.k==='gas'||cg.k==='mystery'||mode==='atom';
  const sh=ESH[z-1],nn=Math.max(0,EMASS[z-1]-z);const g3=want3D()?`<div class="v3d e3d" data-g3="elem|${sym}|${mode}" data-kind="elem" data-sym="${sym}"></div>`:`<div class="v3d e3d nogl"><p class="note">3Dは オフに なっているよ（おうちの人の ページで かえられる）</p></div>`;
  return`<div class="over"><div class="res two edet"><div class="rL">${photos}<div class="tabs etabs"><button class="tab" data-a="emode" data-v="sample" ${mode==='sample'?'aria-pressed="true"':''}>CGで 見る</button><button class="tab" data-a="emode" data-v="atom" ${mode==='atom'?'aria-pressed="true"':''}>原子の 中を 見る</button></div>${g3}<p class="note" style="margin:4px 0 0">${mode==='atom'?`まん中の 赤い つぶが <b>ようし ${z}こ</b>${nn?`、はい色の つぶが <b>ちゅうせいし ${nn}こ</b>`:'（ちゅうせいしは ないよ）'}。${z+nn>ENUC?'つぶは へらして かいているよ。':''}まわりを <b>でんし ${z}こ</b>が ${sh.length}だんに 分かれて まわっているよ（${sh.join('・')}）`:'ゆびで まわして 見られるよ'}</p></div>
  <div class="rR"><div class="ehead"><div class="ecard mini" style="background:${on?cat[1]:'#e9e9ee'}"><i>${z}</i><b>${sym}</b></div><div><h3 class="pop" style="font-size:26px;margin:0">${erb(e)}</h3><p class="note" style="margin:2px 0">${z}番 ・ ${cat[0]}</p><span class="estate" style="background:${st[2]}">${st[1]} ${x[0]==='u'?'ふだんの すがたは':'ふだんは'} ${st[0]}</span></div></div>
  <div class="facts">${FACT('どんな すがた？','#2a95c4',erbT(x[1]))}${uses?`<div class="fact"><i style="background:#e0902a">つかわれて いる もの</i><div class="euse">${uses}</div></div>`:''}${e[5]?FACT('まめちしき','#7a4ad0',erbT(e[5])):''}</div>
  <p class="brew" style="${on?'':'color:var(--mute)'}">${on?`げんそカード ${S.el[sym]}まい もっているよ`:'「げんそ」の たんけんで 正かいすると、カードに 色が つくよ'}</p>
  <div class="btns2" style="margin:8px 0">${near}</div><button class="sub" data-a="close" style="width:100%">とじる</button></div></div></div>`}
 if(o.k==='bdet'){const b=BADGES.find(x=>x.id===o.id);if(!b)return'';const on=!!S.badges[b.id];const hid=b.h&&!on;const st=bStat();const p=bProg(b,st);const t=BTIER[b.t]||BTIER[1];return`<div class="over"><div class="res"><span class="new pop" style="background:${t[2]}">${t[0]} バッジ</span><div class="bigbadge">${badgeSVG(b,on)}</div><h3 class="pop" style="font-size:26px">${hid?'？？？':b.n}</h3><p class="note">${hid?b.h:b.d}</p>${on?`<p class="brew">${S.badges[b.id]} に ゲット！</p>`:hid?`<p class="brew">ひみつの バッジ。じょうけんを みたすと ゲット！</p>`:`<div class="bp big"><b style="width:${Math.round(p.r*100)}%"></b></div><p class="brew">あと ${p.g-p.c}（${p.c} / ${p.g}）</p>`}<p class="note">ごほうび：えさ +${t[1]}${b.t>=3?' と おみやげ':''}</p><button class="sub" data-a="close" style="width:100%">とじる</button></div></div>`}
 const left=UMA.filter(u=>!S.cap[u.id]).length,u=o.u;
 const pm=o.cor===o.nq?`${o.nq}もん ぜんぶ 正かい！ ていねいに 考えたね。`:o.cor>=o.nq*.6?'よく がんばったね！ まちがえた もんだいは リベンジで とりかえそう。':o.cor>=1?'さいごまで やりきったのが すごい！ まちがいは のびる たね だよ。':'むずかしかったね。でも ちょうせんした きみは えらい！';
 const sug=o.sug>=0?`<button class="sub w" data-a="setd" data-v="${o.sug}">${o.sug>S.diff?`ずっと 正かい！ つぎは ${DIFF[o.sug].s} に ちょうせん？`:`${DIFF[o.sug].s} で れんしゅう して みる？`}</button>`:'';
 return`<div class="over"><div class="res two enc"><div class="rL"><div class="enc3d" data-g3="enc|${u.id}|${o.got?1:0}|${o.t}" data-kind="enc"><div class="pet2d" data-thumb="${u.id}" data-look="0" data-sil="${o.got?0:1}"></div></div><h3 class="pop" style="color:${o.got?'var(--good)':'var(--sky2)'}">${o.got?`${u.n}を つかまえた！`:`${S.cap[u.id]?u.n:'UMA'}に にげられた…`}</h3>${o.got&&!o.dup?`<span class="new pop">図かんに とうろく！ ${ZNO(u)}</span>`:''}<div>${o.got||S.cap[u.id]?`<span class="zno2">${ZNO(u)}</span>`:''}${rareTag(u.r)}${o.got?hearts(heart(u.id)):''}</div></div><div class="rR">
 <p class="pmsg">${pm}</p>
 <p class="note">${o.got?(o.dup?`また 会えた！ なつき<ruby>度<rt>ど</rt></ruby>が 上がったよ。${o.unlock>=0?'新しい すがたが 見られるように なった！':''}`:u.ft):`あと ${o.short}pt だった！ この UMAは また ${AR(S.area).n}に 来るよ。`}</p>
 ${o.got?`<div class="mame"><i class="pop">まめちしき</i> ${u.mm}</div>`:`<div class="mame"><i class="pop">ヒント</i> ${u.pl.split('（')[0]}の 話が ある UMAみたい。</div>`}
 <span class="pill">${IC.food}正かい ${o.cor}/${o.nq||5}・えさ +${o.food}</span>${o.badges&&o.badges.length?`<span class="pill" style="background:#fff3d6">🏅 新しい バッジ ${o.badges.length}こ！（とじると 見られるよ）</span>`:''}
 ${o.gains.length?`<div class="gets">${o.gains.map(([c,t,r],i)=>`<div class="${c}"${c==='dk'?' data-a="dk" role="button" tabindex="0"':''} style="animation-delay:${.15+i*.12}s"><span>${t}</span>${c==='dk'?`<b>${r||''} 見る ▶</b>`:r?`<b>${r}</b>`:''}</div>`).join('')}</div>`:''}
 ${o.got&&!o.dup?`<p class="note">まだ 見つけて いない UMA は あと ${left}しゅるい</p>`:''}
 ${sug}
 <div class="row">${(()=>{const dl=dcLeft(S.subj,S.diff);return dl?`<button class="go pop" data-a="again" style="font-size:20px">${o.ng?'リベンジ！':'もう一回'}<small>きょう あと ${dl}回</small></button>`:`<button class="go pop" data-a="close" style="font-size:20px">ほかの たんけんへ<small>${SUB(S.subj).n} ${DIFF[S.diff].s}は きょう おわり</small></button>`})()}<button class="sub" data-a="${o.got?'tozk':'close'}">${o.got?'図かんへ':'もどる'}</button></div></div></div></div>`}
function confetti(){return`<div class="confetti">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;background:${['#e5484d','#ffd23f','#59c8f5','#8fd14f','#ff8fc0','#b88cff'][i%6]};animation-delay:${(i%7)*.15}s;animation-duration:${2.4+(i%5)*.3}s"></i>`).join('')}</div>`}

/* ===================== ぜんぶを 書く ===================== */
/* たんけん中は 画面を ぜんぶ 作りなおさず、もんだいの カードと ゲージだけ 入れかえる（3Dの 画面は そのまま＝答えた ときの 反応が 早い） */
function patchBattle(app,html){const main=app.querySelector('main');if(!main||app.dataset.mode!=='b')return false;const t=document.createElement('template');t.innerHTML=html;const nL=t.content.querySelector('.bL'),nR=t.content.querySelector('.bR'),oL=main.querySelector(':scope>.bL'),oR=main.querySelector(':scope>.bR');if(!nL||!nR||!oL||!oR)return false;
 const oS=oL.querySelector(':scope>.scene'),nS=nL.querySelector(':scope>.scene');if(!oS||!nS||oS.dataset.g3!==nS.dataset.g3)return false;
 /* 計算スペース：同じ もんだいの 間は 同じ キャンバスを つかいつづける（書いた ものが きえない・ちらつかない） */
 const oK=main.querySelector('.kpad'),nK=t.content.querySelector('.kpad');if(oK&&nK&&oK.dataset.q===nK.dataset.q)nK.replaceWith(oK);
 oS.className=nS.className;oS.querySelectorAll(':scope>.qnum,:scope>.tag,:scope>.cheer,:scope>.plus').forEach(e=>e.remove());while(nS.firstChild)oS.appendChild(nS.firstChild);
 while(oS.nextSibling)oS.nextSibling.remove();while(nS.nextSibling)oL.appendChild(nS.nextSibling);oR.replaceWith(nR);return true}
function afterRender(){if(B){const q=B.qs[B.i];if(document.getElementById('kc')){bindK();drawK()}if(q.type==='wr')bindW();if((q.type==='num'||q.type==='hs')&&S.inp==='pen'){bindN();if(q.type==='hs')bindH()}}}
function render(){const app=document.getElementById('app');
 if(window.GFX&&window.GFX.quiet)window.GFX.quiet(!!B&&!over);
 const body=B?vBattle():tab==='go'?vGo():tab==='care'?vCare():tab==='zk'?vZk():tab==='note'?vNote():tab==='badge'?vBadge():vAdmin();
 if(B&&!over&&patchBattle(app,body)){const sb=app.querySelector('.chip.snd');if(sb)sb.innerHTML=S.snd?IC.on:IC.off;afterRender();document.querySelectorAll('.qart[data-uma]').forEach(el=>{el.dataset.thumb=el.dataset.uma;el.dataset.look=0});sync3D();fillThumbs();return}
 app.className=(B?'inb':'t-'+tab)+(over?' hasover':'');
 app.innerHTML=`<header class="top"><div class="topIn"><div class="brand">${IC.logo}<h1 class="pop">UMAたんけんたい</h1></div><div class="chips"><button class="chip snd" data-a="snd" aria-label="音">${S.snd?IC.on:IC.off}</button><div class="chip" aria-label="えさ">${IC.food}<b class="pop">${S.food}</b><small>えさ</small></div><div class="chip" aria-label="見つけた UMA">${IC.paw}<b class="pop">${Object.keys(S.cap).filter(k=>byId(k)).length}</b><small>/${UMA.length}<br>UMA</small></div></div></div></header>
 ${B?'':`<nav class="nav"><div>${[['go','たんけん',IC.home],['care','そだてる',IC.food],['zk','図かん',IC.book],['note','にがて',IC.note],['badge','バッジ',IC.badge],['admin','おうちの人',IC.lock]].map(([k,n,ic])=>`<button class="${tab===k?'on':''}" data-a="tab" data-v="${k}">${ic}<span>${n}</span>${k==='note'&&S.ng.length?`<i class="nb">${S.ng.length}</i>`:''}</button>`).join('')}</div></nav>`}
 <main>${body}</main>${over?vOver():''}`;
 app.dataset.mode=B&&!over?'b':'';afterRender();
 document.querySelectorAll('.qart[data-uma]').forEach(el=>{el.dataset.thumb=el.dataset.uma;el.dataset.look=0});
 sync3D();fillThumbs();if(!B&&tab==='go'&&window.GFX&&window.GFX.warm&&want3D())window.GFX.warm({area:S.area,partner:byId(S.partner),look:lookOf(S.partner)})}

/* ===================== たんけん（バトル） ===================== */
function pickUma(area,d){
 if(S.esc&&S.esc.area===area&&!S.cap[S.esc.id]&&byId(S.esc.id))return byId(S.esc.id);
 const kinds=Object.keys(S.cap).length;const leg=UMA.filter(u=>u.a==='*');
 const E0=effOf();const sup=UMA.filter(u=>u.r===4),leg3=leg.filter(u=>u.r===3),lnew3=leg3.filter(u=>!S.cap[u.id]);
 /* でんせつ・スーパーでんせつは ★★★ いじょう。★★★★は もっと 会いやすい。会えない 回が つづいたら（★★★は 4回、★★★★は 3回）、つぎは かならず でんせつに 会える */
 if(d>=2){const sp=d>=3,lN=leg3.filter(u=>S.cap[u.id]).length,open=sup.filter((u,i)=>lN>=SUPN(i)),snew=open.filter(u=>!S.cap[u.id]);
  if(open.length&&Math.random()<(snew.length?(sp?.25:.15):(sp?.05:.03))+E0.legend){S.lp=0;return pick(snew.length?snew:open)}
  const sure=(S.lp||0)>=(sp?3:4)&&lnew3.length;
  if(kinds>=3&&(sure||Math.random()<(lnew3.length?(sp?.4:.25):(sp?.08:.05))+E0.legend)){S.lp=0;return pick(lnew3.length?lnew3:leg3)}
  S.lp=(S.lp||0)+1}
 const o=DIFF[d].odds,x=Math.min(100,R(1,100)+E0.rare),r=x<=o[0]?0:x<=o[0]+o[1]?1:2;
 let pool=UMA.filter(u=>u.a===area&&u.r===r);for(let rr=r-1;rr>=0&&!pool.length;rr--)pool=UMA.filter(u=>u.a===area&&u.r===rr);/* その エリアに いない レアどは 1つ 下の レアどに */if(!pool.length)pool=UMA.filter(u=>u.a===area);if(!pool.length)pool=UMA.filter(u=>u.r<3);const nw=pool.filter(u=>!S.cap[u.id]);if(nw.length)pool=nw;return pick(pool)}
/* たんけんの とちゅうを おぼえておく（アプリが とじられても つづきから できる） */
const RKEY='uma-tanken-round';
function saveRound(){if(!B)return;try{const o={v:1,t:Date.now(),umaId:B.uma.id,qz:B.qz||0,drill:B.drill||0,re:B.re,dan:B.dan,qs:B.qs,rvMode:B.rvMode,i:B.i,pts:B.pts,streak:B.streak,res:B.res,lv0:B.lv0,fixed:B.fixed,lv0p:B.lv0p,lvup:B.lvup,hintLeft:B.hintLeft,E:B.E,retryUsed:B.retryUsed,shieldUsed:B.shieldUsed,dbl:B.dbl,t0:B.t0,hide:B.hide||0,subj:S.subj,diff:S.diff,area:S.area,gains};localStorage.setItem(RKEY,JSON.stringify(o))}catch(e){}}
function clearRound(){try{localStorage.removeItem(RKEY)}catch(e){}}
function loadRound(){try{const o=JSON.parse(localStorage.getItem(RKEY)||'null');if(!o||o.v!==1||!byId(o.umaId)||!Array.isArray(o.qs)||o.i>=o.qs.length)return null;if(Date.now()-o.t>12*3600e3)return null;return o}catch(e){return null}}
function resumeRound(o){S.subj=o.subj;S.diff=o.diff;S.area=o.area;gains=o.gains||[];B={uma:byId(o.umaId),re:o.re,dan:o.dan,qs:o.qs,rvMode:o.rvMode,i:o.i,pts:o.pts,streak:o.streak,res:o.res,lv0:o.lv0,fixed:o.fixed,lv0p:o.lv0p,lvup:o.lvup,hintLeft:o.hintLeft,E:o.E||effOf(),retryUsed:o.retryUsed,shieldUsed:o.shieldUsed,dbl:o.dbl,t0:o.t0,hide:o.hide||0};if(o.qz)B.qz=1;if(o.drill)B.drill=1;over=null;save();newQ();render();topQ();beep('start')}
function newQ(){const q=B.qs[B.i];B.input='';B.fb=null;B.qAt=performance.now();B.chosen=null;B.msg='';B.last=0;B.n={strokes:[],read:null};B.rm=[];B.rtq=0;B.thk=0;B.tip='';B.pre=0;B.preX=[];B.kp=null;
 B.cheer=B.i===0?(B.re?'この前 にげた UMAだ！':'がんばろう！'):q.rv?'にがてに リベンジ！':'';
 if(q.type==='hs'){clearTimeout(hTimer);B.h={ans:Array(q.n).fill(''),memo:Array(q.n).fill(''),st:Array(q.n).fill(false),cur:{r:'a',c:q.n-1},ink:[],pend:null,last:null}}
 if(q.type==='wr'){B.w={strokes:[],guide:S.diff===0,reveal:false,bad:-1,anim:null,tries:0}}saveRound()}
/* とっくん：パートナーと べんきょう（UMAは 出ない・1日の 回数に 入らない） */
function startDrill(subj){clearTimeout(timer);ensureDay();if(drillLeft()<=0){careMsg=`とっくんは 1日 ${DRILLCAP}回まで。また あした いっしょに やろう！`;beep('ng');render();return}S.subj=subj;tab='care';drillSync();S.drl.n++;S.drl.tot=(S.drl.tot||0)+1;careMsg='';gains=[];const u=byId(S.partner);
 B={uma:u,re:false,dan:null,qs:makeRound(false).slice(0,5),rvMode:false,drill:1,i:0,pts:0,streak:0,res:[],lv0:lvOf(S.subj),fixed:0,lv0p:plv(S.partner),lvup:0,hintLeft:0,E:effOf(),retryUsed:0,shieldUsed:0,dbl:0,t0:Date.now(),hide:Math.floor(Math.random()*9973)};B.hintLeft=B.E.hint;if(S.subj==='kuku'&&S.diff===0){B.dan=((S.kd||0)+8)%9;B.qs=B.qs.slice(0,5)}save();newQ();render();topQ();beep('start')}
function start(rvMode){clearTimeout(timer);ensureDay();if(dcLeft(S.subj,S.diff)<=0){homeMsg=`${SUB(S.subj).n}の ${DIFF[S.diff].s}は きょう もう ${dcapOf(S.diff)}回 やったよ。ほかの きょうかや むずかしさに ちょうせん しよう！`;over=null;B=null;tab='go';beep('ng');render();return}dcUse(S.subj,S.diff);homeMsg='';gains=[];const qz=S.subj==='umaq',u=qz?pick(UMA.filter(x=>x.r<3)):pickUma(S.area,S.diff);
 B={uma:u,re:!qz&&!!(S.esc&&S.esc.id===u.id),dan:null,qs:makeRound(!!rvMode),rvMode:!!rvMode,i:0,pts:0,streak:0,res:[],lv0:lvOf(S.subj),fixed:0,lv0p:plv(S.partner),lvup:0,hintLeft:0,E:effOf(),retryUsed:0,shieldUsed:0,dbl:0,t0:Date.now(),hide:Math.floor(Math.random()*9973)};B.hintLeft=B.E.hint;B.pts=B.E.start;if(qz){B.qz=1;B.pts=0}if(S.subj==='kuku'&&S.diff===0)B.dan=((S.kd||0)+8)%9;save();newQ();render();topQ();beep('start')}
function next(){clearTimeout(timer);if(!B)return;B.i++;if(B.i>=B.qs.length)finish();else{newQ();render();topQ()}}
function topQ(){const q=B&&B.qs[B.i];const penny=q&&(q.type==='wr'||((q.type==='num'||q.type==='hs')&&S.inp==='pen'));if(penny&&matchMedia('(orientation:portrait)').matches){const el=document.querySelector('.qcard');if(el){const y=el.getBoundingClientRect().top+scrollY-8;scrollTo(0,Math.max(0,y));return}}scrollTo(0,0);showAll(1)}
/* 画面が 下に のびて 切れた とき（計算スペース・答えを 書く ところ・ヒント・かいせつ・「つぎへ」ボタン）：切れない ところまで 自どうで おくる。
   上には もどさない。もんだい（まちがえた あとは かいせつ）の 頭が かくれる ほどは おくらない */
function showAll(now){if(!B||over)return;const kp=document.querySelector('.kpad'),tgt=(kp&&!LANDQ.matches)||document.querySelector('main>.bR .ncv')?document.querySelector('main>.bR'):document.querySelector('.nextb');
 let ov=tgt?tgt.getBoundingClientRect().bottom+14-innerHeight:0;
 /* 下に はりついた ボタンの 列（えらぶ ボタン・ペンの どうぐ）が もんだいの カードに かぶる とき（Safariの バーで 画面が ひくい ときの とけい・かん字の わく・ヒントの ボタン）：かぶらない ところまで おくる */
 {const qc=document.querySelector('main>.bR>.qcard');if(qc)for(const bar of document.querySelectorAll('main>.bR>.nbtns,main>.bR>.wtools,main>.bR>.keys,main>.bR>.chs')){const cs=getComputedStyle(bar);if(cs.position!=='sticky'||cs.bottom!=='0px'||!bar.offsetHeight)continue;ov=Math.max(ov,qc.getBoundingClientRect().bottom+6-bar.getBoundingClientRect().top)}}
 if(ov<=6)return;/* ヒントを ひらいて いる 間は、お話の 1行目までは おくって よい（「もんだい 1/5」の 行は かくれても よい） */
 const top=document.querySelector(B.fb==='x'?'.qcard .fix':B.tip?'.qcard .story':'.qcard')||document.querySelector('.qcard');
 const dy=Math.min(ov,top?top.getBoundingClientRect().top-8:ov);if(dy>6)scrollBy({top:dy,behavior:now?'auto':'smooth'})}
function judge(ok,chosen,msg){if(!B||B.fb)return;const q=B.qs[B.i],E=B.E;
 if(!ok&&E.retry>B.retryUsed&&!B.rtq){B.retryUsed++;B.rtq=1;B.cheer='わざ！ もう一回 チャンス！';if(q.type==='ch'&&chosen)B.rm.push(chosen);B.input='';if(B.h){clearTimeout(hTimer);B.h.ans=B.h.ans.map(()=>'');B.h.cur={r:'a',c:q.n-1};B.h.pend=null;B.h.last=null}if(B.w){B.w.strokes=[];B.w.redo=0}if(B.n){B.n.strokes=[];B.n.read=null}beep('retry');render();return}
 B.chosen=chosen;B.msg=msg||'';const same=x=>x.s===S.subj&&x.q.key===q.key;let sk='';
 if(ok&&q.m&&q.m.op==='genso'&&EBY[q.m.sym]){const e=EBY[q.m.sym];if(!S.el[e[1]]){S.el[e[1]]=1;if(!B.msg)B.msg=`げんそカード「${e[1]} ${e[2]}」を ゲット！ 図かんの「げんそ ずかん」で 見られるよ`;setTimeout(()=>beep('coin'),500)}else S.el[e[1]]++}
 if(B.qz){if(ok){B.streak++;B.last=Math.max(1,Math.round(DIFF[S.diff].p*.2));S.sc.umaq=(S.sc.umaq||0)+1;B.praise=pick(PRAISE);B.cheer=pick(['ナイス！','くわしいね！','UMAはかせだ！']);B.pts+=B.last}else{B.streak=0;B.praise=pick(OSHII);B.cheer='ドンマイ！'}}
 else{
  if(ok){if(q.type==='wr'||((q.type==='num'||q.type==='hs')&&S.inp==='pen'))cnt('pen');if(S.subj==='bun'&&S.diff>=3)cnt('bunsup');B.streak++;B.last=DIFF[S.diff].p+pBonus()+(E.stat||0)+(B.streak>=3?(B.streak-2)*5+E.streak:0);S.sc[S.subj]=(S.sc[S.subj]||0)+1;S.bestStreak=Math.max(S.bestStreak||0,B.streak);
   if(E.home&&S.area===E.home){B.last+=5;sk='すみかの 力 +5'}if(E.night&&(S.area==='are'||S.area==='sora'||S.area==='machi')){B.last+=4;sk='夜の 力 +4'}if(E.double&&!B.dbl){B.dbl=1;B.last*=2;sk='わざ！ 点が 2ばい'}
   if(B.thk&&!E.wise)B.last=Math.ceil(B.last/2);
   {const lu=giveX(S.partner,(q.rv?2:1)*(E.xp?2:1)*(DIFF[S.diff].rw.xp||1));if(lu)B.lvup=lu}
   if(q.rv){B.last+=5;B.fixed++;S.ng=S.ng.filter(x=>!same(x));S.revOk=(S.revOk||0)+1;mUp('rv',1);B.cheer='にがて こくふく！';B.praise='リベンジ せいこう！'}
   else{B.praise=pick(PRAISE);B.cheer=sk||(B.streak>=3?`${B.streak}れんぞく！ すごい！`:pick(['ナイス！','いいね！','その ちょうし！']))}
   B.pts+=B.last;mUp('streak',B.streak,1);mUp('subjok',1)}
  else{if(E.shield>B.shieldUsed&&B.streak>0){B.shieldUsed++;B.cheer='わざ！ れんぞくを まもった';sk='shield'}else{B.streak=0;B.cheer='ドンマイ！'}B.praise=pick(OSHII);
   const e=S.ng.find(same);if(e){e.f=(e.f||1)+1;e.due=S.runs+[2,4,7,11][Math.min(3,e.f-1)]}else{const c={...q};delete c.rv;S.ng.push({s:S.subj,d:S.diff,due:S.runs+2,f:1,q:c});const mine=S.ng.filter(x=>x.s===S.subj);if(mine.length>12)S.ng.splice(S.ng.indexOf(mine[0]),1)}}}
 B.res.push(ok);logA(q,ok,chosen);B.fb=ok?'o':'x';beep(ok?(B.streak>=5?'streak':B.streak>=3?'ok3':B.streak===2?'ok2':'ok'):'ng');if(sk==='shield')setTimeout(()=>beep('shield'),250);else if(sk)setTimeout(()=>beep('power'),200);
 if(B.w){B.w.reveal=true;B.w.anim=null}
 const v=window.GFX&&window.GFX.current();if(v&&v.kind==='strip'){if(v.setLevel)v.setLevel(Math.min(3,B.streak));if(v.setProgress&&!B.qz)v.setProgress(B.pts/need(B.uma))}
 /* 保存は 少し あとで まとめて（タップの 反応を 先に する）。正かいの あとは すぐ つぎへ（タップすれば もっと 早く すすめる） */
 saveSoon();render();if(ok)timer=setTimeout(next,B.msg?1500:650);else showAll()}
function logA(q,ok,a){dkNote(q,ok);S.log=S.log||[];const m=q.m&&q.m.op==='x'?q.m.a:undefined;S.log.push({t:Date.now(),s:S.subj,d:S.diff,o:ok?1:0,k:String(q.key||'').slice(0,40),sh:String(q.show||'').replace(/<[^>]+>/g,'').slice(0,40),a:a==null?'':String(a).slice(0,16),ad:q.type==='hs'?(q.add?1:0):undefined,m,bk:q.m&&q.m.op==='wp'?q.m.k:undefined});if(S.log.length>900)S.log=S.log.slice(-900);
 /* 文しょうだい：しゅるい ごとの できぐあい（にがてな しゅるいを 少し 多めに 出す ため）。さいきんの 分を おもく 見る */
 if(q.m&&q.m.op==='wp'&&q.m.k){S.bk=S.bk||{};const r=S.bk[q.m.k]||[0,0];r[0]+=ok?1:0;r[1]++;if(r[1]>12){r[0]=Math.round(r[0]*80)/100;r[1]=Math.round(r[1]*80)/100}S.bk[q.m.k]=r}}
function finish(){
 if(B.drill){const cor=B.res.filter(Boolean).length,nq=B.qs.length,id=S.partner,u=byId(id);const math=MATHS.includes(S.subj);const k=math?'p':'w';const stUp=addStat(id,k,cor);const eUp=cor===nq?addStat(id,'e',3):0;const food=cor;S.food+=food;let bond=0;if(cor>=nq-1){bond=1;const un=giveF(id,1);if(un>=0)B.unl=un}
  const fav=favOf(id)===S.subj;if(fav&&cor>=3){addStat(id,k,2);giveF(id,1);bond++}
  S.rl=(S.rl||[]).concat({t:Date.now(),s:S.subj,d:S.diff,c:cor,n:nq,g:0,u:'',dr:1}).slice(-150);stampToday();mUp('drill',1);const bd=checkBadges();save();clearRound();
  over={k:'drill',cor,nq,food,bond,sk:k,stUp,eUp,fav,gains:gains.slice(),badges:bd,unl:B.unl};gains=[];B=null;render();setTimeout(()=>beep(cor===nq?'win':'ok'),150);return}
 if(B.qz){const cor=B.res.filter(Boolean).length,nq=B.qs.length,food=cor>=1?1:0,xp=cor>=Math.ceil(nq/2)?1:0;S.food+=food;S.runs++;if(xp)giveX(S.partner,1);S.rl=(S.rl||[]).concat({t:Date.now(),s:'umaq',d:S.diff,c:cor,n:nq,g:0,u:''}).slice(-150);stampToday();mUp('round',1);mUp('subj2',S.subj);const bd=checkBadges();save();clearRound();over={k:'quiz',cor,nq,food,xp,gains:gains.slice(),badges:bd};gains=[];B=null;render();setTimeout(()=>beep(cor===nq?'win':'ok'),150);return}
 const rank0=rankOf();const u=B.uma,got=B.pts>=need(u),cor=B.res.filter(Boolean).length,rw=DIFF[S.diff].rw,food=Math.round((cor*rw.c+(got?rw.cap:0)+(cor===B.qs.length?rw.pf:0))*(B.E.food?1.5:1))+(B.E.food2||0),hk=S.subj+S.diff;
 S.food+=food;S.runs++;let unlock=-1,dup=false;
 if(got){dup=!!S.cap[u.id];S.cap[u.id]=(S.cap[u.id]||0)+1;if(dup)unlock=giveF(u.id,3);else S.f[u.id]=0;if(S.esc&&S.esc.id===u.id)S.esc=null}
 else if(!S.cap[u.id]){const n=S.esc&&S.esc.id===u.id?(S.esc.n||0)+1:0;S.esc=n>=2?null:{id:u.id,area:S.area,n}}
 stampToday();mUp('round',1);mUp('subj2',S.subj);mUp('area2',S.area);if(S.diff>=2)mUp('hard',1);if(S.diff>=3)mUp('sup',1);if(got){mUp('catch',1);if(!dup)mUp('newuma',1)}
 /* バッジ用の きろく：行った エリア・★★★★を やった きょうか・1日の 回数と きょうかの 数 */
 {S.av=S.av||{};S.av[S.area]=1;if(S.diff>=3){S.supSub=S.supSub||{};S.supSub[S.subj]=1}dcSync();const ks=Object.keys(S.dc.n).filter(k=>S.dc.n[k]>0);if(new Set(ks.map(k=>k.slice(0,-1))).size>=5&&!(S.cnt&&S.cnt.day5))cnt('day5');if(ks.reduce((a,k)=>a+S.dc.n[k],0)>=10&&!(S.cnt&&S.cnt.day10))cnt('day10')}
 /* そだてる：ステータス・すきな きょうか・おねがい */
 {const id=S.partner,k=MATHS.includes(S.subj)?'p':'w';const up=addStat(id,k,cor);if(cor===B.qs.length)addStat(id,'e',3);const stn=STN.find(x=>x[0]===k);if(up)gains.push(['lv',`${nameOf(id)}の ${stn[1]}が Lv${up} に なった！`,stn[2]]);
  if(favOf(id)===S.subj&&cor>=3){const un=giveF(id,1);addStat(id,k,2);gains.push(['rv',`${nameOf(id)}の すきな「${SUB(S.subj).n}」！ なつき<ruby>度<rt>ど</rt></ruby> +1 ボーナス${un>=0?'・新しい すがたに なったよ':''}`,'♥ +1']);if(un>=0&&!B.unl)B.unl=un}
  const rq=reqSync();if(!rq.done&&rq.subj===S.subj&&cor>=3){rq.done=1;S.reqN=(S.reqN||0)+1;mUp('req',1);const it=byId(id).it;S.items[it]=(S.items[it]||0)+1;const un=giveF(id,1);addStat(id,'e',3);gains.push(['rv',`おねがい クリア！ ${nameOf(id)}が よろこんで ${ITN[it]}を くれた${un>=0?'・新しい すがたに なったよ':''}`,'♥ +1']);if(un>=0&&!B.unl)B.unl=un}}
 {const now=new Date(),h=now.getHours(),wd=now.getDay();if(S.diff>=2)cnt('hard');if(S.diff>=3){cnt('sup');if(cor===B.qs.length)cnt('suppf')}if(h<9)cnt('morning');if(h>=19)cnt('night');if(wd===0||wd===6)cnt('weekend');if(S.area==='are'||S.area==='machi')cnt('nightArea');if(got&&B.re)cnt('recap');if(B.dan!=null&&cor===B.qs.length){S.kdOk[B.dan]=1;cnt('kuku9')}}
 {const ks=Object.keys(ITN),drop=[pick(ks)];for(let i=0;i<B.E.item+(rw.it||0);i++)drop.push(pick(ks));if(cor===B.qs.length)drop.push(pick(ks));if(got)drop.push(u.it);drop.forEach(k=>S.items[k]=(S.items[k]||0)+1);cnt('items',drop.length);gains.push(['itm',`おみやげ：${drop.map(k=>ITN[k]).join('・')}`,''])}
 if(B.lvup){const sk=SK.filter(s=>s[0]<=B.lvup&&s[0]>B.lv0p),pn=nameOf(S.partner);gains.push(['lv',`${pn}が Lv${B.lvup} に なった！${sk.length?` わざ「${sk.map(s=>s[1]).join('・')}」を おぼえた！`:''}`,''])}
 if(cor===B.qs.length){S.perfects=(S.perfects||0)+1;mUp('perfect',1)}if(S.diff>=1)mUp('star',1);
 {const bond=(cor>=3?1:0)+(cor===B.qs.length?1:0)+(cor>=3?(rw.bond||0):0);if(bond){const un=giveF(S.partner,bond);gains.push(['rv',`いっしょに たんけんして なつき<ruby>度<rt>ど</rt></ruby> +${bond}！${un>=0?' 新しい すがたに なったよ':''}`,'♥ +'+bond]);if(un>=0&&unlock<0)B.unl=un}}
 if(B.fixed){const un=giveF(S.partner,B.fixed);gains.push(['rv',`にがてを ${B.fixed}こ こくふく！ ${nameOf(S.partner)}の なつき<ruby>度<rt>ど</rt></ruby>が 上がった！${un>=0?' 新しい すがたに なったよ':''}`,'♥ +'+B.fixed])}
 const lv1=lvOf(S.subj);if(lv1>B.lv0){S.food+=5;gains.push(['lv',`${SUB(S.subj).n} はかせ Lv${lv1} に レベルアップ！`,'えさ +5'])}
 /* できた！ノートに ふえた もの */
 if(B.dk&&B.dk.length)for(const a of B.dk)gains.push(['dk',`九九の ${a}のだん マスター！ 「できた！ノート」に 金の しるしが ついたよ`,'★']);
 if(B.dkk&&B.dkk.length){const ks=[...new Set(B.dkk)];gains.push(['dk',`「できた！ノート」に かん字が ${ks.length}こ ふえた（${ks.slice(0,8).join('・')}${ks.length>8?' ほか':''}）`,''])}
 const pb=S.pb[hk]||0;if(B.pts>pb){if(pb>0)gains.push(['pb',`じこベスト こうしん！ ${pb}pt → ${B.pts}pt`,'']);S.pb[hk]=B.pts}
 const nq=B.qs.length,c5=cor===nq?5:Math.min(4,Math.round(cor/nq*5)),h=S.hist[hk]=(S.hist[hk]||[]).concat(c5).slice(-3);
 const sug=S.diff<DIFF.length-1&&h.length>=2&&h.slice(-2).every(c=>c===5)?S.diff+1:S.diff>0&&c5<=1?S.diff-1:-1;
 const ng=S.ng.filter(x=>x.s===S.subj).length;S.bestRun=Math.max(S.bestRun||0,S.st.run||0);
 S.rl=(S.rl||[]).concat({t:Date.now(),s:S.subj,d:S.diff,c:cor,n:nq,g:got?1:0,u:u.id}).slice(-150);
 const bd=checkBadges();
 if(rankOf().r!==rank0.r){gains.push(['rank',`ランクアップ！ 「${rankOf().r[1]}」に なった！`,'']);setTimeout(()=>beep('rank'),1800)}
 save();clearRound();over={k:'res',u,got,food,cor,nq,short:need(u)-B.pts,dup,unlock,re:B.re,gains:gains.slice(),sug,ng,t:Date.now(),badges:bd,hide:B.hide||0};gains=[];B=null;render()}

/* ===================== 手書き：かん字 ===================== */
/* ===================== ペンで 書く：共通の しくみ =====================
   ・線は「ふえた ぶんだけ」かきたす（1本 かく たびに ぜんぶ かきなおすと、画数が ふえるほど ペンが おくれる）
   ・ペンを つかって いる ときは、手の ひらが さわっても 線に しない／画面を うごかさない／ボタンを おさない
   ・書いて いる 間は 3Dを 止めて、ペンの うごきを さいゆうせんに する */
let penAt=-1e9,penDown=false,penSeen=false,inkOffT=null;
const bigTouch=e=>e.pointerType==='touch'&&penSeen&&(e.width>46||e.height>46);
/* 手の ひら かも しれない タッチ（ペンが 下りて いる・はなして すぐ・ペンを つかう 子の 大きな せっしょく） */
const palmish=e=>e.pointerType==='touch'&&(penDown||performance.now()-penAt<450||(bigTouch(e)&&performance.now()-penAt<4000));
/* ペンが 画面に ふれて いるかを どこでも おぼえる（ボタンを ペンで おして いる ときの 手の ひらも むしする ため） */
document.addEventListener('pointerdown',e=>{if(e.pointerType==='pen'){penSeen=true;penDown=true;penAt=performance.now()}},true);
for(const t of['pointerup','pointercancel'])document.addEventListener(t,e=>{if(e.pointerType==='pen'){penDown=false;penAt=performance.now()}},true);
function inkBusy(on){clearTimeout(inkOffT);const H=document.documentElement;
 if(on){if(!H.classList.contains('inking'))H.classList.add('inking');if(window.GFX&&GFX.hold)GFX.hold(true)}
 else inkOffT=setTimeout(()=>{H.classList.remove("inking");if(window.GFX&&GFX.hold)GFX.hold(false)},1200)}
/* 書いて いる 間（と その すぐ あと）は、手の ひらで 画面が スクロール しない ように する */
document.addEventListener('touchmove',e=>{if(e.cancelable&&document.documentElement.classList.contains('inking'))e.preventDefault()},{passive:false});
/* o: can()＝今 書いて よいか / list()＝線の ならび / map(x,y,rect)＝画面の 点→きろくする 点 / px(p,W,H)＝きろく→画面 / style(ctx,W,H) / start(p,e)＝線を 作って かえす / end(s)＝1本 書きおわり / full()＝ぜんぶ かきなおす / changed()＝線が へった とき */
function inkPad(cv,o){if(!cv||cv.dataset.b)return;cv.dataset.b=1;let cur=null,pid=null,ptype='',rect=null,drawn=0,raf=0,usedPen=false;
 const P=e=>o.map(e.clientX-rect.left,e.clientY-rect.top,rect);
 const flush=()=>{raf=0;if(!cur||!rect)return;const x=cv.getContext('2d'),dpr=window.devicePixelRatio||1,W=rect.width,H=rect.height;x.setTransform(dpr,0,0,dpr,0,0);o.style(x,W,H);x.lineCap=x.lineJoin='round';x.beginPath();const a=Math.max(0,drawn-1),p0=o.px(cur[a],W,H);x.moveTo(p0[0],p0[1]);for(let i=a+1;i<cur.length;i++){const q=o.px(cur[i],W,H);x.lineTo(q[0],q[1])}if(cur.length===1)x.lineTo(p0[0]+.1,p0[1]);x.stroke();drawn=cur.length};
 const later=()=>{if(!raf)raf=requestAnimationFrame(flush)};
 /* 手の ひらで ついた 線を とりのぞく */
 const dropPalm=()=>{const L=o.list(),now=performance.now();let n=0;for(let i=L.length-1;i>=0;i--)if(L[i]._palm||(L[i]._touch&&now-L[i]._touch<1500)){L.splice(i,1);n++}if(n){if(o.changed)o.changed();else o.full()}};
 cv.addEventListener('pointerdown',e=>{if(!o.can())return;const pen=e.pointerType==='pen',now=performance.now();
  if(pen){if(cur&&ptype!=='pen'){cur._palm=1;cur=null;pid=null}/* ペンより 先に ついた 手の ひら */dropPalm();penSeen=true;usedPen=true;penDown=true;penAt=now}
  else if(e.pointerType==='touch'){if(palmish(e)||(usedPen&&now-penAt<8000))return}
  if(cur)return;/* もう 1本 書いて いる とちゅう（2本目の ゆびは つかわない） */
  e.preventDefault();rect=cv.getBoundingClientRect();pid=e.pointerId;ptype=e.pointerType;try{cv.setPointerCapture(pid)}catch(_){}
  const s=o.start(P(e),e);if(!s){pid=null;if(pen)penDown=false;return}
  /* ペンを つかう 子の ゆびの 線は「手の ひら かも」と おぼえて おき、つぎに ペンが 下りたら けす */
  if(e.pointerType==='touch'){s._touch=now;if(penSeen)s._palm=1}
  cur=s;drawn=0;inkBusy(true);later()});
 cv.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==pid)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():null;if(evs&&evs.length)for(const ev of evs)cur.push(P(ev));else cur.push(P(e));if(e.pointerType==='pen')penAt=performance.now();later()});
 const end=e=>{if(!cur||e.pointerId!==pid)return;const s=cur;cur=null;pid=null;if(e.pointerType==='pen'){penDown=false;penAt=performance.now()}if(raf){cancelAnimationFrame(raf);raf=0}inkBusy(false);o.end(s,e)};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 requestAnimationFrame(o.full);new ResizeObserver(()=>o.full()).observe(cv)}
function drawW(){const cv=document.getElementById('wc');if(!cv||!B||!B.w)return;const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.strokeStyle='#e2d6b8';x.lineWidth=1.5;x.setLineDash([6,6]);x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);
 const q=B.qs[B.i],ref=REF[q.ch];
 const line=(pts,col,w,frac=1)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();let tot=0;for(let i=1;i<pts.length;i++)tot+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const L=tot*frac;let acc=0;pts.forEach((p,i)=>{const X=p[0]/100*W,Y=p[1]/100*H;if(!i){x.moveTo(X,Y);return}const pr=pts[i-1],sl=Math.hypot(p[0]-pr[0],p[1]-pr[1]);if(acc+sl<=L){x.lineTo(X,Y);acc+=sl}else if(acc<L){const t=(L-acc)/sl;x.lineTo((pr[0]+(p[0]-pr[0])*t)/100*W,(pr[1]+(p[1]-pr[1])*t)/100*H);acc=L}});if(pts.length===1)x.lineTo(pts[0][0]/100*W+.1,pts[0][1]/100*H);x.stroke()};
 const nums=(upto,col)=>{x.font=`800 ${Math.round(W*.06)}px "M PLUS Rounded 1c",sans-serif`;x.textAlign='center';x.textBaseline='middle';const placed=[];ref.slice(0,upto).forEach((r,i)=>{let p=r.p[0];if(placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<8)&&r.p[1]){const d=[r.p[1][0]-p[0],r.p[1][1]-p[1]],l=Math.hypot(...d)||1;p=[p[0]+d[0]/l*10,p[1]+d[1]/l*10]}placed.push(p);x.fillStyle='#fff';x.strokeStyle=col;x.lineWidth=3;x.strokeText(String(i+1),p[0]/100*W-W*.05,p[1]/100*H-H*.04);x.fillStyle=col;x.fillText(String(i+1),p[0]/100*W-W*.05,p[1]/100*H-H*.04)})};
 if(B.w.anim){const t=(performance.now()-B.w.anim)/550,k=Math.floor(t);ref.forEach((r,i)=>{if(i<k)line(r.p,'#ff9447',W*.06);else if(i===k)line(r.p,'#ff9447',W*.06,t-k)});nums(Math.min(ref.length,k+1),'#c2410c');if(k<ref.length)requestAnimationFrame(drawW);else{B.w.anim=null;setTimeout(drawW,600)}return}
 if(B.w.guide&&!B.w.reveal){ref.forEach(r=>line(r.p,'#f5c6da',W*.075));nums(ref.length,'#d6428a')}
 if(B.w.reveal){ref.forEach((r,i)=>line(r.p,i===B.w.bad?'#e5484d':'#b7e3c3',W*.07))}
 B.w.strokes.forEach(s=>line(s,'#24323b',W*.065));
 const c=document.getElementById('wcount');if(c)c.textContent=B.w.strokes.length}
function bindW(){inkPad(document.getElementById('wc'),{can:()=>!!(B&&B.w&&!B.fb),list:()=>B.w.strokes,
 map:(x,y,r)=>[x/r.width*100,y/r.height*100,performance.now()],px:(p,W,H)=>[p[0]/100*W,p[1]/100*H],
 style:(x,W)=>{x.strokeStyle='#24323b';x.lineWidth=W*.065},
 start:pt=>{/* まちがえた あとの 書きなおし：書きはじめたら 前の 字は 自どうで きえる */if(B.w.redo){B.w.redo=0;B.w.strokes=[];drawW()}const s=[pt];B.w.strokes.push(s);const c=document.getElementById('wcount');if(c)c.textContent=B.w.strokes.length;beep('write');return s},
 end:()=>drawW(),full:drawW})}
/* ===================== 手書き：計算スペース（文しょうだい） =====================
   書いた 線は「さいしょに 書いた ときの キャンバスの 大きさ」を ものさしに して おぼえる。
   画面を 回して 大きさが かわっても、ぜんたいを 同じ わりあいで のびちぢみ させる（切れない・ゆがまない） */
const kK=(W,H)=>{const M=B.kp;if(!M.s.length||!M.W){M.W=W;M.H=H;return 1}return Math.min(W/M.W,H/M.H)};
function drawK(){const cv=document.getElementById('kc');if(!cv||!B)return;const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const M=B.kp;if(!M||!M.s.length)return;const k=kK(W,H);
 x.strokeStyle='#24323b';x.lineWidth=3.4;x.lineCap=x.lineJoin='round';M.s.forEach(s=>{x.beginPath();s.forEach((p,i)=>{i?x.lineTo(p[0]*k,p[1]*k):x.moveTo(p[0]*k,p[1]*k)});if(s.length===1)x.lineTo(s[0][0]*k+.1,s[0][1]*k);x.stroke()})}
function bindK(){const cv=document.getElementById('kc');if(!cv||!B)return;if(!B.kp)B.kp={W:0,H:0,s:[]};
 inkPad(cv,{can:()=>!!(B&&B.kp),list:()=>B.kp.s,
 map:(x,y,r)=>{const k=kK(r.width,r.height);return[x/k,y/k]},px:(p,W,H)=>{const k=kK(W,H);return[p[0]*k,p[1]*k]},
 style:x=>{x.strokeStyle='#24323b';x.lineWidth=3.4},
 start:pt=>{const s=[pt];B.kp.s.push(s);return s},
 end:()=>{},changed:drawK,full:drawK})}
/* ===================== 手書き：数字 ===================== */
function drawN(){const cv=document.getElementById('nc');if(!cv||!B||!B.n)return;const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 x.strokeStyle='#e2d6b8';x.setLineDash([6,6]);x.lineWidth=1.5;x.beginPath();x.moveTo(0,H*.5);x.lineTo(W,H*.5);x.stroke();x.setLineDash([]);
 x.strokeStyle='#2f7fd8';x.lineWidth=Math.max(5,W*.03);x.lineCap=x.lineJoin='round';B.n.strokes.forEach(s=>{x.beginPath();s.forEach((p,i)=>{i?x.lineTo(p[0]/100*H,p[1]/100*H):x.moveTo(p[0]/100*H,p[1]/100*H)});if(s.length===1)x.lineTo(s[0][0]/100*H+.1,s[0][1]/100*H);x.stroke()})}
let nTimer=null;
/* 書きおわって 少し したら 読む */
function nRead(){clearTimeout(nTimer);nTimer=setTimeout(()=>{if(!B||!B.n)return;const d=B.n.strokes.length?readNumber(B.n.strokes):null;B.n.read=d;const el=document.getElementById('nread');if(el)el.textContent=!B.n.strokes.length?'ここに 数字を 書いてね':d==null?'もう一ど 書いてね':`「${d}」かな？ よければ「答える」、ちがったら「けす」で 書きなおしてね`;syncSlot()},380)}
function bindN(){/* たても よこも 同じ ものさし（高さ=100）で はかる。形が ゆがまない */
 inkPad(document.getElementById('nc'),{can:()=>!!(B&&B.n&&!B.fb),list:()=>B.n.strokes,
 map:(x,y,r)=>[x/r.height*100,y/r.height*100],px:(p,W,H)=>[p[0]/100*H,p[1]/100*H],
 style:(x,W)=>{x.strokeStyle='#2f7fd8';x.lineWidth=Math.max(5,W*.03)},
 start:pt=>{clearTimeout(nTimer);const s=[pt];B.n.strokes.push(s);return s},
 end:()=>{drawN();nRead()},changed:()=>{drawN();nRead()},full:drawN})}
/* 書いた ものを いますぐ 読んで スロットに 入れる（答えるボタンを すぐ おしても、さいごの 数字が おちない ように） */
function nFlush(){if(!B||!B.n)return;clearTimeout(nTimer);if(B.n.strokes.length){B.n.read=readNumber(B.n.strokes)}if(B.n.read!=null)nCommit()}
function nCommit(){if(!B||!B.n||B.n.read==null)return;const q=B.qs[B.i],str=String(B.n.read);if(q.type==='hs'){B.h.cur={r:'a',c:q.n-1};B.h.dir=-1;for(let i=str.length-1;i>=0;i--)typeDigit(str[i])}else{for(const ch of str)typeDigit(ch)}B.n.strokes=[];B.n.read=null;drawN();const el=document.getElementById('nread');if(el)el.textContent='つづきを 書くか、「答える」を おしてね';beep('stroke')}
/* ===================== 筆算：答えの はこに ペンで そのまま 書く =====================
   紙と 同じ ように、はこの 中に 数字を 書くと その はこに 入る。はこの 外（まわり・上の メモの はこ）に 書いた 線は メモと して のこる */
let hTimer=null;
function hGeo(){const cv=document.getElementById('hc');if(!cv)return null;const r=cv.getBoundingClientRect();return{W:r.width,H:r.height,cells:[...document.querySelectorAll('.hs .ans')].map((b,i)=>{const q=b.getBoundingClientRect();return{c:i,x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height}})}}
function drawH(){const cv=document.getElementById('hc');if(!cv||!B||!B.h)return;const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.lineCap=x.lineJoin='round';
 const ln=(s,col,w)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();s.forEach((p,i)=>{i?x.lineTo(p[0]*W,p[1]*H):x.moveTo(p[0]*W,p[1]*H)});if(s.length===1)x.lineTo(s[0][0]*W+.1,s[0][1]*H);x.stroke()};
 (B.h.ink||[]).forEach(s=>ln(s,'#2f7fd8',3.6));if(B.h.pend)B.h.pend.s.forEach(s=>ln(s,'#24323b',5.5))}
function hFinal(){clearTimeout(hTimer);if(!B||!B.h||!B.h.pend)return;const h=B.h,p=h.pend;h.pend=null;const cv=document.getElementById('hc'),W=cv?cv.clientWidth:1,H=cv?cv.clientHeight:1,g=p.geo;
 const bt=document.querySelectorAll('.hs .ans')[p.c];if(bt)bt.classList.remove('wr');
 if(p.s.length&&g){const d=readDigit(p.s.map(s=>s.map(q=>[(q[0]*W-g.x)/g.h*100,(q[1]*H-g.y)/g.h*100])));
  if(d==null){toast('うまく 読めなかったよ。はこの 中に もう一ど 書いてね');beep('ng')}else{h.ans[p.c]=String(d);h.last={c:p.c,s:p.s,t:performance.now()};beep('stroke')}}
 syncHs();drawH()}
function hFlush(){if(B&&B.h&&B.h.pend)hFinal()}
function bindH(){const cv=document.getElementById('hc');let geo=null,ansS=false,t0=0,p0=[0,0];
 inkPad(cv,{can:()=>!!(B&&B.h&&!B.fb&&S.inp==='pen'),list:()=>B.h.ink,
 map:(x,y,r)=>[x/r.width,y/r.height],px:(p,W,H)=>[p[0]*W,p[1]*H],
 style:x=>{x.strokeStyle=ansS?'#24323b':'#2f7fd8';x.lineWidth=ansS?5.5:3.6},
 start:(pt,e)=>{geo=hGeo();const h=B.h,X=pt[0]*geo.W,Y=pt[1]*geo.H,m=5;t0=performance.now();p0=[e.clientX,e.clientY];const s=[pt];
  const cell=geo.cells.find(c=>X>=c.x-m&&X<=c.x+c.w+m&&Y>=c.y-m&&Y<=c.y+c.h+m);
  if(!cell){ansS=false;h.ink.push(s);return s}
  ansS=true;clearTimeout(hTimer);if(h.pend&&h.pend.c!==cell.c)hFinal();
  if(!h.pend){/* 読んだ すぐ あとに 同じ はこへ もう 1本 → 前の 線と いっしょに 読みなおす（5 や 7 の 2画目） */const L=h.last;h.pend=L&&L.c===cell.c&&performance.now()-L.t<1400?{c:cell.c,s:L.s.slice()}:{c:cell.c,s:[]};h.last=null;const bt=document.querySelectorAll('.hs .ans')[cell.c];if(bt)bt.classList.add('wr');if(h.pend.s.length)drawH()}
  h.pend.geo=cell;h.pend.s.push(s);return s},
 end:(s,e)=>{const h=B.h;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
  const tap=performance.now()-t0<350&&Math.hypot(e.clientX-p0[0],e.clientY-p0[1])<8&&(x1-x0)*geo.W<8&&(y1-y0)*geo.H<8;
  if(tap){/* ちょんと さわった だけ：線に しないで、下の ボタン（上の 数字の しるし）へ わたす */
   if(ansS){h.pend.s.pop();if(!h.pend.s.length){const bt=document.querySelectorAll('.hs .ans')[h.pend.c];if(bt)bt.classList.remove('wr');h.pend=null}else hTimer=setTimeout(hFinal,650)}else{const i=h.ink.indexOf(s);if(i>=0)h.ink.splice(i,1)}
   drawH();cv.style.pointerEvents='none';const el=document.elementFromPoint(e.clientX,e.clientY);cv.style.pointerEvents='';const b=el&&el.closest&&el.closest('[data-a="hst"]');if(b)doAct(b);return}
  if(ansS)hTimer=setTimeout(hFinal,650);drawH()},
 changed:drawH,full:drawH})}
function typeDigit(v){const q=B.qs[B.i];if(q.type==='hs'){const h=B.h,c=h.cur;if(c.r==='a'){h.ans[c.c]=v;const d=h.dir||-1;const nc=c.c+d;if(nc>=0&&nc<q.n)h.cur={r:'a',c:nc}}else{h.memo[c.c]=v;h.cur={r:'a',c:q.n-1}}syncHs()}else{if(B.input.length<6)B.input=(B.input==='0'?'':B.input)+v;syncSlot()}}
function delDigit(){const q=B.qs[B.i];if(q.type==='hs'){const h=B.h;let i=h.ans.findIndex(v=>v!=='');if(i<0){h.cur={r:'a',c:q.n-1};return}h.ans[i]='';h.cur={r:'a',c:i};syncHs()}else{B.input=B.input.slice(0,-1);syncSlot()}}
function syncSlot(){const s=document.getElementById('slot');if(s){const pend=B.n&&B.n.read!=null&&S.inp==='pen'?String(B.n.read):'';s.innerHTML=(esc(B.input)||(pend?'':'？'))+(pend?`<span class="pend">${esc(pend)}</span>`:'');s.className='box'+(B.input||pend?' full':'')}}
function syncHs(){document.querySelectorAll('.hs .ans').forEach((b,i)=>{b.textContent=B.h.ans[i];b.classList.toggle('cur',B.h.cur.r==='a'&&B.h.cur.c===i)});document.querySelectorAll('.hs .memo').forEach((b,i)=>{b.textContent=B.h.memo[i];b.classList.toggle('cur',B.h.cur.r==='m'&&B.h.cur.c===i)})}
/* 小さな お知らせ（下に 出て すぐ きえる） */
let toastT=null;function toast(msg,ms=1800){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el)}el.textContent=msg;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),ms)}
function submit(){const q=B.qs[B.i];if(q.type==='hs'){const v=B.h.ans.join('');if(!v){toast(S.inp==='pen'?'答えの はこの 中に、ペンで 数字を 書いてね':'答えの はこに 数字を 入れてね');beep('ng');return}judge(parseInt(v,10)===q.ans,v)}else{if(B.input===''){toast(S.inp==='pen'&&B.n&&B.n.strokes.length?'うまく 読めなかったよ。「けす」を おして、もう一ど ていねいに 書いてね':'数字を 入れてから「答える」を おしてね');beep('ng');return}judge(parseInt(B.input,10)===q.ans,B.input)}}

/* ===================== さわった とき ===================== */
/* オーバーレイの そとを タップしたら とじる（けっか・図かん・バッジ など） */
document.addEventListener('click',e=>{if(!over||!e.target.classList||!e.target.classList.contains('over'))return;if(['det','edet','bdet','badge','res','quiz','pin','drill'].includes(over.k)){const bl=(over.k==='res'||over.k==='quiz'||over.k==='drill')&&over.badges&&over.badges.length?over.badges:null;over=bl?{k:'badge',list:bl,back:null}:(over.back||null);beep(bl?'badge':'close');render()}});
/* ===================== タップの 反応を 早く =====================
   たんけん中の ボタンは、ゆびや ペンを「はなした しゅん間」に うごかす（click を まつと 少し おくれる／ペン先が すべると きかない ことが ある）。
   その あとに とどく click は すてる（同じ タップで 2回 うごかない ように）。ペンで 書いて いる 手の ひらの タッチは むしする */
const FAST=new Set(['kundo','kclr','pre','ch','k','del','ok','next','nok','ndel','nundo','nclr','wundo','wclr','word','wok','hc','hst','think','hint','hundo','hclr']);
let tapP=null,swallowT=0,swX=0,swY=0;
document.addEventListener('pointerdown',e=>{if(!B||over||!e.target.closest)return;const b=e.target.closest('[data-a]');if(!b||b.disabled||!FAST.has(b.dataset.a))return;if(e.pointerType==='mouse'&&e.button!==0)return;if(tapP&&tapP.el)tapP.el.classList.remove('pr');tapP={id:e.pointerId,el:b,x:e.clientX,y:e.clientY,type:e.pointerType,palm:palmish(e)};if(!tapP.palm)b.classList.add('pr')},true);
const tapEnd=(e,ok)=>{const p=tapP;if(!p||p.id!==e.pointerId)return;tapP=null;p.el.classList.remove('pr');if(!ok)return;swallowT=performance.now()+450;swX=e.clientX;swY=e.clientY;if(p.palm||!document.contains(p.el)||p.el.disabled)return;const r=p.el.getBoundingClientRect(),m=p.type==='pen'?14:8;if(e.clientX<r.left-m||e.clientX>r.right+m||e.clientY<r.top-m||e.clientY>r.bottom+m)return;doAct(p.el)};
document.addEventListener('pointerup',e=>tapEnd(e,true),true);document.addEventListener('pointercancel',e=>tapEnd(e,false),true);
/* 同じ タップから とどく click だけを すてる（場所が 近い もの）。べつの ボタンを すぐ おした ときは すてない */
document.addEventListener('click',e=>{if(performance.now()<swallowT&&Math.hypot(e.clientX-swX,e.clientY-swY)<40){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)doAct(b)});
function doAct(b){const a=b.dataset.a,v=b.dataset.v;
 if(a==='tab'){if(v==='admin'&&!adminOK){tab='admin'}else tab=v;careMsg='';noteMsg='';beep('tab');render();scrollTo(0,0);return}
 if(a==='snd'){S.snd=!S.snd;save();render();beep('tap');return}
 if(a==='area'||a==='subj'){S[a]=v;homeMsg='';save();beep(a==='area'?'page':'pop');render();return}
 if(a==='diff'){S.diff=+v;homeMsg='';save();beep('clock');render();return}
 if(a==='start'||a==='again'){over=null;start();return}
 if(a==='revgo'){/* にがてタブから：その きょうかで、きょう まだ できる むずかしさを えらぶ（いまの むずかしさ → にがてを 出した むずかしさ → ほか） */
  const mine=S.ng.filter(x=>x.s===v);if(!mine.length)return;const cands=[S.diff,...mine.map(x=>x.d),0,1,2,3].filter((d,i,a)=>d!=null&&a.indexOf(d)===i);const d=cands.find(d=>dcLeft(v,d)>0);
  if(d==null){noteMsg=`${SUB(v).n}は きょう ぜんぶの むずかしさを やりきったよ。リベンジは また あした！`;beep('ng');render();return}
  S.subj=v;S.diff=d;noteMsg='';save();over=null;tab='go';start(true);return}
 if(a==='setd'){S.diff=+v;save();over=null;render();return}
 if(a==='close'){if(over&&over.k==='dk'&&S.dkn){S.dkn=null;save()}if(over&&(over.k==='res'||over.k==='quiz'||over.k==='drill')&&over.badges&&over.badges.length){const list=over.badges;over={k:'badge',list,back:null};beep('badge');render();return}if(over&&over.k==='badge'&&badgeQ.length){over={k:'badge',b:badgeQ.shift(),back:over.back||null};beep('badge');render();return}over=over&&over.back?over.back:null;beep('close');render();return}
 if(a==='tozk'){const bl=over&&over.badges&&over.badges.length?over.badges:null;tab='zk';over=bl?{k:'badge',list:bl,back:null}:null;if(bl)beep('badge');render();return}
 if(a==='zkf'){zkF=v;beep('page');render();return}
 if(a==='bf'){bF=v;beep('page');render();return}
 if(a==='zkm'){zkMode=v;beep('page');render();return}
 if(a==='jump'){const e=document.getElementById(v);if(e){beep('tab');e.scrollIntoView({behavior:'smooth',block:'start'})}return}
 if(a==='edet'){over={k:'edet',id:v,mode:over&&over.k==='edet'?over.mode:'atom'};/* さいしょは「原子の 中を 見る」 */beep('pop');render();return}
 if(a==='drill'){if(B)return;startDrill(v);return}
 if(a==='goSubj'){S.subj=v;homeMsg='';tab='go';save();beep('pop');render();setTimeout(()=>{const el=document.querySelector('.go.pop');if(el)el.scrollIntoView({block:'center'})},50);return}
 if(a==='drillagain'){const sj=v;over=null;startDrill(sj);return}
 if(a==='resume'){const o=loadRound();if(o)resumeRound(o);else{over=null;render()}return}
 if(a==='noresume'){clearRound();over=null;beep('close');render();return}
 if(a==='emode'){if(over&&over.k==='edet'){over.mode=v;beep('tap');render()}return}
 if(a==='bdet'){over={k:'bdet',id:v};beep('pop');render();return}
 if(a==='dk'){const bk=over&&over.k!=='dk'?over:null;if(bk)bk.quiet=1;over={k:'dk',sel:'',back:bk};const nw=S.dkn||{};beep((nw.d||[]).length?'hana':'note');render();return}
 if(a==='dkk'||a==='dkd'||a==='dkg'||a==='dkrep'){if(over&&over.k==='dk'){if(a==='dkk')over.sel=over.sel===v?'':v;else if(a==='dkd')over.dan=over.dan===+v?0:+v;else if(a==='dkg'){over.g=+v;over.sel=''}beep(a==='dkg'?'page':'stroke');over.re=1;/* 読んで いた 場所を たもつ（中の わくが スクロールする） */const y=(document.querySelector('.over .res')||{}).scrollTop||0;render();const o2=document.querySelector('.over .res');if(o2)o2.scrollTop=y}return}
 /* ノートから きょうかを えらぶ：v＝きょうか|むずかしさ|九九の だん */
 if(a==='dkgo'){const[sj,d,dn]=String(v).split('|');if(!SUB(sj))return;S.subj=sj;if(d!==undefined&&d!=='')S.diff=+d;if(dn)S.kd=(+dn-1+9)%9;S.dkn=null;over=null;tab='go';homeMsg=`「${SUB(sj).n}」を えらんだよ。「出ぱつ！」を おして はじめよう`;save();beep('pop');render();setTimeout(()=>{const el=document.querySelector('.go.pop');if(el)el.scrollIntoView({block:'center'})},50);return}
 if(a==='det'){over={k:'det',id:v};if(S.cap[v])cnt('det');beep('pop');render();return}
 if(a==='say'){cnt('say');if(B){const q=B.qs[B.i];const t=(q.ask||'').replace(/<[^>]+>/g,'')+' '+(q.html||'').replace(/<rt>[^<]*<\/rt>/g,'').replace(/<[^>]+>/g,' ').replace(/[？]/g,'？');speak(t+(q.type==='ch'&&!q.svg?' '+q.ch.join('、'):''))}return}
 /* そだてる */
 if(a==='pat'){if(B)return;const id=S.partner,t0=dkey();if(S.pat.d!==t0)S.pat={d:t0,n:0};let un=-1;if(S.pat.n<3){addStat(id,'e',2);S.pat.n++;cnt('pat');mUp('pat',1);un=giveF(id,1);giveX(id,1);careMsg=pick(['くすぐったいよ〜','うれしい！ ありがとう','もっと なでて！','ふわふわ でしょ？']);beep('pat');setTimeout(()=>cry(id),300)}else{careMsg='もう まんぞく みたい。また あした なでてね';beep('full')}const v3=window.GFX&&window.GFX.current();if(v3&&v3.pat)v3.pat();save();if(un>=0){over={k:'unlock',id,v:un};setTimeout(()=>beep('unlock'),300)}render();if(un<0)badgeTick();return}
 if(a==='feed'||a==='feedz'){const id=a==='feedz'?v:S.partner,mode=a==='feedz'?'1':v,cost=feedCost(id),left=feedLeft(id);const setMsg=t=>{if(a==='feedz'){over.msg=t}else careMsg=t};
  if(left<cost){setMsg('おなか いっぱい！ また あしたね');beep('tap');render();return}
  if(heart(id)>=MAXH){const want=mode==='1'?cost:Math.min(cost*FEEDTIMES,Math.floor(S.food/cost)*cost),n=Math.min(want,Math.floor(left/cost)*cost);if(n<cost||S.food<n){setMsg(S.food<cost?`えさが たりないよ（${cost}こ ひつよう）`:'きょうは もう おなか いっぱい');render();return}S.food-=n;addFed(id,n);cnt('feed');mUp('feed',1);addStat(id,'e',n/cost);const lu=giveX(id,n/cost);S.fed[id]=dkey();setMsg(lu?`Lv${lu} に なった！ 力が みなぎる！`:pick(['もぐもぐ… 力が ついてきた！','おなか いっぱい！ もっと つよく なるぞ']));beep(lu?'lvup':'feed');save();render();badgeTick();return}
  if(S.food<cost){setMsg(`えさが たりないよ（ハート1つ分に ${cost}こ ひつよう）`);beep('tap');render();return}const hh=heart(id),units=Math.max(1,Math.min(Math.floor(left/cost),mode==='1'?1:Math.min(Math.floor(S.food/cost),TH[hh]-(S.f[id]||0)))),n=units*cost;S.food-=n;addFed(id,n);cnt('feed');mUp('feed',1);addStat(id,'e',units);const un=giveF(id,units);S.fed[id]=dkey();setMsg(un>=0?'':pick(['もぐもぐ… おいしそう！','うれしそうに とびはねた！','元気が 出てきた！','もっと ほしそうに こっちを 見てる']));beep('feed');const v3=window.GFX&&window.GFX.current();if(v3&&v3.pat)v3.pat();if(un>=0){over={k:'unlock',id,v:un,back:a==='feedz'?{k:'det',id}:null};setTimeout(()=>beep('unlock'),200);setTimeout(()=>cry(id),900)}save();render();if(un<0)badgeTick();return}
 if(a==='give'){const id=S.partner,u=byId(id);if(!(S.items[v]>0))return;S.items[v]--;cnt('give');addStat(id,'e',2);const fav=v===u.it,un=giveF(id,fav?4:1),lu=giveX(id,fav?3:1);S.fed[id]=dkey();careMsg=(fav?`${ITN[v]}は 大すき！ なつき<ruby>度<rt>ど</rt></ruby>が ぐんと 上がった！`:`${ITN[v]}を 食べた。おいしそう！`)+(lu?` Lv${lu} に なった！`:'');beep('give');if(fav)setTimeout(()=>cry(id),350);if(lu)setTimeout(()=>beep('lvup'),600);if(un>=0){over={k:'unlock',id,v:un};setTimeout(()=>beep('unlock'),300)}save();render();if(un<0)badgeTick();return}
 if(a==='room'){S.room=v;beep('room');save();render();return}
 if(a==='look'){if(S.look[S.partner]!==+v)cnt('look');S.look[S.partner]=+v;beep('tap');save();render();badgeTick();return}
 if(a==='nick'){const inp=document.getElementById('nick');const nm=(inp.value||'').trim().slice(0,8);if(nm)S.nick[S.partner]=nm;else delete S.nick[S.partner];careMsg=nm?`「${nm}」って よんでね！`:'';beep('ok');save();render();badgeTick();return}
 if(a==='mate'){S.partner=v;careMsg=`${nameOf(v)}が パートナーに なった！`;if(over&&over.k==='det')over.msg=careMsg;beep('ok');setTimeout(()=>cry(v),200);save();render();return}
 /* おうちの人 */
 if(a==='pinopen'){over={k:'pin',mode:S.pin?'in':'set'};render();setTimeout(()=>{const i=document.getElementById('pin1');if(i)i.focus()},50);return}
 if(a==='pinset'||a==='pinchg'){if(a==='pinchg'){over={k:'pin',mode:'set'};render();return}const p1=(document.getElementById('pin1')||{}).value||'',p2=(document.getElementById('pin2')||{}).value||'';if(!/^\d{4}$/.test(p1)){over.msg='4けたの 数字を 入れて ください';render();return}if(p1!==p2){over.msg='2回の 番号が ちがいます';render();return}S.pin=p1;adminOK=true;over=null;save();tab='admin';render();return}
 if(a==='pinin'){const p1=(document.getElementById('pin1')||{}).value||'';if(p1===S.pin){adminOK=true;over=null;render()}else{over.msg='番号が ちがいます';render()}return}
 if(a==='pinforgot'){over={k:'pin',mode:'fg',a:R(12,19),b:R(13,19)};render();return}
 if(a==='pinfq'){const p1=(document.getElementById('pin1')||{}).value||'';if(+p1===over.a*over.b){over={k:'pin',mode:'set'};render()}else{over.msg='ちがいます';render()}return}
 if(a==='adminclose'){adminOK=false;tab='go';render();return}
 if(a==='setinp'){S.inp=S.inp==='pen'?'key':'pen';save();render();return}
 if(a==='set3d'){S.q3d=S.q3d==='off'?'auto':'off';save();if(S.q3d==='off'&&window.GFX)window.GFX.unmount();render();return}
 if(a==='copy'){const t=document.getElementById('code');t.select();try{navigator.clipboard.writeText(t.value).then(()=>alertBox('コピーしました'),()=>{document.execCommand('copy');alertBox('コピーしました')})}catch(e){document.execCommand('copy')}return}
 if(a==='load'){const t=(document.getElementById('loadbox')||{}).value||'';if(!t.trim())return;try{const o=JSON.parse(decodeURIComponent(escape(atob(t.trim()))));if(!o||!o.cap)throw 0;if(!confirm('今の データを 上書きして、コードの データを 読みこみます。よろしいですか？'))return;S=o;migrate();save();adminOK=false;tab='go';render()}catch(e){alertBox('コードが 読めませんでした')}return}
 if(a==='reset'){if(confirm('ほんとうに さいしょから やりなおしますか？ UMAや きろくは ぜんぶ きえます。')&&confirm('もう一度 かくにん：ぜんぶ けして よいですか？')){S=fresh();save();adminOK=false;tab='go';render()}return}
 /* たんけん中 */
 if(!B)return;const q=B.qs[B.i];
 /* 文しょうだい ★：なに算かを えらぶ（まちがえても ×には しない。ヒントを 出して もう一ど） */
 if(a==='pre'){if(B.fb||!q.pre||B.pre)return;if(v===q.pre.a){B.pre=1;if(!B.thk)B.tip='';beep('stroke');render();showAll()}else{B.preX=(B.preX||[]).concat(v);cnt('premiss');beep('ng');B.tip=thinkOf(q);B.cheer='';render();showAll()}return}
 if(a==='ch'){if(B.fb)return;if(B.qAt&&performance.now()-B.qAt<220)return;/* 前の もんだいの 2どおしを ふせぐ */const ok=v===q.ans;const choice=q.ch.find(c=>c===v);if(choice==null)return;judge(ok,v);return}
 if(a==='k'){if(B.fb)return;typeDigit(v);beep('tap');return}
 if(a==='del'){if(B.fb)return;delDigit();beep('close');return}
 if(a==='ok'){if(B.fb)return;if(q.type==='hs'&&S.inp==='pen'&&B.h.pend)hFlush();else if(B.n&&S.inp==='pen')nFlush();submit();return}
 if(a==='hc'){if(B.fb)return;const c=+b.dataset.c;B.h.cur={r:b.dataset.r,c};if(b.dataset.r==='a')B.h.dir=c===0?1:(c===q.n-1?-1:B.h.dir||-1);/* 左はしを タップしたら 左から 右へ、右はしなら 右から 左へ */syncHs();return}
 if(a==='hst'){if(B.fb)return;const c=+b.dataset.c;B.h.st[c]=!B.h.st[c];b.classList.toggle('st',B.h.st[c]);return}
 if(a==='npen'){S.inp='pen';save();render();showAll();return}
 if(a==='nkey'){S.inp='key';save();render();showAll();return}
 if(a==='kundo'){if(B.kp&&B.kp.s.length){B.kp.s.pop();drawK()}return}
 if(a==='kclr'){if(B.kp&&B.kp.s.length){B.kp.s=[];beep('erase');drawK()}return}
 if(a==='nundo'){clearTimeout(nTimer);B.n.strokes.pop();B.n.read=B.n.strokes.length?readNumber(B.n.strokes):null;drawN();syncSlot();const el=document.getElementById('nread');if(el)el.textContent=B.n.read==null?'ここに 数字を 書いてね':`「${B.n.read}」かな？`;return}
 if(a==='nclr'){clearTimeout(nTimer);B.n.strokes=[];B.n.read=null;beep('erase');drawN();syncSlot();const el=document.getElementById('nread');if(el)el.textContent='ここに 数字を 1つずつ 書いてね';return}
 if(a==='ndel'){delDigit();return}
 if(a==='nok'){nFlush();return}
 if(a==='next'){next();return}
 if(a==='hint'){if(!B.fb&&B.hintLeft>0){const w=(q.ch||[]).filter(c=>c!==q.ans&&!B.rm.includes(c));if(w.length>0){B.rm.push(pick(w));B.hintLeft--;B.cheer='わざ！ まちがいを 1つ けしたよ';beep('hint');render()}}return}
 if(a==='think'){if(!B.fb){B.thk=1;cnt('think');B.tip=thinkOf(q);if(q.type==='wr'&&B.w){B.w.guide=true;const qi=B.i;setTimeout(()=>{if(B&&B.i===qi&&B.w&&!B.fb&&S.diff>0){B.w.guide=false;drawW()}},3000)}beep('think');render();showAll()}return}
 if(a==='wundo'){B.w.redo=0;B.w.strokes.pop();drawW();return}
 if(a==='hundo'){if(B.fb)return;const h=B.h;clearTimeout(hTimer);if(h.pend){h.pend.s.pop();if(h.pend.s.length)hTimer=setTimeout(hFinal,650);else{const bt=document.querySelectorAll('.hs .ans')[h.pend.c];if(bt)bt.classList.remove('wr');h.pend=null}}else if(h.ink.length)h.ink.pop();else delDigit();drawH();return}
 if(a==='hclr'){if(B.fb)return;const h=B.h;clearTimeout(hTimer);h.pend=null;h.last=null;h.ink=[];h.ans=h.ans.map(()=>'');h.memo=h.memo.map(()=>'');h.st=h.st.map(()=>false);h.cur={r:'a',c:q.n-1};beep('erase');render();return}
 if(a==='wclr'){B.w.redo=0;B.w.strokes=[];beep('erase');drawW();return}
 if(a==='word'){if(B.fb)return;B.w.anim=performance.now();drawW();beep('stroke');return}
 if(a==='wok'){if(B.fb)return;if(!B.w.strokes.length){const h=document.getElementById('whint');if(h)h.textContent='ペンで 字を 書いてね';return}
  const r=checkW(q.ch,B.w.strokes,S.diff);
  if(r.ok){judge(true,'',r.msg);return}
  if(B.w.tries<1){B.w.tries++;B.w.bad=r.bad;const h=document.getElementById('whint');if(h)h.innerHTML=r.msg+'<br>もう一ど 書いて みよう（書きはじめると 前の 字は きえるよ）';beep('ng');B.w.guide=true;B.w.redo=1;drawW();setTimeout(()=>{if(B&&B.w&&!B.fb&&S.diff>0){B.w.guide=false;drawW()}},2500);return}
  judge(false,'',r.msg);return}
}
document.addEventListener('keydown',e=>{if(!B||over)return;{const q=B.qs[B.i];if(q.pre&&!B.pre&&!B.fb)return}if(/^[0-9]$/.test(e.key)){const q=B.qs[B.i];if(q.type==='num'||q.type==='hs'){typeDigit(e.key)}}else if(e.key==='Backspace'){delDigit()}else if(e.key==='Enter'){if(B.fb==='x')next();else submit()}});
function alertBox(t){toast(t,2600)}
document.addEventListener('visibilitychange',()=>{if(window.GFX){if(document.hidden)window.GFX.pause();else window.GFX.resume()}});
/* 3D の 画めんを タップ → なでる */
document.addEventListener('pointerdown',e=>{const h=e.target.closest('.home3d,.pet3d');if(h&&!B&&tab!=='go'){const btn=document.querySelector('[data-a=pat]');if(btn)btn.click()}});

/* ===================== はじめる ===================== */
function boot(){load();ensureDay();save();document.getElementById('app').innerHTML='';{const o=loadRound();if(o){over={k:'resume',o}}}render();
 if(window.GFX&&window.GFX.init)window.GFX.init();
 window.addEventListener('gfx-ready',()=>{if(window.GFX.init())render()});
 window.__uma={S:()=>S,setS:o=>{S=o;migrate();save();render()},GEN,makeRound,checkW,balance,readDigit,readNumber,beep,cry,SFX,CRY,voiceOf,start,judge:(ok)=>judge(ok,'',''),next,finish:()=>finish(),render,B:()=>B,over:()=>over,setOver:o=>{over=o;render()},thinkOf,explainOf,effOf,pickUma};
}
document.addEventListener('DOMContentLoaded',boot);
/* 画面を 回した とき：計算スペースの 場所（よこ＝左の れつ／たて＝もんだいの 下）を 入れかえる */
{const f=()=>{if(B&&!over&&document.querySelector('.kpad')){render();showAll(1)}};if(LANDQ.addEventListener)LANDQ.addEventListener('change',f);else if(LANDQ.addListener)LANDQ.addListener(f)}
/* 画面の 大きさが かわった とき（回した・Safariの バーが 出入りした・ウィンドウの 大きさを かえた）：切れて いたら 見える ところまで おくる */
{let rzT=null,rzO=innerWidth>innerHeight;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(!B||over)return;const o=innerWidth>innerHeight;if(o!==rzO){rzO=o;topQ()}else showAll(1)},180)})}
/* ピンチで 画面が 大きく なって しまうのを ふせぐ（Safari） */
document.addEventListener('gesturestart',e=>e.preventDefault());

}
