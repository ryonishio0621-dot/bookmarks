/* ===================== でんせつの UMA（レア度 3）の 専用の からだ =====================
   1体ずつ「その UMAらしい 3つの 特徴」を 決めて 作る。部品（わく・頭・足・うろこ）は creh.js の ものを 使う。
   LOOK に hq:1 と model:'<id>' が ついた UMAだけ ここを 通る（LG[model]）。 */
import { mixc, light, regZone, regJoint } from './creutil.js?v=63d15bd0';
import { noise3 as nz3 } from './core.js?v=63d15bd0';
import { KIT, clawLeg, birdLeg, pawAt, apeH } from './creh.js?v=63d15bd0';
const { add, sub, mul, dot, cross, vlen, norm, lerp, shade, sstep, rot, FR, frameDir, frameN, toW, dirW, toL, e, c, place, chain, zoneOf, W0, crLine, bellyPlates, headRyu, ryuFace, ryuFacePaint, pathFrames, featherRings, footClaw, handClaw, pawCat, headCat, headWolf, headApe, curlPrims, dragonHQ } = KIT;

/* ---------- 共通の 小さな 部品 ---------- */
/* 目（作りこんだ 目）を 左右に つける：H.eye＝頭の 中の 位置 */
function eyesAt(eyes, Fh, H, R, q = {}) {
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: toW(Fh, [H.eye[0], H.eye[1], H.eye[2] * sg]), r: H.eyeR * R * (q.k || .98), dir: dirW(Fh, [q.fwd ?? 1, .04, sg * (q.side ?? .5)]), iris: q.eye || '#ffe14d', ir: 66, pr: q.pr ?? .42, pupil: q.pupil, sclera: q.sclera || '#fffbe8', rim: q.rim || '#3a2a10', glow: q.glow ?? .3, halo: 2.2, lid: q.lid, openU: q.openU ?? .8, openL: q.openL ?? .54, tilt: -sg * (q.tilt ?? .08), blink: sg > 0 ? 0 : .03 });
}
/* 矢じり（しっぽの 先）：まん中の とげ＋左右の かえし */
function arrowTip(ex, p, d, s, col) {
  const D = norm(d), up = Math.abs(D[1]) > .9 ? [1, 0, 0] : [0, 1, 0], Z = norm(cross(D, up));
  ex.push({ t: 'claw', p: add(p, mul(D, -s * .1)), d: D, c: Z, len: s, r: s * .3, curve: 0, tip: .1, col, rough: .3 });
  for (const sg of [1, -1]) ex.push({ t: 'claw', p: add(p, mul(D, s * .12)), d: norm(add(mul(D, -.55), mul(Z, sg))), c: D, len: s * .62, r: s * .2, curve: .25, tip: .15, col, rough: .3 });
}
/* 円を えがく 線（とぐろ）：[x,y,z,r] の ならび */
function coil(cx, cz, Rc, y, a0, a1, n, r0, r1 = r0, y1 = y) { const out = []; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, a = a0 + (a1 - a0) * t; out.push([cx + Math.cos(a) * Rc, y + (y1 - y) * t, cz + Math.sin(a) * Rc, r0 + (r1 - r0) * t]); } return out; }
/* 線に そった 体の わく（i 番目）から、体の 横の 点を 出す */
const sideOf = (f, sg, dv = .35, dz = .75) => add(add(f.p, mul(f.V, f.r * dv)), mul(f.Z, sg * f.r * dz));

/* =====================================================================
   線に そった りゅう・ヘビの 体（共通）：PT＝頭から しっぽへの 線 [x,y,z,太さ]。
   st＝{ col, bel, R, hc, hrot, legs:[{i,sg,G,r,hind,sprawl,pillar}], spikes, mane, face, extra(ctx) … }
   ===================================================================== */
function pathDragon(o, st) {
  const col = st.col, colD = st.colD || shade(col, .55), bel = st.bel, s = (o.k || 1) * (st.size || 1);
  const B = [], ex = [], eyes = [], zones = [];
  const L = crLine(st.PT, st.sub || 5), FM = pathFrames(L), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), st.tk ?? .1), W0);
  const R = st.R, hc = st.hc, hr = st.hrot || [.45, -.08, .05], Fh = FR(hc, rot(o.turn ?? hr[0], hr[1], hr[2]), R);
  const H = (st.head || headRyu)({ jaw: st.jaw, eyeR: st.eyeR }), headW = place(H.prims, Fh), hw = p => toW(Fh, p), r0 = st.PT[0][3];
  B.push(...tube, ...place([c(st.PT[0].slice(0, 3), hw(st.nkTo || [-.5, -.1, 0]), r0, r0 * (st.nkK || 1.12), { k: .12 })], W0), ...headW);
  zones.push(zoneOf(tube, st.zh || .04, .04), zoneOf(headW, st.zhh || Math.max(.0125, R * .047), .04));
  const feet = [];
  for (const lg of st.legs || []) { const S0 = lg.S || sideOf(FM[lg.i], lg.sg, lg.dv, lg.dz), q = clawLeg(S0, lg.G, lg.r, lg.sg, lg); B.push(...q.prims); ex.push(...q.extras); zones.push(zoneOf(q.prims, lg.zh || Math.max(.02, lg.r * .2), .03)); feet.push(lg.G); }
  const paint = [{ c: shade(col, st.topK ?? .72), top: 1, n0: .2, n1: .95, k: st.topA ?? .5 }];
  if (H.jaw != null && !st.noFacePaint) ryuFacePaint(paint, Fh, H, R, col, bel);
  const ctx = { B, ex, eyes, zones, L, FM, Fh, H, R, hw, paint, col, colD, bel, feet };
  if (st.pre) st.pre(ctx);
  const g = [{ hq: 1, prims: B, zones, mat: Object.assign({ kind: 'scale', col, belly: mixc(col, bel, .5), b0: .25, b1: .8, pat: 'scutes', pc: colD, ps: 1.1, pk: .4, paint, bump: .32, uvS: 1.0, metal: .3, rough: .32, coat: .75 }, st.mat || {}) }];
  ctx.g = g;
  const pq = Object.assign({ off: 1.0, minR: .08 }, st.plates || {}, st.spikes ? Object.assign({ ex }, st.spikes) : {});
  if (st.noPlates) { if (st.spikes) bellyPlates(L, Object.assign({}, pq, { noPlates: 1 })); }
  else { const plates = bellyPlates(L, pq), half = Math.floor(plates.length / 2); if (plates.length > 1) g.push({ hq: 1, prims: plates, zones: [zoneOf(plates.slice(0, half), st.pzh || .028, .03), zoneOf(plates.slice(half), st.pzh || .028, .03)], mat: { kind: 'skin', col: shade(st.plateC || bel, .86), belly: shade(st.plateC || bel, .7), b0: -.2, b1: .7, bump: .1, rough: .3, coat: .6 } }); }
  if (st.mane) { const m = st.mane, dp = [hw([-.7, .45, 0])], dr = [m.r0 || .08]; for (let i = m.from || 2; i < Math.min(FM.length - 2, m.to || 1e9); i += 3) { const f = FM[i]; dp.push(add(f.p, mul(m.dorsal ? norm(m.dorsal(i)) : mul(f.V, -1), f.r * .92))); dr.push(Math.max(.03, (m.r0 || .08) * 1.15 - i * (m.taper ?? .0013))); }
    const mane = place(chain(dp, dr, .05), W0), n2 = Math.ceil(mane.length / 2), mz = [zoneOf(mane.slice(0, n2), .034, .03), zoneOf(mane.slice(n2), .034, .03)];
    g.push({ hq: 1, zones: mz.map(z => ({ ...z, h: z.h * 1.25 })), furZones: mz.map(z => ({ ...z, h: z.h * 1.6 })), prims: mane, mat: { kind: 'fur', col: m.col, belly: m.col2 || mixc(m.col, col, .35), b0: -.4, b1: .5 }, fur: { len: m.len || .17, layers: 6, gravity: .03, comb: .45, under: .62, flow: m.flow || (() => [-.85, .35, 0]) } }); }
  if (st.face !== 0) ryuFace(ex, eyes, Fh, H, R, Object.assign({ eye: o.eye || '#ffe14d', lid: shade(col, .7), whiskC: bel, glow: .35 }, st.face || {}));
  if (st.extra) st.extra(ctx);
  const top = hw(H.top), nk = FM[Math.min(FM.length - 1, st.neckI ?? 4)], bk = FM[Math.floor(FM.length * (st.backT ?? .4))];
  return Object.assign({ groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: Object.assign({ sway: .02, core: 1.4, breathe: .01 }, st.anim || {}) }, st.water != null ? { water: true, waterY: st.water } : {}, {
    anchors: Object.assign({ top, topR: R * .8, neck: nk.p, neckR: nk.r * 1.1, neckAxis: mul(nk.T, -1), scarfTail: add(nk.p, [.12, -.15, nk.r * .9]), back: add(bk.p, [0, bk.r, 0]), h: top[1] + .45, snout: hw(H.snout), tail: st.PT[st.PT.length - 1].slice(0, 3), hp: hc, hs: 1, R, foot: feet[0] ? add(feet[0], [.2, .2, 0]) : undefined }, st.anchors || {}) });
}

/* ---------- 頭（イモリ）：丸くて ひらたい 頭・上に 出た 目・大きな 口。頭の 半径＝1 ---------- */
function headNewt() {
  const P = [e([0, .04, 0], [1.0, .6, .95], { k: .2 }), e([.6, -.04, 0], [.72, .44, .82], { k: .2 }), e([.3, .4, .52], [.36, .3, .34], { m: 1, k: .1 }),
    e([.72, -.3, 0], [.68, .04, .86], { sub: 1, k: .03 }), c([.1, -.3, .78], [-.12, -.16, .84], .05, .03, { m: 1, sub: 1, k: .03 }), e([1.22, .06, .2], [.04, .035, .04], { m: 1, sub: 1, k: .02 })];
  const ey = [.38, .46, .58]; P.push(e([ey[0] + .06, ey[1], ey[2] + .04], [.27, .26, .27], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .28, top: [-.1, .68, 0], snout: [1.32, -.1, 0] };
}
/* ---------- 頭（首長りゅう・カミナリりゅう）：小さく やさしい 顔・ひたいの こぶ・丸い はな先。頭の 半径＝1 ---------- */
function headSauro() {
  const P = [e([-.1, .08, 0], [.9, .72, .74], { k: .2 }), e([.72, -.1, 0], [.78, .44, .6], { k: .2 }), e([1.25, -.14, 0], [.3, .3, .46], { k: .1 }), e([.2, .56, 0], [.46, .3, .4], { k: .14 }),
    e([.4, .4, .4], [.3, .13, .22], { m: 1, k: .07, rot: [-.3, 0, -.1] }), e([.0, -.22, .52], [.4, .34, .22], { m: 1, k: .12 }), e([.56, -.5, 0], [.7, .12, .46], { k: .08 }),
    e([.85, -.36, 0], [.66, .035, .56], { sub: 1, k: .03 }), c([.22, -.36, .5], [.02, -.2, .56], .05, .03, { m: 1, sub: 1, k: .03 }), e([1.38, .06, .2], [.05, .04, .05], { m: 1, sub: 1, k: .02 })];
  const ey = [.4, .2, .5]; P.push(e([ey[0] + .06, ey[1], ey[2] + .03], [.24, .23, .24], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .25, top: [-.1, .84, 0], snout: [1.5, -.14, 0] };
}
/* ---------- 頭（ウマ）：長い 顔・丸い ほお・大きな はなの あな・立った 耳。頭の 半径＝1。+x が はな先 ---------- */
function headHorse(o = {}) {
  const P = [e([-.12, .1, 0], [.82, .74, .66], { k: .2 }), e([.22, .34, 0], [.56, .34, .5], { k: .16 }),                 // 頭の はち・ひたい
    c([.3, .08, 0], [1.42, -.36, 0], .5, .32, { k: .16 }),                                                               // 長い はなすじ
    e([1.62, -.5, 0], [.36, .33, .37], { k: .12 }), e([1.78, -.4, .2], [.12, .13, .13], { m: 1, k: .05 }), e([1.86, -.4, .24], [.07, .08, .06], { m: 1, sub: 1, k: .03 }),   // 口先・はなの あな
    e([.05, -.42, .3], [.5, .52, .3], { m: 1, k: .14 }),                                                                 // 丸い ほお（あごの ほね）
    c([.3, -.7, 0], [1.45, -.82, 0], .26, .2, { k: .1 }), e([1.56, -.8, 0], [.24, .16, .26], { k: .07 }),                 // 下あご・下くちびる
    c([1.86, -.7, 0], [1.2, -.72, .34], .035, .03, { m: 1, sub: 1, k: .03 }),                                             // 口
    e([.36, .4, .36], [.34, .13, .22], { m: 1, k: .07, rot: [-.3, 0, -.12] }),                                            // 目の 上の ほね
    e([-.5, .98, .32], [.13, .42, .2], { m: 1, k: .06, rot: [.3, 0, .16] }), e([-.44, 1.0, .37], [.08, .3, .12], { m: 1, sub: 1, k: .04, rot: [.3, 0, .16] })];   // 耳
  const ey = [.3, .16, .56]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.24, .23, .24], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .25, top: [-.2, .9, 0], snout: [1.95, -.5, 0], nose: [1.86, -.4, 0], ear: [-.44, 1.02, .38], horn: [.34, .62, 0], poll: [-.5, .78, 0] };
}

/* =====================================================================
   ワイバーン（#207）：特徴 ①うでが そのまま 大きな つばさ ②2本足で むねを はって 立つ ③矢じりの 形の しっぽ
   ===================================================================== */
function wyvernH(o) {
  const col = o.c || '#5a4a7a', acc = o.acc || '#e0d0f0';
  return pathDragon(o, { size: 1.16, col, colD: o.pc || '#3a2a5a', bel: o.l || '#c8b8e0', R: .4, hc: [1.42, 2.62, .04], hrot: [.45, -.1, .05], jaw: .22,
    PT: [[1.14, 2.42, 0, .17], [.88, 2.2, 0, .19], [.76, 1.82, 0, .25], [.52, 1.42, 0, .39], [.1, 1.1, 0, .45], [-.36, .9, 0, .36], [-.9, .68, .02, .25], [-1.45, .42, .1, .17], [-1.95, .34, .24, .11], [-2.35, .56, .36, .07], [-2.55, .92, .42, .04]],
    legs: [1, -1].map(sg => ({ i: 24, sg, G: [.02, 0, sg * .44], r: .16, hind: 1, footS: .56, clawCol: acc, dv: .2 })),
    spikes: { spikeFrom: 4, every: 2, spikeCol: acc, spikeK: 1.1, spikeMax: .24 }, mat: { metal: .35, pk: .45 },
    face: { eye: o.eye || '#ffe14d', glow: .55, whisk: 0, plainHorn: 1, hornL: 1.25, horn: acc, fang: 1.5, tilt: .24, openU: .72, sclera: '#fff8d0', rim: '#2a1a4a' },
    extra: ({ ex, B, zones }) => {
      /* つばさの 肩（うでの つけ根）を 肉づけして、つばさを そこから 出す */
      const sh = place([e([.5, 1.62, .34], [.26, .24, .17], { m: 1, k: .12, rot: [0, -.4, .2] }), c([.5, 1.66, .36], [.42, 1.98, .56], .13, .09, { m: 1, k: .08 })], W0); B.push(...sh);
      ex.push({ t: 'wing', kind: 'bat', root: [.42, 1.92, .5], span: 2.55, col: o.wc || '#8a6ab0', col2: o.wc2, m: 1, dih: .62, rz: -.5 });
      arrowTip(ex, [-2.56, .95, .42], [-.25, .9, .1], .36, acc);
    }, anchors: { cape: { flat: 1, p: [.3, 1.6, 0], w: 1.2, h: .9, r: .4, dy: -.05, sag: -.02, flare: .1, clasp: [.62, 1.62, 0], claspR: .055 } } });
}

/* =====================================================================
   ピアサ（#99）：がけに かかれた かいぶつ。特徴 ①シカの ような えだ分かれの つの ②体の 上を こえて 前へ のびる 長い しっぽ（先は 魚の お） ③赤い うろこ・黒い ひげ・緑と 金の つばさ
   ===================================================================== */
function piasaH(o) {
  const col = o.c || '#a83a2a';
  const sp = dragonHQ(o, { size: 1.08, col, colD: o.pc || '#5a1a14', stand: 1, noMane: 1, beard: o.beard || '#2a2a2a', metal: .3, pk: .5,
    N: [[1.46, 1.84, 0, .2], [1.18, 1.86, 0, .23], [.92, 1.62, 0, .29], [.62, 1.3, 0, .37]], hc: [1.8, 1.9, .05], R: .4, hpitch: -.08, turn: .5, jaw: .24,
    TQ: [[-.85, 1.02, 0, .3], [-1.4, 1.02, .06, .24], [-1.8, 1.36, .12, .19], [-1.8, 1.9, .16, .15], [-1.42, 2.3, .16, .12], [-.86, 2.42, .14, .09], [-.3, 2.3, .1, .06]],
    spikeFrom: 30, spikeCol: '#2a2a2a', spikeK: .9, every: 3,
    face: { eye: o.eye || '#ff4a2a', sclera: '#fff0d8', rim: '#3a0a08', glow: .5, whisk: 0, horn: o.acc || '#e9dcc0', hornL: 1.25, fang: 1.5, tilt: .2, openU: .74 },
    wing: { kind: 'feather', span: 2.0, col: o.wc || '#3a6a4a', col2: o.wc2 || '#e8c040', dih: .72, rz: -.8, root: [.05, 1.36, .28], rainbow: 0 } });
  sp.extras.push({ t: 'fluke', p: [-.3, 2.3, .1], s: .5, col: o.wc || '#3a6a4a', up: 1 });
  return sp;
}

/* =====================================================================
   ケツァルコアトル（#110）：羽の 生えた ヘビの 神さま。特徴 ①空色の 大きな つばさ ②首を かこむ 赤と 金の 羽かざり ③長く なびく 緑の お羽
   ===================================================================== */
function quetzalH(o) {
  const col = o.c || '#2a9a6a', wc = o.wc || '#3ac8e8', red = o.mane || '#e8532a', gold = o.gem || '#ffd45a';
  return pathDragon(o, { size: 1.08, col, colD: o.pc || '#14603e', bel: o.l || '#f0e8a0', R: .39, hc: [1.54, 2.46, .03], hrot: [.45, -.1, .05], jaw: .16,
    PT: [[1.22, 2.22, 0, .22], [.92, 1.96, .1, .27], [.5, 1.62, .2, .31], [.0, 1.5, .12, .33], [-.5, 1.62, -.1, .32], [-1.0, 1.82, -.2, .28], [-1.5, 1.74, -.05, .23], [-1.95, 1.46, .15, .17], [-2.35, 1.3, .22, .11], [-2.7, 1.42, .15, .06]],
    plates: { down: 1 }, mat: { metal: .25, pk: .45 }, anim: { bob: .06, sway: .025, flap: 1 },
    face: { eye: o.eye || '#ffd23a', glow: .4, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.2, tilt: .12 },
    extra: ({ ex, g, L, hw, FM }) => {
      const fr = featherRings(L.slice(2, 13), { n: 9, gap: .46, w: .7 }), h = Math.floor(fr.length / 2);
      g.push({ hq: 1, prims: fr, zones: [zoneOf(fr.slice(0, h), .024, .03), zoneOf(fr.slice(h), .024, .03)], mat: { kind: 'feather', col: red, belly: gold, b0: -.2, b1: .9, paint: [{ c: gold, under: 1, n0: .1, n1: .8, k: .7 }], rough: .5 } });
      for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.5, p0 = hw([-.3, .8, Math.sin(a) * .34]), p1 = hw([-.9, 1.5 - Math.abs(a) * .3, Math.sin(a) * .9]), p2 = hw([-1.3 + Math.abs(a) * .3, 1.6 - Math.abs(a) * .6, Math.sin(a) * 1.2]); ex.push({ t: 'horn', pts: [p0, p1, p2], r0: .04, r1: .014, col: i % 2 ? wc : red }, { t: 'ball', p: p2, r: .04, col: gold }); }
      ex.push({ t: 'wing', kind: 'feather', root: [.3, 1.78, .24], span: 1.7, col: wc, col2: col, m: 1, dih: .6, rz: -.42 });
      const tp = L[L.length - 1].slice(0, 3);
      for (const [z, len, cc] of [[0, .95, col], [.22, .75, wc], [-.22, .75, wc], [.1, .55, gold], [-.1, .55, gold]]) { const pts = [tp, add(tp, [-.35, .12, z]), add(tp, [-len * .6, .3 + Math.abs(z) * .5, z * 2.4]), add(tp, [-len, .1 + Math.abs(z), z * 3.2])]; ex.push({ t: 'horn', pts, r0: .035, r1: .01, col: cc }); }
      ex.push({ t: 'ball', p: hw([.55, .52, 0]), r: .05, col: gold, mat: 'metal' });
    } });
}

/* =====================================================================
   バジリスク（#206）：ヘビの 王さま。特徴 ①頭の 上の 金の かんむり ②とぐろから 高く 立てた 首と、広げた えり ③にらむ 光る 目と 2つに 分かれた した
   ===================================================================== */
function basiliskH(o) {
  const col = o.c || '#3a8a3a', gold = o.fin || '#e8c040';
  const PT = [[.62, 2.12, 0, .19], [.44, 1.82, 0, .22], [.5, 1.42, 0, .26], [.3, 1.05, .1, .29], ...coil(-.42, 0, .56, .8, .3, 5.4, 6, .3, .31), ...coil(-.42, 0, .92, .3, -.5, 3.9, 7, .32, .24), [-1.62, .2, -.86, .12], [-2.05, .13, -.66, .05]];
  return pathDragon(o, { size: 1.05, col, colD: o.pc || '#1e5a1e', bel: o.l || '#e8e080', R: .32, hc: [.9, 2.3, .03], hrot: [.42, -.2, .04], jaw: .2, sub: 4, zh: .042,
    PT, plates: { hint: i => i < 14 ? [1, -.1, 0] : [0, -1, 0], minR: .1, thick: .16, off: .94 }, spikes: { spikeFrom: 16, every: 2, spikeCol: gold, spikeK: .7, spikeMax: .16, spikeTo: 60 },
    mat: { b0: -.1, b1: .5, pk: .5, metal: .25 }, neckI: 5, backT: .45,
    face: { eye: o.eye || '#ffe14d', glow: .85, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.7, tilt: .3, openU: .66, sclera: '#fff6b0', rim: '#3a1a00' },
    pre: ({ B, zones, paint }) => { const hood = place([e([.45, 1.7, 0], [.13, .56, .64], { k: .08, rot: [0, -.16, 0] })], W0); B.push(...hood); zones.push(zoneOf(hood, .03, .03));
      paint.push({ c: gold, fn: (x, y, z) => (y > 1.3 && y < 2.15 && x < .5) ? sstep(.3, .44, Math.abs(z)) * sstep(.62, .5, Math.abs(z)) * .9 : 0, k: .9 }); },
    extra: ({ ex, hw, Fh, R, H }) => {
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, p = hw([-.12 + Math.cos(a) * .36, .74, Math.sin(a) * .36]); ex.push({ t: 'claw', p, d: dirW(Fh, [Math.cos(a) * .32, 1, Math.sin(a) * .32]), c: dirW(Fh, [-Math.cos(a), 0, -Math.sin(a)]), len: R * (i % 2 ? .62 : .46), r: R * .13, curve: .1, tip: .15, col: '#ffd34d', rough: .2, metal: 1 }, { t: 'ball', p: add(p, mul(dirW(Fh, [Math.cos(a) * .32, 1, Math.sin(a) * .32]), R * (i % 2 ? .62 : .46))), r: R * .07, col: i % 2 ? '#ff3a5a' : '#ffd34d', mat: 'metal' }); }
      ex.push({ t: 'tongue', p: hw(H.snout), len: .26 });
    } });
}

/* =====================================================================
   ニンキナンカ（#98）：ぬまの ドラゴン。特徴 ①馬の 顔と 3本の つの ②キリンの ように 長い 首と 金色の たてがみ ③ワニの ような 体と しま もよう
   ===================================================================== */
function ninkiH(o) {
  const col = o.c || '#2a8a5a', gold = o.acc || '#e8c040', bel = o.l || '#f0e0a0';
  return pathDragon(o, { size: 1.1, col, colD: o.pc || '#1e5a3a', bel, R: .27, hc: [1.1, 2.72, .03], hrot: [.45, -.42, .04], head: headHorse, face: 0, noFacePaint: 1, nkTo: [-.45, -.25, 0], nkK: 1.25,
    PT: [[1.0, 2.5, 0, .15], [.9, 2.12, 0, .17], [.96, 1.66, 0, .2], [.82, 1.2, 0, .28], [.45, .84, 0, .4], [-.05, .72, 0, .46], [-.6, .7, 0, .42], [-1.15, .6, .05, .3], [-1.7, .42, .15, .2], [-2.2, .3, .3, .12], [-2.6, .32, .42, .06]],
    legs: [...[1, -1].map(sg => ({ i: 21, sg, G: [.66, 0, sg * .56], r: .12, footS: .4, dv: .3 })), ...[1, -1].map(sg => ({ i: 30, sg, G: [-.55, 0, sg * .58], r: .13, hind: 1, footS: .42, dv: .3 }))],
    mat: { pat: 'bands', ps: .5, pk: .55, metal: .4 }, plates: { thick: .15, off: .94 }, spikes: { spikeFrom: 22, every: 2, spikeCol: gold, spikeK: .8, spikeMax: .16 },
    mane: { col: gold, col2: '#fff0a0', from: 1, to: 19, r0: .07, len: .2, flow: () => [-.7, -.6, 0], dorsal: () => [-1, .05, 0] }, neckI: 8, backT: .5,
    extra: ({ ex, eyes, hw, Fh, R, H, paint }) => {
      eyesAt(eyes, Fh, H, R, { eye: o.eye || '#ffd23a', lid: shade(col, .7), glow: .35, side: 1.4, fwd: .7, openU: .74, rim: '#14301e' });
      for (const [x, len] of [[.5, .5], [.2, .78], [-.12, .56]]) ex.push({ t: 'claw', p: hw([x, .56, 0]), d: dirW(Fh, [-.25, 1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * len * 1.2, r: R * .15, curve: .25, tip: .15, col: '#fff4d8', rough: .3 });
      paint.push({ c: mixc(col, bel, .6), p: hw([1.6, -.55, 0]), r: R * .6, f: .7, k: .7 }, { c: '#1a3a2a', p: hw([1.86, -.4, .24]), r: R * .1, f: .5, k: .9 }, { c: '#1a3a2a', p: hw([1.86, -.4, -.24]), r: R * .1, f: .5, k: .9 });
      for (const sg of [1, -1]) paint.push({ c: mixc(col, '#ffb0a0', .5), p: hw([H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .26, f: .6, k: .6 });
    } });
}

/* =====================================================================
   サラマンダー（#208）：火の 中に すむ トカゲ。特徴 ①せなかで もえる ほのお ②黒い 体に とけた 火の ような オレンジの もよう ③地面を はう 体と 丸い 顔
   ===================================================================== */
function salamanderH(o) {
  const col = o.c || '#1e1a1a', fire = o.l || '#ff8a2a';
  return pathDragon(o, { size: .92, col, colD: '#ffb020', bel: fire, R: .27, hc: [1.24, .46, 0], hrot: [.4, .16, .03], head: headNewt, face: 0, noFacePaint: 1, noPlates: 1, nkTo: [-.5, 0, 0], nkK: 1.2, topA: .2,
    PT: [[.98, .38, 0, .18], [.6, .35, .06, .21], [.2, .34, .1, .24], [-.25, .33, .04, .24], [-.7, .3, -.1, .21], [-1.15, .26, -.16, .15], [-1.6, .2, -.04, .1], [-2.0, .15, .14, .06], [-2.3, .13, .32, .03]],
    legs: [...[1, -1].map(sg => ({ i: 5, sg, G: [.82, 0, sg * .6], r: .075, sprawl: 1, footS: .3, dv: .1 })), ...[1, -1].map(sg => ({ i: 20, sg, G: [-.82, 0, sg * .58], r: .08, sprawl: 1, hind: 1, footS: .32, dv: .1 }))],
    mat: { kind: 'skin', pat: 'dapple', pc: '#ffb020', ps: .8, pk: .95, b0: -.3, b1: .1, bump: .2, metal: 0, rough: .28, coat: .9, uvS: 1 }, neckI: 3, backT: .35,
    pre: ({ paint, hw, R }) => { paint.push({ c: fire, under: 1, n0: .15, n1: .7, k: .9 }, { c: '#ffb040', p: hw([.9, -.4, 0]), r: R * .6, f: .7, k: .4 });
      paint.push({ c: '#ff5a1a', fn: (x, y, z, nx, ny) => { const w = Math.sin(x * 9 + Math.sin(z * 11) * 1.3) * Math.sin(z * 13 + x * 3); return ny > .2 ? sstep(.5, .8, w) : 0; }, k: .9 }); },
    extra: ({ ex, eyes, hw, Fh, R, H, FM }) => {
      eyesAt(eyes, Fh, H, R, { eye: o.eye || '#ffe14d', lid: shade(col, 1.2), glow: .6, side: .8, openU: .8, tilt: .04, rim: '#000000', sclera: '#fff2a0' });
      for (let k = 0; k < 6; k++) { const f = FM[4 + k * 6]; ex.push({ t: 'flame', p: add(f.p, [0, f.r * .9, 0]), s: (.5 - k * .05), col: '#ff6a1a' }); }
      ex.push({ t: 'tongue', p: hw(H.snout), len: .18 }, { t: 'sparks', p: [-.2, .9, 0], col: '#ffb020', n: 8, spread: .9 });
    } });
}

/* =====================================================================
   モケーレ・ムベンベ（#25）：ジャングルの ぬまの 首長りゅう。特徴 ①高く のばした 長い 首と 小さな 頭 ②はしらの ような 4本の 足と 山の ような せなか ③頭の 1本づの・せなかの こぶの れつ
   ===================================================================== */
function mbembeH(o) {
  const col = '#4f7f4a', bel = o.l || '#c8d8a0', acc = o.acc || '#e9dcc0';
  return pathDragon(o, { size: 1.12, col, colD: o.pc || '#3e5a34', bel, R: .25, hc: [1.74, 2.84, .02], hrot: [.42, -.12, .04], head: headSauro, face: 0, noFacePaint: 1, noPlates: 1, nkTo: [-.5, -.15, 0], nkK: 1.2, topK: .5, topA: .6,
    PT: [[1.56, 2.66, 0, .14], [1.42, 2.28, 0, .16], [1.28, 1.82, 0, .2], [1.02, 1.42, 0, .29], [.6, 1.14, 0, .47], [.0, 1.06, 0, .56], [-.6, 1.06, 0, .49], [-1.15, .93, .03, .32], [-1.7, .7, .1, .2], [-2.2, .5, .22, .12], [-2.65, .4, .36, .06]],
    legs: [...[1, -1].map(sg => ({ i: 21, sg, G: [.62, 0, sg * .38], r: .175, pillar: 1, clawCol: acc, dv: .2, dz: .6 })), ...[1, -1].map(sg => ({ i: 30, sg, G: [-.6, 0, sg * .42], r: .185, pillar: 1, hind: 1, clawCol: acc, dv: .2, dz: .6 }))],
    mat: { kind: 'skin', pat: 'dapple', pc: o.pc || '#3e5a34', ps: .6, pk: .7, b0: .0, b1: .34, bump: .42, metal: 0, rough: .6, coat: .15, uvS: 1.1 }, neckI: 6, backT: .5,
    spikes: { spikeFrom: 3, every: 2, spikeCol: shade(col, .55), spikeK: .85, spikeMax: .17 },
    pre: ({ paint, hw, R }) => { paint.push({ c: bel, under: 1, n0: .1, n1: .7, k: .8 }, { c: mixc(col, bel, .6), p: hw([1.1, -.3, 0]), r: R * .9, f: .7, k: .6 });
      /* せなかの しま（首の つけ根から しっぽへ）：上から 見える 面だけ */
      paint.push({ c: '#2e5230', fn: (x, y, z, nx, ny) => ny > .25 && y > .9 ? sstep(.5, .8, Math.sin(x * 7.5 + Math.sin(z * 4) * .5 - y * 2.2)) * sstep(.25, .6, ny) : 0, k: .75 }); },
    extra: ({ ex, eyes, hw, Fh, R, H, paint }) => {
      eyesAt(eyes, Fh, H, R, { eye: o.eye || '#5a3a1a', lid: shade(col, .75), glow: 0, side: .9, openU: .86, openL: .6, tilt: -.06, rim: '#2a2014', sclera: '#fffbe8', pr: .5 });
      ex.push({ t: 'tuft', p: hw([1.45, -.5, 0]), col: '#4a9a3a', n: 4 });
      ex.push({ t: 'claw', p: hw([.3, .8, 0]), d: dirW(Fh, [.1, 1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .7, r: R * .16, curve: .2, tip: .2, col: acc, rough: .4 });
      for (const sg of [1, -1]) paint.push({ c: mixc(col, '#ff9a9a', .45), p: hw([.1, -.2, sg * .66]), r: R * .3, f: .8, k: .5 }, { c: shade(col, .45), p: hw([1.38, .06, sg * .2]), r: R * .08, f: .5, k: .9 });
      paint.push({ c: '#4a2a22', fn: (x, y, z) => { const l = toL(Fh, [x, y, z]); return vlen(l) < 1.9 ? sstep(1, .8, Math.hypot((l[0] - .85) / .66, (l[1] + .36) / .05, l[2] / .56)) : 0; }, k: 1 });
    } });
}

/* 首を 1本 作る（多頭の ヘビ用）：PTs＝頭から 根もとへの 線。頭・うろこの 板・顔の かざりまで */
function neckHead(ctx, PTs, q) {
  const { B, ex, eyes, zones, plates, paint, col, bel } = ctx, L = crLine(PTs, 4), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .1), W0), R = q.R;
  const hc = add(L[0].slice(0, 3), q.hd || [.2, .05, 0]), Fh = FR(hc, rot(q.yaw || 0, q.pitch || 0, 0), R), H = headRyu({ jaw: q.jaw ?? .2, eyeR: .27 }), headW = place(H.prims, Fh);
  B.push(...tube, ...place([c(L[0].slice(0, 3), toW(Fh, [-.5, -.1, 0]), PTs[0][3], PTs[0][3] * 1.12, { k: .1 })], W0), ...headW);
  ctx.necks.push(...tube); zones.push(zoneOf(headW, q.zh || Math.max(.02, R * .11), .03));
  ryuFacePaint(paint, Fh, H, R, col, mixc(col, bel, .7));
  ryuFace(ex, eyes, Fh, H, R, Object.assign({ eye: '#ffe14d', lid: shade(col, .6), whisk: 0, plainHorn: 1, hornL: .5, tilt: .24, openU: .72, fang: 1.4, glow: .5 }, q.face || {}));
  if (!q.noPlates) plates.push(...bellyPlates(L, Object.assign({ off: 1.0, minR: .09, sp: .5, thick: .24, ex, spikeFrom: 2, every: 2, spikeK: .8 }, q.plates || {})));
  return { Fh, H, R, hc, top: toW(Fh, H.top), snout: toW(Fh, H.snout), L };
}
/* =====================================================================
   ヒュドラ（#203）：水の 大ヘビ。特徴 ①高さの ちがう たくさんの 首 ②切られた 首から 2つに 分かれて 生えた 小さな 頭 ③水から 出た 体と、はね上がる しっぽ
   ===================================================================== */
function hydraH(o) {
  const s = (o.k || 1.1), col = o.c || '#3a7a6a', colD = o.pc || '#1e4a44', bel = o.l || '#c8e0a0', fin = o.acc || '#e8d8a0';
  const B = [], ex = [], eyes = [], zones = [], plates = [], necks = [];
  const paint = [{ c: shade(col, .68), top: 1, n0: .3, n1: .95, k: .45 }, { c: shade(bel, .92), under: 1, n0: .15, n1: .7, k: .85 }];
  const body = place([e([-.25, .52, 0], [1.15, .62, .9], { k: .3 }), e([.42, .68, 0], [.64, .56, .78], { k: .3 })], W0);
  const TL = crLine([[-1.15, .5, 0, .36], [-1.75, .22, .3, .27], [-2.25, .26, .7, .18], [-2.55, .72, .92, .1], [-2.42, 1.2, .82, .05]], 4), tail = place(chain(TL.map(p => p.slice(0, 3)), TL.map(p => p[3]), .1), W0);
  B.push(...body, ...tail);
  const ctx = { B, ex, eyes, zones, plates, paint, col, bel, necks }, fc = { eye: o.eye || '#ffe14d', horn: fin, plates: { spikeCol: fin } };
  const mk = (z, hi, fx, R, jaw, yaw, pitch) => neckHead(ctx, [[fx + .22, hi, z * 1.05, R * .58], [fx * .8, hi * .93, z, R * .66], [.76, hi * .56, z * .76, R * .86], [.46, .82, z * .42, R * 1.1]], { R, jaw, yaw, pitch, face: fc, plates: { spikeCol: fin } });
  const hs = [mk(-1.05, 1.8, 1.4, .24, .3, -.4, -.2), mk(-.5, 2.55, .98, .25, .12, -.15, -.02), mk(.0, 3.0, 1.2, .29, .28, .12, -.12), mk(.52, 2.3, 1.55, .25, .2, .3, -.24)];
  /* 切られて 2つに 分かれた 首：太い 根もと → ふたまた → 小さな 頭 2つ */
  const fork = [.86, 1.25, 1.02], stump = place(chain([[.46, .82, .5], [.7, 1.05, .82], fork], [.28, .22, .2], .1), W0); B.push(...stump); necks.push(...stump);
  neckHead(ctx, [[1.5, 1.72, 1.42, .1], [1.3, 1.62, 1.3, .12], [1.05, 1.42, 1.14, .15], [...fork, .17]], { R: .17, jaw: .26, yaw: .55, pitch: -.1, face: fc, zh: .022, plates: { spikeCol: fin, minR: .07 } });
  neckHead(ctx, [[1.05, 2.12, .72, .1], [1.0, 1.9, .8, .12], [.94, 1.6, .95, .15], [...fork, .17]], { R: .17, jaw: .1, yaw: .2, pitch: .1, face: fc, zh: .022, plates: { spikeCol: fin, minR: .07 } });
  zones.unshift(zoneOf([...body, ...tail], .07, .04), zoneOf(necks, .05, .04));
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .5), b0: -.3, b1: .1, pat: 'dapple', pc: colD, ps: .7, pk: .5, paint, bump: .32, uvS: 1.0, metal: .2, rough: .36, coat: .7 } }];
  g.push({ hq: 1, prims: plates, zones: [zoneOf(plates, .046, .03)], mat: { kind: 'skin', col: shade(bel, .86), belly: shade(bel, .68), b0: -.2, b1: .7, bump: .1, rough: .32, coat: .6 } });
  arrowTip(ex, [-2.42, 1.22, .82], [.2, 1, -.1], .01, fin);
  for (let i = 3; i < TL.length - 2; i += 3) ex.push({ t: 'claw', p: add(TL[i].slice(0, 3), [0, TL[i][3] * .9, 0]), d: norm([-.5, 1, 0]), c: [-1, 0, 0], len: .1 + TL[i][3] * .5, r: .05, curve: .2, tip: .2, col: fin, rough: .3 });
  const c0 = hs[2];
  return { groups: g, eyes, extras: ex, lid: shade(col, .6), scale: s, anim: { sway: .028, core: 1.5, breathe: .01 }, water: true, waterY: .3,
    anchors: { top: c0.top, topR: c0.R * .8, neck: [.9, 2.1, 0], neckR: .27, neckAxis: [.3, 1, 0], scarfTail: [1.0, 1.9, .2], back: [-.4, 1.16, 0], h: c0.top[1] + .4, snout: c0.snout, hp: c0.hc, hs: 1, R: c0.R, tail: [-2.42, 1.2, .82] } };
}
/* =====================================================================
   ナーガ（#213）：水の まもりがみ。特徴 ①おうぎの ように ならんだ 5つの 頭と、後ろに 広がる 大きな えり ②金の かんむりと むねかざり ③どっしり まいた とぐろ
   ===================================================================== */
function nagaH(o) {
  const s = (o.k || 1.1) * (o.r || 1) * .95, col = o.c || '#2a7a5a', colD = o.pc || '#14503a', bel = o.l || '#f0e0a0', gold = '#ffd34d';
  const B = [], ex = [], eyes = [], zones = [], plates = [], necks = [];
  const paint = [{ c: shade(col, .7), top: 1, n0: .3, n1: .95, k: .4 }];
  const PT = [[.5, 1.92, 0, .36], [.44, 1.5, 0, .36], [.34, 1.16, .08, .34], ...coil(-.3, 0, .6, .86, .25, 5.5, 6, .32, .33), ...coil(-.3, 0, 1.0, .32, -.45, 4.1, 7, .34, .25), [-1.62, .2, -.98, .13], [-2.08, .13, -.76, .05]];
  const L = crLine(PT, 4), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .1), W0);
  /* 後ろに 広がる 大きな えり（5つの 頭を うけとめる たて） */
  const hood = place([e([.36, 2.42, 0], [.13, .86, 1.16], { k: .08, rot: [0, -.12, 0] }), e([.44, 1.8, 0], [.16, .5, .62], { k: .1 })], W0);
  B.push(...tube, ...hood);
  const ctx = { B, ex, eyes, zones, plates, paint, col, bel, necks }, hs = [];
  for (let i = -2; i <= 2; i++) { const a = Math.abs(i), R = i === 0 ? .25 : a === 1 ? .21 : .19, tip = [.86 + (2 - a) * .09, 2.5 + (2 - a) * .3, i * .5];
    hs.push(neckHead(ctx, [[...tip, R * .6], [.68 + (2 - a) * .04, tip[1] - .22, i * .44, R * .68], [.56, 2.12, i * .3, R * .8], [.5, 1.88, i * .12, R * 1.0]], { R, jaw: i === 0 ? .24 : a === 1 ? .1 : .18, yaw: i * .3, pitch: -.12, hd: [.18, .06, 0], zh: .021,
      face: { eye: o.eye || '#ffd23f', hornL: .01, glow: .6, sclera: '#fff6c0', rim: '#3a2000' }, plates: { hint: () => [1, -.2, 0], spikeFrom: 1e9, minR: .07, thick: .2 } })); }
  plates.push(...bellyPlates(L, { hint: i => i < 10 ? [1, -.1, 0] : [0, -1, 0], minR: .1, thick: .18, off: .95 }));
  zones.unshift(zoneOf(tube, .058, .04), zoneOf(hood, .04, .03), zoneOf(necks, .042, .03));
  /* えりの もよう：金の ふち と うろこ形の 目玉もよう */
  paint.push({ c: gold, fn: (x, y, z) => { if (x > .5 || y < 1.5) return 0; const d = Math.hypot((y - 2.42) / .86, z / 1.16); return sstep(.8, .92, d) * .95 + sstep(.12, .0, Math.abs(Math.sin(y * 9) * Math.sin(z * 9))) * sstep(.75, .5, d) * .0; }, k: .95 });
  paint.push({ c: shade(col, .5), fn: (x, y, z) => { if (x > .34 || y < 1.6) return 0; let m = 0; for (const [cy, cz] of [[2.75, 0], [2.5, .55], [2.5, -.55], [2.1, .8], [2.1, -.8]]) { const d = Math.hypot(y - cy, z - cz); m = Math.max(m, sstep(.2, .14, d) * sstep(.06, .1, d)); } return m; }, k: .8 });
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .5), b0: -.1, b1: .5, pat: 'scutes', pc: colD, ps: 1.1, pk: .45, paint, bump: .32, uvS: 1.0, metal: .3, rough: .32, coat: .75 } }];
  const half = Math.floor(plates.length / 2);
  g.push({ hq: 1, prims: plates, zones: [zoneOf(plates.slice(0, half), .042, .03), zoneOf(plates.slice(half), .042, .03)], mat: { kind: 'skin', col: shade(bel, .9), belly: shade(bel, .7), b0: -.2, b1: .7, bump: .1, rough: .3, coat: .6 } });
  /* 金の かんむり（頭ごとの とさか）・むねかざり */
  for (const [i, h] of hs.entries()) { const mid = i === 2, hw = p => toW(h.Fh, p); ex.push({ t: 'claw', p: hw([-.1, .78, 0]), d: dirW(h.Fh, [-.3, 1, 0]), c: dirW(h.Fh, [-1, 0, 0]), len: h.R * (mid ? 1.5 : 1.0), r: h.R * .2, curve: .3, tip: .12, col: gold, rough: .2 }, { t: 'ball', p: hw([.3, .66, 0]), r: h.R * .13, col: mid ? '#ff3a5a' : gold, mat: 'metal' });
    for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([-.25, .66, sg * .34]), d: dirW(h.Fh, [-.4, 1, sg * .4]), c: dirW(h.Fh, [-1, 0, 0]), len: h.R * .6, r: h.R * .13, curve: .3, tip: .15, col: gold, rough: .2 }); }
  ex.push({ t: 'mesh', g: 'torus', p: [.52, 1.62, 0], s: [.37, .04], col: gold, mat: 'metal', r: [1.57, 0, .2] }, { t: 'ball', p: [.86, 1.58, 0], r: .09, col: '#ff3a5a', mat: 'metal' });
  const c0 = hs[2];
  return { groups: g, eyes, extras: ex, lid: shade(col, .6), scale: s, anim: { sway: .02, core: 1.5, breathe: .01 },
    anchors: { top: c0.top, topR: c0.R * .8, neck: [.47, 1.66, 0], neckR: .4, neckAxis: [.1, 1, 0], scarfTail: [.6, 1.5, .3], back: [-.3, 1.2, 0], h: c0.top[1] + .45, snout: c0.snout, hp: c0.hc, hs: 1, R: c0.R, tail: [-2.08, .13, -.76] } };
}

/* =====================================================================
   鳥の 体（共通）：首の 線 NK・どう・丸い 頭・羽の かさなり・くちばし・足・つばさ。st で 形を 決める
   ===================================================================== */
function birdHQ(o, st) {
  const s = (o.k || 1) * (st.size || 1), col = st.col, bel = st.bel, gold = st.gold || '#ffd45a';
  const B = [], ex = [], eyes = [];
  const NK = crLine(st.NK, 4), body = place([...st.body, ...chain(NK.map(p => p.slice(0, 3)), NK.map(p => p[3]), .1)], W0);
  const R = st.R, hc = st.hc, hr = st.hrot || [.45, -.02, .04], Fh = FR(hc, rot(o.turn ?? hr[0], hr[1], hr[2]), R), bw = st.brow || 1;
  const HP = [e([-.1, .08, 0], [.95, .88, .86], { k: .2 }), e([.3, .4, 0], [.56, .3, .56], { k: .16 }), e([.5, -.1, 0], [.5, .4, .5], { k: .16 }), e([.42, .46, .4], [.34 * bw, .12 * bw, .26], { m: 1, k: .07, rot: [-.35, 0, -.22 * (st.browTilt ?? 1)] }), e([.1, -.26, .56], [.4, .36, .26], { m: 1, k: .14 }), e([.52, .2, .5], [.26, .25, .26], { m: 1, sub: 1, k: .06 })];
  const headW = place(HP, Fh), hw = p => toW(Fh, p);
  const fr = featherRings(NK.slice(st.frFrom ?? 2), { n: st.frN || 7 }), ch = st.chest ? featherRings(st.chest, { n: 9, gap: .5 }) : [];
  B.push(...body, ...headW, ...fr, ...ch);
  const zones = [zoneOf(body, .034, .04), zoneOf([...fr, ...ch], .0215, .03), zoneOf(headW, Math.max(.0115, R * .062), .03)];
  const paint = [{ c: shade(col, st.topK ?? .72), top: 1, n0: .3, n1: .95, k: .4 }, { c: bel, under: 1, n0: .1, n1: .7, k: st.underK ?? .85 }];
  for (const sg of [1, -1]) paint.push({ c: st.eyeRing || shade(col, .5), p: hw([.52, .2, sg * .5]), r: R * .34, f: .4, k: .8 });
  if (st.paint) paint.push(...st.paint({ hw, R }));
  const g = [{ hq: 1, prims: B, zones, mat: Object.assign({ kind: 'feather', col, belly: mixc(col, bel, .4), b0: -.3, b1: .1, paint }, st.mat || {}), fur: { len: st.fl || .03, layers: 4, gravity: .004, comb: .7, under: .85, flow: () => [-.8, -.5, 0] }, furZones: [zoneOf(body, .05, .04)] }];
  const bk = place(st.beak, Fh), bc = st.beakC || gold;
  g.push({ hq: 1, prims: bk, zones: [zoneOf(bk, Math.max(.01, R * .055), .02)], mat: { kind: 'skin', col: shade(bc, .85), belly: shade(bc, .6), b0: -.2, b1: .7, bump: .05, rough: .25, coat: .9 } });
  for (const lg of st.legs || []) { const q = birdLeg(lg.A, lg.B, lg.r, lg.sg, lg); g.push({ hq: 1, prims: q.prims, zones: [q.zone], mat: { kind: 'skin', col: lg.col || gold, belly: shade(lg.col || gold, .7), b0: -.2, b1: .7, bump: .25, rough: .5 } }); ex.push(...q.extras); }
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: hw([.52, .2, sg * .5]), r: R * .25, dir: dirW(Fh, [1, .04, sg * .5]), iris: o.eye || st.eye || '#ffe14d', ir: 66, pr: .42, sclera: st.sclera || '#fff6dc', rim: st.rim || '#5a1a08', glow: st.glow ?? .35, halo: 2.2, lid: shade(col, .7), openU: st.openU ?? .74, openL: .52, tilt: -sg * (st.tilt ?? .2), blink: sg > 0 ? 0 : .03 });
  if (st.wing) ex.push(Object.assign({ t: 'wing', kind: 'feather', m: 1 }, st.wing));
  if (st.extra) st.extra({ B, ex, eyes, g, hw, Fh, R, zones, paint });
  const top = hw([-.1, .98, 0]), nk = NK[Math.floor(NK.length / 2)];
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: Object.assign({ sway: .02, core: 2, breathe: .01 }, st.anim || {}),
    anchors: Object.assign({ top, topR: R * .9, neck: nk.slice(0, 3), neckR: nk[3] * 1.25, neckAxis: [0, 1, 0], scarfTail: add(nk.slice(0, 3), [.08, -.15, nk[3]]), back: st.back, h: top[1] + .6, snout: hw(st.snout || [1.5, -.3, 0]), hp: hc, hs: 1, R }, st.anchors || {}) };
}
/* =====================================================================
   フェニックス（#102）：もえても 生まれかわる 火の 鳥。特徴 ①高く V字に 上げた ほのお色の つばさ ②先が ほのおに なった 長い お羽が 5本 ながれる ③頭の ほのおの かんむり・体を つつむ 火
   ===================================================================== */
function phoenixH(o) {
  const col = o.c || '#e8532a', bel = o.l || '#ffd45a', gold = '#ffd45a', hot = '#ff7a1a';
  return birdHQ(o, { size: 1.12, col, bel, gold, R: .19, hc: [.94, 2.52, .03], hrot: [.45, .14, .04], glow: .5, eye: '#ffe14d', openU: .78, tilt: .16,
    NK: [[.84, 2.44, 0, .09], [.6, 2.26, 0, .1], [.52, 1.94, 0, .12], [.36, 1.62, 0, .16]],
    body: [e([0, 1.5, 0], [.5, .34, .32], { k: .16, rot: [0, .3, 0] }), e([.28, 1.52, 0], [.28, .29, .27], { k: .14 }), e([-.4, 1.36, 0], [.28, .2, .2], { k: .12 })],
    chest: [[.56, 1.58, 0, .28], [.42, 1.44, 0, .32], [.24, 1.32, 0, .34], [.04, 1.28, 0, .33]], back: [-.2, 1.84, 0],
    beak: [c([.62, -.02, 0], [1.42, -.1, 0], .3, .08, { k: .05 }), c([1.42, -.1, 0], [1.56, -.3, 0], .08, .025, { k: .04 }), c([.62, -.32, 0], [1.25, -.3, 0], .2, .06, { k: .04 }), e([.95, -.2, 0], [.5, .028, .28], { sub: 1, k: .02 }), e([.98, .06, .14], [.045, .035, .045], { m: 1, sub: 1, k: .02 })],
    wing: { root: [-.02, 1.72, .2], span: 2.15, col: o.wc || hot, col2: o.wc2 || '#ffe14d', dih: .95, rz: -.3, hue: [.0, .12] },
    legs: [1, -1].map(sg => ({ A: [-.12, 1.28, sg * .14], B: [-.26, 1.0, sg * .17], r: .03, sg, hang: 1, col: gold, talon: '#8a4a10', footS: .26 })),
    paint: ({ hw, R }) => [{ c: gold, p: hw([.5, -.05, 0]), r: R * .7, f: .6, k: .7 }, { c: mixc(col, bel, .7), p: [.5, 1.36, 0], r: .42, f: .7, k: .7 }, { c: '#ffffff', p: hw([.52, .2, .5]), r: R * .46, f: .5, k: .4 }, { c: '#ffffff', p: hw([.52, .2, -.5]), r: R * .46, f: .5, k: .4 }],
    anim: { bob: .1, flap: 1 },
    extra: ({ ex, hw }) => {
      for (let i = 0; i < 3; i++) { const a = (i - 1) * .5, p0 = hw([-.2, .88, Math.sin(a) * .3]), p1 = hw([-.7, 1.9, Math.sin(a) * 1.0]), p2 = hw([-1.5 + Math.abs(a), 2.7 - Math.abs(a), Math.sin(a) * 1.7]); ex.push({ t: 'horn', pts: [p0, p1, p2], r0: .028, r1: .012, col: gold }, { t: 'flame', p: p2, s: .26, col: hot }); }
      /* 長い お羽：後ろへ 下がってから 先が はね上がる。先は ほのお */
      for (const [z, len, cc] of [[0, 2.7, bel], [.32, 2.3, hot], [-.32, 2.3, hot], [.62, 1.8, col], [-.62, 1.8, col]]) { const pts = [[-.56, 1.36, z * .3], [-1.15, 1.1, z * .8], [-1.15 - len * .45, .62 + Math.abs(z) * .3, z * 1.5], [-1.15 - len * .8, .7 + Math.abs(z) * .5, z * 2.0], [-1.15 - len, 1.15 + Math.abs(z) * .5, z * 2.2]]; ex.push({ t: 'horn', pts, r0: .05, r1: .016, col: cc }, { t: 'flame', p: pts[4], s: .36, col: hot }, { t: 'ball', p: pts[3], r: .05, col: gold }); }
      ex.push({ t: 'flame', p: [-.1, 1.55, 0], s: 1.25, col: '#ff8a2a', body: 1 }, { t: 'sparks', p: [-.4, 1.2, 0], col: '#ffd45a', n: 16, spread: 1.4 });
    } });
}
/* =====================================================================
   ロックちょう（#101）：ゾウを つかんで とぶ 大きな 鳥。特徴 ①体の 何ばいも ある 大きな つばさ ②太い かぎ形の くちばしと するどい まゆ ③足で つかんだ 小さな ゾウ
   ===================================================================== */
function rokkuH(o) {
  const col = o.c || '#f0ece0', bel = o.l || '#ffffff', gold = o.billC || '#e8b040', brown = o.wc2 || '#8a6a3a';
  return birdHQ(o, { size: 1.26, col, bel, gold, R: .235, hc: [.94, 2.14, .03], hrot: [.45, -.12, .04], brow: 1.45, browTilt: 1.5, glow: .25, eye: '#ffb020', openU: .66, tilt: .32, rim: '#3a2a10', eyeRing: '#6a5a40', topK: .86,
    NK: [[.82, 2.04, 0, .15], [.64, 1.88, 0, .18], [.5, 1.68, 0, .22], [.36, 1.5, 0, .26]], frN: 8,
    body: [e([0, 1.4, 0], [.68, .42, .43], { k: .16, rot: [0, .1, 0] }), e([.32, 1.4, 0], [.37, .37, .35], { k: .14 }), e([-.52, 1.36, 0], [.34, .24, .26], { k: .12 })],
    chest: [[.68, 1.48, 0, .34], [.52, 1.3, 0, .4], [.3, 1.18, 0, .43], [.08, 1.12, 0, .43]], back: [-.2, 1.86, 0],
    beak: [c([.6, .0, 0], [1.36, -.1, 0], .42, .17, { k: .05 }), c([1.36, -.1, 0], [1.56, -.56, 0], .17, .03, { k: .04 }), c([.6, -.36, 0], [1.2, -.42, 0], .26, .09, { k: .04 }), e([.95, -.24, 0], [.5, .03, .32], { sub: 1, k: .02 }), e([.96, .1, .2], [.055, .045, .055], { m: 1, sub: 1, k: .02 })],
    wing: { root: [-.02, 1.64, .28], span: 2.7, col: o.wc || '#e8e0cc', col2: brown, dih: .4, rz: -.32 },
    legs: [1, -1].map(sg => ({ A: [-.04, 1.1, sg * .2], B: [.02, .74, sg * .2], r: .048, sg, hang: 1, col: gold, talon: o.talon || '#3a2a1a', footS: .44 })),
    paint: ({ hw, R }) => [{ c: brown, fn: (x, y, z) => x < -.35 ? sstep(-.35, -.6, x) * .8 : 0, k: .8 }],
    anim: { bob: .08, flap: 1 }, snout: [1.56, -.5, 0],
    extra: ({ ex, g }) => {
      ex.push({ t: 'fan', p: [-.72, 1.38, 0], s: 1.0, col: brown, n: 9, up: 0 });
      /* つかまれた 小さな ゾウ（こまった 顔で ぶら下がる） */
      const E = '#8f93a6', K = 1.55, P = (x, y, z) => [x * K, .62 + (y - .66) * K, z * K], el = place([e(P(.0, .42, 0), [.36 * K, .25 * K, .24 * K], { k: .1 }), e(P(.38, .5, 0), [.19 * K, .19 * K, .18 * K], { k: .08 }), ...chain([P(.52, .48, 0), P(.66, .34, 0), P(.64, .18, 0), P(.74, .1, 0)], [.075, .06, .05, .04].map(v => v * K), .04),
        e(P(.3, .54, .21), [.045 * K, .2 * K, .17 * K], { m: 1, k: .03, rot: [.3, 0, 0] }), ...[[.2, .12], [.2, -.12], [-.2, .12], [-.2, -.12]].map(([x, z]) => c(P(x, .3, z), P(x + .02, .04, z), .08 * K, .078 * K, { k: .03 })), c(P(-.34, .46, 0), P(-.46, .3, 0), .025 * K, .015 * K, { k: .02 })], W0);
      g.push({ hq: 1, resK: .8, prims: el, zones: [zoneOf(el, .032, .03)], mat: { kind: 'skin', col: E, belly: shade(E, 1.15), b0: -.2, b1: .7, bump: .3, rough: .7, paint: [{ c: '#f0a8b8', p: P(.3, .54, .24), r: .15, f: .6, k: .7 }, { c: '#f0a8b8', p: P(.3, .54, -.24), r: .15, f: .6, k: .7 }] } });
      for (const sg of [1, -1]) ex.push({ t: 'ball', p: P(.52, .56, sg * .11), r: .04, col: '#1a1a20' }, { t: 'claw', p: P(.5, .42, sg * .09), d: [.6, -.5, sg * .2], c: [0, -1, 0], len: .18, r: .032, curve: .3, tip: .3, col: '#fffaf0' });
    } });
}
/* =====================================================================
   ヤタガラス（#209）：太ようの つかいの 大きな カラス。特徴 ①3本の 足 ②せなかの 太よう（金の 光の 輪） ③青むらさきに 光る 黒い 羽と まっすぐな 太い くちばし
   ===================================================================== */
function yatagarasuH(o) {
  const col = o.c || '#16161e', bel = o.l || '#2a2a3a', gold = o.legC || '#e8c040';
  return birdHQ(o, { size: 1.12, col, bel, gold, beakC: '#2a2a32', R: .21, hc: [.66, 1.78, .03], hrot: [.5, -.04, .04], glow: .7, eye: o.eye || '#ffd23f', openU: .76, tilt: .14, rim: '#000000', sclera: '#fff2b0', eyeRing: '#0a0a10', topK: 1.9, underK: .5, fl: .034,
    NK: [[.56, 1.68, 0, .13], [.45, 1.5, 0, .16], [.36, 1.3, 0, .2], [.24, 1.12, 0, .25]],
    body: [e([0, 1.0, 0], [.5, .36, .33], { k: .16, rot: [0, .5, 0] }), e([.2, 1.08, 0], [.3, .3, .28], { k: .14 }), e([-.36, .84, 0], [.3, .2, .2], { k: .12 })],
    chest: [[.44, 1.22, 0, .26], [.36, 1.04, 0, .3], [.2, .92, 0, .32]], back: [-.2, 1.4, 0], mat: { rough: .34, coat: .7, metal: .2 },
    beak: [c([.6, .02, 0], [1.66, -.16, 0], .37, .09, { k: .05 }), c([.6, -.3, 0], [1.46, -.3, 0], .25, .06, { k: .04 }), e([1.0, -.2, 0], [.56, .028, .3], { sub: 1, k: .02 }), e([.82, .1, .2], [.16, .07, .1], { m: 1, k: .04 })],
    wing: { root: [-.04, 1.28, .24], span: 1.8, col: o.wc || '#16161e', col2: o.wc2 || '#3a3a6a', dih: .55, rz: -.2 },
    legs: [{ A: [-.06, .74, .2], B: [.02, .04, .24], r: .036, sg: 1 }, { A: [-.06, .74, -.2], B: [.02, .04, -.24], r: .036, sg: -1 }, { A: [.12, .76, 0], B: [.3, .04, 0], r: .036, sg: 1 }].map(l => Object.assign(l, { col: gold, talon: gold })),
    paint: () => [{ c: '#3a3a7a', top: 1, n0: .5, n1: 1, k: .45 }, { c: '#5a3a8a', fn: (x, y, z) => y > 1.0 && y < 1.5 && x > .1 ? .5 : 0, k: .35 }],
    snout: [1.66, -.18, 0], anchors: { h: 2.5 },
    extra: ({ ex }) => {
      const C = [-.34, 1.3, 0], Rs = .98;
      ex.push({ t: 'mesh', g: 'cyl', p: C, s: [Rs, .02, Rs], col: '#ffb020', mat: 'emit', r: [0, 0, 1.57], op: .88 }, { t: 'ring', p: C, r: Rs * 1.02, tube: .03, col: '#ffe9a0', glow: 1, ry: 1.57 });
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = [0, Math.cos(a), Math.sin(a)]; ex.push({ t: 'claw', p: add(C, mul(d, Rs * 1.06)), d, c: [1, 0, 0], len: i % 2 ? .22 : .36, r: .06, curve: 0, tip: .1, col: '#ffd34d', rough: .25 }); }
      ex.push({ t: 'fan', p: [-.56, .84, 0], s: .8, col: '#1c1c28', n: 7, up: 0 });
    } });
}
/* ---------- 頭（カメ）：くちばしの ある 丸い 顔。頭の 半径＝1 ---------- */
function headTurtle() {
  const P = [e([-.1, .1, 0], [.9, .74, .82], { k: .2 }), e([.5, .0, 0], [.6, .46, .6], { k: .18 }), e([.98, -.06, 0], [.26, .26, .34], { k: .08 }), c([1.1, -.06, 0], [1.26, -.3, 0], .16, .06, { k: .06 }),
    e([.5, -.52, 0], [.56, .13, .46], { k: .08, rot: [0, -.08, 0] }), e([.4, .46, .44], [.36, .14, .28], { m: 1, k: .07, rot: [-.3, 0, -.1] }), e([1.16, .1, .12], [.04, .035, .04], { m: 1, sub: 1, k: .02 }),
    e([.72, -.36, 0], [.56, .035, .5], { sub: 1, k: .03 }), c([.2, -.36, .44], [.04, -.2, .5], .05, .035, { m: 1, sub: 1, k: .03 }), e([.5, .2, .52], [.25, .24, .25], { m: 1, sub: 1, k: .06 })];
  return { prims: P, eye: [.5, .2, .52], eyeR: .245, top: [-.1, .86, 0], snout: [1.26, -.2, 0] };
}
/* =====================================================================
   アスピドケロン（#111）：しまと まちがえる ほど 大きな カメ。特徴 ①こうらの 上の しま（草・ヤシの 木・岩） ②船のりが たいた たき火 ③ねむそうな 大きな 顔と、水を かく 大きな ひれ足
   ===================================================================== */
function aspidoH(o) {
  const s = (o.k || 1.1) * (o.sz || 1.1) * .86, col = o.c || '#6a8a7a', bel = o.l || '#c8dcc8', shC = o.d || '#4a6a5a';
  const B = [], ex = [], eyes = [], zones = [];
  const neck = crLine([[2.0, .78, 0, .26], [1.6, .6, 0, .32], [1.15, .46, 0, .4]], 3), body = place([e([0, .42, 0], [1.42, .3, 1.16], { k: .15 }), ...chain(neck.map(p => p.slice(0, 3)), neck.map(p => p[3]), .12), ...chain([[-1.35, .42, 0], [-1.8, .32, .06], [-2.05, .28, .14]], [.22, .13, .05], .1)], W0);
  const R = .36, hc = [2.26, .9, .03], Fh = FR(hc, rot(o.turn ?? .42, .06, .04), R), H = headTurtle(), headW = place(H.prims, Fh), hw = p => toW(Fh, p);
  /* ひれ足：前は 大きく 横へ 広げ、後ろは 小さい */
  const fl = [];
  for (const [x, z, yw, L, W] of [[.95, 1.0, .7, .78, .34], [.95, -1.0, -.7, .78, .34], [-.95, .95, 2.4, .5, .26], [-.95, -.95, -2.4, .5, .26]]) { const d = [Math.cos(yw), 0, Math.sin(yw)], p0 = [x, .32, z], p1 = add(p0, mul(d, L)); fl.push(...place([c(p0, lerp(p0, p1, .4), .2, .17, { k: .08 }), e(add(lerp(p0, p1, .75), [0, -.12, 0]), [L * .5, .07, W], { k: .06, rot: [-yw, 0, 0] })], W0));
    for (const a of [-.3, 0, .3]) ex.push({ t: 'claw', p: add(add(p1, mul(d, L * .16)), [Math.sin(yw) * a * W * 2, -.14, -Math.cos(yw) * a * W * 2]), d: norm([d[0], -.3, d[2]]), c: [0, -1, 0], len: .1, r: .04, curve: .3, tip: .4, col: '#e8e2d0' }); }
  B.push(...body, ...fl, ...headW); zones.push(zoneOf(body, .066, .04), zoneOf(fl, .05, .03), zoneOf(headW, .02, .04));
  const paint = [{ c: shade(col, .7), top: 1, n0: .2, n1: .95, k: .4 }, { c: mixc(col, bel, .8), p: hw([.9, -.4, 0]), r: R * .9, f: .7, k: .7 }, { c: '#4a2a2a', fn: (x, y, z) => { const l = toL(Fh, [x, y, z]); return vlen(l) < 1.8 ? sstep(1, .8, Math.hypot((l[0] - .72) / .56, (l[1] + .36) / .05, l[2] / .5)) : 0; }, k: 1 }, { c: mixc(col, bel, .7), under: 1, n0: .2, n1: .7, k: .7 }];
  for (const sg of [1, -1]) paint.push({ c: shade(col, .5), p: hw([.5, .2, sg * .5]), r: R * .36, f: .5, k: .8 }, { c: mixc(col, '#ff9a9a', .5), p: hw([.1, -.2, sg * .66]), r: R * .32, f: .8, k: .55 });
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .6), b0: -.3, b1: .1, pat: 'scutes', pc: shade(col, .6), ps: 1.2, pk: .4, paint, bump: .4, uvS: 1.0, rough: .5 } }];
  /* こうら（岩の ような ふち）と、その 上の 草の しま */
  const C0 = [0, .6, 0], SR = [1.52, .5, 1.24], SH = place([e(C0, SR, { k: .1 }), e([0, .46, 0], [1.62, .17, 1.34], { k: .08 })], W0);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; SH.push(...place([e([Math.cos(a) * 1.56, .47 + (i % 3) * .02, Math.sin(a) * 1.28], [.2, .1 + (i % 2) * .04, .16], { k: .04, rot: [-a, 0, 0] })], W0)); }
  g.push({ hq: 1, prims: SH, zones: [zoneOf(SH, .05, .03)], mat: { kind: 'shell', col: shC, belly: shade(shC, .8), b0: -.3, b1: .1, bump: .55, uvS: 1.5, rough: .6, coat: .2, paint: [{ c: '#8a8a7a', top: 1, n0: .2, n1: .7, k: .35, noise: 6 }, { c: '#e8e4d8', fn: (x, y, z) => y < .56 ? sstep(.75, .95, Math.sin(x * 23) * Math.sin(z * 19)) : 0, k: .8 }] } });
  const grass = place([e([-.05, 1.0, 0], [1.16, .2, .92], { k: .1 }), e([-.4, 1.12, -.1], [.5, .16, .46], { k: .1 })], W0);
  g.push({ hq: 1, prims: grass, zones: [zoneOf(grass, .05, .03)], furZones: [zoneOf(grass, .05, .05)], mat: { kind: 'fur', col: '#5aa848', belly: '#8ad070', b0: -.2, b1: .8, paint: [{ c: '#e8d8a0', fn: (x, y, z) => sstep(.22, .12, Math.hypot(x - .42, z + .12)), k: .9 }] }, fur: { len: .07, layers: 6, gravity: .0, comb: .1, under: .7, flow: () => [0, 1, 0] } });
  /* ヤシの 木（みきは 少し まがる。葉は 上から たれ下がる）・ヤシの 実 */
  const trunks = [], wood = '#8a6440';
  for (const [x, z, h, lean] of [[-.42, -.22, 1.2, -.22], [-.8, .34, .8, -.3], [.1, .5, .62, .2]]) { const b = [x, 1.14, z], t = [x + lean, 1.14 + h, z + lean * .3], m = [x + lean * .2, 1.14 + h * .55, z]; trunks.push(...place(chain([b, m, t], [.07, .055, .045], .03), W0));
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + x, d = [Math.cos(a), 0, Math.sin(a)], Lf = h * .55 + .2; ex.push({ t: 'horn', pts: [t, add(t, [d[0] * Lf * .45, .16, d[2] * Lf * .45]), add(t, [d[0] * Lf * .85, -.02, d[2] * Lf * .85]), add(t, [d[0] * Lf, -.28, d[2] * Lf])], r0: .05, r1: .012, col: k % 2 ? '#3a8a3a' : '#4aa040' }); }
    ex.push({ t: 'ball', p: add(t, [.05, -.06, .04]), r: .06, col: '#6a4a2a' }, { t: 'ball', p: add(t, [-.06, -.08, -.03]), r: .055, col: '#6a4a2a' }); }
  g.push({ hq: 1, resK: .7, prims: trunks, zones: [zoneOf(trunks, .024, .03)], mat: { kind: 'skin', col: wood, belly: shade(wood, 1.15), b0: -.2, b1: .7, pat: 'bands', pc: shade(wood, .6), ps: 2.2, pk: .5, bump: .4, rough: .8 } });
  /* たき火（まきと ほのお）・岩 */
  for (const a of [0, 1.05, 2.1]) ex.push({ t: 'mesh', g: 'cyl', p: [.42, 1.22, -.12], s: [.035, .26, .035], col: '#5a3a22', r: [1.3, a, 0] });
  ex.push({ t: 'flame', p: [.42, 1.3, -.12], s: .42, col: '#ff7a1a' }, { t: 'rock', p: [.86, 1.1, -.36], s: [.16, .13, .14], col: '#8a8a86' }, { t: 'rock', p: [-.2, 1.16, .56], s: [.12, .1, .1], col: '#9a9a94' }, { t: 'rock', p: [.72, 1.08, .4], s: [.1, .08, .1], col: '#8a8a86' });
  eyesAt(eyes, Fh, H, R, { eye: o.eye || '#5a7a4a', sclera: '#f6fff0', rim: '#1e3a2a', glow: .1, lid: shade(col, .7), openU: .5, openL: .52, tilt: -.14, side: .45, pr: .46 });
  const top = [-.42, 2.5, -.22];
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .01, core: 1.8, breathe: .012 }, water: true, waterY: .5,
    anchors: { top: hw(H.top), topR: R * .8, neck: [1.66, .62, 0], neckR: .34, neckAxis: [.9, .35, 0], scarfTail: [1.66, .4, .26], back: [.3, 1.2, .1], h: 2.7, snout: hw(H.snout), hp: hc, hs: 1, R, tail: [-2.05, .28, .14] } };
}

/* ---------- 頭（キツネ）：細く とがった 口先・大きな 三角の 耳・ほおの 毛。頭の 半径＝1 ---------- */
function headFox(o = {}) {
  const P = [], er = .23, jaw = o.jaw ?? .05, es = o.ear || 1;
  P.push(e([-.1, .1, 0], [.92, .8, .88], { k: .2 }), e([.25, .34, 0], [.56, .34, .6], { k: .2 }));
  P.push(e([.4, .38, .4], [.34, .13, .26], { m: 1, k: .08, rot: [-.4, 0, -.3] }));
  P.push(e([.0, -.3, .66], [.5, .4, .3], { m: 1, k: .16 }));                                  // ほおの 毛
  P.push(c([.4, -.06, 0], [1.5, -.12, 0], .42, .15, { k: .16 }), e([1.56, -.08, 0], [.1, .09, .12], { k: .04 }));   // 細い 口先・はな
  P.push(e([1.1, -.26, .12], [.34, .1, .14], { m: 1, k: .06 }));
  P.push(c([.4, -.4 - jaw * .6, 0], [1.35, -.3 - jaw * 1.4, 0], .2, .08, { k: .07 }));        // 下あご
  P.push(c([1.5, -.2, 0], [.9, -.3 - jaw * .3, .22], .03, .03, { m: 1, sub: 1, k: .03 }));    // 口の 線（少し わらう）
  const ey = [.42, .2, .44];
  P.push(e([ey[0] + .08, ey[1], ey[2] + .03], [er, er * .96, er], { m: 1, sub: 1, k: .06 }));
  P.push(e([-.3, 1.1, .5], [.17 * es, .62 * es, .32 * es], { m: 1, k: .07, rot: [.3, 0, .25] }), e([-.22, 1.1, .54], [.1 * es, .44 * es, .2 * es], { m: 1, sub: 1, k: .05, rot: [.3, 0, .25] }));
  return { prims: P, eye: ey, eyeR: er, jaw, top: [-.1, 1.0, 0], snout: [1.62, -.1, 0], nose: [1.56, -.06, 0], pad: [1.2, -.24, .2], ear: [-.2, 1.14, .56] };
}
/* ---------- 頭（ワシ）：丸い 頭・するどい まゆ・耳の ような 羽。くちばしは 別の 部品（beak） ---------- */
function headEagle() {
  const P = [e([-.1, .08, 0], [.95, .88, .86], { k: .2 }), e([.3, .4, 0], [.56, .3, .56], { k: .16 }), e([.5, -.1, 0], [.5, .4, .5], { k: .16 }), e([.42, .46, .4], [.46, .16, .28], { m: 1, k: .07, rot: [-.35, 0, -.34] }), e([.1, -.26, .56], [.4, .36, .26], { m: 1, k: .14 }), e([.52, .2, .5], [.26, .25, .26], { m: 1, sub: 1, k: .06 }),
    e([-.4, .9, .46], [.14, .44, .2], { m: 1, k: .06, rot: [.4, 0, .3] })];
  const beak = [c([.6, .0, 0], [1.36, -.1, 0], .42, .17, { k: .05 }), c([1.36, -.1, 0], [1.56, -.56, 0], .17, .03, { k: .04 }), c([.6, -.36, 0], [1.2, -.42, 0], .26, .09, { k: .04 }), e([.95, -.24, 0], [.5, .03, .32], { sub: 1, k: .02 }), e([.96, .1, .2], [.055, .045, .055], { m: 1, sub: 1, k: .02 })];
  return { prims: P, beak, eye: [.52, .2, .5], eyeR: .25, top: [-.1, .98, 0], snout: [1.56, -.5, 0], nose: [2.6, 0, 0], ear: [-.4, 1.0, .5], noRim: 1 };
}
/* ---------- 頭（ウサギに にた 小さな けもの）：丸い 頭・大きな 目・長い 耳 ---------- */
function headBunny(o = {}) {
  const P = [e([-.05, .05, 0], [1.0, .95, .98], { k: .2 }), e([.55, -.2, 0], [.56, .44, .6], { k: .2 }), e([.5, -.34, .34], [.3, .26, .26], { m: 1, k: .1 }), e([.98, -.12, 0], [.1, .08, .12], { k: .04 }),
    c([1.02, -.22, 0], [.95, -.4, 0], .03, .03, { sub: 1, k: .03 }), c([.95, -.4, 0], [.72, -.46, .22], .03, .03, { m: 1, sub: 1, k: .03 }),
    e([-.3, 1.5, .4], [.2, .95, .3], { m: 1, k: .08, rot: [.2, 0, .22] }), e([-.2, 1.55, .45], [.11, .74, .18], { m: 1, sub: 1, k: .05, rot: [.2, 0, .22] })];
  const ey = [.5, .1, .56], er = o.eyeR || .34; P.push(e([ey[0] + .06, ey[1], ey[2] + .04], [er, er, er], { m: 1, sub: 1, k: .06 }));
  return { prims: P, eye: ey, eyeR: er, top: [.3, .92, 0], snout: [1.08, -.16, 0], nose: [.98, -.1, 0], pad: [.8, -.34, .3], ear: [-.2, 1.6, .47] };
}
/* ---------- 頭（バク）：ゾウの ような みじかい はな・小さな 目・きば ---------- */
function headTapir() {
  const P = [e([-.1, .1, 0], [.95, .82, .84], { k: .2 }), e([.4, .2, 0], [.6, .46, .6], { k: .2 }), ...chain([[.8, .0, 0], [1.3, -.2, 0], [1.6, -.6, 0], [1.66, -1.0, 0], [1.9, -1.2, 0]], [.4, .3, .22, .17, .14], .1),
    e([1.98, -1.22, .07], [.05, .05, .045], { m: 1, sub: 1, k: .02 }), e([.5, -.5, 0], [.56, .2, .44], { k: .1 }), e([.36, .42, .42], [.3, .12, .22], { m: 1, k: .06, rot: [-.3, 0, -.1] }),
    e([-.5, .7, .62], [.1, .26, .22], { m: 1, k: .05, rot: [.4, 0, .3] }), e([-.46, .7, .68], [.05, .17, .13], { m: 1, sub: 1, k: .03, rot: [.4, 0, .3] })];
  const ey = [.42, .2, .5]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.2, .19, .2], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .2, top: [-.1, .92, 0], snout: [1.95, -1.2, 0], nose: [1.95, -1.2, 0], ear: [-.46, .74, .7], tusk: [.86, -.5, .34], noRim: 1 };
}
/* ---------- 頭（ウシ）：はばの 広い ひたい・大きな はな・横に はり出した 耳 ---------- */
function headBull() {
  const P = [e([-.1, .12, 0], [.95, .84, .95], { k: .2 }), e([.3, .4, 0], [.6, .34, .8], { k: .18 }), c([.4, -.05, 0], [1.2, -.36, 0], .62, .5, { k: .18 }), e([1.36, -.42, 0], [.36, .36, .5], { k: .12 }),
    e([1.6, -.38, .22], [.09, .1, .08], { m: 1, sub: 1, k: .03 }), e([.7, -.72, 0], [.6, .16, .42], { k: .09 }), c([1.6, -.66, 0], [1.0, -.64, .42], .035, .03, { m: 1, sub: 1, k: .03 }),
    e([.42, .44, .5], [.36, .15, .26], { m: 1, k: .07, rot: [-.3, 0, -.3] }), e([-.3, .3, 1.0], [.16, .2, .36], { m: 1, k: .06, rot: [0, 0, .5] }), e([-.26, .3, 1.06], [.09, .12, .24], { m: 1, sub: 1, k: .04, rot: [0, 0, .5] })];
  const ey = [.5, .18, .6]; P.push(e([ey[0] + .06, ey[1], ey[2] + .03], [.22, .21, .22], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .22, top: [-.1, .96, 0], snout: [1.72, -.42, 0], nose: [1.66, -.4, 0], ear: [-.26, .3, 1.1], horn: [0, .8, .56], tusk: [1.1, -.6, .44], noRim: 1 };
}

/* ---------- けものの かざり ---------- */
/* ヘビの しっぽ（先が ヘビの 頭）：pts＝根もとから 先へ */
function snakeTail(g, ex, eyes, pts, R, col, bel) {
  const L = crLine(pts, 4), tb = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .08), W0), n = L.length, tip = L[n - 1].slice(0, 3), d = norm(sub(tip, L[n - 3].slice(0, 3)));
  const Fs = frameDir(add(tip, mul(d, R * .5)), d, [0, 1, 0], R), H = headRyu({ jaw: .16, eyeR: .27 }), hW = place(H.prims, Fs), paint = [{ c: shade(col, .7), top: 1, n0: .3, n1: .95, k: .4 }, { c: bel, under: 1, n0: .2, n1: .7, k: .8 }];
  ryuFacePaint(paint, Fs, H, R, col, bel);
  g.push({ hq: 1, prims: [...tb, ...hW], zones: [zoneOf(tb, .034, .03), zoneOf(hW, Math.max(.0125, R * .12), .03)], mat: { kind: 'scale', col, belly: mixc(col, bel, .6), b0: -.3, b1: .1, pat: 'bands', pc: shade(col, .55), ps: 1.6, pk: .5, paint, bump: .3, uvS: 1.3, rough: .35, coat: .6 } });
  ryuFace(ex, eyes, Fs, H, R, { eye: '#ffd23a', lid: shade(col, .7), whisk: 0, plainHorn: 1, hornL: .01, glow: .4, fang: 1.5, tilt: .2 });
  ex.push({ t: 'tongue', p: toW(Fs, H.snout), len: R * .8 });
  return toW(Fs, H.top);
}
/* サソリの しっぽ：ふしの ある 太い お が せなかの 上へ そり返り、先に 毒ばり */
function scorpTail(g, ex, pts, r, col) {
  const L = crLine(pts, 3), P = [], n = L.length;
  for (let i = 0; i < n - 1; i += 2) { const a = L[i], b = L[Math.min(n - 1, i + 2)], m = lerp(a, b, .5), d = norm(sub(b.slice(0, 3), a.slice(0, 3))), F = frameDir(m.slice(0, 3), d, [0, 0, 1], 1), rr = (a[3] ?? r); P.push(...place([e([0, 0, 0], [vlen(sub(b.slice(0, 3), a.slice(0, 3))) * .62, rr, rr * 1.08], { k: .012 })], F)); }
  const tip = L[n - 1].slice(0, 3), d = norm(sub(tip, L[n - 3].slice(0, 3))), rb = (L[n - 1][3] ?? r) * 1.5; P.push(...place([e(add(tip, mul(d, rb * .5)), [rb, rb, rb], { k: .02 })], W0));
  g.push({ hq: 1, prims: P, zones: [zoneOf(P, .03, .03)], mat: { kind: 'shell', col, belly: shade(col, .7), b0: -.3, b1: .2, bump: .15, uvS: 1.2, rough: .25, coat: .9, metal: .2 } });
  const sd = norm(add(d, [.5, -.9, 0])); ex.push({ t: 'claw', p: add(tip, mul(d, rb * 1.1)), d: sd, c: d, len: rb * 2.4, r: rb * .5, curve: .5, tip: .1, col: '#2a1010', rough: .2 });
  return tip;
}
/* たてがみ（ライオン）：顔の 後ろを かこむ 毛の 輪・むねの 毛 */
function maneOf(g, hc, R, col, col2, q = {}) {
  const k = q.k || 1, P = place([e(add(hc, [-R * .85, -R * .05, 0]), [R * .7, R * 1.42 * k, R * 1.46 * k], { k: .1 }), e(add(hc, [-R * 1.7, -R * .8, 0]), [R * 1.0, R * 1.16 * k, R * 1.1 * k], { k: .1 }), e(add(hc, [-R * 1.0, -R * 1.75, 0]), [R * .7, R * .9, R * .86 * k], { k: .1 })], W0);
  g.push({ hq: 1, prims: P, zones: [zoneOf(P, .042, .03)], furZones: [zoneOf(P, .042, .08)], furRes: .7, mat: { kind: 'fur', col, belly: col2 || shade(col, .7), b0: -.2, b1: .7 }, fur: { len: q.len || .11, layers: 6, gravity: .03, comb: .5, under: .65, flow: () => [-.7, -.6, 0] } });
}
/* 9本の しっぽ（キツネ）：おうぎの ように 広がり、先は 白い */
function foxTails(g, root, n, col, tip, q = {}) {
  const P = [], L0 = q.len || 1.15;
  for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0, a = t * (q.spread || 2.5), up = Math.cos(a), sd = Math.sin(a), Ln = L0 * (1 - Math.abs(t) * .22);
    const pts = [root, add(root, [-.22 * Ln, .18 * Ln * up + .05, sd * .3 * Ln]), add(root, [-.52 * Ln, .62 * Ln * up + .1, sd * .7 * Ln]), add(root, [-.5 * Ln, 1.05 * Ln * up + .14, sd * 1.02 * Ln]), add(root, [-.3 * Ln, 1.3 * Ln * up + .16, sd * 1.15 * Ln])];
    P.push(...place(chain(pts, [.07, .12, .15, .12, .05].map(v => v * (q.rk || 1)), .06), W0)); }
  g.push({ hq: 1, prims: P, zones: [zoneOf(P, .052, .04)], furZones: [zoneOf(P, .052, .08)], furRes: .7, mat: { kind: 'fur', col: tip, belly: col, b0: .35, b1: .8 }, fur: { len: .1, layers: 7, gravity: .0, comb: .3, under: .7, flow: (x, y, z) => norm([x - root[0], y - root[1], z - root[2]]) } });
}

/* =====================================================================
   4本足の けもの（共通）：ボドミン・ビャッコ・フェンリルと 同じ ほね組み（しのび足／むねを はる）。
   st＝{ col, bel, H（頭）, hs, pose, thick, limb, tail…, heads3, talon, noFur, mat, paint(ctx), extra(ctx) }
   ===================================================================== */
function beastH(o, st) {
  const s = (o.big ? 1.2 : 1) * (o.k || 1) * (st.size || 1), col = st.col, bel = st.bel, PR = st.pose !== 'prowl', T = st.thick || 1, LT = st.limb || T ** .7, zk = 1 + (T - 1) * .7;
  const B = [], ex = [], eyes = [], Z = p => [p[0], p[1], p[2] * zk];
  const shR = Z(PR ? [.44, .86, .18] : [.42, .8, .17]), elR = Z(PR ? [.36, .56, .2] : [.3, .52, .2]), wrR = Z(PR ? [.42, .26, .2] : [.44, .25, .2]), pwR = Z(PR ? [.46, 0, .2] : [.52, 0, .2]);
  const shL = Z(PR ? [.44, .86, -.18] : [.42, .8, -.17]), elL = Z(PR ? [.42, .56, -.2] : [.38, .54, -.2]), wrL = Z(PR ? [.52, .27, -.2] : [.6, .36, -.2]), pwL = Z([.58, 0, -.2]);
  const hpR = Z([-.56, .82, .16]), knR = Z([-.42, .5, .21]), hkR = Z([-.78, .3, .19]), phR = Z([-.7, 0, .19]);
  const hpL = Z([-.56, .82, -.16]), knL = Z([-.3, .5, -.21]), hkL = Z([-.52, .27, -.19]), phL = Z([-.38, 0, -.19]);
  const TL = st.tl || 1, tail = st.tailPts || (PR ? [[-.7, .9, 0], [-.7 - .24 * TL, .98, .02], [-.7 - .4 * TL, 1.18, .06], [-.7 - .4 * TL, 1.42, .1], [-.7 - .27 * TL, 1.58, .14], [-.7 - .1 * TL, 1.58, .16]] : [[-.7, .88, 0], [-.7 - .27 * TL, .76, .02], [-.7 - .52 * TL, .56, .06], [-.7 - .74 * TL, .47, .1], [-.7 - .9 * TL, .56, .14], [-.7 - .93 * TL, .76, .16]]), tr = st.tailR || 1, nkK = st.neckK || 1;
  const hs = st.hs || 1, R = .228 * hs, hc = st.hc || (PR ? [1.0, 1.12, .06] : [1.02, .87, .06]), hr = st.hrot || [.5, PR ? .06 : -.04, .05], H = st.H;
  const HEADS = [{ H, R, Fh: FR(hc, rot(o.turn ?? hr[0], hr[1], hr[2]), R), hc }];
  const body = [e([.24, .74, 0], [.36, .29 * T, .24 * T], { k: .18 }), e([-.14, .74, 0], [.38, .22 * T, .2 * T], { k: .18 }), e([-.5, .78, 0], [.26, .24 * T, .22 * T], { k: .18 }),
    e([.38, .9, .13 * zk], [.19, .24, .1 * T], { m: 1, k: .1, rot: [0, -.35, .12] }), e([-.5, .76, .14 * zk], [.24, .27, .13 * T], { m: 1, k: .12, rot: [0, .3, 0] }),
    ...chain([[-.62, .92, 0], [-.2, .93, 0], [.2, .97, 0], [.5, .93, 0]], [.1, .1, .11, .12].map(v => v * T), .12),
    ...chain(st.neck || (PR ? [[.5, .88, 0], [.7, .98, .02], [.86, 1.07, .04]] : [[.5, .86, 0], [.72, .87, .02], [.9, .85, .04]]), [.2, .17, .15].map(v => v * nkK), .14)];
  if (st.heads3) for (const sg of [1, -1]) { const hc2 = [hc[0] - .1, hc[1] - .05, hc[2] + sg * .44 * hs], R2 = R * .94; body.push(...chain([[.5, .88, sg * .1], [.68, .96, sg * .26], add(hc2, [-.14, -.04, 0])], [.19, .16, .14].map(v => v * nkK), .12)); HEADS.push({ H: st.heads3[sg > 0 ? 0 : 1], R: R2, Fh: FR(hc2, rot((o.turn ?? hr[0]) + sg * .55, hr[1] - .06, 0), R2), hc: hc2 }); }
  if (st.tail !== false) body.push(...chain(tail, [.085, .075, .066, .06, .056, .05].map(v => v * tr), .06), e(tail[5], [.062 * tr, .062 * tr, .062 * tr], { k: .04 }));
  B.push(...place(body, W0));
  const fore = (S, El, Wr, Pw) => [...chain([S, lerp(S, El, .5), El], [.15, .13, .095].map(v => v * LT), .09), e(add(El, [-.045, .01, 0]), [.078 * LT, .082 * LT, .07 * LT], { k: .04 }),
    ...chain([El, lerp(El, Wr, .3), Wr], [.092, .09, .066].map(v => v * LT), .05), e(Wr, [.07 * LT, .07 * LT, .066 * LT], { k: .03 }), ...(Pw ? chain([Wr, add(Pw, [-.03, .1, 0])], [.064 * LT, .07 * LT], .04) : [])];
  const hind = (Hp, Kn, Hk, Pw) => [...chain([Hp, lerp(Hp, Kn, .5), Kn], [.17, .15, .095].map(v => v * LT), .1), e(add(Kn, [.03, 0, 0]), [.085 * LT, .09 * LT, .08 * LT], { k: .04 }),
    ...chain([Kn, lerp(Kn, Hk, .4), Hk], [.085, .075, .046].map(v => v * LT), .05), c(add(Kn, [-.05, -.04, 0]), add(lerp(Kn, Hk, .55), [-.03, 0, 0]), .07 * LT, .045 * LT, { k: .05 }), e(add(Hk, [-.02, .01, 0]), [.052 * LT, .055 * LT, .05 * LT], { k: .03 }), ...chain([Hk, add(Pw, [-.03, .1, 0])], [.046 * LT, .058 * LT], .04)];
  const PS = .235 * LT ** .8 * (st.pawS || 1), pawL0 = add(wrL, [.02, -.21, 0]);
  B.push(...place(fore(shR, elR, wrR, pwR), W0), ...place(fore(shL, elL, wrL, PR ? pwL : null), W0), ...place(hind(hpR, knR, hkR, phR), W0), ...place(hind(hpL, knL, hkL, phL), W0));
  if (st.legs6) B.push(...place(fore(Z([-.04, .8, .19]), Z([-.14, .52, .21]), Z([-.02, .25, .21]), Z([.04, 0, .21])), W0), ...place(fore(Z([-.04, .8, -.19]), Z([-.1, .52, -.21]), Z([.06, .25, -.21]), Z([.12, 0, -.21])), W0));
  const pw = st.footP ? st.footP() : pawCat(), tl = st.talon ? footClaw(.4) : null, FS = PS * 1.3;
  const FpR = FR(st.talon ? [pwR[0] - FS * .1, 0, pwR[2]] : pwR, rot(.08, 0, 0), st.talon ? FS : PS), FpL = PR ? FR(st.talon ? [pwL[0] - FS * .1, 0, pwL[2]] : pwL, rot(-.08, 0, 0), st.talon ? FS : PS) : FR(pawL0, rot(-.05, -1.15, 0), st.talon ? FS : PS), FqR = FR(phR, rot(.1, 0, 0), PS * 1.05), FqL = FR(phL, rot(-.06, 0, 0), PS * 1.05);
  const paws = [[FpR, -1, 1], [FpL, 1, 1], [FqR, -1, 0], [FqL, 1, 0]].map(([F, mir, front]) => { const part = front && tl ? tl : pw; return { F, mir, part, W: place(part.prims, F, mir), tal: front && !!tl }; });
  if (st.legs6) for (const [P0, mir, rz] of [[Z([.04, 0, .21]), -1, .08], [Z([.12, 0, -.21]), 1, -.08]]) { const F = FR(P0, rot(rz, 0, 0), PS); paws.push({ F, mir, part: pw, W: place(pw.prims, F, mir), tal: false }); }
  if (!PR) B.push(...place([c(wrL, toW(FpL, [-.05, .33, 0]), .064 * LT, .078 * LT, { k: .04 })], W0));
  const talW = []; for (const q of paws) (q.tal ? talW : B).push(...q.W);
  const zones = [...paws.filter(q => !q.tal).map(q => zoneOf(q.W, .0155, .045))], furZones = [];
  for (const [hi, h] of HEADS.entries()) { h.W = place(h.H.prims, h.Fh); h.hw = p => toW(h.Fh, p); B.push(...h.W); zones.push(zoneOf(h.W, Math.max(.0128, h.R * (hi ? .078 : .056)) * (st.zhK || 1), .05)); furZones.push(zoneOf(h.W, .026, .05)); }
  const Fh = HEADS[0].Fh, hw = HEADS[0].hw;
  /* 毛：顔は ごく 短く。はな・口・目の まわり・足の うらは なし。たてがみ（首〜せなか）は 長く */
  const lenAt = (x, y, z, nx, ny, nz) => {
    const p = [x, y, z]; let m = 1;
    for (const h of HEADS) { const hl = toL(h.Fh, p); if (vlen(hl) > 1.9) continue; const HH = h.H; m = .34 + .6 * sstep(.35, -.7, hl[0]);
      m *= sstep(.1, .24, Math.hypot(hl[0] - HH.nose[0] + .02, hl[1] - HH.nose[1] + .02, hl[2] * .75));
      if (HH.inMouth) m *= sstep(.85, 1.15, HH.inMouth(hl));
      for (const sg of [1, -1]) m *= sstep(.25, .36, Math.hypot(hl[0] - HH.eye[0] - .12, hl[1] - HH.eye[1], hl[2] - sg * HH.eye[2]));
      if (hl[0] < .4 && hl[1] < -.05 && Math.abs(hl[2]) > .4) m = Math.max(m, 1.25 * sstep(.45, .15, hl[0])); if (st.faceFur) m *= st.faceFur; }
    for (const q of paws) { const l = toL(q.F, p); if (Math.abs(l[0]) < 1 && Math.abs(l[2]) < .8 && l[1] < .9 && l[1] > -.2) m *= Math.max(.3, sstep(.1, .5, l[1])) * sstep(-.02, .08, l[1]); }
    if (y < .62 && Math.abs(x) < .6 && ny < -.2) m *= 1.25;
    if (x > .3 && x < .7 && y < .75 && nx > .1) m *= 1.15;
    if (st.maneB && y > .72 && x > -.75 && x < .8 && vlen(toL(Fh, p)) > 1.25) m *= 1 + (st.maneB - 1) * sstep(.74, .94, y) * sstep(.3, .1, Math.abs(z));
    return st.lenAt ? st.lenAt(m, x, y, z) : m;
  };
  const flow = (x, y, z) => { for (const h of HEADS) if (vlen(toL(h.Fh, [x, y, z])) < 1.7) return add(mul(h.Fh.M[0], -1), [0, -.25, 0]); return [-1, -.3, 0]; };
  const fur = st.noFur ? undefined : { len: (st.fl || .035) * .95, layers: st.layers || (st.shag ? 8 : 6), gravity: st.shag ? .02 : .003, comb: st.shag ? .6 : .85, lenAt, flow, under: .7, thin: .7, tint: st.furTint || [1, 1, 1] };
  const paint = [{ c: st.topC || shade(col, .78), top: 1, n0: .05, n1: .85, k: st.topA ?? .4 }];
  for (const h of HEADS) { const HH = h.H, hR = h.R;
    paint.push({ c: st.mouthC || mixc(col, bel, .6), p: h.hw([.95, -.36, 0]), r: hR * .6, f: .7, k: st.mouthA ?? .6 });
    if (HH.inMouth) paint.push({ c: '#5a1418', fn: (x, y, z) => { const hl = toL(h.Fh, [x, y, z]); return vlen(hl) < 2.2 ? sstep(1.0, .86, HH.inMouth(hl)) * sstep(HH.nose[0], HH.nose[0] - .14, hl[0]) : 0; }, k: 1 });
    paint.push({ c: st.noseC || '#3a2a2e', p: h.hw(HH.nose), r: hR * .2, f: .4, k: .9 });
    for (const sg of [1, -1]) paint.push({ c: st.earC || mixc(col, '#ffa0a0', .5), p: h.hw([HH.ear[0], HH.ear[1], HH.ear[2] * sg]), r: hR * .26, f: .6, k: .7 });
    if (!HH.noRim || st.rimC) for (const sg of [1, -1]) paint.push({ c: st.rimC || shade(col, .3), p: h.hw([HH.eye[0], HH.eye[1], HH.eye[2] * sg]), r: hR * (st.rimR || .36), f: st.rimF ?? .5, k: .9 }); }
  const ctx = { B, ex, eyes, zones, paint, HEADS, Fh, hw, H, R, hc, col, bel, PR, tailEnd: tail[5], tail, feet: { pwR, pwL, phR, phL }, zk };
  if (st.paint) paint.push(...st.paint(ctx));
  const g = [{ hq: 1, prims: B, zones, furZones: st.noFur ? undefined : furZones, furRes: .9, mat: Object.assign({ kind: 'fur', col, belly: bel, b0: .05, b1: .45, paint }, st.mat || {}), fur }];
  ctx.g = g;
  if (talW.length) { g.push({ hq: 1, prims: talW, zones: [zoneOf(talW, .016, .03)], mat: { kind: 'skin', col: st.talon, belly: shade(st.talon, .7), b0: -.2, b1: .7, bump: .25, rough: .5 } }); }
  for (const h of HEADS) { const HH = h.H, hR = h.R, er = HH.eyeR * hR * .97;
    if (HH.beak) { const bk = place(HH.beak, h.Fh), bc = st.beakC || '#ffc928'; g.push({ hq: 1, prims: bk, zones: [zoneOf(bk, Math.max(.01, hR * .055), .02)], mat: { kind: 'skin', col: shade(bc, .85), belly: shade(bc, .6), b0: -.2, b1: .7, bump: .05, rough: .25, coat: .9 } }); }
    for (const sg of [1, -1]) eyes.push(Object.assign({ hq: 1, p: h.hw([HH.eye[0], HH.eye[1], HH.eye[2] * sg]), r: er, dir: dirW(h.Fh, [1, .04, sg * (st.eyeSide ?? .27)]), iris: o.eye || st.eye || '#b8e04a', ir: 64, pr: .4, pupil: st.pupil ?? 'oval', sclera: st.sclera || '#f4f0dc', rim: st.eyeRim || '#1a1206', glow: st.eyeGlow ?? .3, lid: st.lidC || shade(col, .5), openU: .58, openL: .46, tilt: -sg * .24, blink: sg > 0 ? 0 : .03 }, st.eyeQ || {}));
    if (HH.teeth) for (const t of HH.teeth) ex.push({ t: 'claw', p: h.hw(t.p), d: dirW(h.Fh, t.d), c: dirW(h.Fh, [-1, 0, 0]), len: hR * t.l, r: hR * t.r, curve: .2, tip: .3, col: '#fffaf0', rough: .35 });
    if (HH.tongue) g.push({ hq: 1, resK: .5, prims: place(HH.tongue, h.Fh), mat: { kind: 'skin', col: '#c8485c', belly: '#c8485c', bump: .1 } });
    if (st.fangs) for (const sg of [1, -1]) ex.push({ t: 'claw', p: h.hw([1.02, -.42, sg * .2]), d: dirW(h.Fh, [.1, -1, 0]), c: dirW(h.Fh, [-1, 0, 0]), len: hR * st.fangs, r: hR * .06, curve: .3, tip: .25, col: '#fffaf0', rough: .35 });
    if (st.whisk && HH.pad) for (const sg of [1, -1]) for (let i = 0; i < 3; i++) ex.push({ t: 'claw', p: h.hw([HH.pad[0] - i * .05, HH.pad[1] + (i - 1) * .07, sg * HH.pad[2]]), d: dirW(h.Fh, [.2 - i * .14, .14 - i * .12, sg]), c: [0, -1, 0], len: hR * (1.15 - i * .1), r: .0042, curve: .16, tip: .25, col: '#f4f0e8', rough: .6 }); }
  for (const q of paws) for (const t of q.part.tips) ex.push({ t: 'claw', p: toW(q.F, [t.p[0], t.p[1], t.p[2] * q.mir]), d: dirW(q.F, [t.d[0], t.d[1], t.d[2] * q.mir]), c: dirW(q.F, [0, -1, 0]), len: q.tal ? FS * .3 : PS * (st.clawK || .16), r: t.r * (q.tal ? FS * 1.1 : PS), curve: .5, col: st.clawC || '#d8d2c8' });
  if (st.extra) st.extra(ctx);
  const top = hw(H.top), tEnd = ctx.tailEnd;
  return { groups: g, eyes, extras: ex, lid: col, scale: s, anim: Object.assign({ sway: .02, core: 1.3, breathe: .015 }, st.anim || {}),
    anchors: Object.assign({ top, topR: R * .95, neck: PR ? [.7, .99, .02] : [.74, .87, .02], neckR: .2 * nkK * 1.05, neckAxis: PR ? [.85, .5, .1] : [1, .02, .1], scarfTail: PR ? [.7, .78, .2] : [.72, .66, .2], cape: { flat: 1, p: [.5, 1.1, 0], w: 1.0, h: 1.05, r: .27, dy: -.07, sag: -.03, flare: .12, clasp: [.62, .98, 0], claspR: .045 }, back: [-.1, .98 + (T - 1) * .2, 0], h: Math.max(top[1], 1.08) + .1, snout: hw(H.snout), tail: tEnd, hp: hc, hs, R, foot: toW(FpR, [.2, .2, 0]) }, st.anchors || {}) };
}

/* =====================================================================
   ジェヴォーダンの けもの（#100）：村を さわがせた 大きな けもの。特徴 ①大きく あけた 口と 長い きば ②せなかの 黒い しまと 立った たてがみ ③オオカミより ずっと 大きい、低く かまえた 体
   ===================================================================== */
function jevaudanH(o) {
  const col = o.c || '#8a4a2a', blk = o.pc || '#2a1410';
  return beastH(o, { size: 1.16, pose: 'prowl', col, bel: o.l || '#c8a078', H: headWolf({ jaw: .34 }), hs: 1.16, thick: 1.16, neckK: 1.2, tl: 1.1, tailR: 1.5, fl: .042, shag: 1, maneB: 2.6, eye: '#ffb020', eyeGlow: .5, sclera: '#fff0c8', rimC: '#1a0a08', noseC: '#1a1012',
    paint: ({ Fh }) => [{ c: blk, fn: (x, y, z, nx, ny) => { if (vlen(toL(Fh, [x, y, z])) < 1.5) return 0; const w = Math.sin(x * 15 + Math.sin(y * 6 + z * 3) * .8); return sstep(.45, .75, w) * sstep(.5, .78, y) * (x < .6 ? 1 : 0); }, k: .92 }, { c: blk, fn: (x, y, z) => y > .86 && Math.abs(z) < .09 && x < .85 && x > -.7 ? 1 : 0, k: .9 }, { c: blk, p: [-1.62, .72, .16], r: .3, f: .6, k: .9 }],
    extra: ({ ex, hw, Fh, R }) => { for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([1.42, -.3, sg * .15]), d: dirW(Fh, [.1, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .5, r: R * .07, curve: .25, tip: .2, col: '#fffaf0', rough: .3 }); } });
}
/* =====================================================================
   ケルベロス（#200）：地の そこの 門を まもる 番犬。特徴 ①3つの 頭（ほえる・にらむ・うなる） ②ヘビの しっぽ ③とげの ついた 首輪と くさり・赤く 光る 目
   ===================================================================== */
function cerberusH(o) {
  const col = o.c || '#3a2a2e';
  return beastH(o, { size: 1.14, col, bel: o.l || '#6a4a4a', H: headWolf({ jaw: .3 }), heads3: [headWolf({ jaw: .08 }), headWolf({ jaw: .2 })], zhK: 1.18, layers: 4, hs: 1.0, thick: 1.22, neckK: 1.1, tail: false, fl: .034, eye: '#ff4020', eyeGlow: .8, sclera: '#ffd8c8', rimC: '#0a0606', noseC: '#141014', earC: '#5a3a3a', topC: '#5a4a52', hc: [1.02, 1.16, 0], hrot: [.42, .04, .04],
    extra: ({ ex, g, eyes, HEADS, ctx }) => {
      const te = snakeTail(g, ex, eyes, [[-.7, .9, 0, .09], [-1.05, 1.0, .04, .08], [-1.3, 1.3, .1, .07], [-1.2, 1.66, .16, .065], [-.92, 1.82, .2, .06]], .11, '#3a5a3a', '#c8d8a0');
      for (const h of HEADS) { const p = h.hw([-1.2, -.42, 0]); ex.push({ t: 'mesh', g: 'torus', p, s: [h.R * .98, .026], col: '#8a8a94', mat: 'metal', r: [1.57, 0, .5] }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5, d = dirW(h.Fh, [.5 * Math.cos(a) * .0 - .0, Math.cos(a), Math.sin(a)]); ex.push({ t: 'claw', p: add(p, mul(d, h.R * .98)), d, c: [1, 0, 0], len: .07, r: .024, curve: 0, tip: .2, col: '#c8c8d0', rough: .2 }); } }
      for (let i = 0; i < 4; i++) ex.push({ t: 'mesh', g: 'torus', p: [.7 + i * .06, .66 - i * .07, .16 + i * .03], s: [.04, .013], col: '#8a8a94', mat: 'metal', r: [i % 2 ? 1.57 : 0, .5 + i, 0] });
    } });
}
/* =====================================================================
   らいじゅう（#105）：かみなりと いっしょに おりて くる けもの。特徴 ①いなずまの 形の しっぽ ②せなかに 立つ 金色の とげ毛 ③青い 体を つつむ 電気
   ===================================================================== */
function raijuH(o) {
  const col = o.c || '#5a7ac8', gold = '#ffe14d';
  return beastH(o, { size: .86, pose: 'prowl', col, bel: o.l || '#e0ecff', H: headFox({ jaw: .16, ear: 1.05 }), hs: 1.1, thick: .95, tail: false, fl: .04, maneB: 2.2, eye: gold, eyeGlow: .8, sclera: '#fffbe0', rimC: '#1e2a5a', noseC: '#1a2040', earC: '#ffe9a0', fangs: .26, whisk: 1,
    paint: ({ Fh, hw, R }) => [{ c: gold, fn: (x, y, z) => { if (vlen(toL(Fh, [x, y, z])) < 1.5) return 0; const zz = Math.abs(z), w = Math.abs(((x * 2.6 + y * 2.2) % 1 + 1) % 1 - .5); return y > .5 && y < .9 && x > -.6 && x < .5 ? sstep(.1, .04, Math.abs(w - .25 + (y - .7) * .5)) * .9 : 0; }, k: .9 }, { c: '#ffffff', p: hw([.9, -.3, 0]), r: R * .7, f: .7, k: .6 }, { c: gold, p: hw([.3, .62, 0]), r: R * .22, sx: .5, sy: 1.6, f: .3, k: 1 }],
    extra: ({ ex }) => {
      const zz = [[-.7, .86, 0], [-1.0, 1.02, .0], [-.92, 1.24, .05], [-1.3, 1.34, .05], [-1.2, 1.6, .1], [-1.62, 1.82, .1]];
      for (let i = 0; i < zz.length - 1; i++) ex.push({ t: 'horn', pts: [zz[i], zz[i + 1]], r0: .075 - i * .011, r1: .068 - i * .012, col: gold }, { t: 'ball', p: zz[i + 1], r: .07 - i * .011, col: gold });
      for (let i = 0; i < 7; i++) { const x = .5 - i * .19, y = .96 + Math.sin(i * 1.2) * .01 + (i < 2 ? .02 : 0); ex.push({ t: 'claw', p: [x, y - .02, 0], d: norm([-.5, 1, (i % 2 - .5) * .5]), c: [-1, 0, 0], len: .16 + (i % 2) * .08, r: .04, curve: .2, tip: .12, col: gold, rough: .3 }); }
      ex.push({ t: 'lightning', p: [0, 1.4, 0], bolt: [[1.5, 2.0, -.9, 1.25, .1, -.8], [-1.0, 2.1, -1.0, -1.5, .2, -.7], [.3, 2.3, -1.2, .1, 1.3, -1.1]] }, { t: 'sparks', p: [0, .9, 0], col: gold, n: 14, spread: 1.0 });
    }, anchors: { tail: [-1.62, 1.82, .1] } });
}
/* =====================================================================
   きゅうびの きつね（#106）：長く 生きた 金色の きつね。特徴 ①おうぎの ように 広がる 9本の しっぽ ②青い きつね火 ③細い 顔と 大きな 耳・目の ふちの 赤い もよう
   ===================================================================== */
function kyubiH(o) {
  const col = '#e2a838', wh = o.tipCol || '#ffffff';
  return beastH(o, { size: .95, col, bel: o.l || '#fff4d8', H: headFox({ jaw: .04, ear: 1.15 }), hs: 1.08, thick: .92, tail: false, fl: .04, furTint: [1, .96, .86], eye: o.eye || '#e8532a', eyeGlow: .5, sclera: '#fff8e8', rimC: '#c8402a', rimR: .3, rimF: .6, noseC: '#2a1a14', earC: '#fff4d8', whisk: 1, topC: shade(col, .9), topA: .2,
    paint: ({ hw, R, Fh }) => [{ c: '#fff8ea', p: hw([1.0, -.36, 0]), r: R * .62, f: .6, k: .85 }, { c: '#fff8ea', p: [.52, .66, 0], r: .26, f: .7, k: .8 }, { c: '#8a5a20', fn: (x, y, z) => y < .3 && vlen(toL(Fh, [x, y, z])) > 1.4 ? sstep(.3, .2, y) : 0, k: .85 }, { c: '#3a2a1a', fn: (x, y, z) => { const l = toL(Fh, [x, y, z]); return l[1] > 1.35 && Math.abs(l[2]) > .3 ? sstep(1.35, 1.6, l[1]) : 0; }, k: .85 }, { c: '#e8402a', p: hw([.36, .7, 0]), r: R * .16, sx: .7, sy: 1.5, f: .3, k: .9 }],
    extra: ({ ex, g }) => { foxTails(g, [-.7, .9, 0], 9, col, wh, { len: 1.3, spread: 2.95, rk: .82 });
      for (const [p, sc] of [[[1.25, 1.75, .5], .3], [[.2, 2.2, -.7], .26], [[-1.9, 2.2, .9], .24], [[.9, 2.05, -.75], .2]]) ex.push({ t: 'flame', p, s: sc, col: '#6ad8ff' }); },
    anchors: { tail: [-1.2, 2.2, 0], h: 2.7 } });
}
/* =====================================================================
   ミシピシュー（#112）：みずうみの そこに すむ 水の ヤマネコ。特徴 ①頭の 2本の どう色の つの ②せなかから しっぽの 先まで ならぶ 水色の とげ ③うろこに おおわれた 体と とても 長い しっぽ
   ===================================================================== */
function mishiH(o) {
  const col = o.c || '#b8642a', teal = o.spineCol || '#3ae8c8', horn = o.hornCol || '#d89a5a';
  const tailPts = [[-.7, .88, 0], [-1.05, .7, .04], [-1.45, .42, .14], [-1.85, .3, .34], [-2.15, .46, .58], [-2.2, .82, .7]];
  return beastH(o, { size: 1.08, pose: 'prowl', col, bel: o.l || '#e8b080', H: headCat({}), hs: 1.06, thick: 1.04, tailPts, tailR: 1.5, noFur: 1, eye: teal, eyeGlow: .7, sclera: '#e8fff8', rimC: '#3a1a08', noseC: '#3a1a10', fangs: .34, whisk: 1, clawC: '#e8fff8', clawK: .22,
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .55), ps: 1.25, pk: .5, bump: .34, uvS: 1.1, metal: .55, rough: .3, coat: .7, b0: .05, b1: .42 },
    paint: () => [{ c: teal, fn: (x, y, z, nx, ny) => y > .5 && x < .5 ? sstep(.86, .97, Math.sin(x * 9 + z * 2) * Math.sin(y * 13)) * .9 : 0, k: .7 }],
    extra: ({ ex, hw, Fh, R, tail }) => {
      for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([-.1, .8, sg * .46]), hw([-.2, 1.5, sg * .9]), hw([.3, 2.0, sg * .8])], r0: R * .2, r1: R * .04, col: horn });
      for (let i = 0; i < 9; i++) { const x = .46 - i * .14; ex.push({ t: 'claw', p: [x, .95 + (i < 2 ? .02 : 0), 0], d: norm([-.45, 1, 0]), c: [-1, 0, 0], len: .12 + Math.sin(i / 8 * Math.PI) * .13, r: .045, curve: .2, tip: .12, col: teal, rough: .25 }); }
      const TLn = crLine(tail.map(p => [...p, .1]), 3); for (let i = 1; i < TLn.length - 1; i += 2) { const a = TLn[i - 1], b = TLn[i + 1], T2 = norm(sub(b.slice(0, 3), a.slice(0, 3))), up = norm(sub([0, 1, 0], mul(T2, T2[1]))); ex.push({ t: 'claw', p: add(TLn[i].slice(0, 3), mul(up, .08)), d: norm(add(up, mul(T2, .5))), c: T2, len: .14, r: .04, curve: .2, tip: .12, col: teal, rough: .25 }); }
      arrowTip(ex, [-2.2, .86, .7], [0, 1, .3], .26, teal);
    } });
}
/* =====================================================================
   ぬえ（#104）：サルの 顔、タヌキの 体、トラの 手足、ヘビの しっぽ。特徴 ①赤い サルの 顔 ②しまもようの トラの 足 ③かま首を 上げる ヘビの しっぽと 黒い 雲
   ===================================================================== */
function nueH(o) {
  const col = '#8a6a4a', face = o.face || '#c84a3a', tig = o.c || '#c8802a';
  const HA = headApe({ cone: .1, mz: 1.0, smile: -.5, brow: 1.4, earS: 1.3 }); HA.snout = [1.3, -.4, 0]; HA.ear = [-.08, -.02, .96]; HA.pad = [1.0, -.3, .3];
  return beastH(o, { size: 1.04, pose: 'prowl', col, bel: o.l || '#f0d090', H: HA, hs: 1.08, thick: 1.12, tail: false, fl: .045, shag: 1, eye: o.eye || '#ffcf3a', eyeGlow: .6, sclera: '#fff6c8', rimC: shade(face, .6), rimR: .26, noseC: shade(face, .55), earC: face, mouthC: face, mouthA: 0, fangs: .3, eyeQ: { openU: .7, pupil: undefined, tilt: 0 }, eyeSide: .12, clawK: .22, faceFur: .5,
    paint: ({ Fh, hw, R }) => [{ c: face, fn: (x, y, z) => { const l = toL(Fh, [x, y, z]); return vlen(l) < 1.6 ? sstep(.1, .34, l[0]) * sstep(1.0, .8, Math.abs(l[2])) : 0; }, k: .95 }, { c: tig, fn: (x, y, z) => vlen(toL(Fh, [x, y, z])) > 1.5 ? sstep(.62, .5, y) : 0, k: .95 },
      { c: '#2a1a10', fn: (x, y, z) => vlen(toL(Fh, [x, y, z])) > 1.5 && y < .58 ? sstep(.2, .6, Math.sin(y * 27 + x * 5)) : 0, k: 1 }, { c: '#3a2a1e', fn: (x, y, z) => y > .86 && x < .6 ? sstep(.86, .95, y) * .7 : 0, k: .6 }],
    extra: ({ ex, g, eyes }) => { snakeTail(g, ex, eyes, [[-.7, .88, 0, .08], [-1.05, .8, .06, .075], [-1.4, .86, .16, .07], [-1.5, 1.24, .22, .065], [-1.25, 1.52, .26, .06]], .11, '#5a7a3a', '#e8e0a0');
      ex.push({ t: 'cloud', p: [-.1, .1, 0], s: 1.2, col: '#3a3a4a' }); }, anchors: { tail: [-1.25, 1.52, .26] } });
}

/* ---------- 頭（ヤギ）：細い 顔・横に ねた 耳。つのと ひげは かざりで 足す ---------- */
function headGoat() {
  const P = [e([-.1, .1, 0], [.82, .74, .66], { k: .2 }), c([.2, .1, 0], [1.2, -.3, 0], .5, .3, { k: .16 }), e([1.34, -.4, 0], [.26, .24, .3], { k: .1 }), e([1.5, -.34, .14], [.05, .06, .05], { m: 1, sub: 1, k: .02 }),
    c([.2, -.5, 0], [1.2, -.62, 0], .24, .16, { k: .08 }), c([1.5, -.54, 0], [1.0, -.54, .26], .03, .03, { m: 1, sub: 1, k: .03 }), e([.36, .38, .36], [.3, .12, .2], { m: 1, k: .06, rot: [-.3, 0, -.1] }),
    e([-.36, .3, .74], [.14, .16, .36], { m: 1, k: .05, rot: [0, 0, .5] })];
  const ey = [.34, .16, .54]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.22, .21, .22], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .23, top: [-.2, .86, 0], snout: [1.6, -.4, 0], nose: [1.5, -.34, 0], ear: [-.36, .3, .9], horn: [-.2, .74, .3], chin: [1.0, -.82, 0] };
}
/* こうら（板と とげ）を せなかに のせる：C0＝中心、SR＝半径 */
function shellDome(g, ex, C0, SR, shC, scC, spC) {
  const onShell = (th, ph) => [C0[0] + SR[0] * Math.cos(ph) * Math.cos(th), C0[1] + SR[1] * Math.sin(ph), C0[2] + SR[2] * Math.cos(ph) * Math.sin(th)], nrm = (th, ph) => norm([Math.cos(ph) * Math.cos(th) / SR[0], Math.sin(ph) / SR[1], Math.cos(ph) * Math.sin(th) / SR[2]]);
  const SH = place([e(C0, SR, { k: .08 }), e([C0[0], C0[1] - SR[1] * .28, C0[2]], [SR[0] * 1.08, SR[1] * .3, SR[2] * 1.08], { k: .06 })], W0), sc = [], rs = Math.min(SR[0], SR[2]);
  const scute = (th, ph, r, h) => { const p = onShell(th, ph), n = nrm(th, ph), F = frameN(p, n, [1, 0, 0]); sc.push({ p, n, r }); SH.push(...place([e([0, 0, 0], [r, r * .95, h], { k: .025 })], F)); };
  scute(0, Math.PI / 2, rs * .3, rs * .12); for (let i = 0; i < 6; i++) scute(i / 6 * Math.PI * 2 + .2, .95, rs * .29, rs * .11); for (let i = 0; i < 9; i++) scute(i / 9 * Math.PI * 2, .4, rs * .27, rs * .1);
  for (const q of sc.slice(0, 7)) ex.push({ t: 'claw', p: add(q.p, mul(q.n, rs * .07)), d: norm(add(q.n, [-.25, 0, 0])), c: [-1, 0, 0], len: rs * .36, r: rs * .1, curve: .15, tip: .2, col: spC, rough: .4 });
  g.push({ hq: 1, prims: SH, zones: [zoneOf(SH, .046, .03)], mat: { kind: 'shell', col: shC, belly: shade(shC, .8), b0: -.3, b1: .1, bump: .5, uvS: 1.4, rough: .42, coat: .5, paint: [{ c: scC, fn: (x, y, z) => { let m = 9; for (const q of sc) m = Math.min(m, Math.abs(Math.hypot(x - q.p[0], y - q.p[1], z - q.p[2]) / q.r - .93)); return sstep(.2, .04, m); }, k: .75 }] } });
}
/* =====================================================================
   マンティコア（#202）：赤い ライオンの 体に サソリの しっぽ。特徴 ①せなかの 上へ そり返る サソリの お と 毒ばり ②こい 赤の たてがみと、きばが ならぶ 口 ③こうもりの つばさ
   ===================================================================== */
function manticoreH(o) {
  const col = o.c || '#c8482a', mn = o.mane || '#6a1a10';
  return beastH(o, { size: 1.12, col, bel: o.l || '#f0a070', H: headCat({}), hs: 1.1, thick: 1.12, neckK: 1.1, tail: false, fl: .034, eye: o.eye || '#3ae8ff', eyeGlow: .8, sclera: '#e8ffff', rimC: '#3a0a08', noseC: '#3a1010', fangs: .46, whisk: 1, clawK: .24, clawC: '#2a1010',
    extra: ({ ex, g, hc, R, hw, Fh }) => { maneOf(g, hc, R, mn, shade(mn, .6), { len: .16 });
      scorpTail(g, ex, [[-.7, .9, 0, .1], [-1.15, 1.02, 0, .1], [-1.46, 1.46, 0, .095], [-1.3, 1.96, 0, .09], [-.86, 2.16, 0, .08], [-.46, 2.0, 0, .07]], .09, shade(col, .62));
      ex.push({ t: 'wing', kind: 'bat', root: [.26, .98, .17], span: 1.7, col: o.wc || '#5a1a14', m: 1, dih: .7, rz: -.6 });
      for (const sg of [1, -1]) for (let i = 0; i < 4; i++) ex.push({ t: 'claw', p: hw([1.12 - i * .13, -.44, sg * (.1 + i * .08)]), d: dirW(Fh, [.05, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .14, r: R * .04, curve: .15, tip: .3, col: '#fffaf0', rough: .35 });
    }, anchors: { tail: [-.46, 2.0, 0], h: 2.5 } });
}
/* =====================================================================
   キマイラ（#201）：ライオンの 頭、せなかに ヤギの 頭、しっぽは ヘビ。特徴 ①せなかから 立つ ヤギの 頭（まがった つのと あごひげ） ②火を はく ライオンの 顔と たてがみ ③ヘビの しっぽ
   ===================================================================== */
function chimeraH(o) {
  const col = o.c || '#c89040', mn = o.mane || '#7a4a1a', gc = '#e8e0d0';
  return beastH(o, { size: 1.12, col, bel: o.l || '#f0d8a0', H: headCat({}), hs: 1.08, thick: 1.1, tail: false, fl: .034, layers: 5, eye: '#ffb020', eyeGlow: .4, sclera: '#fff6d8', rimC: '#3a2008', noseC: '#3a2018', fangs: .4, whisk: 1,
    paint: () => [{ c: gc, p: [-.02, 1.6, 0], r: .42, f: .55, k: .95 }, { c: gc, fn: (x, y, z) => y > 1.0 && x > -.35 && x < .2 ? sstep(1.0, 1.2, y) : 0, k: .95 }],
    extra: ({ ex, g, eyes, hc, R, hw, Fh, B, zones }) => { maneOf(g, hc, R, mn, shade(mn, .6));
      /* ヤギの 頭：せなかの まん中から 首が のび、ライオンと 同じ 向きを 見る */
      const R2 = .15, gh = [.06, 1.68, 0], Fg = FR(gh, rot(.2, -.3, 0), R2), HG = headGoat(), nk = place(chain([[-.16, .92, 0], [-.14, 1.3, 0], add(gh, [-.1, -.08, 0])], [.17, .12, .1], .1), W0), gW = place(HG.prims, Fg);
      B.push(...nk, ...gW); zones.push(zoneOf(gW, .0125, .03));
      eyesAt(eyes, Fg, HG, R2, { eye: o.backEye || '#e8c030', lid: shade(gc, .7), glow: .4, side: 1.2, fwd: .7, openU: .7, rim: '#3a3020', pupil: 'bar' });
      for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [toW(Fg, [HG.horn[0], HG.horn[1], HG.horn[2] * sg]), toW(Fg, [-.7, 1.6, sg * .5]), toW(Fg, [-1.7, 1.5, sg * .7]), toW(Fg, [-2.1, .8, sg * .8])], r0: R2 * .26, r1: R2 * .06, col: '#5a4a3a' });
      ex.push({ t: 'claw', p: toW(Fg, HG.chin), d: dirW(Fg, [-.2, -1, 0]), c: dirW(Fg, [-1, 0, 0]), len: R2 * 1.3, r: R2 * .22, curve: .3, tip: .1, col: '#f4f0e4', rough: .8 });
      snakeTail(g, ex, eyes, [[-.7, .9, 0, .085], [-1.1, .86, .05, .08], [-1.45, 1.0, .12, .075], [-1.5, 1.4, .18, .07], [-1.2, 1.66, .22, .065]], .115, '#3a7a3a', '#d8e0a0');
      ex.push({ t: 'flame', p: add(hw([1.5, -.3, 0]), mul(dirW(Fh, [1, -.1, 0]), .12)), s: .42, col: '#ff8a2a' });
    }, anchors: { tail: [-1.2, 1.66, .22], h: 2.2, back: [-.45, 1.0, 0] } });
}
/* =====================================================================
   グリフォン（#108）：ワシの 頭と つばさに、ライオンの 体。特徴 ①白い 羽に おおわれた ワシの 頭・むね と 金の くちばし ②大きく 広げた つばさ ③前足は ワシの かぎづめ、後ろ足は ライオン
   ===================================================================== */
function griffinH(o) {
  const col = o.c || '#c8963a', wh = o.front || '#f4f0e0', gold = o.beak || '#ffc928';
  return beastH(o, { size: 1.12, col, bel: o.l || '#f4e0b0', H: headEagle(), hs: 1.0, thick: 1.08, neckK: 1.05, tl: 1.05, fl: .034, talon: gold, beakC: gold, eye: o.eye || '#e8a020', eyeGlow: .3, sclera: '#fff6dc', eyeQ: { openU: .64, tilt: 0, pupil: undefined, pr: .42 }, eyeSide: .5, clawC: '#2a2420', topA: .2,
    hc: [1.02, 1.2, .05], neck: [[.5, .88, 0], [.72, 1.02, .02], [.9, 1.14, .04]],
    paint: ({ Fh, hw, R }) => [{ c: wh, fn: (x, y, z) => sstep(.28, .46, x + (y - .8) * .25), k: 1 }, { c: '#5a3a1a', p: [-1.0, 1.58, .16], r: .2, f: .5, k: .95 }, { c: '#8a6a50', p: hw([.52, .2, .5]), r: R * .3, f: .4, k: .6 }, { c: '#8a6a50', p: hw([.52, .2, -.5]), r: R * .3, f: .4, k: .6 }],
    extra: ({ ex, g }) => {
      const fr = [...featherRings([[.92, 1.12, .04, .15], [.78, 1.04, .03, .17], [.62, .94, .02, .2], [.48, .86, 0, .23]], { n: 8 }), ...featherRings([[.62, .86, 0, .27], [.52, .72, 0, .3], [.4, .62, 0, .3]], { n: 9, gap: .5 })];
      g.push({ hq: 1, prims: fr, zones: [zoneOf(fr, .0215, .03)], mat: { kind: 'feather', col: wh, belly: shade(wh, .88), b0: -.2, b1: .6 } });
      ex.push({ t: 'wing', kind: 'feather', root: [.26, .98, .17], span: 1.95, col: o.wc || '#f4f0e0', col2: o.wc2 || '#b8863a', m: 1, dih: .68, rz: -.5 });
      const tp = [-.8, 1.58, .16]; ex.push({ t: 'ball', p: tp, r: .1, col: '#5a3a1a', kind: 'fur' });
    } });
}
/* =====================================================================
   タラスク（#211）：ライオンの 頭、カメの こうら、6本の 足、サソリの お。特徴 ①とげの 生えた こうら ②6本の 太い 足 ③サソリの お と ライオンの たてがみ
   ===================================================================== */
function tarasqueH(o) {
  const col = o.c || '#8a6a3a', mn = o.mane || '#5a3a1a', shC = o.shell || '#5a6a3a';
  return beastH(o, { size: 1.14, col, bel: o.l || '#d8c090', H: headCat({}), hs: 1.14, thick: 1.3, limb: 1.3, neckK: 1.15, tail: false, fl: .032, layers: 4, eye: o.eye || '#ff5a2a', eyeGlow: .6, sclera: '#ffe8d0', rimC: '#2a1408', noseC: '#2a1810', fangs: .44, whisk: 1, clawK: .24,
    extra: ({ ex, g, hc, R, B, zones, zk }) => { maneOf(g, hc, R, mn, shade(mn, .6), { k: .9 });
      for (const sg of [1, -1]) { const q = clawLeg([-.06, .66, sg * .2 * zk], [-.04, 0, sg * .26 * zk], .1, sg, { paw: 1, footS: .26 }); B.push(...q.prims); ex.push(...q.extras); zones.push(zoneOf(q.prims, .02, .03)); }
      shellDome(g, ex, [-.12, .96, 0], [.62, .36, .46], shC, mixc(shC, '#c8d890', .5), o.spineCol || '#e9dcc0');
      scorpTail(g, ex, [[-.72, .86, 0, .1], [-1.12, .9, 0, .1], [-1.42, 1.22, 0, .09], [-1.4, 1.66, 0, .085], [-1.1, 1.92, 0, .075]], .09, shade(col, .55));
    }, anchors: { tail: [-1.1, 1.92, 0], back: [-.12, 1.36, 0], h: 2.2 } });
}
/* =====================================================================
   カーバンクル（#113）：ひたいに 赤い ほうせきを もつ 小さな 生きもの。特徴 ①ひたいで 光る 赤い ほうせき ②長い 耳と 大きな 目 ③体より 大きな ふさふさの しっぽ
   ===================================================================== */
function carbuncleH(o) {
  const col = o.c || '#8ae0c0', wh = o.l || '#e0fff0', gem = o.gem || '#ff3a5a';
  return beastH(o, { size: .66, col, bel: wh, H: headBunny({ eyeR: .33 }), hs: 1.55, thick: 1.12, limb: 1.05, tail: false, fl: .05, shag: 1, eye: o.eye || '#3a2a6a', eyeGlow: .1, sclera: '#ffffff', rimC: shade(col, .55), rimR: .3, noseC: '#e87a9a', earC: o.earIn || '#ffc8d8', whisk: 1, eyeQ: { openU: .92, openL: .7, pr: .62, pupil: undefined, tilt: 0, ir: 80 }, eyeSide: .45, topA: .15,
    hc: [.98, 1.14, .05], hrot: [.5, .1, .05],
    paint: ({ hw, R }) => [{ c: wh, p: hw([.7, -.3, 0]), r: R * .8, f: .7, k: .8 }, { c: '#ffb0c8', p: hw([.3, -.3, .7]), r: R * .26, f: .8, k: .6 }, { c: '#ffb0c8', p: hw([.3, -.3, -.7]), r: R * .26, f: .8, k: .6 }, { c: wh, p: [.5, .66, 0], r: .3, f: .7, k: .7 }],
    extra: ({ ex, g, hw, R }) => { foxTails(g, [-.7, .88, 0], 1, col, wh, { len: 1.25, spread: 0 });
      const gp = hw([.86, .52, 0]); ex.push({ t: 'lamp', p: gp, col: gem, r: R * .22, orb: 1 }, { t: 'mesh', g: 'torus', p: gp, s: [R * .24, R * .05], col: '#ffd34d', mat: 'metal', r: [0, 1.57 - .5, 0] }, { t: 'sparks', p: add(gp, [.1, .15, 0]), col: '#ff9ab0', n: 8, spread: .35 });
    }, anchors: { tail: [-.9, 2.2, 0], h: 2.6 } });
}
/* =====================================================================
   ばく（#114）：こわい ゆめを 食べて くれる。特徴 ①ゾウの ような はなと 小さな きば ②白と 黒に 分かれた 体（せなかの 白い おび） ③食べた ゆめの 雲と 星
   ===================================================================== */
function bakuH(o) {
  const col = o.c || '#3a3440', wh = o.saddle || '#f0eef4', pur = o.eye || '#c8a8ff';
  return beastH(o, { size: 1.0, pose: 'prowl', col, bel: o.l || '#5a5466', H: headTapir(), hs: 1.2, thick: 1.36, limb: 1.25, neckK: 1.25, tl: .7, tailR: .8, fl: .03, eye: pur, eyeGlow: .7, sclera: '#f4ecff', rimC: '#141018', noseC: '#1a161e', earC: '#8a7a9a', eyeQ: { openU: .7, tilt: 0, pupil: undefined }, eyeSide: .5, clawK: .2, topA: .2, hc: [1.0, .98, .06], hrot: [.5, .1, .05],
    paint: ({ Fh }) => [{ c: wh, fn: (x, y, z) => vlen(toL(Fh, [x, y, z])) > 1.6 && y > .42 ? sstep(.34, .2, x) * sstep(-.62, -.48, x) : 0, k: 1 }, { c: '#7a6a9a', fn: (x, y, z) => y < .36 && vlen(toL(Fh, [x, y, z])) > 1.5 ? sstep(.3, .7, Math.sin(y * 30 + x * 4)) : 0, k: .6 }, { c: '#f0eef4', p: [-1.3, .72, .16], r: .16, f: .5, k: .9 }],
    extra: ({ ex, hw, Fh, R, H }) => {
      for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([H.tusk[0], H.tusk[1], H.tusk[2] * sg]), d: dirW(Fh, [.7, -.5, sg * .3]), c: dirW(Fh, [0, 1, 0]), len: R * .7, r: R * .1, curve: .5, tip: .15, col: '#fffaf0', rough: .3 });
      ex.push({ t: 'cloud', p: [1.5, 1.75, .2], s: .5, col: '#d8c8ff' }, { t: 'cloud', p: [1.1, 2.2, -.3], s: .3, col: '#e8dcff' }, { t: 'sparks', p: [1.4, 1.95, 0], col: '#ffe9a0', n: 12, spread: .6 }, { t: 'ball', p: [1.32, 1.32, .16], r: .05, col: '#d8c8ff' }, { t: 'ball', p: [1.42, 1.5, .18], r: .07, col: '#d8c8ff' });
    } });
}
/* =====================================================================
   ベヒモス（#212）：大地で いちばん 大きく 力の 強い けもの。特徴 ①前へ つき出た 大きな 2本の つのと きば ②山の ような 肩と、せなかに ならぶ かたい 板 ③こん棒の ような しっぽ
   ===================================================================== */
function behemothH(o) {
  const col = o.c || '#5a4a6a', pl = o.plateCol || '#3a2a4a', iv = o.hornCol || '#f0e8d0';
  const tailPts = [[-.7, .9, 0], [-1.0, .82, 0], [-1.3, .66, .04], [-1.56, .56, .1], [-1.8, .6, .16], [-1.98, .72, .2]];
  return beastH(o, { size: 1.36, col, bel: o.l || '#9a8aaa', H: headBull(), hs: 1.46, thick: 1.85, limb: 1.75, neckK: 1.9, tailPts, tailR: 1.5, noFur: 1, eye: o.eye || '#ff5a2a', eyeGlow: .7, sclera: '#ffe8d8', noseC: '#2a2030', earC: '#8a6a8a', eyeQ: { openU: .6, tilt: -.2, pupil: undefined }, eyeSide: .5, clawC: iv, clawK: .26, pawS: 1.1,
    hc: [1.04, 1.02, .05], hrot: [.45, -.14, .04], neck: [[.5, .9, 0], [.72, .96, .02], [.9, 1.0, .04]],
    mat: { kind: 'skin', pat: 'dapple', pc: shade(col, .7), ps: .8, pk: .35, bump: .5, uvS: 1.2, rough: .7, coat: .1, b0: .05, b1: .42 },
    extra: ({ ex, g, hw, Fh, R, H, B }) => {
      const hump = place([e([.3, 1.02, 0], [.5, .44, .52], { k: .2 }), e([-.1, .98, 0], [.5, .3, .42], { k: .2 })], W0); B.push(...hump);
      for (const sg of [1, -1]) { ex.push({ t: 'horn', pts: [hw([H.horn[0], H.horn[1], H.horn[2] * sg]), hw([-.1, 1.5, sg * 1.75]), hw([1.0, 2.3, sg * 2.05]), hw([2.3, 2.2, sg * 1.6])], r0: R * .36, r1: R * .05, col: iv });
        ex.push({ t: 'claw', p: hw([H.tusk[0], H.tusk[1], H.tusk[2] * sg]), d: dirW(Fh, [.5, .6, sg * .4]), c: dirW(Fh, [-1, 0, 0]), len: R * .8, r: R * .13, curve: .4, tip: .15, col: iv, rough: .3 }); }
      for (let i = 0; i < 8; i++) { const x = .52 - i * .16, y = 1.44 - Math.abs(i - 1.2) * .05 - (i > 3 ? (i - 3) * .05 : 0), Ln = .3 - Math.abs(i - 2) * .03; ex.push({ t: 'claw', p: [x, y - .06, 0], d: norm([-.3, 1, 0]), c: [0, 0, 1], len: Ln, r: Ln * .5, curve: .1, tip: .3, col: pl, rough: .5 }); }
      const club = place([e([-2.04, .76, .21], [.2, .17, .17], { k: .05 })], W0); g.push({ hq: 1, prims: club, zones: [zoneOf(club, .024, .03)], mat: { kind: 'shell', col: pl, belly: shade(pl, .8), bump: .5, rough: .5 } });
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, d = norm([-.3, Math.cos(a), Math.sin(a)]); ex.push({ t: 'claw', p: add([-2.04, .76, .21], mul(d, .15)), d, c: [1, 0, 0], len: .14, r: .05, curve: 0, tip: .2, col: iv, rough: .3 }); }
      ex.push({ t: 'claw', p: hw([1.0, -.9, 0]), d: dirW(Fh, [-.2, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .8, r: R * .2, curve: .3, tip: .1, col: pl, rough: .8 });
    }, anchors: { back: [-.1, 1.5, 0], h: 2.1, tail: [-2.04, .76, .21] } });
}

/* =====================================================================
   ウマの 体（共通）：長い 足と ひづめ・弓なりの 首・ながれる たてがみと お。片方の 前足を 上げて 立つ
   st＝{ col, bel, ryu（りゅうの 頭）, noFur, mat, mane:{col,col2}, tailHair:{col,col2}|0, hoofC, paint(ctx), extra(ctx) }
   ===================================================================== */
function horseH(o, st) {
  const s = (o.k || 1) * (st.size || 1), col = st.col, bel = st.bel, B = [], ex = [], eyes = [], zones = [], z0 = .165;
  const NK = st.NK || [[.6, 1.5, 0, .27], [.84, 1.82, 0, .21], [1.0, 2.1, 0, .165], [1.07, 2.3, 0, .15]];
  const body = place([e([.42, 1.3, 0], [.42, .4, .32], { k: .2 }), e([-.05, 1.27, 0], [.52, .35, .31], { k: .2 }), e([-.52, 1.32, 0], [.38, .38, .33], { k: .2 }),
    e([.5, 1.36, .17], [.2, .32, .13], { m: 1, k: .1, rot: [0, -.3, .1] }), e([-.55, 1.3, .18], [.28, .34, .15], { m: 1, k: .12, rot: [0, .3, 0] }),
    ...chain([[-.82, 1.56, 0], [-.3, 1.58, 0], [.2, 1.6, 0], [.5, 1.66, 0]], [.1, .1, .1, .12], .12), ...chain(NK.map(p => p.slice(0, 3)), NK.map(p => p[3]), .14)], W0);
  /* 足：前（右は 立つ・左は 上げる）、後ろ（右は 後ろ・左は 1歩 前） */
  const legs = [], hoof = [], feet = [];
  const fore = (z, up) => { const S = [.5, 1.22, z], E = [.46, .98, z], K = up ? [.78, .94, z] : [.5, .6, z], F = up ? [.74, .54, z] : [.49, .18, z], G = up ? [.66, .38, z] : [.55, 0, z];
    legs.push(...chain([S, E], [.16, .11], .08), ...chain([E, K], [.1, .064], .05), e(K, [.072, .076, .068], { k: .03 }), ...chain([K, F], [.056, .048], .04), e(F, [.06, .06, .056], { k: .03 }), c(F, up ? add(G, [.03, .07, 0]) : [G[0] - .02, .1, z], .05, .055, { k: .03 }));
    hoof.push(up ? c(add(G, [.03, .07, 0]), G, .058, .074, { k: .02 }) : c([G[0] - .02, .1, z], [G[0], .036, z], .06, .078, { k: .02 })); feet.push(G); regJoint(K, .13); };
  const hind = (z, dx) => { const Hp = [-.58, 1.25, z], St = [-.4 + dx, .92, z * 1.1], Hk = [-.74 + dx * 1.2, .58, z], F = [-.68 + dx * 1.3, .18, z], G = [-.63 + dx * 1.3, 0, z];
    legs.push(...chain([Hp, St], [.2, .13], .1), e(add(St, [.03, 0, 0]), [.115, .12, .105], { k: .04 }), ...chain([St, Hk], [.12, .066], .06), e(Hk, [.07, .076, .066], { k: .03 }), ...chain([Hk, F], [.058, .05], .04), e(F, [.062, .062, .058], { k: .03 }), c(F, [G[0] - .02, .1, z], .052, .056, { k: .03 }));
    hoof.push(c([G[0] - .02, .1, z], [G[0], .036, z], .062, .08, { k: .02 })); feet.push(G); regJoint(St, .2); regJoint(Hk, .13); };
  fore(z0, 0); fore(-z0, 1); hind(z0 + .01, 0); hind(-z0 - .01, .24);
  const legW = place(legs, W0), hoofW = place(hoof, W0);
  /* 頭 */
  const ryu = !!st.ryu, R = st.R || (ryu ? .3 : .25), hc = st.hc || (ryu ? [1.28, 2.42, .03] : [1.15, 2.4, .02]), hr = st.hrot || (ryu ? [.42, -.2, .04] : [.4, -.72, .03]), Fh = FR(hc, rot(o.turn ?? hr[0], hr[1], hr[2]), R);
  const H = st.H || (ryu ? headRyu({ jaw: st.jaw ?? .12 }) : headHorse()), headW = place(H.prims, Fh), hw = p => toW(Fh, p), nkE = NK[NK.length - 1];
  B.push(...body, ...legW, ...place([c(nkE.slice(0, 3), hw(ryu ? [-.5, -.1, 0] : [-.4, -.3, 0]), nkE[3], nkE[3] * 1.15, { k: .1 })], W0), ...headW);
  zones.push(zoneOf(legW, .027, .03), zoneOf(headW, Math.max(.0125, R * .052), .04));
  const paint = [{ c: st.topC || shade(col, .82), top: 1, n0: .05, n1: .85, k: st.topA ?? .3 }];
  if (ryu) ryuFacePaint(paint, Fh, H, R, col, bel);
  else { paint.push({ c: st.muzC || mixc(col, '#b89aa8', .6), p: hw([1.64, -.52, 0]), r: R * .5, f: .6, k: .75 }); for (const sg of [1, -1]) paint.push({ c: '#3a2a30', p: hw([1.86, -.4, sg * .24]), r: R * .1, f: .5, k: .9 }, { c: st.earC || mixc(col, '#ffa8b0', .5), p: hw([H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .24, f: .6, k: .7 }, { c: shade(col, .45), p: hw([H.eye[0], H.eye[1], H.eye[2] * sg]), r: R * .3, f: .5, k: .7 }); }
  const ctx = { B, ex, eyes, zones, paint, Fh, hw, H, R, hc, col, bel, NK, feet };
  if (st.paint) paint.push(...st.paint(ctx));
  const fur = st.noFur ? undefined : { len: st.fl || .016, layers: 4, gravity: .002, comb: .9, under: .8, thin: .8, tint: [1, 1, 1], flow: () => [-1, -.3, 0], lenAt: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return vlen(hl) < 2.2 ? .5 * sstep(1.3, .8, hl[0]) : y < .7 ? .6 : 1; } };
  const g = [{ hq: 1, prims: B, zones, furZones: st.noFur ? undefined : [zoneOf(headW, .03, .05)], mat: Object.assign({ kind: 'fur', col, belly: bel, b0: .2, b1: .5, paint }, st.mat || {}), fur }];
  ctx.g = g;
  g.push({ hq: 1, prims: hoofW, zones: [zoneOf(hoofW, .017, .03)], mat: { kind: 'skin', col: st.hoofC || '#3a3030', belly: shade(st.hoofC || '#3a3030', .8), b0: -.2, b1: .7, bump: .08, rough: .25, coat: .9, metal: st.hoofM || 0 } });
  /* たてがみ（首の 上から 右へ たれる）・前がみ・お */
  if (st.mane) { const m = st.mane, mp = []; for (let i = 0; i < NK.length; i++) { const a = NK[Math.max(0, i - 1)], b = NK[Math.min(NK.length - 1, i + 1)], T = norm(sub(b.slice(0, 3), a.slice(0, 3))), D = [-T[1], T[0], 0]; mp.push(add(add(NK[i].slice(0, 3), mul(D, NK[i][3] * .92)), [0, 0, .05])); }
    const mane = place([...chain([hw(ryu ? [-.6, .5, 0] : [-.45, .8, 0]), ...mp.reverse(), [.5, 1.68, .05]], [.07, .085, .09, .09, .085, .06], .05), e(hw(ryu ? [-.3, .7, 0] : [.1, .74, 0]), [.07, .09, .08], { k: .04 }), ...(m.side === 0 ? [] : chain([add(mp[1], [0, -.1, .14]), add(mp[2], [0, -.16, .2])], [.07, .08], .05))], W0), mz = [zoneOf(mane, .032, .03)];
    g.push({ hq: 1, prims: mane, zones: mz, furZones: mz.map(z => ({ ...z, h: z.h * 1.5 })), mat: { kind: 'fur', col: m.col, belly: m.col2 || shade(m.col, .8), b0: -.3, b1: .6 }, fur: { len: m.len || .2, layers: 7, gravity: m.grav ?? .07, comb: .4, under: .6, flow: m.flow || (() => [-.5, -1, .5]) } }); }
  const dock = [-.86, 1.46, 0];
  if (st.tailHair) { const t = st.tailHair, tp = place(chain(t.pts || [dock, [-1.12, 1.42, 0], [-1.36, 1.12, .03], [-1.44, .72, .06], [-1.38, .36, .08]], [.07, .11, .13, .11, .05].map(v => v * (t.k || 1)), .06), W0), tz = [zoneOf(tp, .034, .03)];
    g.push({ hq: 1, prims: tp, zones: tz, furZones: tz.map(z => ({ ...z, h: z.h * 1.4 })), mat: { kind: 'fur', col: t.col, belly: t.col2 || shade(t.col, .8), b0: -.2, b1: .7 }, fur: { len: t.len || .16, layers: 7, gravity: .05, comb: .4, under: .6, flow: () => [-.3, -1, .1] } }); ctx.tailEnd = (t.pts || [0, 0, 0, 0, [-1.38, .36, .08]])[4]; }
  if (ryu) ryuFace(ex, eyes, Fh, H, R, Object.assign({ eye: o.eye || '#3a2410', lid: shade(col, .7), whiskC: bel, glow: .2 }, st.face || {}));
  else eyesAt(eyes, Fh, H, R, Object.assign({ eye: o.eye || '#3a2a4a', lid: shade(col, .75), glow: 0, side: 1.5, fwd: .6, openU: .8, openL: .56, tilt: 0, rim: '#2a2028', sclera: '#fffaf4', pr: .56 }, st.eyeQ || {}));
  if (st.extra) st.extra(ctx);
  const top = hw(H.top);
  return Object.assign({ groups: g, eyes, extras: ex, lid: shade(col, .75), scale: s, anim: Object.assign({ sway: .02, core: 1.5, breathe: .012 }, st.anim || {}) }, st.water != null ? { water: true, waterY: st.water } : {}, {
    anchors: Object.assign({ top, topR: R * .7, neck: [.9, 1.95, 0], neckR: .22, neckAxis: [.5, .85, 0], scarfTail: [.96, 1.8, .2], cape: { flat: 1, p: [.2, 1.76, 0], w: 1.05, h: 1.0, r: .36, dy: -.07, sag: -.03, flare: .12, clasp: [.62, 1.6, 0], claspR: .05 }, back: [-.1, 1.66, 0], h: top[1] + .3, snout: hw(H.snout), tail: ctx.tailEnd || [-1.38, .36, .08], hp: hc, hs: 1, R, foot: [.7, .2, z0] }, st.anchors || {}) });
}
/* =====================================================================
   ユニコーン（#107）：ひたいに 1本の 角が ある 白い 馬。特徴 ①金色の ねじれた 長い 角 ②うすむらさきの 長い たてがみと お ③まっ白な 体と 光の つぶ
   ===================================================================== */
function unicornH(o) {
  const col = o.c || '#f4f2f8', mn = o.mane || '#c8a8ff', gold = o.hornCol || '#ffd45a';
  return horseH(o, { size: 1.0, col, bel: o.l || '#ffffff', mane: { col: mn, col2: '#f0d8ff', len: .24 }, tailHair: { col: mn, col2: '#f0d8ff', k: 1.15, len: .2 }, hoofC: o.hoof || '#e8c8f0', hoofM: .3, topA: .12, muzC: '#f0c8d8',
    extra: ({ ex, hw, Fh, R, H }) => { const hb = hw(H.horn), hd = dirW(Fh, [.42, 1, 0]), L = R * 3.4;
      ex.push({ t: 'claw', p: hb, d: hd, c: dirW(Fh, [0, 0, 1]), len: L, r: R * .2, curve: 0, tip: .06, col: gold, rough: .2 });
      for (let i = 1; i < 9; i++) { const t = i / 9.5; ex.push({ t: 'mesh', g: 'torus', p: add(hb, mul(hd, L * t)), s: [R * .2 * (1 - t * .9) + .006, .011], col: '#fff0b0', mat: 'metal', r: [1.57 - .33, .4 + .0, hr0(Fh)] }); }
      ex.push({ t: 'sparks', p: add(hb, mul(hd, L * .9)), col: '#ffe8a0', n: 12, spread: .5 }, { t: 'sparks', p: [-.2, 1.2, 0], col: '#e8d0ff', n: 10, spread: 1.2 });
    } });
}
const hr0 = Fh => Math.atan2(-Fh.M[0][2], Fh.M[0][0]);
/* =====================================================================
   ペガサス（#109）：白い つばさで 空を とぶ 馬。特徴 ①体より 大きく 広げた 白い つばさ ②空色の たてがみと お ③足もとの 雲
   ===================================================================== */
function pegasusH(o) {
  const col = o.c || '#f8f8ff', mn = o.mane || '#bcd4ff';
  return horseH(o, { size: 1.0, col, bel: '#dfe8ff', topC: '#ffffff', mane: { col: '#8fb4ff', col2: '#cfe0ff', len: .22 }, tailHair: { col: '#8fb4ff', col2: '#cfe0ff', k: 1.1 }, hoofC: o.hoof || '#c8d8f8', hoofM: .2, topA: .12, muzC: '#e8d0dc', eyeQ: { eye: o.eye || '#2a3a6a' },
    extra: ({ ex }) => { ex.push({ t: 'wing', kind: 'feather', root: [.3, 1.6, .2], span: 2.5, col: o.wc || '#ffffff', col2: o.wc2 || '#9cc0ff', m: 1, dih: .78, rz: -.5 });
      ex.push({ t: 'cloud', p: [-.1, .08, 0], s: 1.5 }, { t: 'cloud', p: [.9, .2, .5], s: .6 }, { t: 'sparks', p: [0, 2.2, 0], col: '#e8f2ff', n: 10, spread: 1.4 }); }, anchors: { h: 3.4 } });
}
/* =====================================================================
   ケルピー（#115）：みずうみや 川に すむ 水の 馬。特徴 ①たてがみに からまる 水草 ②魚の ような お びれ ③ぬれて 光る 青みどりの 体と 白く 光る 目
   ===================================================================== */
function kelpieH(o) {
  const col = o.c || '#2a6a6a', weed = o.mane || '#4a8a3a', fin = '#5ad0c0';
  const tp = [[-.86, 1.46, 0], [-1.14, 1.34, 0], [-1.4, 1.02, .04], [-1.6, .7, .1], [-1.86, .56, .16]];
  return horseH(o, { size: 1.0, col, bel: o.l || '#8ac8c0', noFur: 1, mat: { kind: 'skin', pat: 'dapple', pc: shade(col, .6), ps: .7, pk: .4, bump: .16, rough: .16, coat: 1, b0: .2, b1: .5 }, mane: { col: weed, col2: '#2a5a2a', len: .26, grav: .12 }, hoofC: o.hoof || '#16403a', topA: .25, muzC: mixc(col, '#8ac8c0', .6), earC: fin, water: .34,
    eyeQ: { eye: o.eye || '#e8f8ff', glow: .8, sclera: '#ffffff', rim: '#0a2a2a', pr: .3 },
    paint: () => [{ c: fin, fn: (x, y, z, nx, ny) => y < .7 ? sstep(.7, .3, y) * .7 : 0, k: .6 }],
    extra: ({ ex, g, hw, NK }) => {
      const tl = place(chain(tp, [.11, .12, .1, .075, .05], .06), W0); g[0].prims.push(...tl); g[0].zones.push(zoneOf(tl, .03, .03));
      ex.push({ t: 'fluke', p: [-1.86, .56, .16], s: .62, col: fin, up: 1 });
      for (let i = 0; i < 7; i++) { const a = NK[Math.min(3, Math.floor(i / 2))], p0 = add(a.slice(0, 3), [-a[3] * .7, .02 - (i % 2) * .08, .06 + (i % 3) * .05]), L = .5 + (i % 3) * .14; ex.push({ t: 'horn', pts: [p0, add(p0, [-.1, -L * .5, .16]), add(p0, [-.02, -L, .2 + (i % 2) * .08])], r0: .022, r1: .008, col: i % 2 ? '#3a8a4a' : '#5aa850' }); }
      ex.push({ t: 'tuft', p: hw([-.3, .7, 0]), col: '#4a9a4a', n: 3 }, { t: 'tuft', p: [-.3, 1.6, .1], col: '#3a8a4a', n: 3 });
      for (const sg of [1, -1]) ex.push({ t: 'claw', p: [.44, .7, sg * .2], d: [-.6, .3, sg * .2], c: [0, 1, 0], len: .2, r: .07, curve: .3, tip: .1, col: fin, rough: .2 }, { t: 'claw', p: [-.5, .68, sg * .22], d: [-.6, .3, sg * .2], c: [0, 1, 0], len: .2, r: .07, curve: .3, tip: .1, col: fin, rough: .2 });
    }, anchors: { tail: [-1.86, .56, .16] } });
}
/* =====================================================================
   でんせつの キリン（#103）：シカの 体に りゅうの 顔。特徴 ①りゅうの 顔と えだ分かれの つの・長い ひげ ②金色の うろこの 体と、ほのおの ような 赤い たてがみ ③足もとの 雲と 火
   ===================================================================== */
function kirinH(o) {
  const col = o.c || '#e8c060', red = o.mane || '#e8532a', bel = o.l || '#fff0c0';
  const tp = [[-.86, 1.46, 0], [-1.1, 1.5, 0], [-1.3, 1.7, .03], [-1.36, 1.96, .06], [-1.3, 2.16, .08]];
  return horseH(o, { size: .98, col, bel, ryu: 1, noFur: 1, mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .6), ps: 1.2, pk: .4, bump: .3, uvS: 1.0, metal: .55, rough: .3, coat: .8, b0: .2, b1: .5 }, hoofC: '#3a2a1a',
    mane: { col: red, col2: '#ffb020', len: .22, grav: -.02, flow: () => [-.9, .5, 0] }, face: { horn: o.hornCol || '#fff4c2', hornL: 1.0, whisk: 1.1, whiskC: '#fff4c2', eye: o.eye || '#3a2410', glow: .2, sclera: '#fffbe8', fang: .8, tilt: .04, openU: .86 },
    extra: ({ ex, g, hw, feet }) => {
      const tl = place(chain(tp, [.07, .06, .05, .045, .04], .05), W0); g[0].prims.push(...tl); g[0].zones.push(zoneOf(tl, .026, .03));
      const tuft = place([e([-1.28, 2.2, .08], [.12, .2, .11], { k: .05 }), e(hw([.62, -.7, 0]), [.07, .12, .065], { k: .05 })], W0), tz = [zoneOf(tuft.slice(0, 1), .03, .03), zoneOf(tuft.slice(1), .024, .03)];
      g.push({ hq: 1, prims: tuft, zones: tz, furZones: tz, mat: { kind: 'fur', col: red, belly: '#ffb020', b0: -.3, b1: .6 }, fur: { len: .16, layers: 6, gravity: .04, comb: .4, under: .6, flow: (x, y) => y > 1.9 ? [-.3, 1, 0] : [-.2, -1, 0] } });
      for (const f of feet) ex.push({ t: 'flame', p: add(f, [-.06, .1, 0]), s: .3, col: '#ffb020' });
      ex.push({ t: 'cloud', p: [-.1, .06, 0], s: 1.3 }, { t: 'flame', p: [-1.3, 2.3, .08], s: .3, col: '#ffb020' });
    }, anchors: { tail: [-1.3, 2.16, .08] } });
}
/* =====================================================================
   スフィンクス（#205）：ライオンの 体に 人の 顔。特徴 ①青と 金の しまの ずきん（王さまの かぶりもの）と あごひげ ②前足を そろえて ねそべる すがた ③金と 青の つばさ・むねかざり
   ===================================================================== */
function sphinxH(o) {
  const s = (o.k || 1.1) * 1.05, col = o.c || '#e2c890', bel = o.l || '#f4e6c0', gold = '#ffd34d', blue = o.wc2 || '#3a8ac8';
  const B = [], ex = [], eyes = [], zones = [];
  const body = [e([.42, .54, 0], [.4, .38, .36], { k: .2 }), e([-.1, .44, 0], [.52, .31, .33], { k: .2 }), e([-.62, .46, 0], [.38, .36, .38], { k: .2 }), e([-.6, .36, .31], [.36, .3, .17], { m: 1, k: .12 }),
    e([.5, .62, .24], [.2, .26, .13], { m: 1, k: .1, rot: [0, -.3, .1] }), ...chain([[-.8, .78, 0], [-.3, .74, 0], [.2, .8, 0], [.5, .88, 0]], [.1, .1, .1, .12], .12),
    ...chain([[.58, .72, 0], [.7, 1.02, 0], [.76, 1.26, 0]], [.24, .19, .17], .14),
    ...chain([[-.95, .42, 0], [-1.22, .3, .26], [-1.08, .2, .62], [-.62, .14, .76], [-.28, .12, .72]], [.085, .075, .065, .06, .055], .06)];
  for (const sg of [1, -1]) body.push(...chain([[.5, .42, sg * .27], [.86, .17, sg * .27], [1.2, .12, sg * .27]], [.16, .115, .1], .07), e([.82, .2, sg * .27], [.13, .13, .12], { k: .04 }));
  B.push(...place(body, W0));
  for (const [G, yw, S] of [[[1.28, 0, .27], 0, .22], [[1.28, 0, -.27], 0, .22], [[-.24, 0, .44], .1, .2], [[-.24, 0, -.44], -.1, .2]]) { const q = pawAt(G, yw, S, .16, '#e9dcc0'); B.push(...q.prims); ex.push(...q.extras); zones.push(zoneOf(q.prims, .0155, .04)); }
  const R = .25, hc = [.86, 1.52, .02], Fh = FR(hc, rot(o.turn ?? .4, .02, .02), R), H = headApe({ cone: 0, mz: .78, smile: .7, brow: .5, earS: .8 }), headW = place(H.prims, Fh), hw = p => toW(Fh, p);
  B.push(...headW); zones.push(zoneOf(headW, .0125, .04));
  const lenAt = (x, y, z) => { const hl = toL(Fh, [x, y, z]); return vlen(hl) < 1.8 ? 0 : y < .12 ? .4 : 1; };
  const paint = [{ c: shade(col, .85), top: 1, n0: .05, n1: .85, k: .25 }, { c: '#e8b48a', fn: (x, y, z) => vlen(toL(Fh, [x, y, z])) < 1.5 ? 1 : 0, k: .9 }, { c: '#d88a7a', p: hw([1.1, -.58, 0]), r: R * .26, sx: 1, sy: .5, f: .5, k: .8 }, { c: '#5a3a2a', p: [-.28, .12, .72], r: .14, f: .5, k: .9 }];
  for (const sg of [1, -1]) paint.push({ c: '#1a2a4a', p: hw([H.eye[0] + .05, H.eye[1] + .02, H.eye[2] * sg * 1.25]), r: R * .26, sx: 1.6, sy: .5, f: .4, k: .9 }, { c: '#f0a0a0', p: hw([.5, -.3, sg * .56]), r: R * .26, f: .8, k: .4 });
  const g = [{ hq: 1, prims: B, zones, furZones: [], mat: { kind: 'fur', col, belly: bel, b0: .05, b1: .5, paint }, fur: { len: .022, layers: 4, gravity: .002, comb: .9, under: .8, thin: .8, tint: [1, 1, 1], lenAt, flow: () => [-1, -.3, 0] } }];
  /* ずきん（ネメス）：頭を つつみ、左右の たれが むねまで 下がる。青と 金の しま。あごひげ・ひたいの コブラ */
  const nm = place([e([-.16, .14, 0], [.98, 1.08, 1.2], { k: .1 }), e([-.3, -.5, 0], [.7, .7, 1.28], { k: .12 }), e([.5, .26, 0], [.56, .3, .82], { sub: 1, k: .06 }), e([.9, -.2, 0], [.8, .56, .78], { sub: 1, k: .06 })], Fh);
  for (const sg of [1, -1]) nm.push(...place([c(hw([-.1, -.6, sg * 1.05]), [.78, 1.0, sg * .27], .13, .11, { k: .05 }), e([.8, .94, sg * .27], [.07, .16, .12], { k: .04 })], W0));
  nm.push(...place([c([1.0, -.9, 0], [1.08, -1.6, 0], .12, .09, { k: .03 }), e([1.1, -1.66, 0], [.12, .08, .12], { k: .03 })], Fh));
  g.push({ hq: 1, prims: nm, zones: [zoneOf(nm, .015, .03)], mat: { kind: 'skin', col: gold, belly: shade(gold, .8), b0: -.3, b1: .3, bump: .05, rough: .3, metal: .6, coat: .6, paint: [{ c: blue, fn: (x, y, z) => { const l = toL(Fh, [x, y, z]); return l[0] > .9 && l[1] < -.7 ? sstep(.3, .6, Math.sin(l[1] * 26)) : sstep(.2, .6, Math.sin((l[1] + Math.abs(l[2]) * .5) * 15)); }, k: .95 }] } });
  ex.push({ t: 'claw', p: hw([.72, .7, 0]), d: dirW(Fh, [.7, .7, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .6, r: R * .12, curve: .6, tip: .2, col: gold, rough: .2 });
  eyesAt(eyes, Fh, H, R, { eye: o.eye || '#3a7a5a', lid: '#c89a72', glow: .2, side: .12, openU: .66, openL: .5, tilt: -.06, rim: '#1a2a4a', sclera: '#fffdf4', pr: .46 });
  ex.push({ t: 'wing', kind: 'feather', root: [.2, .8, .3], span: 1.6, col: o.wc || '#f4e8c8', col2: blue, m: 1, dih: .85, rz: -.6 });
  ex.push({ t: 'mesh', g: 'torus', p: [.66, .92, 0], s: [.25, .05], col: gold, mat: 'metal', r: [1.57, 0, .5] }, { t: 'ball', p: [.9, .82, 0], r: .06, col: blue, mat: 'metal' }, { t: 'mesh', g: 'torus', p: [.6, .8, 0], s: [.33, .035], col: blue, mat: 'metal', r: [1.57, 0, .5] });
  const top = hw([-.2, 1.2, 0]);
  return { groups: g, eyes, extras: ex, lid: '#c89a72', scale: s, anim: { sway: .012, core: 1.4, breathe: .014 },
    anchors: { top, topR: R * 1.0, neck: [.68, 1.0, 0], neckR: .24, neckAxis: [.2, 1, 0], scarfTail: [.8, .9, .2], back: [-.1, .82, 0], h: top[1] + .2, snout: hw([1.2, -.2, 0]), hp: hc, hs: 1, R, tail: [-.28, .12, .72], foot: [1.28, .1, .27] } };
}
/* =====================================================================
   ミノタウロス（#204）：牛の 頭を もつ 大男。特徴 ①牛の 頭と 大きく 広がる 2本の つの・はなの 金の 輪 ②もり上がった 肩と 太い うで ③りょう刃の おの（ラブリュス）と 赤い こしぬの
   ===================================================================== */
function minotaurH(o) {
  const col = o.c || '#6a4028', iv = o.hornCol || '#f0e8d0', gold = '#e8c040';
  const sp = apeH(Object.assign({}, o, { f: col, face: o.l || '#a87a5a', big: 1, pose: 'hips', hs: 1.12, chest: .16, shag: 0, fl: .045, foot: 1.0, horn: 0, loin: o.loin || '#8a2a2a', eye: o.eye || '#ff5a2a', glow: 1, headFn: () => { const h = headBull(); h.mouth = [1.5, -.66, 0]; h.chin = [.8, -.9, 0]; return h; } }));
  const an = sp.anchors, E2 = sp.eyes.filter(q => q.p), e1 = E2[0].p, e2 = E2.length > 1 ? E2[1].p : [e1[0], e1[1], -e1[2]], hp = an.hp, mid = lerp(e1, e2, .5);
  let side = norm(sub(e1, e2)); if (side[2] < 0) side = mul(side, -1);
  let f0 = sub(mid, hp); f0 = norm(sub(f0, mul(side, dot(f0, side)))); const u0 = cross(side, f0), a = Math.atan2(.18, .5), X = norm(add(mul(f0, Math.cos(a)), mul(u0, -Math.sin(a)))), Y = norm(add(mul(u0, Math.cos(a)), mul(f0, Math.sin(a)))), Fb = { o: hp, M: [X, Y, side], s: an.R }, hw = p => toW(Fb, p), R = an.R;
  for (const sg of [1, -1]) sp.extras.push({ t: 'horn', pts: [hw([0, .7, sg * .6]), hw([-.05, .95, sg * 1.35]), hw([.25, 1.45, sg * 1.8]), hw([.75, 1.75, sg * 1.7])], r0: R * .34, r1: R * .05, col: iv });
  sp.extras.push({ t: 'mesh', g: 'torus', p: hw([1.62, -.62, 0]), s: [R * .2, R * .045], col: gold, mat: 'metal', r: [0, 1.57, 0] });
  /* りょう刃の おの：体の 右に 立てる（顔を かくさない） */
  const ax = [hp[0] - .25, 0, hp[2] + 1.0], topY = Math.min(an.h + .1, hp[1] + .45);
  sp.extras.push({ t: 'mesh', g: 'cyl', p: [ax[0], topY / 2, ax[2]], s: [.035, topY, .035], col: '#6a4a2a' }, { t: 'ball', p: [ax[0], topY, ax[2]], r: .055, col: gold, mat: 'metal' });
  for (const sg of [1, -1]) { const pts = [[.03, .16], [.26, .3], [.36, .0], [.26, -.3], [.03, -.16]].map(([u, v]) => [ax[0] + sg * u * .62, topY - .3 + v, ax[2] - sg * u * .78]); sp.extras.push({ t: 'poly', pts, col: '#9aa4b4', mat: 'metal' }); }
  sp.extras.push({ t: 'mesh', g: 'cyl', p: [ax[0], topY - .3, ax[2]], s: [.055, .26, .055], col: gold, mat: 'metal' });
  an.h = Math.max(an.h, hw([.75, 1.75, 0])[1] + .1); an.snout = hw([1.72, -.42, 0]);
  return sp;
}

/* でんせつの UMA：model 名 → 体を 作る 関数 */
export const LG = { wyvern: wyvernH, piasa: piasaH, quetzal: quetzalH, basilisk: basiliskH, ninki: ninkiH, salamander: salamanderH, mbembe: mbembeH, hydra: hydraH, naga: nagaH, phoenix: phoenixH, rokku: rokkuH, yatagarasu: yatagarasuH, aspido: aspidoH, jevaudan: jevaudanH, cerberus: cerberusH, raiju: raijuH, kyubi: kyubiH, mishi: mishiH, nue: nueH, manticore: manticoreH, chimera: chimeraH, griffin: griffinH, tarasque: tarasqueH, carbuncle: carbuncleH, baku: bakuH, behemoth: behemothH, unicorn: unicornH, pegasus: pegasusH, kelpie: kelpieH, kirin: kirinH, sphinx: sphinxH, minotaur: minotaurH };

/* =====================================================================
   のこりの UMA（4本足の けもの）：でんせつと 同じ ほね組み（beastH）で、1体ずつ 体つき・もよう・とくちょうを 決める
   ===================================================================== */
/* しっぽの わ（しま）：x が 後ろに 行く ほど くり返す */
const tailBands = (c, n = 26, k = .9) => ({ c, fn: (x, y, z) => x < -.74 ? sstep(.2, .6, Math.sin(x * n + y * 6)) : 0, k });
/* しま（トラ）：体を たてに 回る しま。fur の 上でも はっきり 見える ように paint で ぬる */
const stripeP = (c, q = {}) => ({ c, fn: (x, y, z) => { if (x < (q.x0 ?? -.78) || x > (q.x1 ?? .72) || y < (q.y0 ?? .5)) return 0; const w = nz3(x * 2.2 + 7, y * 2.2, z * 2.2) * 1.5; return sstep(q.t0 ?? .3, (q.t0 ?? .3) + .3, Math.sin(x * (q.n || 17) + w * 2 + Math.abs(z) * (q.sk ?? 3.5))) * sstep((q.y0 ?? .5), (q.y0 ?? .5) + .18, y); }, k: q.k ?? .9 });
/* ぶち：大きな まだら */
const blotchP = (c, q = {}) => ({ c, fn: (x, y, z) => { if (y < (q.y0 ?? .42)) return 0; const s = nz3(x * (q.f || 3.4) + (q.o || 3), y * (q.f || 3.4), z * (q.f || 3.4)); return sstep(q.t0 ?? .1, (q.t0 ?? .1) + .08, s); }, k: q.k ?? .9 });
/* 耳の 先の ふさ毛 */
const earTufts = (ctx, col, len = .5) => { const { ex, hw, H, R, Fh } = ctx; for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([H.ear[0] - .04, H.ear[1] + .3, sg * (H.ear[2] + .1)]), d: dirW(Fh, [-.25, 1, sg * .3]), c: dirW(Fh, [-1, 0, 0]), len: R * len, r: R * .05, curve: .15, tip: .1, col, rough: .8 }); };
/* ヤマピカリャー（西表島の 大ヤマネコ）：①ヒョウの ような まだら ②長い しっぽ（わの もよう） ③やみに 光る 黄色い 目・耳の ふさ毛 */
function yamapikaH(o) {
  const col = o.c || '#8d7b5f', pc = o.pc || '#3a2c1c';
  return beastH(o, { size: .92, pose: 'prowl', col, bel: o.l || '#d8c8a4', H: headCat({}), hs: 1.02, thick: .98, tl: 1.32, tailR: 1.05, fl: .03, eye: o.eye || '#ffe14d', eyeGlow: .8, sclera: '#fff8d0', rimC: '#2a1c10', noseC: '#5a3030', whisk: 1, fangs: .2,
    mat: { pat: 'leopard', pc, ps: .9, pk: .85 },
    paint: () => [tailBands(pc, 24, .85), { c: '#f4ead0', fn: (x, y, z) => y < .62 && Math.abs(x) < .55 ? .5 : 0, k: .5 }],
    extra: (ctx) => earTufts(ctx, pc, .42) });
}
/* ムングワ（タンザニアの なぞの 大ネコ）：①ロバほども ある 大きな 体 ②はい色に 黒い しま（ぶち） ③長い きばと 太い 前足 */
function mngwaH(o) {
  const col = o.c || '#8a8a90', pc = o.pc || '#3a3a44';
  return beastH(o, { size: 1.14, pose: 'prowl', col, bel: o.l || '#d0d0d4', H: headCat({}), hs: 1.04, thick: 1.14, limb: 1.14, tl: 1.15, tailR: 1.2, fl: .034, maneB: 1.5, eye: o.eye || '#e8b020', eyeGlow: .5, rimC: '#1e1e26', noseC: '#3a2a30', whisk: 1, fangs: .42, clawK: .22, pawS: 1.1,
    paint: () => [stripeP(pc, { n: 19, k: .88 }), tailBands(pc, 20, .9), { c: pc, fn: (x, y, z) => y < .5 && y > .16 ? sstep(.3, .6, Math.sin(y * 34)) : 0, k: .8 }] });
}
/* フクロオオカミ（タスマニアタイガー）：①こしから しっぽに かけての こい しま ②大きく ひらく 口 ③かたく まっすぐな しっぽ */
function thylacineH(o) {
  const col = o.c || '#c8a468', dk = '#3a2a1a';
  return beastH(o, { size: .9, pose: 'prowl', col, bel: o.l || '#f0e0c0', H: headWolf({ jaw: .34 }), hs: .98, thick: .9, limb: .92, neckK: .95, tailPts: [[-.7, .86, 0], [-.95, .8, .01], [-1.2, .72, .02], [-1.44, .64, .03], [-1.66, .58, .04], [-1.84, .55, .05]], tailR: 1.25, fl: .018, eye: o.eye || '#3a2410', eyeGlow: .15, sclera: '#e8dcc0', rimC: '#2a1c10', noseC: '#1e1612',
    paint: () => [{ c: dk, fn: (x, y, z) => { if (x > .12 || x < -1.3 || y < .6) return 0; const s = Math.sin((x + .7) * 30 - Math.abs(z) * 6); return sstep(.35, .7, s) * sstep(.6, .8, y) * sstep(.14, -.05, x); }, k: .92 }] });
}
/* ワヒーラ（アラスカの 白い 大オオカミ）：①まっ白で クマの ように がっしり ②広い 足先 ③こおりの ように 光る 目 */
function waheelaH(o) {
  const col = o.c || '#f4f4f0';
  return beastH(o, { size: 1.2, pose: 'proud', col, bel: o.l || '#ffffff', H: headWolf({ jaw: .14 }), hs: 1.14, thick: 1.26, limb: 1.24, neckK: 1.3, tl: .9, tailR: 1.9, fl: .06, shag: 1, maneB: 1.9, eye: o.eye || '#a8e8ff', eyeGlow: .7, sclera: '#f0fbff', rimC: '#30343c', noseC: '#1a1a20', topC: '#c8d0d8', topA: .32, earC: '#d8b8b8', pawS: 1.22, clawC: '#3a3a40', clawK: .2,
    paint: ({ hw, R }) => [{ c: '#b8c4d0', fn: (x, y, z) => y < .5 ? .35 : 0, k: .5 }] });
}
/* ブラックシャック（イギリスの 黒い まけん）：①まっ黒で ぼさぼさの 毛 ②赤く もえる 目 ③きばを むく 大きな 口 */
function blackshuckH(o) {
  const col = o.c || '#1a1a20';
  return beastH(o, { size: 1.16, pose: 'prowl', col, bel: o.l || '#2e2e38', H: headWolf({ jaw: .32 }), hs: 1.12, thick: 1.12, limb: 1.08, neckK: 1.2, tl: 1.05, tailR: 1.7, fl: .055, shag: 1, maneB: 2.3, eye: o.eye || '#ff3020', eyeGlow: 1.2, sclera: '#ff9a60', rimC: '#000000', noseC: '#0a0a0e', topC: '#0a0a10', mouthC: '#3a3038', earC: '#3a2a30', eyeQ: { pr: .22 }, clawC: '#8a8a90',
    extra: ({ ex, hw, R }) => { for (const sg of [1, -1]) ex.push({ t: 'flame', p: hw([.42, .5, sg * .52]), s: .13, col: '#ff3a1a' }); } });
}
/* ネメアの しし：①金色に かがやく 毛（はものを 通さない） ②大きな たてがみ ③太い 前足と するどい つめ */
function nemeanH(o) {
  const col = o.c || '#e8b83a', mane = o.mane || '#b87a14';
  return beastH(o, { size: 1.2, pose: 'proud', col, bel: o.l || '#fff0b0', H: headCat({}), hs: 1.1, thick: 1.16, limb: 1.16, neckK: 1.25, tl: 1.2, tailR: .9, fl: .03, eye: o.eye || '#ffe14d', eyeGlow: .7, rimC: '#3a2408', noseC: '#5a2a20', whisk: 1, fangs: .34, clawK: .24, clawC: '#fff4c0', pawS: 1.12, furTint: [1.06, 1, .86],
    paint: () => [{ c: mane, fn: (x, y, z) => x < -1.2 ? 1 : 0, k: .9 }],
    extra: ({ ex, g, hc, R, tailEnd }) => { maneOf(g, hc, R, mane, shade(mane, .62), { len: .15, k: 1.05 }); ex.push({ t: 'tuft', p: tailEnd, col: mane, n: 5 }); } });
}
/* オンサ（メキシコの やせた ピューマ）：①ほそ長い 体と 長い 足 ②長い 耳 ③せなかの こい すじ・足先の こい 色 */
function onzaH(o) {
  const col = o.c || '#c8a468', dk = '#7a5a30';
  return beastH(o, { size: 1.0, pose: 'prowl', col, bel: o.l || '#f0e0c0', H: headCat({}), hs: .9, thick: .8, limb: .84, neckK: .88, tl: 1.3, tailR: .8, fl: .02, eye: o.eye || '#8ab04a', eyeGlow: .4, rimC: '#3a2a14', noseC: '#5a3028', whisk: 1,
    paint: () => [{ c: dk, fn: (x, y, z) => y > .9 && Math.abs(z) < .055 && x < .55 ? 1 : 0, k: .85 }, { c: '#5a4020', fn: (x, y, z) => sstep(.3, .12, y) * (x < -1.0 ? 0 : 1), k: .8 }, { c: '#3a2a14', fn: (x, y, z) => x < -1.45 ? 1 : 0, k: .9 }],
    extra: (ctx) => earTufts(ctx, shade(col, .7), .46) });
}
/* ねこまた（しっぽが 2本に わかれた ようかいネコ）：①2本の しっぽ（先に 火が ともる） ②白に ちゃ色の ぶち ③金色の 目 */
function nekomataH(o) {
  const col = o.c || '#f0ece4', pc = o.pc || '#c87a2a';
  return beastH(o, { size: .86, pose: 'proud', col, bel: o.l || '#ffffff', H: headCat({}), hs: 1.1, thick: 1.0, tail: false, fl: .032, eye: o.eye || '#e8c020', eyeGlow: .7, rimC: '#3a2a20', noseC: '#e89aa0', earC: '#f0b0b0', whisk: 1, fangs: .16, topC: '#e4ddd0', topA: .2,
    mat: { pat: 'dapple', pc, ps: .55, pk: .9 },
    extra: (ctx) => { const { B, zones, ex } = ctx; const tips = []; for (const sg of [1, -1]) { const pts = [[-.7, .88, sg * .03], [-.92, 1.0, sg * .1], [-1.12, 1.22, sg * .2], [-1.16, 1.5, sg * .28], [-1.02, 1.72, sg * .3], [-.84, 1.8, sg * .3]]; const P = place(chain(pts, [.08, .072, .066, .06, .056, .05], .06), W0); B.push(...P); tips.push(pts[5]); }
      ctx.tailEnd = [-.84, 1.8, 0]; } });
}
/* オザーク・ハウラー（アメリカの 山の まもの）：①クマほどの 黒い 体・ぼさぼさの 毛 ②まいた ヒツジの 角 ③オレンジに 光る 目 */
function ozarkH(o) {
  const col = o.c || '#2a2630', hc0 = o.hornCol || '#8a8a90';
  return beastH(o, { size: 1.16, pose: 'prowl', col, bel: o.l || '#3a3640', H: headCat({}), hs: 1.12, thick: 1.28, limb: 1.24, neckK: 1.3, tl: .7, tailR: 1.3, fl: .06, shag: 1, maneB: 2.1, eye: o.eye || '#ff7a20', eyeGlow: 1.1, sclera: '#ffd0a0', rimC: '#000000', noseC: '#14121a', topC: '#16141c', earC: '#4a3a44', fangs: .4, clawK: .22, clawC: '#b8b8c0', pawS: 1.15,
    extra: ({ ex, hw, R, tailEnd }) => { for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([-.05, .86, sg * .5]), hw([-.5, 1.35, sg * 1.05]), hw([-1.25, .9, sg * 1.5]), hw([-1.2, -.1, sg * 1.7]), hw([-.3, -.45, sg * 1.75]), hw([.3, .1, sg * 1.9])], r0: R * .36, r1: R * .06, col: hc0 }); ex.push({ t: 'tuft', p: tailEnd, col: '#16141c', n: 4 }); } });
}
/* ナンディ・ベア（ケニアの なぞの もうじゅう）：①ハイエナの ように 前が 高く 後ろが ひくい ②ぶちの もよう ③せなかの くらい たてがみ */
function nandiH(o) {
  const col = o.c || '#7a5a3a', pc = o.pc || '#3a2616';
  return beastH(o, { size: 1.14, pose: 'prowl', col, bel: o.l || '#c8a478', H: headWolf({ jaw: .24 }), hs: 1.16, thick: 1.2, limb: 1.14, neckK: 1.35, tl: .42, tailR: 1.5, fl: .045, shag: 1, maneB: 2.8, eye: o.eye || '#e8c030', eyeGlow: .5, rimC: '#1e1208', noseC: '#1a1210', fangs: .3, clawK: .22, pawS: 1.12,
    paint: () => [blotchP(pc, { f: 3.0, k: .85 }), { c: o.mane || '#3a2616', fn: (x, y, z) => y > .88 && Math.abs(z) < .09 && x < .7 && x > -.6 ? 1 : 0, k: .9 }, { c: pc, fn: (x, y, z) => sstep(.34, .14, y), k: .7 }] });
}
/* かまいたち（風に のって 切りつける イタチの ようかい）：①ほそ長い イタチの 体 ②前足の かま（LOOK の 追加パーツ） ③目の まわりの こい 色 */
function kamaitachiH(o) {
  const col = o.c || '#d8c8a0', mask = o.mask || '#8a6a3a';
  return beastH(o, { size: .8, pose: 'prowl', col, bel: o.l || '#fff4dc', H: headFox({ jaw: .1, ear: .62 }), hs: .92, thick: .76, limb: .8, neckK: .9, tl: .95, tailR: 1.7, fl: .026, eye: o.eye || '#e8483a', eyeGlow: .6, rimC: '#3a2410', noseC: '#3a2420', whisk: 1, fangs: .2,
    paint: ({ hw, R, H }) => [...[1, -1].map(sg => ({ c: mask, p: hw([H.eye[0], H.eye[1], sg * H.eye[2]]), r: R * .62, f: .6, k: .85 })), { c: mask, fn: (x, y, z) => sstep(.26, .1, y), k: .8 }, { c: '#fffaf0', fn: (x, y, z) => x < -1.42 ? 1 : 0, k: .9 }] });
}
/* ジャッカロープ（シカの 角が ある ウサギ）：①えだ分かれした 角 ②長い 耳 ③白い わたの ような しっぽ */
function jackaH(o) {
  const col = o.c || '#c9a27a', hc0 = o.hornCol || '#7a5532';
  return beastH(o, { size: .72, pose: 'proud', col, bel: o.l || '#f3e6d0', H: headBunny({ eyeR: .2 }), hs: 1.12, thick: 1.0, limb: .95, tail: false, fl: .032, eye: o.eye || '#3a2418', eyeGlow: .15, sclera: '#f0e8d8', rimC: '#4a3020', noseC: '#c88a8a', earC: o.earIn || '#e8b0a0', whisk: 1,
    extra: ({ ex, hw, R }) => { for (const sg of [1, -1]) { const b0 = hw([.3, .8, sg * .3]), b1 = hw([.2, 1.75, sg * .78]), b2 = hw([.45, 2.6, sg * 1.0]), b3 = hw([.2, 3.2, sg * 1.3]), T = (a, b, r) => ex.push({ t: 'horn', pts: [a, b], r0: R * r, r1: R * .03, col: hc0 });
        ex.push({ t: 'horn', pts: [b0, b1, b2, b3], r0: R * .16, r1: R * .035, col: hc0 }); T(hw([.24, 1.4, sg * .62]), hw([.95, 1.95, sg * .7]), .1); T(b1, hw([-.5, 2.4, sg * 1.2]), .1); T(b2, hw([1.05, 3.05, sg * 1.05]), .085); T(hw([.36, 2.9, sg * 1.14]), hw([-.3, 3.5, sg * 1.5]), .07); }
      ex.push({ t: 'ball', p: [-.76, .84, 0], r: .1, col: '#fffaf0' }); } });
}
/* ホダッグ（アメリカの 森の かいじゅう）：①ウシの 角 ②せなかに ならぶ とげ ③きば・とげの ある しっぽ・みどりの うろこの はだ */
function hodagH(o) {
  const col = o.c || '#3d4a36', bone = o.hornCol || '#e9dcc0';
  const tailPts = [[-.7, .86, 0], [-.98, .74, .02], [-1.26, .56, .06], [-1.5, .46, .1], [-1.7, .5, .14], [-1.84, .62, .16]];
  return beastH(o, { size: 1.02, pose: 'prowl', col, bel: o.l || '#7a8a5a', H: headBull(), hs: 1.02, thick: 1.26, limb: 1.2, neckK: 1.3, tailPts, tailR: 1.5, noFur: 1, eye: o.eye || '#ffcf3a', eyeGlow: .9, sclera: '#fff2b0', rimC: '#10160c', noseC: '#1a2014', clawC: bone, clawK: .3, pawS: 1.15,
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .55), ps: 1.2, pk: .5, bump: .34, uvS: 1.1, rough: .5, coat: .3, b0: .05, b1: .42 },
    extra: ({ ex, hw, Fh, R, H, tail }) => { for (const sg of [1, -1]) { ex.push({ t: 'horn', pts: [hw([H.horn[0], H.horn[1], sg * H.horn[2]]), hw([.05, 1.3, sg * 1.0]), hw([.6, 1.75, sg * .9])], r0: R * .2, r1: R * .04, col: bone }); ex.push({ t: 'claw', p: hw([H.tusk[0], H.tusk[1], sg * H.tusk[2]]), d: dirW(Fh, [.2, 1, sg * .2]), c: dirW(Fh, [-1, 0, 0]), len: R * .5, r: R * .08, curve: .3, tip: .2, col: bone, rough: .3 }); }
      for (let i = 0; i < 9; i++) { const x = .48 - i * .145; ex.push({ t: 'claw', p: [x, .95 + (i < 2 ? .02 : 0), 0], d: norm([-.35, 1, 0]), c: [-1, 0, 0], len: .13 + Math.sin(i / 8 * Math.PI) * .14, r: .05, curve: .2, tip: .12, col: bone, rough: .35 }); }
      for (let i = 2; i < 6; i++) for (const sg of [1, -1]) ex.push({ t: 'claw', p: tail[i], d: norm([-.2, .5, sg]), c: [-1, 0, 0], len: .14, r: .034, curve: .1, tip: .1, col: bone, rough: .35 }); } });
}
/* タピレ・イアウアラ（アマゾンの バクの 頭を した ジャガー）：①下に のびた バクの はな ②ジャガーの まだら ③川で くらす がっしりした 体 */
function tapireH(o) {
  const col = o.c || '#c86a2a', pc = o.pc || '#2a1a10';
  return beastH(o, { size: 1.04, pose: 'prowl', col, bel: o.l || '#f0c890', H: headTapir(), hs: 1.0, thick: 1.12, limb: 1.1, neckK: 1.15, tl: 1.2, tailR: 1.1, fl: .026, eye: o.eye || '#e8c030', eyeGlow: .5, rimC: '#2a1608', noseC: '#3a2018', clawK: .22, pawS: 1.08,
    mat: { pat: 'leopard', pc, ps: .85, pk: .9 },
    paint: () => [tailBands(pc, 22, .85)] });
}
/* ---------- のこりの 4本足：新しい 頭（頭の 半径＝1。x＝前・y＝上・z＝横） ---------- */
/* イノシシ・ブタ：円ばんの はな・小さな 目・たれ耳 か 立ち耳 */
function headBoar(o = {}) {
  const P = [e([-.1, .1, 0], [.95, .86, .9], { k: .2 }), e([.3, .36, 0], [.56, .36, .7], { k: .18 }), c([.36, -.04, 0], [1.3, -.3, 0], .6, .4, { k: .18 }),
    e([1.52, -.33, 0], [.17, .3, .34], { k: .05 }), e([1.68, -.3, .13], [.05, .08, .06], { m: 1, sub: 1, k: .02 }),
    e([.7, -.66, 0], [.62, .17, .42], { k: .09 }), c([1.5, -.62, 0], [1.0, -.6, .4], .035, .03, { m: 1, sub: 1, k: .03 }),
    e([.42, .44, .48], [.34, .14, .24], { m: 1, k: .07, rot: [-.3, 0, -.3] }),
    ...(o.ear === 'drop' ? [e([-.2, .22, .98], [.22, .46, .1], { m: 1, k: .06 })] : [e([-.4, .86, .6], [.12, .34, .2], { m: 1, k: .05, rot: [.4, 0, .3] }), e([-.36, .88, .66], [.06, .22, .12], { m: 1, sub: 1, k: .03, rot: [.4, 0, .3] })])];
  const ey = [.5, .2, .56]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.2, .19, .2], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: o.eyeR ?? .18, top: [-.1, .96, 0], snout: [1.7, -.33, 0], nose: [1.68, -.3, 0], ear: o.ear === 'drop' ? [-.2, .1, 1.05] : [-.36, .9, .68], tusk: [1.05, -.56, .42], noRim: 1 };
}
/* ゾウ：丸い 頭に 2つの こぶ・長い はな・大きな 耳 */
function headEle(o = {}) {
  const ek = o.ear ?? 1, tk = o.trunk ?? 1;
  const tr = [[.75, .05, 0], [1.2, -.4, 0], [1.42, -1.05 * tk, 0], [1.42, -1.75 * tk, 0], [1.55, -2.35 * tk, 0], [1.9, -2.6 * tk, 0]];
  const P = [e([-.1, .2, 0], [.95, 1.0, .92], { k: .2 }), e([.15, .7, .3], [.5, .4, .4], { m: 1, k: .2 }),
    ...chain(tr, [.52, .42, .31, .25, .2, .16], .12), e([1.98, -2.62 * tk, 0], [.07, .1, .1], { sub: 1, k: .03 }),
    e([.45, -.8, 0], [.42, .22, .36], { k: .1 }), e([.7, -.35, .42], [.26, .24, .18], { m: 1, k: .1 }),
    e([-.55, .05, 1.15], [.1, .95 * ek, .78 * ek], { m: 1, k: .05, rot: [0, .45, 0] }),
    e([.5, .3, .62], [.3, .13, .2], { m: 1, k: .07, rot: [-.3, 0, -.2] })];
  const ey = [.55, .08, .7]; P.push(e([ey[0] + .04, ey[1], ey[2] + .03], [.16, .15, .16], { m: 1, sub: 1, k: .04 }));
  return { prims: P, eye: ey, eyeR: .15, top: [-.1, 1.15, 0], snout: tr[5], nose: tr[5], ear: [-.55, .05, 1.2], tusk: [.86, -.5, .46], trunk: tr, noRim: 1 };
}
/* サイ：長い 頭・四角い くちびる・つつの ような 耳 */
function headRhino() {
  const P = [e([-.15, .15, 0], [.9, .82, .86], { k: .2 }), c([.2, .05, 0], [1.5, -.28, 0], .66, .46, { k: .18 }), e([1.72, -.36, 0], [.34, .36, .46], { k: .12 }),
    e([1.92, -.3, .22], [.07, .09, .07], { m: 1, sub: 1, k: .03 }), e([.8, -.74, 0], [.7, .17, .4], { k: .09 }), c([1.9, -.66, 0], [1.2, -.66, .42], .035, .03, { m: 1, sub: 1, k: .03 }),
    e([.4, .4, .5], [.32, .14, .22], { m: 1, k: .07, rot: [-.3, 0, -.3] }), e([-.6, .92, .5], [.16, .3, .16], { m: 1, k: .05, rot: [.3, 0, .3] }), e([-.54, .96, .56], [.08, .2, .09], { m: 1, sub: 1, k: .03, rot: [.3, 0, .3] })];
  const ey = [.5, .1, .6]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.17, .16, .17], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .15, top: [-.15, .95, 0], snout: [2.02, -.36, 0], nose: [1.92, -.3, 0], ear: [-.54, .98, .58], horn: [1.5, .12, 0], noRim: 1 };
}
/* ワニ：長く ひらたい あご・上に とび出た 目・ならんだ きば */
function headCroc() {
  const P = [e([-.2, .1, 0], [.85, .7, .88], { k: .2 }), e([1.15, .02, 0], [1.3, .26, .5], { k: .14 }), e([2.3, .1, 0], [.22, .17, .3], { k: .08 }),
    e([1.0, -.5, 0], [1.2, .16, .42], { k: .1 }), e([.12, .52, .42], [.3, .24, .24], { m: 1, k: .08 }), e([2.36, .22, .12], [.05, .05, .05], { m: 1, sub: 1, k: .02 })];
  const ey = [.2, .56, .5]; P.push(e([ey[0] + .05, ey[1], ey[2] + .04], [.17, .16, .17], { m: 1, sub: 1, k: .04 }));
  const teeth = []; for (let i = 0; i < 7; i++) { const x = .62 + i * .25, z = .44 - i * .025; for (const sg of [1, -1]) teeth.push({ p: [x, -.18, sg * z], d: [0, -1, sg * .1], l: .2, r: .06 }, { p: [x + .12, -.4, sg * (z - .05)], d: [0, 1, sg * .1], l: .17, r: .05 }); }
  return { prims: P, eye: ey, eyeR: .15, top: [-.2, .82, 0], snout: [2.5, .05, 0], nose: [2.4, .2, 0], ear: [-.5, .5, .7], teeth, noRim: 1 };
}
/* アザラシ・カワウソ：丸い 頭・ふくらんだ ひげぶくろ・小さな 耳 */
function headSeal(o = {}) {
  const P = [e([-.05, .08, 0], [1.0, .9 * (o.flat ? .84 : 1), .95], { k: .2 }), e([.7, -.14, 0], [.52, .44, .56], { k: .18 }), e([.98, -.3, .26], [.3, .26, .25], { m: 1, k: .1 }),
    e([1.2, -.06, 0], [.15, .11, .17], { k: .04 }), e([.6, -.62, 0], [.46, .17, .4], { k: .09 }), c([1.2, -.5, 0], [.8, -.52, .38], .03, .028, { m: 1, sub: 1, k: .03 }),
    e([.42, .4, .46], [.32, .13, .24], { m: 1, k: .08, rot: [-.3, 0, -.2] }),
    e([-.35, .7, .7], [.15, .17 * (o.ear ?? 1), .17], { m: 1, k: .05 }), e([-.3, .72, .78], [.08, .1 * (o.ear ?? 1), .1], { m: 1, sub: 1, k: .03 })];
  const ey = [.52, .2, .56]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.24, .23, .24], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: o.eyeR ?? .23, top: [-.1, .95, 0], snout: [1.3, -.1, 0], nose: [1.24, -.06, 0], ear: [-.3, .75, .8], pad: [1.02, -.3, .5], tusk: [.95, -.5, .3] };
}
/* ナマケモノ：丸い 顔・みじかい はな */
function headSloth() {
  const P = [e([-.05, .1, 0], [.98, .92, .95], { k: .2 }), e([.7, -.2, 0], [.44, .38, .46], { k: .16 }), e([1.05, -.12, 0], [.14, .12, .2], { k: .04 }), e([.6, -.58, 0], [.42, .14, .36], { k: .08 }),
    c([1.08, -.44, 0], [.72, -.5, .34], .028, .026, { m: 1, sub: 1, k: .03 }), e([.44, .42, .44], [.3, .12, .22], { m: 1, k: .07, rot: [-.3, 0, -.2] }), e([-.3, .4, .9], [.12, .14, .1], { m: 1, k: .05 })];
  const ey = [.56, .16, .5]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.22, .21, .22], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .2, top: [-.1, .98, 0], snout: [1.16, -.14, 0], nose: [1.1, -.12, 0], ear: [-.3, .42, .94], noRim: 1 };
}
/* アリクイ・センザンコウ・セトの けもの：細長い つつの 口先 */
function headAnt(o = {}) {
  const sn = o.curve ? [[.4, 0, 0], [1.1, -.2, 0], [1.75, -.7, 0], [2.1, -1.3, 0]] : [[.4, 0, 0], [1.2, -.22, 0], [2.0, -.5, 0], [2.7, -.72, 0]];
  const P = [e([-.1, .1, 0], [.85, .74, .74], { k: .2 }), ...chain(sn, [.52, .36, .24, .16], .12), e(add(sn[3], [.1, 0, .06]), [.04, .04, .035], { m: 1, sub: 1, k: .02 }),
    e([.36, .36, .4], [.3, .12, .2], { m: 1, k: .07, rot: [-.3, 0, -.2] }),
    ...(o.ear === 'tall' ? [e([-.4, 1.5, .4], [.17, .95, .26], { m: 1, k: .05 }), e([-.32, 1.6, .46], [.09, .74, .17], { m: 1, sub: 1, k: .03 })] : [e([-.5, .6, .5], [.12, .16, .14], { m: 1, k: .05 })])];
  const ey = [.34, .14, .5]; P.push(e([ey[0] + .05, ey[1], ey[2] + .03], [.19, .18, .19], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: .17, top: [-.1, .84, 0], snout: sn[3], nose: sn[3], ear: o.ear === 'tall' ? [-.36, 2.1, .44] : [-.5, .62, .54], noRim: 1 };
}
/* ラクダ：小さな 耳・たれた くちびる・高い ひたい */
function headCamel() { const H = headHorse(); H.prims.splice(H.prims.length - 3, 2); H.prims.push(e([-.5, .8, .34], [.1, .18, .12], { m: 1, k: .05 }), e([1.7, -.74, 0], [.3, .2, .3], { k: .1 }), e([.2, .46, 0], [.5, .3, .5], { k: .16 })); H.ear = [-.5, .84, .36]; return H; }
/* ヘラジカ：ウマの 頭に ふくらんだ はな */
function headMoose() { const H = headHorse(); H.prims.push(e([1.6, -.42, 0], [.46, .42, .42], { k: .14 })); return H; }
/* ひづめ・ゾウの 足（beastH の footP に わたす） */
const hoofPart = () => ({ prims: [e([0, .36, 0], [.4, .36, .36], { k: .08 }), c([.03, .3, 0], [.12, .05, 0], .3, .42, { k: .05 })], tips: [] });
const padPart = () => ({ prims: [c([0, .5, 0], [.02, .1, 0], .27, .33, { k: .05 })], tips: [-.2, 0, .2].map(z => ({ p: [.3 - Math.abs(z) * .25, .1, z], d: norm([1, -.15, z * .6]), up: [0, 1, 0], r: .26 })) });
const hoofP = (c0, y0 = .085) => ({ c: c0, fn: (x, y, z) => y < y0 ? 1 : 0, k: .95 });
/* ゾウの きば（len＝長さの ばい率） */
const eleTusks = (ctx, len, iv = '#f4ecd8') => { const { ex, hw, H, R } = ctx; for (const sg of [1, -1]) { const t = H.tusk; ex.push({ t: 'horn', pts: [hw([t[0] - .2, t[1] + .1, sg * t[2]]), hw([t[0] + .25, t[1] - .55 * len, sg * (t[2] + .1)]), hw([t[0] + .9 * len, t[1] - .95 * len, sg * (t[2] + .16 * len)]), hw([t[0] + 1.5 * len, t[1] - .6 * len, sg * (t[2] + .05)])], r0: R * .17, r1: R * .04, col: iv }); } };

/* スクォンク（いつも ないている）：①いぼだらけの たるんだ はだ ②たれた 耳と かなしい 目 ③なみだ（LOOK の 追加パーツ） */
function squonkH(o) {
  const col = o.c || '#a8a07a';
  return beastH(o, { size: .86, pose: 'proud', col, bel: o.l || '#d8d0a8', H: headBoar({ ear: 'drop', eyeR: .21 }), hs: 1.12, hc: [.98, .98, .06], hrot: [.5, -.28, .05], thick: 1.34, limb: 1.05, neckK: 1.2, tailPts: [[-.7, .9, 0], [-.84, 1.0, .02], [-.94, 1.12, .06], [-.9, 1.24, .1], [-.8, 1.22, .08], [-.78, 1.12, .04]], tailR: .5, noFur: 1, eye: o.eye || '#5a7ab0', eyeGlow: .2, sclera: '#f4f0e0', rimC: '#5a4a3a', noseC: '#b88a80', footP: hoofPart, clawK: .001,
    mat: { kind: 'skin', pat: 'mottle', pc: shade(col, .7), ps: 1.4, pk: .5, bump: .6, uvS: 1.6, rough: .75, coat: .05, b0: .1, b1: .5 },
    paint: ({ hw, R, H }) => [hoofP('#4a4034'), { c: '#c89a90', p: hw(H.snout), r: R * .36, f: .5, k: .7 }, ...[1, -1].map(sg => ({ c: '#7a8a9a', p: hw([H.eye[0] + .1, H.eye[1] - .4, sg * (H.eye[2] + .05)]), r: R * .2, f: .6, k: .5 }))] });
}
/* ワンパス・キャット（6本足の 山の まもの）：①6本の 足 ②まっ黒な 体 ③きみどりに 光る 目 */
function wampusH(o) {
  const col = o.c || '#2c2a34';
  return beastH(o, { size: 1.1, pose: 'prowl', col, bel: o.l || '#4a465a', H: headCat({}), hs: 1.06, thick: 1.06, legs6: 1, tl: 1.35, tailR: 1.05, fl: .034, maneB: 1.4, eye: o.eye || '#c8f04a', eyeGlow: 1.1, sclera: '#f0ffb0', rimC: '#000000', noseC: '#1a1820', whisk: 1, fangs: .4, clawK: .24, clawC: '#d8d8e0', topC: '#18161e',
    extra: (ctx) => earTufts(ctx, '#18161e', .5) });
}
/* バニップ（オーストラリアの 水べの まもの）：①アザラシの ような 頭と きば ②ぼさぼさの 黒い 毛 ③ひれの ような しっぽ・やみに 光る 目 */
function bunyipH(o) {
  const col = o.c || '#3a3028', iv = '#f0e8d0';
  const tailPts = [[-.7, .86, 0], [-.95, .74, 0], [-1.18, .58, 0], [-1.38, .46, 0], [-1.54, .42, 0], [-1.66, .44, 0]];
  return beastH(o, { size: 1.1, pose: 'prowl', col, bel: o.l || '#7a6a58', H: headSeal({ ear: .9 }), hs: 1.16, thick: 1.3, limb: 1.12, neckK: 1.35, tailPts, tailR: 1.7, fl: .06, shag: 1, maneB: 2.0, eye: o.eye || '#e8f0a0', eyeGlow: 1, sclera: '#ffffd0', rimC: '#0a0806', noseC: '#14100c', whisk: 1, pawS: 1.2, clawK: .14,
    extra: ({ ex, hw, Fh, R, H, B }) => { for (const sg of [1, -1]) { ex.push({ t: 'claw', p: hw([H.tusk[0], H.tusk[1], sg * H.tusk[2]]), d: dirW(Fh, [.15, -1, sg * .1]), c: dirW(Fh, [-1, 0, 0]), len: R * .7, r: R * .09, curve: .25, tip: .2, col: iv, rough: .3 }); B.push(...place([e([-1.78, .44, sg * .2], [.2, .05, .2], { k: .06 })], W0)); } } });
}
/* タッツェルヴルム（アルプスの ネコの 頭の トカゲ）：①ネコの 頭 ②うろこの 体と 太く 長い しっぽ ③せなかの とげ */
function tatzelH(o) {
  const col = o.c || '#7a8a8a', sp = o.spineCol || '#4a5656';
  const tailPts = [[-.7, .82, 0], [-1.02, .66, .04], [-1.36, .44, .12], [-1.7, .26, .16], [-2.0, .16, .1], [-2.26, .12, -.02]];
  return beastH(o, { size: .84, pose: 'prowl', col, bel: o.l || '#c8d4d0', H: headCat({}), hs: 1.0, thick: .96, limb: .9, tailPts, tailR: 2.0, noFur: 1, eye: o.eye || '#e2c63c', eyeGlow: .6, rimC: '#1e2626', noseC: '#3a4444', fangs: .34, clawK: .26, clawC: '#e8e8e0',
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .6), ps: 1.2, pk: .5, bump: .36, uvS: 1.1, rough: .42, coat: .4, b0: .05, b1: .42 },
    extra: ({ ex, tail }) => { for (let i = 0; i < 9; i++) { const x = .4 - i * .135; ex.push({ t: 'claw', p: [x, .94, 0], d: norm([-.4, 1, 0]), c: [-1, 0, 0], len: .1 + Math.sin(i / 8 * Math.PI) * .08, r: .04, curve: .2, tip: .12, col: sp, rough: .4 }); } for (let i = 1; i < 5; i++) ex.push({ t: 'claw', p: add(tail[i], [0, .07 * (2.0 - i * .25), 0]), d: norm([-.4, 1, 0]), c: [-1, 0, 0], len: .09, r: .032, curve: .2, tip: .12, col: sp, rough: .4 }); } });
}
/* ピグミーゾウ：①小さな 体に 大きな 耳 ②長い はな ③みじかい きば */
function pygmyeleH(o) {
  const col = o.c || '#8a8680';
  return beastH(o, { size: 1.0, pose: 'proud', col, bel: o.l || '#b0aca4', H: headEle({ ear: .95, trunk: .82 }), hs: 1.3, hc: [.96, 1.06, .06], hrot: [.5, -.02, .05], thick: 1.5, limb: 1.5, neckK: 1.5, tailPts: [[-.72, .9, 0], [-.84, .8, .01], [-.9, .64, .02], [-.92, .5, .03], [-.92, .4, .04], [-.92, .32, .05]], tailR: .42, noFur: 1, eye: '#2a1c14', eyeGlow: .1, sclera: '#d8d0c0', rimC: '#4a443c', footP: padPart, pawS: 1.0, clawK: .06, clawC: '#e8e0c8',
    mat: { kind: 'skin', pat: 'mottle', pc: shade(col, .82), ps: 1.2, pk: .35, bump: .5, uvS: 1.8, rough: .8, coat: .04, b0: .05, b1: .45 },
    paint: ({ hw, R, H }) => [...[1, -1].map(sg => ({ c: '#c8a0a0', p: hw([H.ear[0] + .1, H.ear[1] - .1, sg * (H.ear[2] + .05)]), r: R * .5, f: .7, k: .35 }))],
    extra: (ctx) => { eleTusks(ctx, .5); ctx.ex.push({ t: 'tuft', p: [-.92, .3, .05], col: '#3a3632', n: 3 }); } });
}
/* エメラ・ントゥカ（「ゾウごろし」）：①はなの 上の 長い 1本角 ②サイの ような 大きな 体 ③ワニの ような 太い しっぽ */
function emelaH(o) {
  const col = o.c || '#6a6a5e', iv = o.hornCol || '#f0e8d0';
  const tailPts = [[-.7, .84, 0], [-1.0, .7, .02], [-1.3, .5, .05], [-1.58, .34, .08], [-1.82, .24, .1], [-2.02, .2, .1]];
  return beastH(o, { size: 1.0, pose: 'prowl', col, bel: o.l || '#9a9a8e', H: headRhino(), hs: 1.2, thick: 1.46, limb: 1.44, neckK: 1.5, tailPts, tailR: 2.3, noFur: 1, eye: '#e8c040', eyeGlow: .4, sclera: '#e8e0c0', rimC: '#2a2a22', footP: padPart, pawS: 1.0, clawK: .06, clawC: '#d8d0b8',
    mat: { kind: 'skin', pat: 'mottle', pc: shade(col, .75), ps: 1.1, pk: .4, bump: .55, uvS: 1.6, rough: .78, coat: .06, b0: .05, b1: .45 },
    extra: ({ ex, hw, H, R }) => { ex.push({ t: 'horn', pts: [hw(H.horn), hw([1.75, 1.0, 0]), hw([2.3, 2.0, 0]), hw([3.1, 2.9, 0])], r0: R * .3, r1: R * .03, col: iv }); } });
}
/* マピングアリ（アマゾンの 大ナマケモノ）：①赤茶の 長い 毛 ②とても 長い かぎづめ ③おなかの 大きな 口 */
function mapinguariH(o) {
  const col = o.c || '#8a4a2a';
  return beastH(o, { size: 1.12, pose: 'proud', col, bel: o.l || '#b8784e', H: headSloth(), hs: 1.12, thick: 1.36, limb: 1.4, neckK: 1.4, tl: .4, tailR: 1.4, fl: .1, shag: 1, layers: 6, maneB: 1.6, eye: '#e8c040', eyeGlow: .5, sclera: '#f0e0b0', rimC: '#1e0e08', noseC: '#1a0e0a', pawS: 1.3, clawK: .62, clawC: '#e8dcc0',
    paint: ({ hw, R, H }) => [{ c: '#3a1a10', p: hw([H.eye[0] + .1, H.eye[1], 0]), r: R * .75, f: .5, k: .6 }, { c: '#d8b890', p: hw(H.snout), r: R * .42, f: .5, k: .7 }, { c: o.chestC || '#3a1a10', fn: (x, y, z) => y < .6 && x > -.3 && x < .35 && Math.abs(z) < .2 ? 1 : 0, k: .9 }],
    extra: ({ ex }) => { for (let i = 0; i < 6; i++) ex.push({ t: 'claw', p: [-.2 + i * .1, .37, .1 * (i % 2 ? 1 : -1)], d: [0, -1, 0], c: [-1, 0, 0], len: .08, r: .024, curve: .1, tip: .2, col: '#fffaf0', rough: .35 }); } });
}
/* スペクター・ムース（まぼろしの 白い ヘラジカ）：①手のひらの ように 広がる 大きな 角 ②まっ白な 体 ③青く 光る 目・あごの ひげ */
function specmooseH(o) {
  const col = o.c || '#eef4f8', hc0 = o.hornCol || '#d8e8f0', bd = o.beard || '#d8e4ec';
  return horseH(o, { size: 1.14, col, bel: o.l || '#ffffff', H: headMoose(), topC: '#b8ccd8', topA: .3, muzC: '#a8b8c4', hoofC: '#7a8a98', fl: .04, eyeQ: { eye: o.eye || '#8fe8ff', glow: 1, sclera: '#e8fbff' }, mane: { col: bd, col2: '#ffffff', len: .12, side: 0 }, tailHair: 0,
    extra: ({ ex, hw, R, B, g, Fh }) => {
      const AP = place([c([-.2, .7, .4], [-.3, 1.15, 1.2], .15, .13, { m: 1, k: .05 }), e([-.35, 1.5, 2.0], [.75, .1, .8], { m: 1, k: .08 }), e([.3, 1.3, 1.5], [.4, .08, .3], { m: 1, k: .06 })], Fh);
      g.push({ hq: 1, prims: AP, zones: [zoneOf(AP, .02, .03)], mat: { kind: 'skin', col: hc0, belly: shade(hc0, .8), b0: -.2, b1: .7, bump: .15, rough: .5, coat: .3 } });
      for (const sg of [1, -1]) for (const t of [[.75, 2.0, 1.4], [.5, 2.3, 2.0], [0, 2.5, 2.6], [-.6, 2.5, 2.9], [-1.1, 2.2, 2.9], [-1.3, 1.8, 2.6]]) ex.push({ t: 'horn', pts: [hw([t[0] * .6 - .14, 1.5, sg * (2.0 + (t[2] - 2.0) * .6)]), hw([t[0], t[1], sg * t[2]])], r0: R * .13, r1: R * .03, col: hc0 });
      B.push(...place([e([.4, 1.72, 0], [.3, .2, .22], { k: .16 })], W0)); ex.push({ t: 'tuft', p: hw([.7, -1.1, 0]), col: bd, n: 4 }); } });
}
/* 生きのこりマンモス：①長い 赤茶の 毛 ②大きく まがった きば ③小さな 耳と 高い 頭・かた */
function mammothH(o) {
  const col = o.c || '#7a4a2a';
  return beastH(o, { size: 1.08, pose: 'proud', col, bel: o.l || '#9a6a44', H: headEle({ ear: .5, trunk: .9 }), hs: 1.34, hc: [.98, 1.12, .06], hrot: [.5, -.02, .05], thick: 1.52, limb: 1.55, neckK: 1.5, tailPts: [[-.72, .9, 0], [-.84, .8, .01], [-.9, .64, .02], [-.92, .5, .03], [-.92, .42, .04], [-.92, .36, .05]], tailR: .5, fl: .11, shag: 1, layers: 6, eye: '#2a1c14', eyeGlow: .1, sclera: '#d8d0c0', rimC: '#2a1a10', footP: padPart, pawS: 1.0, clawK: .06, clawC: '#e8e0c8', topC: o.headC || '#5a3418', topA: .4,
    lenAt: (m, x, y, z) => y < .34 ? m * .35 : m,
    extra: (ctx) => { eleTusks(ctx, 1.25); ctx.B.push(...place([e([.3, 1.12, 0], [.3, .2, .24], { k: .16 }), e([.86, 1.36, 0], [.2, .16, .2], { k: .12 })], W0)); } });
}
/* アクルト（イヌイットの オオカミ シャチ）：①シャチの 白黒もよう ②せびれ ③オオカミの 頭と 尾びれ */
function akhlutH(o) {
  const col = o.c || '#16181e', wh = '#f4f4f4';
  const tailPts = [[-.7, .86, 0], [-.96, .8, 0], [-1.2, .72, 0], [-1.42, .66, 0], [-1.6, .64, 0], [-1.72, .64, 0]];
  return beastH(o, { size: 1.12, pose: 'prowl', col, bel: wh, H: headWolf({ jaw: .26 }), hs: 1.1, thick: 1.2, limb: 1.1, neckK: 1.3, tailPts, tailR: 1.6, noFur: 1, eye: '#8fd8ff', eyeGlow: .7, rimC: '#000000', noseC: '#0a0a0e', clawC: '#e8e8f0', clawK: .2, pawS: 1.1,
    mat: { kind: 'skin', bump: .05, rough: .5, coat: .3, b0: .22, b1: .34 },
    paint: ({ hw, R, H }) => [...[1, -1].map(sg => ({ c: wh, p: hw([H.eye[0] - .5, H.eye[1] + .22, sg * (H.eye[2] + .22)]), r: R * .36, f: .3, k: 1 })), { c: '#8a8e98', fn: (x, y, z) => x < .0 && x > -.34 && y > .88 ? 1 : 0, k: .5 }],
    extra: ({ B }) => { B.push(...place([e([0, 1.08, 0], [.2, .2, .035], { k: .05 }), e([-.08, 1.3, 0], [.14, .18, .03], { k: .05 }), e([-.18, 1.46, 0], [.08, .12, .025], { k: .04 })], W0)); for (const sg of [1, -1]) B.push(...place([e([-1.84, .64, sg * .2], [.2, .04, .22], { k: .06 })], W0)); } });
}
/* ヴェオ（リンチャ島の 大センザンコウ）：①体じゅうの 大きな うろこ ②細長い 口先 ③太い しっぽと 大きな つめ */
function veoH(o) {
  const col = o.c || '#8a6a4a', sh = o.shell || '#6a4a2a';
  const tailPts = [[-.7, .84, 0], [-1.0, .72, .02], [-1.3, .54, .05], [-1.58, .36, .08], [-1.84, .22, .1], [-2.06, .14, .1]];
  return beastH(o, { size: 1.0, pose: 'prowl', col: sh, bel: o.l || '#d8c0a0', H: headAnt({}), hs: .95, thick: 1.3, limb: 1.16, neckK: 1.25, tailPts, tailR: 2.6, noFur: 1, eye: '#1a1410', eyeGlow: .1, sclera: '#c8b8a0', rimC: '#2a1a10', clawK: .5, clawC: '#e8dcc0', pawS: 1.15,
    mat: { kind: 'scale', pat: 'scutes', pc: shade(sh, .5), ps: .62, pk: .7, bump: .7, uvS: .62, rough: .5, coat: .35, b0: .0, b1: .34 },
    paint: ({ hw, R }) => [{ c: col, p: hw([1.6, -.4, 0]), r: R * 1.3, f: .5, k: .8 }],
    extra: ({ ex, hw, R, H }) => { ex.push({ t: 'horn', pts: [hw(H.snout), hw(add(H.snout, [.5, -.2, 0])), hw(add(H.snout, [.9, -.1, 0]))], r0: R * .05, r1: R * .02, col: '#e88a9a' }); } });
}
/* アーウィソトル（アステカの 水の まもの）：①しっぽの 先の「手」 ②カワウソ・犬の ような 黒い 体 ③ぬれて とがった 毛 */
function ahuizotlH(o) {
  const col = o.c || '#22242a';
  const tailPts = [[-.7, .9, 0], [-.94, .98, .02], [-1.12, 1.18, .06], [-1.16, 1.42, .1], [-1.04, 1.62, .14], [-.86, 1.7, .16]];
  return beastH(o, { size: .92, pose: 'prowl', col, bel: o.l || '#4a4e58', H: headSeal({ flat: 1, ear: .8, eyeR: .2 }), hs: 1.02, thick: .96, tailPts, tailR: 1.1, fl: .04, shag: 1, eye: o.eye || '#e8e04a', eyeGlow: .9, rimC: '#000000', noseC: '#0a0a0e', whisk: 1, clawK: .22, clawC: '#c8c8d0',
    extra: ({ ex, B }) => { const p = [-.78, 1.74, .17]; B.push(...place([e(p, [.1, .09, .07], { k: .04 })], W0)); [[.16, .1], [.2, .02], [.19, -.06], [.14, -.13], [.04, .16]].forEach(([dx, dy]) => ex.push({ t: 'claw', p: add(p, [dx * .3, dy * .6 + .02, 0]), d: norm([dx, dy + .05, .05]), c: [0, -1, 0], len: .13, r: .024, curve: .25, tip: .3, col: '#5a5c66', rough: .5 })); } });
}
/* セト・アニマル（エジプトの 神の けもの）：①下に まがった 長い 口先 ②四角く 立った 耳 ③先が 2つに わかれた しっぽ */
function setbeastH(o) {
  const col = o.c || '#a83a2a';
  const tailPts = [[-.7, .9, 0], [-.82, 1.1, 0], [-.88, 1.36, 0], [-.9, 1.6, 0], [-.9, 1.8, 0], [-.9, 1.92, 0]];
  return beastH(o, { size: 1.0, pose: 'proud', col, bel: o.l || '#d87a5a', H: headAnt({ curve: 1, ear: 'tall' }), hs: .98, thick: .8, limb: .84, neckK: .9, tailPts, tailR: .7, fl: .016, eye: o.eye || '#ffe14d', eyeGlow: .7, rimC: '#1a0a08', clawK: .14,
    paint: ({ hw, R, H }) => [{ c: '#2a1210', p: hw(H.snout), r: R * .4, f: .5, k: .8 }, ...[1, -1].map(sg => ({ c: '#2a1210', p: hw([H.ear[0], H.ear[1] + .2, sg * H.ear[2]]), r: R * .3, f: .5, k: .8 })), { c: '#f0c040', fn: (x, y, z) => x > .56 && x < .63 && y > .74 ? 1 : 0, k: .9 }],
    extra: ({ ex }) => { for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [[-.9, 1.9, 0], [-.94, 2.1, sg * .08], [-.9, 2.3, sg * .2]], r0: .05, r1: .03, col: shade(col, .8) }); } });
}
/* ミルメコレオ（ライオンと アリの あいのこ）：①ライオンの 頭と たてがみ ②アリの 大きな おなか ③6本の 足と しょっかく */
function myrmeH(o) {
  const col = o.c || '#d8a850', mane = o.mane || '#8a5a20', ab = o.abdC || '#3a2418';
  return beastH(o, { size: 1.0, pose: 'proud', col, bel: o.l || '#f4dca0', H: headCat({}), hs: 1.08, thick: 1.0, limb: .8, legs6: 1, tail: false, fl: .026, eye: '#ffe14d', eyeGlow: .6, rimC: '#3a2408', noseC: '#5a2a20', whisk: 1, fangs: .34, clawK: .2,
    paint: () => [{ c: ab, fn: (x, y, z) => sstep(-.3, -.55, x), k: .85 }, { c: ab, fn: (x, y, z) => sstep(.34, .2, y), k: .8 }],
    extra: ({ ex, g, hc, R, hw }) => { maneOf(g, hc, R, mane, shade(mane, .62), { len: .13 });
      const P = place([e([-.84, .86, 0], [.14, .13, .13], { k: .05 }), e([-1.22, .9, 0], [.42, .32, .32], { k: .08 }), e([-1.62, .84, 0], [.12, .1, .1], { k: .06 })], W0);
      g.push({ hq: 1, prims: P, zones: [zoneOf(P, .03, .03)], mat: { kind: 'skin', col: ab, belly: shade(ab, 1.5), b0: -.2, b1: .5, pat: 'bands', pc: shade(ab, .6), ps: 2.4, pk: .5, bump: .2, rough: .5, coat: .3 } });
      for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([.5, .8, sg * .3]), hw([1.1, 1.5, sg * .5]), hw([1.9, 1.5, sg * .7])], r0: R * .05, r1: R * .02, col: o.antenna || '#2a1a10' }); } });
}
/* レッドゴースト（アリゾナの 赤い ラクダ）：①せなかの こぶ ②赤い 毛 ③せに のった がいこつ（LOOK の 追加パーツ）・光る 目 */
function redghostH(o) {
  const col = o.c || '#b8482a';
  return horseH(o, { size: 1.1, col, bel: o.l || '#e09a70', H: headCamel(), NK: [[.6, 1.5, 0, .25], [.94, 1.6, 0, .19], [1.16, 1.92, 0, .15], [1.16, 2.28, 0, .14]], hc: [1.26, 2.48, .02], hrot: [.4, -.34, .03], topC: shade(col, .7), topA: .35, muzC: '#8a3a2a', hoofC: '#3a2018', fl: .05, eyeQ: { eye: o.eye || '#ffe0a0', glow: 1 }, tailHair: { col: shade(col, .6), col2: col, k: .6, len: .1, pts: [[-.86, 1.46, 0], [-1.0, 1.36, 0], [-1.08, 1.14, .02], [-1.1, .94, .04], [-1.08, .8, .05]] },
    extra: ({ B }) => { B.push(...place([e([-.08, 1.78, 0], [.34, .3, .24], { k: .18 })], W0)); }, anchors: { back: [-.08, 2.02, 0] } });
}
/* カトブレパス（下を むいた 重い 頭の けもの）：①長く たれた 首と ウシの 頭 ②首の たてがみ ③赤く 光る 目（見た ものを 石に する） */
function catoblepasH(o) {
  const col = o.c || '#4a4a44', mn = o.mane || '#1e1e1c', bone = '#d8d0b8';
  return beastH(o, { size: 1.08, pose: 'prowl', col, bel: o.l || '#7a7a70', H: headBull(), hs: 1.2, hc: [1.22, .42, .06], hrot: [.5, -.5, .05], neck: [[.5, .86, 0], [.82, .78, .02], [1.04, .58, .04]], thick: 1.34, limb: 1.2, neckK: 1.05, tl: .8, tailR: .7, noFur: 1, eye: o.eye || '#ff3020', eyeGlow: 1.2, sclera: '#ffb080', rimC: '#000000', noseC: '#14140f', footP: hoofPart, clawK: .001,
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .6), ps: 1.2, pk: .5, bump: .4, uvS: 1.1, rough: .55, coat: .2, b0: .05, b1: .42 },
    paint: () => [hoofP('#1a1a16')],
    extra: ({ ex, g, hw, H, R, tailEnd }) => { for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([H.horn[0], H.horn[1], sg * H.horn[2]]), hw([-.1, 1.1, sg * 1.25]), hw([.5, 1.5, sg * 1.5])], r0: R * .2, r1: R * .04, col: bone });
      const P = place(chain([[.9, .78, 0], [.6, 1.04, 0], [.2, 1.08, 0], [-.3, 1.02, 0]], [.1, .12, .1, .07], .06), W0);
      g.push({ hq: 1, prims: P, zones: [zoneOf(P, .04, .03)], furZones: [zoneOf(P, .04, .08)], furRes: .7, mat: { kind: 'fur', col: mn, belly: shade(mn, 1.6), b0: -.2, b1: .7 }, fur: { len: .16, layers: 6, gravity: .05, comb: .4, under: .6, flow: () => [-.2, -1, .4] } });
      if (tailEnd) ex.push({ t: 'tuft', p: tailEnd, col: mn, n: 4 }); } });
}
/* アメミット（エジプトの「たましいを 食べる もの」）：①ワニの 頭 ②ライオンの 前半分と たてがみ ③カバの 後ろ半分 */
function ammitH(o) {
  const col = o.c || '#c8a050', mane = o.mane || '#8a5a20', gr = o.headC || '#5a7a3a', rump = o.rump || '#6a6a74';
  return beastH(o, { size: 1.12, pose: 'proud', col, bel: o.l || '#e8d090', H: headCroc(), hs: 1.0, thick: 1.2, limb: 1.2, neckK: 1.2, tl: .35, tailR: 1.3, fl: .024, eye: o.eye || '#ffe14d', eyeGlow: .7, rimC: '#1a2a10', clawK: .22, pawS: 1.1,
    paint: ({ hw, R }) => [{ c: gr, p: hw([.9, 0, 0]), r: R * 2.4, f: .25, k: 1 }, { c: rump, fn: (x, y, z) => sstep(-.12, -.34, x), k: .92 }],
    extra: ({ g, hc, R }) => { maneOf(g, hc, R, mane, shade(mane, .62), { len: .13, k: .95 }); } });
}

Object.assign(LG, { yamapika: yamapikaH, mngwa: mngwaH, thylacine: thylacineH, waheela: waheelaH, blackshuck: blackshuckH, nemean: nemeanH, onza: onzaH, nekomata: nekomataH, ozark: ozarkH, nandi: nandiH, kamaitachi: kamaitachiH, jacka: jackaH, hodag: hodagH, tapire: tapireH, squonk: squonkH, wampus: wampusH, bunyip: bunyipH, tatzel: tatzelH, pygmyele: pygmyeleH, emelantouka: emelaH, mapinguari: mapinguariH, specmoose: specmooseH, mammoth: mammothH, akhlut: akhlutH, veo: veoH, ahuizotl: ahuizotlH, setbeast: setbeastH, myrmecoleon: myrmeH, redghost: redghostH, catoblepas: catoblepasH, ammit: ammitH });
/* =====================================================================
   湖・海の かいじゅう（共通）：水面から 出た 首と こぶ。pathDragon の 線を「首 → こぶ → しっぽ」で 作る
   q＝{ neck:[[x,y,太さ]…]（頭の つけ根 → 水面）, humps, hw（こぶの 間）, hh（高さ）, hr（太さ）, W（水面）, tailPts(x), eyeQ, その ほか pathDragon の st }
   ===================================================================== */
function lakeH(o, q) {
  const W = q.W ?? .42, nk = q.neck, n = q.humps ?? 2, w = q.hw || .66, h = q.hh || .26, r = q.hr || .27, PT = nk.map(p => [p[0], p[1], 0, p[2]]), HP = [];
  let x = nk[nk.length - 1][0] - .1;
  if (n) PT.push([x - .1, W - .32, 0, r * .8]);
  for (let i = 0; i < n; i++) { const k = 1 - i * (q.taper ?? .13), yc = W + h * k - r * k * .25; PT.push([x - w * .5, yc, 0, r * k], [x - w, W - .32, 0, r * k * .8]); HP.push([x - w * .5, yc + r * k, r * k]); x -= w; }
  if (q.tailPts) PT.push(...q.tailPts(x)); else PT.push([x - .3, W - .14, .04, r * .34], [x - .56, W + (q.tailUp ?? .2), .1, .035]);
  const nk0 = nk[0], d = norm(sub([nk0[0], nk0[1], 0], [nk[1][0], nk[1][1], 0]));
  return pathDragon(o, Object.assign({ size: 1, R: .24, hc: add([nk0[0], nk0[1], .02], mul(d, .2)), face: q.ryu ? {} : 0, noFacePaint: q.ryu ? 0 : 1, noPlates: 1, water: W, PT, sub: 5, topA: .4, neckI: 3 }, q, {
    extra: (ctx) => { ctx.HP = HP; ctx.W = W; if (!q.ryu) eyesAt(ctx.eyes, ctx.Fh, ctx.H, ctx.R, Object.assign({ eye: o.eye || '#ffe14d', lid: shade(q.col, .8), glow: .3, side: .9, openU: .82, openL: .58, tilt: -.04, rim: '#141410', sclera: '#fff6d0', pr: .5 }, q.eyeQ || {})); if (q.extra) q.extra(ctx); } }));
}
const lakeSkin = (pat, pc, q = {}) => Object.assign({ kind: 'skin', pat, pc, ps: 1, pk: .6, b0: .0, b1: .4, bump: .3, metal: 0, rough: .4, coat: .5, uvS: 1.1 }, q);
const nubHorns = (ctx, col, len = .5, at = [.0, .78, .3]) => { const { ex, hw, Fh, R } = ctx; for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([at[0], at[1], sg * at[2]]), d: dirW(Fh, [-.2, 1, sg * .2]), c: dirW(Fh, [-1, 0, 0]), len: R * len, r: R * .1, curve: .15, tip: .2, col, rough: .4 }); };
const humpFins = (ctx, col, k = 1) => { const P = place(ctx.HP.map(([x, y, r]) => e([x - .04, y + .1 * k, 0], [r * .8, .2 * k, .028], { k: .04 })), W0); ctx.g.push({ hq: 1, prims: P, zones: [zoneOf(P, .02, .03)], mat: { kind: 'skin', col, belly: shade(col, .75), b0: -.2, b1: .7, bump: .2, rough: .5, coat: .3 } }); };
const flippers = (ctx, x) => { ctx.B.push(...place([e([x, ctx.W + .03, .5], [.3, .045, .15], { m: 1, k: .05 })], W0)); };
/* カバ：四角く 大きな 口先・上に ついた 目と はな・小さな 耳 */
function headHippo() {
  const P = [e([-.15, .1, 0], [.9, .8, .9], { k: .2 }), c([.2, 0, 0], [1.1, -.12, 0], .7, .66, { k: .2 }), e([1.35, -.1, 0], [.5, .52, .74], { k: .16 }),
    e([1.62, .32, .34], [.14, .1, .14], { m: 1, k: .05 }), e([1.7, .36, .34], [.06, .04, .06], { m: 1, sub: 1, k: .02 }),
    e([.8, -.74, 0], [.86, .2, .6], { k: .1 }), c([1.84, -.5, 0], [1.0, -.56, .66], .035, .03, { m: 1, sub: 1, k: .03 }),
    e([.1, .64, .46], [.26, .22, .22], { m: 1, k: .08 }), e([-.5, .86, .6], [.12, .17, .12], { m: 1, k: .05 }), e([-.46, .9, .64], [.06, .1, .06], { m: 1, sub: 1, k: .03 })];
  const ey = [.2, .7, .54]; P.push(e([ey[0] + .05, ey[1], ey[2] + .04], [.18, .17, .18], { m: 1, sub: 1, k: .04 }));
  return { prims: P, eye: ey, eyeR: .17, top: [-.2, .94, 0], snout: [1.86, -.1, 0], nose: [1.7, .36, 0], ear: [-.46, .92, .66], tusk: [1.4, -.5, .5], noRim: 1 };
}
/* オゴポゴ（カナダの 湖）：①たくさんの こぶ ②ウマ・ヒツジの ような 頭と 小さな 角 ③みどりの 体に こい しま */
function ogopogoH(o) { const col = o.c || '#3f9e5a';
  return lakeH(o, { col, colD: o.pc || '#2e7a48', bel: o.l || '#d8f0a8', head: headHorse, R: .21, neck: [[1.02, .98, .12], [.86, .78, .16], [.66, .56, .2], [.46, .36, .22]], hrot: [.42, -.3, .04], humps: 4, hw: .5, hh: .2, hr: .2, taper: .1, size: 1.05,
    mat: lakeSkin('bands', o.pc || '#2e7a48', { ps: 1.4, pk: .6, coat: .7, rough: .3 }), eyeQ: { side: 1.4, fwd: .6 },
    extra: (ctx) => nubHorns(ctx, o.horns || '#f0e0a0', .55, [-.2, .72, .22]) }); }
/* ネッシー（ネス湖）：①高く のびた 長い 首と 小さな 頭 ②2つの こぶ ③水かき */
function nessieH(o) { const col = o.c || '#3a6a6a';
  return lakeH(o, { col, colD: o.pc || '#2a5252', bel: o.l || '#a8c8b8', head: headSauro, R: .2, neck: [[1.0, 1.84, .1], [.98, 1.46, .12], [.9, 1.08, .16], [.76, .74, .22], [.56, .46, .32]], hrot: [.45, -.1, .04], humps: 2, hw: .82, hh: .3, hr: .36, taper: .3,
    mat: lakeSkin('mottle', o.pc || '#2a5252', { bump: .4, rough: .5, coat: .35 }), eyeQ: { eye: '#e8d060' },
    extra: (ctx) => flippers(ctx, .3) }); }
/* イッシー（池田湖）：①黒く 大きな 2つの こぶ ②小さく ひくい 頭 ③ぬれて 光る はだ */
function issieH(o) { const col = o.c || '#1e2a40';
  return lakeH(o, { col, colD: '#101828', bel: o.l || '#5a6a8a', head: headNewt, R: .2, neck: [[1.0, .62, .13], [.8, .5, .18], [.6, .34, .24]], hrot: [.42, -.05, .04], humps: 2, hw: 1.0, hh: .4, hr: .44, taper: .16,
    mat: lakeSkin('mottle', '#101828', { bump: .2, rough: .34, coat: .6, pk: .4 }), eyeQ: { eye: o.eye || '#f0e8a0', glow: .8, side: .8 } }); }
/* クッシー（屈斜路湖）：①ウマの ような 頭と たてがみ ②大きな 1つの こぶ ③せなかの とげ */
function kussieH(o) { const col = o.c || '#6a4a3a';
  return lakeH(o, { col, colD: shade(col, .6), bel: o.l || '#b89a80', head: headHorse, R: .23, neck: [[1.12, 1.06, .13], [.92, .88, .17], [.72, .66, .22], [.52, .42, .28]], hrot: [.42, -.3, .04], humps: 1, hw: 1.1, hh: .34, hr: .4,
    mat: lakeSkin('mottle', shade(col, .6), { bump: .36, rough: .55, coat: .3 }), eyeQ: { side: 1.4, fwd: .6, eye: '#2a1a10' },
    mane: { col: o.mane || '#2a3430', from: 0, to: 14, len: .14, r0: .06 }, spikes: { spikeFrom: 16, every: 3, spikeCol: o.spines || '#3a2a22', spikeK: .9, spikeMax: .16 } }); }
/* トッシー（洞爺湖）：①丸太の ように 水に うかぶ 長い 体 ②ひくく 出した 小さな 頭 ③木の かわの ような はだ */
function tossieH(o) { const col = o.c || '#5a4a36';
  return lakeH(o, { col, colD: shade(col, .55), bel: o.l || '#8a7a5a', head: headNewt, R: .19, neck: [[1.05, .6, .13], [.82, .52, .17], [.6, .44, .2]], hrot: [.42, -.02, .04], humps: 0, W: .36,
    tailPts: x => [[x - .3, .44, 0, .22], [x - .9, .46, .02, .23], [x - 1.5, .45, .0, .22], [x - 2.0, .42, -.02, .19], [x - 2.4, .4, 0, .12]],
    mat: lakeSkin('bands', shade(col, .55), { ps: 2.6, pk: .5, bump: .6, rough: .85, coat: .05 }), eyeQ: { eye: o.eye || '#c8e04a', glow: .7 },
    extra: ({ ex }) => { for (const [x, z] of [[-.3, .12], [-1.1, -.1]]) ex.push({ t: 'horn', pts: [[x, .6, z], [x - .06, .82, z * 1.6], [x + .04, .98, z * 2.4]], r0: .05, r1: .025, col: shade(col, .7) }); } }); }
/* ベアレイク・モンスター：①ワニの ような 頭 ②こぶの 上の ひれ ③3つの こぶ */
function bearlakeH(o) { const col = o.c || '#6a6a3a';
  return lakeH(o, { col, colD: shade(col, .6), bel: o.l || '#c8c890', head: headCroc, R: .2, neck: [[.9, .78, .14], [.74, .62, .18], [.56, .42, .22]], hrot: [.42, -.1, .04], humps: 3, hw: .56, hh: .22, hr: .24, nkTo: [-.6, 0, 0],
    mat: lakeSkin('scutes', shade(col, .6), { kind: 'scale', bump: .4, rough: .5, coat: .3 }), eyeQ: { side: .6 },
    extra: (ctx) => { humpFins(ctx, o.sailCol || '#8a8a4a', 1); const { ex, hw, Fh, R, H } = ctx; for (const t of H.teeth) ex.push({ t: 'claw', p: hw(t.p), d: dirW(Fh, t.d), c: dirW(Fh, [-1, 0, 0]), len: R * t.l, r: R * t.r, curve: .2, tip: .3, col: '#fffaf0', rough: .35 }); } }); }
/* チャンプ（シャンプレーン湖）：①弓なりに まがった 首 ②黒っぽい 体と せなかの とげ ③のどの うすい 色 */
function champH(o) { const col = o.c || '#2e3028';
  return lakeH(o, { col, colD: '#1a1a14', bel: o.l || '#c8b890', head: headSauro, R: .2, neck: [[1.3, 1.36, .1], [1.14, 1.56, .12], [.92, 1.5, .15], [.76, 1.14, .19], [.66, .74, .25], [.52, .42, .32]], hrot: [.42, -.5, .04], humps: 1, hw: 1.2, hh: .36, hr: .42,
    mat: lakeSkin('mottle', '#1a1a14', { bump: .4, rough: .45, coat: .45, b0: .1, b1: .5 }), eyeQ: { eye: '#e8b030' },
    spikes: { spikeFrom: 4, every: 3, spikeCol: o.spines || '#1a1a14', spikeK: .9, spikeMax: .15 },
    pre: ({ paint }) => paint.push({ c: o.throat || '#d8c8a0', under: 1, n0: .1, n1: .7, k: .85 }) }); }
/* キャディ（カナダの 海）：①ラクダ・ウマの ような 頭 ②首の たてがみ ③3つの こぶと 2つに わかれた 尾びれ */
function caddyH(o) { const col = o.c || '#a8683a';
  return lakeH(o, { col, colD: shade(col, .6), bel: o.l || '#f0d8b0', head: headCamel, R: .22, neck: [[1.3, 1.2, .12], [1.08, 1.0, .15], [.84, .76, .2], [.6, .48, .25]], hrot: [.42, -.3, .04], humps: 3, hw: .56, hh: .3, hr: .24, tailUp: .34,
    mat: lakeSkin('mottle', shade(col, .7), { bump: .3, rough: .5, coat: .3 }), eyeQ: { side: 1.4, fwd: .6, eye: '#2a1a10' }, mane: { col: o.mane || '#5a3a22', from: 0, to: 16, len: .15, r0: .06 },
    extra: ({ B, L }) => { const t = L[L.length - 1]; for (const sg of [1, -1]) B.push(...place([e([t[0] - .08, t[1] + .02, sg * .16], [.16, .03, .16], { k: .05 })], W0)); } }); }
/* モーゴウル（イギリス・コーンウォールの 海）：①高く 立てた 首と 小さな 角 ②せなかの ひれ ③こい みどりの しま */
function morgawrH(o) { const col = o.c || '#3a4a30';
  return lakeH(o, { col, colD: o.pc || '#1e2a18', bel: o.l || '#9aa878', head: headSauro, R: .21, neck: [[.98, 2.0, .11], [1.0, 1.6, .13], [.94, 1.2, .16], [.8, .8, .21], [.6, .46, .28]], hrot: [.45, -.16, .04], humps: 2, hw: .7, hh: .28, hr: .3,
    mat: lakeSkin('scutes', o.pc || '#1e2a18', { kind: 'scale', bump: .36, rough: .45, coat: .4 }),
    pre: ({ paint }) => paint.push({ c: o.pc || '#1e2a18', fn: (x, y, z, nx, ny) => ny > -.2 ? sstep(.4, .75, Math.sin(x * 16 + y * 9 + Math.abs(z) * 5)) : 0, k: .8 }),
    extra: (ctx) => { nubHorns(ctx, o.horns || '#d9c9a6', .7, [-.1, .7, .26]); humpFins(ctx, o.fin || '#d9c9a6', .9); } }); }
/* ニューネッシー（日本の 船が 引き上げた なぞの 生きもの）：①白っぽい 体 ②S字の 首 ③大きな 水かき */
function newnessieH(o) { const col = o.c || '#d8c8b0';
  return lakeH(o, { col, colD: o.pc || '#b09a80', bel: o.l || '#f4ece0', head: headSauro, R: .19, neck: [[1.2, 1.5, .1], [1.0, 1.36, .12], [.94, 1.04, .15], [.8, .72, .2], [.58, .44, .28]], hrot: [.45, -.2, .04], humps: 1, hw: 1.15, hh: .34, hr: .4, tailUp: .3,
    mat: lakeSkin('dapple', o.pc || '#b09a80', { pk: .7, ps: .8, bump: .4, rough: .6, coat: .2 }), eyeQ: { eye: '#3a2a20' }, topK: .85, topA: .3,
    extra: (ctx) => flippers(ctx, .26) }); }
/* ステラーの ウミザル：①犬の ような 頭と 長い ひげ ②水から 立ち上がる 体（前足が ない） ③サメの ような 尾びれ */
function seaapeH(o) { const col = o.c || '#8a7a5a';
  return lakeH(o, { col, colD: shade(col, .65), bel: o.l || '#d8c8a0', head: headSeal, R: .27, neck: [[.5, 1.12, .2], [.44, .84, .25], [.36, .5, .3]], hc: [.62, 1.3, .02], hrot: [.45, .05, .04], nkTo: [-.4, -.4, 0], humps: 0,
    tailPts: x => [[x - .16, .2, 0, .3], [x - .6, .12, 0, .24], [x - 1.0, .26, .04, .16], [x - 1.3, .5, .1, .09], [x - 1.5, .66, .14, .05]],
    mat: lakeSkin('mottle', shade(col, .75), { bump: .5, rough: .8, coat: .05, uvS: 2.2 }), eyeQ: { eye: '#2a1a10', side: .5, k: 1 },
    pre: ({ paint }) => paint.push({ c: o.throat || '#e8dcc0', under: 1, n0: .0, n1: .6, k: .8 }),
    extra: ({ ex, hw, Fh, R, H, B, L }) => { for (const sg of [1, -1]) for (let i = 0; i < 3; i++) ex.push({ t: 'claw', p: hw([H.pad[0] - i * .05, H.pad[1] + (i - 1) * .07, sg * H.pad[2]]), d: dirW(Fh, [.2 - i * .14, .14 - i * .12, sg]), c: [0, -1, 0], len: R * 1.2, r: .0045, curve: .16, tip: .25, col: '#f4f0e8', rough: .6 });
      const t = L[L.length - 1]; for (const sg of [1, -1]) B.push(...place([e([t[0] - .06, t[1] + .04, sg * .14], [.14, .16, .03], { k: .04 })], W0)); } }); }
/* ナウエリート（アルゼンチンの 湖）：①キリンの ような あみ目もよう ②大きな 1つの こぶ ③S字の 首と 水かき */
function nahuelitoH(o) { const col = o.c || '#b5713a';
  return lakeH(o, { col, colD: o.pc || '#6a3a1a', bel: o.l || '#f0dcb0', head: headSauro, R: .22, neck: [[1.16, 1.56, .11], [1.0, 1.4, .13], [.96, 1.06, .16], [.82, .74, .21], [.6, .46, .3]], hrot: [.45, -.2, .04], humps: 1, hw: 1.3, hh: .36, hr: .46, tailUp: .3,
    mat: lakeSkin('giraffe', o.pc || '#6a3a1a', { ps: .75, pk: .85, bump: .3, rough: .5, coat: .3 }),
    pre: ({ paint }) => paint.push({ c: o.throat || '#f0dcb0', under: 1, n0: .1, n1: .7, k: .85 }),
    extra: (ctx) => { flippers(ctx, .28); humpFins(ctx, o.fin || '#6a3a1a', .7); } }); }
/* カバゴン（海に 出た カバの ような かいじゅう）：①カバの ような 大きな 頭 ②赤く 光る 大きな 目 ③水面に 出た 丸い せなか */
function kabagonH(o) { const col = o.c || '#7a6a6a';
  return lakeH(o, { col, colD: shade(col, .7), bel: o.l || '#c8b0a8', head: headHippo, R: .36, neck: [[.56, .56, .3], [.3, .46, .36]], hc: [.86, .66, .02], hrot: [.45, -.02, .04], nkTo: [-.6, -.1, 0], humps: 1, hw: 1.1, hh: .2, hr: .42, W: .4, tailUp: .1,
    mat: lakeSkin('mottle', shade(col, .8), { bump: .45, rough: .6, coat: .25, uvS: 1.6, pk: .3 }), eyeQ: { eye: o.eye || '#ff3a2a', glow: 1.2, sclera: '#ffb0a0', side: .7, k: 1.3 },
    pre: ({ paint, hw, R }) => paint.push({ c: '#d8a8a0', p: hw([1.5, -.3, 0]), r: R * .9, f: .6, k: .5 }),
    extra: ({ ex, hw, Fh, R, H }) => { for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([H.tusk[0], H.tusk[1], sg * H.tusk[2]]), d: dirW(Fh, [.1, 1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .34, r: R * .08, curve: .2, tip: .2, col: '#f4ecd8', rough: .3 }); } }); }
Object.assign(LG, { ogopogo: ogopogoH, nessie: nessieH, issie: issieH, kussie: kussieH, tossie: tossieH, bearlake: bearlakeH, champ: champH, caddy: caddyH, morgawr: morgawrH, newnessie: newnessieH, seaape: seaapeH, nahuelito: nahuelitoH, kabagon: kabagonH });
/* ---------- ヘビ・ワニの なかま ---------- */
/* シーサーペント（大海へび）：①りゅうの ような 頭 ②赤い せびれ ③波の 上に ならぶ こぶ */
function serpentH(o) { const col = o.c || '#4a7ab0', fin = o.fin || '#e5484d';
  return lakeH(o, { col, colD: o.topC || '#2e5a90', bel: o.l || '#c8e0f0', ryu: 1, R: .27, jaw: .16, neck: [[.98, 1.5, .15], [.9, 1.2, .18], [.8, .86, .22], [.62, .5, .26]], hc: [1.2, 1.68, .03], hrot: [.45, -.1, .04], humps: 3, hw: .6, hh: .3, hr: .25, taper: .12,
    mat: { metal: .2, pk: .45 }, face: { eye: o.eye || '#ffe14d', glow: .5, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.2 },
    spikes: { spikeFrom: 1, every: 2, spikeCol: fin, spikeK: 1.1, spikeMax: .2 } }); }
/* ラガーフリョート・ワーム（アイスランドの 湖）：①水面に 高く 出る アーチ ②ウマの ような 頭 ③黒い たてがみ */
function lagarH(o) { const col = o.c || '#6a7a7a', mn = o.mane || '#2e3a3a';
  return lakeH(o, { col, colD: shade(col, .6), bel: o.l || '#c8d0d0', head: headHorse, R: .2, neck: [[1.16, 1.1, .12], [1.0, 1.3, .14], [.8, 1.2, .17], [.66, .86, .2], [.56, .5, .22]], hrot: [.42, -.5, .04], humps: 3, hw: .6, hh: .5, hr: .2, taper: .16, W: .4,
    mat: lakeSkin('scutes', shade(col, .6), { kind: 'scale', bump: .34, rough: .4, coat: .5 }), eyeQ: { side: 1.4, fwd: .6, eye: '#c8e8e8', glow: .5 },
    mane: { col: mn, from: 0, to: 60, len: .13, r0: .05 } }); }
/* インカニャンバ（南アフリカの あらしを よぶ 大へび）：①ウマの 頭と 白い たてがみ ②こい あい色の 体 ③かみなり雲（LOOK の 追加パーツ） */
function inkanyambaH(o) { const col = o.c || '#3a3a6a', mn = o.mane || '#e8e8e0';
  return lakeH(o, { col, colD: shade(col, .6), bel: o.l || '#b8b8e0', head: headHorse, R: .22, neck: [[.84, 1.62, .13], [.8, 1.3, .16], [.74, .96, .2], [.62, .6, .24], [.5, .4, .26]], hrot: [.45, -.24, .04], humps: 2, hw: .7, hh: .34, hr: .26,
    mat: lakeSkin('scutes', shade(col, .6), { kind: 'scale', bump: .34, rough: .3, coat: .7, metal: .2 }), eyeQ: { side: 1.4, fwd: .6, eye: '#ffe14d', glow: .9 },
    mane: { col: mn, from: 0, to: 24, len: .16, r0: .06 } }); }
/* ジャイアント・アナコンダ：①とぐろを まいた 太い 体 ②黒い まだら ③とぐろに のせた 頭 */
function anacondaH(o) { const col = o.c || '#5a6a3a', pc = o.pc || '#1e2410';
  const PT = [[.74, 1.0, .1, .2], [.5, .96, .16, .24], [.3, .9, .2, .28], [.1, .96, .2, .3], ...coil(-.42, 0, .56, .8, .3, 5.4, 6, .3, .31), ...coil(-.42, 0, .92, .3, -.5, 3.9, 7, .32, .24), [-1.62, .2, -.86, .12], [-2.05, .13, -.66, .05]];
  return pathDragon(o, { size: 1.12, col, colD: pc, bel: o.l || '#d8c878', R: .3, hc: [1.02, 1.04, .1], hrot: [.42, -.1, .04], jaw: .08, sub: 4, zh: .042, PT, noPlates: 1,
    mat: { kind: 'scale', pat: 'leopard', pc, ps: .7, pk: .9, b0: -.1, b1: .5, bump: .26, metal: .1, rough: .34, coat: .7 }, neckI: 5, backT: .45,
    face: { eye: o.eye || '#e8c040', glow: .4, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.0, sclera: '#fff6b0', rim: '#1a1a00' } }); }
/* アペプ（エジプトの やみの 大へび）：①高く 立てた 首と 広げた えり ②黒い 体に 金の しま ③赤く 光る 目 */
function apepH(o) { const col = o.c || '#2a2a3a', gold = o.pc || '#e8b030';
  const PT = [[.62, 2.12, 0, .19], [.44, 1.82, 0, .22], [.5, 1.42, 0, .26], [.3, 1.05, .1, .29], ...coil(-.42, 0, .56, .8, .3, 5.4, 6, .3, .31), ...coil(-.42, 0, .92, .3, -.5, 3.9, 7, .32, .24), [-1.62, .2, -.86, .12], [-2.05, .13, -.66, .05]];
  return pathDragon(o, { size: 1.14, col, colD: '#14141e', bel: o.l || '#4a4658', R: .33, hc: [.9, 2.3, .03], hrot: [.42, -.2, .04], jaw: .26, sub: 4, zh: .042, PT,
    plates: { hint: i => i < 14 ? [1, -.1, 0] : [0, -1, 0], minR: .1, thick: .16, off: .94 }, plateC: gold,
    mat: { b0: -.1, b1: .5, pk: .5, metal: .3, rough: .28 }, neckI: 5, backT: .45,
    face: { eye: o.eye || '#ff3a2a', glow: 1.2, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.9, tilt: .34, openU: .62, sclera: '#ffb090', rim: '#000000' },
    pre: ({ B, zones, paint }) => { const hood = place([e([.45, 1.7, 0], [.13, .62, .72], { k: .08, rot: [0, -.16, 0] })], W0); B.push(...hood); zones.push(zoneOf(hood, .03, .03));
      paint.push({ c: gold, fn: (x, y, z) => { const t = Math.sin((x + y * .6 + Math.abs(z) * .4) * 9); return y < 1.2 ? sstep(.72, .9, t) : (y > 1.3 && y < 2.15 && x < .5) ? sstep(.3, .44, Math.abs(z)) * sstep(.66, .52, Math.abs(z)) * .9 : 0; }, k: .9 }); },
    extra: (ctx) => nubHorns(ctx, o.hornCol || gold, .5, [-.1, .7, .3]) }); }
/* スカイ・サーペント（空を およぐ 大へび）：①空中で うねる 細長い 体 ②白い たてがみ ③空色の うろこ */
function skyserpentH(o) { const col = o.c || '#8ac8e8', wh = o.mane || '#ffffff';
  const PT = [[1.0, 1.72, 0, .13], [.7, 1.6, .12, .16], [.34, 1.76, .22, .18], [-.04, 1.5, .12, .18], [-.4, 1.2, -.1, .17], [-.8, 1.36, -.24, .14], [-1.2, 1.64, -.12, .1], [-1.6, 1.46, .06, .06], [-1.92, 1.24, .14, .03]];
  return pathDragon(o, { size: 1.0, col, colD: shade(col, .7), bel: o.l || '#f0faff', R: .24, hc: [1.24, 1.8, .02], hrot: [.42, -.06, .04], jaw: .1, sub: 5, PT, noPlates: 1,
    mat: { pk: .25, metal: .15, rough: .3, coat: .8, b0: 1.0, b1: 1.6 }, neckI: 3, backT: .4,
    face: { eye: o.eye || '#3a8ae8', glow: .5, whisk: 1, plainHorn: 1, hornL: .01, sclera: '#ffffff' },
    mane: { col: wh, col2: '#e8f6ff', from: 0, to: 44, len: .15, r0: .06 }, anim: { sway: .04 } }); }
/* アンフィスバエナ（体の 両はしに 頭が ある ヘビ）：①前と 後ろの 2つの 頭 ②こい 色の わの もよう ③みどりに 光る 目 */
function amphisbaenaH(o) { const col = o.c || '#c89a4a', pc = o.pc || '#7a3a1a';
  const PT = [[.86, 1.24, .1, .16], [.74, .94, .14, .19], [.58, .56, .2, .22], [.24, .25, .3, .23], [-.26, .23, .1, .23], [-.68, .25, -.2, .22], [-.98, .56, -.3, .2], [-1.12, .94, -.22, .18], [-1.2, 1.24, -.12, .16]];
  const fq = { eye: o.eye || '#3ae8a0', glow: 1, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.2, sclera: '#d0ffe8', rim: '#002a1a' };
  return pathDragon(o, { size: 1.0, col, colD: pc, bel: o.l || '#f0e0b0', R: .26, hc: [1.04, 1.4, .1], hrot: [.42, -.12, .04], jaw: .14, sub: 5, PT, noPlates: 1,
    mat: { kind: 'scale', pat: 'bands', pc, ps: .9, pk: .7, b0: -.1, b1: .4, bump: .3, metal: .15, rough: .34, coat: .7 }, neckI: 3, backT: .5, face: fq,
    extra: ({ B, ex, eyes, zones, R, bel, paint }) => { const H2 = headRyu({ jaw: .2 }), hc2 = [-1.38, 1.4, -.1], F2 = FR(hc2, rot(Math.PI - .5, -.12, 0), R), hw2 = place(H2.prims, F2);
      B.push(...hw2, ...place([c([-1.2, 1.24, -.12], toW(F2, [-.5, -.1, 0]), .16, .18, { k: .12 })], W0)); zones.push(zoneOf(hw2, Math.max(.0125, R * .047), .04));
      ryuFacePaint(paint, F2, H2, R, col, bel); ryuFace(ex, eyes, F2, H2, R, Object.assign({ lid: shade(col, .7), whiskC: bel }, fq)); } }); }
/* ワニ・大トカゲの 体（共通）：地面を はう 体・横に はり出した 4本の 足 */
function crocH(o, q) {
  const col = q.col, k = q.thick || 1, tl = q.tl || 1;
  return pathDragon(o, Object.assign({ size: 1.0, colD: shade(col, .55), R: .25, hc: [1.26, .44, 0], hrot: [.4, .1, .03], head: headCroc, face: 0, noFacePaint: 1, noPlates: 1, nkTo: [-.6, 0, 0], nkK: 1.25, topA: .3,
    PT: [[.98, .4, 0, .2 * k], [.6, .38, .05, .25 * k], [.2, .38, .08, .29 * k], [-.25, .36, .04, .29 * k], [-.7, .32, -.08, .25 * k], [-1.15, .27, -.14, .18 * k], [-1.6, .2, -.04, .12 * k], [-2.0, .15, .12, .07], [-2.35, .12, .3, .03]].map(p => [p[0] < -.7 ? -.7 + (p[0] + .7) * tl : p[0], p[1], p[2], p[3]]),
    legs: [...[1, -1].map(sg => ({ i: 5, sg, G: [.8, 0, sg * .62], r: .11 * k, sprawl: 1, footS: .36, dv: .1 })), ...[1, -1].map(sg => ({ i: 20, sg, G: [-.84, 0, sg * .62], r: .12 * k, sprawl: 1, hind: 1, footS: .38, dv: .1 }))],
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .55), ps: 1.1, pk: .5, b0: -.1, b1: .25, bump: .5, metal: 0, rough: .5, coat: .3, uvS: 1 }, neckI: 3, backT: .35 }, q, {
    extra: (ctx) => { const { ex, eyes, hw, Fh, R, H } = ctx; eyesAt(eyes, Fh, H, R, Object.assign({ eye: o.eye || '#e8d040', lid: shade(col, .8), glow: .3, side: .7, openU: .8, tilt: .04, rim: '#000000', sclera: '#fff2a0' }, q.eyeQ || {}));
      if (H.teeth) for (const t of H.teeth) ex.push({ t: 'claw', p: hw(t.p), d: dirW(Fh, t.d), c: dirW(Fh, [-1, 0, 0]), len: R * t.l, r: R * t.r, curve: .2, tip: .3, col: '#fffaf0', rough: .35 });
      if (q.extra) q.extra(ctx); } }));
}
/* マハンバ（コンゴの 大ワニ）：①とても 長い 口と ならんだ きば ②こい しま ③せなかの とげの れつ */
function mahambaH(o) { const col = o.c || '#4a5a34';
  return crocH(o, { col, bel: o.l || '#c8c890', size: 1.14, thick: 1.2, tl: 1.1, R: .29, mat: { kind: 'scale', pat: 'bands', pc: o.pc || '#2a3420', ps: .7, pk: .7, b0: -.1, b1: .25, bump: .5, metal: 0, rough: .5, coat: .3, uvS: 1 },
    spikes: { spikeFrom: 4, every: 2, spikeCol: shade(col, .5), spikeK: .7, spikeMax: .1 } }); }
/* ブル（ヒマラヤの ぬまの 大トカゲ）：①丸い 頭 ②青黒い 体 ③せなかの とげ・ふたまたの した */
function buruH(o) { const col = o.c || '#2a3a5a';
  return crocH(o, { col, bel: o.l || '#a8b8c8', head: headNewt, R: .27, hc: [1.24, .46, 0], nkTo: [-.5, 0, 0], thick: 1.0, tl: .9, mat: { kind: 'skin', pat: 'mottle', pc: o.pc || '#16203a', ps: 1, pk: .7, b0: -.1, b1: .25, bump: .3, metal: 0, rough: .3, coat: .8, uvS: 1 },
    spikes: { spikeFrom: 3, every: 2, spikeCol: '#8a9ab8', spikeK: .8, spikeMax: .12 }, eyeQ: { eye: '#e8b040', side: .8 },
    extra: ({ ex, hw, R }) => { for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([1.2, -.3, 0]), hw([1.7, -.4, sg * .05]), hw([2.1, -.36, sg * .22])], r0: R * .06, r1: R * .02, col: '#e86a8a' }); } }); }
/* 白い ワニ（下水道の ワニ）：①まっ白な 体 ②ピンクの 目 ③マンホール（LOOK の 追加パーツ） */
function sewergatorH(o) { const col = o.c || '#f0ece4';
  return crocH(o, { col, colD: o.pc || '#d8d0c4', bel: o.l || '#ffffff', topK: .9, topA: .2, mat: { kind: 'scale', pat: 'scutes', pc: o.pc || '#d8d0c4', ps: 1.1, pk: .5, b0: -.1, b1: .25, bump: .5, metal: 0, rough: .45, coat: .4, uvS: 1 },
    spikes: { spikeFrom: 4, every: 2, spikeCol: o.spineCol || '#d0c8bc', spikeK: .7, spikeMax: .09 }, eyeQ: { eye: o.eye || '#ff8aa0', sclera: '#ffe8ec', glow: .5 } }); }
Object.assign(LG, { serpent: serpentH, lagar: lagarH, inkanyamba: inkanyambaH, anaconda: anacondaH, apep: apepH, skyserpent: skyserpentH, amphisbaena: amphisbaenaH, mahamba: mahambaH, buru: buruH, sewergator: sewergatorH });

/* =====================================================================
   魚の 体（共通）：左右に 少し うすい どう・とがった 口先・ひれ（dfin・pfin・tailfin）。水面から せなかを 出して およぐ
   ===================================================================== */
function fishHQ(o, q) {
  const s = (o.k || 1) * (q.size || 1), col = q.col, bel = q.bel, L = q.L || 1, D = q.D || 1, Z = q.Wd || 1, hy = q.hy ?? .8, sn = q.snout || 0, fin = q.finC || shade(col, .75);
  const ex = [], eyes = [], nose = [(1.0 + .3 * sn) * L, hy - .05 * D, 0];
  const body = place([e([0, hy, 0], [.9 * L, .36 * D, .25 * Z], { k: .2 }), e([.52 * L, hy - .01, 0], [.52 * L, .31 * D, .23 * Z], { k: .2 }),
    c([.7 * L, hy - .02, 0], nose, .24 * D, (.1 + .04 * (1 - Math.min(1, sn))) * D, { k: .12 }), c([-.56 * L, hy, 0], [-1.16 * L, hy + .02, 0], .25 * D, .08 * D, { k: .16 }),
    ...(q.mouth === 0 ? [] : [c(add(nose, [.02, -.07 * D, 0]), [(.66 + .2 * sn) * L, hy - .19 * D, .19 * Z], q.mouthR || .028, (q.mouthR || .028) * .9, { m: 1, sub: 1, k: .03 })]), ...(q.body ? q.body({ L, D, Z, hy }) : [])], W0);
  const eP = q.eyeP || [(.7 + .1 * sn) * L, hy + .09 * D, .185 * Z], eR = .06 * (q.eyeR || 1);
  body.push(...place([e(eP, [eR * 1.15, eR * 1.1, eR * 1.2], { m: 1, sub: 1, k: .03 })], W0));
  const paint = [{ c: q.colD || shade(col, .62), top: 1, n0: .2, n1: .9, k: q.topA ?? .6 }, ...(q.paint ? q.paint({ L, D, Z, hy }) : [])];
  const g0 = { hq: 1, prims: body, zones: [zoneOf(body, q.zh || .03, .04)], mat: Object.assign({ kind: 'scale', col, belly: bel, b0: hy - .2 * D, b1: hy + .08 * D, bump: .3, metal: .25, rough: .32, coat: .7, paint }, q.mat || {}) };
  if (q.fur) Object.assign(g0, { furZones: [zoneOf(body, .05, .04)], furRes: .7, fur: { len: q.fur, layers: 5, gravity: .02, comb: .5, under: .7, flow: () => [-.8, -.4, 0] } });
  const g = [g0];
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: [eP[0], eP[1], sg * eP[2]], r: eR, dir: norm([.3, .05, sg]), iris: o.eye || q.eye || '#e8d060', ir: 66, pr: q.pr ?? .5, sclera: q.sclera || '#fff8e0', rim: q.rim || '#101418', glow: q.glow ?? .2, halo: 2.2, lid: shade(col, .7), openU: .92, openL: .8, tilt: 0, blink: sg > 0 ? 0 : .03 });
  if (q.dorsal !== 0) ex.push({ t: 'dfin', p: [(q.dfx ?? .05) * L, hy + .31 * D, 0], h: (q.dorsal || .5) * D, col: fin });
  if (q.tail !== 0) ex.push({ t: 'tailfin', p: [-1.1 * L, hy + .02, 0], h: (q.tailH || .62) * D, col: fin, kind: q.tail || 'crescent' });
  if (q.pfin !== 0) ex.push({ t: 'pfin', p: [.42 * L, hy - .17 * D, .23 * Z], s: (q.pfin || 1.6) * D, col: fin, m: 1 });
  if (q.extra) q.extra({ ex, eyes, g, body, L, D, Z, hy, nose, fin });
  const top = [.3 * L, hy + .36 * D, 0];
  return Object.assign({ groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: Object.assign({ sway: .03, core: 2, breathe: .01 }, q.anim || {}),
    anchors: { top, topR: .22 * D, neck: [.3 * L, hy, 0], neckR: .34 * D, neckAxis: [1, 0, 0], scarfTail: [.3 * L, hy - .2 * D, .26 * Z], back: [-.1, hy + .36 * D, 0], h: hy + .5 * D + .5, snout: nose, hp: [.7 * L, hy, 0], hs: 1, R: .3 * D } }, q.water === 0 ? {} : { water: true, waterY: q.water ?? (hy - .12 * D) });
}
const fishTeeth = (ex, nose, D, Z, n, len) => { for (const sg of [1, -1]) for (let i = 0; i < n; i++) { const x = nose[0] - .07 - i * .06, z = sg * (.02 + i * .03) * Z; ex.push({ t: 'claw', p: [x, nose[1] - .075 * D, z], d: [0, -1, 0], c: [-1, 0, 0], len, r: len * .3, curve: 0, tip: .1, col: '#ffffff', rough: .3 }); } };
/* タキタロウ（大鳥池の 大イワナ）：①大きく つき出た 下あごと きば ②こい はん点 ③オレンジの ひれ */
function takitaroH(o) { const col = o.c || '#5a6a4a';
  return fishHQ(o, { col, bel: o.l || '#e8d8a8', L: 1.05, D: 1.1, snout: .5, finC: o.finC || '#c86a3a', tail: 'crescent', dorsal: .42, mat: { pat: 'speckle', pc: o.pc || '#2a3020', ps: .5, pk: .8 },
    extra: ({ ex, nose, hy, L, D, Z, fin }) => { ex.push({ t: 'pfin', p: [-.3 * L, hy - .3 * D, .1 * Z], s: 1.1 * D, col: fin, m: 1 }, { t: 'dfin', p: [-.62 * L, hy + .2 * D, 0], h: .16 * D, col: fin }); fishTeeth(ex, nose, D, Z, 4, .05); } }); }
/* ウモッカ（インドの なぞの 魚）：①せなかに ならぶ するどい とげ ②よろいの ような うろこ ③大きな 目 */
function umokkaH(o) { const col = o.c || '#7a6a4a', sp = o.acc || '#3a3020';
  return fishHQ(o, { col, bel: o.l || '#e8dcb8', L: 1.0, D: 1.3, Wd: 1.2, eyeR: 1.5, finC: o.finC || '#a87a3a', tail: 'round', dorsal: 0, mat: { pat: 'scutes', pc: o.pc || '#4a3e28', ps: .9, pk: .6, bump: .5 },
    extra: ({ ex, hy, L, D, fin }) => { for (let i = 0; i < 9; i++) { const x = (.5 - i * .14) * L, y = hy + (.36 - Math.pow(x / L / .9, 2) * .2) * D; ex.push({ t: 'claw', p: [x, y - .03, 0], d: norm([-.3, 1, 0]), c: [-1, 0, 0], len: (.2 + Math.sin(i / 8 * Math.PI) * .14) * D, r: .03, curve: .12, tip: .1, col: sp, rough: .4 }); }
      ex.push({ t: 'fin', pts: [[.52 * L, hy + .34 * D, 0], [-.66 * L, hy + .22 * D, 0]], h: .2 * D, col: fin }, { t: 'pfin', p: [-.3 * L, hy - .32 * D, .1], s: 1.2 * D, col: fin, m: 1 }); } }); }
/* メガロドン（大むかしの 大ザメ）：①とがった 鼻先と ならんだ 三角の は ②大きな せびれ ③せなかは はい色・おなかは 白 */
function megalodonH(o) { const col = o.c || '#5a6a7a';
  return fishHQ(o, { col, bel: o.l || '#f0f0f0', L: 1.15, D: 1.25, Wd: 1.25, snout: .7, finC: shade(col, .85), tail: 'shark', tailH: .8, dorsal: .62, pfin: 2.1, eyeR: .8, eye: '#101014', pr: .8, sclera: '#20242c', glow: 0, topA: .3,
    mat: { kind: 'skin', bump: .12, metal: 0, rough: .45, coat: .4, b0: .5, b1: .62 }, mouthR: .05, colD: '#3a4654',
    extra: ({ ex, nose, hy, L, D, Z, fin }) => { for (let i = 0; i < 5; i++) ex.push({ t: 'gill', p: [(.5 - .07 * i) * L, hy, .25 * Z], h: .22 * D, m: 1 });
      ex.push({ t: 'dfin', p: [-.66 * L, hy + .2 * D, 0], h: .16 * D, col: fin }, { t: 'pfin', p: [-.4 * L, hy - .3 * D, .1 * Z], s: 1.0 * D, col: fin, m: 1 }); fishTeeth(ex, nose, D, Z, 8, .1); } }); }
/* ルスカ（バハマの サメダコ）：①サメの 頭と せびれ ②タコの うで ③まだらの はだ */
function luscaH(o) { const col = o.c || '#3a5a6a', pc = o.pc || '#2a4050';
  return fishHQ(o, { col, bel: o.l || '#d8e8e8', L: .8, D: 1.1, Wd: 1.1, snout: .6, finC: shade(col, .85), tail: 0, dorsal: .55, pfin: 1.8, eyeR: .9, eye: '#e8d040', glow: .5,
    mat: { kind: 'skin', pat: 'dapple', pc, ps: .7, pk: .6, bump: .15, metal: 0, rough: .35, coat: .7 },
    body: ({ L, hy }) => { const P = []; for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .5, z0 = Math.sin(a) * .16, y0 = hy + Math.cos(a * 1.3) * .08 - .04, w = i % 2 ? 1 : -1;
        P.push(...chain([[-.9 * L, y0, z0], [-1.25 * L, y0 - .1 + w * .06, z0 * 2.2], [-1.6 * L, y0 - .22 - w * .08, z0 * 3.2 + w * .1], [-1.92 * L, y0 - .12 + w * .1, z0 * 3.8], [-2.14 * L, y0 + .06 + w * .12, z0 * 4.0 - w * .08]], [.1, .085, .065, .045, .022], .05)); } return P; },
    extra: ({ ex, nose, hy, L, D, Z }) => { for (let i = 0; i < 4; i++) ex.push({ t: 'gill', p: [(.46 - .07 * i) * L, hy, .23 * Z], h: .2 * D, m: 1 }); fishTeeth(ex, nose, D, Z, 5, .055); } }); }
/* トランコ（南アフリカの 白い 毛の かいぶつ）：①まっ白な 毛 ②ゾウの ような はな ③クジラの 尾びれ */
function trunkoH(o) { const col = o.c || '#f4f4f6';
  return fishHQ(o, { col, colD: '#d0d6e0', bel: o.l || '#ffffff', L: .9, D: 1.15, Wd: 1.3, hy: .62, mouth: 0, dorsal: 0, tail: 0, pfin: 0, eyeR: .7, eye: '#20242c', sclera: '#3a4048', glow: 0, fur: .09, topA: .25, water: .34, mat: { kind: 'fur', metal: 0 },
    body: ({ L, hy }) => chain([[.9 * L, hy + .02, 0], [1.2 * L, hy - .02, 0], [1.42 * L, hy - .2, 0], [1.5 * L, hy - .42, 0], [1.62 * L, hy - .52, 0]], [.2, .15, .11, .09, .07], .08),
    extra: ({ ex, hy, L }) => { ex.push({ t: 'fluke', p: [-1.14 * L, hy + .04, 0], s: .5, col: '#e4e8ee' }); } }); }
/* イリー（アラスカ・イリアムナ湖）：①長く とがった 口先と ひげ ②ほねの 板が ならぶ 体 ③サメの ような 尾 */
function illieH(o) { const col = o.c || '#4a4a52';
  return fishHQ(o, { col, bel: o.l || '#d8d8d0', L: 1.2, D: .9, snout: 1.2, finC: shade(col, .8), tail: 'shark', tailH: .7, dorsal: 0, mat: { pat: 'scutes', pc: o.pc || '#2a2a30', ps: .7, pk: .6, bump: .5, metal: .1 },
    extra: ({ ex, nose, hy, L, D, Z, fin }) => { ex.push({ t: 'dfin', p: [-.7 * L, hy + .22 * D, 0], h: .26 * D, col: fin }, { t: 'pfin', p: [-.5 * L, hy - .3 * D, .1 * Z], s: 1.0 * D, col: fin, m: 1 });
      for (let i = 0; i < 9; i++) { const x = (.56 - i * .15) * L; for (const sg of [1, -1]) ex.push({ t: 'claw', p: [x, hy + .02, sg * .24 * Z], d: norm([-.5, .2, sg]), c: [-1, 0, 0], len: .06, r: .032, curve: .1, tip: .15, col: '#8a8a90', rough: .4 }); }
      for (const sg of [1, -1]) for (const dx of [0, .08]) ex.push({ t: 'horn', pts: [[nose[0] - .3 - dx, nose[1] - .06, sg * .05], [nose[0] - .32 - dx, nose[1] - .2, sg * .07], [nose[0] - .28 - dx, nose[1] - .3, sg * .08]], r0: .014, r1: .006, col: '#d8d0c0' }); } }); }
/* ナミビアの とぶヘビ：①コウモリの ような つばさ ②ひたいで 光る 玉と 小さな 角 ③空を うねる わの もようの 体 */
function flysnakeH(o) { const col = o.c || '#7a6a3a', pc = o.pc || '#4a3e1e';
  const PT = [[.9, 1.62, 0, .13], [.62, 1.5, .1, .16], [.3, 1.62, .16, .17], [-.06, 1.4, .08, .17], [-.4, 1.14, -.1, .16], [-.78, 1.26, -.2, .13], [-1.14, 1.5, -.1, .09], [-1.5, 1.34, .06, .055], [-1.8, 1.14, .12, .03]];
  return pathDragon(o, { size: 1.0, col, colD: pc, bel: o.l || '#d8c888', R: .23, hc: [1.12, 1.7, .02], hrot: [.42, -.08, .04], jaw: .16, sub: 5, PT, noPlates: 1,
    mat: { kind: 'scale', pat: 'bands', pc, ps: .8, pk: .7, b0: .9, b1: 1.5, bump: .3, metal: .1, rough: .36, coat: .6 }, neckI: 3, backT: .4,
    face: { eye: o.eye || '#ffe14d', glow: .6, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.4 },
    extra: (ctx) => { const { ex, hw, R } = ctx; nubHorns(ctx, o.hornCol || '#ff5a3a', .5, [-.1, .72, .26]);
      ex.push({ t: 'lamp', p: hw([.3, .86, 0]), col: o.gem || '#ffe14d', r: R * .2 }, { t: 'wing', kind: 'bat', root: [.28, 1.72, .14], span: 1.9, col: o.wc || '#a08a4a', m: 1, dih: .5, rz: -.4 }); } }); }

/* =====================================================================
   鳥（共通の ひな形）：立ちすがたを もとに、首・足の 長さ、くちばしの 形、つばさ、おばねを 変える
   ===================================================================== */
const BEAKS = {
  crow: [c([.6, .02, 0], [1.66, -.16, 0], .37, .09, { k: .05 }), c([.6, -.3, 0], [1.46, -.3, 0], .25, .06, { k: .04 }), e([1.0, -.2, 0], [.56, .028, .3], { sub: 1, k: .02 }), e([.82, .1, .2], [.16, .07, .1], { m: 1, k: .04 })],
  hook: [c([.6, .0, 0], [1.36, -.1, 0], .42, .17, { k: .05 }), c([1.36, -.1, 0], [1.56, -.56, 0], .17, .03, { k: .04 }), c([.6, -.36, 0], [1.2, -.42, 0], .26, .09, { k: .04 }), e([.95, -.24, 0], [.5, .03, .32], { sub: 1, k: .02 }), e([.96, .1, .2], [.055, .045, .055], { m: 1, sub: 1, k: .02 })],
  spear: [c([.6, .0, 0], [2.7, -.1, 0], .32, .04, { k: .05 }), c([.6, -.28, 0], [2.4, -.18, 0], .2, .03, { k: .04 }), e([1.4, -.17, 0], [1.0, .022, .2], { sub: 1, k: .02 })],
  long: [c([.6, .0, 0], [2.2, -.2, 0], .36, .07, { k: .05 }), c([.6, -.3, 0], [2.0, -.3, 0], .24, .05, { k: .04 }), e([1.2, -.22, 0], [.8, .025, .24], { sub: 1, k: .02 })],
  nub: [e([.98, -.12, 0], [.16, .12, .13], { k: .05 })],
  dog: [c([.5, -.08, 0], [1.3, -.2, 0], .44, .3, { k: .1 }), e([1.52, -.1, 0], [.13, .1, .14], { k: .04 }), c([.6, -.42, 0], [1.24, -.46, 0], .26, .16, { k: .06 }), e([.98, -.36, 0], [.44, .028, .3], { sub: 1, k: .02 })] };
function birdOf(o, q) {
  const col = q.col, bel = q.bel, gold = q.legC || '#e8c040', K = q.neckL || 1, lift = q.lift || 0, T = q.thick || 1, top = 1.12 + lift, yb = lift;
  const NK = [[.56, 1.68], [.45, 1.5], [.36, 1.3], [.24, 1.12]].map(([x, y], i) => [x + (y - 1.12) * (K - 1) * .3, top + (y - 1.12) * K, 0, [.13, .16, .2, .25][i] * (q.neckR || 1) * (K > 1.4 ? .8 : 1) * T]);
  const hc = [NK[0][0] + .1, NK[0][1] + .1, .03];
  return birdHQ(o, Object.assign({ size: 1.1, col, bel, gold, beakC: q.beakC || gold, R: .21, hc, hrot: [.5, -.04, .04], glow: .3, eye: o.eye || '#ffd23f', openU: .76, tilt: .14, fl: .034, NK,
    body: [e([0, 1.0 + yb, 0], [.5 * T, .36 * T, .33 * T], { k: .16, rot: [0, .5, 0] }), e([.2, 1.08 + yb, 0], [.3 * T, .3 * T, .28 * T], { k: .14 }), e([-.36, .84 + yb, 0], [.3 * T, .2 * T, .2 * T], { k: .12 })],
    chest: [[.44, 1.22 + yb, 0, .26 * T], [.36, 1.04 + yb, 0, .3 * T], [.2, .92 + yb, 0, .32 * T]], back: [-.2, 1.4 + yb, 0], beak: BEAKS[q.beak || 'crow'],
    wing: q.wing === 0 ? null : Object.assign({ root: [-.04, 1.28 + yb, .24 * T], span: 1.8, col: q.wc || col, col2: q.wc2 || shade(col, 1.4), dih: .55, rz: -.2 }, q.wing || {}),
    legs: q.legs === 0 ? [] : [1, -1].map(sg => ({ A: [-.06, .74 + yb, sg * .2], B: [.02, .04, sg * .24], r: .036 * (q.legR || 1), sg, col: gold, talon: q.talon || gold })),
    snout: [1.66, -.18, 0], anchors: { h: 2.5 + lift + (K - 1) * .6 } }, q.st || {}, {
    extra: (ctx) => { if (q.fan !== 0) ctx.ex.push({ t: 'fan', p: [-.56, .84 + yb, 0], s: q.fan || .8, col: q.tailC || shade(col, .8), n: 7, up: 0 }); if (q.extra) q.extra(Object.assign(ctx, { hc, NK, yb })); } }));
}
/* かんむり羽（頭の 後ろに 立つ 羽） */
const crestF = (ctx, col, n = 3, len = .8, back = .5) => { const { ex, hw, Fh, R } = ctx; for (let i = 0; i < n; i++) ex.push({ t: 'claw', p: hw([-.1 - i * .16, .92 - i * .05, 0]), d: dirW(Fh, [-back - i * .25, 1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * len * (1 - i * .12), r: R * .1, curve: .25, tip: .2, col, rough: .7 }); };
/* サンダーバード（アメリカ先住民の かみなりの 大わし）：①広げた 大きな つばさ ②かぎがたの 黄色い くちばし ③いなずま（LOOK の 追加パーツ） */
function thunderH(o) { const col = o.c || '#2f4b7c';
  return birdOf(o, { col, bel: o.l || '#e8e8f0', beak: 'hook', beakC: o.billC || '#ffc928', thick: 1.16, wc: o.wc || '#1e3560', wc2: o.wc2 || '#8ab0e8', wing: { span: 2.7, dih: .2 }, fan: 1.0, st: { size: 1.3, brow: 1.4, browTilt: 1.4, glow: .9, openU: .68, tilt: .3 }, extra: (ctx) => crestF(ctx, '#8ab0e8', 3, .7) }); }
/* ビッグバード（テキサスの 大きな 鳥）：①長い 首と 長い 足 ②長い くちばし ③黒い かんむり羽 */
function bigbirdH(o) { const col = o.c || '#5a5a5a';
  return birdOf(o, { col, bel: o.l || '#b8b8b8', beak: 'long', beakC: o.billC || '#d8c070', neckL: 1.5, lift: .5, legC: o.legC || '#8a8a8a', wc: o.wc || '#3a3a3a', wing: { span: 2.1, dih: .5 }, st: { size: 1.2, eye: '#e8a020' }, extra: (ctx) => crestF(ctx, o.crest || '#2a2a2a', 4, .9) }); }
/* ポウアカイ（ニュージーランドの 人を さらう 大わし）：①赤い 頭と かんむり羽 ②黒と 白の つばさ ③太い 足と 黒い かぎづめ */
function pouakaiH(o) { const col = o.c || '#2a2420', red = o.headC || '#c83a2a';
  return birdOf(o, { col, bel: o.l || '#e8e0d0', beak: 'hook', beakC: o.billC || '#c8c0b0', thick: 1.2, legC: o.legC || '#e8c040', talon: o.talon || '#1a1a1a', legR: 1.3, wc: o.wc || '#3a342e', wc2: o.wc2 || '#e8e0d0', wing: { span: 2.4, dih: .8 }, fan: 1.0,
    st: { size: 1.3, brow: 1.4, browTilt: 1.5, openU: .66, tilt: .32, eye: '#ffb020', paint: ({ hw, R }) => [{ c: red, p: hw([-.1, .3, 0]), r: R * 1.2, f: .5, k: .9 }] }, extra: (ctx) => crestF(ctx, red, 4, .8) }); }
/* ふらりび（火に つつまれた 犬の 顔の 鳥）：①犬の ような 顔 ②ほのおの つばさと 長い お ③体を つつむ 火 */
function furaribiH(o) { const col = o.c || '#5a4038', fl = o.flame || '#ff7a2a';
  return birdOf(o, { col, bel: o.l || '#9a7a60', beak: 'dog', beakC: shade(col, .9), lift: .5, legs: 0, wc: o.wc || '#ff8a3a', wc2: o.wc2 || '#ffd45a', wing: { span: 2.0, dih: .4 }, fan: 1.3, tailC: o.tailC || '#ff6a2a', st: { size: 1.0, eye: o.eye || '#fff0a0', glow: 1, brow: .8 },
    extra: ({ ex, hw, yb }) => { for (const p of [[-.5, 1.5 + yb, 0], [.1, 1.62 + yb, .2], [-.2, 1.5 + yb, -.3], [-.9, .9 + yb, 0], [.3, .7 + yb, .1]]) ex.push({ t: 'flame', p, s: .2, col: fl }); for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([-.3, .8, sg * .5]), d: [-.2, 1, sg * .3], c: [-1, 0, 0], len: .12, r: .03, curve: .2, tip: .2, col: shade(col, .7), rough: .7 }); } }); }
/* ハーピー（ギリシャの 女の 顔の 鳥）：①人の 顔と 長い かみ ②むらさきの つばさ ③するどい かぎづめ */
function harpyH(o) { const col = o.c || '#7a5a8a', face = o.face || '#f0c8a8', hair = o.hairCol || '#4a2a5a';
  return birdOf(o, { col, bel: o.l || '#c8b0d0', beak: 'nub', beakC: face, legC: o.legC || '#d8b040', talon: o.talon || '#3a2a2a', legR: 1.2, wc: o.wc || '#6a4a7a', wc2: o.wc2 || '#e8c0e8', wing: { span: 2.1, dih: .6 }, fan: 1.0,
    st: { size: 1.1, brow: .5, eye: o.eye || '#7a3a9a', glow: .3, openU: .8, tilt: .04, sclera: '#ffffff', rim: '#3a2a3a', eyeRing: shade(face, .86), paint: ({ hw, R }) => [{ c: face, p: hw([.7, -.02, 0]), r: R * 1.0, f: .35, k: 1 }, { c: '#d86a7a', p: hw([.96, -.36, 0]), r: R * .14, f: .5, k: .8 }] },
    extra: ({ g, hc }) => maneOf(g, hc, .21, hair, shade(hair, .6), { len: .17, k: .9 }) }); }
/* ベンヌ（エジプトの 太陽の サギ）：①長い 首と 長い 足 ②頭の 2本の かざり羽 ③頭の 上の 太陽 */
function bennuH(o) { const col = o.c || '#8aa0b8', gold = o.billC || '#e8c040';
  return birdOf(o, { col, bel: o.l || '#f0f4f8', beak: 'spear', beakC: gold, neckL: 2.2, lift: .6, legC: o.legC || '#e8c040', wc: o.wc || '#6a88a8', wc2: o.wc2 || '#e8c040', wing: { span: 2.0, dih: .6 }, st: { size: .95, eye: '#e8a020', brow: .7 },
    extra: (ctx) => { const { ex, hw, Fh, R } = ctx; for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([-.5, .6, sg * .12]), d: dirW(Fh, [-1, .3, sg * .12]), c: dirW(Fh, [0, -1, 0]), len: R * 2.4, r: R * .07, curve: .2, tip: .2, col: o.crest || '#f0f0f0', rough: .7 });
      const C = hw([-.1, 2.0, 0]), Rs = R * 1.0; ex.push({ t: 'mesh', g: 'cyl', p: C, s: [Rs, .02, Rs], col: '#ffb020', mat: 'emit', r: [0, 0, 1.57], op: .9 }, { t: 'ring', p: C, r: Rs * 1.04, tube: .025, col: '#ffe9a0', glow: 1, ry: 1.57 }); } }); }

/* =====================================================================
   つばさで とぶ けもの（コウモリ・よくりゅう）の 体（共通）：どう・首・頭（どの 頭でも）・ぶら下げた 足・まくの つばさ
   ===================================================================== */
function flyerH(o, q) {
  const s = (o.k || 1) * (q.size || 1), col = q.col, bel = q.bel, R = q.R || .26, hy = q.hy ?? 1.5, T = q.thick || 1, H = q.H;
  const hc = q.hc || [.46 * T + .2 + R * .5, hy + .3 * T + R * .4, .02], hr = q.hrot || [.45, -.08, .04], Fh = FR(hc, rot(o.turn ?? hr[0], hr[1], hr[2]), R), hw = p => toW(Fh, p), headW = place(H.prims, Fh), ex = [], eyes = [];
  const body = place([e([0, hy, 0], [.46 * T, .3 * T, .28 * T], { k: .16 }), e([.28, hy + .06, 0], [.3 * T, .29 * T, .28 * T], { k: .14 }), e([-.38, hy - .06, 0], [.28 * T, .19 * T, .19 * T], { k: .12 }), c([.3 * T + .1, hy + .1 * T, 0], hw(q.nkTo || [-.5, -.2, 0]), .19 * T, .16 * T, { k: .12 }),
    ...[1, -1].flatMap(sg => [c([-.3, hy - .16, sg * .15], [-.2, hy - .5, sg * .2], .085 * T, .05 * T, { k: .06 }), c([-.2, hy - .5, sg * .2], [-.34, hy - .8, sg * .2], .048 * T, .034 * T, { k: .04 })]),
    c([.3, hy + .2, .22], [.16, hy + .34, .4], .13 * T, .09 * T, { m: 1, k: .08 }), ...(q.body ? q.body({ hy, T }) : [])], W0);
  const B = [...body, ...headW], zones = [zoneOf(body, .03, .04), zoneOf(headW, Math.max(.0115, R * .05), .03)];
  const paint = [{ c: shade(col, .72), top: 1, n0: .3, n1: .95, k: .35 }, { c: bel, under: 1, n0: .1, n1: .7, k: .7 }, ...(q.paint ? q.paint({ hw, R, H }) : [])];
  const g0 = { hq: 1, prims: B, zones, mat: Object.assign({ kind: q.fur ? 'fur' : 'skin', col, belly: mixc(col, bel, .5), b0: hy - .3, b1: hy + .1, paint }, q.fur ? {} : { bump: .35, rough: .55, coat: .2, uvS: 1.6 }, q.mat || {}) };
  if (q.fur) Object.assign(g0, { furZones: [zoneOf(B, .045, .05)], furRes: .7, fur: { len: q.fur, layers: 5, gravity: .02, comb: .5, under: .7, flow: () => [-.8, -.4, 0] } });
  const g = [g0];
  eyesAt(eyes, Fh, H, R, Object.assign({ eye: o.eye || '#ffe14d', lid: shade(col, .7), glow: .4, side: .6, rim: '#0a0a0a' }, q.eyeQ || {}));
  for (const sg of [1, -1]) for (let i = -1; i <= 1; i++) ex.push({ t: 'claw', p: [-.34, hy - .8, sg * .2 + i * .035], d: norm([.5, -.8, i * .3]), c: [-1, 0, 0], len: .1 * T, r: .016 * T, curve: .3, tip: .2, col: q.clawC || '#2a2420', rough: .4 });
  ex.push(Object.assign({ t: 'wing', kind: 'bat', root: [.14, hy + .3 * T, .34 * T], span: 2.2, col: q.wc || shade(col, .7), col2: q.wc2, m: 1, dih: .3, rz: -.38 }, q.wing || {}));
  if (q.extra) q.extra({ B, ex, eyes, g, hw, Fh, R, H, hy, T, zones, paint, hc });
  const top = hw(H.top || [-.1, .98, 0]);
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: Object.assign({ sway: .02, core: 2, breathe: .01, bob: .06, flap: 1 }, q.anim || {}),
    anchors: Object.assign({ top, topR: R * .9, neck: [.46, hy + .2, 0], neckR: .2 * T, neckAxis: [.6, .8, 0], scarfTail: [.5, hy + .05, .2], back: [-.1, hy + .3, 0], h: top[1] + .6, snout: hw(H.snout || [1.3, -.2, 0]), hp: hc, hs: 1, R }, q.anchors || {}) };
}
/* コウモリの 頭：ネコの 頭に 大きな 耳と はなの ひだ */
function headBat(o = {}) { const H = headCat({ eyeR: o.eyeR }), ek = o.ear ?? 1;
  H.prims.push(e([-.2, 1.2 * (.6 + .4 * ek), .62], [.1, .62 * ek, .34 * ek], { m: 1, k: .05 }), e([-.12, 1.22 * (.6 + .4 * ek), .66], [.06, .48 * ek, .24 * ek], { m: 1, sub: 1, k: .03 }), e([1.16, .1, 0], [.08, .2, .16], { k: .04 }));
  H.ear = [-.2, 1.7 * ek, .64]; return H; }
/* よくりゅうの 頭：長い くちばし・後ろに のびた とさか */
function headPtero(o = {}) { const cl = o.crest ?? 1, bl = o.beak ?? 1;
  const P = [e([-.1, .1, 0], [.72, .6, .56], { k: .18 }), c([.4, .06, 0], [2.6 * bl, -.22, 0], .36, .035, { k: .06 }), c([.4, -.3, 0], [2.3 * bl, -.36, 0], .22, .03, { k: .05 }), e([1.3 * bl, -.26, 0], [1.0 * bl, .022, .2], { sub: 1, k: .02 }),
    ...(cl ? [c([-.4, .4, 0], [-1.9 * cl, 1.05 * cl, 0], .26, .03, { k: .08 })] : []), e([.3, .36, .34], [.26, .1, .18], { m: 1, k: .06, rot: [-.3, 0, -.2] })];
  const ey = [.26, .16, .44]; P.push(e([ey[0] + .04, ey[1], ey[2] + .03], [.17, .16, .17], { m: 1, sub: 1, k: .04 }));
  const teeth = []; if (o.teeth) for (let i = 0; i < 6; i++) { const x = (.8 + i * .26) * bl; for (const sg of [1, -1]) teeth.push({ p: [x, -.2, sg * (.14 - i * .015)], d: [0, -1, 0], l: .13, r: .04 }); }
  return { prims: P, eye: ey, eyeR: .15, top: [-.1, .72, 0], snout: [2.6 * bl, -.22, 0], nose: [2.5 * bl, -.2, 0], ear: [-.4, .5, .4], teeth, noRim: 1 };
}
/* オリティアウ（アフリカの 大コウモリ）：①まっ黒な 体と つばさ ②赤く 光る 目 ③大きな 耳と きば */
function olitiauH(o) { const col = o.c || '#1e181c';
  return flyerH(o, { size: 1.2, col, bel: '#3a2e34', H: headBat({ ear: 1.5 }), R: .4, thick: 1.8, hy: 1.6, fur: .07, wc: o.wc || '#2a2026', wing: { span: 2.5, dih: .3 }, eyeQ: { eye: o.eye || '#ff5a3a', glow: 1.2, sclera: '#ffb0a0' },
    extra: ({ ex, hw, Fh, R, hy }) => { for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([1.0, -.4, sg * .2]), d: dirW(Fh, [.1, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .34, r: R * .06, curve: .2, tip: .2, col: '#fffaf0', rough: .3 }); ex.push({ t: 'tailfin', p: [-1.0, hy - .14, 0], h: .34, col: '#2a2026', diamond: 1 }); } }); }
/* アフール（ジャワ島の 大コウモリ）：①サルの ような 顔 ②大きな 黒い 目 ③丸い 耳と はい茶色の 毛 */
function ahoolH(o) { const col = o.c || '#7a6a5a', H = headApe({}); H.prims.push(e([-.2, .5, .98], [.1, .32, .3], { m: 1, k: .05 }));
  return flyerH(o, { size: 1.1, col, bel: o.l || '#b8a890', H, R: .4, thick: 1.8, hy: 1.6, fur: .07, wc: o.wc || '#4a3e34', wing: { span: 2.5, dih: .35 }, eyeQ: { eye: o.eye || '#2a1a0a', glow: .1, k: 1.4, sclera: '#3a2a1a' },
    paint: ({ hw, R }) => [{ c: o.face || '#c8a080', p: hw([.7, -.1, 0]), r: R * .9, f: .4, k: .9 }] }); }
/* ローペン（パプアニューギニアの 光る よくりゅう）：①長い とさか ②先が ひし形の 長い しっぽ ③やみに 光る 体 */
function ropenH(o) { const col = o.c || '#6a5a46', acc = o.acc || '#c8a070';
  return flyerH(o, { size: 1.15, col, bel: '#a89478', H: headPtero({ crest: 1.5, beak: 1.25 }), R: .34, thick: 1.5, hy: 1.6, hrot: [.16, -.2, .02], nkTo: [-.4, -.3, 0], wc: o.wc || '#8a7460', wing: { span: 2.9, dih: .5 }, eyeQ: { eye: o.eye || '#c8ff7a', glow: 1 },
    body: ({ hy }) => chain([[-.9, hy - .1, 0], [-1.4, hy - .2, .04], [-1.9, hy - .14, .1], [-2.4, hy + .02, .12]], [.14, .08, .05, .03], .05), mat: { pat: 'mottle', pc: shade(col, .6), ps: 1, pk: .5 },
    paint: ({ hw, R }) => [{ c: acc, p: hw([1.7, -.2, 0]), r: R * 1.4, f: .4, k: .85 }],
    extra: ({ ex, hy }) => { ex.push({ t: 'tailfin', p: [-2.36, hy + .02, .12], h: .4, col: acc, diamond: 1 }); } }); }
/* コンガマトー（アフリカの「小ぶねを こわす もの」）：①は の ならんだ 長い くちばし ②赤い 体 ③とさかの ない 頭・みじかい しっぽ */
function kongamatoH(o) { const col = o.c || '#a83a2a', acc = o.acc || '#f0d090';
  return flyerH(o, { size: 1.15, col, bel: o.l || '#e8a080', H: headPtero({ crest: 0, beak: 1.15, teeth: 1 }), R: .36, thick: 1.5, hy: 1.6, hrot: [.16, -.16, .02], nkTo: [-.4, -.3, 0], wc: o.wc || '#7a2a1e', wing: { span: 3.0, dih: .14 }, eyeQ: { eye: '#ffe14d', glow: .5 },
    body: ({ hy }) => chain([[-.9, hy - .1, 0], [-1.2, hy - .14, .02], [-1.45, hy - .1, .04]], [.14, .08, .04], .05), mat: { pat: 'speckle', pc: o.pc || '#5a1a10', ps: .7, pk: .7 },
    paint: ({ hw, R }) => [{ c: acc, p: hw([1.6, -.2, 0]), r: R * 1.2, f: .4, k: .85 }],
    extra: ({ ex, hw, Fh, R, H }) => { for (const t of H.teeth) ex.push({ t: 'claw', p: hw(t.p), d: dirW(Fh, t.d), c: dirW(Fh, [-1, 0, 0]), len: R * t.l, r: R * t.r, curve: .1, tip: .3, col: '#fffaf0', rough: .35 }); } }); }
Object.assign(LG, { takitaro: takitaroH, umokka: umokkaH, megalodon: megalodonH, lusca: luscaH, trunko: trunkoH, illie: illieH, flysnake: flysnakeH, thunder: thunderH, bigbird: bigbirdH, pouakai: pouakaiH, furaribi: furaribiH, harpy: harpyH, bennu: bennuH, olitiau: olitiauH, ahool: ahoolH, ropen: ropenH, kongamato: kongamatoH });

/* =====================================================================
   自由な 形（共通）：SDF の 部品を そのまま わたして 作る。q＝{ col, bel, prims, fur, mat, eyes:[{p,r,dir,…}], top, R, … }
   ===================================================================== */
function sdfH(o, q) {
  const s = (o.k || 1) * (q.size || 1), col = q.col, bel = q.bel || shade(col, 1.3), ex = [], eyes = [], P0 = [...q.prims];
  for (const E of q.eyes || []) for (const sg of E.one ? [1] : [1, -1]) P0.push(e([E.p[0], E.p[1], sg * E.p[2]], [E.r * 1.12, E.r * 1.08, E.r * 1.12], { sub: 1, k: E.r * .4 }));
  const B = place(P0, W0), paint = [...(q.topA === 0 ? [] : [{ c: q.colD || shade(col, .7), top: 1, n0: .3, n1: .95, k: q.topA ?? .35 }]), ...(q.paint || [])];
  const g0 = { hq: 1, prims: B, zones: [zoneOf(B, q.zh || .03, .04)], mat: Object.assign({ kind: q.fur ? 'fur' : 'skin', col, belly: bel, b0: q.b0 ?? .1, b1: q.b1 ?? .6, paint }, q.fur ? {} : { bump: .3, rough: .5, coat: .3 }, q.mat || {}) };
  if (q.fur) Object.assign(g0, { furZones: [zoneOf(B, .045, .05)], furRes: .7, fur: Object.assign({ len: q.fur, layers: 5, gravity: .02, comb: .4, under: .7, flow: () => [-.5, -.7, 0] }, q.furQ || {}) });
  const g = [g0];
  for (const E of q.eyes || []) for (const sg of E.one ? [1] : [1, -1]) eyes.push({ hq: 1, p: [E.p[0], E.p[1], sg * E.p[2]], r: E.r, dir: norm([E.dir ? E.dir[0] : 1, E.dir ? E.dir[1] : .04, sg * (E.dir ? E.dir[2] : .5)]), iris: E.eye || o.eye || '#ffe14d', ir: 66, pr: E.pr ?? .42, sclera: E.sclera || '#fffbe8', rim: E.rim || '#1a1410', glow: E.glow ?? .3, halo: 2.2, lid: E.lid || shade(col, .7), openU: E.openU ?? .84, openL: E.openL ?? .6, tilt: -sg * (E.tilt ?? .06), blink: sg > 0 ? 0 : .03 });
  if (q.extra) q.extra({ B, ex, eyes, g });
  const top = q.top, R = q.R || .3, nk = q.neck || add(top, [0, -R * 1.6, 0]);
  return Object.assign({ groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: Object.assign({ sway: .02, core: 2, breathe: .012 }, q.anim || {}),
    anchors: Object.assign({ top, topR: R * .9, neck: nk, neckR: q.neckR || R, neckAxis: [0, 1, 0], scarfTail: add(nk, [.08, -.15, R]), back: q.back || add(top, [-R, -R * 1.2, 0]), h: top[1] + .6, snout: q.snout || add(top, [R, -R, 0]), hp: q.hp || add(top, [0, -R, 0]), hs: 1, R }, q.anchors || {}) }, q.water != null ? { water: true, waterY: q.water } : {});
}
const safeH = H => Object.assign({ ear: [-.4, .5, .4], nose: H.snout, pad: [1.0, -.3, .4], tusk: [1, -.5, .4] }, H);
const teethOn = (ctx, col = '#fffaf0', k = 1) => { const { ex, hw, Fh, R, H } = ctx; for (const t of H.teeth || []) ex.push({ t: 'claw', p: hw(t.p), d: dirW(Fh, t.d), c: dirW(Fh, [-1, 0, 0]), len: R * t.l * k, r: R * t.r, curve: .2, tip: .2, col, rough: .3 }); };

/* ---------- はう もの（ツチノコ・大ミミズ・大ムカデ） ---------- */
/* ツチノコ：①まん中が 太い ずんぐりした 体 ②細くて みじかい しっぽ ③三角の 頭 */
function tsuchiH(o) { const col = o.c || '#c99a52', pc = '#6a4a22';
  const PT = [[.86, .34, .1, .15], [.62, .3, .16, .2], [.3, .3, .12, .34], [-.1, .3, 0, .4], [-.5, .28, -.1, .36], [-.82, .2, -.16, .2], [-1.02, .12, -.12, .08], [-1.22, .1, 0, .04], [-1.4, .14, .1, .02]];
  return pathDragon(o, { size: .9, col, colD: pc, bel: o.l || '#f4e4b8', R: .21, hc: [1.04, .42, .12], hrot: [.42, -.02, .04], jaw: .12, sub: 5, PT, noPlates: 1,
    mat: { kind: 'scale', pat: 'mottle', pc, ps: .8, pk: .75, b0: .05, b1: .32, bump: .34, metal: .05, rough: .4, coat: .5 }, neckI: 2, backT: .4,
    face: { eye: o.eye || '#e8b020', glow: .4, whisk: 0, plainHorn: 1, hornL: .01, fang: .9, sclera: '#fff2b0' },
    extra: ({ ex, hw }) => { ex.push({ t: 'tongue', p: hw([1.5, -.34, 0]), len: .22 }); } }); }
/* 目の ない 丸い 口（デスワーム・ミニョコン）：口の まわりに きば */
function headMaw() {
  const P = [e([-.2, 0, 0], [.9, .86, .86], { k: .2 }), e([.5, 0, 0], [.62, .78, .78], { k: .18 }), e([.98, 0, 0], [.3, .5, .5], { sub: 1, k: .08 })], teeth = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; teeth.push({ p: [.96, Math.cos(a) * .5, Math.sin(a) * .5], d: [.5, -Math.cos(a) * .8, -Math.sin(a) * .8], l: .3, r: .07 }); }
  return { prims: P, eye: [.3, .5, .5], eyeR: .01, top: [-.2, .88, 0], snout: [1.2, 0, 0], nose: [1.1, 0, 0], ear: [-.4, .6, .5], teeth, noRim: 1 };
}
/* モンゴリアン・デスワーム：①まっ赤な ふしの ある 体 ②きばの ならんだ 丸い 口 ③かみなり（火花）と すな山 */
function wormH(o) { const col = o.c || '#d84a4e';
  const PT = [[.5, 1.3, .1, .22], [.34, 1.02, .14, .25], [.3, .7, .1, .27], [.1, .42, 0, .28], [-.3, .3, -.14, .28], [-.72, .28, -.2, .26], [-1.1, .26, -.08, .22], [-1.42, .2, .1, .14], [-1.62, .16, .2, .06]];
  return pathDragon(o, { size: 1.0, col, colD: shade(col, .6), bel: o.l || '#f0a8a0', R: .26, hc: [.62, 1.5, .1], hrot: [.45, .5, .04], head: headMaw, face: 0, noFacePaint: 1, noPlates: 1, sub: 5, PT, nkTo: [-.5, 0, 0],
    mat: { kind: 'skin', pat: 'bands', pc: shade(col, .62), ps: 2.2, pk: .5, b0: .05, b1: .4, bump: .3, metal: 0, rough: .3, coat: .8 }, neckI: 3, backT: .4,
    extra: (ctx) => { teethOn(ctx, '#fff4e0'); ctx.ex.push({ t: 'sparks', p: ctx.hw([1.5, 0, 0]), col: '#fff46a' }, { t: 'mound', col: o.ground || '#c9a86a' }); } }); }
/* ミニョコン（南アメリカの 大ミミズ）：①よろいの ような 黒い 体 ②頭の 2本の しょっ角 ③土の 山 */
function minhocaoH(o) { const col = o.c || '#5a4038', pl = o.plates || '#3a2a22';
  const PT = [[.7, 1.0, .1, .26], [.5, .78, .14, .3], [.3, .52, .08, .33], [-.1, .36, -.06, .34], [-.56, .34, -.18, .32], [-1.0, .32, -.1, .27], [-1.4, .26, .08, .18], [-1.7, .2, .2, .08]];
  return pathDragon(o, { size: 1.1, col, colD: pl, bel: o.l || '#a88a78', R: .3, hc: [.86, 1.16, .1], hrot: [.45, .25, .04], head: headMaw, face: 0, noFacePaint: 1, sub: 5, PT, nkTo: [-.5, 0, 0], noPlates: 1,
    mat: { kind: 'scale', pat: 'scutes', pc: pl, ps: .8, pk: .7, b0: .05, b1: .4, bump: .6, metal: .1, rough: .5, coat: .3 }, neckI: 3, backT: .4,
    extra: (ctx) => { teethOn(ctx, '#e8dcc0', .8); const { ex, hw, R } = ctx; ex.push({ t: 'mound', col: o.ground || '#7a6a58', r: 1.1 });
      for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([.5, .6, sg * .5]), hw([1.1, 1.2, sg * .8]), hw([1.8, 1.3, sg * 1.0]), hw([2.3, 1.0, sg * 1.1])], r0: R * .12, r1: R * .03, col: '#c8a890' }); } }); }
/* コンリット（ベトナムの 海の 大ムカデ）：①ふしの ある 長い 体 ②たくさんの 足 ③赤い 頭と しょっ角 */
function conritH(o) { const col = o.c || '#5a3a2a', lc = o.legC || '#e8a040';
  const PT = []; for (let i = 0; i < 13; i++) PT.push([1.0 - i * .24, .46 + Math.sin(i * .9) * .08 + (i < 2 ? .16 - i * .08 : 0), Math.sin(i * .7) * .12, i < 11 ? .2 - Math.abs(i - 4) * .006 : .2 - (i - 10) * .07]);
  return pathDragon(o, { size: 1.0, col, colD: shade(col, .6), bel: o.l || '#c89a70', R: .24, hc: [1.22, .7, 0], hrot: [.42, -.05, .04], head: headNewt, face: 0, noFacePaint: 1, noPlates: 1, sub: 4, PT, water: .3,
    mat: { kind: 'scale', pat: 'bands', pc: shade(col, .55), ps: 2.6, pk: .7, b0: .2, b1: .5, bump: .4, metal: .2, rough: .3, coat: .7 }, neckI: 2, backT: .4, topA: .3,
    pre: ({ paint, hw, R }) => paint.push({ c: o.headC || '#a83a2a', p: hw([.2, 0, 0]), r: R * 1.3, f: .4, k: .9 }),
    extra: ({ ex, eyes, hw, Fh, R, H, L }) => { eyesAt(eyes, Fh, H, R, { eye: o.eye || '#ffe14d', lid: shade(col, .8), glow: .5, side: .8, rim: '#000000' });
      for (let i = 3; i < L.length - 4; i += 3) { const p = L[i]; for (const sg of [1, -1]) ex.push({ t: 'claw', p: [p[0], p[1] - .04, p[2] + sg * p[3] * .8], d: norm([-.1, -.5, sg]), c: [0, -1, 0], len: .3, r: .03, curve: .5, tip: .2, col: lc, rough: .4 }); }
      for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([.8, .5, sg * .4]), hw([1.6, 1.0, sg * .8]), hw([2.4, .9, sg * 1.2])], r0: R * .05, r1: R * .015, col: o.acc || lc }); } }); }

/* ---------- きょうりゅう・カメ ---------- */
/* ムビエル・ムビエル・ムビエル（コンゴの せなかに 板の ある かいじゅう）：①せなかに ならぶ 大きな 板 ②小さな 頭 ③太い しっぽ */
function mbieluH(o) { const col = o.c || '#6a7a4a', pl = o.acc || '#3a6a3a';
  const tailPts = [[-.7, .84, 0], [-1.0, .74, .02], [-1.3, .56, .05], [-1.58, .4, .08], [-1.82, .3, .1], [-2.02, .26, .1]];
  return beastH(o, { size: 1.04, pose: 'prowl', col, bel: o.l || '#b8c090', H: safeH(headSauro()), hs: .8, hc: [1.0, .62, .06], hrot: [.5, -.3, .05], neck: [[.5, .84, 0], [.74, .76, .02], [.9, .66, .04]], thick: 1.4, limb: 1.4, neckK: 1.0, tailPts, tailR: 2.2, noFur: 1, eye: '#e8c040', eyeGlow: .3, rimC: '#1a2010', footP: padPart, pawS: 1.0, clawK: .06, clawC: '#d8d0b8',
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .6), ps: 1.2, pk: .5, bump: .45, uvS: 1.2, rough: .55, coat: .2, b0: .05, b1: .45 },
    extra: ({ g }) => { const P = []; for (let i = 0; i < 9; i++) { const x = .5 - i * .2, hgt = .2 + Math.sin(i / 8 * Math.PI) * .2; P.push(e([x, 1.0 + hgt * .7 - (i > 5 ? (i - 5) * .09 : 0), (i % 2 ? .06 : -.06)], [.1, hgt, .028], { k: .03 })); }
      const Wp = place(P, W0); g.push({ hq: 1, prims: Wp, zones: [zoneOf(Wp, .02, .03)], mat: { kind: 'skin', col: pl, belly: shade(pl, .7), b0: 1.0, b1: 1.4, bump: .3, rough: .6, coat: .2 } }); } }); }
/* カサイ・レックス（コンゴの ティラノサウルス）：①2本足で 立つ 大きな 体と 小さな うで ②きばの ならぶ 大きな あご ③赤い 体に 黒い しま */
function kasairexH(o) { const col = o.c || '#a8402a', pc = o.pc || '#3a1410';
  const PT = [[.86, 1.5, 0, .2], [.6, 1.4, 0, .27], [.3, 1.26, 0, .36], [-.06, 1.16, 0, .4], [-.46, 1.12, 0, .34], [-.9, 1.06, .04, .24], [-1.36, .98, .1, .15], [-1.8, .94, .14, .08], [-2.2, .96, .12, .03]];
  return pathDragon(o, { size: 1.08, col, colD: pc, bel: o.l || '#f0c890', R: .36, hc: [1.1, 1.62, .03], hrot: [.42, -.1, .04], jaw: .3, sub: 5, PT, noPlates: 1,
    legs: [1, -1].map(sg => ({ i: 16, sg, G: [-.02 + sg * .14, 0, sg * .3], r: .15, hind: 1, footS: .52, dv: .1 })),
    mat: { kind: 'scale', pat: 'scutes', pc: shade(col, .7), ps: 1.2, pk: .35, b0: .5, b1: 1.2, bump: .45, metal: 0, rough: .5, coat: .3 }, neckI: 3, backT: .4,
    face: { eye: o.eye || '#ffe14d', glow: .6, whisk: 0, plainHorn: 1, hornL: .01, fang: 1.6, openU: .66, tilt: .3 },
    pre: ({ paint }) => paint.push({ c: pc, fn: (x, y, z) => y > .95 ? sstep(.4, .75, Math.sin(x * 15 + Math.abs(z) * 5)) * sstep(.95, 1.15, y) : 0, k: .85 }),
    extra: ({ B, ex }) => { for (const sg of [1, -1]) { B.push(...place([c([.42, 1.12, sg * .3], [.6, .92, sg * .34], .07, .05, { k: .05 }), c([.6, .92, sg * .34], [.74, .96, sg * .32], .045, .035, { k: .04 })], W0)); for (const dz of [-.03, .03]) ex.push({ t: 'claw', p: [.75, .96, sg * .32 + dz], d: norm([1, -.5, 0]), c: [0, -1, 0], len: .08, r: .016, curve: .3, tip: .2, col: '#2a2420', rough: .4 }); } } }); }
/* ングブ（カメルーンの 6本角の かいじゅう）：①えりかざりと 6本の 角 ②サイの ような 大きな 体 ③まだらの はだ */
function ngoubouH(o) { const col = o.c || '#7a6a4a', fc = o.frillC || '#a85a3a', iv = '#f0e8d0';
  return beastH(o, { size: 1.02, pose: 'prowl', col, bel: o.l || '#c8b890', H: safeH(headRhino()), hs: 1.22, thick: 1.46, limb: 1.44, neckK: 1.5, tailPts: [[-.7, .84, 0], [-.96, .72, .02], [-1.2, .56, .05], [-1.42, .42, .08], [-1.6, .34, .1], [-1.74, .3, .1]], tailR: 1.9, noFur: 1, eye: '#e8c040', eyeGlow: .4, rimC: '#2a2218', footP: padPart, pawS: 1.0, clawK: .06, clawC: '#d8d0b8',
    mat: { kind: 'scale', pat: 'dapple', pc: o.pc || shade(col, .6), ps: .8, pk: .6, bump: .5, uvS: 1.4, rough: .6, coat: .15, b0: .05, b1: .45 },
    extra: ({ ex, g, hw, Fh, R }) => { const P = place([e([-.62, .5, 0], [.16, .95, 1.1], { k: .08 })], Fh); g.push({ hq: 1, prims: P, zones: [zoneOf(P, .025, .03)], mat: { kind: 'skin', col: fc, belly: shade(fc, .7), b0: .3, b1: 1.2, pat: 'dapple', pc: shade(fc, .6), ps: .5, pk: .6, bump: .4, rough: .6, coat: .15 } });
      for (const [p, q, r] of [[[1.5, .1, 0], [2.0, 1.2, 0], .24], [[.5, .5, .42], [1.3, 1.7, .6], .2], [[.5, .5, -.42], [1.3, 1.7, -.6], .2], [[-.5, 1.3, .5], [-.9, 2.0, .7], .14], [[-.5, 1.3, -.5], [-.9, 2.0, -.7], .14], [[-.55, 1.45, 0], [-.95, 2.2, 0], .14]]) ex.push({ t: 'horn', pts: [hw(p), hw([(p[0] + q[0]) / 2 - .1, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]), hw(q)], r0: R * r, r1: R * .03, col: iv }); } }); }
/* ンデンデキ（コンゴの 大ガメ）：①大きな こうら ②長く のばした 首 ③太い 足 */
function ndendekiH(o) { const col = o.c || '#5a5a3a', sh = o.d || '#3a3a22';
  return beastH(o, { size: 1.1, pose: 'prowl', col, bel: o.l || '#c8c090', H: safeH(headTurtle()), hs: .9, hc: [1.24, .7, .06], hrot: [.5, -.1, .05], neck: [[.5, .7, 0], [.8, .68, .02], [1.04, .68, .04]], thick: 1.3, limb: 1.3, neckK: 1.0, tailPts: [[-.7, .6, 0], [-.86, .52, 0], [-1.0, .44, 0], [-1.1, .38, 0], [-1.18, .34, 0], [-1.24, .32, 0]], tailR: 1.0, noFur: 1, eye: '#e8c040', eyeGlow: .3, rimC: '#1a1a10', footP: padPart, pawS: 1.1, clawK: .08, clawC: '#d8d0b8',
    mat: { kind: 'scale', pat: 'speckle', pc: o.pc || shade(col, .6), ps: .7, pk: .6, bump: .5, uvS: 1.4, rough: .6, coat: .2, b0: .05, b1: .45 },
    extra: ({ g }) => { const P = place([e([-.08, .92, 0], [.86, .46, .66], { k: .1 }), e([-.08, .7, 0], [.92, .14, .72], { k: .06 })], W0); g.push({ hq: 1, prims: P, zones: [zoneOf(P, .03, .04)], mat: { kind: 'shell', col: sh, belly: shade(sh, 1.5), b0: .6, b1: 1.0, pat: 'scutes', pc: shade(sh, .5), ps: .45, pk: .8, bump: .7, rough: .5, coat: .4 } }); } }); }

/* ---------- クモ・虫 ---------- */
function spiderH(o, q) {
  const col = q.col, h = q.h ?? .62, ll = q.ll || 1, ab = q.abd || 1, n = q.legs || 4, P = [e([.3, h, 0], [.32, .22, .28], { k: .1 }), e([-.4 * ab, h + .08, 0], [.46 * ab, .36 * ab, .4 * ab], { k: .1 }), c([.06, h, 0], [-.1, h + .04, 0], .12, .14, { k: .08 })], feet = [];
  for (const sg of [1, -1]) for (let i = 0; i < n; i++) { const a = 1.0 - i * (1.9 / (n - 1)), cx = Math.cos(a), sz = Math.sin(a) * .35 + .75;
    const hip = [.3 + cx * .16, h, sg * .2], knee = [.3 + cx * .62 * ll, h + .46 * ll, sg * (.2 + .52 * ll * sz)], mid = [.3 + cx * .95 * ll, h + .2 * ll, sg * (.2 + .9 * ll * sz)], foot = [.3 + cx * 1.2 * ll, .02, sg * (.2 + 1.12 * ll * sz)];
    P.push(...chain([hip, knee, mid, foot], [.07, .06, .045, .022].map(v => v * (q.legR || 1)), .04)); feet.push(foot); }
  if (q.prims) P.push(...q.prims(h));
  const E = (x, y, z, r) => ({ p: [x, y, z], r, dir: [1, .3, z * 6], eye: q.eye || '#ff3a2a', glow: q.eyeGlow ?? .8, pr: .7, sclera: q.eye || '#ff3a2a', rim: '#000000', openU: 1, openL: 1 });
  return sdfH(o, { size: q.size || 1, col, colD: q.colD, bel: q.bel || shade(col, 1.3), prims: P, fur: q.fur ?? .05, furQ: { gravity: .005, comb: .2 }, b0: h - .15, b1: h + .2, mat: q.mat, paint: q.paint ? q.paint(h) : [],
    eyes: q.eyes2 ? [E(.6, h + .1, .1, .05)] : [E(.6, h + .08, .075, .05), E(.56, h + .15, .15, .034), E(.47, h + .17, .2, .026)], top: [.3, h + .24, 0], R: .26, back: [-.4 * ab, h + .44 * ab, 0], snout: [.66, h, 0], hp: [.36, h, 0],
    extra: (ctx) => { if (q.fang !== 0) for (const sg of [1, -1]) ctx.ex.push({ t: 'claw', p: [.58, h - .1, sg * .08], d: norm([.3, -1, -sg * .2]), c: [-1, 0, 0], len: .2 * (q.fang || 1), r: .04 * (q.fang || 1), curve: .4, tip: .15, col: q.fangC || '#1a1210', rough: .3 }); if (q.extra) q.extra(ctx, h, feet); } });
}
/* つちぐも（日本の 大グモの ようかい）：①おにの 角 ②トラの ような しま ③毛ぶかい 大きな 体 */
function tsuchigumoH(o) { const col = o.c || '#8a5a2a', pc = o.pc || '#2a1608';
  return spiderH(o, { col, size: 1.15, abd: 1.1, eye: o.eye || '#ffe14d', paint: h => [{ c: pc, fn: (x, y, z) => x < -.02 ? sstep(.3, .7, Math.sin(x * 20)) : 0, k: .85 }],
    extra: ({ ex }, h) => { for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [[.42, h + .2, sg * .14], [.5, h + .46, sg * .2], [.66, h + .64, sg * .22]], r0: .05, r1: .012, col: o.acc || '#f0e0b0' }); } }); }
/* ジャバ・フォフィ（コンゴの 大グモ）：①とても 長い 足 ②大きな おなかと もよう ③赤く 光る 目 */
function jbafofiH(o) { const col = o.c || '#6a3a20';
  return spiderH(o, { col, size: 1.3, ll: 1.2, abd: 1.15, h: .7, eye: o.eye || '#ff3a2a', paint: h => [{ c: o.mark || '#e8a040', p: [-.5, h + .46, 0], r: .2, f: .5, k: .9 }, { c: o.legC || '#2a1608', fn: (x, y, z) => Math.abs(z) > .5 ? sstep(.3, .6, Math.sin((Math.abs(z) + y) * 16)) * .7 : 0, k: .7 }] }); }
/* キャメルスパイダー（さばくの 大きな ヒヨケムシ）：①前に つき出た 大きな あご ②すな色の 体と しま ③すばやい 長い 足 */
function camelspiderH(o) { const col = o.c || '#d8b070', pc = o.pc || '#8a5a2a';
  return spiderH(o, { col, size: 1.1, ll: 1.1, legs: 5, fur: .024, eyes2: 1, eye: o.eye || '#1a1210', eyeGlow: 0, fang: 0, paint: h => [{ c: pc, fn: (x, y, z) => x < -.02 && Math.abs(z) < .45 ? sstep(.3, .7, Math.sin(x * 26)) : 0, k: .7 }],
    prims: h => [c([.5, h - .02, .1], [.92, h - .08, .08], .13, .06, { m: 1, k: .05 })],
    extra: ({ ex }, h) => { for (const sg of [1, -1]) ex.push({ t: 'claw', p: [.9, h - .06, sg * .08], d: norm([1, -.3, -sg * .3]), c: [0, -1, 0], len: .2, r: .05, curve: .4, tip: .15, col: '#3a1a10', rough: .3 }); } }); }
/* ムノチュワ（インドの 光る 虫の ような なぞの もの）：①かたい 黒い から ②赤と みどりの 光 ③6本の 足 */
function muhnochwaH(o) { const col = o.c || '#2a2a34';
  return spiderH(o, { col, size: .9, legs: 3, fur: 0, h: .9, eye: o.g1 || '#ff6a4a', mat: { bump: .2, rough: .25, coat: .9, metal: .5 }, fang: 0,
    extra: ({ ex }, h) => { ex.push({ t: 'lamp', p: [.64, h, 0], col: o.g1 || '#ff6a4a', r: .07 }, { t: 'lamp', p: [-.8, h + .1, 0], col: o.g2 || '#6aff8a', r: .09 }, { t: 'sparks', p: [-.6, h, 0], col: o.g1 || '#ff6a4a' }); for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [[.56, h + .16, sg * .1], [.8, h + .46, sg * .2], [1.1, h + .5, sg * .3]], r0: .016, r1: .006, col: '#8a8a98' }); } }); }

/* ---------- やわらかい もの・その ほか ---------- */
/* クラーケン（北の 海の 大ダコ）：①丸い 大きな 頭 ②うねる 8本の うで ③金色の 大きな 目 */
function krakenH(o) { const col = o.c || '#c8403a', P = [e([0, 1.0, 0], [.5, .62, .5], { k: .16 }), e([-.12, 1.42, 0], [.4, .4, .4], { k: .14 }), e([.1, .56, 0], [.46, .3, .46], { k: .14 })];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .3, cx = Math.cos(a), cz = Math.sin(a), w = i % 2 ? 1 : -1;
    P.push(...chain([[.1 + cx * .3, .46, cz * .3], [.1 + cx * .7, .2, cz * .7], [.1 + cx * 1.1, .1, cz * 1.1], [.1 + cx * 1.4, .22 + w * .1, cz * 1.4 + w * cx * .2], [.1 + cx * 1.5, .5 + w * .12, cz * 1.5 + w * cx * .36], [.1 + cx * 1.36, .66 + w * .1, cz * 1.36 + w * cx * .42]], [.15, .13, .1, .075, .05, .028], .06)); }
  return sdfH(o, { size: 1.05, col, colD: shade(col, .7), bel: o.l || '#f4c8b8', prims: P, b0: .2, b1: .7, mat: { pat: 'dapple', pc: shade(col, .65), ps: .6, pk: .5, bump: .25, rough: .3, coat: .8 }, paint: [{ c: '#f8d8cc', under: 1, n0: .2, n1: .8, k: .8 }],
    eyes: [{ p: [.36, .92, .36], r: .13, dir: [1, .05, .9], eye: '#ffe14d', pr: .5, glow: .5, rim: '#3a0a08', openU: .7, tilt: .2 }], top: [-.12, 1.82, 0], R: .4, hp: [0, 1.0, 0], snout: [.5, .8, 0] }); }
/* うみぼうず：①海から 出た まっ黒で 丸い 大きな 頭 ②ぎょろりと 光る 目 ③ふり上げた 2本の うで */
function umibozuH(o) { const col = o.c || '#16161e';
  const P = [e([0, 1.0, 0], [.72, .86, .7], { k: .2 }), e([0, .36, 0], [.9, .5, .86], { k: .2 }), ...[1, -1].flatMap(sg => chain([[-.1, .6, sg * .8], [.2, .9, sg * 1.16], [.5, 1.4, sg * 1.2], [.66, 1.8, sg * 1.02]], [.2, .17, .13, .1], .08)), ...[1, -1].map(sg => e([.7, 1.9, sg * 1.0], [.16, .14, .16], { k: .06 }))];
  return sdfH(o, { size: 1.1, col, colD: '#0a0a10', bel: '#2e2e3e', prims: P, b0: .2, b1: 1.2, mat: { bump: .1, rough: .2, coat: .9 }, topA: 0,
    eyes: [{ p: [.52, 1.2, .3], r: .17, dir: [1, 0, .5], eye: o.eye || '#fff8c0', pr: .3, sclera: '#fffbe0', glow: 1.2, rim: '#000000', openU: .95, openL: .95, tilt: 0 }], top: [0, 1.86, 0], R: .6, hp: [0, 1.1, 0], snout: [.72, 1.0, 0], water: .34 }); }
/* グロブスター（はまに 打ち上げられた なぞの かたまり）：①白い 毛の ような せんい ②ぶよぶよの かたまり ③小さな 目 */
function globsterH(o) { const col = o.c || '#efe1d2';
  const P = [e([0, .34, 0], [.9, .34, .6], { k: .2 }), e([.4, .4, .2], [.44, .3, .36], { k: .2 }), e([-.5, .36, -.16], [.5, .28, .4], { k: .2 }), e([-.1, .5, .1], [.4, .26, .34], { k: .2 }), ...chain([[-.9, .26, .1], [-1.2, .16, .3], [-1.4, .1, .56]], [.16, .11, .06], .08), ...chain([[.7, .26, -.3], [1.0, .14, -.5]], [.14, .07], .08)];
  return sdfH(o, { col, colD: '#d8c4b0', bel: '#fff8f0', prims: P, fur: .1, furQ: { gravity: .06, comb: .3, layers: 6 }, b0: .1, b1: .5,
    eyes: [{ p: [.74, .5, .2], r: .05, dir: [1, .1, .6], eye: '#20242c', pr: .7, sclera: '#3a3a40', glow: 0, rim: '#2a2420' }], top: [-.1, .76, 0], R: .34, hp: [.4, .4, 0], snout: [.86, .4, 0] }); }
/* ケサランパサラン：①まっ白で ふわふわの 毛玉 ②小さな 黒い 目 ③ふわふわ うく */
function kesaranH(o) { const col = o.c || '#ffffff';
  return sdfH(o, { col, colD: '#e8eef8', bel: '#ffffff', prims: [e([0, .9, 0], [.5, .5, .5], { k: .1 })], fur: .22, furQ: { gravity: 0, comb: 0, layers: 8, under: .9, flow: () => [0, 0, 0] }, b0: .4, b1: 1.4, topA: .1,
    eyes: [{ p: [.42, .96, .17], r: .055, dir: [1, 0, .3], eye: '#20242c', pr: .8, sclera: '#20242c', glow: 0, rim: '#20242c', openU: 1, openL: 1 }], top: [0, 1.42, 0], R: .5, hp: [0, .9, 0], snout: [.5, .9, 0], anim: { bob: .08 } }); }
/* フレズノ・ナイトクローラー：①足だけが 歩いて いるような 体 ②うでが ない ③まっ白で 小さな 頭 */
function fresnoH(o) { const col = o.c || '#f6f6f0';
  const P = [e([0, 1.56, 0], [.2, .22, .2], { k: .1 }), e([0, 1.34, 0], [.19, .2, .2], { k: .1 }), ...[1, -1].flatMap(sg => chain([[0, 1.24, sg * .1], [.06 * sg, .8, sg * .15], [-.04 * sg, .4, sg * .17], [.02, .05, sg * .18]], [.13, .1, .085, .07], .06)), ...[1, -1].map(sg => e([.08, .04, sg * .18], [.13, .05, .08], { k: .04 }))];
  return sdfH(o, { col, colD: '#dcdcd4', bel: '#ffffff', prims: P, b0: .2, b1: 1.2, mat: { bump: .12, rough: .5, coat: .3 }, topA: .15,
    eyes: [{ p: [.16, 1.6, .08], r: .034, dir: [1, 0, .3], eye: '#101014', pr: .9, sclera: '#101014', glow: 0, rim: '#101014', openU: 1, openL: 1 }], top: [0, 1.8, 0], R: .2, hp: [0, 1.56, 0], snout: [.22, 1.54, 0], neck: [0, 1.3, 0], neckR: .2 }); }
/* ヤテベオ（人を つかまえる 木）：①うねる つるの うで ②みきの 大きな 口と きば ③地面を はう 根 */
function yateveoH(o) { const col = o.c || '#3a8a4a', P = [e([0, .5, 0], [.4, .56, .4], { k: .16 }), e([0, 1.0, 0], [.3, .3, .3], { k: .14 }), e([.26, .62, 0], [.2, .22, .26], { sub: 1, k: .06 })];
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .4, cx = Math.cos(a), cz = Math.sin(a), w = i % 2 ? 1 : -1, hgt = 1.9 + w * .2;
    P.push(...chain([[cx * .16, 1.1, cz * .16], [cx * .4, 1.5, cz * .4], [cx * .56, hgt, cz * .56], [cx * .5 + w * cz * .2, hgt + .4, cz * .5 - w * cx * .2], [cx * .3 + w * cz * .34, hgt + .56, cz * .3 - w * cx * .34]], [.12, .1, .075, .05, .024], .05)); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; P.push(...chain([[Math.cos(a) * .3, .12, Math.sin(a) * .3], [Math.cos(a) * .7, .06, Math.sin(a) * .7], [Math.cos(a) * 1.0, .03, Math.sin(a) * 1.0]], [.12, .08, .04], .06)); }
  return sdfH(o, { col, colD: shade(col, .6), bel: '#b8d878', prims: P, b0: .2, b1: 1.6, mat: { pat: 'bands', pc: shade(col, .65), ps: 1.6, pk: .5, bump: .5, rough: .6, coat: .2 }, paint: [{ c: '#5a1a2a', p: [.3, .62, 0], r: .26, f: .4, k: 1 }],
    eyes: [{ p: [.24, 1.06, .14], r: .07, dir: [1, 0, .4], eye: '#ffe14d', glow: .8, rim: '#0a2a10', openU: .66, tilt: .3 }], top: [0, 1.34, 0], R: .3, hp: [0, 1.0, 0], snout: [.4, .7, 0],
    extra: ({ ex }) => { for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 2.0; ex.push({ t: 'claw', p: [.34 + Math.cos(a) * .06, .62 + (i % 2 ? .18 : -.18), Math.sin(a) * .2], d: [0, i % 2 ? -1 : 1, 0], c: [1, 0, 0], len: .12, r: .03, curve: .1, tip: .2, col: '#fffaf0', rough: .3 }); } } }); }
/* ジャイアント・ペンギン：①まっすぐ 立った 大きな 体 ②黒い せなかと 白い おなか ③黄色い かざり・ひれの つばさ */
function penguinH(o) { const col = o.c || '#20242e', wh = '#f8f8f4';
  return birdHQ(o, { size: 1.25, col, bel: wh, gold: '#e8a030', beakC: '#e87a30', R: .2, hc: [.14, 1.66, .03], hrot: [.5, -.02, .04], glow: .15, eye: '#3a2a20', openU: .8, tilt: .04, underK: .2, fl: .02,
    NK: [[.1, 1.56, 0, .19], [.07, 1.44, 0, .25], [.04, 1.3, 0, .31], [.02, 1.14, 0, .36]], frN: 6,
    body: [e([0, .8, 0], [.4, .62, .4], { k: .16 }), e([.04, .46, 0], [.4, .38, .4], { k: .16 }), e([0, .98, .4], [.1, .4, .06], { m: 1, k: .06 }), e([-.3, .2, 0], [.2, .08, .16], { k: .06 })],
    back: [-.3, 1.2, 0], beak: [c([.6, .0, 0], [1.6, -.12, 0], .3, .06, { k: .05 }), c([.6, -.24, 0], [1.4, -.22, 0], .2, .05, { k: .04 }), e([1.0, -.15, 0], [.5, .024, .24], { sub: 1, k: .02 })],
    legs: [1, -1].map(sg => ({ A: [.04, .22, sg * .17], B: [.1, .04, sg * .19], r: .05, sg, col: '#e8a030', talon: '#3a2a1a' })),
    paint: ({ hw, R }) => [{ c: wh, fn: (x, y, z) => x > .12 && y < 1.36 ? sstep(.12, .22, x) : 0, k: 1 }, ...[1, -1].map(sg => ({ c: '#ffc928', p: hw([-.2, -.1, sg * .8]), r: R * .5, f: .5, k: .9 })), { c: '#ffd45a', fn: (x, y, z) => x > .1 && y > 1.2 && y < 1.4 ? .6 : 0, k: .6 }],
    snout: [1.6, -.12, 0], anchors: { h: 2.4 } }); }
/* ジャイアントモア：①高く のびた 首 ②太く 長い 足 ③つばさの ない ずんぐりした 体 */
function moaH(o) { const col = o.c || '#7a5a3a';
  return birdOf(o, { col, bel: o.l || '#a8865a', beak: 'crow', beakC: '#8a7a5a', neckL: 1.9, lift: .6, thick: 1.3, wing: 0, legC: '#8a7a5a', legR: 2.2, fan: 0, st: { size: 1.0, eye: '#3a2a20', glow: .1, fl: .07, brow: .7 } }); }
/* のぶすま（ムササビの ようかい）：①手足の 間の まく ②ふさふさの 大きな しっぽ ③大きな 黒い 目 */
function nobusumaH(o) { const col = o.c || '#8a7a6a';
  return flyerH(o, { size: 1.0, col, bel: o.l || '#e8dcc8', H: headCat({}), R: .3, thick: 1.3, hc: [.74, 1.86, .02], fur: .06, wc: '#a89a88', wing: { span: 1.7, dih: .1, rz: -.2 }, eyeQ: { eye: '#2a1a0a', glow: .1, k: 1.3, sclera: '#3a2a1a' },
    body: ({ hy }) => chain([[-.6, hy - .1, 0], [-1.0, hy - .04, 0], [-1.4, hy + .1, 0]], [.16, .2, .12], .08) }); }
Object.assign(LG, { tsuchi: tsuchiH, worm: wormH, minhocao: minhocaoH, conrit: conritH, mbielu: mbieluH, kasairex: kasairexH, ngoubou: ngoubouH, ndendeki: ndendekiH, tsuchigumo: tsuchigumoH, jbafofi: jbafofiH, camelspider: camelspiderH, muhnochwa: muhnochwaH, kraken: krakenH, umibozu: umibozuH, globster: globsterH, kesaran: kesaranH, fresno: fresnoH, yateveo: yateveoH, penguin: penguinH, moa: moaH, nobusuma: nobusumaH });

/* =====================================================================
   2本足の けもの人・おに（共通）：類人猿の 体（apeH＝毛・ポーズ・手足）に、べつの 頭・角・つばさ・しっぽを つける
   ===================================================================== */
const POSE7 = { fwd: 'walk', down: 'hunch', up: 'up', hold: 'think', hips: 'hips', wide: 'stand', kimono: 'stand' };
const TAIL7 = { fork: 'whip', short: 'tuft', bushy: 'bushy', long: 'long', thick: 'thick' };
function manOf(o, q) {
  const col = q.col || o.c || '#7a6a5a', skin = o.fur === 0 || o.tex === 'skin' || o.smooth;
  const o2 = Object.assign({}, o, { f: col, d: q.d || shade(col, .62), face: q.face || o.face || shade(col, 1.15), pose: q.pose || POSE7[o.pose] || 'stand', hair: o.hair ? (o.hairCol || '#2a2420') : undefined, tail: TAIL7[o.tail], paint: undefined,
    bl: (o.bulky ? 1.15 : 1) * (o.th || 1), armR: o.bulky ? 1.12 : undefined, gaunt: o.th && o.th < .86 ? 1 : undefined, fl: skin ? .012 : o.fl, chest: o.chestC, belly: typeof o.belly === 'number' ? o.belly : undefined }, q.o || {});
  if (q.H) o2.headFn = () => Object.assign({ nose: [1.2, -.2, 0], mouth: [1.2, -.58, 0], chin: [1.0, -.86, 0] }, q.H());
  const S = apeH(o2); if (q.post) q.post(S, o2); return S;
}
const batWings = (S, o, span = 2.2, q = {}) => { const n = S.anchors.neck; S.extras.push(Object.assign({ t: 'wing', kind: 'bat', root: [n[0] - .2, n[1] - .12, .22], span, col: o.wc || '#5a4a4a', col2: o.wc2, m: 1, dih: o.dih ?? .5, rz: -.4 }, q)); };
/* グレイ（うちゅう人）の 頭：大きく ふくらんだ 頭・小さな あご・大きな 目 */
function headGrey(o = {}) {
  const P = [e([-.1, .3, 0], [1.05, 1.1, 1.0], { k: .2 }), e([.3, -.5, 0], [.56, .5, .52], { k: .24 }), e([.78, -.34, 0], [.1, .06, .08], { k: .04 }), c([.84, -.66, 0], [.66, -.68, .2], .02, .018, { m: 1, sub: 1, k: .02 }),
    ...(o.ears ? [e([-.1, .2, 1.1], [.12, .5 * o.ears, .42 * o.ears], { m: 1, k: .06 })] : [])];
  const ey = [.66, .0, .42]; P.push(e([ey[0] + .06, ey[1], ey[2] + .03], [.3, .3, .3], { m: 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: o.eyeR ?? .3, top: [-.1, 1.42, 0], snout: [.9, -.4, 0], nose: [.86, -.34, 0], mouth: [.86, -.66, 0], chin: [.6, -.96, 0], ear: [-.1, .3, 1.2] };
}
/* ヴァン・メーターの なぞの けもの：①コウモリの 頭 ②ひたいの 光る 角 ③コウモリの つばさ */
function vanmeterH(o) { return manOf(o, { H: () => headBat({ ear: 1.2 }), pose: 'hunch', o: { gaunt: 1, fl: .025, hs: 1.2 }, post: (S) => { batWings(S, o, 2.2); S.extras.push({ t: 'lamp', p: add(S.anchors.top, [.16, -.06, 0]), col: o.lamp || '#fff2a0', r: .09 }); } }); }
/* バットスカッチ：①コウモリの 頭と 大きな 耳 ②むらさきの 毛ぶかい 体 ③コウモリの つばさ */
function batsquatchH(o) { return manOf(o, { H: () => headBat({ ear: 1.1 }), pose: 'hips', post: (S) => batWings(S, o, 2.5) }); }
/* おにくま：①クマの 頭 ②立ち上がった 大きな 体 ③大きな 岩を もち上げる 力（LOOK の 追加パーツ） */
function onikumaH(o) { return manOf(o, { H: () => headSeal({ ear: 1.3, eyeR: .15 }), pose: 'up', o: { shag: 1, fangs: undefined, armR: 1.25 } }); }
/* ポープリック・モンスター：①ヒツジの 頭と まいた 角 ②白い もじゃもじゃの 毛 ③あごひげ */
function popelickH(o) { return manOf(o, { H: headGoat, pose: 'hips', o: { shag: 1, fl: .1, handsC: o.hands } }); }
/* デビルモンキー：①犬の ように 長い 口 ②ふさふさの 長い しっぽ ③大きな 足 */
function devilmonkeyH(o) { return manOf(o, { pose: 'walk', o: { mz: 1.5, cone: 0, brow: 1.2 } }); }
/* オラン・バティ：①コウモリの つばさ ②赤い はだ ③サルの ような 顔と 長い しっぽ */
function orangbatiH(o) { return manOf(o, { pose: 'stand', o: { cone: 0, mz: 1.1, fl: .012 }, post: (S) => batWings(S, o, 2.3) }); }
/* ニッタエウォ：①小さな 体 ②長い かぎづめ ③ぼさぼさの かみ */
function nittaewoH(o) { return manOf(o, { pose: 'up', o: { cone: 0, brow: .5, mz: .86, small: 1, k: 1.15 } }); }
/* レーシー（ロシアの 森の 主）：①木の かわの ような 体 ②シカの 角 ③長い ひげと こけ */
function leshyH(o) { return manOf(o, { pose: 'hips', o: { cone: 0, brow: 1.1, fl: .04, horn: 'stag', hornCol: o.antlers || '#6a5030', hornS: 1.4, moss: '#5a8a3a', leaves: 1 } }); }
/* モスマン：①赤く 光る 大きな 目 ②大きな つばさ ③首の ない 黒い 毛の 体 */
function mothH(o) { return manOf(o, { pose: 'stand', o: { cone: 0, brow: 0, mz: .6, hs: .86, eye: '#ff2a2a', glow: 1.4, eyeR: .06, fl: .07, smile: 0 }, post: (S) => { const n = S.anchors.neck; S.extras.push({ t: 'wing', kind: 'feather', root: [n[0] - .2, n[1] - .1, .22], span: 2.6, col: o.wc || '#4a4650', col2: o.wc2 || '#8a8690', m: 1, dih: .45, rz: -.34 });
    for (const sg of [1, -1]) S.extras.push({ t: 'horn', pts: [add(S.anchors.top, [.1, -.06, sg * .1]), add(S.anchors.top, [.24, .3, sg * .22]), add(S.anchors.top, [.5, .44, sg * .3])], r0: .016, r1: .008, col: '#2a2630' }); } }); }
/* おに・らいじん・ふうじん・なまはげ（共通）：①角 ②きば ③こしぬの・ぼさぼさの かみ */
const oniOf = (o, q = {}) => manOf(o, Object.assign({ pose: 'hips' }, q, { o: Object.assign({ cone: 0, brow: 1.4, mz: 1.0, fl: .012, tusks: 1, bl: 1.15, armR: 1.15 }, q.o || {}) }));
function oniH(o) { return oniOf(o, { pose: 'up' }); }
function raijinH(o) { return oniOf(o, { pose: 'up' }); }
function fujinH(o) { return oniOf(o, { pose: 'up' }); }
/* なまはげ：①赤い おにの めん ②わらの みの ③ほうちょうと おけ（LOOK の 追加パーツ） */
function namahageH(o) { return oniOf(o, { col: '#d8c080', d: '#a88a48', face: o.c || '#c8302a', pose: 'up', o: { fl: .14, shag: 1, handsC: o.c || '#c8302a', headC: o.c || '#c8302a', loin: undefined } }); }
/* ばけだぬき：①目の まわりの 黒い もよう ②大きな おなか ③すげがさと ふさふさの しっぽ */
function tanukiH(o) { return manOf(o, { H: () => headSeal({ ear: 1.3, eyeR: .18 }), pose: 'hips', o: { belly: 1.3, tail: 'bushy', fangs: undefined, paint: undefined },
  post: (S) => { S.extras.push({ t: 'hat', p: add(S.anchors.top, [0, -.04, 0]), r: .34, col: o.hat || '#d8c080', kind: 'kasa' }); } }); }
/* オウルマン：①フクロウの 丸い 顔と 赤く 光る 目 ②耳の ような 羽 ③はい色の つばさと かぎづめ */
function owlmanH(o) { const col = o.c || '#6a6a70';
  return birdHQ(o, { size: 1.25, col, bel: o.l || '#b8b8b0', gold: o.feetC || '#e8c040', beakC: o.beak || '#d8b040', R: .27, hc: [.12, 1.72, .03], hrot: [.5, -.02, .04], glow: 1.1, eye: o.eye || '#ff3a2a', openU: .92, tilt: .1, sclera: '#ffb0a0', rim: '#1a1010', brow: 1.3, browTilt: 1.6, fl: .04,
    NK: [[.08, 1.6, 0, .2], [.06, 1.48, 0, .26], [.03, 1.34, 0, .32], [.02, 1.18, 0, .36]], frN: 7,
    body: [e([0, .86, 0], [.38, .6, .38], { k: .16 }), e([.04, .5, 0], [.34, .34, .34], { k: .16 })], chest: [[.2, 1.2, 0, .32], [.2, .98, 0, .36], [.16, .76, 0, .36]], back: [-.3, 1.3, 0],
    beak: [c([.86, -.1, 0], [1.14, -.34, 0], .16, .04, { k: .04 })],
    wing: { root: [-.1, 1.36, .3], span: 2.0, col: o.wc || '#5a5a60', col2: o.wc2 || '#b8b8b0', dih: .5, rz: -.3 },
    legs: [1, -1].map(sg => ({ A: [.02, .3, sg * .17], B: [.08, .04, sg * .2], r: .05, sg, col: o.feetC || '#e8c040', talon: '#2a2a2a' })),
    paint: ({ hw, R }) => [...[1, -1].map(sg => ({ c: o.face || '#d8d0c0', p: hw([.6, .15, sg * .46]), r: R * .56, f: .5, k: .85 }))], snout: [1.14, -.34, 0], anchors: { h: 2.5 },
    extra: ({ ex, hw, Fh, R }) => { for (const sg of [1, -1]) ex.push({ t: 'claw', p: hw([-.1, .8, sg * .6]), d: dirW(Fh, [-.3, 1, sg * .5]), c: dirW(Fh, [-1, 0, 0]), len: R * .8, r: R * .14, curve: .2, tip: .2, col: o.tuftCol || shade(col, .7), rough: .7 }); } }); }
Object.assign(LG, { vanmeter: vanmeterH, batsquatch: batsquatchH, onikuma: onikumaH, popelick: popelickH, devilmonkey: devilmonkeyH, orangbati: orangbatiH, nittaewo: nittaewoH, leshy: leshyH, moth: mothH, oni: oniH, raijin: raijinH, fujin: fujinH, namahage: namahageH, tanuki: tanukiH, owlman: owlmanH });

/* =====================================================================
   人がたの 体（共通）：細い 手足の 人・きものの ようかい・けもの人。q.robe＝きもの（すそまで）、q.fur＝毛、q.digi＝けものの 足
   ===================================================================== */
/* 人・子どもの 丸い 頭：小さな はな・口・耳（eye1＝ひとつ目、long＝長い 頭、noseL＝長い はな） */
function headRound(o = {}) {
  const lg = o.long || 1, P = [e([0, .06 + (lg - 1) * .5, 0], [.96, 1.0 * lg, .92], { k: .2 }), e([.28, -.42, 0], [.6, .5, .62], { k: .24 }), ...(o.nose === 0 ? [] : [e([.94, -.12, 0], [.1 * (o.nose || 1), .1, .1], { k: .06 })]), ...(o.noseL ? [c([.9, -.1, 0], [.9 + o.noseL, -.04, 0], .14, .11, { k: .05 })] : []),
    ...(o.mouth === 0 ? [] : [c([.86, -.5, 0], [.7, -.48, .26], .022, .02, { m: 1, sub: 1, k: .02 })]), ...(o.ear === 0 ? [] : [e([-.04, -.06, .94], [.12, .2 * (o.ear || 1), .08 + .1 * ((o.ear || 1) - 1)], { m: 1, k: .05 })])];
  const er = .22 * (o.eyeR || 1) * (o.eye1 ? 1.6 : 1), ey = o.eye1 ? [.86, .1, 0] : [.72, .04, .36];
  if (o.eyes !== 0) P.push(e([ey[0] + .05, ey[1], ey[2]], [er * 1.1, er * 1.1, er * 1.1], { m: o.eye1 ? 0 : 1, sub: 1, k: .05 }));
  return { prims: P, eye: ey, eyeR: er, top: [0, 1.06 + (lg - 1) * 1.5, 0], snout: [1.0, -.2, 0], nose: [.96, -.12, 0], ear: [-.04, 0, .98], eye1: o.eye1, noEyes: o.eyes === 0 };
}
const hairOf = (g, Fh, R, col, style, extraW = []) => { const P0 = [e([-.14, .3, 0], [1.02, .9, 1.04], { k: .1 })];
  if (style === 'bob' || style === 'long' || style === 'wild') P0.push(e([-.3, -.3, 0], [.86, .8, 1.06], { k: .1 }));
  P0.push(e([1.0, -.25, 0], [.86, 1.0, .9], { sub: 1, k: .1 }));
  const P = [...place(P0, Fh), ...extraW];
  g.push({ hq: 1, prims: P, zones: [zoneOf(P, .03, .03)], furZones: [zoneOf(P, .04, .06)], furRes: .7, mat: { kind: 'fur', col, belly: shade(col, 1.5), b0: -.2, b1: 3 }, fur: { len: style === 'wild' ? .12 : .03, layers: 6, gravity: .05, comb: .5, under: .7, flow: () => [-.3, -1, 0] } }); };
const beardOf = (g, Fh, col, L = 1) => { const P = place([c([.74, -.6, 0], [.7, -.7 - .7 * L, 0], .36, .1, { k: .1 })], Fh); g.push({ hq: 1, prims: P, zones: [zoneOf(P, .03, .03)], furZones: [zoneOf(P, .04, .06)], furRes: .7, mat: { kind: 'fur', col, belly: shade(col, 1.2), b0: -.2, b1: 3 }, fur: { len: .06, layers: 6, gravity: .08, comb: .5, under: .7, flow: () => [.1, -1, 0] } }); };
function figH(o, q) {
  const s = (o.k || 1) * (o.small ? .62 : 1) * (o.big ? 1.2 : 1) * (q.size || 1), ht = q.ht || o.ht || 1, th = q.th || o.th || 1, al = q.al || o.al || 1, col = q.col, bel = q.bel || shade(col, 1.2);
  const hipY = q.hipYabs ?? (q.robe ? .86 : .92) * ht, shY = q.shYabs ?? hipY + .56 * ht, R = q.Rabs ?? .25 * (q.hs || o.hs || 1), sw = .23 * th + .03, ex = [], eyes = [], lean = q.lean || 0, X = y => (y - hipY) * lean;
  const hc = q.hc || [X(shY) + .03, shY + .16 + R * .86 + (q.neckL || 0), 0], hr = q.hrot || [.4, -.04, 0], Fh = FR(hc, rot(o.turn ?? hr[0], hr[1], hr[2]), R), hw = p => toW(Fh, p), H = q.H(), headW = place(H.prims, Fh);
  const T = [e([X(hipY + .4 * ht), hipY + .4 * ht, 0], [.17 * th, .24 * ht, .24 * th], { k: .14 }), e([X(hipY + .14 * ht) + .01, hipY + .14 * ht, 0], [.15 * th * (q.belly || 1), .2 * ht, .2 * th * (q.belly || 1)], { k: .14 }), e([0, hipY, 0], [.15 * th, .13, .2 * th], { k: .12 })];
  const neck = q.neckPts ? chain(q.neckPts, q.neckPts.map(() => .07 * th), .05) : [c([X(shY), shY + .02, 0], hw([-.2, -.7, 0]), .085 * th, .075 * th, { k: .08 })];
  const ARM = { down: [[-.02, -.3, .07], [.06, -.58, .07]], fwd: [[.2, -.2, .04], [.52, -.12, 0]], up: [[.06, .26, .12], [.04, .56, .06]], hips: [[-.04, -.26, .2], [.1, -.5, .03]], wide: [[0, -.06, .3], [0, -.12, .58]], hold: [[.1, -.28, .06], [.34, -.2, -.1]], kimono: [[.06, -.28, .06], [.26, -.42, -.18]] }[q.pose || 'down'];
  const arms = [1, -1].map(sg => { const S = [X(shY), shY - .02, sg * sw]; return { S, El: [S[0] + ARM[0][0] * al, S[1] + ARM[0][1] * al, sg * (sw + ARM[0][2] * al)], Wr: [S[0] + ARM[1][0] * al, S[1] + ARM[1][1] * al, sg * (sw + ARM[1][2] * al)], sg }; });
  if (q.handAt) { const a = arms[0]; a.Wr = add(q.handAt, [-.04, .02, 0]); a.El = [(a.S[0] + a.Wr[0]) / 2 - .08, (a.S[1] + a.Wr[1]) / 2 - .06, (a.S[2] + a.Wr[2]) / 2 + .08]; }
  const skinP = [...neck], clothP = [], ar = .075 * th * (q.armR || 1);
  if (!q.noarms) for (const a of arms) { const d = norm(sub(a.Wr, a.El)), hand = e(add(a.Wr, mul(d, .05)), [.07, .075, .055].map(v => v * (q.handS || 1)), { k: .04 }); a.hand = add(a.Wr, mul(d, .1));
    if (q.robe) { clothP.push(...chain([a.S, a.El, a.Wr], [ar * 1.3, ar * 1.5, ar * 1.7], .05), e([(a.El[0] + a.Wr[0]) / 2, (a.El[1] + a.Wr[1]) / 2 - .13 * (q.sleeveL || 1), (a.El[2] + a.Wr[2]) / 2], [.13, .17 * (q.sleeveL || 1), .05], { k: .06 })); skinP.push(hand); } else skinP.push(...chain([a.S, a.El, a.Wr], [ar, ar * .82, ar * .66], .05), hand); }
  if (q.robe) clothP.push(...T, c([X(shY), shY, 0], [0, .05, 0], .23 * th, .36 * th * (q.robeW || 1), { k: .1 }), e([X(shY), shY - .04, 0], [.16 * th, .1, .3 * th], { k: .1 }));
  else { skinP.push(...T); if (!q.nolegs) for (const sg of [1, -1]) { const lr = .095 * th * (q.legR || 1), hp = [0, hipY - .04, sg * .11 * th];
      if (q.digi) skinP.push(...chain([hp, [.16, hipY * .56, sg * .13], [-.1, hipY * .27, sg * .13], [.04, .07, sg * .13]], [lr, lr * .85, lr * .6, lr * .5], .05), e([.1, .045, sg * .13], [.12, .05, .07], { k: .04 }));
      else skinP.push(...chain([hp, [.05, hipY * .5, sg * .12], [0, .09, sg * .12]], [lr, lr * .8, lr * .6], .05), e([.08, .045, sg * .12], [.14 * (q.foot || 1), .05, .075], { k: .04 })); } }
  if (q.body) skinP.push(...q.body({ hipY, shY, th, ht, X, hc, R }));
  const B = [...place(skinP, W0), ...headW], paint = [...(q.paint ? q.paint({ hw, R, H, hipY, shY }) : [])];
  const g0 = { hq: 1, prims: B, zones: [zoneOf(B, .026, .04), zoneOf(headW, Math.max(.0115, R * .05), .03)], mat: Object.assign({ kind: q.fur ? 'fur' : 'skin', col, belly: bel, b0: -.1, b1: .45, paint }, q.fur ? {} : { bump: .12, rough: .55, coat: .2 }, q.mat || {}) };
  if (q.fur) Object.assign(g0, { furZones: [zoneOf(B, .045, .05)], furRes: .7, fur: { len: q.fur, layers: 6, gravity: .03, comb: .5, under: .6, flow: () => [-.2, -1, 0] } });
  const g = [g0];
  if (q.robe) { const C = place(clothP, W0), rc = q.robe, cp = []; if (q.obi) cp.push({ c: q.obi, fn: (x, y, z) => y > hipY + .1 && y < hipY + .27 ? 1 : 0, k: 1 });
    if (q.collar) cp.push({ c: q.collar, fn: (x, y, z) => { const t = (y - (shY - .36)) * .44; return x > .02 && y > shY - .36 && Math.abs(z) < t + .014 && Math.abs(z) > t - .04 ? 1 : 0; }, k: 1 });
    g.push({ hq: 1, prims: C, zones: [zoneOf(C, .028, .04)], mat: Object.assign({ kind: 'skin', col: rc, belly: q.robe2 || shade(rc, .8), b0: 0, b1: .6, bump: .2, rough: .92, coat: 0, uvS: 2, paint: cp }, o.robePat ? { pat: o.robePat, pc: o.robePc, ps: o.robePs || .5, pk: o.robePk || .7 } : {}, q.robeMat || {}) }); }
  if (!H.noEyes) { if (H.eye1) eyes.push({ hq: 1, p: hw(H.eye), r: H.eyeR * R, dir: dirW(Fh, [1, .03, 0]), iris: o.eye || '#c8a020', ir: 66, pr: .42, sclera: '#fffbe8', rim: '#3a2a10', glow: .3, halo: 2.2, lid: shade(col, .8), openU: .86, openL: .6, tilt: 0, blink: 0 });
    else eyesAt(eyes, Fh, H, R, Object.assign({ eye: o.eye || '#3a2a20', lid: shade(col, .8), glow: o.glow ? .9 : .15, side: .5, rim: '#2a2018', sclera: '#ffffff' }, q.eyeQ || {})); }
  const top = hw(H.top), ctx = { g, ex, eyes, B, hw, Fh, R, H, hc, hipY, shY, th, arms, top, X }; if (q.extra) q.extra(ctx);
  return { groups: g, eyes, extras: ex, lid: shade(col, .8), scale: s, anim: Object.assign({ sway: .02, core: 2, breathe: .012 }, q.float ? { bob: .08 } : {}, q.anim || {}),
    anchors: Object.assign({ top, topR: R * .9, neck: [X(shY), shY + .08, 0], neckR: .11 * th, neckAxis: [0, 1, 0], scarfTail: [.08, shY - .1, .12], back: [-.2 * th, shY - .2, 0], h: top[1] + .6, snout: hw(H.snout || [1, -.2, 0]), hp: hc, hs: 1, R, hand: q.noarms ? [.2, shY - .4, .3] : arms[0].hand, tail: [-.2, hipY, 0], shY, hipY, sz: sw }, q.anchors || {}) };
}
const hatOn = (ctx, col, kind, r = 1) => ctx.ex.push({ t: 'hat', p: add(ctx.top, [0, -.03, 0]), r: ctx.R * 1.25 * r, col, kind });
const robeQ = o => ({ robe: o.robe, robe2: o.robe2, obi: o.obi, collar: o.collar });
/* てんぐ：①まっ赤な 顔と 長い はな ②白い きもの・ときん（小さな ぼうし） ③黒い つばさと 白い ひげ */
function tenguH(o) { const col = o.c || '#c8402a';
  return figH(o, Object.assign(robeQ(o), { col, H: () => headRound({ noseL: 1.1, eyeR: .9 }), pose: 'hold', eyeQ: { eye: '#e8c040', glow: .4 },
    extra: (ctx) => { hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#f4f4f4', 'bob'); beardOf(ctx.g, ctx.Fh, o.beard || '#f4f4f4', .7); hatOn(ctx, o.hat || '#111', 'tokin'); ctx.ex.push({ t: 'wing', kind: 'feather', root: [-.16, ctx.shY - .1, .2], span: 1.8, col: o.wc || '#2a2a30', col2: o.wc2 || '#55555e', m: 1, dih: .5, rz: -.3 }); } })); }
/* 雪女：①まっ白な きもの ②長い 黒かみ ③氷の ような 青い 目 */
function yukionnaH(o) { const col = o.c || '#eaf4fb';
  return figH(o, Object.assign(robeQ(o), { col, H: () => headRound({ nose: .7 }), pose: 'kimono', sleeveL: 1.5, float: 1, eyeQ: { eye: o.eye || '#6ab0e8', glow: .5 },
    extra: (ctx) => { const { hc, shY, hipY } = ctx; hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#15151c', 'long', place(chain([[hc[0] - .2, hc[1] - .1, 0], [hc[0] - .3, shY - .2, 0], [hc[0] - .26, hipY + .1, 0], [hc[0] - .22, hipY - .2, 0]], [.2, .2, .16, .1], .08), W0)); } })); }
/* ざしきわらし：①おかっぱ頭 ②赤い きもの ③まり（LOOK の 追加パーツ） */
function zashikiH(o) { const col = o.c || '#f8e4d4';
  return figH(o, Object.assign(robeQ(o), { col, hs: 1.5, H: () => headRound({ nose: .6, eyeR: 1.25 }), pose: 'hold', eyeQ: { eye: '#3a2418' }, extra: (ctx) => hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#1a1418', 'bob') })); }
/* ひとつめこぞう：①顔の まん中の 大きな 1つの 目 ②すげがさ ③おぼうさんの きもの */
function hitotsumeH(o) { const col = o.c || '#f0d8c0';
  return figH(o, Object.assign(robeQ(o), { col, hs: 1.5, H: () => headRound({ eye1: 1, nose: 0 }), pose: 'hold', extra: (ctx) => { hatOn(ctx, o.hat || '#c9a85a', 'kasa', o.hatR || 1.3); ctx.ex.push({ t: 'tongue', p: ctx.hw([.9, -.56, 0]), len: .12, droop: 1, flat: 1 }); } })); }
/* のっぺらぼう：①目も はなも 口も ない 顔 ②きもの ③ゆった かみ */
function nopperaboH(o) { const col = o.c || '#f4e4d4';
  return figH(o, Object.assign(robeQ(o), { col, H: () => headRound({ eyes: 0, nose: 0, mouth: 0 }), pose: 'kimono', extra: (ctx) => { hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#1a1418', 'top', place([e([-.1, 1.12, 0], [.4, .3, .4], { k: .08 })], ctx.Fh)); } })); }
/* ろくろくび：①するすると のびる 長い 首 ②きもの ③ゆった かみ */
function rokurokubiH(o) { const col = o.c || '#f4e0d0', hc = [.56, 2.5, .2];
  return figH(o, Object.assign(robeQ(o), { col, H: () => headRound({ nose: .7 }), pose: 'kimono', hc, hrot: [.5, -.2, 0], neckPts: [[0, 1.42, 0], [-.1, 1.8, .02], [.1, 2.2, .14], [.4, 2.46, .2]], eyeQ: { eye: '#3a2418' },
    extra: (ctx) => { hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#1a1418', 'top', place([e([-.1, 1.12, 0], [.4, .3, .4], { k: .08 })], ctx.Fh)); } })); }
/* ぬらりひょん：①後ろに 長く のびた 頭 ②おちついた きもの ③つえ（LOOK の 追加パーツ） */
function nurarihyonH(o) { const col = o.c || '#d8c8b0';
  return figH(o, Object.assign(robeQ(o), { col, H: () => { const H = headRound({ eyeR: .7, ear: 1.3 }); H.prims.unshift(e([-.7, .5, 0], [1.0, .8, .86], { k: .3 })); H.top = [-.3, 1.2, 0]; return H; }, pose: 'kimono', eyeQ: { eye: '#3a2418', openU: .6, tilt: .2 } })); }
/* ドゥエンデ：①赤い とんがりぼうし ②白い 長い ひげ ③小さな 体と 大きな 耳 */
function duendeH(o) { const col = o.c || '#c49a72';
  return figH(o, Object.assign(robeQ(o), { col, hs: 1.3, H: () => headRound({ ear: 2.2, nose: 1.6 }), pose: 'hips', eyeQ: { eye: '#3a6a3a' }, extra: (ctx) => { beardOf(ctx.g, ctx.Fh, o.beard || '#f0f0f0', 1.2); hatOn(ctx, o.hat || '#c43b3b', 'kasa', o.hatR || 1.2); } })); }
/* からすてんぐ：①カラスの くちばし ②黒い 羽の 顔と つばさ ③白い きもの・ときん */
function karasutenguH(o) { const col = o.c || '#1e1e26';
  return figH(o, Object.assign(robeQ(o), { col, H: () => { const H = headRound({ nose: 0, mouth: 0, ear: 0, eyeR: .9 }); H.prims.push(c([.7, -.2, 0], [1.9, -.5, 0], .34, .05, { k: .06 }), c([.7, -.46, 0], [1.6, -.62, 0], .22, .04, { k: .05 })); return H; }, pose: 'hold', fur: .03, eyeQ: { eye: o.eye || '#ffd23f', glow: .6 },
    paint: ({ hw, R }) => [{ c: o.beak || '#2a2a30', p: hw([1.5, -.45, 0]), r: R * .9, f: .3, k: 1 }],
    extra: (ctx) => { hatOn(ctx, o.hat || '#111', 'tokin'); ctx.ex.push({ t: 'wing', kind: 'feather', root: [-.16, ctx.shY - .1, .2], span: 1.8, col: o.wc || '#16161c', col2: o.wc2 || '#3a3a4a', m: 1, dih: .5, rz: -.3 }); } })); }
/* ウェンディゴ：①シカの ほねの ような 顔と 大きな 角 ②ほねと 皮だけの 体 ③長い かぎづめ */
function wendigoH(o) { const col = o.c || '#d8d4c8';
  return figH(o, { col, H: headHorse, hs: 1.05, ht: 1.3, th: .72, al: 1.3, pose: 'fwd', digi: 1, lean: .12, armR: .8, legR: .8, eyeQ: { eye: o.eye || '#ff4a2a', glow: 1.2, side: 1.4, fwd: .6 }, mat: { bump: .4, rough: .7 },
    extra: (ctx) => { const { ex, hw, R, arms } = ctx; for (const sg of [1, -1]) { const b = hw([-.2, .7, sg * .36]), m = hw([-.4, 1.8, sg * .9]), t = hw([-.2, 3.0, sg * 1.3]), ac = o.antlers || '#e8e0d0'; ex.push({ t: 'horn', pts: [b, m, t], r0: R * .14, r1: R * .03, col: ac }, { t: 'horn', pts: [hw([-.3, 1.3, sg * .64]), hw([.5, 2.0, sg * .8])], r0: R * .09, r1: R * .02, col: ac }, { t: 'horn', pts: [m, hw([-1.1, 2.5, sg * 1.2])], r0: R * .09, r1: R * .02, col: ac }, { t: 'horn', pts: [hw([-.32, 2.4, sg * 1.1]), hw([.4, 2.9, sg * 1.2])], r0: R * .07, r1: R * .02, col: ac }); }
      for (const a of arms) for (let i = -1; i <= 1; i++) ex.push({ t: 'claw', p: add(a.hand, [0, 0, i * .03]), d: norm([.8, -.6, i * .2]), c: [0, -1, 0], len: .16, r: .016, curve: .3, tip: .2, col: '#3a3430', rough: .4 }); } }); }
/* ジャージー・デビル：①ウマの ような 長い 顔 ②コウモリの つばさ ③あくまの 角・ひづめ・先の とがった しっぽ */
function jerseyH(o) { const col = o.c || '#7a3a3a';
  return figH(o, { col, H: headHorse, th: .85, al: .8, pose: 'fwd', digi: 1, lean: .16, fur: .02, eyeQ: { eye: o.eye || '#ffe14d', glow: 1, side: 1.4, fwd: .6 },
    body: ({ hipY }) => chain([[-.1, hipY, 0], [-.4, hipY - .2, 0], [-.7, hipY - .16, .06], [-.96, hipY + .06, .1]], [.07, .05, .035, .02], .04),
    paint: () => [{ c: '#1a1210', fn: (x, y, z) => y < .075 ? 1 : 0, k: 1 }],
    extra: (ctx) => { const { ex, hw, R, shY, hipY } = ctx; for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([-.2, .74, sg * .3]), hw([-.5, 1.3, sg * .4]), hw([-.2, 1.8, sg * .34])], r0: R * .12, r1: R * .02, col: o.hornCol || '#2a1a1a' });
      ex.push({ t: 'wing', kind: 'bat', root: [-.1, shY - .1, .16], span: 2.1, col: o.wc || '#5a2a2a', m: 1, dih: .5, rz: -.4 }); arrowTip(ex, [-.98, hipY + .08, .1], [-.6, .6, .1], .16, col); } }); }
/* ドッグマン・ブレイロードの けもの：①オオカミの 頭 ②2本足で 立つ 毛ぶかい 体 ③けものの 足と ふさふさの しっぽ */
const wolfman = (o, q) => { const col = o.c || '#6a5a4a';
  return figH(o, Object.assign({ col, bel: o.l || shade(col, 1.3), H: () => headWolf({ jaw: .26 }), hs: 1.25, th: 1.2, al: 1.15, pose: 'fwd', digi: 1, lean: .14, fur: .05, armR: 1.2, legR: 1.25, eyeQ: { eye: o.eye || '#ffe14d', glow: .8 },
    body: ({ hipY }) => chain([[-.12, hipY + .02, 0], [-.44, hipY - .04, 0], [-.74, hipY - .2, 0], [-.94, hipY - .42, 0]], [.1, .13, .12, .06], .05),
    extra: (ctx) => { for (const a of ctx.arms) for (let i = -1; i <= 1; i++) ctx.ex.push({ t: 'claw', p: add(a.hand, [0, 0, i * .03]), d: norm([.8, -.6, i * .2]), c: [0, -1, 0], len: .1, r: .016, curve: .3, tip: .2, col: '#2a2420', rough: .4 }); } }, q)); };
function dogmanH(o) { return wolfman(o, {}); }
function brayroadH(o) { return wolfman(o, { pose: 'hold', th: 1.1 }); }
/* ゴートマン：①ヤギの 頭と 角・あごひげ ②毛ぶかい 体 ③ひづめの 足 */
function goatmanH(o) { const col = o.c || '#7a6a50';
  return figH(o, { col, bel: o.l || shade(col, 1.3), H: headGoat, hs: 1.2, th: 1.2, pose: 'down', digi: 1, lean: .08, fur: .06, armR: 1.2, legR: 1.2, eyeQ: { eye: o.eye || '#e8c040', glow: .5, side: 1.2 },
    paint: () => [{ c: '#1a1410', fn: (x, y, z) => y < .075 ? 1 : 0, k: 1 }],
    extra: (ctx) => { const { ex, hw, R, H } = ctx, hn = H.horn || [0, .8, .4]; for (const sg of [1, -1]) ex.push({ t: 'horn', pts: [hw([hn[0], hn[1], sg * hn[2]]), hw([-.5, 1.7, sg * .6]), hw([-1.2, 2.0, sg * .7]), hw([-1.7, 1.6, sg * .74])], r0: R * .17, r1: R * .03, col: o.hornCol || '#3a3028' }); beardOf(ctx.g, ctx.Fh, o.beard || '#3a3028', .7); } }); }
/* ドーバーデーモン・グレイマン・ホプキンスビルの 小人：①大きな 頭 ②光る 大きな 目 ③細い 手足 */
function doverH(o) { const col = o.c || '#f0d8c0';
  return figH(o, { col, H: () => headGrey({ eyeR: .26 }), hs: 1.45, th: .7, al: 1.25, pose: 'fwd', lean: .1, foot: 1.3, eyeQ: { eye: o.eye || '#ff8a2a', glow: 1.1, sclera: '#ffd0a0' } }); }
function hopkinsH(o) { const col = o.c || '#c8ccd0';
  return figH(o, { col, H: () => headGrey({ ears: 1.4, eyeR: .3 }), hs: 1.3, th: .85, al: 1.3, pose: 'up', eyeQ: { eye: o.eye || '#ffe14d', glow: 1, sclera: '#fff6a0' }, mat: { metal: .4, rough: .35, coat: .5 },
    extra: (ctx) => { for (const a of ctx.arms) for (let i = -1; i <= 1; i++) ctx.ex.push({ t: 'claw', p: add(a.hand, [0, .02, i * .03]), d: norm([.3, 1, i * .3]), c: [-1, 0, 0], len: .14, r: .016, curve: .3, tip: .2, col: '#e8e8f0', rough: .3 }); } }); }
/* こだま（木の せい）：①白くて 小さな 体 ②カタカタ なる 大きな 頭 ③黒い 目と 口 */
function kodamaH(o) { const col = '#f4f6f0';
  return figH(o, { size: .62, col, hs: 1.9, th: 1.1, ht: .8, H: () => { const H = headRound({ nose: 0, mouth: 0, ear: 0, eyeR: .7 }); H.prims.push(e([.9, -.44, 0], [.12, .16, .14], { sub: 1, k: .03 })); return H; }, pose: 'down', hrot: [.4, -.04, .3], eyeQ: { eye: '#101014', sclera: '#101014', pr: .9, glow: 0, rim: '#101014', openU: 1, openL: 1 }, mat: { rough: .4, coat: .5 },
    paint: ({ hw, R }) => [{ c: '#101014', p: hw([.94, -.44, 0]), r: R * .17, f: .3, k: 1 }] }); }
Object.assign(LG, { tengu: tenguH, yukionna: yukionnaH, zashiki: zashikiH, hitotsume: hitotsumeH, nopperabo: nopperaboH, rokurokubi: rokurokubiH, nurarihyon: nurarihyonH, duende: duendeH, karasutengu: karasutenguH, wendigo: wendigoH, jersey: jerseyH, dogman: dogmanH, brayroad: brayroadH, goatman: goatmanH, dover: doverH, hopkins: hopkinsH, kodama: kodamaH });


/* =====================================================================
   前の 形を いかして 作り込む（enh）：前の 組み立て（OLD[tp]）の 上に、毛・質感・もよう・部品を 足す。形と 見分けは 変えない
   ===================================================================== */
const OLD = {}; export const setOld = a => { Object.assign(OLD, a); };
const enh = (tp, fn, ov) => o => { const S = OLD[tp](ov ? Object.assign({}, o, typeof ov === 'function' ? ov(o) : ov) : o); if (globalThis.__specDump) globalThis.__specDump(o, S); if (fn) fn(S, o, S.anchors || {}); return S; };
const ENH = {};
const ENH_TP = {'kappa': 'biped', 'ningen': 'biped', 'moth': 'biped', 'flat': 'biped', 'wendigo': 'biped', 'greyman': 'biped', 'springheel': 'biped', 'duende': 'biped', 'vanmeter': 'biped', 'flyhum': 'biped', 'hidebehind': 'biped', 'tengu': 'biped', 'yukinko': 'biped', 'namahage': 'biped', 'yukionna': 'biped', 'enfield': 'biped', 'karasutengu': 'biped', 'ifrit': 'biped', 'nopperabo': 'biped', 'hitotsume': 'biped', 'tanuki': 'biped', 'rokurokubi': 'biped', 'zashiki': 'biped', 'nurarihyon': 'biped', 'globster': 'blob', 'umibozu': 'blob', 'kraken': 'octopus', 'kesaran': 'fluff', 'skyfish': 'fly', 'ropen': 'fly', 'kongamato': 'fly', 'megalodon': 'fish', 'iceman': 'iceman', 'snally': 'dragon', 'taifu': 'taifu', 'kodama': 'spirit', 'tsuchigumo': 'spider', 'jbafofi': 'spider', 'camelspider': 'spider', 'ningyo': 'mer', 'amabie': 'amabie', 'hitodama': 'flame', 'marfa': 'orbs', 'muhnochwa': 'bug', 'nurikabe': 'wall', 'gashadokuro': 'skeleton', 'wanyudo': 'wheel', 'nobusuma': 'glider', 'ittan': 'cloth', 'critter': 'jelly', 'karakasa': 'umbrella', 'chochin': 'lantern'};
const eM = (S, i, m) => { if (S.groups[i]) Object.assign(S.groups[i].mat, m); };
const eP = (S, i, ...p) => { const G = S.groups[i]; if (G) G.mat.paint = [...(G.mat.paint || []), ...p]; };
const eF = (S, i, len, q) => { const G = S.groups[i]; if (G) { G.mat.kind = 'fur'; G.fur = Object.assign({ layers: 5 }, G.fur || {}, { len }, q || {}); } };
const eFk = (S, k) => { for (const G of S.groups) if (G.fur) G.fur = Object.assign({}, G.fur, { len: (G.fur.len || .06) * k }); };
const eX = (S, ...x) => { S.extras.push(...x); };
const eGlow = (S, g = 1.1) => { for (const e of S.eyes) e.glow = g; };
const claws3 = (S, p, d, col = '#2a2420', len = .1) => { for (let i = -1; i <= 1; i++) S.extras.push({ t: 'claw', p: add(p, [0, 0, i * .03]), d: norm([d[0], d[1], d[2] + i * .25]), c: [0, -1, 0], len, r: .016, curve: .3, tip: .2, col, rough: .35 }); };
const dots = (c, f, t0, k = .7, y1 = 9) => ({ c, fn: (x, y, z) => y < y1 ? sstep(t0, t0 + .06, nz3(x * f + 3, y * f, z * f)) : 0, k });
const pomps = (S, A, col = '#f08a2a') => { for (let i = 0; i < 2; i++) for (const sg of [1, -1]) S.extras.push({ t: 'ball', p: [.19, A.shY - .12 - i * .16, sg * .07], r: .045, col, kind: 'fur' }); };
const iceShards = (S, n = 6, R0 = .5, col = '#bfe8ff') => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .5, cx = Math.cos(a), cz = Math.sin(a); S.extras.push({ t: 'claw', p: [cx * R0, 0, cz * R0], d: norm([cx * .35, 1, cz * .35]), c: [1, 0, 0], len: .2 + (i % 3) * .1, r: .05, curve: 0, tip: .05, col, rough: .08 }); } };
Object.assign(ENH, {
  /* カッパ：きゅうりを もつ・ぬれて 光る はだ・こうらの もよう */
  kappa: (S, o, A) => { eM(S, 0, { coat: .9, rough: .2 }); eP(S, 0, dots('#3f8a4a', 7, .12, .6)); eM(S, 2, { pk: .9, bump: .8 }); eX(S, { t: 'mesh', g: 'cyl', p: add(A.hand, [.05, .1, 0]), s: [.035, .3, .035], col: '#3a8a3a', r: [0, 0, .5] }, { t: 'sparks', p: add(A.top, [0, .12, 0]), n: 6, spread: .3, col: '#bfe8ff' }); },
  /* ニンゲン：ぬれた 白い はだ・うすい 青の まだら・南きょくの 氷 */
  ningen: (S) => { eM(S, 0, { coat: .8, rough: .2, pat: 'mottle', pc: '#c4d8ea', ps: 1.2, pk: .5 }); eX(S, { t: 'mesh', g: 'box', p: [.5, .03, .45], s: [.6, .06, .45], col: '#e8f6ff' }, { t: 'mesh', g: 'box', p: [-.45, .025, -.4], s: [.45, .05, .5], col: '#dff0fb', r: [0, .5, 0] }); },
  /* モスマン：ふさふさの 毛・くしの ような しょっ角 */
  moth: (S, o, A) => { eF(S, 0, .1); for (const sg of [1, -1]) { const b = add(A.top, [.04, -.05, sg * .08]), m = add(A.top, [.2, .28, sg * .2]), t = add(A.top, [.46, .4, sg * .28]); eX(S, { t: 'horn', pts: [b, m, t], r0: .02, r1: .008, col: '#2a2630' }); for (let i = 1; i < 5; i++) eX(S, { t: 'claw', p: [m[0] + (t[0] - m[0]) * i / 5, m[1] + (t[1] - m[1]) * i / 5, m[2] + (t[2] - m[2]) * i / 5], d: norm([-.3, .6, sg]), c: [1, 0, 0], len: .09, r: .01, curve: .2, tip: .3, col: '#3a3646', rough: .8 }); } },
  /* フラットウッズ・モンスター：ひだの ある スカート・光る 目・かぎづめ */
  flat: (S, o, A) => { for (let i = 0; i < S.groups.length; i++) eP(S, i, { c: '#16261c', fn: (x, y, z) => y < A.hipY + .1 ? sstep(.55, .95, Math.sin(Math.atan2(z, x) * 14)) * .7 : 0, k: .6 }); eGlow(S, 1.3); claws3(S, A.hand, [.8, -.5, 0], '#c8ccd4', .14); },
  /* ウェンディゴ：あばらが うき出た 体・氷の しんぞう・こおった いき */
  wendigo: (S, o, A) => { eP(S, 0, { c: '#6a6458', fn: (x, y, z) => x > 0 && y > A.hipY + .2 && y < A.shY - .06 && Math.abs(z) < .2 ? sstep(.45, .9, Math.sin(y * 46)) : 0, k: .75 }); eGlow(S, 1.3); eX(S, { t: 'lamp', p: [.15, A.shY - .2, .03], col: '#8fe8ff', r: .04 }, { t: 'sparks', p: add(A.snout, [.2, -.05, 0]), n: 8, spread: .3, col: '#dff6ff' }); },
  /* グレイマン：きりの かたまり・光る 目 */
  greyman: (S, o, A) => { eGlow(S, 1); eX(S, { t: 'cloud', p: [-.35, A.hipY, .3], s: .4, col: '#c8ccd4' }, { t: 'cloud', p: [.3, A.hipY * .5, -.3], s: .35, col: '#d4d8de' }, { t: 'sparks', p: [0, A.shY, 0], n: 10, spread: .7, col: '#e8ecf2' }); },
  /* バネ足ジャック：口から 青い 火・くつの バネ・金ぞくの つめ */
  springheel: (S, o, A) => { eGlow(S, 1.2); eX(S, { t: 'flame', p: add(A.snout, [.14, -.04, 0]), s: .14, col: '#6ab8ff' }); for (const sg of [1, -1]) for (let i = 0; i < 3; i++) eX(S, { t: 'ring', p: [.03, .03 + i * .04, sg * .12], r: .08, tube: .012, col: '#c8c8d0', mat: 'metal', flat: 1 }); claws3(S, A.hand, [.7, -.6, 0], '#d8d8e0', .12); },
  /* ドゥエンデ：そばに 生えた 赤い キノコ */
  duende: (S) => { eX(S, { t: 'mesh', g: 'cyl', p: [.5, .1, .42], s: [.05, .2, .05], col: '#f0e8d8' }, { t: 'mesh', p: [.5, .22, .42], s: [.17, .1, .17], col: '#d83a2a' }); for (const [dx, dy, dz] of [[.08, .07, .05], [-.06, .08, -.04], [.0, .095, .1], [-.02, .06, -.13]]) eX(S, { t: 'mesh', p: [.5 + dx, .22 + dy, .42 + dz], s: [.03, .02, .03], col: '#ffffff' }); eX(S, { t: 'mesh', g: 'cyl', p: [.72, .06, .2], s: [.03, .12, .03], col: '#f0e8d8' }, { t: 'mesh', p: [.72, .13, .2], s: [.09, .06, .09], col: '#d83a2a' }); },
  /* ヴァン・メーターの なぞの けもの：長めの 毛・ひたいの 光の こな */
  vanmeter: (S, o, A) => { eFk(S, 1.5); eX(S, { t: 'sparks', p: add(A.top, [.2, .05, 0]), n: 10, spread: .5, col: '#fff2a0' }); },
  /* フライング・ヒューマノイド：光る 目・やみの こな・つやの ある マント */
  flyhum: (S, o, A) => { eGlow(S, 1.3); for (let i = 0; i < S.groups.length; i++) eM(S, i, { coat: .7, rough: .3 }); eX(S, { t: 'sparks', p: [0, A.hipY * .4, 0], n: 14, spread: .9, col: '#6a5a8a' }); },
  /* ハイドビハインド：木の かげから 光る 目 */
  hidebehind: (S) => { eGlow(S, 1.4); eFk(S, 1.4); },
  /* てんぐ：羽うちわ・むねの ぼんぼり・一本ばの げた */
  tengu: (S, o, A) => { eX(S, { t: 'fan', p: add(A.hand, [.04, .12, 0]), s: .46, col: '#2f8a4a', n: 7, up: 1 }); pomps(S, A); for (const sg of [1, -1]) eX(S, { t: 'mesh', g: 'box', p: [.06, .06, sg * .11], s: [.24, .03, .1], col: '#8a5a2a', mat: 'wood' }, { t: 'mesh', g: 'box', p: [.06, .025, sg * .11], s: [.04, .05, .1], col: '#8a5a2a', mat: 'wood' }); },
  /* ゆきんこ：雪の 山・ふる 雪 */
  yukinko: (S, o, A) => { eX(S, { t: 'mound', p: [0, 0, 0], r: .55, col: '#ffffff' }, { t: 'sparks', p: [0, A.shY * .7, 0], n: 14, spread: .7, col: '#ffffff' }); for (let i = 0; i < S.groups.length; i++) eM(S, i, { bump: .8 }); },
  /* なまはげ：長い わら・口の きば */
  namahage: (S, o, A) => { eFk(S, 1.6); eGlow(S, .9); for (const sg of [1, -1]) eX(S, { t: 'tooth', p: add(A.snout, [-.02, -.1, sg * .06]), len: .09, col: '#fffdf2', up: 1 }); },
  /* 雪女：氷の はしら・雪の けっしょう・雪もようの きもの */
  yukionna: (S, o, A) => { eP(S, 0, dots('#b4d6f4', 13, .2, .7, A.shY - .08)); iceShards(S, 6, .42); eX(S, { t: 'sparks', p: [0, A.shY * .7, 0], n: 14, spread: .7, col: '#dff4ff' }); eGlow(S, .7); },
  /* エンフィールド・ホラー：みじかい 毛・赤く 光る 目・かぎづめ */
  enfield: (S, o, A) => { eF(S, 0, .035); eGlow(S, 1.3); claws3(S, A.hand, [.8, -.5, 0], '#2a2420', .1); },
  /* からすてんぐ：しゃくじょう（つえ）・むねの ぼんぼり */
  karasutengu: (S, o, A) => { const h = A.hand, b = [h[0] + .02, h[1] + .9, h[2]]; eX(S, { t: 'stick', a: [h[0] + .02, 0, h[2]], b, r: .018, col: '#7a5a3a', mat: 'wood' }, { t: 'ring', p: b, r: .08, tube: .014, col: '#e8c860', mat: 'metal' }, { t: 'ring', p: add(b, [0, -.1, .06]), r: .04, tube: .008, col: '#e8c860', mat: 'metal' }, { t: 'ring', p: add(b, [0, -.1, -.06]), r: .04, tube: .008, col: '#e8c860', mat: 'metal' }); pomps(S, A, '#f4f4f4'); },
  /* イフリート：頭と かたの ほのお・もえる はだ・金の うでわ */
  ifrit: (S, o, A) => { eM(S, 0, { pat: 'mottle', pc: '#ff9a2a', ps: .9, pk: .55 }); eX(S, { t: 'flame', p: add(A.top, [0, .16, 0]), s: .26, col: '#ff8a2a' }, { t: 'flame', p: [-.05, A.shY + .12, .34], s: .18, col: '#ffb03a' }, { t: 'flame', p: [-.05, A.shY + .12, -.34], s: .18, col: '#ffb03a' }, { t: 'sparks', p: [0, A.hipY * .5, 0], n: 14, spread: .8, col: '#ffb03a' }, { t: 'ring', p: add(A.hand, [-.02, -.1, 0]), r: .07, tube: .016, col: '#e8c040', mat: 'metal', flat: 1 }); eGlow(S, 1.2); },
  /* のっぺらぼう：手に さげた ちょうちん・小花もようの きもの */
  nopperabo: (S, o, A) => { eP(S, 0, dots('#f4f0e0', 15, .22, .7, A.shY - .08)); const h = A.hand; eX(S, { t: 'stick', a: h, b: add(h, [.22, .1, .06]), r: .01, col: '#3a2a20' }, { t: 'mesh', p: add(h, [.22, -.06, .06]), s: [.09, .12, .09], col: '#ffe2a0', mat: 'emit', op: .92 }); },
  /* ひとつめこぞう：おぼんに のせた とうふ */
  hitotsume: (S, o, A) => { const h = add(A.hand, [.08, .03, 0]); eX(S, { t: 'mesh', g: 'cyl', p: h, s: [.15, .016, .15], col: '#8a3a2a' }, { t: 'mesh', g: 'box', p: add(h, [0, .05, 0]), s: [.14, .08, .14], col: '#fffdf4' }, { t: 'mesh', p: add(h, [.02, .095, .01]), s: [.035, .008, .035], col: '#d8402a' }); },
  /* ばけだぬき：目の まわりの 黒・白い おなか・しっぽの しま */
  tanuki: (S, o, A) => { for (const e of S.eyes) eP(S, 0, { c: '#2a1c14', p: e.p, r: e.r * 2.7, f: .5, k: .9 }); eP(S, 0, { c: '#f4ead8', p: [.22, A.hipY + .16, 0], r: .3, f: .5, k: .9 }, { c: '#3a2818', fn: (x, y, z) => x < -.3 ? sstep(.2, .7, Math.sin(Math.hypot(x, y - A.hipY) * 30)) : 0, k: .8 }); },
  /* ろくろくび：かんざし・小花もようの きもの */
  rokurokubi: (S, o, A) => { eP(S, 0, dots('#f8e8f0', 30, .3, .8, A.shY - .08)); eX(S, { t: 'stick', a: add(A.top, [-.04, -.04, -.22]), b: add(A.top, [-.04, -.04, .22]), r: .012, col: '#e8c040', mat: 'metal' }, { t: 'mesh', p: add(A.top, [-.04, -.04, .24]), s: [.035, .035, .035], col: '#e83a4a' }, { t: 'mesh', p: add(A.top, [-.04, -.04, -.24]), s: [.035, .035, .035], col: '#e83a4a' }); },
  /* ざしきわらし：かみの リボン・花もようの きもの */
  zashiki: (S, o, A) => { eP(S, 0, dots('#fff4d8', 14, .2, .8, A.shY - .08)); for (const sg of [1, -1]) eX(S, { t: 'mesh', p: add(A.top, [.02, -.02, sg * .07 + .12]), s: [.05, .035, .06], col: '#ffd23f' }); eX(S, { t: 'mesh', p: add(A.top, [.02, -.02, .12]), s: [.025, .025, .025], col: '#e8a020' }); },
  /* ぬらりひょん：頭の しわ・ゆげの 立つ おちゃ */
  nurarihyon: (S, o, A) => { eP(S, 0, { c: '#a89878', fn: (x, y, z) => y > A.hp[1] + .14 && x > -.3 ? sstep(.8, .97, Math.sin(y * 62)) * .7 : 0, k: .6 }); const h = add(A.hand, [.05, .06, 0]); eX(S, { t: 'mesh', g: 'cyl', p: h, s: [.05, .07, .05], col: '#4a7a5a' }, { t: 'sparks', p: add(h, [0, .14, 0]), n: 6, spread: .12, col: '#ffffff' }); },
  /* グロブスター：長い せんい・からみついた 海そう・フジツボ */
  globster: (S) => { eFk(S, 1.5); for (const [x, z, s] of [[.3, .3, 1], [-.4, -.2, -1], [0, .45, 1]]) eX(S, { t: 'horn', pts: [[x, .62, z], [x + .2 * s, .4, z + .25], [x + .34 * s, .08, z + .4], [x + .6 * s, .03, z + .5]], r0: .035, r1: .012, col: '#3a7a4a' }); for (const [x, y, z] of [[.5, .5, .3], [-.2, .66, .2], [-.6, .5, -.1], [.1, .6, -.3]]) eX(S, { t: 'mesh', g: 'cone', p: [x, y, z], s: [.04, .05, .04], col: '#b8b0a0' }); },
  /* うみぼうず：ぬれて 光る 頭・ぎょろりと 光る 目・水の わ */
  umibozu: (S) => { eM(S, 0, { coat: 1, rough: .08 }); eGlow(S, 1.3); const y = S.waterY ?? .35; for (const r of [1.25, 1.7]) eX(S, { t: 'ring', p: [0, y + .01, 0], r, tube: .012, col: '#e8f8ff', flat: 1 }); },
  /* クラーケン：こい まだら・うでの 下の きゅうばん・あわ */
  kraken: (S) => { eM(S, 0, { pat: 'dapple', pc: '#8a2420', ps: .7, pk: .6, coat: .9, rough: .2 }); eP(S, 0, { c: '#ffd8cc', under: 1, n0: .25, n1: .85, k: .85 }, { c: '#e8a090', fn: (x, y, z) => y < .6 ? sstep(.4, .8, Math.sin(Math.hypot(x, z) * 26)) * .5 : 0, k: .5 }); eX(S, { t: 'sparks', p: [.4, 2.0, .3], n: 10, spread: 1.0, col: '#dff6ff' }); },
  /* ケサランパサラン：こまかい 毛・光の こな・おしろいの はこ */
  kesaran: (S) => { for (const G of S.groups) if (G.fur) G.fur = Object.assign({}, G.fur, { layers: 9 }); eX(S, { t: 'sparks', p: [0, 1.05, 0], n: 14, spread: .8, col: '#fff6c8' }); },
  /* スカイフィッシュ：すきとおる つや・光の すじ */
  skyfish: (S) => { eM(S, 0, { coat: 1, rough: .05 }); eX(S, { t: 'sparks', p: [-.3, 1.15, 0], n: 10, spread: .8, col: '#bff4ff' }); },
  /* ローペン：やみで 光る 体（おなか・しっぽ） */
  ropen: (S) => { eM(S, 0, { pat: 'mottle', pc: '#3a3024', ps: 1, pk: .5, bump: .5 }); eGlow(S, 1.2); eX(S, { t: 'lamp', p: [.1, 1.3, 0], col: '#b8ff8a', r: .05 }, { t: 'lamp', p: [-.5, 1.36, 0], col: '#b8ff8a', r: .035 }, { t: 'sparks', p: [0, 1.3, 0], n: 12, spread: 1.2, col: '#c8ff9a' }); },
  /* コンガマトー：くちばしの は・かわの ような はだ */
  kongamato: (S) => { eM(S, 0, { bump: .6, pk: .8 }); eGlow(S, 1); for (let i = 0; i < 5; i++) eX(S, { t: 'tooth', p: [1.12 + i * .1, 1.665 - i * .012, .03 * (i % 2 ? 1 : -1)], len: .05, col: '#fffdf2' }); },
  /* メガロドン：たたかいの きず・こい せなか・水しぶき */
  megalodon: (S) => { eM(S, 0, { coat: .6, rough: .3 }); eP(S, 0, { c: '#34404e', top: 1, n0: .25, n1: .9, k: .55 }, { c: '#d4dee6', fn: (x, y, z) => x > -.6 && x < .5 && y > 1.2 ? sstep(.986, .999, Math.abs(Math.sin((x * .8 + y * 1.7) * 9))) : 0, k: .85 }); eX(S, { t: 'sparks', p: [.6, S.waterY ?? 1, .2], n: 12, spread: .7, col: '#ffffff' }); },
  /* ミネソタ・アイスマン：氷の 上の つらら・しも・雪 */
  iceman: (S) => { for (const [x, z, l] of [[-.6, .9, .2], [.5, -.8, .26], [.7, 1.0, .16], [-.3, -1.0, .22], [0, .2, .14]]) eX(S, { t: 'claw', p: [x, 1.4, z], d: [0, 1, 0], c: [1, 0, 0], len: l, r: .05, curve: 0, tip: .05, col: '#dff4ff', rough: .08 }); eX(S, { t: 'sparks', p: [0, 1.0, 0], n: 12, spread: 1.2, col: '#ffffff' }); },
  /* スナリーガスター：口もとの しょく手・光る 1つ目・うろこ */
  snally: (S) => { eM(S, 0, { pat: 'scutes', pc: '#2e4a3c', ps: 1, pk: .6, bump: .5 }); eGlow(S, 1.2); const e = S.eyes[0] ? S.eyes[0].p : [2.25, 2, 0]; for (const [dz, k] of [[.1, 1], [-.1, 1], [.2, .8], [-.2, .8]]) eX(S, { t: 'horn', pts: [[e[0] + .16, e[1] - .22, dz], [e[0] + .3, e[1] - .5 * k, dz * 1.6], [e[0] + .2, e[1] - .8 * k, dz * 2.2], [e[0] + .34, e[1] - 1.0 * k, dz * 2.4]], r0: .035, r1: .012, col: '#8a4a6a' }); },
  /* 台風人間：かみなり・黒い 雲 */
  taifu: (S) => { eX(S, { t: 'cloud', p: [0, 2.9, 0], s: .9, col: '#7a808c' }, { t: 'lightning', p: [.5, 2.5, 0] }, { t: 'sparks', p: [0, 1.3, 0], n: 12, spread: .9, col: '#8ac86a' }); },
  /* こだま：となりの 小さな こだま・足もとの こけ */
  kodama: (S) => { eP(S, 0, { c: '#8ab86a', fn: (x, y, z) => sstep(.3, .05, y) * .8, k: .7 }); const p = [.5, 0, .4], c = '#e6f6dc'; eX(S, { t: 'mesh', p: [p[0], .13, p[2]], s: [.1, .13, .1], col: c }, { t: 'mesh', p: [p[0], .34, p[2]], s: [.14, .13, .14], col: c }, { t: 'mesh', p: [p[0] + .1, .36, p[2] + .05], s: [.022, .03, .022], col: '#101014' }, { t: 'mesh', p: [p[0] + .1, .36, p[2] - .06], s: [.022, .03, .022], col: '#101014' }, { t: 'mesh', p: [p[0] + .12, .29, p[2]], s: [.018, .024, .03], col: '#101014' }); },
  /* つちぐも・ジャバ・フォフィ：長い 毛・クモの す・光る 目 */
  tsuchigumo: (S) => { eFk(S, 1.4); eGlow(S, 1.2); webOf(S, 1.9); },
  jbafofi: (S) => { eFk(S, 1.4); eGlow(S, 1.3); webOf(S, 2.1); },
  /* キャメルスパイダー：さばくの すな山・こい しま */
  camelspider: (S) => { eM(S, 0, { pk: .9, bump: .6 }); eX(S, { t: 'mound', p: [0, 0, 0], r: 1.3, col: '#dcc898' }); },
  /* にんぎょ：しんじゅの 首かざり・光る うろこ・長い かみ */
  ningyo: (S, o, A) => { eM(S, 1, { metal: .4, coat: .9, pk: .85 }); for (const G of S.groups) if (G.fur) G.fur = Object.assign({}, G.fur, { len: .08 }); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.4; eX(S, { t: 'mesh', p: [A.neck[0] + Math.cos(a) * .12, A.neck[1] + .02 - Math.cos(a) * .05, A.neck[2] + Math.sin(a) * .12], s: [.022, .022, .022], col: '#fffaf0', mat: 'metal' }); } },
  /* アマビエ：海で 光る 体・長い かみ・水の わ */
  amabie: (S, o, A) => { eM(S, 0, { metal: .3, coat: .9, pk: .8 }); for (const G of S.groups) if (G.fur) G.fur = Object.assign({}, G.fur, { len: .11 }); eX(S, { t: 'ring', p: [0, .02, 0], r: .55, tube: .01, col: '#dffaff', flat: 1 }, { t: 'sparks', p: [0, 1.0, 0], n: 10, spread: .6, col: '#bff4ff' }); },
  /* ひとだま：まわりを とぶ 小さな 火・光の こな */
  hitodama: (S) => { eX(S, { t: 'flame', p: [-.38, 1.15, .26], s: .12, col: '#9ae4ff' }, { t: 'sparks', p: [0, 1.4, 0], n: 10, spread: .5, col: '#bff0ff' }); },
  /* マーファ・ライト：ふえた 光の 玉・地面の 光 */
  marfa: (S) => { eX(S, { t: 'sparks', p: [.3, 1.4, .1], n: 14, spread: .7, col: '#ffe9a0' }); },
  /* ムノチュワ：体の まわりの 光の わ・火花 */
  muhnochwa: (S, o, A) => { eM(S, 0, { metal: .6, coat: .9, rough: .25 }); eX(S, { t: 'sparks', p: A.neck, n: 12, spread: .6, col: o.g1 || '#ff6a4a' }); },
  /* ぬりかべ：ざらざらの かべ・ひび・足もとの こけと 草 */
  nurikabe: (S) => { eM(S, 0, { bump: 1.2, rough: 1, pk: .8 }); eP(S, 0, { c: '#7a7468', fn: (x, y, z) => sstep(.992, .9995, Math.abs(Math.sin(y * 3.1 + z * 4.3 + Math.sin(z * 9) * .6))) * .9, k: .8 }, { c: '#6a8a4a', fn: (x, y, z) => sstep(.5, .08, y) * sstep(-.1, .15, nz3(x * 6, y * 6, z * 6)), k: .8 }); for (const z of [-.6, -.1, .5]) eX(S, { t: 'tuft', p: [.3, .1, z], n: 4, col: '#5a9a4a' }); },
  /* がしゃどくろ：赤く 光る 目・まわりの ひとだま */
  gashadokuro: (S) => { eGlow(S, 1.4); eM(S, 0, { bump: .7, rough: .8 }); eX(S, { t: 'flame', p: [.5, 2.0, .9], s: .16, col: '#7ad8ff' }, { t: 'flame', p: [-.2, 2.7, -.8], s: .14, col: '#9ae4ff' }, { t: 'mesh', p: [.8, .12, .5], s: [.13, .12, .13], col: '#ece4d0' }, { t: 'mesh', p: [.9, .1, -.4], s: [.11, .1, .11], col: '#e4dcc8' }); },
  /* わにゅうどう：車りんを つつむ ほのお・火の こ */
  wanyudo: (S) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; eX(S, { t: 'flame', p: [-.05, 1.25 + Math.cos(a) * 1.18, Math.sin(a) * 1.18], s: .2, col: '#ff7a2a' }); } eX(S, { t: 'sparks', p: [0, 1.4, 0], n: 14, spread: 1.6, col: '#ffb03a' }); eGlow(S, 1); },
  /* のぶすま：長めの 毛・火を 食べる 口もとの ほのお */
  nobusuma: (S) => { eFk(S, 1.5); eGlow(S, .8); eX(S, { t: 'flame', p: [.42, 1.82, 0], s: .1, col: '#ff8a2a' }); },
  /* いったんもめん：はしの あい色の しま・ぬのの おり目 */
  ittan: (S) => { eM(S, 0, { bump: .6, rough: .95 }); eP(S, 0, { c: '#3a4a8a', fn: (x, y, z) => x < -.9 ? sstep(.1, .7, Math.sin(x * 34)) : 0, k: .85 }); eX(S, { t: 'sparks', p: [-.4, 1.7, 0], n: 8, spread: .8, col: '#ffffff' }); },
  /* スカイ・クリッター：かさの 中の 光・しょく手の 光の つぶ */
  critter: (S) => { eX(S, { t: 'sparks', p: [0, 1.4, 0], n: 10, spread: .6, col: '#f0d8ff' }); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; eX(S, { t: 'lamp', p: [Math.cos(a) * .32, 1.0 + (i % 2) * .3, Math.sin(a) * .32], col: '#e0c8ff', r: .028 }); } },
  /* からかさおばけ：かさの ほね・つぎはぎ */
  karakasa: (S) => { eP(S, 0, { c: '#6a2a1a', fn: (x, y, z) => y > 1.15 ? sstep(.9, .985, Math.abs(Math.sin(Math.atan2(z, x) * 8))) : 0, k: .7 }, { c: '#e8d8b0', p: [.34, 1.74, .3], r: .13, f: .15, k: .95 }); eM(S, 0, { rough: .9, bump: .4 }); },
  /* ちょうちんおばけ：ちょうちんの ほね・中の あかり */
  chochin: (S) => { eP(S, 0, { c: '#b89a68', fn: (x, y, z) => sstep(.86, .98, Math.abs(Math.sin(y * 24))), k: .55 }); eX(S, { t: 'sparks', p: [0, 1.5, 0], n: 8, spread: 1.2, col: '#ffe2a0' }); }
});
function webOf(S, R0) { const c = '#f4f4f8'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; S.extras.push({ t: 'stick', a: [0, .012, 0], b: [Math.cos(a) * R0, .012, Math.sin(a) * R0], r: .005, col: c }); } for (const k of [.35, .65, .95]) S.extras.push({ t: 'ring', p: [0, .012, 0], r: R0 * k, tube: .005, col: c, flat: 1 }); }

for (const id in ENH_TP) LG[id] = enh(ENH_TP[id], ENH[id]);

/* 前の ほね組みと 小物（かさ・つばさ・おび など）を そのまま 生かして、体だけ 人がたの 体（figH）に 作りかえる */
const KEEPX = /^(hat|wing|ring|vcollar|dish|beak|blush|horn|tooth|fan|mesh|stick|lamp|flame|sparks|cloud|ribbon|poly|cape|tuft|ball|mound|tailfan|whisk|antler|straw|leaves|moss|tongue)$/;
function figX(o, q = {}) {
  const O = OLD.biped(o), A = O.anchors;
  const S = figH(o, Object.assign({ col: o.c || '#f0d8c0', hipYabs: A.hipY, shYabs: A.shY, hc: A.hp, Rabs: A.topR * (q.rk || 1), th: (A.sz - .03) / .23 * 1.15, handAt: q.pose ? null : A.hand, robeW: 1.2, thK: 1.15 }, q));
  S.extras.push(...O.extras.filter(x => KEEPX.test(x.t) && !(q.drop && q.drop.test(x.t)))); S.scale = O.scale; if (O.water) { S.water = O.water; S.waterY = O.waterY; }
  return S;
}
const kimonoDots = (S, c, f = 30, t0 = .3) => { const A = S.anchors; eP(S, 1, dots(c, f, t0, .8, A.shY - .06)); };
const longHair = (ctx, col) => { const { hc, shY, hipY } = ctx; hairOf(ctx.g, ctx.Fh, ctx.R, col, 'long', place(chain([[hc[0] - .18, hc[1] - .1, 0], [hc[0] - .27, shY - .2, 0], [hc[0] - .25, hipY + .1, 0], [hc[0] - .2, hipY - .2, 0]], [.19, .19, .15, .09], .08), W0)); };
const bunHair = (ctx, col) => hairOf(ctx.g, ctx.Fh, ctx.R, col, 'top', place([e([-.1, 1.12, 0], [.4, .3, .4], { k: .08 })], ctx.Fh));
Object.assign(LG, {
  tengu: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ noseL: 1.15, eyeR: .9 }), eyeQ: { eye: '#e8c040', glow: .4 }, extra: (ctx) => { hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#f4f4f4', 'bob'); beardOf(ctx.g, ctx.Fh, o.beard || '#f4f4f4', .7); } })); ENH.tengu(S, o, S.anchors); return S; },
  karasutengu: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ nose: 0, mouth: 0, ear: 0, eyeR: .9 }), fur: .03, eyeQ: { eye: o.eye || '#ffd23f', glow: .6 } })); ENH.karasutengu(S, o, S.anchors); return S; },
  yukionna: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ nose: .7 }), pose: 'kimono', sleeveL: 1.5, eyeQ: { eye: o.eye || '#6ab0e8', glow: .5 }, extra: (ctx) => longHair(ctx, o.hairCol || '#15151c') })); kimonoDots(S, '#b4d6f4'); iceShards(S, 6, .42); eX(S, { t: 'sparks', p: [0, S.anchors.shY * .7, 0], n: 14, spread: .7, col: '#dff4ff' }); return S; },
  zashiki: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ nose: .6, eyeR: 1.2 }), eyeQ: { eye: '#3a2418' }, extra: (ctx) => hairOf(ctx.g, ctx.Fh, ctx.R, o.hairCol || '#1a1418', 'bob') })); kimonoDots(S, '#fff4d8', 26, .27); const A = S.anchors; for (const sg of [1, -1]) eX(S, { t: 'mesh', p: add(A.top, [.02, -.02, sg * .07 + .12]), s: [.05, .035, .06], col: '#ffd23f' }); return S; },
  hitotsume: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ eye1: 1, nose: 0 }) })); ENH.hitotsume(S, o, S.anchors); return S; },
  nopperabo: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ eyes: 0, nose: 0, mouth: 0 }), extra: (ctx) => bunHair(ctx, o.hairCol || '#1a1418') })); kimonoDots(S, '#f4f0e0'); const h = S.anchors.hand; eX(S, { t: 'stick', a: h, b: add(h, [.22, .1, .06]), r: .01, col: '#3a2a20' }, { t: 'mesh', p: add(h, [.22, -.06, .06]), s: [.09, .12, .09], col: '#ffe2a0', mat: 'emit', op: .92 }); return S; },
  nurarihyon: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => { const H = headRound({ eyeR: .7, ear: 1.3 }); H.prims.unshift(e([-.7, .5, 0], [1.0, .8, .86], { k: .3 })); H.top = [-.3, 1.2, 0]; return H; }, eyeQ: { eye: '#3a2418', openU: .6, tilt: .2 } })); const A = S.anchors, h = add(A.hand, [.05, .06, 0]); eP(S, 0, { c: '#a89878', fn: (x, y, z) => y > A.hp[1] + .1 && x > -.4 ? sstep(.8, .97, Math.sin(y * 62)) * .7 : 0, k: .6 }); eX(S, { t: 'mesh', g: 'cyl', p: h, s: [.05, .07, .05], col: '#4a7a5a' }, { t: 'sparks', p: add(h, [0, .14, 0]), n: 6, spread: .12, col: '#ffffff' }); return S; },
  duende: o => { const S = figX(o, Object.assign(robeQ(o), { H: () => headRound({ ear: 2.2, nose: 1.6 }), eyeQ: { eye: '#3a6a3a' }, extra: (ctx) => beardOf(ctx.g, ctx.Fh, o.beard || '#f0f0f0', 1.2) })); ENH.duende(S, o, S.anchors); return S; }
});
