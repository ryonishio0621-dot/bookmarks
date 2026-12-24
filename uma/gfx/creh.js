/* ===================== 作りこんだ からだ（HQ） =====================
   ほね組み（肩・ひじ・こし・ひざ・かかと）を 先に 決め、その 上に 肉を のせる。
   顔・手・足は「部品の 中の ざひょう」で 作ってから 向きを つけて 体に つなぐ（place）。
   顔・手・足の まわりだけ 目を 細かく する はこ（zones）を 出す → sdfGeometryHQ。
   使うのは LOOK に hq:1 が ついた UMAだけ（ほかの UMAは 今までの crea.js）。 */
import { dark, light, mixc, regZone, regJoint, horns, unmirrorX, tailOf } from './creutil.js?v=63d15bd0';
import { biped, quad } from './crea.js?v=63d15bd0';

/* ---------- ベクトル ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vlen = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/* 色を 画面で 見える 明るさの まま こく する（#rrggbb の 数字に そのまま かける）。
   この ゲームの 光は 明るく、ぬった 色は 画面では 約1.6ばいの 明るさに 見える。はだ色は shade(色, .6) くらいで 元の 色に 見える */
const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- 向き：M＝[X,Y,Z]（ローカルの じくが 世界で 向く 方向） ---------- */
const mapply = (M, v) => [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]];
const mmul = (A, B) => [mapply(A, B[0]), mapply(A, B[1]), mapply(A, B[2])];
const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/* yaw＝y じく まわり（+で 前が 右(+z)へ）、pitch＝z じく まわり（+で 前が 上へ）、roll＝x じく まわり */
function rot(yaw = 0, pitch = 0, roll = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rz = [[cp, sp, 0], [-sp, cp, 0], [0, 0, 1]], Rx = [[1, 0, 0], [0, cr, sr], [0, -sr, cr]];
  return mmul(Ry, mmul(Rz, Rx));
}
/* わく（frame）：o＝原点、M＝向き、s＝大きさ */
const FR = (o, M = ID, s = 1) => ({ o, M, s });
/* X を dir に、Y を yHint に 近い 向きに そろえた わく */
function frameDir(o, dir, yHint = [0, 1, 0], s = 1) {
  const X = norm(dir); let Z = cross(X, yHint); if (vlen(Z) < 1e-4) Z = cross(X, [0, 0, 1]); Z = norm(Z); const Y = cross(Z, X);
  return { o, M: [X, Y, Z], s };
}
const toW = (F, p) => add(F.o, mul(mapply(F.M, p), F.s));
const dirW = (F, d) => norm(mapply(F.M, d));
/* 世界の 点を わくの 中の ざひょうに（M は 回転だけなので 転置で もどせる） */
const toL = (F, p) => { const d = sub(p, F.o); return [dot(d, F.M[0]) / F.s, dot(d, F.M[1]) / F.s, dot(d, F.M[2]) / F.s]; };

/* ---------- 部品（わくの 中で 作る）：e＝だ円、c＝まるい 円すい。m:1＝わくの 左右（z）に うつす、rot:[yaw,pitch,roll] ---------- */
const e = (c, r, o = {}) => ({ t: 'e', c, r: Array.isArray(r) ? r : [r, r, r], ...o });
const c = (a, b, ra, rb = ra, o = {}) => ({ t: 'c', a, b, ra, rb, ...o });
/* わくに のせて 世界の 部品に する。mir=-1 で 部品ごと 左右を うら返す（右手・左手） */
function place(list, F, mir = 1) {
  const out = [];
  for (const p of list) {
    for (const sg of p.m ? [1, -1] : [1]) {
      const fz = sg * mir, fl = v => [v[0], v[1], v[2] * fz], k = (p.k || (p.sub ? .06 : .12)) * F.s, q = { t: p.t, k };
      if (p.sub) q.sub = 1;
      if (p.t === 'e') {
        q.c = toW(F, fl(p.c)); q.r = [p.r[0] * F.s, p.r[1] * F.s, p.r[2] * F.s];
        let M = F.M;
        if (p.rot) M = mmul(M, rot(p.rot[0] * fz, p.rot[1], (p.rot[2] || 0) * fz));
        if (fz < 0) M = [M[0], M[1], mul(M[2], -1)];
        const isId = Math.abs(Math.abs(M[0][0]) - 1) < 1e-4 && Math.abs(Math.abs(M[1][1]) - 1) < 1e-4 && Math.abs(Math.abs(M[2][2]) - 1) < 1e-4;
        if (!isId) q.R = [M[0][0], M[0][1], M[0][2], M[1][0], M[1][1], M[1][2], M[2][0], M[2][1], M[2][2]];
      } else { q.a = toW(F, fl(p.a)); q.b = toW(F, fl(p.b)); q.ra = p.ra * F.s; q.rb = p.rb * F.s; }
      out.push(q);
    }
  }
  return out;
}
const W0 = FR([0, 0, 0]);
/* 関節を つないだ うで・あし：太さを 変えながら つなぐ */
function chain(pts, rad, k = .1) { const out = []; for (let i = 0; i < pts.length - 1; i++) out.push(c(pts[i], pts[i + 1], rad[i], rad[i + 1], { k })); return out; }
/* 細かく する はこ：部品の 外わく ＋ よゆう */
function zoneOf(prims, h, pad = .04) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  const ex = (p, r) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i] - r); mx[i] = Math.max(mx[i], p[i] + r); } };
  for (const p of prims) { if (p.sub) continue; if (p.t === 'e') ex(p.c, Math.max(p.r[0], p.r[1], p.r[2])); else { ex(p.a, p.ra); ex(p.b, p.rb); } }
  return { min: mn.map(v => v - pad), max: mx.map(v => v + pad), h };
}
/* 点と 線分の きょり（毛の 長さ・色の ぬり分けに 使う） */
function dSeg(p, a, b) { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); return vlen(sub(p, add(a, mul(ab, t)))); }

/* =====================================================================
   手（サル・人がた）：X＝指先の 方、Y＝手の こう、Z＝親指がわ。大きさ 1＝手首から 中指の 先まで
   curl＝指の まげ（ラジアン／関節）。tips＝指先（つめを 生やす 場所と 向き）
   ===================================================================== */
function handApe(curl = .42, spread = .1, thumbOut = .7) {
  const P = [], tips = [];
  P.push(e([.3, 0, 0], [.3, .11, .29], { k: .07 }));                     // 手の ひら
  P.push(e([.14, .0, .0], [.17, .1, .19], { k: .08 }));                   // 手首の つけ根
  P.push(e([.36, -.07, .13], [.17, .08, .11], { k: .06 }));               // 親指の つけ根の ふくらみ
  const F = [[-.225, .84, .056], [-.078, .96, .063], [.072, 1.0, .066], [.222, .9, .063]];   // 小指 → 人さし指：[z, 長さ, 太さ]
  F.forEach(([z, L, r], i) => {
    let p = [.56, .01, z], a = curl * .55; const sz = (z / .2) * spread, seg = [.2 * L, .15 * L, .12 * L];
    P.push(e([.56, .032, z], [.055, .036, .05], { k: .03 }));             // こぶし（指の つけ根）
    for (let j = 0; j < 3; j++) {
      const d = [Math.cos(a), -Math.sin(a), sz * (j ? .3 : 1)], q = add(p, mul(d, seg[j]));
      P.push(c(p, q, r * (1 - j * .08), r * (1 - (j + 1) * .08), { k: .02 }));
      if (j === 2) tips.push({ p: q, d: norm(d), up: [Math.sin(a), Math.cos(a), 0], r: r * .8 });
      p = q; a += curl * (j ? 1.1 : 1);
    }
  });
  { // 親指
    let p = [.3, -.03, .22]; const d0 = norm([.55, -.3, thumbOut]), q1 = add(p, mul(d0, .2)), d1 = norm([.75, -.42, thumbOut * .55]), q2 = add(q1, mul(d1, .17));
    P.push(c(p, q1, .085, .075, { k: .04 }), c(q1, q2, .075, .064, { k: .03 }));
    tips.push({ p: q2, d: d1, up: norm(cross(d1, [0, 0, 1])), r: .062 });
  }
  return { prims: P, tips };
}
/* 足（サル・人がた）：X＝つま先、Y＝上、Z＝親指がわ（内がわ）。原点＝足首。L＝長さ、Wd＝はば、ah＝足首の 高さ、toe＝指を そらす 角度 */
function footApe(L, Wd, ah, toe = 0) {
  const P = [], tips = [], y0 = -ah;
  P.push(e([-.16 * L, y0 + .1, 0], [.17 * L, .105, .36 * Wd], { k: .06 }));        // かかと（後ろへ 出る）
  P.push(c([0, 0, 0], [.02 * L, y0 + .12, 0], .092, .1, { k: .07 }));              // 足首から 下
  P.push(e([0, -.01, .095], [.05, .05, .04], { k: .04 }), e([.0, -.03, -.1], [.05, .05, .04], { k: .04 }));   // くるぶし
  P.push(c([.0, y0 + .11, 0], [.42 * L, y0 + .085, .02], .105, .095, { k: .09 })); // 土ふまずの 上
  P.push(e([.2 * L, y0 + .075, -.12 * Wd], [.26 * L, .07, .3 * Wd], { k: .07 })); // 外がわの ふち
  P.push(e([.5 * L, y0 + .075, .02 * Wd], [.15 * L, .078, .56 * Wd], { k: .07 }));  // 指の つけ根の ふくらみ（前は はば広）
  const T = [[.48, .25, .06], [.2, .215, .043], [-.02, .2, .04], [-.23, .18, .037], [-.42, .15, .034]];  // 親指 → 小指：[z/はば, 長さ/L, 太さ]
  T.forEach(([z, l, r], i) => {
    const p = [(.64 - Math.abs(i - .5) * .035) * L, y0 + r + .006, z * Wd], d = [Math.cos(toe), Math.sin(toe), z * .2], q = add(p, mul(d, l * L));
    P.push(c(p, q, r, r * .96, { k: .014 }));
    P.push(e(add(q, [0, -.004, 0]), [r * 1.12, r * 1.0, r * 1.12], { k: .012 }));  // 指の はら
    tips.push({ p: add(q, mul(d, r * .55)), d: norm(d), up: [-Math.sin(toe), Math.cos(toe), 0], r: r * .8 });
  });
  return { prims: P, tips };
}

/* =====================================================================
   頭（サル・大きな 類人えん）：頭の 半径＝1。X＝顔の 前、Y＝上、Z＝右。
   眉の 出っぱり・ほお骨・はな・上くちびる・口の 線・下あご を 作る
   ===================================================================== */
function headApe(o = {}) {
  const P = [], cone = o.cone ?? .5, smile = o.smile ?? .5, mz = o.mz ?? 1, hw = o.hw || 1, bw = o.brow == null ? 1 : .7 + o.brow * .45, es = o.earS || 1;
  P.push(e([-.08, .12, 0], [1.0, .98, .9 * hw], { k: .2 }));                          // 頭の はち
  P.push(e([-.34, .62 + .2 * cone, 0], [.62, .46 + .42 * cone, .52], { k: .3, rot: [0, .5, 0] }));  // とがった 頭の てっぺん
  P.push(e([.2, -.52, 0], [.72, .46, .7], { k: .2 }));                                // あごの 土台
  P.push(e([.62, .36, .3], [.3, .17 * bw, .36], { m: 1, k: .09, rot: [-.25, 0, -.12] }));  // 眉の 出っぱり
  P.push(e([.74, .34, 0], [.22, .13, .22], { k: .1 }));                               // みけん
  P.push(e([.56, -.16, .5], [.3, .26, .24], { m: 1, k: .14 }));                       // ほお骨
  P.push(e([.82 + .1 * (mz - 1), -.42, 0], [.46 * mz, .36, .5], { k: .16 }));          // 口もとの ふくらみ
  P.push(e([1.02 + .12 * (mz - 1), -.1, 0], [.2, .2, .16], { k: .1 }));                // はなすじ
  P.push(e([1.1 + .14 * (mz - 1), -.2, .1], [.11, .09, .1], { m: 1, k: .05 }));        // 小ばな
  P.push(e([1.2 + .14 * (mz - 1), -.25, .09], [.07, .055, .06], { m: 1, sub: 1, k: .04 }));      // はなの あな
  P.push(e([1.12 + .16 * (mz - 1), -.47, 0], [.17, .1, .34], { k: .08 }));             // 上くちびる
  P.push(e([1.02 + .14 * (mz - 1), -.74, 0], [.2, .13, .3], { k: .09 }));              // 下くちびる・あご先
  /* 口の 線：はしが 少し 上がる（やさしい 顔） */
  const N = 7, mp = t => { const z = (t - .5) * .84, x = 1.27 + .16 * (mz - 1) - 1.5 * z * z, y = -.6 + smile * .5 * z * z * 2.2; return [x, y, z]; };
  for (let i = 0; i < N - 1; i++) P.push(c(mp(i / (N - 1)), mp((i + 1) / (N - 1)), .06, .06, { sub: 1, k: .09 }));
  /* 目の くぼみ */
  const ey = [.67, .06, .37], er = o.eyeR ?? .158;
  P.push(e([ey[0] + .1, ey[1], ey[2]], [er * 1.02, er * .98, er * 1.08], { m: 1, sub: 1, k: .06 }));
  /* 耳 */
  P.push(e([-.12, -.02, .9 * hw], [.13 * es, .22 * es, .07], { m: 1, k: .05 }));
  P.push(e([-.08, -.02, .96 * hw], [.07 * es, .14 * es, .04], { m: 1, sub: 1, k: .03 }));
  return { prims: P, eye: ey, eyeR: er, top: [-.3, 1.02 + .55 * cone, 0], nose: [1.2, -.2, 0], mouth: [1.2, -.58, 0], chin: [1.0, -.86, 0] };
}

/* =====================================================================
   サル・けもの人間（ビッグフットなど）
   ===================================================================== */
/* ポーズごとの うで：肩から 見た ひじ(el)・手首(wr)。うでの 長さ 1 あたり。z は 外がわが +。curl＝指の まげ、yh＝手の こうの 向き */
const APE_ARM = {
  down: { el: [.02, -.54, .14], wr: [.1, -1.03, .14], curl: .42 },
  swingF: { el: [.24, -.48, .13], wr: [.56, -.84, .05], curl: .3 },
  swingB: { el: [-.26, -.5, .16], wr: [-.24, -1.0, .14], curl: .46 },
  up: { el: [.1, .44, .3], wr: [.16, .92, .16], curl: .12, spread: .3, yh: [-1, 0, .2] },
  fwd: { el: [.36, -.2, .1], wr: [.84, -.06, 0], curl: .22, spread: .2, yh: [0, 1, .2] },
  ground: { el: [.3, -.44, .13], wr: [.52, 0, .1], gy: .36, curl: 1.0, dir: [.25, -1, 0], yh: [1, 0, .3] },
  hold: { el: [.14, -.5, .2], wr: [.5, -.56, -.12], curl: .6, yh: [0, .3, 1] },
  hip: { el: [-.1, -.44, .36], wr: [.1, -.8, .08], curl: .5, yh: [.3, .2, 1] },
  chin: { el: [.26, -.5, .08], wr: 'chin', curl: .7, yh: [1, .2, .3] },
  shoulder: { el: [.26, -.3, .16], wr: [.12, .16, .06], curl: .7, yh: [-.4, .6, 1] },
  hang: { el: [.04, .5, .1], wr: [0, 1.0, -.02], curl: 1.0, yh: [-1, 0, .2] },
  runF: { el: [.3, -.4, .14], wr: [.62, -.2, .08], curl: .7 },
  runB: { el: [-.3, -.3, .14], wr: [-.56, -.7, .1], curl: .7 },
};
const APE_POSE = { stand: ['down', 'down'], walk: ['swingF', 'swingB'], hunch: ['down', 'down'], up: ['up', 'up'], sit: ['down', 'down'], knuckle: ['ground', 'ground'], hold: ['hold', 'hold'], hips: ['hip', 'hip'], wave: ['up', 'down'], think: ['chin', 'hip'], point: ['fwd', 'down'], crouch: ['ground', 'ground'], run: ['runF', 'runB'], cheer: ['up', 'hip'], carry: ['shoulder', 'down'], hang: ['hang', 'hang'] };
const APE_LEAN = { hunch: .26, knuckle: .6, walk: .1, crouch: .5, run: .4, carry: .1, think: .08, sit: .1, up: -.04, cheer: -.06, point: .08, hold: .1 };
/* ほね組み：ポーズ（pose）から 関節の 場所を きめる。pose なし＝ビッグフットの「歩きながら ふり返る」 */
function apeRig(o) {
  const pose = o.pose, sw = .5 * (o.sh || 1);
  if (!pose) { const hipY = 1.04, shY = hipY + .82;
    return { hipY, sw, FT: FR([0, hipY, 0]), lean: 0, hipR: [-.0, hipY, .2], kneeR: [.3, .58, .25], ankR: [.3, .15, .27], hipL: [-.04, hipY, -.2], kneeL: [-.06, .56, -.25], ankL: [-.42, .3, -.27],
      shR: [.08, shY, sw], elR: [-.18, shY - .54, sw + .18], wrR: [-.16, shY - 1.03, sw + .16], shL: [.14, shY - .02, -sw], elL: [.38, shY - .5, -sw - .15], wrL: [.7, shY - .86, -sw - .07],
      hc: [.33, hipY + 1.2, .03], turn: o.turn ?? .62, hpitch: -.06, hroll: .07, hR: { curl: .46, spread: .16, dir: add(norm(sub([-.16, shY - 1.03, sw + .16], [-.18, shY - .54, sw + .18])), [0, -.25, 0]), yh: [.25, 0, 1] },
      hL: { curl: .3, spread: .2, dir: add(norm(sub([.7, shY - .86, -sw - .07], [.38, shY - .5, -sw - .15])), [.1, -.2, 0]), yh: [.2, 0, -1] }, fR: { yaw: .14, pitch: 0, toe: .12 }, fL: { yaw: -.1, pitch: -.72, toe: .85 } }; }
  const ht = o.ht || 1, H = 1.04 * ht * (o.ll2 || 1), AL = (o.al || 1) * ht, lean = APE_LEAN[pose] || 0;
  const P0 = pose === 'sit' ? [-.1, .4, 0] : pose === 'crouch' ? [-.08, .62 * H, 0] : pose === 'knuckle' ? [-.14, .9 * H, 0] : pose === 'hunch' ? [-.03, .96 * H, 0] : pose === 'hang' ? [0, H + .55, 0] : [0, H * (pose === 'run' ? .96 : 1), 0];
  const FT = FR(P0, rot(0, -lean, pose === 'stand' || pose === 'hips' || pose === 'think' ? .035 : 0), ht), hipY = P0[1];
  const hipR = toW(FT, [0, 0, .2]), hipL = toW(FT, [-.02, 0, -.2]), g0 = pose === 'hang' ? .55 : 0;
  let kneeR, ankR, kneeL, ankL, fR = { yaw: .16, pitch: 0, toe: .1 }, fL = { yaw: -.16, pitch: 0, toe: .1 };
  if (pose === 'walk') { kneeR = [.3, .56 * H, .25]; ankR = [.3, .15, .27]; kneeL = [-.06, .54 * H, -.25]; ankL = [-.42, .3, -.27]; fL = { yaw: -.1, pitch: -.72, toe: .85 }; }
  else if (pose === 'run') { kneeR = [.54, .62 * H, .25]; ankR = [.46, .22, .27]; fR = { yaw: .1, pitch: -.2, toe: .2 }; kneeL = [-.14, .5 * H, -.25]; ankL = [-.68, .54, -.27]; fL = { yaw: -.08, pitch: -1.05, toe: .5 }; }
  else if (pose === 'sit') { kneeR = [.48, .5, .32]; ankR = [.7, .15, .3]; kneeL = [.44, .5, -.32]; ankL = [.64, .15, -.34]; }
  else if (pose === 'crouch') { kneeR = [.42, hipY + .06, .38]; ankR = [.18, .15, .34]; kneeL = [.38, hipY + .04, -.38]; ankL = [.12, .15, -.36]; }
  else if (pose === 'knuckle' || pose === 'hunch') { kneeR = [P0[0] + .2, .5 * H, .26]; ankR = [P0[0] + .04, .15, .28]; kneeL = [P0[0] + .12, .5 * H, -.26]; ankL = [P0[0] - .08, .15, -.28]; }
  else if (pose === 'hang') { kneeR = [.14, hipY - .46, .23]; ankR = [.02, hipY - .92, .24]; kneeL = [.08, hipY - .44, -.23]; ankL = [-.1, hipY - .9, -.24]; fR = { yaw: .1, pitch: -.6, toe: 0 }; fL = { yaw: -.1, pitch: -.7, toe: 0 }; }
  else { kneeR = [.13, .5 * H, .25]; ankR = [.06, .15, .28]; kneeL = [.05, .5 * H, -.25]; ankL = [-.07, .15, -.27]; }
  const shR = toW(FT, [.1, .81, sw]), shL = toW(FT, [.1, .81, -sw]), hcL = [.3, .98 + .22 * (o.neckL || .82) / .82, 0], hc = toW(FT, hcL), R = .295 * (o.hs || 1);
  const [aR, aL] = APE_POSE[pose] || APE_POSE.stand;
  const armOf = (kind, S, sg) => { const A = APE_ARM[kind] || APE_ARM.down, el = add(S, mul([A.el[0], A.el[1], A.el[2] * sg], AL));
    const wr = A.wr === 'chin' ? add(hc, [R * .95, -R * 1.15, sg * R * .5]) : A.gy ? [S[0] + A.wr[0] * AL, A.gy, S[2] + A.wr[2] * sg * AL] : add(S, mul([A.wr[0], A.wr[1], A.wr[2] * sg], AL));
    const yh = A.yh ? [A.yh[0], A.yh[1], A.yh[2] * sg] : [.25, 0, sg];
    return { el, wr, h: { curl: A.curl ?? .42, spread: A.spread ?? .13, dir: A.dir ? [A.dir[0], A.dir[1], A.dir[2] * sg] : add(norm(sub(wr, el)), [.04, -.12, 0]), yh } }; };
  const AR = armOf(aR, shR, 1), ALf = armOf(aL, shL, -1);
  return { hipY, sw, FT, lean, pose, hipR, kneeR, ankR, hipL, kneeL, ankL, shR, elR: AR.el, wrR: AR.wr, shL, elL: ALf.el, wrL: ALf.wr, hc, turn: o.turn ?? (pose === 'think' ? .2 : .36), hpitch: lean * .4 - .04, hroll: pose === 'think' ? .12 : .04, hR: AR.h, hL: ALf.h, fR, fL, ht, g0 };
}
export function apeH(o) {
  const s = (o.big ? 1.15 : 1) * (o.small ? .62 : 1) * (o.k || 1), f = o.f || o.c || '#6a4428', face = o.face || '#b88a66', d = o.d || dark(f, .62);
  const B = [], ex = [], eyes = [], G2 = [];
  const RG = apeRig(o), { hipY, sw, FT, hipR, kneeR, ankR, hipL, kneeL, ankL, shR, elR, wrR, shL, elL, wrL } = RG;
  const bl = (o.bl || 1) * (o.gaunt ? .86 : 1), shw = sw / .5, tw = p => toW(FT, p);
  /* ---- どう体：背骨は ゆるい S字。むねを 少し ひねる（こしを 原点に した わくの 中で 作る） ---- */
  const T0 = [
    e([-.03, .03, 0], [.3 * bl, .25, .33 * bl], { k: .2 }),                              // こつばん
    e([-.2, -.02, .17], [.2 * bl, .22, .19 * bl], { m: 1, k: .14 }),                      // おしり
    e([.1, .28, 0], [.34 * bl, .3, .36 * bl], { k: .22 }),                               // おなか
    e([.12, .62, 0], [.37 * bl, .44, .48 * bl ** .5 * shw], { k: .22, rot: [.1, -.26, 0] }),   // ろっ骨（前に かたむける）
    e([.35 * bl, .66, .19], [.15, .17, .24], { m: 1, k: .16 }),                           // むねの 筋肉
    e([-.13, .82, 0], [.32 * bl, .23, .44 * shw], { k: .2 }),                             // せなかの 上（ねこ背の 山）
    c([.12, .9, 0], [.27, 1.04, 0], .22, .19, { k: .16 }),                                // 太い 首（前へ 出る）
    c([.14, .98, .1], [.09, .86, sw - .1], .17, .15, { m: 1, k: .14 }),                   // 首から 肩への ななめの 線
  ];
  if (o.belly) T0.push(e([.26, .2, 0], [.3 * bl * o.belly, .3, .32 * bl * o.belly], { k: .2 }));
  if (o.hump) T0.push(e([-.26, .86, 0], [.3, .22, .36], { k: .2 }));
  B.push(...place(T0, FT));
  /* ---- うで：肩 → ひじ → 手首。二のうで・前うでに 太さの 山を 作る ---- */
  const ak = (o.armR || 1) * (o.gaunt ? .86 : 1);
  const arm = (S, El, Wr) => {
    const fw = norm(cross(sub(El, S), [0, 0, 1])), u1 = lerp(S, El, .5), f1 = lerp(El, Wr, .3);
    return [e(S, [.21 * ak, .2 * ak, .19 * ak], { k: .14 }), ...chain([S, u1, El], [.165 * ak, .15 * ak, .11 * ak], .09), c(add(lerp(S, El, .2), mul(fw, .045)), add(lerp(S, El, .68), mul(fw, .045)), .115 * ak, .1 * ak, { k: .07 }),
      e(add(El, mul(fw, -.035)), [.105 * ak, .105 * ak, .105 * ak], { k: .05 }), ...chain([El, f1, Wr], [.112 * ak, .14 * ak, .082 * ak], .08)];
  };
  B.push(...place(arm(shR, elR, wrR), W0), ...place(arm(shL, elL, wrL), W0));
  /* ---- あし：こし → ひざ → 足首。太もも・ふくらはぎ ---- */
  const lk = (o.legR || 1) * (o.gaunt ? .86 : 1);
  const leg = (H, K, A) => { const fw = norm(cross([0, 0, 1], sub(K, H))); return [...chain([H, lerp(H, K, .45), K], [.21 * lk, .195 * lk, .112 * lk], .1), c(add(lerp(H, K, .1), mul(fw, .07)), add(lerp(H, K, .68), mul(fw, .055)), .15 * lk, .11 * lk, { k: .09 }),
    e(add(K, mul(fw, .05)), [.1 * lk, .115 * lk, .11 * lk], { k: .05 }), ...chain([K, lerp(K, A, .3), A], [.112 * lk, .128 * lk, .078 * lk], .07), c(add(lerp(K, A, .08), mul(fw, -.075)), add(lerp(K, A, .5), mul(fw, -.055)), .125 * lk, .08 * lk, { k: .07 })]; };
  const legB = RG.pose ? leg : (H, K, A) => [...chain([H, lerp(H, K, .45), K], [.21, .195, .112], .1), c(add(lerp(H, K, .1), [.07, 0, 0]), add(lerp(H, K, .68), [.055, 0, 0]), .15, .11, { k: .09 }),
    e(add(K, [.05, .0, 0]), [.1, .115, .11], { k: .05 }), ...chain([K, lerp(K, A, .3), A], [.112, .128, .078], .07), c(add(lerp(K, A, .08), [-.075, 0, 0]), add(lerp(K, A, .5), [-.055, 0, 0]), .125, .08, { k: .07 })];
  B.push(...place(legB(hipR, kneeR, ankR), W0), ...place(legB(hipL, kneeL, ankL), W0));
  /* ---- 手：うでの 先に、手の こうを 外に 向けて つける。指は 少し まげる ---- */
  const hR = handApe(RG.hR.curl, RG.hR.spread), hL = handApe(RG.hL.curl, RG.hL.spread), HS = .39 * (o.handS || 1);
  const FhR = frameDir(wrR, RG.hR.dir, RG.hR.yh, HS), FhL = frameDir(wrL, RG.hL.dir, RG.hL.yh, HS);
  const handRW = place(hR.prims, FhR, -1), handLW = place(hL.prims, FhL, 1);
  B.push(...handRW, ...handLW);
  /* ---- 足：前の 足は べったり、後ろの 足は かかとを 上げて 指で ける ---- */
  const FL = .6 * (o.foot || 1), FW = .27 * (o.foot || 1) ** .5;
  const fR = footApe(FL, FW, .15, RG.fR.toe), fL = footApe(FL, FW, .15, RG.fL.toe);
  const FfR = FR(ankR, rot(RG.fR.yaw, RG.fR.pitch, 0)), FfL = FR(ankL, rot(RG.fL.yaw, RG.fL.pitch, 0));
  const footRW = place(fR.prims, FfR, -1), footLW = place(fL.prims, FfL, 1);
  B.push(...footRW, ...footLW);
  /* ---- 頭：首の 上。こちらを 見る ---- */
  const R = .295 * (o.hs || 1), hc = RG.hc, Fh = FR(hc, rot(RG.turn, RG.hpitch, RG.hroll), R), H = o.headFn ? o.headFn() : headApe({ cone: o.cone ?? (RG.pose ? 0 : .5), smile: o.smile ?? .55, mz: o.mz || 1, hw: o.hw || 1, brow: o.brow, earS: o.earS, eyeR: o.eyeR ? .158 * (1 + o.eyeR * 12) : undefined });
  const headW = place(H.prims, Fh);
  B.push(...headW);
  if (o.crest) B.push(...place([e([-.2, 1.12 + .3 * (o.cone || 0), 0], [.72, .32, .16], { k: .1 })], Fh));
  if (o.tail) tailOf(B, ex, [RG.FT.o[0] - .34 * bl, hipY + .1], o.tail, { tl: o.tl || 1, tr: 1.3, c: f, tuft: o.tuft });
  /* ---- 細かく する はこ（毛は あらめの はこから 作る） ---- */
  const zones = [zoneOf(headW, .0152, .06), zoneOf(handRW, .0142, .06), zoneOf(handLW, .0142, .06), zoneOf(footRW, .025, .06), zoneOf(footLW, .025, .06)];
  const furZones = [zoneOf(headW, .035, .06), zoneOf(handRW, .038, .06), zoneOf(handLW, .038, .06)];
  /* ---- ぬり分けの もと：顔（はだか）・手の ひらと 指・足の うらと 指 ---- */
  const AH0 = .15, hwK = o.hw || 1, faceD = p => { const hl = toL(Fh, p); return hl[0] < -.35 ? 9 : Math.hypot((hl[0] - .7) / .64, (hl[1] + .2) / .78, hl[2] / (.74 * hwK)); };
  const handSkin = (p, n) => { let m = 0; for (const F of [FhR, FhL]) { const q = toL(F, p); if (q[0] > -.2 && q[0] < 1.3 && Math.abs(q[2]) < .7 && Math.abs(q[1]) < .6) { const pal = -(n[0] * F.M[1][0] + n[1] * F.M[1][1] + n[2] * F.M[1][2]); m = Math.max(m, sstep(.46, .6, q[0]), sstep(.0, .4, pal) * sstep(-.12, .08, q[0])); } } return m; };
  const footSkin = (p, n) => { let m = 0; for (const F of [FfR, FfL]) { const q = toL(F, p); if (q[0] > -.35 * FL && q[0] < 1.1 * FL && Math.abs(q[2]) < .3 && q[1] < .2) m = Math.max(m, sstep(-AH0 + .085, -AH0 + .04, q[1]), sstep(.56 * FL, .66 * FL, q[0])); } return m; };
  /* ---- 毛：顔・手・足は はだか。肩と せなか・前うでは 長く、下向きに ながす ---- */
  const lenAt = (x, y, z, nx, ny, nz) => {
    const p = [x, y, z], hl = toL(Fh, p);
    let m = sstep(.92, 1.45, faceD(p));
    for (const F of [FhR, FhL]) { const q = toL(F, p); if (q[0] > -.3 && q[0] < 1.3 && Math.abs(q[2]) < .7 && Math.abs(q[1]) < .6) { const back = nx * F.M[1][0] + ny * F.M[1][1] + nz * F.M[1][2]; m *= Math.max(sstep(.2, -.16, q[0]), .42 * sstep(.1, .55, back) * sstep(.6, .34, q[0])); } }
    for (const F of [FfR, FfL]) { const q = toL(F, p); if (q[0] > -.35 * FL && q[0] < 1.1 * FL && Math.abs(q[2]) < .3 && q[1] < .16) { const up = nx * F.M[1][0] + ny * F.M[1][1] + nz * F.M[1][2]; m *= Math.max(sstep(.0, .14, q[1]), .5 * sstep(.15, .6, up) * sstep(.6 * FL, .34 * FL, q[0]) * sstep(-AH0 + .05, -AH0 + .1, q[1])); } }
    if (m <= 0) return 0;
    let k = 1; const tl = toL(FT, p);
    k += .5 * sstep(.3, 0, dSeg(p, shR, shL)) * sstep(-.2, .5, -nx + .2);                                  // 肩〜せなかは 長い
    k += .45 * Math.max(sstep(.22, .05, dSeg(p, elR, lerp(elR, wrR, .5))), sstep(.22, .05, dSeg(p, elL, lerp(elL, wrL, .5))));  // ひじ〜前うで
    k -= .3 * sstep(.2, .6, nx) * sstep(.3, .7, tl[1]) * sstep(.45, .2, Math.abs(z));                      // むねは 短め
    if (vlen(hl) < 1.7 && hl[1] > -.35) k = .5 + .3 * sstep(.3, -.6, hl[0]);                               // 頭は 短く、後ろへ 行くほど 少し 長く
    else if (vlen(hl) < 1.55) k = .85;                                                                     // ほお〜あごの 毛
    return m * k;
  };
  const flow = (x, y, z) => { const hl = toL(Fh, [x, y, z]); if (vlen(hl) < 1.6 && hl[1] > -.4) return add(mul(Fh.M[0], -.9), [0, -.5, 0]); return [-.28, -1, z > 0 ? .06 : -.06]; };
  const fur = { len: (o.fl || (o.shag ? .125 : .08)) * s ** .3, layers: o.shag ? 10 : 8, gravity: o.shag ? .05 : .02, comb: .5, lenAt, flow, under: .5 };
  /* ---- 色：せなかは こく、むね・おなかは 明るく。顔・手・足の うらは はだ色。目の まわり・関節・はな・口に こい 色 ---- */
  const eyeW = sg => toW(Fh, [H.eye[0], H.eye[1], H.eye[2] * sg]), noseW = toW(Fh, H.nose), mouthW = toW(Fh, H.mouth);
  const skin = shade(face, .56), skinD = shade(face, .36), paint = [];
  paint.push({ c: dark(f, .66), top: 1, n0: -.1, n1: .7, y0: hipY - .1, x1: RG.FT.o[0] + .12 + RG.lean * .5, f: .2, k: .75 });                // せなか
  paint.push({ c: typeof o.chest === 'string' ? o.chest : mixc(f, '#e0bb8c', .3 + (o.chest || 0)), p: tw([.38, .48, 0]), r: .5, sy: 1.5, sz: .8, f: .65, k: .7 });  // むね・おなか
  for (const J of [elR, elL, kneeR, kneeL]) paint.push({ c: dark(f, .7), p: J, r: .2, f: .7, k: .5 });                                       // ひじ・ひざ
  if (o.backC) paint.push({ c: o.backC, fn: (x, y, z) => sstep(.0, -.2, toL(FT, [x, y, z])[0]) * sstep(-.1, .1, toL(FT, [x, y, z])[1]) });
  if (o.stripeC) paint.push({ c: o.stripeC, top: 1, n0: .2, n1: .9, x1: .0 });
  if (o.headC) paint.push({ c: o.headC, p: toW(Fh, [-.2, .4, 0]), r: R * 1.5, f: .4 });
  paint.push(...(o.paint || []));
  paint.push({ c: mixc(f, '#e0bb8c', .35), fn: (x, y, z) => { const d = faceD([x, y, z]); return sstep(1.5, 1.08, d) * .55; } });           // 顔の まわりの 毛は 明るい
  paint.push({ c: skin, fn: (x, y, z) => 1 - sstep(.9, 1.04, faceD([x, y, z])) });                                                           // 顔の はだ
  paint.push({ c: shade(face, .68), p: toW(Fh, [1.0, -.5, 0]), r: R * .52, f: .75, k: .55 });                                                 // 口もとは 少し 明るく
  for (const sg of [1, -1]) paint.push({ c: skinD, p: eyeW(sg), r: R * .34, f: .7, k: .8 });                                                 // 目の まわり
  paint.push({ c: o.noseC || skinD, p: noseW, r: R * .2 * (o.noseR || 1), f: .6, k: .8 });                                                   // はな
  paint.push({ c: shade(face, .3), p: mouthW, r: R * .46, sy: .12, sx: .5, f: .6, k: .6 });                                                  // 口の 線
  paint.push({ c: o.handsC ? shade(o.handsC, .6) : shade(face, .46), fn: (x, y, z, nx, ny, nz) => handSkin([x, y, z], [nx, ny, nz]) });       // 手の ひら・指
  paint.push({ c: o.feetC ? shade(o.feetC, .62) : shade(face, .5), fn: (x, y, z, nx, ny, nz) => footSkin([x, y, z], [nx, ny, nz]) });        // 足の うら・指
  const g = [{ hq: 1, prims: B, zones, furZones, furRes: .86, mat: { kind: 'fur', col: f, belly: o.l || mixc(f, d, .35), b0: o.b0 ?? .05, b1: o.b1 ?? .4, stripes: !!o.stripe, pat: o.pat, pc: o.pc || dark(f, .4), ps: o.ps, pk: o.pk, paint }, fur }];
  /* ---- 毛の かざり：前がみ・長い かみ・ひげ・たてがみ（頭や どうの わくに のせる） ---- */
  /* かみの 毛は 顔に かぶせない：前は 短く、後ろへ ながす（目が 毛に うもれない ように） */
  const hairLen = (x, y, z) => { const hl = toL(Fh, [x, y, z]); return .22 + .78 * sstep(.3, -.4, hl[0]); };
  const hairFlow = () => add(mul(Fh.M[0], -.8), [0, -.6, 0]);
  if (o.fringe && !o.hair) G2.push({ hq: 1, furZones: [], furRes: .62, prims: place([e([-.1, .1, 0], [1.08, 1.1, 1.08 * hwK]), e([1.0, -.62, 0], [1.5, 1.0, 1.7 * hwK], { sub: 1, k: .06 })], Fh), mat: { kind: 'fur', col: o.fringe === 1 ? f : o.fringe, belly: shade(o.fringe === 1 ? f : o.fringe, .7) }, fur: { len: .1, layers: 8, gravity: .03, comb: .35, under: .5, lenAt: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return 1 - .55 * sstep(.15, .6, hl[0]) * sstep(.95, .6, hl[1]); }, flow: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return hl[0] > .2 ? add(mul(Fh.M[0], .25), [0, -.9, 0]) : hairFlow(); } } });
  if (o.hair) G2.push({ hq: 1, furZones: [], furRes: .62, prims: [...place([e([o.fringe ? -.26 : -.4, .2, 0], [1.02, 1.1, 1.13 * hwK])], Fh), ...place([c(toW(Fh, [-.5, 0, 0]), tw([-.3, .55, 0]), R * 1.0, R * .9, { k: .1 })], W0)], mat: { kind: 'fur', col: o.hair === 1 ? f : o.hair, belly: o.hair === 1 ? d : o.hair }, fur: { len: .17, layers: 9, gravity: .07, comb: .45, under: .6, lenAt: hairLen, flow: hairFlow } });
  if (o.beard) { const bl = o.beardL || 1, ry = .42 * bl; G2.push({ hq: 1, furZones: [], furRes: .62, prims: place([c([.86, -.84, 0], [.8, -.84 - ry * 1.9, 0], .4, .1, { k: .14 }), e([.66, -.74, .44 * hwK], [.3, .3, .22], { m: 1, k: .14 }), e([.92, -.8, 0], [.3, .2, .46 * hwK], { k: .12 })], Fh), mat: { kind: 'fur', col: o.beard, belly: shade(o.beard, .72), b0: -.6, b1: .5 }, fur: { len: .085 * bl, layers: 9, gravity: .05, comb: .6, under: .45, lenAt: (x, y, z, nx, ny) => .25 + .75 * sstep(.4, -.3, ny), flow: () => [.1, -1, 0] } }); }
  if (o.mane) G2.push({ prims: place([e([-.04, .95, 0], [.32, .28, .52 * shw])], FT), mat: { kind: 'fur', col: o.mane, belly: o.mane }, fur: { len: .18, layers: 8, gravity: .05 } });
  g.push(...G2);
  /* ---- 目：白目の ある 大きな 目。まぶたで やさしい 表じょうに ---- */
  const er = H.eyeR * R, gl = o.glow ? .5 : 0;
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: eyeW(sg), r: er, dir: dirW(Fh, [1, .02, sg * .2]), iris: o.eye || '#7a4a1e', ir: gl ? 70 : 62, pr: gl ? .32 : .4, sclera: gl ? mixc(o.eye || '#ff4030', '#ffffff', .6) : '#e6d9c6', glow: gl, halo: gl ? 3.4 : 0, lid: shade(face, .45), openU: gl ? .56 : .47, openL: .36, tilt: (gl ? -.12 : .16) * sg, blink: sg > 0 ? 0 : .02 });
  /* ---- つめ：指先から 生やす（短く 太い）。claws＝長い かぎづめ ---- */
  const ck = o.claws ? 1 + (o.claws === true ? 1 : o.claws) * 1.4 : 1, nail = o.nail || (o.claws ? '#e9dcc0' : '#3a2a22');
  for (const [h, F, mir] of [[hR, FhR, -1], [hL, FhL, 1]]) for (const t of h.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: t.r * HS * 1.25 * ck, r: t.r * HS * .8, curve: .3 + (ck > 1 ? .2 : 0), tip: ck > 1 ? .12 : .55, th: ck > 1 ? undefined : .5, wd: ck > 1 ? undefined : 1.05, col: nail });
  for (const [ft, F, mir] of [[fR, FfR, -1], [fL, FfL, 1]]) for (const t of ft.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1] + t.r * .35, t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: t.r * 1.15 * (ck > 1 ? 1.6 : 1), r: t.r * .8, curve: .3, tip: .55, th: .5, wd: 1.1, col: nail });
  /* ---- きば・つの・頭の 葉・こけ・雪・におい（頭の 向きに 合わせる） ---- */
  const mzx = .14 * ((o.mz || 1) - 1);
  if (o.fangs) for (const sg of [1, -1]) ex.push({ t: 'claw', p: toW(Fh, [1.1 + mzx, -.5, sg * .2]), d: dirW(Fh, [.1, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .3 * (o.fangs === true ? 1 : o.fangs), r: R * .065, curve: .2, col: '#fffdf2' });
  if (o.tusks) for (const sg of [1, -1]) ex.push({ t: 'claw', p: toW(Fh, [1.0 + mzx, -.62, sg * .3]), d: dirW(Fh, [.35, 1, sg * .2]), c: dirW(Fh, [-1, 0, 0]), len: R * .6, r: R * .075, curve: .35, col: '#fffdf2' });
  if (o.horn) { const tmp = []; horns(tmp, o.horn, [0, 0], (o.hs || 1) * (o.hornS || 1.2), o.hornCol || '#e9dcc0', { z: .12, len: o.hornL || 1 }); const F2 = { o: toW(Fh, [-.1, .92 + .3 * (o.cone || 0), 0]), M: Fh.M, s: 1 };
    for (const q of unmirrorX(tmp)) { if (q.pts) q.pts = q.pts.map(p => toW(F2, p)); if (q.p) q.p = toW(F2, q.p); ex.push(q); } }
  const topW = toW(Fh, H.top);
  if (o.leaves) ex.push({ t: 'tuft', p: [topW[0], topW[1] - .04, topW[2]], col: o.leaves === 1 ? '#5aa04a' : o.leaves });
  if (o.moss) ex.push({ t: 'moss', pts: [tw([-.1, .98, sw * .6]), tw([-.3, .82, -sw * .3]), toW(Fh, [-.1, 1.0, 0]), tw([-.22, .72, sw * .8])], col: o.moss === 1 ? '#6aa84a' : o.moss });
  if (o.snow) ex.push({ t: 'moss', pts: [tw([-.02, 1.02, sw]), tw([-.02, 1.02, -sw]), toW(Fh, [-.06, 1.1, 0])], col: '#ffffff', snow: 1 });
  if (o.smell) ex.push({ t: 'smell' });
  if (o.cape) ex.push({ t: 'cape', col: o.cape, top: tw([0, .96, 0])[1], len: 1.1 * (o.ht || 1), r0: .42 * bl });
  if (RG.pose === 'hang') { const hy = Math.max(wrR[1], wrL[1]) + .2, x0 = RG.FT.o[0]; ex.push({ t: 'limb', pts: [[x0 - .2, hy - .04, -1.25], [x0, hy, 0], [x0 + .1, hy - .06, 1.3]], r0: .1, r1: .07, col: '#6b4a2e', mat: 'wood' }, { t: 'tuft', p: [x0, hy + .04, 1.1], col: '#3f8a3a', n: 4 }, { t: 'tuft', p: [x0 - .1, hy + .06, -1.0], col: '#4a9a44', n: 4 }); }
  const handTip = toW(FhR, [1, -.2, 0]), nk = tw([.16, .86, 0]);
  /* こしぬの（前と 後ろの たれ）と 金の おび */
  if (o.loin) { for (const fx of [.3, -.3]) ex.push({ t: 'poly', pts: [tw([fx, .08, .22]), tw([fx * 1.12, -.5, .18]), tw([fx * 1.18, -.6, 0]), tw([fx * 1.12, -.5, -.18]), tw([fx, .08, -.22])], col: o.loin }); ex.push({ t: 'mesh', g: 'torus', p: tw([0, .1, 0]), s: [.37 * bl, .04], col: o.loinPc || '#e8c040', mat: 'metal', r: [1.57, 0, 0] }); }
  return {
    groups: g, eyes, extras: ex, lid: face, scale: s, anim: { sway: .02, core: 1.4, breathe: .02 },
    anchors: { top: [topW[0], topW[1] - .04, topW[2]], topR: R * .95, neck: nk, neckR: .4, scarfTail: tw([.56, .6, .16]), cape: { p: tw([-.52, 1.0, 0]), w: 1.5, h: Math.min(1.32, tw([-.52, 1.0, 0])[1] - .25 - (RG.g0 || 0)), tilt: -.12 - RG.lean * .8, wrap: .42, clasp: tw([.52, .84, 0]), claspR: .06 }, back: tw([-.36, .6, 0]), h: Math.max(topW[1], wrR[1], wrL[1]) + .08, hand: handTip, hp: hc, hs: o.hs || 1, R, foot: toW(FfR, [.3, -.1, 0]) },
  };
}

/* =====================================================================
   かぎづめの 手（3本指＋親指）：X＝指先、Y＝手の こう、Z＝親指がわ。大きさ 1＝手首から 指先
   ===================================================================== */
function handClaw(curl = .3, spread = .24) {
  const P = [], tips = [];
  P.push(e([.2, 0, 0], [.22, .095, .2], { k: .07 }));
  [[-.19, .88, .078], [0, .98, .084], [.19, .9, .078]].forEach(([z, L, r]) => {
    let p = [.36, 0, z], a = curl * .4; const sz = (z / .17) * spread, seg = [.25 * L, .2 * L, .15 * L];
    for (let j = 0; j < 3; j++) {
      const d = [Math.cos(a), -Math.sin(a), sz * (j ? .4 : 1)], q = add(p, mul(d, seg[j]));
      P.push(c(p, q, r * (1 - j * .1), r * (1 - (j + 1) * .1), { k: .02 }));
      if (j < 2) P.push(e(q, [r * .98, r * .92, r * .98], { k: .015 }));        // 指の 関節
      else tips.push({ p: q, d: norm(d), up: [Math.sin(a), Math.cos(a), 0], r: r * .7 });
      p = q; a += curl;
    }
  });
  { const p = [.16, -.03, .17], d0 = norm([.5, -.25, .8]), q = add(p, mul(d0, .2)), d1 = norm([.8, -.4, .45]), q2 = add(q, mul(d1, .16)); P.push(c(p, q, .066, .058, { k: .03 }), c(q, q2, .058, .048, { k: .02 })); tips.push({ p: q2, d: d1, up: [0, 1, 0], r: .046 }); }
  return { prims: P, tips };
}
/* つま先で 立つ 足（3本指＋後ろの 小さい 指）：原点＝指の つけ根（地面）、X＝前、Y＝上。大きさ 1＝足の 長さ */
function footClaw(spread = .32) {
  const P = [], tips = [];
  P.push(e([0, .13, 0], [.24, .14, .25], { k: .08 }));
  [[-.2, .82, .095], [0, .96, .105], [.2, .86, .095]].forEach(([z, L, r]) => {
    const d = norm([1, 0, (z / .2) * spread]), p = [.12, .11, z * .8], m = add(add(p, mul(d, L * .45)), [0, .045, 0]), q = add(m, mul(norm([d[0], -.2, d[2]]), L * .42));
    P.push(c(p, m, r, r * .96, { k: .03 }), c(m, q, r * .96, r * .8, { k: .03 }), e(m, [r, r * .95, r], { k: .02 }));
    tips.push({ p: q, d: norm([d[0], -.16, d[2]]), up: [0, 1, 0], r: r * .68 });
  });
  { const p = [-.12, .15, -.1], q = [-.34, .1, -.17]; P.push(c(p, q, .08, .065, { k: .03 })); tips.push({ p: q, d: norm(sub(q, p)), up: [0, 1, 0], r: .046 }); }
  return { prims: P, tips };
}
/* 頭（チュパカブラ）：後ろへ 長い 頭・みじかい はな先・大きな 目の くぼみ。頭の 半径＝1 */
function headChupa(o = {}) {
  const P = [], er = o.eyeR ?? .31;
  P.push(e([-.12, .12, 0], [1.0, .84, .84], { k: .2 }));                                   // 頭の はち
  P.push(e([-.62, .3, 0], [.62, .56, .62], { k: .3 }));                                     // 後ろへ のびた 頭
  P.push(e([.7, -.24, 0], [.52, .36, .44], { k: .2 }));                                     // はな先（マズル）
  P.push(e([1.08, -.2, 0], [.17, .15, .22], { k: .1 }));                                    // はなの 先
  P.push(e([1.2, -.14, .1], [.06, .05, .055], { m: 1, sub: 1, k: .035 }));                  // はなの あな
  P.push(e([.42, .42, .5], [.42, .17, .3], { m: 1, k: .09, rot: [-.55, 0, -.25] }));        // 目の 上の 出っぱり（つり上げる）
  P.push(e([.38, -.3, .5], [.36, .28, .24], { m: 1, k: .14 }));                             // ほお
  P.push(e([.42, -.55, 0], [.6, .2, .42], { k: .14 }));                                     // 下あご
  P.push(e([.9, -.46, 0], [.2, .1, .26], { k: .07 }));                                      // 上くちびるの 先
  /* 口：よこへ 長く、はしが 上がる（にやり） */
  const N = 10, mp = (t, sg) => { const u = t * t; return [1.26 - .82 * t, -.42 + .0 * t + .16 * u, sg * (.02 + .5 * Math.pow(t, .8))]; };
  for (const sg of [1, -1]) for (let i = 0; i < N - 1; i++) P.push(c(mp(i / (N - 1), sg), mp((i + 1) / (N - 1), sg), .082, .074, { sub: 1, k: .11 }));
  const ey = [.43, .07, .47];
  P.push(e([ey[0] + .1, ey[1], ey[2] + .07], [er * .98, er * .96, er * .98], { m: 1, sub: 1, k: .06 }));   // 目の くぼみ
  P.push(e([-.5, .22, .78], [.34, .13, .06], { m: 1, k: .05, rot: [.35, .45, 0] }));        // 小さな 耳（後ろへ ながれる ひれ）
  return { prims: P, eye: ey, eyeR: er, top: [-.25, .98, 0], snout: [1.25, -.2, 0], fang: [1.02, -.47, .16], crest: [[-.05, .9, 0], [-.5, .84, 0], [-.95, .62, 0]] };
}
/* =====================================================================
   2本足・小がたの かいぶつ（チュパカブラ）：しゃがんで 前かがみ、つま先立ち、長い しっぽ、せなかの トゲ
   ===================================================================== */
export function bipedH(o) {
  if (o.head !== 'lizard') return biped(o);
  const s = o.k || 1, col = o.c || '#7c9a7a', bel = o.l || light(col, .35), sp = o.spines || '#8a4fbf';
  const B = [], ex = [], eyes = [];
  /* ---- ほね組み：右足（+z）を 少し 前に。右手は 上げて、左手は 下げる ---- */
  const hipY = .8;
  const hipR = [-.04, hipY, .15], kneeR = [.3, .57, .21], hockR = [-.02, .31, .2], ballR = [.2, .0, .21];
  const hipL = [-.1, hipY, -.15], kneeL = [.16, .55, -.21], hockL = [-.2, .33, -.2], ballL = [.0, .0, -.21];
  const shR = [.2, 1.13, .16], elR = [.32, .92, .26], wrR = [.52, 1.02, .2];
  const shL = [.2, 1.11, -.16], elL = [.25, .87, -.26], wrL = [.45, .8, -.21];
  const TL = (o.tl || 1), tail = [[-.2, .8, 0], [-.48, .68, 0], [-.48 - .3 * TL, .52, .03], [-.48 - .54 * TL, .45, .08], [-.48 - .74 * TL, .5, .13], [-.48 - .86 * TL, .62, .16]];
  /* ---- どう体：前かがみの 背骨（こし → せなか → むね → 首） ---- */
  B.push(...place([
    e([-.08, .82, 0], [.19, .18, .19], { k: .16 }),                               // こし
    e([-.02, .93, 0], [.22, .18, .18], { k: .16, rot: [0, .5, 0] }),              // おなか
    e([.12, 1.08, 0], [.24, .17, .165], { k: .16, rot: [0, .62, 0] }),            // むね（ろっ骨）
    e([.2, 1.13, .13], [.085, .09, .07], { m: 1, k: .08 }),                       // 肩
    ...chain([[-.18, .93, 0], [-.06, 1.07, 0], [.07, 1.2, 0], [.22, 1.3, 0]], [.05, .055, .055, .05], .07),   // 背骨の もり上がり
    ...chain([[.25, 1.2, 0], [.34, 1.3, .01], [.4, 1.37, .02]], [.105, .085, .09], .09),                       // 首
    ...chain(tail, [.125, .1, .078, .06, .047, .038], .08),                       // しっぽ
  ], W0));
  const arm = (S, El, Wr) => [...chain([S, El], [.072, .052], .05), e(El, [.053, .053, .053], { k: .03 }), ...chain([El, lerp(El, Wr, .3), Wr], [.05, .056, .04], .04)];
  B.push(...place(arm(shR, elR, wrR), W0), ...place(arm(shL, elL, wrL), W0));
  const leg = (H, K, A, Bl) => [...chain([H, add(lerp(H, K, .5), [0, .02, 0]), K], [.15, .13, .075], .09), c(add(H, [-.05, -.02, 0]), add(lerp(H, K, .6), [-.04, -.01, 0]), .12, .085, { k: .08 }),
    e(add(K, [.02, .0, 0]), [.078, .082, .076], { k: .04 }), ...chain([K, lerp(K, A, .35), A], [.08, .078, .052], .05), c(add(K, [-.04, -.03, 0]), add(lerp(K, A, .5), [-.025, .0, 0]), .07, .05, { k: .05 }),
    e(add(A, [-.02, .0, 0]), [.062, .062, .056], { k: .03 }), ...chain([A, add(Bl, [-.02, .1, 0])], [.05, .058], .04)];
  B.push(...place(leg(hipR, kneeR, hockR, ballR), W0), ...place(leg(hipL, kneeL, hockL, ballL), W0));
  /* ---- 手・足・頭 ---- */
  const HS = .255, FS = .31, hR = handClaw(.26, .26), hL = handClaw(.4, .2), fR = footClaw(), fL = footClaw();
  const FhR = frameDir(wrR, [.45, -.85, .1], [1, .45, 0], HS), FhL = frameDir(wrL, [.55, -.8, -.05], [1, .55, 0], HS);
  const FfR = FR(ballR, rot(.16, 0, 0), FS), FfL = FR(ballL, rot(-.12, 0, 0), FS);
  const handRW = place(hR.prims, FhR, -1), handLW = place(hL.prims, FhL, 1), footRW = place(fR.prims, FfR, -1), footLW = place(fL.prims, FfL, 1);
  const R = .2 * (o.hs || 1), hc = [.45, 1.42, .03], Fh = FR(hc, rot(o.turn ?? .42, .08, .12), R), H = headChupa({});
  const headW = place(H.prims, Fh);
  B.push(...handRW, ...handLW, ...footRW, ...footLW, ...headW);
  const zones = [zoneOf(headW, .0112, .05), zoneOf(handRW, .0102, .05), zoneOf(handLW, .0102, .05), zoneOf(footRW, .014, .05), zoneOf(footLW, .014, .05)];
  /* ---- 色：せなかは こく、おなか・のど・うでの 内がわは 明るく。目の まわりと 手足の 先は こい。背骨に そって トゲの 色 ---- */
  const eyeW = sg => toW(Fh, [H.eye[0], H.eye[1], H.eye[2] * sg]), spineL = [[.3, 1.5, .02], [.22, 1.32, 0], [.08, 1.2, 0], [-.06, 1.07, 0], [-.18, .93, 0], ...tail];
  const dSpine = p => { let d = 9; for (let i = 0; i < spineL.length - 1; i++) d = Math.min(d, dSeg(p, spineL[i], spineL[i + 1])); return d; };
  const paint = [...(o.paint || [])];
  paint.push({ c: shade(col, .6), top: 1, n0: -.15, n1: .7, f: .2, k: .8 });                                    // せなか
  paint.push({ c: bel, under: 1, n0: -.1, n1: .6, k: .85 });                                                    // 下がわ
  paint.push({ c: bel, p: [.24, 1.02, 0], r: .22, sy: 1.3, sz: .6, f: .6, k: .8 });                             // むね
  paint.push({ c: bel, p: toW(Fh, [.3, -.85, 0]), r: R * .7, f: .6, k: .7 });                                   // のど・あご
  paint.push({ c: mixc(shade(col, .55), sp, .5), fn: (x, y, z, nx, ny) => sstep(.14, .03, dSpine([x, y, z])) * sstep(-.2, .4, ny - nx * .3) * .85 });   // 背骨に そって むらさき
  for (const sg of [1, -1]) paint.push({ c: shade(col, .5), p: eyeW(sg), r: R * .56, f: .5, k: .8 });           // 目の まわり
  paint.push({ c: shade(col, .6), p: toW(Fh, [1.15, -.18, 0]), r: R * .2, f: .5, k: .7 });                       // はなの 先
  paint.push({ c: dark(col, .34), fn: (x, y, z) => { const q = toL(Fh, [x, y, z]); return (q[0] > .3 && q[0] < 1.3 && Math.abs(q[2]) < .55) ? sstep(.17, .03, Math.abs(q[1] - (-.42 + .16 * Math.pow(Math.max(0, (1.26 - q[0]) / .82), 2)))) * .7 : 0; } });  // 口の 線
  for (const J of [elR, elL, kneeR, kneeL, hockR, hockL]) paint.push({ c: shade(col, .68), p: J, r: .1, f: .7, k: .55 });   // 関節
  for (const [F, S2] of [[FhR, HS], [FhL, HS]]) paint.push({ c: shade(col, .62), p: toW(F, [.75, 0, 0]), r: S2 * .55, f: .8, k: .7 });   // 指先
  for (const F of [FfR, FfL]) paint.push({ c: shade(col, .62), p: toW(F, [.5, .08, 0]), r: FS * .62, f: .8, k: .7 });                    // つま先
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'skin', col, belly: mixc(col, bel, .5), b0: .0, b1: .3, pat: 'mottle', pc: shade(col, .72), ps: 1.2, pk: .4, paint, bump: .3, uvS: 3.2 } }];
  /* ---- 目：大きく 光る 赤い 目。目じりを 上げて いたずらっぽく ---- */
  const er = H.eyeR * R * .96;
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: eyeW(sg), r: er, dir: dirW(Fh, [1, .06, sg * .58]), iris: o.eye || '#ff4d4d', ir: 66, pr: .36, pupil: 'oval', sclera: '#ffe2d2', rim: '#5a0d12', glow: .42, halo: 3.2, lidR: 1.045, lid: shade(col, .62), openU: .7, openL: .5, tilt: -sg * .3, blink: sg > 0 ? 0 : .03 });
  /* ---- つめ・きば・トゲ：どれも つけ根を 体に うめて 生やす ---- */
  const clawC = '#efe6d2';
  for (const [h, F, mir] of [[hR, FhR, -1], [hL, FhL, 1]]) for (const t of h.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: HS * .2 * (o.claws || 1), r: t.r * HS * .9, curve: .45, col: clawC });
  for (const [ft, F, mir] of [[fR, FfR, -1], [fL, FfL, 1]]) for (const t of ft.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: [0, -1, 0], len: FS * .2, r: t.r * FS * .9, curve: .45, col: clawC });
  if (o.fangs !== 0) for (const sg of [1, -1]) ex.push({ t: 'claw', p: toW(Fh, [H.fang[0], H.fang[1], H.fang[2] * sg]), d: dirW(Fh, [.12, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .3, r: R * .075, curve: .25, col: '#fffdf2' });
  /* せなかの トゲ：頭の てっぺん → 首 → せなか → しっぽの つけ根。肩の あたりが いちばん 大きい */
  const quill = (p, n, L) => ex.push({ t: 'claw', p: add(p, mul(n, -.01)), d: norm(add(n, [-.55, .1, 0])), c: [-1, -.25, 0], len: L * 1.15, r: L * .3, curve: .5, tip: .04, wd: .5, col: shade(sp, .7), rough: .4 });
  for (const [i, q] of H.crest.entries()) quill(toW(Fh, q), dirW(Fh, [-.2 - i * .25, 1, 0]), R * (.62 + i * .16));
  const back = [[.24, 1.325, 0], [.15, 1.265, 0], [.06, 1.215, 0], [-.03, 1.13, 0], [-.11, 1.04, 0], [-.19, .955, 0], [-.3, .87, 0], [-.44, .76, 0], [-.6, .665, .01], [-.76, .585, .03]];
  back.forEach((q, i) => { const a = back[Math.max(0, i - 1)], b = back[Math.min(back.length - 1, i + 1)], t = norm(sub(b, a)), n = norm([t[1], -t[0], 0]); quill(q, n[1] < 0 ? mul(n, -1) : n, (.1 + .13 * Math.sin(Math.min(1, i / 9) * Math.PI) ** .7 * (i < 5 ? 1.15 : .8)) * (o.spineL || 1)); });
  const top = toW(Fh, H.top), handTip = toW(FhR, [.9, -.1, 0]);
  return {
    groups: g, eyes, extras: ex, lid: col, scale: s, anim: { sway: .03, core: 1.2 },
    anchors: { top, topR: R * .9, neck: [.33, 1.28, .01], neckR: .105, neckAxis: [.55, .83, 0], scarfTail: [.4, 1.14, .1], cape: { p: [.17, 1.39, 0], w: .66, h: .6, tilt: -.55, wrap: .3, top: .7, clasp: [.38, 1.2, 0], claspR: .035 }, back: [-.1, 1.0, 0], h: top[1] + .12, hand: handTip, snout: toW(Fh, H.snout), hp: hc, hs: o.hs || 1, R, shY: 1.13, hipY, sz: 1, foot: toW(FfR, [.4, .1, 0]) },
  };
}

/* =====================================================================
   2本足の 手足（共通）：crea.js の biped() から よぶ
   うで＝肩・二のうで・ひじ・前うで・手首・指の ある 手 ／ 足＝太もも・ひざ・すね・足首・指の ある 足
   ===================================================================== */
/* まんがの 手（指3本＋親指）：小さくても 指が つぶれない 太さ。fist＝にぎる */
function handToon(curl = .35, spread = .2) {
  const P = [], tips = [];
  P.push(e([.22, 0, 0], [.25, .12, .23], { k: .08 }));
  [[-.2, .86, .092], [0, .96, .1], [.2, .88, .092]].forEach(([z, L, r]) => {
    let p = [.38, 0, z], a = curl * .5; const sz = (z / .2) * spread, seg = [.26 * L, .2 * L, .15 * L];
    for (let j = 0; j < 3; j++) { const d = [Math.cos(a), -Math.sin(a), sz * (j ? .4 : 1)], q = add(p, mul(d, seg[j])); P.push(c(p, q, r * (1 - j * .07), r * (1 - (j + 1) * .07), { k: .025 })); if (j === 2) tips.push({ p: q, d: norm(d), up: [Math.sin(a), Math.cos(a), 0], r: r * .72 }); p = q; a += curl; }
  });
  { const p = [.18, -.03, .19], d0 = norm([.5, -.25, .8]), q = add(p, mul(d0, .2)), d1 = norm([.8, -.4, .45]), q2 = add(q, mul(d1, .15)); P.push(c(p, q, .085, .078, { k: .03 }), c(q, q2, .078, .068, { k: .02 })); tips.push({ p: q2, d: d1, up: [0, 1, 0], r: .05 }); }
  return { prims: P, tips };
}
export function armHQ(S, El, Wr, r, sg, o = {}) {
  const pr = [], ex = [], u = lerp(S, El, .45), f1 = lerp(El, Wr, .3);
  if (!o.sleeve) pr.push(e(S, [r * 1.45, r * 1.4, r * 1.35], { k: r * .9 }));
  pr.push(...chain([S, u, El], [r * 1.18, r * 1.12, r * .9], r * .6), e(El, [r * .92, r * .92, r * .92], { k: r * .4 }), ...chain([El, f1, Wr], [r * .95, r * 1.02, r * .7], r * .5));
  const HS = o.handS || r * 3.0, h = handToon(o.curl ?? .38, o.spread ?? .2), F = frameDir(Wr, o.hdir || add(norm(sub(Wr, El)), [.04, -.1, 0]), o.yh || [.3, 0, sg], HS), W = place(h.prims, F, sg > 0 ? -1 : 1), mir = sg > 0 ? -1 : 1;
  regZone(W, Math.max(.0092, HS * .042), .025); regJoint(El, r * 2);
  if (o.claws) for (const t of h.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: HS * .3 * (o.claws === true ? 1 : o.claws), r: t.r * HS * .85, curve: .45, col: o.clawCol || '#e9dcc0' });
  return { prims: [...place(pr, W0), ...W], extras: ex, tip: toW(F, [.9, -.1, 0]) };
}
/* 足：kind='plant'（かかとを つく 人の 足）／'digi'（つま先立ち：ヤギ・鳥・けもの）。hoof＝ひづめ */
export function legHQ(Hp, r, sg, o = {}) {
  const pr = [], ex = [], hoof = [], z = Hp[2], dx = o.dx || 0, g0 = o.g0 || 0, lf = (o.lift || 0) + g0, fs = o.footS || r * 3.4;
  let W = [], tipP;
  if (o.kind === 'digi') {
    const hh = Hp[1] - g0, K = [Hp[0] + .14 + dx * .4, g0 + hh * .62, z + sg * .03], A = [Hp[0] - .08 + dx * .8, g0 + hh * .28, z + sg * .03], G = [Hp[0] + .05 + dx, lf, z + sg * .03];
    pr.push(...chain([Hp, lerp(Hp, K, .5), K], [r * 1.5, r * 1.35, r * .95], r * .7), e(add(K, [.02, 0, 0]), [r * .9, r * .95, r * .88], { k: r * .4 }), ...chain([K, lerp(K, A, .4), A], [r * .95, r * .88, r * .58], r * .5), c(add(K, [-.03, -.03, 0]), add(lerp(K, A, .5), [-.02, 0, 0]), r * .8, r * .5, { k: r * .5 }), e(add(A, [-.015, 0, 0]), [r * .66, r * .68, r * .6], { k: r * .3 }));
    regJoint(K, r * 2); regJoint(A, r * 1.6);
    if (o.hoof) { pr.push(c(A, [G[0] - .02, G[1] + .09, G[2]], r * .56, r * .6, { k: r * .3 })); hoof.push(...place([c([G[0] - .015, G[1] + .1, G[2]], [G[0] + .012, G[1] + r * .5, G[2]], r * .72, r * 1.0, { k: .02 }), e([G[0] + r * .8, G[1] + .03, G[2]], [r * 1.1, .07, r * .12], { sub: 1, k: .01 })], W0)); }
    else { pr.push(c(A, [G[0] - .05, G[1] + .1, G[2]], r * .56, r * .66, { k: r * .3 })); const ft = footClaw(), F = FR([G[0] - .04, G[1], G[2]], rot(sg * .14, 0, 0), fs); W = place(ft.prims, F, sg > 0 ? -1 : 1); const mir = sg > 0 ? -1 : 1;
      for (const t of ft.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: [0, -1, 0], len: fs * .2 * (o.claws === true ? 1.2 : o.claws || 1), r: t.r * fs * .9, curve: .45, col: o.clawCol || '#e9dcc0' }); }
    tipP = G;
  } else {
    const hh = Hp[1] - g0, K = [Hp[0] + .05 + dx * .55, g0 + hh * .52, z + sg * .015], A = [Hp[0] - .02 + dx, fs * .25 + lf, z + sg * .03];
    pr.push(...chain([Hp, lerp(Hp, K, .45), K], [r * 1.4, r * 1.3, r * .92], r * .7), e(add(K, [.02, 0, 0]), [r * .86, r * .92, r * .86], { k: r * .4 }), ...chain([K, lerp(K, A, .3), A], [r * .92, r * 1.0, r * .62], r * .5), c(add(lerp(K, A, .1), [-.03, 0, 0]), add(lerp(K, A, .5), [-.022, 0, 0]), r * .86, r * .56, { k: r * .5 }));
    regJoint(K, r * 2);
    if (o.hoof) { hoof.push(...place([c([A[0], A[1], A[2]], [A[0] + .03, .02 + lf, A[2]], r * .8, r * 1.15, { k: .02 })], W0)); }
    else if (!o.nofoot) { const ft = footApe(.6 * (o.foot || 1), .27 * (o.foot || 1) ** .5, .15, lf ? .5 : .08), sc = fs / .6, F = FR(A, rot(sg * .16, lf ? -.5 : 0, 0), sc); W = place(ft.prims, F, sg > 0 ? -1 : 1); }
    tipP = A;
  }
  if (W.length) regZone(W, Math.max(.0105, fs * .05), .025);
  if (hoof.length) regZone(hoof, .014, .03);
  return { prims: [...place(pr, W0), ...W], extras: ex, hoof, foot: tipP };
}

/* 鳥の 足：A＝つけ根、B＝足首。hang＝とびながら 下げる（指は 下向きに にぎる）／そうで なければ 地面に 立つ。指3本＋後ろ指、つめ つき */
export function birdLeg(A, B, r, sg, o = {}) {
  const fs = o.footS || r * 7.5, ft = footClaw(.46), pr = [c(A, lerp(A, B, .42), r * 2.0, r * 1.3, { k: r }), c(lerp(A, B, .42), B, r * 1.05, r * .92, { k: r * .6 }), e(B, [r * 1.2, r * 1.2, r * 1.15], { k: r * .4 })];
  const F = o.hang ? FR(add(B, [0, -fs * .1, 0]), rot(sg * .1, -1.05, 0), fs) : FR([B[0] - fs * .1, B[1] - fs * .13, B[2]], rot(sg * .16, 0, 0), fs), W = place(ft.prims, F, sg > 0 ? -1 : 1), mir = sg > 0 ? -1 : 1, ex = [];
  for (const t of ft.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: fs * .26, r: t.r * fs * .9, curve: .5, col: o.talon || '#2a2420' });
  const prims = [...place(pr, W0), ...W]; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const q of W) { const pts = q.t === 'e' ? [[q.c, Math.max(...q.r)]] : [[q.a, q.ra], [q.b, q.rb]]; for (const [pt, rr] of pts) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pt[k] - rr - .02); mx[k] = Math.max(mx[k], pt[k] + rr + .02); } }
  return { prims, extras: ex, zone: { min: mn, max: mx, h: Math.max(.0105, fs * .05) } };
}

/* ツメの ある 足（竜・きょうりゅう・ワニ・カメ など）：S＝つけ根、G＝足が 地面に つく 所、r＝太さ。
   hind＝後ろ足（ひざが 前、かかとが 後ろ）／sprawl＝よこへ 張り出す／pillar＝柱の ような 足（つめだけ）／paw＝ネコ型の 足先 */
export function clawLeg(S, G, r, sg, o = {}) {
  const pr = [], ex = [], L = Math.max(.15, S[1] - G[1]), z = G[2], col = o.clawCol || '#e9dcc0';
  if (o.pillar) { const K = [lerp(S, G, .5)[0] + (o.hind ? -.03 : .05) * L, G[1] + L * .52, z];
    pr.push(...chain([S, K, [G[0], G[1] + r * .9, z]], [r * 1.2, r * 1.06, r * 1.0], r * .5), e(add(K, [o.hind ? -.02 : .04, 0, 0]), [r * .9, r * .95, r * .9], { k: r * .3 }), e([G[0] + r * .1, G[1] + r * .42, z], [r * 1.18, r * .46, r * 1.14], { k: r * .3 }));
    for (const a of [-.6, 0, .6]) ex.push({ t: 'claw', p: [G[0] + Math.cos(a) * r * 1.02, G[1] + r * .26, z + Math.sin(a) * r], d: norm([Math.cos(a), -.25, Math.sin(a)]), c: [0, -1, 0], len: r * .5, r: r * .27, curve: .3, tip: .5, col });
    regJoint(K, r * 1.7); return { prims: place(pr, W0), extras: ex }; }
  let J1, J2;
  if (o.sprawl) { const d = o.hind ? -1 : 1; J1 = [S[0] + d * .12 * L + (G[0] - S[0]) * .3, S[1] + L * .12, lerp(S, G, .55)[2]]; J2 = [G[0] - d * .04, G[1] + L * .3, G[2] - sg * r * .2]; }
  else if (o.hind) { J1 = [S[0] + .26 * L, G[1] + L * .58, z * 1.03]; J2 = [G[0] - .2 * L, G[1] + L * .3, z]; }
  else { J1 = [S[0] - .16 * L, G[1] + L * .56, z]; J2 = [G[0] - .05 * L, G[1] + L * .24, z]; }
  pr.push(...chain([S, lerp(S, J1, .5), J1], [r * 1.3, r * 1.2, r * .92], r * .6), e(J1, [r * .92, r * .96, r * .9], { k: r * .35 }), ...chain([J1, lerp(J1, J2, .4), J2], [r * .95, r * .88, r * .66], r * .45), e(J2, [r * .7, r * .72, r * .66], { k: r * .3 }), c(J2, [G[0] - (o.paw ? .02 : .06 * L), G[1] + r * .8, G[2]], r * .62, r * .72, { k: r * .3 }));
  const fs = o.footS || r * 2.7, ft = o.paw ? pawCat() : footClaw(o.spread ?? .36), F = FR([G[0] - (o.paw ? 0 : fs * .12), G[1], G[2]], rot(sg * (o.toeOut ?? (o.sprawl ? .5 : .18)), 0, 0), fs), W = place(ft.prims, F, sg > 0 ? -1 : 1), mir = sg > 0 ? -1 : 1;
  for (const t of ft.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: [0, -1, 0], len: fs * (o.clawK ?? .22), r: t.r * fs * .9, curve: .45, col });
  regZone(W, Math.max(.013, fs * .055), .03); regJoint(J1, r * 1.9); regJoint(J2, r * 1.5);
  return { prims: [...place(pr, W0), ...W], extras: ex };
}

/* =====================================================================
   4本足の 体（共通）：どう（ろっ骨・こし・背骨）・肩の ほね・足（ひじ／ひざ／かかと）・足先（指／ひづめ）
   crea.js の quad() から よぶ。足は 4本 べつべつに 作るので、歩はばや 上げた 足で 立ち方を 変えられる
   ===================================================================== */
export const QPOSE = {
  stand: { stride: .045 }, walk: { stride: .13 }, trot: { stride: .2, lift: 'FL' }, heavy: { stride: .075 },
  prowl: { stride: .15, lift: 'FL', crouch: .1, headDrop: .2 }, proud: { stride: .05, lift: 'FL', head: .12 }, sniff: { stride: .1, headDrop: .32 },
};
export function quadBody(q) {
  const { sx, hx, lT, by, bg, ll, lt, chest, hip, belly, legK, sprawl, o, pose } = q;
  const L0 = [], ex = [], hoof = [], feet = [];
  const lr = .082 * lt, lr2 = .062 * lt, zl = (sprawl ? .3 : .165) * bg ** .6, mid = (sx + hx) / 2, len = sx - hx;
  const tuck = Math.max(0, Math.min(.34, (1.25 - bg) * .9)) * (o.tuck ?? 1), cr = (pose.crouch || 0);
  /* ---- どう：ろっ骨は 深く、おなかは こしへ 向かって 引きしまる。背骨は 肩で 高く、こしで 少し 下がる ---- */
  L0.push(e([sx - .03, by - .01 * bg, 0], [.32 * chest, .31 * bg * chest ** .5, .265 * bg * chest ** .4], { k: .18 }));
  L0.push(e([mid - .02, by + .02 - belly * .08 + tuck * .07, 0], [len * .62, (.25 - tuck * .22) * bg * (1 + belly * .35), (.24 - tuck * .1) * bg * (1 + belly * .3)], { k: .2 }));
  L0.push(e([hx + .02, by + .01, 0], [.27 * hip, .275 * bg * hip ** .5, .245 * bg * hip ** .4], { k: .18 }));
  L0.push(...chain([[hx - .12 * hip, by + .2 * bg, 0], [mid - .05, by + (.215 - tuck * .1) * bg, 0], [sx - .1, by + .25 * bg, 0], [sx + .1 * chest, by + .2 * bg, 0]], [.1 * bg, .095 * bg, .11 * bg, .1 * bg], .14));
  if (!sprawl && legK !== 'pillar') {
    L0.push(e([sx, by + .17 * bg, zl * .84], [.15 * chest, .22 * bg, .085 * bg], { m: 1, k: .1, rot: [0, -.3, .1] }));     // 肩の ほね
    L0.push(e([hx + .05, by - .04 * bg, zl * .8], [.2 * hip, .25 * bg, .11 * bg], { m: 1, k: .12, rot: [0, .3, 0] }));    // 太ももの つけ根
  }
  const st = pose.stride || 0, top = by - .06 * bg, bendK = 1 + cr * 2.2;
  const LEGS = [{ f: 1, sg: 1, dx: st, lift: pose.lift === 'FL' }, { f: 1, sg: -1, dx: -st }, { f: 0, sg: 1, dx: -st * .9 }, { f: 0, sg: -1, dx: st * .9 }];
  if (o.legs === 6) LEGS.push({ f: 1, sg: 1, dx: -st * .5, x0: mid, zo: .02 }, { f: 1, sg: -1, dx: st * .5, x0: mid, zo: .02 });
  const pawS = (o.pawS || 1) * .2 * lt ** .72, clawK = o.claws ? .2 * (o.claws === true ? 1 : o.claws) : legK === 'claw' ? .5 : (q.clawK ?? .14), clawC = o.clawCol || '#e9dcc0';
  const putPaw = (G, sg, yaw, pitch, S, kc) => { const pw = pawCat(), F = FR(G, rot(yaw * sg, pitch, 0), S), W = place(pw.prims, F); L0w.push(...W); regZone(W, Math.max(.0128, S * .075), .03);
    for (const t of pw.tips) ex.push({ t: 'claw', p: toW(F, t.p), d: dirW(F, t.d), c: dirW(F, [0, -1, 0]), len: S * kc, r: t.r * S * (kc > .3 ? 1.25 : 1), curve: .5, col: clawC }); };
  const L0w = [];
  for (const L of LEGS) {
    const z = L.sg * (zl + (L.zo || 0)), x0 = L.x0 ?? (L.f ? sx + .02 : hx), dx = L.dx, lf = L.lift ? .15 * ll : 0, pr = [];
    if (legK === 'pillar') {                                   /* 太い 柱の 足（ゾウ・サイ・カバ）：ひざを 少し 曲げ、足先に つめ */
      const K = [x0 + (L.f ? .03 : -.02) + dx * .45, lT * .52, z], A = [x0 + .01 + dx * .9, .16, z], G = [x0 + .035 + dx, 0, z];
      pr.push(...chain([[x0, top, z * .95], K, A], [lr * 1.3, lr * 1.14, lr * 1.08], .1), e(add(K, [L.f ? .03 : .02, 0, 0]), [lr * .95, lr * 1.0, lr * .95], { k: .05 }), e([G[0], .075, z], [lr * 1.32, .08, lr * 1.28], { k: .06 }));
      for (const a of [-.55, 0, .55]) ex.push({ t: 'claw', p: [G[0] + Math.cos(a) * lr * 1.15, .05, z + Math.sin(a) * lr * 1.1], d: norm([Math.cos(a), -.25, Math.sin(a)]), c: [0, -1, 0], len: lr * .5, r: lr * .3, curve: .3, tip: .5, col: o.nail || '#e6ddc8' });
      regJoint(K, lr * 1.8); feet.push(G);
    } else if (sprawl) {                                       /* よこへ 張り出す 足（トカゲ・ワニ） */
      const d = L.f ? 1 : -1, S0 = [x0, lT + .02, z * .5], E0 = [x0 + d * .07 + dx * .3, lT * .82 + .05, z + L.sg * .15], Wp = [x0 + d * .03 + dx * .8, .12, z + L.sg * .2], G = [x0 + d * .1 + dx, 0, z + L.sg * .21];
      pr.push(...chain([S0, E0, Wp], [lr * 1.3, lr * 1.05, lr * .8], .07), e(E0, [lr * 1.0, lr * 1.0, lr * 1.0], { k: .04 }));
      L0.push(...pr); putPaw(G, L.sg, .5, 0, pawS * 1.1, Math.max(clawK, .22)); regJoint(E0, lr * 1.8); feet.push(G); continue;
    } else if (legK === 'hoof') {                              /* ひづめの 足（ウマ・シカ・ヤギ）：ひざ・かかと・つなぎ・ひづめ */
      let F, G;
      if (L.f) { const E0 = [x0 - .05 * ll + dx * .2, lT * .8, z], K = [x0 + dx * .7, lT * .45 + lf * .4, z]; F = [x0 + dx * .95 + (lf ? -.06 : 0), .13 * ll ** .5 + lf * .75, z]; G = [x0 + .03 + dx + (lf ? -.1 : 0), lf * .6, z];
        pr.push(...chain([[x0, top, z * .95], E0], [lr * 1.7, lr * 1.15], .09), ...chain([E0, K], [lr * 1.08, lr * .74], .06), e(K, [lr * .84, lr * .88, lr * .8], { k: .03 }), ...chain([K, F], [lr * .68, lr * .62], .04)); regJoint(K, lr * 1.6); }
      else { const K = [x0 + .13 * ll * bendK + dx * .3, lT * .74, z * 1.04], A = [x0 - .1 * ll * bendK + dx * .8, lT * .47 + lf * .3, z]; F = [x0 - .04 + dx * .95, .13 * ll ** .5 + lf * .7, z]; G = [x0 - .01 + dx, lf * .6, z];
        pr.push(...chain([[x0 + .02, top, z * .9], K], [lr * 2.2, lr * 1.25], .1), e(add(K, [.02, 0, 0]), [lr * 1.05, lr * 1.1, lr * 1.0], { k: .04 }), ...chain([K, A], [lr * 1.1, lr * .72], .06), e(add(A, [-.015, .01, 0]), [lr * .78, lr * .84, lr * .74], { k: .03 }), ...chain([A, F], [lr * .66, lr * .62], .04)); regJoint(K, lr * 1.9); regJoint(A, lr * 1.5); }
      pr.push(e(F, [lr * .78, lr * .78, lr * .74], { k: .03 }), c(F, [G[0] - .01, G[1] + .07, z], lr * .62, lr * .7, { k: .03 }));
      const hp = [c([G[0] - .014, G[1] + .11, z], [G[0] + .014, G[1] + lr2 * .62, z], lr2 * .98, lr2 * 1.3, { k: .02 })];
      if (o.cloven ?? q.cloven) hp.push(e([G[0] + lr2 * 1.1, G[1] + .03, z], [lr2 * 1.5, .07, lr2 * .16], { sub: 1, k: .01 }));
      hoof.push(...place(hp, W0)); feet.push(G);
    } else {                                                   /* 指の ある 足（ネコ・イヌ・クマ など）：つま先で 立つ */
      let G;
      if (L.f) { const E0 = [x0 - .07 * ll * bendK + dx * .3, lT * .7 + .03, z], Wp = lf ? [x0 + .13 + dx * .6, lT * .52, z] : [x0 + .01 + dx * .82, lT * .33, z]; G = lf ? add(Wp, [.03, -.2 * ll, 0]) : [x0 + .05 + dx, 0, z];
        pr.push(...chain([[x0 - .01, top, z * .94], lerp([x0 - .01, top, z], E0, .5), E0], [lr * 1.7, lr * 1.45, lr * 1.12], .09), e(add(E0, [-.04, .01, 0]), [lr * .95, lr * 1.0, lr * .85], { k: .04 }),
          ...chain([E0, lerp(E0, Wp, .3), Wp], [lr * 1.1, lr * 1.08, lr * .82], .05), e(Wp, [lr * .86, lr * .86, lr * .8], { k: .03 }), c(Wp, add(G, lf ? [-.03, .07, 0] : [-.03, .09, 0]), lr * .8, lr * .9, { k: .04 }));
        regJoint(E0, lr * 1.8); putPaw(G, L.sg, .1, lf ? -1.1 : 0, pawS, clawK); }
      else { const K = [x0 + .15 * ll * bendK + dx * .35, lT * .64, z * 1.05], A = [x0 - .12 * ll * bendK + dx * .85, lT * .37, z]; G = [x0 - .02 + dx, 0, z];
        pr.push(...chain([[x0 + .02, top, z * .9], lerp([x0 + .02, top, z], K, .5), K], [lr * 2.2, lr * 1.9, lr * 1.2], .1), e(add(K, [.03, 0, 0]), [lr * 1.05, lr * 1.12, lr * 1.0], { k: .04 }),
          ...chain([K, lerp(K, A, .4), A], [lr * 1.08, lr * .95, lr * .62], .05), c(add(K, [-.05, -.04, 0]), add(lerp(K, A, .55), [-.03, 0, 0]), lr * .9, lr * .58, { k: .05 }), e(add(A, [-.02, .01, 0]), [lr * .68, lr * .72, lr * .64], { k: .03 }), c(A, add(G, [-.03, .09, 0]), lr * .6, lr * .82, { k: .04 }));
        regJoint(K, lr * 2); regJoint(A, lr * 1.5); putPaw(G, L.sg, .12, 0, pawS * 1.04, clawK); }
      feet.push(G);
    }
    L0.push(...pr);
  }
  const prims = [...place(L0, W0), ...L0w];
  if (hoof.length) regZone(hoof, .0165, .035);
  return { prims, extras: ex, hoof, feet, top };
}

/* =====================================================================
   ネコの 足先：原点＝足の うらの 中心（地面）、X＝前、Y＝上。大きさ 1＝足先の 長さ
   ===================================================================== */
/* ネコの 前足を 1つ おく（スフィンクスなど、ねそべった 体に 使う）。G＝地めんの 位置、+x 向き */
export function pawAt(G, yaw = 0, S = .2, kc = .16, col = '#e9dcc0') { const pw = pawCat(), F = FR(G, rot(yaw, 0, 0), S), W = place(pw.prims, F), ex = []; regZone(W, Math.max(.0128, S * .075), .03); for (const t of pw.tips) ex.push({ t: 'claw', p: toW(F, t.p), d: dirW(F, t.d), c: dirW(F, [0, -1, 0]), len: S * kc, r: t.r * S, curve: .5, col }); return { prims: W, extras: ex }; }
function pawCat() {
  const P = [], tips = [];
  P.push(e([-.05, .33, 0], [.5, .32, .44], { k: .1 }));
  [[.42, -.36, .19], [.56, -.13, .21], [.56, .13, .21], [.42, .36, .19]].forEach(([x, z, r]) => { P.push(e([x, .24, z], [r * 1.25, r * 1.05, r], { k: .035 })); tips.push({ p: [x + r * .95, .2, z], d: norm([1, -.45, z * .3]), up: [0, 1, 0], r: r * .34 }); });
  return { prims: P, tips };
}
/* 頭（大がたの ネコ）：はば広い 頭・四角い 口先・ひげの ふくらみ・丸い 耳。頭の 半径＝1 */
function headCat(o = {}) {
  const P = [], er = o.eyeR ?? .25;
  P.push(e([-.1, .08, 0], [1.0, .86, .95], { k: .2 }));                                     // 頭の はち
  P.push(e([.25, .34, 0], [.6, .4, .7], { k: .2 }));                                        // ひたい
  P.push(e([.4, .34, .42], [.36, .15, .3], { m: 1, k: .09, rot: [-.5, 0, -.2] }));          // 目の 上（まゆ）
  P.push(e([.2, -.32, .62], [.46, .38, .3], { m: 1, k: .16 }));                             // ほおの 毛の ふくらみ
  P.push(e([.72, -.2, 0], [.5, .34, .46], { k: .18 }));                                     // 口先（マズル）
  P.push(e([.96, -.02, 0], [.24, .16, .2], { k: .1 }));                                     // はなすじ
  P.push(e([1.2, -.1, 0], [.1, .095, .17], { k: .05 }));                                    // はな
  P.push(e([1.26, -.13, .09], [.05, .04, .05], { m: 1, sub: 1, k: .03 }));                  // はなの あな
  P.push(e([.98, -.32, .2], [.26, .21, .23], { m: 1, k: .07 }));                            // ひげの ふくらみ
  P.push(e([.68, -.52, 0], [.32, .16, .28], { k: .09 }));                                    // 下あご
  /* 口：はなの 下から 左右へ（ω の 形） */
  P.push(c([1.25, -.2, 0], [1.2, -.4, 0], .035, .035, { sub: 1, k: .04 }));
  const N = 5, mp = (t, sg) => [1.2 - .5 * t, -.4 - .1 * Math.sin(t * Math.PI) + .06 * t, sg * (.02 + .4 * t)];
  for (const sg of [1, -1]) for (let i = 0; i < N - 1; i++) P.push(c(mp(i / (N - 1), sg), mp((i + 1) / (N - 1), sg), .04, .04, { sub: 1, k: .05 }));
  const ey = [.5, .12, .47];
  P.push(e([ey[0] + .08, ey[1], ey[2] + .03], [er, er * .96, er], { m: 1, sub: 1, k: .06 }));  // 目の くぼみ
  P.push(e([-.3, .86, .58], [.14, .36, .31], { m: 1, k: .07, rot: [.5, 0, .25] }));           // 耳
  P.push(e([-.21, .88, .6], [.1, .25, .21], { m: 1, sub: 1, k: .05, rot: [.5, 0, .25] }));    // 耳の 内がわ
  return { prims: P, eye: ey, eyeR: er, top: [-.1, .98, 0], snout: [1.28, -.12, 0], nose: [1.24, -.08, 0], pad: [1.05, -.3, .3], ear: [-.17, .9, .62] };
}
/* =====================================================================
   4本足（大きな ネコ：ボドミンの けもの など）：しのび足。肩の ほねが 背中より 高く、頭は 低く、片方の 前足を 上げる
   ===================================================================== */
/* 頭（オオカミ）：長い 口先・立った 三角の 耳・ほおの 毛。口を あけて きばを 見せる。頭の 半径＝1 */
function headWolf(o = {}) {
  const P = [], er = .22, jaw = o.jaw ?? .26;
  P.push(e([-.1, .1, 0], [.95, .8, .86], { k: .2 }), e([.25, .36, 0], [.6, .36, .62], { k: .2 }));
  P.push(e([.4, .4, .4], [.36, .14, .28], { m: 1, k: .08, rot: [-.45, 0, -.28] }));         // まゆ（つり上がる）
  P.push(e([.05, -.3, .62], [.5, .42, .3], { m: 1, k: .16 }));                              // ほおの 毛
  P.push(e([.85, -.1, 0], [.78, .3, .38], { k: .18 }), e([1.1, .06, 0], [.5, .13, .24], { k: .1 }));   // 長い 口先・はなすじ
  P.push(e([1.6, -.02, 0], [.13, .11, .17], { k: .05 }), e([1.68, -.05, .09], [.05, .04, .05], { m: 1, sub: 1, k: .03 }));
  P.push(e([1.2, -.24, .2], [.36, .15, .2], { m: 1, k: .07 }));                             // 上くちびる
  P.push(e([.74, -.42 - jaw * .8, 0], [.72, .12, .3], { k: .08, rot: [0, -jaw, 0] }), e([1.32, -.5 - jaw * 1.5, 0], [.18, .09, .2], { k: .05, rot: [0, -jaw, 0] }));
  P.push(e([.95, -.32 - jaw * .45, 0], [.66, .05 + jaw * .36, .3], { sub: 1, k: .04 }), c([.4, -.34 - jaw * .2, .3], [.2, -.16, .42], .06, .04, { m: 1, sub: 1, k: .04 }));
  const ey = [.44, .2, .44];
  P.push(e([ey[0] + .08, ey[1], ey[2] + .03], [er, er * .96, er], { m: 1, sub: 1, k: .06 }));
  P.push(e([-.34, .98, .5], [.16, .5, .3], { m: 1, k: .07, rot: [.35, 0, .2] }), e([-.26, .98, .54], [.1, .36, .2], { m: 1, sub: 1, k: .05, rot: [.35, 0, .2] }));
  const teeth = []; for (const sg of [1, -1]) { teeth.push({ p: [1.42, -.3, sg * .15], d: [.08, -1, 0], l: .34, r: .06 }, { p: [1.3, -.52 - jaw * 1.4, sg * .13], d: [.1, 1, 0], l: .26, r: .05 }); for (let i = 0; i < 4; i++) teeth.push({ p: [1.2 - i * .2, -.3, sg * (.2 + i * .02)], d: [0, -1, 0], l: .11, r: .04 }); }
  const inMouth = hl => Math.hypot((hl[0] - .95) / .7, (hl[1] + .32 + jaw * .5) / (.1 + jaw * .44), hl[2] / .36);
  return { prims: P, eye: ey, eyeR: er, jaw, top: [-.1, 1.0, 0], snout: [1.7, -.04, 0], nose: [1.64, -.0, 0], pad: [1.3, -.24, .22], ear: [-.24, 1.0, .56], teeth, inMouth, tongue: [e([.9, -.5 - jaw * 1.0, 0], [.5, .05, .2], { k: .05, rot: [0, -jaw * .9, 0] })] };
}
export function quadH(o) {
  if (o.model === 'shisa') return shisaH(o);
  if (o.head !== 'cat' && o.model !== 'fenrir') return quad(o);
  const s = (o.big ? 1.2 : 1) * (o.k || 1), col = o.c || '#1d1c24', bel = o.l || light(col, .12), PR = o.pose2 === 'proud', WF = o.model === 'fenrir';
  const B = [], ex = [], eyes = [];
  /* ---- ほね組み ---- */
  const shR = PR ? [.44, .86, .18] : [.42, .8, .17], elR = PR ? [.36, .56, .2] : [.3, .52, .2], wrR = PR ? [.42, .26, .2] : [.44, .25, .2], pwR = PR ? [.46, 0, .2] : [.52, 0, .2];           // 右前足：前へ 出して ふんで いる
  const shL = PR ? [.44, .86, -.18] : [.42, .8, -.17], elL = PR ? [.42, .56, -.2] : [.38, .54, -.2], wrL = PR ? [.52, .27, -.2] : [.6, .36, -.2], pwL = [.58, 0, -.2];                            // 左前足：上げて いる（足先は 下向き）
  const hpR = [-.56, .82, .16], knR = [-.42, .5, .21], hkR = [-.78, .3, .19], phR = [-.7, 0, .19];     // 右後ろ足：後ろへ けった あと
  const hpL = [-.56, .82, -.16], knL = [-.3, .5, -.21], hkL = [-.52, .27, -.19], phL = [-.38, 0, -.19];// 左後ろ足：体の 下へ ふみ出す
  const TL = o.tl || 1, tail = PR ? [[-.7, .9, 0], [-.7 - .24 * TL, .98, .02], [-.7 - .4 * TL, 1.18, .06], [-.7 - .4 * TL, 1.42, .1], [-.7 - .27 * TL, 1.58, .14], [-.7 - .1 * TL, 1.58, .16]] : [[-.7, .88, 0], [-.7 - .27 * TL, .76, .02], [-.7 - .52 * TL, .56, .06], [-.7 - .74 * TL, .47, .1], [-.7 - .9 * TL, .56, .14], [-.7 - .93 * TL, .76, .16]], tr = o.tailR || 1;
  /* ---- どう体：むねは 深く、おなかは 引きしまる。肩の ほねは 背中より 上に 出る ---- */
  B.push(...place([
    e([.24, .74, 0], [.36, .29, .24], { k: .18 }),                                  // むね（ろっ骨）
    e([-.14, .74, 0], [.38, .22, .2], { k: .18 }),                                  // おなか
    e([-.5, .78, 0], [.26, .24, .22], { k: .18 }),                                  // こし
    e([.38, .9, .13], [.19, .24, .1], { m: 1, k: .1, rot: [0, -.35, .12] }),        // 肩の ほね（けんこう骨）
    e([-.5, .76, .14], [.24, .27, .13], { m: 1, k: .12, rot: [0, .3, 0] }),         // 太ももの つけ根
    ...chain([[-.62, .92, 0], [-.2, .93, 0], [.2, .97, 0], [.5, .93, 0]], [.1, .1, .11, .12], .12),   // 背骨の 線
    ...chain(PR ? [[.5, .88, 0], [.7, .98, .02], [.86, 1.07, .04]] : [[.5, .86, 0], [.72, .87, .02], [.9, .85, .04]], [.2, .17, .15].map(v => v * (WF ? 1.15 : 1)), .14),                    // 首（太く 前へ）
    ...chain(tail, [.085, .075, .066, .06, .056, .05].map(v => v * tr), .06),                        // しっぽ
    e(tail[5], [.062 * tr, .062 * tr, .062 * tr], { k: .04 }),
  ], W0));
  const fore = (S, El, Wr, Pw) => [...chain([S, lerp(S, El, .5), El], [.15, .13, .095], .09), e(add(El, [-.045, .01, 0]), [.078, .082, .07], { k: .04 }),
    ...chain([El, lerp(El, Wr, .3), Wr], [.092, .09, .066], .05), e(Wr, [.07, .07, .066], { k: .03 }), ...(Pw ? chain([Wr, add(Pw, [-.03, .1, 0])], [.064, .07], .04) : [])];
  const hind = (Hp, Kn, Hk, Pw) => [...chain([Hp, lerp(Hp, Kn, .5), Kn], [.17, .15, .095], .1), e(add(Kn, [.03, 0, 0]), [.085, .09, .08], { k: .04 }),
    ...chain([Kn, lerp(Kn, Hk, .4), Hk], [.085, .075, .046], .05), c(add(Kn, [-.05, -.04, 0]), add(lerp(Kn, Hk, .55), [-.03, 0, 0]), .07, .045, { k: .05 }), e(add(Hk, [-.02, .01, 0]), [.052, .055, .05], { k: .03 }), ...chain([Hk, add(Pw, [-.03, .1, 0])], [.046, .058], .04)];
  const PS = .235, pawL0 = add(wrL, [.02, -.21, 0]);
  B.push(...place(fore(shR, elR, wrR, pwR), W0), ...place(fore(shL, elL, wrL, PR ? pwL : null), W0), ...place(hind(hpR, knR, hkR, phR), W0), ...place(hind(hpL, knL, hkL, phL), W0));
  /* ---- 足先：上げた 左前足は 手首から だらりと 下げる ---- */
  const pw = pawCat(), FpR = FR(pwR, rot(.08, 0, 0), PS), FpL = PR ? FR(pwL, rot(-.08, 0, 0), PS) : FR(pawL0, rot(-.05, -1.15, 0), PS), FqR = FR(phR, rot(.1, 0, 0), PS * 1.05), FqL = FR(phL, rot(-.06, 0, 0), PS * 1.05);
  const paws = [[FpR, -1], [FpL, 1], [FqR, -1], [FqL, 1]].map(([F, mir]) => ({ F, mir, W: place(pw.prims, F, mir) }));
  if (!PR) B.push(...place([c(wrL, toW(FpL, [-.05, .33, 0]), .064, .078, { k: .04 })], W0));
  for (const q of paws) B.push(...q.W);
  /* ---- 頭：低く かまえて、こちらを 見る ---- */
  const R = .228 * (o.hs || 1), hc = PR ? [1.0 + (WF ? .04 : 0), 1.12, .06] : [1.02, .87, .06], Fh = FR(hc, rot(o.turn ?? .5, o.hpitch ?? (PR ? .06 : -.04), .05), R), H = WF ? headWolf({ jaw: o.jaw }) : headCat({});
  const headW = place(H.prims, Fh);
  B.push(...headW);
  const zones = [zoneOf(headW, .0128, .05), ...paws.map(q => zoneOf(q.W, .0155, .045))], furZones = [zoneOf(headW, .026, .05)];
  /* ---- 毛：短く、体に そって 後ろへ ながす。ほお・むね・おなか・しっぽは 少し 長い。はな・口・目の まわり・足の うらは なし ---- */
  const eyeW = sg => toW(Fh, [H.eye[0], H.eye[1], H.eye[2] * sg]), noseW = toW(Fh, H.nose);
  const lenAt = (x, y, z, nx, ny, nz) => {
    const p = [x, y, z], hl = toL(Fh, p); let m = 1;
    if (vlen(hl) < 1.9) { m = .34 + .6 * sstep(.35, -.7, hl[0]);                                      // 顔は ごく 短く、後ろへ 行くほど ふつうに
      m *= sstep(.1, .24, Math.hypot(hl[0] - H.nose[0] + .02, hl[1] - H.nose[1] + .02, hl[2] * .75));    // はな
      if (H.inMouth) m *= sstep(.85, 1.15, H.inMouth(hl));
      for (const sg of [1, -1]) m *= sstep(.25, .36, Math.hypot(hl[0] - H.eye[0] - .12, hl[1] - H.eye[1], hl[2] - sg * H.eye[2]));   // 目の ふち
      if (hl[0] < .4 && hl[1] < -.05 && Math.abs(hl[2]) > .4) m = Math.max(m, 1.25 * sstep(.45, .15, hl[0])); }  // ほおの 毛
    for (const q of paws) { const l = toL(q.F, p); if (Math.abs(l[0]) < 1 && Math.abs(l[2]) < .8 && l[1] < .9 && l[1] > -.2) m *= Math.max(.3, sstep(.1, .5, l[1])) * sstep(-.02, .08, l[1]); }
    if (y < .62 && Math.abs(x) < .6 && ny < -.2) m *= 1.25;                                            // おなかの 下
    if (x > .3 && x < .7 && y < .75 && nx > .1) m *= 1.15;                                             // むね
    if (o.maneB && vlen(hl) > 1.25 && y > .72 && x > -.35 && x < .8) m *= 1 + (o.maneB - 1) * sstep(.72, .92, y);   // 首〜せなかの たてがみ
    return m;
  };
  const flow = (x, y, z) => { const hl = toL(Fh, [x, y, z]); if (vlen(hl) < 1.7) return add(mul(Fh.M[0], -1), [0, -.25, 0]); return [-1, -.3, 0]; };
  const fur = { len: (o.fl || .035) * .95, layers: o.shag ? 8 : 6, gravity: o.shag ? .02 : .003, comb: o.shag ? .6 : .85, lenAt, flow, under: .7, thin: .7, tint: o.furTint || [.74, .76, .86] };
  /* ---- 色：黒い 毛に 青みの つや。せなかは 光を うけて 少し 明るく、おなか・足の 内がわも 少し 明るい。はな・耳の 中・口もと ---- */
  const paint = [...(o.paint || [])];
  paint.push({ c: o.moon || '#4e5160', top: 1, n0: .05, n1: .85, k: .62 });
  paint.push({ c: o.mouthC || mixc(col, '#7a7486', .28), p: toW(Fh, [.95, -.36, 0]), r: R * .6, f: .7, k: .6 });
  if (H.inMouth) paint.push({ c: '#5a1418', fn: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return vlen(hl) < 2.2 ? sstep(1.0, .86, H.inMouth(hl)) * sstep(H.nose[0], H.nose[0] - .14, hl[0]) : 0; }, k: 1 });                       // 口もと
  paint.push({ c: o.noseC || '#3a2a2e', p: noseW, r: R * .2, f: .4, k: .9 });                                                          // はな
  for (const sg of [1, -1]) paint.push({ c: o.earC || '#4a3a40', p: toW(Fh, [H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .26, f: .6, k: .7 }); // 耳の 中
  for (const sg of [1, -1]) paint.push({ c: o.rimC || '#050506', p: eyeW(sg), r: R * (o.rimR || .42), f: o.rimF ?? .5, k: o.rimF != null ? 1 : .9 });                            // 目の ふち
  /* トラの 顔の もよう（ひたいの 3本・ほおの 2本ずつ）と、体の しま（せなかから おなかへ） */
  if (o.faceStripes) { const fs = o.faceStripes; for (const [p, sx, sy] of [[[.42, .66, 0], .5, 1.5], [[.38, .62, .26], .45, 1.3], [[.38, .62, -.26], .45, 1.3]]) paint.push({ c: fs, p: toW(Fh, p), r: R * .2, sx, sy, f: .3, k: 1 }); for (const sg of [1, -1]) for (const [p, r2] of [[[.12, -.02, .84], .2], [[.06, -.3, .82], .18], [[-.2, .3, .8], .18]]) paint.push({ c: fs, p: toW(Fh, [p[0], p[1], p[2] * sg]), r: R * r2 * 1.2, sx: 1.6, sy: .42, f: .3, k: 1 });
    paint.push({ c: fs, fn: (x, y, z, nx, ny) => { if (vlen(toL(Fh, [x, y, z])) < 1.5) return 0; const w = Math.sin(x * 19 + Math.sin(y * 7 + z * 3) * .9 + Math.abs(z) * 3); return sstep(.55, .8, w) * sstep(-.55, -.1, ny) * (y > .12 ? 1 : .6); }, k: .95 }); }
  const g = [{ hq: 1, prims: B, zones, furZones, furRes: .9, mat: { kind: 'fur', col, belly: bel, b0: .05, b1: .45, pat: o.pat, pc: o.pc, ps: o.ps, pk: o.pk, paint }, fur }];
  /* ---- 目：黄緑に 光る 目。目じりを 上げて りりしく ---- */
  const er = H.eyeR * R * .97;
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: eyeW(sg), r: er, dir: dirW(Fh, [1, .04, sg * .27]), iris: o.eye || '#b8e04a', ir: 64, pr: .4, pupil: 'oval', sclera: o.sclera || '#e8efc0', rim: o.eyeRim || '#1a2206', glow: o.eyeGlow ?? .3, lid: o.lidC || '#0b0b0d', openU: .58, openL: .46, tilt: -sg * .24, blink: sg > 0 ? 0 : .03 });
  /* ---- つめ（少しだけ 見える）・ひげ ---- */
  for (const q of paws) for (const t of pw.tips) ex.push({ t: 'claw', p: toW(q.F, [t.p[0], t.p[1], t.p[2] * q.mir]), d: dirW(q.F, [t.d[0], t.d[1], t.d[2] * q.mir]), c: dirW(q.F, [0, -1, 0]), len: PS * .16, r: t.r * PS, curve: .5, col: '#d8d2c8' });
  if (o.fangs2) for (const sg of [1, -1]) ex.push({ t: 'claw', p: toW(Fh, H.fang ? [H.fang[0], H.fang[1], H.fang[2] * sg] : [1.02, -.42, sg * .2]), d: dirW(Fh, [.1, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * o.fangs2, r: R * .06, curve: .3, tip: .25, col: '#fffaf0', rough: .35 });
  if (H.teeth) for (const t of H.teeth) ex.push({ t: 'claw', p: toW(Fh, t.p), d: dirW(Fh, t.d), c: dirW(Fh, [-1, 0, 0]), len: R * t.l, r: R * t.r, curve: .2, tip: .3, col: '#fffaf0', rough: .35 });
  if (H.tongue) g.push({ hq: 1, resK: .5, prims: place(H.tongue, Fh), mat: { kind: 'skin', col: '#c8485c', belly: '#c8485c', bump: .1 } });
  if (WF) { for (const [W, sg] of [[wrR, 1], [wrL, -1]]) { ex.push({ t: 'mesh', g: 'torus', p: add(W, [0, -.06, 0]), s: [.085, .022], col: '#9aa0a8', mat: 'metal', r: [1.57, 0, 0] }); for (let i = 0; i < 3; i++) ex.push({ t: 'mesh', g: 'torus', p: add(W, [.1 + i * .07, -.14 - i * .04, sg * (.06 + i * .03)]), s: [.04, .013], col: '#9aa0a8', mat: 'metal', r: [i % 2 ? 1.57 : 0, .5 + i, 0] }); }
    ex.push({ t: 'ring', p: toW(Fh, [-1.25, -.5, 0]), r: R * 1.05, tube: .016, col: '#ffe9a0', rz: .5, glow: 1 }); }
  if (!WF) for (const sg of [1, -1]) for (let i = 0; i < 3; i++) ex.push({ t: 'claw', p: toW(Fh, [H.pad[0] - i * .05, H.pad[1] + (i - 1) * .07, sg * H.pad[2]]), d: dirW(Fh, [.2 - i * .14, .14 - i * .12, sg]), c: [0, -1, 0], len: R * (1.15 - i * .1), r: .0042, curve: .16, tip: .25, col: '#f4f0e8', rough: .6 });
  const top = toW(Fh, H.top), tEnd = tail[5];
  return {
    groups: g, eyes, extras: ex, lid: col, scale: s, anim: { sway: .02, core: 1.3, breathe: .015, rim: o.rim || '#8fa2d2', rimS: .14 },
    anchors: { top, topR: R * .95, neck: PR ? [.7, .99, .02] : [.74, .87, .02], neckR: WF ? .24 : .2, neckAxis: PR ? [.85, .5, .1] : [1, .02, .1], scarfTail: PR ? [.7, .78, .2] : [.72, .66, .2], cape: { flat: 1, p: [.5, 1.1, 0], w: 1.0, h: 1.05, r: .27, dy: -.07, sag: -.03, flare: .12, clasp: [.62, .98, 0], claspR: .045 }, back: [-.1, .98, 0], h: Math.max(top[1], 1.08) + .1, snout: toW(Fh, H.snout), tail: tEnd, hp: hc, hs: o.hs || 1, R, foot: toW(FpR, [.2, .2, 0]) },
  };
}

/* =====================================================================
   シーサー：むねを はって すわる 守り神。
   特徴 ①大きく あけた 口と きば（よい ことを よびこむ 口） ②うずまきの たてがみ・まゆ・しっぽ ③前足で おさえた 玉
   ===================================================================== */
/* 面の 向き n を Z に した わく（うずまきを 表面に はる） */
function frameN(o, n, up = [0, 1, 0], s = 1) { const Z = norm(n); let X = cross(up, Z); if (vlen(X) < 1e-4) X = cross([1, 0, 0], Z); X = norm(X); return { o, M: [X, cross(Z, X), Z], s }; }
/* うずまき 1つ：外から 中へ まきこみ、中心が 少し もり上がる。r＝大きさ、th＝毛の たばの 太さ */
function curlPrims(F, r, th, turns = 1.3, a0 = 0, dir = 1, rise = .45) {
  const N = Math.max(5, Math.round(turns * 5.5)), pts = [], rad = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + dir * t * turns * Math.PI * 2, rr = r * (1 - .82 * t); pts.push([Math.cos(a) * rr, Math.sin(a) * rr, rise * r * t * t]); rad.push(th * (1 - .3 * t)); }
  return place(chain(pts, rad, .014), F);
}
/* 頭（シーサー）：広い ひたい・丸い まゆの 山・大きな 目・平たい はな・ぶあつい くちびる・あけた 口と 下あご。頭の 半径＝1 */
function headShisa(o = {}) {
  const P = [], er = o.eyeR ?? .27, jaw = o.jaw ?? .26;
  P.push(e([-.1, .1, 0], [.95, .86, 1.0], { k: .2 }));                                      // 頭の はち
  P.push(e([.3, .46, 0], [.6, .36, .72], { k: .2 }));                                       // ひたい
  P.push(e([.56, .56, .43], [.36, .17, .34], { m: 1, k: .08, rot: [-.35, 0, -.3] }));       // まゆの 山（内がわが 下がる）
  P.push(e([.16, -.26, .72], [.44, .4, .32], { m: 1, k: .16 }));                            // ほお
  P.push(e([.72, -.14, 0], [.54, .33, .62], { k: .18 }));                                   // 上あご（マズル）
  P.push(e([.92, .08, 0], [.3, .17, .3], { k: .1 }));                                       // はなすじ
  P.push(e([1.2, .02, 0], [.15, .13, .28], { k: .05 }));                                    // はな（平たく 広い）
  P.push(e([1.3, -.02, .14], [.06, .05, .075], { m: 1, sub: 1, k: .03 }));                  // はなの あな
  P.push(e([1.0, -.26, .27], [.3, .2, .31], { m: 1, k: .07 }));                             // くちびるの ふくらみ（左右）
  P.push(c([1.3, -.12, 0], [1.24, -.4, 0], .03, .03, { sub: 1, k: .03 }));                  // はなの 下の みぞ
  /* 下あご：前を 下げて 口を あける */
  P.push(e([.62, -.62 - jaw * .9, 0], [.5, .15, .47], { k: .08, rot: [0, -jaw, 0] }));
  P.push(e([1.02, -.7 - jaw * 1.25, 0], [.2, .11, .28], { k: .06, rot: [0, -jaw, 0] }));      // あご先
  /* 口の 中（くりぬく）と、上がった 口角 */
  P.push(e([.8, -.5 - jaw * .5, 0], [.5, .1 + jaw * .42, .5], { sub: 1, k: .05 }));
  P.push(c([.44, -.5 - jaw * .3, .47], [.3, -.3, .56], .075, .05, { m: 1, sub: 1, k: .05 }));
  const ey = [.6, .2, .46];
  P.push(e([ey[0] + .08, ey[1], ey[2] + .03], [er, er * .96, er], { m: 1, sub: 1, k: .06 }));  // 目の くぼみ
  P.push(e([.2, .74, .86], [.2, .32, .13], { m: 1, k: .06, rot: [.75, 0, .7] }));              // 耳（たてがみの 前に 出す）
  P.push(e([.27, .7, .9], [.13, .22, .08], { m: 1, sub: 1, k: .04, rot: [.75, 0, .7] }));      // 耳の 内がわ
  return { prims: P, eye: ey, eyeR: er, jaw, top: [-.25, 1.2, 0], snout: [1.32, -.1, 0], nose: [1.26, .02, 0], mouth: [.8, -.5 - jaw * .5, 0], ear: [.28, .7, .92] };
}
export function shisaH(o) {
  const s = (o.k || .85) * .92, col = o.c || '#c8402a', bel = o.l || '#e8a060', mc = o.mane || '#e8c040', mcL = mixc(mc, '#fff6c8', .55), mcD = shade(mc, .62);
  const B = [], M = [], ex = [], eyes = [];
  /* ---- ほね組み：おしりを 地めんに つけ、前足は まっすぐ。右(+z・手前)の 前足は 玉の 上 ---- */
  const Bc = [.66, .215, .36], rb = .2;                                                       // 玉
  const shL = [.3, .96, -.25], elL = [.23, .6, -.27], wrL = [.33, .2, -.27], pwL = [.36, 0, -.27];
  const th = .06, Pc = add(Bc, mul([Math.sin(th), Math.cos(th), 0], rb * .93)), PS = .3;
  const FpR = FR(add(Pc, mul(mapply(rot(.05, -th - .16, 0), [-.1, 0, 0]), PS)), rot(.05, -th - .16, 0), PS), shR = [.3, .96, .25], wrR = toW(FpR, [-.3, .56, 0]), elR = [.33, .7, .3];
  const hpS = [-.4, .36, .25], knS = [-.04, .4, .37], hkS = [-.3, .12, .38], phS = [-.06, 0, .39];
  const tail = [[-.58, .42, 0], [-.82, .58, 0], [-.93, .84, 0], [-.86, 1.1, 0], [-.68, 1.3, 0]];
  /* ---- どう体：こしから むねへ ななめに 立ち上がる。むねは 前へ はり出す ---- */
  B.push(...place([
    e([-.42, .37, 0], [.37, .33, .36], { k: .2 }),                                           // こし
    ...chain([[-.36, .44, 0], [-.1, .64, 0], [.14, .88, 0]], [.35, .35, .36], .2),            // せなか〜むね（ろっ骨）
    e([.36, .86, 0], [.22, .28, .27], { k: .16 }),                                           // むねの はり
    e([.2, .56, 0], [.22, .24, .26], { k: .16 }),                                            // おなか
    e([.22, 1.02, .2], [.2, .22, .13], { m: 1, k: .1, rot: [0, -.5, .1] }),                   // 肩
    ...chain([[.18, 1.0, 0], [.4, 1.2, .02]], [.31, .29], .14),                               // 首（太い）
    e([-.22, .36, .31], [.3, .3, .16], { m: 1, k: .12 }),                                    // 太もも（すわって たたんだ 足）
  ], W0));
  const fore = (S, El, Wr) => [...chain([S, lerp(S, El, .5), El], [.16, .145, .12], .09), e(add(El, [-.05, .01, 0]), [.1, .1, .09], { k: .04 }), ...chain([El, lerp(El, Wr, .4), Wr], [.115, .11, .1], .05), e(Wr, [.1, .095, .1], { k: .03 })];
  B.push(...place([...fore(shL, elL, wrL), ...chain([wrL, add(pwL, [-.02, .12, 0])], [.1, .1], .04), ...fore(shR, elR, wrR), ...chain([wrR, toW(FpR, [-.1, .34, 0])], [.1, .1], .04)], W0));
  for (const sg of [1, -1]) { const f = p => [p[0], p[1], p[2] * sg]; B.push(...place([...chain([f(hpS), f(knS)], [.2, .13], .1), e(add(f(knS), [.02, 0, 0]), [.115, .12, .1], { k: .04 }), ...chain([f(knS), f(hkS)], [.12, .085], .06), e(f(hkS), [.075, .075, .07], { k: .03 }), ...chain([f(hkS), add(f(phS), [-.06, .09, 0])], [.075, .085], .04)], W0)); }
  /* ---- 足先：指を 分けた 大きな 足 ---- */
  const pw = pawCat(), FpL = FR(pwL, rot(-.1, 0, 0), PS), FqR = FR(phS, rot(.3, 0, 0), PS * .95), FqL = FR([phS[0], 0, -phS[2]], rot(-.3, 0, 0), PS * .95);
  const paws = [FpR, FpL, FqR, FqL].map(F => ({ F, W: place(pw.prims, F) }));
  for (const q of paws) B.push(...q.W);
  /* ---- 頭：大きく、あごを 上げて こちらを 見る ---- */
  const R = .36 * (o.hs2 || 1), hc = [.54, 1.44, .05], Fh = FR(hc, rot(o.turn ?? .46, .1, .07), R), H = headShisa({ jaw: o.jaw });
  const headW = place(H.prims, Fh); B.push(...headW);
  const zones = [zoneOf(headW, .0185, .035), ...paws.map(q => zoneOf(q.W, .0195, .045))], furZones = [zoneOf(headW, .034, .05)];
  const hw = p => toW(Fh, p), eyeW = sg => hw([H.eye[0], H.eye[1], H.eye[2] * sg]), noseW = hw(H.nose);
  /* ---- たてがみ：土台の かたまりの 上に うずまきを ならべる（M＝たてがみの グループ） ---- */
  const cz = [];                                                                             // うずまきを 細かく する はこ
    const colX = -.45, colR = [.8, 1.25, 1.4], colAt = (x, ph) => { const f = Math.sqrt(Math.max(.05, 1 - ((x - colX) / colR[0]) ** 2)), cy = Math.cos(ph), sz = Math.sin(ph), rho = 1 / Math.hypot(cy / (colR[1] * f), sz / (colR[2] * f)); return [x, .02 + cy * rho, sz * rho]; };
  const headM = [];
  headM.push(...place([e([colX, .02, 0], colR, { k: .1 }), e([-.95, -.5, 0], [.6, .8, 1.0], { k: .16 })], Fh));                 // えりの 土台
  const ring = (x, n, ph0, ph1, r, nx, tw) => { for (let i = 0; i < n; i++) { const ph = ph0 + (ph1 - ph0) * (n === 1 ? .5 : i / (n - 1)), q = colAt(x, ph); headM.push(...curlPrims(frameN(hw(add(q, [0, Math.cos(ph) * .03, Math.sin(ph) * .03])), dirW(Fh, [nx, Math.cos(ph), Math.sin(ph)]), dirW(Fh, [1, 0, 0])), r * R, r * R * .33, 1.3, i * 2.1 + tw, i % 2 ? 1 : -1)); } };
  ring(-.02, 11, -2.75, 2.75, .31, .55, 0);                                                  // 顔の まわり
  ring(-.62, 8, -2.5, 2.5, .34, -.1, 1);                                                    // その 後ろ
  ring(-1.08, 4, -1.2, 1.2, .3, -.9, 2);                                                    // 後ろ頭
  M.push(...headM); cz.push(zoneOf(headM, .0265, .02));
  /* まゆ（うずまき）と あごひげ */
  const browM = []; for (const sg of [1, -1]) browM.push(...curlPrims(frameN(hw([.74, .66, sg * .5]), dirW(Fh, [.75, .5, sg * .35]), dirW(Fh, [0, 0, sg])), R * .21, R * .075, 1.25, 2.6, sg));
  browM.push(...curlPrims(frameN(hw([.98, -.82 - H.jaw * 1.3, 0]), dirW(Fh, [.8, -.55, 0]), dirW(Fh, [0, 0, 1])), R * .2, R * .07, 1.2, 1.5, 1), ...place([e([.9, -.8 - H.jaw * 1.2, 0], [.16, .12, .2], { k: .05 })], Fh));
  M.push(...browM); cz.push(zoneOf(browM, .017, .015));
  /* むねの うずまき（よだれかけの ように 3だん） */
  const chestM = [...place([e([.44, .92, 0], [.2, .3, .3], { k: .12 })], W0)];
  for (const [p, n, r, a] of [[[.62, 1.0, .16], [1, .1, .45], .095, 0], [[.62, 1.0, -.16], [1, .1, -.45], .095, 2], [[.66, .82, 0], [1, -.15, 0], .1, 1], [[.6, .66, .14], [1, -.45, .4], .085, 3], [[.6, .66, -.14], [1, -.45, -.4], .085, 4]]) chestM.push(...curlPrims(frameN(p, n), r, r * .33, 1.3, a, a % 2 ? 1 : -1));
  M.push(...chestM); cz.push(zoneOf(chestM, .025, .02));
  /* せなかの うずまき・ひじと かかとの かざり毛 */
  const backM = [];
  for (const [p, n, r] of [[[-.05, 1.02, .12], [-.45, .6, .65], .085], [[-.05, 1.02, -.12], [-.45, .6, -.65], .085], [[-.3, .78, .1], [-.5, .6, .6], .075], [[-.3, .78, -.1], [-.5, .6, -.6], .075],
    [add(elL, [-.14, .02, -.02]), [-.4, 0, -1], .075], [add(elR, [-.15, .02, .02]), [-.4, 0, 1], .075], [[-.37, .16, .43], [-.5, .1, 1], .07], [[-.37, .16, -.43], [-.5, .1, -1], .07]]) backM.push(...curlPrims(frameN(p, n), r, r * .31, 1.25, p[0] * 9, p[2] > 0 ? 1 : -1), ...place([e(add(p, mul(norm(n), -.03)), [r * .8, r * .8, r * .8], { k: .05 })], W0));
  M.push(...backM); cz.push(zoneOf(backM.filter((_, i) => i < backM.length / 2), .024, .02), zoneOf(backM.filter((_, i) => i >= backM.length / 2), .024, .02));
  /* しっぽ：ほのおの ように 立ち上がる ふさ。左右と 先に うずまき */
  const tailM = [...place([...chain(tail, [.12, .16, .17, .15, .1], .1), e([-1.0, .7, 0], [.1, .12, .1], { k: .08 }), e([-1.0, .98, 0], [.1, .12, .1], { k: .08 }), ...chain([[-.68, 1.3, 0], [-.52, 1.44, 0], [-.38, 1.4, 0]], [.1, .075, .035], .06)], W0)];
  for (const [p, r, a] of [[[-.8, .6, 0], .12, 0], [[-.92, .84, 0], .13, 2], [[-.86, 1.08, 0], .12, 4], [[-.68, 1.28, 0], .1, 1]]) for (const sg of [1, -1]) tailM.push(...curlPrims(frameN([p[0], p[1], sg * (r + .05)], [-.15, .1, sg]), r, r * .3, 1.35, a + (sg > 0 ? 0 : 1.7), sg));
  M.push(...tailM); cz.push(zoneOf(tailM, .0235, .02));
  /* ---- 毛：短い。顔・足先は ごく 短く、はな・くちびる・口の 中・目の ふち・肉きゅうは なし ---- */
  const inMouth = hl => Math.hypot((hl[0] - .8) / .56, (hl[1] + .5 + H.jaw * .55) / (.16 + H.jaw * .5), hl[2] / .56);
  const lenAt = (x, y, z, nx, ny, nz) => {
    const p = [x, y, z], hl = toL(Fh, p); let m = 1;
    if (vlen(hl) < 1.9) { m = .4;
      m *= sstep(.16, .3, Math.hypot(hl[0] - 1.22, hl[1] - .0, hl[2] * .6));                 // はな
      m *= sstep(.85, 1.15, inMouth(hl));                                                    // 口の 中・くちびるの ふち
      for (const sg of [1, -1]) m *= sstep(.27, .38, Math.hypot(hl[0] - H.eye[0] - .12, hl[1] - H.eye[1], hl[2] - sg * H.eye[2])); }
    for (const q of paws) { const l = toL(q.F, p); if (Math.abs(l[0]) < 1 && Math.abs(l[2]) < .8 && l[1] < .9 && l[1] > -.2) m *= Math.max(.3, sstep(.1, .5, l[1])) * sstep(-.02, .08, l[1]); }
    return m;
  };
  const flow = (x, y, z) => { const hl = toL(Fh, [x, y, z]); if (vlen(hl) < 1.7) return add(mul(Fh.M[0], -1), [0, -.25, 0]); return [-.45, -1, 0]; };
  const fur = { len: (o.fl || .026), layers: 4, gravity: .004, comb: .5, lenAt, flow, under: .93, tint: [.99, .96, .93] };
  /* ---- 色 ---- */
  const swirl = (C, n, Rm, pitch, w) => { const N0 = norm(n), U = norm(cross([0, 1, 0], N0)), V = cross(N0, U); return (x, y, z, nx, ny, nz) => { const d = [x - C[0], y - C[1], z - C[2]], dn = dot(d, N0); if (Math.abs(dn) > .2 || nx * N0[0] + ny * N0[1] + nz * N0[2] < .25) return 0; const q = sub(d, mul(N0, dn)), rho = vlen(q); if (rho > Rm) return 0; const u = rho / pitch - Math.atan2(dot(q, V), dot(q, U)) / (2 * Math.PI), f = u - Math.floor(u); return (1 - sstep(w * .5, w * .5 + .1, Math.abs(f - .5))) * sstep(Rm, Rm * .8, rho); }; };
  const paint = [];
  paint.push({ c: shade(col, .8), top: 1, n0: .1, n1: .9, k: .5 });                                                          // せなかは こく
  paint.push({ c: mixc(col, bel, .75), p: [.46, .8, 0], r: .42, f: .7, k: .8 });                                              // むね
  paint.push({ c: mixc(col, bel, .8), p: hw([.92, -.3, 0]), r: R * .78, sy: .62, f: .6, k: .85 });                            // 口の まわり
  paint.push({ c: mixc(col, '#ff9a8a', .5), p: hw([.3, -.22, .78]), r: R * .34, f: .8, k: .5, m: 1 });                       // ほお
  for (const sg of [1, -1]) { paint.push({ c: mixc(mc, '#fff2b0', .35), fn: swirl([.22, .9, sg * .36], [.25, .15, sg], .2, .085, .42), k: 1 }); paint.push({ c: mixc(mc, '#fff2b0', .35), fn: swirl([-.24, .42, sg * .46], [-.1, .1, sg], .25, .095, .42), k: 1 }); }   // 肩と ももの うずまき もよう
  paint.push({ c: mc, fn: (x, y, z) => { let m = 0; for (const q of paws) { const l = toL(q.F, [x, y, z]); if (Math.abs(l[0]) < .95 && Math.abs(l[2]) < .62 && l[1] > -.2) m = Math.max(m, sstep(.82, .58, l[1]) * sstep(.95, .75, Math.abs(l[0])) * sstep(.62, .5, Math.abs(l[2]))); } return m; }, k: 1 });   // 足先（金色の くつ下）
  paint.push({ c: '#5a1418', fn: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return vlen(hl) < 1.9 ? sstep(1.0, .86, inMouth(hl)) * sstep(1.3, 1.16, hl[0]) : 0; }, k: 1 });   // 口の 中
  paint.push({ c: '#2a1414', p: noseW, r: R * .3, sx: .62, sy: .55, f: .35, k: .95 });                                         // はな
  for (const sg of [1, -1]) for (let i = 0; i < 3; i++) paint.push({ c: '#5a1f1a', p: hw([1.16 - i * .1, -.2 - (i % 2) * .09, sg * (.3 + i * .09)]), r: R * .04, f: .5, k: .9 });   // ひげの 点
  for (const sg of [1, -1]) { paint.push({ c: shade(col, .42), p: eyeW(sg), r: R * .4, f: .5, k: .85 }); paint.push({ c: '#6a2a2a', p: hw([H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .2, f: .6, k: .7 }); }
  const g = [{ hq: 1, prims: B, zones, furZones, furRes: .8, mat: { kind: 'fur', col, belly: mixc(col, bel, .6), b0: .0, b1: .5, paint }, fur }];
  g.push({ hq: 1, prims: M, zones: cz, mat: { kind: 'fur', col: shade(mc, .88), belly: shade(mc, .68), b0: -.2, b1: .6, paint: [{ c: mcL, top: 1, n0: .2, n1: .95, k: .4 }] } });
  /* した・玉 */
  g.push({ hq: 1, prims: place([e([.72, -.56 - H.jaw * 1.02, 0], [.36, .07, .27], { k: .05, rot: [0, -H.jaw * .9, 0] }), e([1.0, -.62 - H.jaw * 1.3, 0], [.16, .06, .2], { k: .05, rot: [0, -H.jaw * 1.1, 0] }), c([.6, -.5 - H.jaw * .95, 0], [1.1, -.56 - H.jaw * 1.34, 0], .03, .03, { sub: 1, k: .03 })], Fh), resK: .7, mat: { kind: 'skin', col: '#c8485c', belly: '#c8485c', bump: .1 } });
  const ax = norm([.35, .8, .4]), bu = norm(cross(ax, [1, 0, 0])), bv = cross(ax, bu), bU = (x, y, z) => ((x - Bc[0]) * ax[0] + (y - Bc[1]) * ax[1] + (z - Bc[2]) * ax[2]) / rb, bL = (x, y, z) => Math.atan2((x - Bc[0]) * bv[0] + (y - Bc[1]) * bv[1] + (z - Bc[2]) * bv[2], (x - Bc[0]) * bu[0] + (y - Bc[1]) * bu[1] + (z - Bc[2]) * bu[2]);
  g.push({ hq: 1, resK: .6, prims: [e(Bc, rb)], mat: { kind: 'skin', col: '#d8d2c0', belly: '#d8d2c0', bump: .06, paint: [
    { c: '#2a8a8a', fn: (x, y, z) => { const u = Math.abs(bU(x, y, z)); return sstep(.3, .34, u) * sstep(.74, .7, u) * sstep(.5, .62, Math.abs(Math.sin(bL(x, y, z) * 4))); } },
    { c: '#c83a34', fn: (x, y, z) => { const u = Math.abs(bU(x, y, z)); return sstep(.13, .16, u) * sstep(.27, .24, u); } },
    { c: shade(mc, .8), fn: (x, y, z) => sstep(.11, .08, Math.abs(bU(x, y, z))) },
    { c: '#c83a34', fn: (x, y, z) => sstep(.78, .82, Math.abs(bU(x, y, z))) }] } });
  /* ---- 目：金色の 大きな 目。目じりを 少し 上げる ---- */
  const er = H.eyeR * R * .98;
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: eyeW(sg), r: er, dir: dirW(Fh, [1, .02, sg * .2]), iris: o.eye || '#ffd23a', ir: 72, pr: .43, sclera: '#fff6dc', rim: '#5a2a08', lid: shade(col, .7), openU: .8, openL: .56, tilt: -sg * .16, blink: sg > 0 ? 0 : .03 });
  /* ---- 歯：上は きば 2本と 小さな 歯、下も きば 2本。つめ ---- */
  const tooth = (a, up, len, r) => { const lp = up ? [.8 + .44 * Math.cos(a), -.4 - .02 * Math.cos(a), .5 * Math.sin(a)] : [.74 + .46 * Math.cos(a), -.6 - H.jaw * (1.0 + .5 * Math.cos(a)), .44 * Math.sin(a)]; ex.push({ t: 'claw', p: hw(lp), d: dirW(Fh, up ? [.08, -1, 0] : [.1, 1, 0]), c: dirW(Fh, [-1, 0, 0]), len: len * R, r: r * R, curve: len > .2 ? .25 : .05, tip: .3, col: '#fffaf0', rough: .35 }); };
  for (const a of [-.36, -.12, .12, .36]) tooth(a, 1, .085, .058); for (const a of [-.74, .74]) tooth(a, 1, .25, .075);
  for (const a of [-.2, .2]) tooth(a, 0, .07, .05); for (const a of [-.55, .55]) tooth(a, 0, .18, .065);
  for (const q of paws) for (const t of pw.tips) ex.push({ t: 'claw', p: toW(q.F, t.p), d: dirW(q.F, t.d), c: dirW(q.F, [0, -1, 0]), len: PS * .17, r: t.r * PS, curve: .5, col: '#f4ead2' });
  ex.push({ t: 'nose', p: hw([1.27, .05, 0]), r: R * .115, wide: 1, ry: o.turn ?? .46, col: '#1c0f0f' });
  const top = hw(H.top);
  return {
    groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .018, core: 1.5, breathe: .014 },
    anchors: { top, topR: R * .9, neck: [.26, .96, 0], neckR: .31, neckAxis: [.42, .9, 0], scarfTail: [.52, .8, .24], cape: { p: [-.02, 1.22, 0], w: .95, h: .78, tilt: -.7, wrap: .36, top: .72, clasp: [.6, 1.06, 0], claspR: .045 }, back: [-.2, .86, 0], h: top[1] + .1, snout: hw(H.snout), tail: tail[4], hp: hc, hs: o.hs || 1, R, foot: toW(FpL, [.2, .2, 0]) },
  };
}

/* =====================================================================
   おさんぽドラゴン：金色の うろこの 大きな ドラゴンが、玉を もって おさんぽ。
   特徴 ①1まい 1まい 光る 金の うろこ（おなかの 板・せなかの とげ・うろこもよう）
        ②世界中の ドラゴンが まざった すがた（東の りゅうの つの・ひげ・たてがみ・玉 ＋ 西の ドラゴンの つばさと 4本足）
        ③にじ（つばさの 羽の 先が にじ色）
   ===================================================================== */
/* なめらかな 線（キャットマル・ロム）。pts＝[x,y,z,r]、1区間を n こに 分ける */
function crLine(pts, n = 4) {
  const out = [], P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); out.push(p1.map((_, k) => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t))); }
  out.push(pts[pts.length - 1].slice()); return out;
}
/* おなかの 板（体の 下がわに ならぶ 横長の うろこ）と、せなかの とげ。path＝[x,y,z,r] の 線（頭→しっぽ） */
function bellyPlates(path, q = {}) {
  const plates = [], ex = q.ex; let acc = 0, nextAt = q.start ?? .12, idx = 0;
  for (let i = 1; i < path.length - 1; i++) {
    const a = path[i - 1], b = path[i], T2 = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); acc += vlen(sub(b.slice(0, 3), a.slice(0, 3)));
    let V = norm([-T2[1], T2[0], 0]); if (q.down) { const d = sub([0, -1, 0], mul(T2, -T2[1])); if (vlen(d) > .05) V = norm(d); } if (q.hint) { const h = q.hint(i, b), d = sub(h, mul(T2, dot(h, T2))); if (vlen(d) > .05) V = norm(d); } const r = b[3], sp = Math.max(q.minSp || .07, r * (q.sp || .34)), Z = cross(T2, V);
    if (acc >= nextAt) { nextAt = acc + sp; idx++;
      if (idx > 1 && r > (q.minR || .1) && !q.noPlates) plates.push(...place([e([0, 0, 0], [sp * .72, r * (q.thick || .24), r * (q.wide || .66)], { k: .015 })], { o: add(b.slice(0, 3), mul(V, r * (q.off || 1.0))), M: [T2, V, Z], s: 1 }));
      if (ex && i > (q.spikeFrom || 0) && i < (q.spikeTo || 1e9) && idx % (q.every || 3) === 0 && r > .05) { const D = mul(V, -1), p = add(b.slice(0, 3), mul(D, r * .9)), L = Math.min(q.spikeMax || .2, (.07 + r * .42) * (q.spikeK || 1)); ex.push({ t: 'claw', p, d: norm(add(D, mul(T2, .7))), c: T2, len: L, r: L * .34, curve: .2, tip: .2, col: q.spikeCol || '#ffcf4a', rough: .3 }); } }
  }
  return plates;
}
function headRyu(o = {}) {
  const P = [], er = o.eyeR ?? .28, jaw = o.jaw ?? .13;
  P.push(e([-.15, .12, 0], [.85, .72, .8], { k: .2 }));                                     // 頭の はち
  P.push(e([.2, .42, 0], [.6, .3, .6], { k: .18 }));                                        // ひたい
  P.push(e([.75, -.02, 0], [.72, .36, .5], { k: .2 }));                                     // 長い 口先
  P.push(e([1.0, .16, 0], [.42, .14, .3], { k: .1 }));                                      // はなすじ
  P.push(e([1.38, -.0, 0], [.2, .22, .38], { k: .08 }));                                    // はな先
  P.push(e([1.44, .15, .2], [.11, .1, .11], { m: 1, k: .04 }));                             // はなの あなの 山
  P.push(e([1.53, .16, .22], [.05, .045, .05], { m: 1, sub: 1, k: .02 }));
  P.push(e([.4, .55, .42], [.38, .14, .3], { m: 1, k: .07, rot: [-.3, 0, -.1] }));          // まゆの 山
  P.push(e([.1, -.2, .6], [.42, .34, .26], { m: 1, k: .14 }));                              // ほお
  P.push(e([.62, -.4 - jaw * .8, 0], [.74, .14, .42], { k: .08, rot: [0, -jaw, 0] }));      // 下あご
  P.push(e([1.2, -.44 - jaw * 1.4, 0], [.2, .1, .3], { k: .06, rot: [0, -jaw, 0] }));       // あご先
  P.push(e([.85, -.3 - jaw * .45, 0], [.62, .05 + jaw * .4, .44], { sub: 1, k: .04 }));     // 口の 中
  P.push(c([.34, -.3 - jaw * .2, .44], [.14, -.1, .53], .06, .04, { m: 1, sub: 1, k: .04 }));  // 上がった 口角
  const ey = [.42, .24, .5];
  P.push(e([ey[0] + .07, ey[1], ey[2] + .03], [er, er * .96, er], { m: 1, sub: 1, k: .06 }));
  P.push(e([-.52, .3, .74], [.36, .2, .1], { m: 1, k: .05, rot: [.9, .4, 0] }));            // ひれの ような 耳
  P.push(e([-.5, .3, .8], [.26, .13, .06], { m: 1, sub: 1, k: .03, rot: [.9, .4, 0] }));
  return { prims: P, eye: ey, eyeR: er, jaw, top: [-.2, .86, 0], snout: [1.56, 0, 0], nose: [1.5, .12, 0], horn: [-.42, .62, .36], lip: [1.22, -.14, .4], ear: [-.5, .3, .84] };
}
function dragonHQ(o, st) {
  const s = (o.k || 1.15) * (st.size || 1.18), col = st.col || '#d9981c', colD = st.colD || '#a8640e', bel = o.l || '#fff4c2', mnA = st.mnA || '#ff9a3c', mnB = st.mnB || '#ff5f8f', stand = !!st.stand;
  const B = [], ex = [], eyes = [];
  /* ---- ほね組み：首を 高く 上げ、右(手前)の 前足で 玉を かかげて 歩く ---- */
  const N = st.N || [[1.04, 2.56, 0, .2], [.86, 2.2, 0, .22], [.9, 1.72, 0, .27], [.62, 1.3, 0, .35]];
  const TQ = st.TQ || [[-.85, 1.02, 0, .3], [-1.35, .86, .04, .24], [-1.85, .62, .14, .18], [-2.3, .62, .3, .13], [-2.6, .9, .42, .09], [-2.62, 1.25, .44, .06], [-2.45, 1.5, .4, .04]];
  const shL = [.5, 1.0, -.3], elL = [.38, .58, -.36], wrL = [.46, .22, -.36], gFL = [.5, 0, -.36];
  const shR = [.5, 1.0, .3], elR = stand ? [.62, .58, .36] : [.8, .76, .4], wrR = stand ? [.68, .22, .36] : [1.04, .98, .42], gFR = [.74, 0, .36];
  const hipR = [-.55, 1.0, .3], knR = [-.45, .56, .38], hkR = [-.86, .34, .38], gHR = [-.8, 0, .38];
  const hipL = [-.55, 1.0, -.3], knL = [-.2, .58, -.38], hkL = [-.44, .3, -.38], gHL = [-.3, 0, -.38];
  /* ---- どう体・首・しっぽ ---- */
  const neckL = crLine(N, 3), tailL = crLine(TQ, 3), core = [], tailP = [];
  core.push(...place([
    e([.42, 1.05, 0], [.5, .46, .4], { k: .2 }), e([-.08, .98, 0], [.5, .38, .36], { k: .2 }), e([-.55, 1.0, 0], [.42, .4, .36], { k: .2 }),
    e([.62, 1.02, 0], [.26, .34, .3], { k: .16 }),                                           // むねの はり
    e([.44, 1.18, .24], [.26, .28, .16], { m: 1, k: .12, rot: [0, -.4, .1] }),               // 肩
    e([-.52, 1.06, .24], [.3, .32, .17], { m: 1, k: .12, rot: [0, .3, 0] }),                 // もも
    ...chain(neckL.map(p => p.slice(0, 3)), neckL.map(p => p[3]), .14),
    c([.62, 1.3, 0], [.5, 1.12, 0], .34, .4, { k: .16 }),
  ], W0));
  tailP.push(...place([c([-.6, 1.0, 0], [-.85, 1.02, 0], .34, .3, { k: .16 }), ...chain(tailL.map(p => p.slice(0, 3)), tailL.map(p => p[3]), .1)], W0));
  const fore = (S, El, Wr) => [...chain([S, lerp(S, El, .5), El], [.24, .21, .16], .1), e(add(El, [-.05, .01, 0]), [.14, .15, .135], { k: .05 }), ...chain([El, lerp(El, Wr, .4), Wr], [.155, .15, .125], .06), e(Wr, [.125, .125, .125], { k: .04 })];
  const hind = (Hp, Kn, Hk, G) => [...chain([Hp, lerp(Hp, Kn, .5), Kn], [.28, .24, .16], .12), e(add(Kn, [.04, 0, 0]), [.15, .155, .14], { k: .05 }), ...chain([Kn, lerp(Kn, Hk, .4), Hk], [.155, .13, .1], .06), c(add(Kn, [-.06, -.05, 0]), add(lerp(Kn, Hk, .55), [-.04, 0, 0]), .12, .075, { k: .06 }), e(add(Hk, [-.02, .01, 0]), [.105, .11, .105], { k: .04 }), ...chain([Hk, add(G, [-.06, .14, 0])], [.1, .11], .05)];
  core.push(...place([...fore(shL, elL, wrL), ...chain([wrL, add(gFL, [-.04, .14, 0])], [.125, .125], .05), ...fore(shR, elR, wrR), ...(stand ? chain([wrR, add(gFR, [-.04, .14, 0])], [.125, .125], .05) : []), ...hind(hipR, knR, hkR, gHR), ...hind(hipL, knL, hkL, gHL)], W0));
  /* ---- 足先（3本指と けづめ）・玉を のせた 手 ---- */
  const FS = .62, ft = footClaw(.34), feet = [[gFL, -.12], [gHR, .16], [gHL, -.16], ...(stand ? [[gFR, .12]] : [])].map(([G, yw]) => { const F = FR([G[0] - FS * .1, 0, G[2]], rot(yw, 0, 0), FS); return { F, W: place(ft.prims, F) }; });
  const HS = .54, hd = handClaw(.62, .3), Fhd = frameDir(wrR, [.82, .5, .05], [0, -1, 0], HS), handW = place(hd.prims, Fhd), orbC = toW(Fhd, [.46, -.38, 0]), orbR = .19;
  B.push(...core, ...tailP); for (const q of feet) B.push(...q.W); if (!stand) B.push(...handW);
  if (st.spade) tailP.push(...place([e([-2.4, 1.62, .4], [.2, .26, .05], { k: .05, rot: [0, .5, 0] }), e([-2.52, 1.5, .4], [.26, .12, .05], { k: .05, rot: [0, .5, 0] })], W0)), B.push(...tailP.slice(-2));
  /* ---- 頭 ---- */
  const R = (st.R || .42) * (o.hs2 || 1), hc = st.hc || [1.34, 2.78, .04], Fh = FR(hc, rot(o.turn ?? st.turn ?? .5, st.hpitch ?? -.06, .05), R), H = headRyu({ jaw: st.jaw ?? o.jaw }), headW = place(H.prims, Fh);
  B.push(...headW);
  const hw = p => toW(Fh, p), eyeW = sg => hw([H.eye[0], H.eye[1], H.eye[2] * sg]);
  const zones = [zoneOf(core, .047, .05), zoneOf(tailP, .04, .04), zoneOf(headW, .021, .04), ...(stand ? [] : [zoneOf(handW, .024, .03)]), ...feet.map(q => zoneOf(q.W, .028, .04))];
  /* ---- おなかの 板（のど〜むね〜おなか〜しっぽの 下に ならぶ）・せなかの とげ ---- */
  const path = crLine([...N, [.42, 1.05, 0, .5], [-.08, .98, 0, .4], [-.55, 1.0, 0, .4], ...TQ.slice(0, 5)], 12);
  const plates = bellyPlates(path, { ex, spikeFrom: st.spikeFrom ?? 44, spikeCol: st.spikeCol || '#ffcf4a', spikeK: st.spikeK, spikeMax: st.spikeMax, every: st.every });
  /* ---- 色：こい 金色の うろこ。せなかは こく、顔の 先は 明るく。口の 中・はな・目の ふち・ほお ---- */
  const inMouth = hl => Math.hypot((hl[0] - .85) / .66, (hl[1] + .3 + H.jaw * .5) / (.1 + H.jaw * .48), hl[2] / .5);
  const paint = [];
  paint.push({ c: shade(col, .78), top: 1, n0: .2, n1: .95, k: .45 });
  paint.push({ c: mixc(col, bel, .5), p: hw([1.15, -.1, 0]), r: R * .75, f: .7, k: .6 });
  paint.push({ c: mixc(col, '#ff8f8f', .55), p: hw([.2, -.12, .7]), r: R * .3, f: .8, k: .55 }); paint.push({ c: mixc(col, '#ff8f8f', .55), p: hw([.2, -.12, -.7]), r: R * .3, f: .8, k: .55 });
  paint.push({ c: '#6a1a22', fn: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return vlen(hl) < 2.2 ? sstep(1.0, .84, inMouth(hl)) * sstep(1.5, 1.36, hl[0]) : 0; }, k: 1 });
  for (const sg of [1, -1]) { paint.push({ c: shade(col, .5), p: eyeW(sg), r: R * .38, f: .5, k: .8 }); paint.push({ c: '#5a2a10', p: hw([1.53, .16, sg * .22]), r: R * .09, f: .5, k: .9 }); paint.push({ c: mixc(col, '#ff7a9a', .6), p: hw([H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .3, f: .7, k: .7 }); }
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .45), b0: .25, b1: .8, pat: 'scutes', pc: colD, ps: 1.1, pk: st.pk ?? .32, paint, bump: .3, uvS: .95, metal: st.metal ?? .5, rough: .3, coat: .8 } }];
  g.push({ hq: 1, prims: plates, zones: [zoneOf(plates.filter((_, i) => i < plates.length * .6), .034, .03), zoneOf(plates.filter((_, i) => i >= plates.length * .6), .03, .03)], mat: { kind: 'skin', col: shade(bel, .8), belly: shade(bel, .68), b0: -.2, b1: .7, bump: .1, rough: .3, coat: .6 } });
  /* ---- たてがみ・しっぽの ふさ・あごひげ（オレンジ〜ピンク） ---- */
  const dors = i => { const a = neckL[Math.max(0, i - 1)], b = neckL[i], T2 = norm([b[0] - a[0], b[1] - a[1], 0]); return add(b.slice(0, 3), mul([T2[1], -T2[0], 0], b[3] * .9)); };
  const maneN = place(chain([hw([-.7, .45, 0]), dors(1), dors(3), dors(5), dors(7), dors(9)], [.08, .095, .1, .1, .09, .055], .05), W0), tuftP = place([e([-2.45, 1.52, .4], [.11, .18, .1], { k: .06 }), e([-2.36, 1.74, .38], [.08, .15, .07], { k: .05 })], W0);
  const beardP = place([e([.62, -.66 - H.jaw, 0], [.15, .2, .13], { k: .05 })], Fh);
  const tailTip = [-2.45, 1.5, .4];
  const mz = st.noMane ? [zoneOf(beardP, .022, .02)] : [zoneOf(maneN, .034, .03), zoneOf(tuftP, .03, .03), zoneOf(beardP, .022, .02)];
  g.push({ hq: 1, zones: mz, furZones: mz, prims: st.noMane ? beardP : [...maneN, ...tuftP, ...beardP], mat: { kind: 'fur', col: st.noMane ? (st.beard || mnA) : mnA, belly: st.noMane ? (st.beard || mnB) : mnB, b0: -.4, b1: .5, paint: [{ c: mnB, p: tailTip, r: .5, f: .8, k: .8 }] }, fur: { len: .18, layers: 6, gravity: .05, comb: .45, under: .6, flow: (x, y, z) => vlen(sub([x, y, z], tailTip)) < .5 ? [-.3, 1, 0] : [-.8, -.6, 0] } });
  const ivory = '#f8eed6';
  ryuFace(ex, eyes, Fh, H, R, Object.assign({ eye: o.eye || '#ff4d6d', sclera: '#fff4f4', rim: '#7a1030', lid: shade(col, .7), whiskC: bel, glow: .32 }, st.face || {}));
  for (const q of feet) for (const t of ft.tips) ex.push({ t: 'claw', p: toW(q.F, t.p), d: dirW(q.F, t.d), c: dirW(q.F, [0, -1, 0]), len: FS * .3, r: t.r * FS * 1.1, curve: .5, col: ivory });
  if (!stand) for (const t of hd.tips) ex.push({ t: 'claw', p: toW(Fhd, t.p), d: dirW(Fhd, t.d), c: dirW(Fhd, [0, -1, 0]), len: HS * .22, r: t.r * HS, curve: .5, col: ivory });
  /* ---- 玉（光る）・にじ色の つばさ ---- */
  if (!stand) ex.push({ t: 'lamp', p: orbC, col: o.orb || '#ff6ab0', r: orbR });
  ex.push(Object.assign({ t: 'wing', kind: 'feather', root: [.0, 1.36, .27], span: 2.0, col: o.wc || '#ffd45a', col2: o.wc2 || '#ff9a2a', m: 1, dih: .7, rz: -.85, rainbow: 1 }, st.wing || {}));
  if (st.flame) ex.push({ t: 'flame', p: add(hw(H.snout), mul(dirW(Fh, [1, -.1, 0]), R * .9)), s: st.flame, col: st.flameC || '#ff8a2a' });
  const top = hw(H.top);
  return {
    groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .02, core: 1.6, breathe: .012 },
    anchors: { top, topR: R * .8, neck: [.88, 1.95, 0], neckR: .27, neckAxis: [.0, 1, 0], scarfTail: [1.05, 1.8, .2], cape: { flat: 1, p: [.42, 1.5, 0], w: 1.5, h: .95, r: .4, dy: -.06, sag: -.02, flare: .1, clasp: [.66, 1.36, 0], claspR: .06 }, back: [-.1, 1.38, 0], h: top[1] + .5, snout: hw(H.snout), tail: TQ[5].slice(0, 3), hp: hc, hs: 1, R, foot: toW(feet[0].F, [.3, .2, 0]), hand: orbC },
  };
}

export const ryuohH = o => dragonHQ(o, {});
/* バハムート：せかいを ささえる ほど 大きい、こい あい色の ドラゴン。4本足で ふんばり、首を のばして ほえる。大きな こうもりの つばさ・長い つの・せなかの とげ・青い ほのお */
export const bahamutH = o => dragonHQ(o, { size: 1.34, col: o.c || '#3a3a52', colD: o.pc || '#22223a', stand: 1, noMane: 1, spade: 1, beard: o.beard || '#22223a', metal: .42, pk: .5,
  N: [[1.52, 2.02, 0, .23], [1.22, 1.98, 0, .26], [.94, 1.68, 0, .31], [.62, 1.3, 0, .38]], hc: [1.9, 2.06, .05], R: .44, hpitch: -.16, turn: .38, jaw: .3,
  spikeFrom: 6, spikeCol: o.acc || '#e8e8ff', spikeK: 1.5, spikeMax: .3, every: 2,
  face: { eye: o.eye || '#7af0ff', sclera: '#eaffff', rim: '#0a3048', glow: .6, whisk: 0, plainHorn: 1, hornL: 1.4, horn: o.acc || '#e8e8ff', tilt: .24, openU: .72, fang: 1.6 },
  wing: { kind: 'bat', span: 2.5, col: o.wc || '#5a4a8a', col2: o.wc2, dih: .55, rz: -.6, root: [.1, 1.38, .28], rainbow: 0 }, flame: .6, flameC: '#8fdcff' });
/* 線に そった 体（りゅう・うみへび）の わく：T＝頭から しっぽへ 進む 向き、V＝おなかの 向き、Z＝右 */
function pathFrames(pts) { return pts.map((b, i) => { const a = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)], T = norm(sub(n.slice(0, 3), a.slice(0, 3))); let V = sub([0, -1, 0], mul(T, -T[1])); V = vlen(V) < 1e-3 ? [1, 0, 0] : norm(V); return { p: b.slice(0, 3), r: b[3], T, V, Z: cross(T, V) }; }); }
/* りゅうの 顔まわりの かざり（えだ分かれの つの・長い ひげ・きば）と 目 */
function ryuFace(ex, eyes, Fh, H, R, q = {}) {
  const hw = p => toW(Fh, p), ivory = q.horn || '#f8eed6';
  for (const sg of [1, -1]) {
    const hb = hw([H.horn[0], H.horn[1], H.horn[2] * sg]), hdD = dirW(Fh, [-.55, .8, sg * .22]), L = R * 2.1 * (q.hornL || 1);
    ex.push({ t: 'claw', p: hb, d: hdD, c: dirW(Fh, [-1, -.2, 0]), len: L, r: R * .14, curve: .3, tip: .12, col: ivory, rough: .45 });
    if (!q.plainHorn) { ex.push({ t: 'claw', p: add(hb, mul(hdD, L * .34)), d: dirW(Fh, [.35, .93, sg * .1]), c: dirW(Fh, [1, 0, 0]), len: R * .85, r: R * .085, curve: .2, tip: .15, col: ivory, rough: .45 });
      ex.push({ t: 'claw', p: add(add(hb, mul(hdD, L * .62)), mul(dirW(Fh, [-1, -.2, 0]), L * .06)), d: dirW(Fh, [-.95, .25, sg * .3]), c: dirW(Fh, [0, 1, 0]), len: R * .7, r: R * .07, curve: .2, tip: .15, col: ivory, rough: .45 }); }
    if (q.whisk !== 0) ex.push({ t: 'claw', p: hw([H.lip[0], H.lip[1], H.lip[2] * sg]), d: dirW(Fh, [.25, -.15, sg]), c: dirW(Fh, [-1, -.35, 0]), len: R * 3.0 * (q.whisk || 1), r: R * .05, curve: 1.0, tip: .08, col: q.whiskC || '#fff4c2', rough: .5 });
    ex.push({ t: 'claw', p: hw([1.12, -.26, sg * .36]), d: dirW(Fh, [.05, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .22 * (q.fang || 1), r: R * .06, curve: .2, tip: .3, col: '#fffaf0', rough: .35 });
    eyes.push({ hq: 1, p: hw([H.eye[0], H.eye[1], H.eye[2] * sg]), r: H.eyeR * R * .98, dir: dirW(Fh, [1, .04, sg * .5]), iris: q.eye || '#ffe14d', ir: 68, pr: .4, pupil: q.pupil || 'oval', sclera: q.sclera || '#fffbe8', rim: q.rim || '#4a3008', glow: q.glow ?? .32, halo: 2.4, lid: q.lid, openU: q.openU ?? .82, openL: .54, tilt: -sg * (q.tilt ?? .1), blink: sg > 0 ? 0 : .03 });
  }
}
/* 顔の 色ぬり（口の 中・はなの あな・目の ふち・ほお・耳の 中） */
function ryuFacePaint(paint, Fh, H, R, col, bel) {
  const hw = p => toW(Fh, p), inMouth = hl => Math.hypot((hl[0] - .85) / .66, (hl[1] + .3 + H.jaw * .5) / (.1 + H.jaw * .48), hl[2] / .5);
  paint.push({ c: mixc(col, bel, .5), p: hw([1.15, -.1, 0]), r: R * .75, f: .7, k: .6 });
  paint.push({ c: '#6a1a22', fn: (x, y, z) => { const hl = toL(Fh, [x, y, z]); return vlen(hl) < 2.2 ? sstep(1.0, .84, inMouth(hl)) * sstep(1.5, 1.36, hl[0]) : 0; }, k: 1 });
  for (const sg of [1, -1]) { paint.push({ c: mixc(col, '#ff8f8f', .5), p: hw([.2, -.12, sg * .7]), r: R * .3, f: .8, k: .5 }); paint.push({ c: shade(col, .5), p: hw([H.eye[0], H.eye[1], H.eye[2] * sg]), r: R * .38, f: .5, k: .8 }); paint.push({ c: shade(col, .35), p: hw([1.53, .16, sg * .22]), r: R * .09, f: .5, k: .9 }); paint.push({ c: mixc(col, '#ff7a9a', .5), p: hw([H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .3, f: .7, k: .6 }); }
}
/* =====================================================================
   セイリュウ：ひがしを まもる 青い りゅう。雲の 上を うねって とぶ。
   特徴 ①長い 体が 上下左右に うねる ②白い たてがみが 頭から しっぽまで ながれる ③つの・長い ひげ・光る 玉
   ===================================================================== */
export function seiryuH(o) {
  const s = (o.k || 1.15) * 1.02, col = o.c || '#2a7ad8', colD = o.pc || '#14408a', bel = o.l || '#bfe0ff', mn = o.mane || '#e8f4ff';
  const B = [], ex = [], eyes = [];
  const PT = [[1.2, 2.3, .05, .21], [.95, 1.92, .12, .25], [.55, 1.55, .3, .28], [.0, 1.55, .42, .29], [-.5, 1.88, .2, .28], [-1.0, 1.85, -.2, .26], [-1.45, 1.42, -.4, .23], [-1.9, 1.15, -.2, .19], [-2.35, 1.35, .15, .14], [-2.7, 1.75, .3, .09], [-2.85, 2.1, .25, .045]];
  const L = crLine(PT, 5), FM = pathFrames(L), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .1), W0);
  const R = .37, hc = [1.5, 2.52, .07], Fh = FR(hc, rot(o.turn ?? .45, -.12, .05), R), H = headRyu({}), headW = place([...H.prims], Fh), hw = p => toW(Fh, p);
  B.push(...tube, ...place([c(PT[0].slice(0, 3), toW(Fh, [-.5, -.1, 0]), .21, .24, { k: .12 })], W0), ...headW);
  /* 足：前後 2つい。右前足は 玉を もつ */
  const zones = [zoneOf(tube, .04, .04), zoneOf(headW, .0175, .04)], FS = .38, ft = footClaw(.36), hd = handClaw(.62, .3), ivory = '#f8eed6';
  let orbC = null;
  for (const [fi, fw] of [[11, 1], [31, -1]]) for (const sg of [1, -1]) {
    const f = FM[fi], S0 = add(add(f.p, mul(f.V, f.r * .4)), mul(f.Z, sg * f.r * .78)), hold = fw > 0 && sg > 0;
    const el = add(S0, hold ? [.2, -.1, .12] : [fw * .14, -.22, sg * .1]), wr = add(el, hold ? [.24, .1, .03] : [.07, -.2, 0]), lp = place([...chain([S0, el, wr], [.15, .11, .08], .08), e(el, [.105, .105, .105], { k: .04 })], W0);
    const F = hold ? frameDir(wr, [.85, .32, .1], [0, -1, 0], FS * 1.1) : FR(add(wr, [-.02, -.1, 0]), rot(sg * .25, -.6, 0), FS), part = hold ? hd : ft, W = place(part.prims, F);
    B.push(...lp, ...W); zones.push(zoneOf([...lp, ...W], .022, .03));
    for (const t of part.tips) ex.push({ t: 'claw', p: toW(F, t.p), d: dirW(F, t.d), c: dirW(F, [0, -1, 0]), len: FS * (hold ? .24 : .3), r: t.r * FS * 1.1, curve: .5, col: ivory });
    if (hold) orbC = toW(F, [.46, -.38, 0]);
  }
  const paint = [{ c: shade(col, .72), top: 1, n0: .2, n1: .95, k: .5 }]; ryuFacePaint(paint, Fh, H, R, col, bel);
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .5), b0: .25, b1: .8, pat: 'scutes', pc: colD, ps: 1.1, pk: .4, paint, bump: .32, uvS: 1.0, metal: .3, rough: .32, coat: .75 } }];
  const plates = bellyPlates(L, { down: 1, off: 1.0, minR: .08 }), half = Math.floor(plates.length / 2);
  g.push({ hq: 1, prims: plates, zones: [zoneOf(plates.slice(0, half), .028, .03), zoneOf(plates.slice(half), .026, .03)], mat: { kind: 'skin', col: shade(bel, .86), belly: shade(bel, .7), b0: -.2, b1: .7, bump: .1, rough: .3, coat: .6 } });
  /* 白い たてがみ（頭から しっぽの 先まで）・しっぽの ふさ・あごひげ */
  const dp = [hw([-.7, .45, 0])], dr = [.085]; for (let i = 2; i < FM.length - 2; i += 3) { const f = FM[i]; dp.push(add(f.p, mul(f.V, -f.r * .92))); dr.push(Math.max(.03, .1 - i * .0013)); }
  const mane = place(chain(dp, dr, .05), W0), n3 = Math.ceil(mane.length / 3), tip = PT[10].slice(0, 3), tuft = place([e(add(tip, [-.02, .1, 0]), [.1, .2, .09], { k: .06 }), e(add(tip, [.06, .34, 0]), [.07, .15, .06], { k: .05 })], W0), beard = place([e([.62, -.66 - H.jaw, 0], [.15, .22, .13], { k: .05 })], Fh);
  const mz = [zoneOf(mane.slice(0, n3), .034, .03), zoneOf(mane.slice(n3, 2 * n3), .034, .03), zoneOf(mane.slice(2 * n3), .032, .03), zoneOf(tuft, .03, .03), zoneOf(beard, .022, .02)];
  g.push({ hq: 1, zones: mz.map(z => ({ ...z, h: z.h * 1.25 })), furZones: mz.map(z => ({ ...z, h: z.h * 1.6 })), prims: [...mane, ...tuft, ...beard], mat: { kind: 'fur', col: mn, belly: mixc(mn, col, .35), b0: -.4, b1: .5 }, fur: { len: .19, layers: 6, gravity: .03, comb: .45, under: .62, flow: () => [-.85, .35, 0] } });
  ryuFace(ex, eyes, Fh, H, R, { eye: o.eye || '#ffe14d', lid: shade(col, .7), whiskC: mn, glow: .35 });
  if (orbC) ex.push({ t: 'lamp', p: orbC, col: o.orb || '#7af0ff', r: .15 });
  ex.push({ t: 'cloud', p: [-.5, .42, 0], s: 2.0 }, { t: 'cloud', p: [.9, .3, .3], s: 1.0 });
  const top = hw(H.top);
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .025, core: 1.2, breathe: .01, bob: .05 },
    anchors: { top, topR: R * .8, neck: [1.0, 1.98, .1], neckR: .27, neckAxis: [.5, .8, 0], scarfTail: [1.1, 1.8, .3], cape: { flat: 1, p: [.3, 1.86, .4], w: 1.1, h: .7, r: .29, dy: .2, sag: -.02, flare: .1, clasp: [.52, 1.8, .34], claspR: .05 }, back: [-.2, 1.9, .3], h: top[1] + .45, snout: hw(H.snout), tail: tip, hp: hc, hs: 1, R, hand: orbC || hc } };
}

/* =====================================================================
   リヴァイアサン：海で いちばん 大きな かいぶつ。水から 出たり 入ったり する 太い 体。
   特徴 ①たての ように かたい うろこ（せなかに ならぶ 大きな 板） ②大きく あけた 口と 歯 ③水色の ひれ・しおふき
   ===================================================================== */
export function leviathanH(o) {
  const s = (o.k || 1.2) * 1.0, col = o.c || '#2a5a9a', colD = o.pc || '#0e2248', bel = o.l || '#c8ecff', fin = o.fin || '#3ac8e8';
  const B = [], ex = [], eyes = [];
  /* 水めん＝y 0。首を 高く 出し、体は 3つの 山に なって 水から 出る */
  const PT = [[1.3, 1.25, .0, .3], [1.08, .62, .06, .37], [.72, -.25, .12, .42], [.12, .52, .2, .44], [-.5, -.32, .1, .43], [-1.12, .46, -.12, .39], [-1.72, -.3, -.2, .3], [-2.2, .3, -.1, .2], [-2.52, .82, .02, .11]];
  const L = crLine(PT, 6), FM = pathFrames(L), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .12), W0);
  const R = .47, hc = [1.62, 1.52, .04], Fh = FR(hc, rot(o.turn ?? .42, -.06, .04), R), H = headRyu({ jaw: .24, eyeR: .24 }), headW = place(H.prims, Fh), hw = p => toW(Fh, p);
  B.push(...tube, ...place([c(PT[0].slice(0, 3), toW(Fh, [-.5, -.1, 0]), .3, .34, { k: .14 }), e([-.62, .0, .86], [.4, .34, .1], { m: 1, k: .05, rot: [.8, .2, 0] })], W0).slice(0, 1), ...headW, ...place([e([-.6, .1, .9], [.44, .36, .12], { m: 1, k: .05, rot: [1.0, .3, 0] })], Fh));
  const zones = [zoneOf(tube, .044, .04), zoneOf(headW, .02, .06)];
  const paint = [{ c: shade(col, .7), top: 1, n0: .2, n1: .95, k: .5 }]; ryuFacePaint(paint, Fh, H, R, col, bel);
  for (const sg of [1, -1]) paint.push({ c: fin, p: hw([-.6, .1, sg * 1.0]), r: R * .5, f: .6, k: .8 });
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .55), b0: .2, b1: .8, pat: 'scutes', pc: colD, ps: .9, pk: .45, paint, bump: .34, uvS: .8, metal: .25, rough: .3, coat: .8 } }];
  /* おなかの 板（うすい 水色）と、せなかの たての ような うろこ（こい 青） */
  const plates = bellyPlates(L, { down: 1, off: 1.0, minR: .1 }), h1 = Math.floor(plates.length / 2);
  g.push({ hq: 1, prims: plates, zones: [zoneOf(plates.slice(0, h1), .032, .03), zoneOf(plates.slice(h1), .03, .03)], mat: { kind: 'skin', col: shade(bel, .84), belly: shade(bel, .68), b0: -.2, b1: .7, bump: .1, rough: .28, coat: .7 } });
  const sh = []; let acc = 0, nx = .2;
  for (let i = 4; i < FM.length - 6; i++) { const f = FM[i]; acc += vlen(sub(f.p, FM[i - 1].p)); if (acc < nx) continue; nx = acc + f.r * .62; const D = mul(f.V, -1); for (const zs of [-.5, 0, .5]) { const n = norm(add(D, mul(f.Z, zs * 1.1))), q = add(f.p, mul(n, f.r * .97)); sh.push(...place([e([0, 0, 0], [f.r * .42, f.r * .13, f.r * .3], { k: .012 })], { o: add(q, mul(f.T, -f.r * .12)), M: [norm(add(f.T, mul(n, -.28))), norm(add(n, mul(f.T, .28))), cross(f.T, n)], s: 1 })); } }
  const s1 = Math.floor(sh.length / 3);
  g.push({ hq: 1, prims: sh, zones: [zoneOf(sh.slice(0, s1), .03, .03), zoneOf(sh.slice(s1, 2 * s1), .03, .03), zoneOf(sh.slice(2 * s1), .028, .03)], mat: { kind: 'scale', col: shade(col, .8), belly: mixc(col, fin, .5), b0: -.5, b1: .3, bump: .2, uvS: 1.2, metal: .35, rough: .28, coat: .9, paint: [{ c: mixc(col, fin, .6), top: 1, n0: .55, n1: 1, k: .45 }] } });
  /* せなかの ひれ（水色の とげ）・しっぽの ひれ・歯 */
  for (let i = 6; i < FM.length - 3; i += 4) { const f = FM[i], D = mul(f.V, -1), Ln = Math.min(.42, .12 + f.r * .7); ex.push({ t: 'claw', p: add(f.p, mul(D, f.r * .95)), d: norm(add(D, mul(f.T, .55))), c: f.T, len: Ln, r: Ln * .3, curve: .25, tip: .15, col: fin, rough: .3 }); }
  ex.push({ t: 'fluke', p: PT[8].slice(0, 3), s: .8, col: fin, up: 1 });
  for (let i = 0; i < 6; i++) for (const sg of [1, -1]) { const a = .25 + i * .2, up = hw([.85 + .5 * Math.cos(a), -.3, sg * .44 * Math.sin(a)]), lo = hw([.8 + .5 * Math.cos(a), -.44 - H.jaw * (1.0 + .5 * Math.cos(a)), sg * .4 * Math.sin(a)]); ex.push({ t: 'claw', p: up, d: dirW(Fh, [.05, -1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * (i === 1 ? .26 : .14), r: R * .055, curve: .15, tip: .3, col: '#fffaf0', rough: .35 }); if (i % 2) ex.push({ t: 'claw', p: lo, d: dirW(Fh, [.05, 1, 0]), c: dirW(Fh, [-1, 0, 0]), len: R * .14, r: R * .05, curve: .1, tip: .3, col: '#fffaf0', rough: .35 }); }
  g.push({ hq: 1, resK: .5, prims: place([e([.8, -.5 - H.jaw * 1.0, 0], [.42, .07, .28], { k: .05, rot: [0, -H.jaw * .9, 0] })], Fh), mat: { kind: 'skin', col: '#c8485c', belly: '#c8485c', bump: .1 } });
  ryuFace(ex, eyes, Fh, H, R, { eye: o.eye || '#ffe14d', lid: shade(col, .7), whiskC: bel, whisk: .7, glow: .4, plainHorn: 1, hornL: 1.15, horn: o.hornCol || '#e8f4ff', fang: 0.01, tilt: .22, openU: .74 });
  const top = hw(H.top);
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .02, core: 1.4, breathe: .01, wave: .02 }, water: true, waterY: 0,
    anchors: { top, topR: R * .8, neck: [1.14, .8, .05], neckR: .4, neckAxis: [.3, .95, 0], scarfTail: [1.3, .7, .3], back: [.12, .98, .2], h: top[1] + .5, snout: hw(H.snout), tail: PT[8].slice(0, 3), hp: hc, hs: 1, R } };
}

/* =====================================================================
   ヤマタノオロチ：8つの 頭と 8つの おを もつ 大ヘビ。
   特徴 ①高さの ちがう 8本の 首が おうぎの ように 広がる ②赤い おなか・赤く 光る 目 ③せなかの こけと 木、おの 先から のぞく つるぎ
   ===================================================================== */
export function orochiH(o) {
  const s = (o.k || 1.1) * 1.0, col = o.c || '#2a6a4a', colD = o.pc || '#143a26', bel = o.l || '#c8402a', NH = 8;
  const B = [], ex = [], eyes = [], zones = [], plates = [], pz = [], paint = [{ c: shade(col, .7), top: 1, n0: .3, n1: .95, k: .45 }, { c: '#3a8a4a', top: 1, n0: .75, n1: 1, k: .5, noise: 5 }, { c: shade(bel, .8), under: 1, n0: .15, n1: .7, k: .9 }];
  const body = place([e([-.3, .62, 0], [1.25, .6, 1.0], { k: .3 }), e([.4, .7, 0], [.7, .52, .92], { k: .3 }), e([-.2, .3, 0], [1.2, .34, .95], { k: .2 })], W0);
  B.push(...body); const necks = [], tails = [...body];
  let topA = [0, 0, 0], hp0 = null;
  for (let i = 0; i < NH; i++) {
    const t = i / (NH - 1) - .5, z = t * 2.4, hi = (i % 2 ? 2.85 : 2.05) + (1 - Math.abs(t) * 2) * .4, fx = (i % 2 ? 1.0 : 1.7) - Math.abs(t) * .5;
    const L = crLine([[fx + .22, hi, z * 1.05, .15], [fx * .78, hi * .93, z, .17], [.78, hi * .56, z * .76, .22], [.5, .8, z * .42, .28]], 4), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .1), W0);
    const R = .25 * (i % 2 ? 1.06 : 1), hc = add(L[0].slice(0, 3), [.2, .05, 0]), Fh = FR(hc, rot(t * 1.0 + .12, i % 2 ? -.02 : -.26, 0), R), H = headRyu({ jaw: i % 3 === 0 ? .3 : i % 3 === 1 ? .1 : .2, eyeR: .27 }), headW = place(H.prims, Fh);
    B.push(...tube, ...place([c(L[0].slice(0, 3), toW(Fh, [-.5, -.1, 0]), .15, .17, { k: .1 })], W0), ...headW);
    necks.push(...tube); zones.push(zoneOf(headW, .03, .03));
    ryuFacePaint(paint, Fh, H, R, col, mixc(col, '#d8e8a0', .6));
    ryuFace(ex, eyes, Fh, H, R, { eye: o.eye || '#ff3a2a', sclera: '#ffe9d8', rim: '#5a0a08', glow: .55, lid: shade(col, .6), whisk: 0, plainHorn: 1, hornL: .62, horn: '#e8d8a0', tilt: .26, openU: .72, fang: 1.5 });
    const pl = bellyPlates(L, { off: 1.0, minR: .1, sp: .5, thick: .26, ex, spikeFrom: 2, spikeCol: '#c8d878', every: 2, spikeK: .9 }); plates.push(...pl);
    const top = toW(Fh, H.top); if (top[1] > topA[1]) { topA = top; hp0 = { hc, R, sn: toW(Fh, H.snout) }; }
  }
  /* 8本の お：後ろへ 広がり、先が はね上がる。まん中の おの 先に つるぎ */
  for (let i = 0; i < 8; i++) {
    const t = i / 7 - .5, z = t * 2.0, L = crLine([[-1.2, .6, z * .5, .26], [-1.9, .42, z, .2], [-2.5, .5 + .25 * Math.cos(i * 2), z * 1.28, .13], [-3.0, .95 + .22 * Math.sin(i * 3), z * 1.34, .05]], 3), tube = place(chain(L.map(p => p.slice(0, 3)), L.map(p => p[3]), .1), W0);
    B.push(...tube); tails.push(...tube);
    if (i === 4) { const e0 = L[L.length - 1].slice(0, 3), d = norm([-.5, .85, .1]); ex.push({ t: 'claw', p: add(e0, mul(d, -.05)), d, c: [0, 0, 1], len: .62, r: .05, curve: 0, tip: .08, col: '#e8f0f6', rough: .15 }, { t: 'ball', p: add(e0, mul(d, .02)), r: .07, col: '#ffd34d', mat: 'metal' }); }
  }
  zones.unshift(zoneOf(tails, .075, .04), zoneOf(necks, .058, .04));
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .5), b0: -.3, b1: .1, pat: 'mottle', pc: colD, ps: .7, pk: .5, paint, bump: .32, uvS: 1.0, metal: .15, rough: .4, coat: .5 } }];
  g.push({ hq: 1, prims: plates, zones: [zoneOf(plates, .05, .03)], mat: { kind: 'skin', col: shade(bel, .8), belly: shade(bel, .62), b0: -.2, b1: .7, bump: .1, rough: .32, coat: .6 } });
  for (const [p, n] of [[[-.5, 1.22, .3], 4], [[-.9, 1.1, -.4], 3], [[-.1, 1.26, -.2], 3], [[-.6, 1.18, 0], 2]]) ex.push({ t: 'tuft', p, col: '#4a8a3a', n });
  return { groups: g, eyes, extras: ex, lid: shade(col, .6), scale: s, anim: { sway: .028, core: 1.5, breathe: .01 },
    anchors: { top: topA, topR: .2, neck: [.8, 1.5, 0], neckR: .3, back: [-.4, 1.25, 0], h: topA[1] + .35, snout: hp0.sn, hp: hp0.hc, hs: 1, R: hp0.R } };
}

/* =====================================================================
   ゲンブ：北を まもる、ヘビが まきついた 大きな カメ。
   特徴 ①山の ような こうら（1まい 1まいの 板と とげ） ②こうらに まきついて 首を 上げる ヘビ ③どっしりした 足と かしこい 顔
   ===================================================================== */
export function genbuH(o) {
  const s = (o.k || 1.1) * (o.sz || 1.2) * .82, col = o.c || '#2a3a34', bel = o.l || '#6a8a7a', shC = o.d || '#1e2a2e', scC = o.sc || '#3a7a8a', snC = o.snake || '#3a8a5a';
  const B = [], ex = [], eyes = [], C0 = [0, .78, 0], SR = [1.15, .66, .98];
  const onShell = (th, ph, k = 1) => [C0[0] + SR[0] * Math.cos(ph) * Math.cos(th) * k, C0[1] + SR[1] * Math.sin(ph) * k, C0[2] + SR[2] * Math.cos(ph) * Math.sin(th) * k], nrm = (th, ph) => norm([Math.cos(ph) * Math.cos(th) / SR[0], Math.sin(ph) / SR[1], Math.cos(ph) * Math.sin(th) / SR[2]]);
  /* 体（こうらの 下）・首・足・しっぽ */
  const neck = crLine([[1.86, 1.0, 0, .2], [1.5, .84, 0, .24], [1.05, .62, 0, .3]], 3), body = place([e([0, .5, 0], [1.05, .34, .86], { k: .15 }), ...chain(neck.map(p => p.slice(0, 3)), neck.map(p => p[3]), .12), ...chain([[-1.0, .5, 0], [-1.45, .36, .06], [-1.72, .3, .14]], [.2, .12, .05], .1)], W0);
  const R = .3, hc = [2.08, 1.1, .03], Fh = FR(hc, rot(o.turn ?? .4, .05, .04), R), HP = [];
  HP.push(e([-.1, .1, 0], [.9, .74, .82], { k: .2 }), e([.5, .0, 0], [.6, .46, .6], { k: .18 }), e([.98, -.06, 0], [.26, .26, .34], { k: .08 }), c([1.1, -.06, 0], [1.26, -.3, 0], .16, .06, { k: .06 }),      // くちばし（先が 下へ まがる）
    e([.5, -.52, 0], [.56, .13, .46], { k: .08, rot: [0, -.08, 0] }), e([.4, .46, .44], [.36, .14, .28], { m: 1, k: .07, rot: [-.3, 0, -.1] }), e([1.16, .1, .12], [.04, .035, .04], { m: 1, sub: 1, k: .02 }),
    e([.72, -.36, 0], [.56, .035, .5], { sub: 1, k: .03 }), c([.2, -.36, .44], [.04, -.2, .5], .05, .035, { m: 1, sub: 1, k: .03 }), e([.5, .2, .52], [.25, .24, .25], { m: 1, sub: 1, k: .06 }));
  const headW = place(HP, Fh), hw = p => toW(Fh, p), legs = [], zones = [];
  for (const [x, z, yw] of [[.78, .78, .5], [.78, -.78, -.5], [-.72, .78, 2.5], [-.72, -.78, -2.5]]) { const sg = Math.sign(z), G = [x + Math.cos(yw) * .32, 0, z + Math.sin(yw) * .2], K = [x + Math.cos(yw) * .2, .3, z + sg * .12];
    const lp = place([...chain([[x * .86, .5, z * .8], K, add(G, [-Math.cos(yw) * .06, .14, 0])], [.27, .23, .2], .1), e(add(G, [0, .1, 0]), [.24, .12, .23], { k: .06 })], W0); legs.push(...lp); zones.push(zoneOf(lp, .036, .03));
    for (const a of [-.6, -.2, .2, .6]) ex.push({ t: 'claw', p: [G[0] + Math.cos(yw + a) * .2, .07, G[2] + Math.sin(yw + a) * .2], d: norm([Math.cos(yw + a), -.25, Math.sin(yw + a)]), c: [0, -1, 0], len: .13, r: .045, curve: .3, tip: .4, col: '#d8d2c0' }); }
  B.push(...body, ...legs, ...headW); zones.push(zoneOf(body, .05, .04), zoneOf(headW, .0165, .04));
  const paint = [{ c: shade(col, .7), top: 1, n0: .2, n1: .95, k: .4 }, { c: mixc(col, bel, .8), p: hw([.9, -.4, 0]), r: R * .9, f: .7, k: .7 }, { c: '#4a2a2a', fn: (x, y, z) => { const l = toL(Fh, [x, y, z]); return vlen(l) < 1.8 ? sstep(1, .8, Math.hypot((l[0] - .72) / .56, (l[1] + .36) / .05, l[2] / .5)) : 0; }, k: 1 }];
  for (const sg of [1, -1]) paint.push({ c: shade(col, .5), p: hw([.5, .2, sg * .5]), r: R * .36, f: .5, k: .8 }, { c: mixc(col, '#ff9a9a', .4), p: hw([.1, -.2, sg * .66]), r: R * .3, f: .8, k: .45 });
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'scale', col, belly: mixc(col, bel, .6), b0: -.3, b1: .1, pat: 'scutes', pc: shade(col, .6), ps: 1.2, pk: .4, paint: [...paint, { c: mixc(col, bel, .7), under: 1, n0: .2, n1: .7, k: .7 }], bump: .4, uvS: 1.0, rough: .5 } }];
  /* こうら：ドームの 上に 六角の 板（まん中 1・内がわ 6・外がわ 10）、ふちの 板、とげ */
  const SH = place([e(C0, SR, { k: .1 }), e([0, .56, 0], [1.24, .2, 1.06], { k: .08 })], W0), sc = [];
  const scute = (th, ph, r, h) => { const p = onShell(th, ph, 1.0), n = nrm(th, ph), F = frameN(p, n, [1, 0, 0]); sc.push({ p, n, r }); SH.push(...place([e([0, 0, 0], [r, r * .95, h], { k: .03 })], F)); };
  scute(0, Math.PI / 2, .3, .12); for (let i = 0; i < 6; i++) scute(i / 6 * Math.PI * 2 + .2, .98, .29, .11); for (let i = 0; i < 10; i++) scute(i / 10 * Math.PI * 2, .42, .27, .1);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; SH.push(...place([e([Math.cos(a) * 1.2, .56, Math.sin(a) * 1.02], [.17, .09, .14], { k: .04, rot: [-a, 0, 0] })], W0)); }
  for (const q of sc.slice(0, 7)) ex.push({ t: 'claw', p: add(q.p, mul(q.n, .08)), d: norm(add(q.n, [-.25, 0, 0])), c: [-1, 0, 0], len: .22, r: .075, curve: .15, tip: .2, col: o.spikes || '#4a6a7a', rough: .4 });
  g.push({ hq: 1, prims: SH, zones: [zoneOf(SH, .034, .03)], mat: { kind: 'shell', col: shC, belly: shade(shC, .8), b0: -.3, b1: .1, bump: .5, uvS: 1.4, rough: .42, coat: .5, paint: [{ c: scC, fn: (x, y, z, nx, ny, nz) => { let m = 9; for (const q of sc) m = Math.min(m, Math.abs(Math.hypot(x - q.p[0], y - q.p[1], z - q.p[2]) / q.r - .93)); return sstep(.2, .04, m); }, k: .75 }, { c: mixc(shC, scC, .5), top: 1, n0: .6, n1: 1, k: .35 }] } });
  /* ヘビ：しっぽの ほうから こうらを ななめに こえ、前で 首を 上げて カメの 顔を 見る */
  const SP = [[-1.5, .42, -.5, .05], onShell(3.6, .25, 1.12).concat(.1), onShell(2.6, .75, 1.16).concat(.13), onShell(1.5, 1.2, 1.2).concat(.14), onShell(.5, .85, 1.17).concat(.14), onShell(-.4, .3, 1.14).concat(.14), [1.18, .9, -.86, .13], [1.3, 1.5, -.7, .12], [1.5, 1.92, -.42, .11]].reverse();
  const SL = crLine(SP, 5), st = place(chain(SL.map(p => p.slice(0, 3)), SL.map(p => p[3]), .08), W0), R2 = .2, sh0 = SL[0].slice(0, 3), Fs = FR(add(sh0, [.2, .04, .1]), rot(.5, -.5, .1), R2), H2 = headRyu({ jaw: .12, eyeR: .27 }), sW = place(H2.prims, Fs);
  const sPaint = [{ c: shade(snC, .7), top: 1, n0: .3, n1: .95, k: .4 }]; ryuFacePaint(sPaint, Fs, H2, R2, snC, mixc(snC, '#e8f0c0', .6));
  g.push({ hq: 1, prims: [...st, ...place([c(sh0, toW(Fs, [-.5, -.1, 0]), .11, .13, { k: .08 })], W0), ...sW], zones: [zoneOf(st, .034, .03), zoneOf(sW, .0165, .03)], mat: { kind: 'scale', col: snC, belly: mixc(snC, '#e8f0c0', .6), b0: -.3, b1: .1, pat: 'bands', pc: shade(snC, .55), ps: 1.6, pk: .5, paint: [...sPaint, { c: mixc(snC, '#e8f0c0', .7), under: 1, n0: .2, n1: .7, k: .8 }], bump: .3, uvS: 1.3, rough: .35, coat: .6 } });
  ryuFace(ex, eyes, Fs, H2, R2, { eye: '#ffd23a', lid: shade(snC, .7), whisk: 0, plainHorn: 1, hornL: .01, glow: .3, fang: 1.4, tilt: .2 });
  ex.push({ t: 'tongue', p: toW(Fs, H2.snout), len: .16 });
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: hw([.5, .2, sg * .52]), r: R * .245, dir: dirW(Fh, [1, .05, sg * .45]), iris: o.eye || '#8fe8ff', ir: 66, pr: .42, sclera: '#f2ffff', rim: '#0a3a4a', glow: .4, halo: 2.2, lid: shade(col, .7), openU: .68, openL: .5, tilt: sg * .12, blink: sg > 0 ? 0 : .03 });
  const top = [0, C0[1] + SR[1] + .12, 0];
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .012, core: 1.8, breathe: .012 },
    anchors: { top: hw([-.1, .86, 0]), topR: R * .8, neck: [1.5, .86, 0], neckR: .27, neckAxis: [.9, .35, 0], scarfTail: [1.5, .6, .2], back: top, h: 2.2, snout: hw([1.26, -.2, 0]), hp: hc, hs: 1, R } };
}

/* 羽の かさなり（うろこ形の 羽を 輪に ならべる）：線 pts（[x,y,z,r]）に そって、首や むねを 羽で おおう */
function featherRings(pts, q = {}) {
  const out = [], n = q.n || 6; let acc = 0, nextAt = 0, row = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], T = norm(sub(b.slice(0, 3), a.slice(0, 3))); acc += vlen(sub(b.slice(0, 3), a.slice(0, 3))); if (acc < nextAt) continue; const r = b[3]; nextAt = acc + r * (q.gap || .62); row++;
    let U = cross(T, [0, 0, 1]); if (vlen(U) < 1e-3) U = [1, 0, 0]; U = norm(U); const V = cross(T, U);
    for (let k = 0; k < n; k++) { const an = (k + (row % 2) * .5) / n * Math.PI * 2, N0 = add(mul(U, Math.cos(an)), mul(V, Math.sin(an))), p = add(b.slice(0, 3), mul(N0, r * .86)); out.push(...place([e([0, 0, 0], [r * .62, r * .2, r * (q.w || .5)], { k: .015 })], { o: add(p, mul(T, r * .1)), M: [norm(add(T, mul(N0, .3))), norm(add(N0, mul(T, -.3))), cross(T, N0)], s: 1 })); } }
  return out;
}
/* =====================================================================
   スザク：南を まもる 赤い 鳥。ほのおを まとって とぶ。
   特徴 ①大きく 広げた ほのお色の つばさ ②目玉もようの 長い お（クジャクの ように 広がる） ③金色の かんむり羽と かぎ形の くちばし
   ===================================================================== */
export function suzakuH(o) {
  const S = (o.sz || 1.2), s = (o.k || 1) * S * .95, col = o.c || '#e8283a', bel = o.l || '#ffb020', gold = o.crest || '#ffd45a';
  const B = [], ex = [], eyes = [];
  const NK = crLine([[.86, 2.3, 0, .1], [.66, 2.08, 0, .11], [.64, 1.78, 0, .13], [.42, 1.5, 0, .17]], 4), body = place([e([0, 1.4, 0], [.56, .36, .34], { k: .16, rot: [0, .12, 0] }), e([.3, 1.36, 0], [.3, .3, .28], { k: .14 }), e([-.42, 1.38, 0], [.3, .22, .22], { k: .12 }), ...chain(NK.map(p => p.slice(0, 3)), NK.map(p => p[3]), .1)], W0);
  const R = .2, hc = [.98, 2.36, .03], Fh = FR(hc, rot(o.turn ?? .45, -.02, .04), R), HP = [e([-.1, .08, 0], [.95, .88, .86], { k: .2 }), e([.3, .4, 0], [.56, .3, .56], { k: .16 }), e([.5, -.1, 0], [.5, .4, .5], { k: .16 }), e([.42, .46, .4], [.34, .12, .26], { m: 1, k: .07, rot: [-.35, 0, -.22] }), e([.1, -.26, .56], [.4, .36, .26], { m: 1, k: .14 }), e([.52, .2, .5], [.26, .25, .26], { m: 1, sub: 1, k: .06 })];
  const headW = place(HP, Fh), hw = p => toW(Fh, p), fr = featherRings(NK.slice(2), { n: 7 }), ch = featherRings([[.62, 1.42, 0, .3], [.48, 1.3, 0, .34], [.3, 1.2, 0, .36], [.1, 1.16, 0, .36]], { n: 9, gap: .5 });
  B.push(...body, ...headW, ...fr, ...ch);
  const zones = [zoneOf(body, .034, .04), zoneOf([...fr, ...ch], .0215, .03), zoneOf(headW, .0125, .03)];
  const paint = [{ c: shade(col, .72), top: 1, n0: .3, n1: .95, k: .4 }, { c: bel, under: 1, n0: .1, n1: .7, k: .85 }, { c: mixc(col, bel, .6), p: [.5, 1.3, 0], r: .4, f: .7, k: .6 }, { c: gold, p: hw([.5, -.05, 0]), r: R * .6, f: .6, k: .6 }];
  for (const sg of [1, -1]) paint.push({ c: '#ffffff', p: hw([.52, .2, sg * .5]), r: R * .46, f: .5, k: .5 }, { c: shade(col, .5), p: hw([.52, .2, sg * .5]), r: R * .34, f: .4, k: .8 });
  const g = [{ hq: 1, prims: B, zones, mat: { kind: 'feather', col, belly: mixc(col, bel, .4), b0: -.3, b1: .1, paint }, fur: { len: .03, layers: 4, gravity: .004, comb: .7, under: .85, flow: () => [-.8, -.5, 0] }, furZones: [zoneOf(body, .05, .04)] }];
  /* くちばし（金色・先が かぎ形）と かんむり羽・長い お */
  const bk = place([c([.62, -.02, 0], [1.34, -.1, 0], .34, .13, { k: .05 }), c([1.34, -.1, 0], [1.5, -.42, 0], .13, .03, { k: .04 }), c([.62, -.34, 0], [1.2, -.36, 0], .22, .08, { k: .04 }), e([.95, -.22, 0], [.5, .03, .3], { sub: 1, k: .02 }), e([.98, .08, .16], [.05, .04, .05], { m: 1, sub: 1, k: .02 })], Fh);
  g.push({ hq: 1, prims: bk, zones: [zoneOf(bk, .011, .02)], mat: { kind: 'skin', col: shade(o.billC || gold, .85), belly: shade(o.billC || gold, .6), b0: -.2, b1: .7, bump: .05, rough: .25, coat: .9 } });
  for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 1.3, p0 = hw([-.2, .86, Math.sin(a) * .3]), p1 = hw([-.5, 2.0, Math.sin(a) * 1.3]), p2 = hw([-1.0 + Math.abs(a) * .3, 2.9 - Math.abs(a) * .5, Math.sin(a) * 2.0]); ex.push({ t: 'horn', pts: [p0, p1, p2], r0: .026, r1: .01, col: gold }, { t: 'ball', p: p2, r: .035, col: col }); }
  ex.push({ t: 'fan', p: [-.62, 1.42, 0], s: 1.7 * S, col: o.tailC || '#ff7a1a', n: 11, eye: o.fanEye || '#ffe14d', up: 1 });
  for (const [z, len] of [[0, 2.5], [.36, 2.1], [-.36, 2.1]]) { const pts = [[-.6, 1.36, z * .3], [-1.2, 1.2, z], [-1.2 - len * .5, 1.0 + Math.abs(z) * .3, z * 1.6], [-1.2 - len, 1.26, z * 2.0]]; ex.push({ t: 'horn', pts, r0: .04, r1: .012, col: bel }, { t: 'ball', p: pts[3], r: .07, col: gold }, { t: 'ball', p: add(pts[3], [.01, 0, 0]), r: .04, col: '#2a6ad8' }); }
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: hw([.52, .2, sg * .5]), r: R * .25, dir: dirW(Fh, [1, .04, sg * .5]), iris: o.eye || '#ffe14d', ir: 66, pr: .42, sclera: '#fff6dc', rim: '#5a1a08', glow: .35, halo: 2.2, lid: shade(col, .7), openU: .74, openL: .52, tilt: -sg * .2, blink: sg > 0 ? 0 : .03 });
  ex.push({ t: 'wing', kind: 'feather', root: [-.02, 1.6, .22], span: (o.span || 1.3) * 1.55, col: o.wc || col, col2: o.wc2 || gold, m: 1, dih: o.dih ?? .5, hue: [.0, .14] });
  if (o.flame) ex.push({ t: 'flame', p: [-.1, 1.5, 0], s: 1.2 * S, col: '#ff8a2a', body: 1 });
  const top = hw([-.1, .98, 0]);
  return { groups: g, eyes, extras: ex, lid: shade(col, .7), scale: s, anim: { sway: .02, core: 2, bob: .1, breathe: .01, flap: 1 },
    anchors: { top, topR: R * .9, neck: [.65, 1.9, 0], neckR: .15, neckAxis: [.0, 1, 0], scarfTail: [.72, 1.72, .12], back: [-.2, 1.76, 0], h: top[1] + .7, snout: hw([1.5, -.3, 0]), hp: hc, hs: 1, R } };
}

/* =====================================================================
   ガルーダ：金色に かがやく 鳥の 王。人の 体に ワシの 顔と つばさ。
   特徴 ①空を おおう ほどの 大きな つばさ（赤から 金へ） ②かんむり・首かざり・うでわ（王さまの かざり） ③むねを おおう 羽の かさなりと 広がる お
   もとの 2本足の 体（関節の ある うで・足・手・かぎづめ）に、羽・つばさ・かざりを 足す
   ===================================================================== */
export function garudaH(o) {
  const sp = biped(Object.assign({}, o, { span: 0, wings: null, face: undefined })), an = sp.anchors, shY = an.shY, hipY = an.hipY, sz = an.sz || .26, gold = '#ffd34d', red = o.wc2 || '#e8283a';
  const G0 = sp.groups[0], fr = featherRings([[.03, shY + .02, 0, sz * .86], [.05, shY - .16, 0, sz * .98], [.05, shY - .34, 0, sz * .94], [.04, shY - .5, 0, sz * .84]], { n: 10, gap: .42, w: .42 });
  G0.prims.push(...fr); G0.zones = [...(G0.zones || []), zoneOf(fr, .022, .03)];
  G0.mat.paint = [...(G0.mat.paint || []), { c: o.chestC || '#ffb020', fn: (x, y, z, nx) => sstep(.1, .5, nx) * sstep(shY - .62, shY - .5, y) * sstep(shY + .1, shY - .02, y) * sstep(sz * 1.05, sz * .7, Math.abs(z)), k: .8 }];
  /* 金色の かぎ形の くちばし（顔の 向きは 目の 位置から もとめる） */
  { const E2 = sp.eyes.filter(q => q.p), e1 = E2[0].p, e2 = E2.length > 1 ? E2[1].p : [e1[0], e1[1], -e1[2]], hp = an.hp, mid = lerp(e1, e2, .5); let side = norm(sub(e1, e2)); if (side[2] < 0) side = mul(side, -1);
    let fw = sub(mid, hp); fw = norm(sub(fw, mul(side, dot(fw, side)))); fw = norm([fw[0], fw[1] * .3, fw[2]]); const up = cross(side, fw), R = vlen(sub(e1, hp)) * 1.12, Fb = { o: hp, M: [fw, up, side], s: R };
    const bk = place([c([.74, -.16, 0], [1.42, -.24, 0], .36, .13, { k: .05 }), c([1.42, -.24, 0], [1.56, -.56, 0], .13, .03, { k: .04 }), c([.74, -.46, 0], [1.26, -.5, 0], .22, .08, { k: .04 }), e([1.02, -.36, 0], [.5, .028, .3], { sub: 1, k: .02 }), e([1.04, -.06, .17], [.05, .04, .05], { m: 1, sub: 1, k: .02 })], Fb);
    sp.groups.push({ hq: 1, prims: bk, zones: [zoneOf(bk, .012, .02)], mat: { kind: 'skin', col: shade(o.beak || gold, .85), belly: shade(o.beak || gold, .6), b0: -.2, b1: .7, bump: .05, rough: .25, coat: .9 } }); an.snout = toW(Fb, [1.56, -.4, 0]); }
  sp.extras = sp.extras.filter(x => x.t !== 'wing' && x.t !== 'beak');
  sp.extras.push({ t: 'wing', kind: 'feather', root: [-.16, shY - .02, .12], span: 1.75, col: o.wc || '#ffb020', col2: red, m: 1, dih: o.dih ?? .8, rz: -.25, hue: [.13, .0] });
  sp.extras.push({ t: 'fan', p: [-.2, hipY + .02, 0], s: 1.15, col: red, n: 9, eye: gold, up: 1 });
  /* 王さまの かざり：首かざり・むねの ほうせき・うでわ・光の 輪 */
  sp.extras.push({ t: 'ring', p: [.02, shY + .03, 0], r: sz * .62, tube: .022, col: gold, flat: 1, mat: 'metal' }, { t: 'ball', p: [sz * .78, shY - .1, 0], r: .05, col: '#3ac8ff' }, { t: 'ring', p: [sz * .76, shY - .1, 0], r: .062, tube: .012, col: gold, mat: 'metal' });
  for (const sg of [1, -1]) sp.extras.push({ t: 'ring', p: [.0, shY - .2, sg * (sz + .12)], r: .095, tube: .02, col: gold, flat: 1, mat: 'metal' });
  sp.extras.push({ t: 'ring', p: [-.12, an.top[1] + .12, 0], r: .34, tube: .014, col: '#ffe9a0', glow: 1 }, { t: 'sparks', p: [0, shY, 0], col: '#ffe9a0', n: 14, spread: 1.3 });
  an.h = Math.max(an.h, an.top[1] + .55);
  return sp;
}

/* でんせつの UMA（crel.js）で 使う 部品 */
export const KIT = { add, sub, mul, dot, cross, vlen, norm, lerp, shade, sstep, rot, FR, frameDir, frameN, toW, dirW, toL, e, c, place, chain, zoneOf, W0, crLine, bellyPlates, headRyu, ryuFace, ryuFacePaint, pathFrames, featherRings, footClaw, handClaw, pawCat, headCat, headWolf, headApe, curlPrims, dragonHQ, headShisa, handApe, footApe };
