/* ===================== 作りこんだ からだ（HQ） =====================
   ほね組み（肩・ひじ・こし・ひざ・かかと）を 先に 決め、その 上に 肉を のせる。
   顔・手・足は「部品の 中の ざひょう」で 作ってから 向きを つけて 体に つなぐ（place）。
   顔・手・足の まわりだけ 目を 細かく する はこ（zones）を 出す → sdfGeometryHQ。
   使うのは LOOK に hq:1 が ついた UMAだけ（ほかの UMAは 今までの crea.js）。 */
import { dark, light, mixc } from './creutil.js?v=0b7454c9';
import { biped, quad } from './crea.js?v=0b7454c9';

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
  const P = [], cone = o.cone ?? .5, smile = o.smile ?? .5, mz = o.mz ?? 1;
  P.push(e([-.08, .12, 0], [1.0, .98, .9], { k: .2 }));                               // 頭の はち
  P.push(e([-.34, .62 + .2 * cone, 0], [.62, .46 + .42 * cone, .52], { k: .3, rot: [0, .5, 0] }));  // とがった 頭の てっぺん
  P.push(e([.2, -.52, 0], [.72, .46, .7], { k: .2 }));                                // あごの 土台
  P.push(e([.62, .36, .3], [.3, .17, .36], { m: 1, k: .09, rot: [-.25, 0, -.12] }));  // 眉の 出っぱり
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
  P.push(e([-.12, -.02, .9], [.13, .22, .07], { m: 1, k: .05 }));
  P.push(e([-.08, -.02, .96], [.07, .14, .04], { m: 1, sub: 1, k: .03 }));
  return { prims: P, eye: ey, eyeR: er, top: [-.3, 1.02 + .55 * cone, 0], nose: [1.2, -.2, 0], mouth: [1.2, -.58, 0], chin: [1.0, -.86, 0] };
}

/* =====================================================================
   サル・けもの人間（ビッグフットなど）
   ===================================================================== */
export function apeH(o) {
  const s = (o.big ? 1.15 : 1) * (o.small ? .62 : 1) * (o.k || 1), f = o.f || o.c || '#6a4428', face = o.face || '#b88a66', d = o.d || dark(f, .62);
  const B = [], ex = [], eyes = [];
  const hipY = 1.04, shY = hipY + .82, sw = .5 * (o.sh || 1);
  /* ---- ほね組み（歩きながら ふり返る）：右あし（+z）が 前、左あしが 後ろ。うでは 足と ぎゃく ---- */
  const hipR = [-.0, hipY, .2], kneeR = [.3, .58, .25], ankR = [.3, .15, .27];
  const hipL = [-.04, hipY, -.2], kneeL = [-.06, .56, -.25], ankL = [-.42, .3, -.27];
  const shR = [.08, shY, sw], elR = [-.18, shY - .54, sw + .18], wrR = [-.16, shY - 1.03, sw + .16];
  const shL = [.14, shY - .02, -sw], elL = [.38, shY - .5, -sw - .15], wrL = [.7, shY - .86, -sw - .07];
  /* ---- どう体：背骨は ゆるい S字。むねを 少し ひねる ---- */
  B.push(...place([
    e([-.03, hipY + .03, 0], [.3, .25, .33], { k: .2 }),                           // こつばん
    e([-.2, hipY - .02, .17], [.2, .22, .19], { m: 1, k: .14 }),                    // おしり
    e([.1, hipY + .28, 0], [.34, .3, .36], { k: .22 }),                             // おなか
    e([.12, hipY + .62, 0], [.37, .44, .48], { k: .22, rot: [.1, -.26, 0] }),       // ろっ骨（前に かたむける）
    e([.35, hipY + .66, .19], [.15, .17, .24], { m: 1, k: .16 }),                   // むねの 筋肉
    e([-.13, hipY + .82, 0], [.32, .23, .44], { k: .2 }),                           // せなかの 上（ねこ背の 山）
    c([.12, hipY + .9, 0], [.27, hipY + 1.04, 0], .22, .19, { k: .16 }),            // 太い 首（前へ 出る）
    c([.14, hipY + .98, .1], [.09, shY + .04, sw - .1], .17, .15, { m: 1, k: .14 }),// 首から 肩への ななめの 線
  ], W0));
  /* ---- うで：肩 → ひじ → 手首。二のうで・前うでに 太さの 山を 作る ---- */
  const arm = (S, El, Wr) => {
    const fw = norm(cross(sub(El, S), [0, 0, 1])), u1 = lerp(S, El, .5), f1 = lerp(El, Wr, .3);
    return [e(S, [.21, .2, .19], { k: .14 }), ...chain([S, u1, El], [.165, .15, .11], .09), c(add(lerp(S, El, .2), mul(fw, .045)), add(lerp(S, El, .68), mul(fw, .045)), .115, .1, { k: .07 }),
      e(add(El, mul(fw, -.035)), [.105, .105, .105], { k: .05 }), ...chain([El, f1, Wr], [.112, .14, .082], .08)];
  };
  B.push(...place(arm(shR, elR, wrR), W0), ...place(arm(shL, elL, wrL), W0));
  /* ---- あし：こし → ひざ → 足首。太もも・ふくらはぎ ---- */
  const leg = (H, K, A) => [...chain([H, lerp(H, K, .45), K], [.21, .195, .112], .1), c(add(lerp(H, K, .1), [.07, 0, 0]), add(lerp(H, K, .68), [.055, 0, 0]), .15, .11, { k: .09 }),
    e(add(K, [.05, .0, 0]), [.1, .115, .11], { k: .05 }), ...chain([K, lerp(K, A, .3), A], [.112, .128, .078], .07), c(add(lerp(K, A, .08), [-.075, 0, 0]), add(lerp(K, A, .5), [-.055, 0, 0]), .125, .08, { k: .07 })];
  B.push(...place(leg(hipR, kneeR, ankR), W0), ...place(leg(hipL, kneeL, ankL), W0));
  /* ---- 手：うでの 先に、手の こうを 外に 向けて つける。指は 少し まげる ---- */
  const hR = handApe(.46, .16), hL = handApe(.3, .2), HS = .39;
  const FhR = frameDir(wrR, add(norm(sub(wrR, elR)), [.0, -.25, 0]), [.25, 0, 1], HS), FhL = frameDir(wrL, add(norm(sub(wrL, elL)), [.1, -.2, 0]), [.2, 0, -1], HS);
  const handRW = place(hR.prims, FhR, -1), handLW = place(hL.prims, FhL, 1);
  B.push(...handRW, ...handLW);
  /* ---- 足：前の 足は べったり、後ろの 足は かかとを 上げて 指で ける ---- */
  const FL = .6 * (o.foot || 1), FW = .27 * (o.foot || 1) ** .5;
  const fR = footApe(FL, FW, .15, .12), fL = footApe(FL, FW, .15, .85);
  const FfR = FR(ankR, rot(.14, 0, 0)), FfL = FR(ankL, rot(-.1, -.72, 0));
  const footRW = place(fR.prims, FfR, -1), footLW = place(fL.prims, FfL, 1);
  B.push(...footRW, ...footLW);
  /* ---- 頭：首の 上。ふり返って こちらを 見る ---- */
  const R = .295 * (o.hs || 1), hc = [.33, hipY + 1.2, .03], Fh = FR(hc, rot(o.turn ?? .62, -.06, .07), R), H = headApe({ cone: o.cone ?? .5, smile: o.smile ?? .55, mz: o.mz || 1 });
  const headW = place(H.prims, Fh);
  B.push(...headW);
  /* ---- 細かく する はこ（毛は あらめの はこから 作る） ---- */
  const zones = [zoneOf(headW, .0152, .06), zoneOf(handRW, .0142, .06), zoneOf(handLW, .0142, .06), zoneOf(footRW, .025, .06), zoneOf(footLW, .025, .06)];
  const furZones = [zoneOf(headW, .035, .06), zoneOf(handRW, .038, .06), zoneOf(handLW, .038, .06)];
  /* ---- ぬり分けの もと：顔（はだか）・手の ひらと 指・足の うらと 指 ---- */
  const AH0 = .15, faceD = p => { const hl = toL(Fh, p); return hl[0] < -.35 ? 9 : Math.hypot((hl[0] - .7) / .64, (hl[1] + .2) / .78, hl[2] / .74); };
  const handSkin = (p, n) => { let m = 0; for (const F of [FhR, FhL]) { const q = toL(F, p); if (q[0] > -.2 && q[0] < 1.3 && Math.abs(q[2]) < .7 && Math.abs(q[1]) < .6) { const pal = -(n[0] * F.M[1][0] + n[1] * F.M[1][1] + n[2] * F.M[1][2]); m = Math.max(m, sstep(.46, .6, q[0]), sstep(.0, .4, pal) * sstep(-.12, .08, q[0])); } } return m; };
  const footSkin = (p, n) => { let m = 0; for (const F of [FfR, FfL]) { const q = toL(F, p); if (q[0] > -.35 * FL && q[0] < 1.1 * FL && Math.abs(q[2]) < .3 && q[1] < .2) m = Math.max(m, sstep(-AH0 + .085, -AH0 + .04, q[1]), sstep(.56 * FL, .66 * FL, q[0])); } return m; };
  /* ---- 毛：顔・手・足は はだか。肩と せなか・前うでは 長く、下向きに ながす ---- */
  const lenAt = (x, y, z, nx, ny, nz) => {
    const p = [x, y, z], hl = toL(Fh, p);
    let m = sstep(.92, 1.45, faceD(p));
    for (const F of [FhR, FhL]) { const q = toL(F, p); if (q[0] > -.3 && q[0] < 1.3 && Math.abs(q[2]) < .7 && Math.abs(q[1]) < .6) { const back = nx * F.M[1][0] + ny * F.M[1][1] + nz * F.M[1][2]; m *= Math.max(sstep(.2, -.16, q[0]), .42 * sstep(.1, .55, back) * sstep(.6, .34, q[0])); } }
    for (const F of [FfR, FfL]) { const q = toL(F, p); if (q[0] > -.35 * FL && q[0] < 1.1 * FL && Math.abs(q[2]) < .3 && q[1] < .16) { const up = nx * F.M[1][0] + ny * F.M[1][1] + nz * F.M[1][2]; m *= Math.max(sstep(.0, .14, q[1]), .5 * sstep(.15, .6, up) * sstep(.6 * FL, .34 * FL, q[0]) * sstep(-AH0 + .05, -AH0 + .1, q[1])); } }
    if (m <= 0) return 0;
    let k = 1;
    k += .5 * sstep(.3, 0, dSeg(p, shR, shL)) * sstep(-.2, .5, -nx + .2);                                  // 肩〜せなかは 長い
    k += .45 * Math.max(sstep(.22, .05, dSeg(p, elR, lerp(elR, wrR, .5))), sstep(.22, .05, dSeg(p, elL, lerp(elL, wrL, .5))));  // ひじ〜前うで
    k -= .3 * sstep(.2, .6, nx) * sstep(hipY + .3, hipY + .7, y) * sstep(.45, .2, Math.abs(z));            // むねは 短め
    if (vlen(hl) < 1.7 && hl[1] > -.35) k = .5 + .3 * sstep(.3, -.6, hl[0]);                               // 頭は 短く、後ろへ 行くほど 少し 長く
    else if (vlen(hl) < 1.55) k = .85;                                                                     // ほお〜あごの 毛
    return m * k;
  };
  const flow = (x, y, z) => { const hl = toL(Fh, [x, y, z]); if (vlen(hl) < 1.6 && hl[1] > -.4) return add(mul(Fh.M[0], -.9), [0, -.5, 0]); return [-.28, -1, z > 0 ? .06 : -.06]; };
  const fur = { len: (o.fl || (o.shag ? .125 : .08)) * s ** .3, layers: o.shag ? 10 : 8, gravity: o.shag ? .05 : .02, comb: .5, lenAt, flow, under: .5 };
  /* ---- 色：せなかは こく、むね・おなかは 明るく。顔・手・足の うらは はだ色。目の まわり・関節・はな・口に こい 色 ---- */
  const eyeW = sg => toW(Fh, [H.eye[0], H.eye[1], H.eye[2] * sg]), noseW = toW(Fh, H.nose), mouthW = toW(Fh, H.mouth);
  const skin = shade(face, .56), skinD = shade(face, .36), paint = [...(o.paint || [])];
  paint.push({ c: dark(f, .66), top: 1, n0: -.1, n1: .7, y0: hipY - .1, x1: .12, f: .2, k: .75 });                                           // せなか
  paint.push({ c: typeof o.chest === 'string' ? o.chest : mixc(f, '#e0bb8c', .3 + (o.chest || 0)), p: [.38, hipY + .48, 0], r: .5, sy: 1.5, sz: .8, f: .65, k: .7 });  // むね・おなか
  for (const J of [elR, elL, kneeR, kneeL]) paint.push({ c: dark(f, .7), p: J, r: .2, f: .7, k: .5 });                                       // ひじ・ひざ
  paint.push({ c: mixc(f, '#e0bb8c', .35), fn: (x, y, z) => { const d = faceD([x, y, z]); return sstep(1.5, 1.08, d) * .55; } });           // 顔の まわりの 毛は 明るい
  paint.push({ c: skin, fn: (x, y, z) => 1 - sstep(.9, 1.04, faceD([x, y, z])) });                                                           // 顔の はだ
  paint.push({ c: shade(face, .68), p: toW(Fh, [1.0, -.5, 0]), r: R * .52, f: .75, k: .55 });                                                 // 口もとは 少し 明るく
  for (const sg of [1, -1]) paint.push({ c: skinD, p: eyeW(sg), r: R * .34, f: .7, k: .8 });                                                 // 目の まわり
  paint.push({ c: skinD, p: noseW, r: R * .2, f: .6, k: .8 });                                                                               // はな
  paint.push({ c: shade(face, .3), p: mouthW, r: R * .46, sy: .12, sx: .5, f: .6, k: .6 });                                                  // 口の 線
  paint.push({ c: o.handsC || shade(face, .46), fn: (x, y, z, nx, ny, nz) => handSkin([x, y, z], [nx, ny, nz]) });                            // 手の ひら・指
  paint.push({ c: o.feetC || shade(face, .5), fn: (x, y, z, nx, ny, nz) => footSkin([x, y, z], [nx, ny, nz]) });                             // 足の うら・指
  const g = [{ hq: 1, prims: B, zones, furZones, furRes: .86, mat: { kind: 'fur', col: f, belly: o.l || mixc(f, d, .35), b0: .05, b1: .4, paint }, fur }];
  /* ---- 目：白目の ある 大きな 目。まぶたで やさしい 表じょうに ---- */
  const er = H.eyeR * R;
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: eyeW(sg), r: er, dir: dirW(Fh, [1, .02, sg * .2]), iris: o.eye || '#7a4a1e', ir: 62, pr: .4, sclera: '#e6d9c6', lid: shade(face, .45), openU: .47, openL: .36, tilt: sg * .16, blink: sg > 0 ? 0 : .02 });
  /* ---- つめ：指先から 生やす（短く 太い） ---- */
  const nail = o.nail || '#3a2a22';
  for (const [h, F, mir] of [[hR, FhR, -1], [hL, FhL, 1]]) for (const t of h.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1], t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: t.r * HS * 1.25, r: t.r * HS * .8, curve: .3, tip: .55, th: .5, wd: 1.05, col: nail });
  for (const [ft, F, mir] of [[fR, FfR, -1], [fL, FfL, 1]]) for (const t of ft.tips) ex.push({ t: 'claw', p: toW(F, [t.p[0], t.p[1] + t.r * .35, t.p[2] * mir]), d: dirW(F, [t.d[0], t.d[1], t.d[2] * mir]), c: dirW(F, [0, -1, 0]), len: t.r * 1.15, r: t.r * .8, curve: .3, tip: .55, th: .5, wd: 1.1, col: nail });
  const top = toW(Fh, H.top), handTip = toW(FhR, [1, -.2, 0]);
  return {
    groups: g, eyes, extras: ex, lid: face, scale: s, anim: { sway: .02, core: 1.4, breathe: .02 },
    anchors: { top: [top[0], top[1] - .04, top[2]], topR: R * .95, neck: [.16, hipY + .86, 0], neckR: .4, scarfTail: [.56, hipY + .6, .16], cape: { p: [-.52, hipY + 1.0, 0], w: 1.5, h: 1.32, tilt: -.12, wrap: .42, clasp: [.52, hipY + .84, 0], claspR: .06 }, back: [-.36, hipY + .6, 0], h: top[1] + .08, hand: handTip, hp: hc, hs: o.hs || 1, R, foot: toW(FfR, [.3, -.1, 0]) },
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
   ネコの 足先：原点＝足の うらの 中心（地面）、X＝前、Y＝上。大きさ 1＝足先の 長さ
   ===================================================================== */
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
export function quadH(o) {
  if (o.head !== 'cat') return quad(o);
  const s = (o.big ? 1.2 : 1) * (o.k || 1), col = o.c || '#1d1c24', bel = o.l || light(col, .12);
  const B = [], ex = [], eyes = [];
  /* ---- ほね組み ---- */
  const shR = [.42, .8, .17], elR = [.3, .52, .2], wrR = [.44, .25, .2], pwR = [.52, 0, .2];           // 右前足：前へ 出して ふんで いる
  const shL = [.42, .8, -.17], elL = [.38, .54, -.2], wrL = [.6, .36, -.2];                            // 左前足：上げて いる（足先は 下向き）
  const hpR = [-.56, .82, .16], knR = [-.42, .5, .21], hkR = [-.78, .3, .19], phR = [-.7, 0, .19];     // 右後ろ足：後ろへ けった あと
  const hpL = [-.56, .82, -.16], knL = [-.3, .5, -.21], hkL = [-.52, .27, -.19], phL = [-.38, 0, -.19];// 左後ろ足：体の 下へ ふみ出す
  const TL = o.tl || 1, tail = [[-.7, .88, 0], [-.7 - .27 * TL, .76, .02], [-.7 - .52 * TL, .56, .06], [-.7 - .74 * TL, .47, .1], [-.7 - .9 * TL, .56, .14], [-.7 - .93 * TL, .76, .16]];
  /* ---- どう体：むねは 深く、おなかは 引きしまる。肩の ほねは 背中より 上に 出る ---- */
  B.push(...place([
    e([.24, .74, 0], [.36, .29, .24], { k: .18 }),                                  // むね（ろっ骨）
    e([-.14, .74, 0], [.38, .22, .2], { k: .18 }),                                  // おなか
    e([-.5, .78, 0], [.26, .24, .22], { k: .18 }),                                  // こし
    e([.38, .9, .13], [.19, .24, .1], { m: 1, k: .1, rot: [0, -.35, .12] }),        // 肩の ほね（けんこう骨）
    e([-.5, .76, .14], [.24, .27, .13], { m: 1, k: .12, rot: [0, .3, 0] }),         // 太ももの つけ根
    ...chain([[-.62, .92, 0], [-.2, .93, 0], [.2, .97, 0], [.5, .93, 0]], [.1, .1, .11, .12], .12),   // 背骨の 線
    ...chain([[.5, .86, 0], [.72, .87, .02], [.9, .85, .04]], [.2, .17, .15], .14),                    // 首（太く 前へ）
    ...chain(tail, [.085, .075, .066, .06, .056, .05], .06),                        // しっぽ
    e(tail[5], [.062, .062, .062], { k: .04 }),
  ], W0));
  const fore = (S, El, Wr, Pw) => [...chain([S, lerp(S, El, .5), El], [.15, .13, .095], .09), e(add(El, [-.045, .01, 0]), [.078, .082, .07], { k: .04 }),
    ...chain([El, lerp(El, Wr, .3), Wr], [.092, .09, .066], .05), e(Wr, [.07, .07, .066], { k: .03 }), ...(Pw ? chain([Wr, add(Pw, [-.03, .1, 0])], [.064, .07], .04) : [])];
  const hind = (Hp, Kn, Hk, Pw) => [...chain([Hp, lerp(Hp, Kn, .5), Kn], [.17, .15, .095], .1), e(add(Kn, [.03, 0, 0]), [.085, .09, .08], { k: .04 }),
    ...chain([Kn, lerp(Kn, Hk, .4), Hk], [.085, .075, .046], .05), c(add(Kn, [-.05, -.04, 0]), add(lerp(Kn, Hk, .55), [-.03, 0, 0]), .07, .045, { k: .05 }), e(add(Hk, [-.02, .01, 0]), [.052, .055, .05], { k: .03 }), ...chain([Hk, add(Pw, [-.03, .1, 0])], [.046, .058], .04)];
  const PS = .235, pawL0 = add(wrL, [.02, -.21, 0]);
  B.push(...place(fore(shR, elR, wrR, pwR), W0), ...place(fore(shL, elL, wrL, null), W0), ...place(hind(hpR, knR, hkR, phR), W0), ...place(hind(hpL, knL, hkL, phL), W0));
  /* ---- 足先：上げた 左前足は 手首から だらりと 下げる ---- */
  const pw = pawCat(), FpR = FR(pwR, rot(.08, 0, 0), PS), FpL = FR(pawL0, rot(-.05, -1.15, 0), PS), FqR = FR(phR, rot(.1, 0, 0), PS * 1.05), FqL = FR(phL, rot(-.06, 0, 0), PS * 1.05);
  const paws = [[FpR, -1], [FpL, 1], [FqR, -1], [FqL, 1]].map(([F, mir]) => ({ F, mir, W: place(pw.prims, F, mir) }));
  B.push(...place([c(wrL, toW(FpL, [-.05, .33, 0]), .064, .078, { k: .04 })], W0));
  for (const q of paws) B.push(...q.W);
  /* ---- 頭：低く かまえて、こちらを 見る ---- */
  const R = .228 * (o.hs || 1), hc = [1.02, .87, .06], Fh = FR(hc, rot(o.turn ?? .5, -.04, .05), R), H = headCat({});
  const headW = place(H.prims, Fh);
  B.push(...headW);
  const zones = [zoneOf(headW, .0128, .05), ...paws.map(q => zoneOf(q.W, .0155, .045))], furZones = [zoneOf(headW, .026, .05)];
  /* ---- 毛：短く、体に そって 後ろへ ながす。ほお・むね・おなか・しっぽは 少し 長い。はな・口・目の まわり・足の うらは なし ---- */
  const eyeW = sg => toW(Fh, [H.eye[0], H.eye[1], H.eye[2] * sg]), noseW = toW(Fh, H.nose);
  const lenAt = (x, y, z, nx, ny, nz) => {
    const p = [x, y, z], hl = toL(Fh, p); let m = 1;
    if (vlen(hl) < 1.9) { m = .34 + .6 * sstep(.35, -.7, hl[0]);                                      // 顔は ごく 短く、後ろへ 行くほど ふつうに
      m *= sstep(.1, .24, Math.hypot(hl[0] - 1.22, hl[1] + .1, hl[2] * .75));                          // はな
      for (const sg of [1, -1]) m *= sstep(.25, .36, Math.hypot(hl[0] - H.eye[0] - .12, hl[1] - H.eye[1], hl[2] - sg * H.eye[2]));   // 目の ふち
      if (hl[0] < .4 && hl[1] < -.05 && Math.abs(hl[2]) > .4) m = Math.max(m, 1.25 * sstep(.45, .15, hl[0])); }  // ほおの 毛
    for (const q of paws) { const l = toL(q.F, p); if (Math.abs(l[0]) < 1 && Math.abs(l[2]) < .8 && l[1] < .9 && l[1] > -.2) m *= Math.max(.3, sstep(.1, .5, l[1])) * sstep(-.02, .08, l[1]); }
    if (y < .62 && Math.abs(x) < .6 && ny < -.2) m *= 1.25;                                            // おなかの 下
    if (x > .3 && x < .7 && y < .75 && nx > .1) m *= 1.15;                                             // むね
    return m;
  };
  const flow = (x, y, z) => { const hl = toL(Fh, [x, y, z]); if (vlen(hl) < 1.7) return add(mul(Fh.M[0], -1), [0, -.25, 0]); return [-1, -.3, 0]; };
  const fur = { len: (o.fl || .035) * .95, layers: 6, gravity: .003, comb: .85, lenAt, flow, under: .7, thin: .7, tint: o.furTint || [.74, .76, .86] };
  /* ---- 色：黒い 毛に 青みの つや。せなかは 光を うけて 少し 明るく、おなか・足の 内がわも 少し 明るい。はな・耳の 中・口もと ---- */
  const paint = [...(o.paint || [])];
  paint.push({ c: o.moon || '#4e5160', top: 1, n0: .05, n1: .85, k: .62 });
  paint.push({ c: mixc(col, '#7a7486', .28), p: toW(Fh, [.95, -.36, 0]), r: R * .6, f: .7, k: .6 });                       // 口もと
  paint.push({ c: '#3a2a2e', p: noseW, r: R * .2, f: .4, k: .9 });                                                          // はな
  for (const sg of [1, -1]) paint.push({ c: '#4a3a40', p: toW(Fh, [H.ear[0], H.ear[1], H.ear[2] * sg]), r: R * .26, f: .6, k: .7 }); // 耳の 中
  for (const sg of [1, -1]) paint.push({ c: '#050506', p: eyeW(sg), r: R * .42, f: .5, k: .9 });                            // 目の ふち
  const g = [{ hq: 1, prims: B, zones, furZones, furRes: .9, mat: { kind: 'fur', col, belly: bel, b0: .05, b1: .45, pat: o.pat, pc: o.pc, ps: o.ps, pk: o.pk, paint }, fur }];
  /* ---- 目：黄緑に 光る 目。目じりを 上げて りりしく ---- */
  const er = H.eyeR * R * .97;
  for (const sg of [1, -1]) eyes.push({ hq: 1, p: eyeW(sg), r: er, dir: dirW(Fh, [1, .04, sg * .27]), iris: o.eye || '#b8e04a', ir: 64, pr: .4, pupil: 'oval', sclera: '#e8efc0', rim: '#1a2206', glow: o.eyeGlow ?? .3, lid: '#0b0b0d', openU: .58, openL: .46, tilt: -sg * .24, blink: sg > 0 ? 0 : .03 });
  /* ---- つめ（少しだけ 見える）・ひげ ---- */
  for (const q of paws) for (const t of pw.tips) ex.push({ t: 'claw', p: toW(q.F, [t.p[0], t.p[1], t.p[2] * q.mir]), d: dirW(q.F, [t.d[0], t.d[1], t.d[2] * q.mir]), c: dirW(q.F, [0, -1, 0]), len: PS * .16, r: t.r * PS, curve: .5, col: '#d8d2c8' });
  for (const sg of [1, -1]) for (let i = 0; i < 3; i++) ex.push({ t: 'claw', p: toW(Fh, [H.pad[0] - i * .05, H.pad[1] + (i - 1) * .07, sg * H.pad[2]]), d: dirW(Fh, [.2 - i * .14, .14 - i * .12, sg]), c: [0, -1, 0], len: R * (1.15 - i * .1), r: .0042, curve: .16, tip: .25, col: '#f4f0e8', rough: .6 });
  const top = toW(Fh, H.top), tEnd = tail[5];
  return {
    groups: g, eyes, extras: ex, lid: col, scale: s, anim: { sway: .02, core: 1.3, breathe: .015, rim: o.rim || '#8fa2d2', rimS: .14 },
    anchors: { top, topR: R * .95, neck: [.74, .87, .02], neckR: .2, neckAxis: [1, .02, .1], scarfTail: [.72, .66, .2], cape: { flat: 1, p: [.5, 1.1, 0], w: 1.0, h: 1.05, r: .27, dy: -.07, sag: -.03, flare: .12, clasp: [.62, .98, 0], claspR: .045 }, back: [-.1, .98, 0], h: Math.max(top[1], 1.08) + .1, snout: toW(Fh, H.snout), tail: tEnd, hp: hc, hs: o.hs || 1, R, foot: toW(FpR, [.2, .2, 0]) },
  };
}
