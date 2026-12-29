// Aus dem Sommergelände wird Wintergelände: Pisten werden entlang ihrer Achse geformt wie mit der Pistenraupe.
// Querende Pisten und Ziehwege liegen quer fast waagrecht, bergseitig eingeschnitten, talseitig aufgeschüttet, mit kantiger Böschung
import {klemm, misch, glatt} from "./gl.js";
import {X0, Z0, NX, NZ, G0, NG} from "./welt.js";
import {stufen, mindestens, gilt} from "./gelaende.js";
const KA = 64, weich = (a, n) => { for (let r = 0; r < n; r++) { const b = a.slice(); for (let i = 1; i < a.length - 1; i++) a[i] = (b[i - 1] + 2 * b[i] + b[i + 1]) / 4; } return a; };
// Stellen, an denen die Piste im Winter deutlich steiler abbricht als im Scan: [Piste, von, bis, Stärke]
const STEIL = [["Hohes Laub", [404, -8], [350, -62], .85]];
export function winter(w) {
  const F = w.f, K = new Map(), grob = new Map(); w.kanten = [];
  for (const [nr, L] of w.linien.entries()) {
    const p = L.p, n = p.length; if (n < 8) continue; const H = [], C = [], LG = [], A = [], B = [], D = [];
    for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = [d[1], -d[0]], [x, z] = p[i]; let u = 1, v = 1; while (u < 26 && w.r(x + q[0] * u, z + q[1] * u) > 0) u++; while (v < 26 && w.r(x - q[0] * v, z - q[1] * v) > 0) v++; const e = klemm(Math.min(u, v), 3, 10); D.push(d); A.push(u); B.push(v); H.push((w.h(x, z) * 2 + w.h(x + q[0] * 3, z + q[1] * 3) + w.h(x - q[0] * 3, z - q[1] * 3)) / 4); C.push((w.h(x + q[0] * e, z + q[1] * e) - w.h(x - q[0] * e, z - q[1] * e)) / (2 * e)); }
    weich(H, 4); weich(C, 12); weich(A, 6); weich(B, 6);
    // Präparierte Piste: Kuppen und Mulden im Längsprofil etwas ausgleichen
    const M = weich(H.slice(), 70); for (let i = 0; i < n; i++) H[i] -= klemm((H[i] - M[i]) * .35, -1.2, 1.2) * glatt(0, 8, i) * glatt(0, 8, n - 1 - i);
    for (const [name, von, bis, st] of STEIL) if (L.n === name && L.l > 200) { const nah = q => p.reduce((b, c, i) => { const d = Math.hypot(c[0] - q[0], c[1] - q[1]); return d < b[0] ? [d, i] : b; }, [1e9, 0])[1], a = nah(von), b = nah(bis); L.steil = [a, b]; const ha = H[a], hb = H[b]; for (let i = a; i <= b; i++) { const t = (i - a) / (b - a); H[i] = misch(H[i], misch(ha, hb, glatt(.12, .74, t)), st); } }
    if (gilt(L) && L.l >= 300) { const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const o = stufen(w, L, H, nr), m = mindestens(o, s, Math.min(.066, (o[0] - o.at(-1)) / s.at(-1) * .8)); for (let i = 0; i < n; i++) H[i] = m[i]; }
    for (let i = 0; i < n; i++) LG.push((H[Math.max(0, i - 1)] - H[Math.min(n - 1, i + 1)]) / (Math.hypot(p[Math.min(n - 1, i + 1)][0] - p[Math.max(0, i - 1)][0], p[Math.min(n - 1, i + 1)][1] - p[Math.max(0, i - 1)][1]) || 1));
    L.quer = []; for (let i = 0; i < n; i++) {
      const c = C[i], ac = Math.abs(c), q = [D[i][1], -D[i][0]], quert = glatt(.55, 1.5, ac / Math.max(.05, Math.abs(LG[i]))) * glatt(.05, .12, ac), hw = Math.min(26, Math.max(A[i], B[i])), k = Math.sign(c) * Math.max(ac * misch(.4, .06, quert), ac - misch(1.8, 4.6, quert) / hw); L.quer.push(quert * Math.sign(c)); const ende = glatt(-1, 6, i) * glatt(-1, 6, n - 1 - i), [x, z] = p[i], r = Math.max(A[i], B[i]) + 18;
      const x0 = Math.max(X0 + 4, Math.floor(x - r)), x1 = Math.min(X0 + NX - 5, x + r), z0 = Math.max(Z0 + 4, Math.floor(z - r)), z1 = Math.min(Z0 + NZ - 5, z + r);
      for (let gz = z0; gz < z1; gz++) for (let gx = x0; gx < x1; gx++) { const u = gx + .5 - x, v = gz + .5 - z, a = u * D[i][0] + v * D[i][1], b = u * q[0] + v * q[1], ab = Math.abs(b), lang_ = 5 + ab * .3; if (Math.abs(a) > lang_ || ab > (b > 0 ? A[i] : B[i]) + 17) continue;
        const W = b > 0 ? A[i] : B[i], ue = ab - W, f = ende * (1 - glatt(22.5, 25, W) * glatt(14, 25, ab)) * (1 - glatt(9, 17, ue)); if (f < .004) continue; const la = 1 - Math.abs(a) / lang_, g = f * la * la * (Math.exp(-ab * ab / 160) + .03) * Math.exp(-Math.max(0, ue) / 1.8), t = H[i] - LG[i] * a + k * b, X = gx - X0, Z = gz - Z0, s = (Z >> 6) * 128 + (X >> 6); let m = K.get(s); if (!m) K.set(s, m = new Float32Array(KA * KA * 5)); const o = ((Z & 63) * KA + (X & 63)) * 5; m[o + 4] -= g * ue; m[o] += g; m[o + 1] += g * t; if (f > m[o + 2]) m[o + 2] = f; m[o + 3] += g * quert; }
    }
  }
  for (const [s, m] of K) { const ox = (s & 127) * KA, oz = (s >> 7) * KA; for (let z = 0; z < KA; z++) for (let x = 0; x < KA; x++) { const o = (z * KA + x) * 5; if (!(m[o] > 1e-12)) continue; const X = ox + x, Z = oz + z, k = Z * NX + X, alt = F[k], t = m[o + 1] / m[o], qu = m[o + 3] / m[o], Rw = w.r(X + X0 + .5, Z + Z0 + .5), ra = m[o + 4] / m[o], R = Rw > 7 ? Math.max(Rw, ra) : ra, d = Math.max(0, -R), st = misch(.62, .92, qu); let neu = d > 0 ? klemm(alt, t - st * d, t + st * d) : t;
      // Schneewall, den die Raupe an der Talseite liegen lässt
      if (qu > .4 && alt < t) neu += .32 * qu * Math.exp(-((R - .2) ** 2) / .7); const e = (neu - alt) * m[o + 2]; F[k] = alt + e; const gk = Math.floor((Z + Z0 - G0) / 8) * NG + Math.floor((X + X0 - G0) / 8); grob.set(gk, (grob.get(gk) ?? 0) + e / 64); } }
  for (const [k, e] of grob) w.grob[k] += e;
}
// Holzzäune an der Talseite der Ziehwege. Der erste Balken steigt aus dem Schnee auf: hinauffahren und bis zum Ende schleifen
export function zaeune(w) {
  const Z = []; w.linien.forEach((L, li) => { if (!L.quer || L.l < 180) return; let i = 6, nr = li; while (i < L.p.length - 14) { const e = Math.sign(L.quer[i]); if (Math.abs(L.quer[i]) < .7) { i += 2; continue; } const P = []; const ziel = 9 + (nr * 7) % 9; for (let k = i; k < Math.min(L.p.length - 3, i + ziel); k++) { if (L.quer[k] * e < .45) break; const a = L.p[k - 1], b = L.p[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [(b[1] - a[1]) / l * -e, -(b[0] - a[0]) / l * -e]; let t = 2; while (t < 24 && w.r(L.p[k][0] + q[0] * t, L.p[k][1] + q[1] * t) > 1.6) t += .5; if (t >= 24) break; const x = L.p[k][0] + q[0] * t, z = L.p[k][1] + q[1] * t; if (P.length && (Math.hypot(x - P.at(-1)[0], z - P.at(-1)[1]) > 7 || Math.hypot(x - P.at(-1)[0], z - P.at(-1)[1]) < 1.5)) break; if (w.linien.some(M => M !== L && M.p.some(m => Math.hypot(m[0] - x, m[1] - z) < 9))) break; if (w.schanzen.some(s => Math.hypot(s.x - x, s.z - z) < (s.rand ? 11 : 26))) break; P.push([x, z]); } if (P.length >= 7) { for (let r = 0; r < 3; r++) for (let k = 1; k < P.length - 1; k++) P[k] = [(P[k - 1][0] + 2 * P[k][0] + P[k + 1][0]) / 4, (P[k - 1][1] + 2 * P[k][1] + P[k + 1][1]) / 4]; Z.push(P); i += P.length + 22 + (nr * 5) % 17; nr++; } else i += 4; } });
  return Z;
}
// Die „Badewanne“ unter dem Zirmachlift: Die Murenrinne steht so im Laserscan, hier wird sie zur Rinne mit runden Wänden ausgeformt
const WANNE = [[68, 738], [67, 718], [72, 655], [70, 632], [63, 600], [56, 572], [53, 524], [51, 488], [46, 452], [42, 436], [39, 420], [36, 404], [32, 385], [31, 350], [37, 315], [35, 283], [29, 245], [21, 222], [10, 206], [4, 190], [0, 175], [-3, 143], [-8, 111], [-14, 79], [-17, 50]];
export function rinne(w) {
  let a = WANNE; for (let r = 0; r < 3; r++) { const b = [a[0]]; for (let i = 0; i < a.length - 1; i++) for (const t of [.25, .75]) b.push([misch(a[i][0], a[i + 1][0], t), misch(a[i][1], a[i + 1][1], t)]); b.push(a.at(-1)); a = b; }
  const p = [a[0]]; let rest = 4; for (let i = 0; i < a.length - 1; i++) { let [x, z] = a[i]; const [X, Z] = a[i + 1]; let d = Math.hypot(X - x, Z - z); while (d >= rest) { x += (X - x) * rest / d; z += (Z - z) * rest / d; p.push([x, z]); d = Math.hypot(X - x, Z - z); rest = 4; } rest -= d; }
  const n = p.length, D = p.map((_, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; });
  const q = (i, b) => w.h(p[i][0] + D[i][1] * b, p[i][1] - D[i][0] * b), H = p.map((_, i) => (q(i, -3) + 2 * q(i, 0) + q(i, 3)) / 4 - .8), C = p.map((_, i) => klemm((q(i, 9) - q(i, -9)) / 18 * .35, -.14, .14)), S = p.map((c, i) => (1 - glatt(-7, 1, w.r(c[0], c[1]))) * glatt(0, 9, i) * glatt(0, 9, n - 1 - i)); weich(H, 10); weich(C, 20); weich(S, 6);
  const F = w.f, neu = new Map(), RAND = 12.5, AUS = 17, r = RAND + AUS;
  for (let i = 0; i < n - 1; i++) { const lx = p[i + 1][0] - p[i][0], lz = p[i + 1][1] - p[i][1], ll = lx * lx + lz * lz; for (let gz = Math.floor(p[i][1] - r - 4); gz < p[i][1] + r + 4; gz++) for (let gx = Math.floor(p[i][0] - r - 4); gx < p[i][0] + r + 4; gx++) { const x = gx + .5 - p[i][0], z = gz + .5 - p[i][1], t = klemm((x * lx + z * lz) / ll, 0, 1), dx = x - lx * t, dz = z - lz * t, d = Math.hypot(dx, dz); if (d > r) continue; const k = (gz - Z0) * NX + gx - X0, o = neu.get(k); if (!o || d < o[0]) neu.set(k, [d, i + t, dx * D[i][1] - dz * D[i][0] >= 0 ? 1 : -1]); } }
  const grob = new Map(); for (const [k, [d, u, e]] of neu) { const i = Math.min(n - 2, Math.floor(u)), t = u - i, m = A => misch(A[i], A[i + 1], t), st = m(S), alt = F[k]; if (st < .01) continue; const wand = b => { const v = Math.max(0, b - 3.5); return v * v / 18; }, c = m(H) + m(C) * e * Math.min(d, RAND); let y; if (d <= RAND) y = c + wand(d); else { const L = c + wand(RAND), a = d - RAND; y = misch(klemm(alt, L - .75 * a, L + .9 * a), alt, glatt(9, AUS, a)); } const g = (y - alt) * st; F[k] = alt + g; const X = k % NX, Z = (k - X) / NX, gk = Math.floor((Z + Z0 - G0) / 8) * NG + Math.floor((X + X0 - G0) / 8); grob.set(gk, (grob.get(gk) ?? 0) + g / 64); }
  for (const [k, e] of grob) w.grob[k] += e;
  w.linien.push({n: "Badewanne", l: (n - 1) * 4, p, frei: true}); w.inWanne = (x, z, ab = 14) => x > -40 && x < 95 && z > 30 && z < 755 && p.some(c => Math.hypot(c[0] - x, c[1] - z) < ab);
}
