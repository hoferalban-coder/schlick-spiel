// Gelände fürs Fahren: alles 1,2-fach überhöht, flache Pistenstücke mit Gefälle, dazu Geländestufen, über die man abheben kann
import {klemm, misch, glatt, zufall} from "./gl.js";
import {X0, Z0, NX, NZ, G0, NG} from "./welt.js";
export const UE = 1.2, hoeher = y => 1000 + (y - 1000) * UE, echt = y => 1000 + (y - 1000) / UE;
const GRAD = Math.PI / 180, tan = g => Math.tan(g * GRAD);
// Mindestgefälle in Grad. Wo die ganze Piste flacher ist, zählt ihr Schnitt
const MIN = {"Kreuzjoch-Schlick": 9.9}, ZIEHWEG = /Panoramabahn/;
const weg = p => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return s; };
// Kleinste Änderung der Höhen, sodass es überall mindestens mit g bergab geht. Anfang und Ende bleiben, wo sie sind
export function mindestens(H, s, g) {
  const n = H.length, B = []; for (let i = 0; i < n; i++) { let b = {v: H[i] + g * s[i], w: i === 0 || i === n - 1 ? 1e5 : 1, n: 1}; while (B.length && B.at(-1).v < b.v) { const a = B.pop(); b = {v: (a.v * a.w + b.v * b.w) / (a.w + b.w), w: a.w + b.w, n: a.n + b.n}; } B.push(b); }
  const o = []; for (const b of B) for (let i = 0; i < b.n; i++) o.push(b.v - g * s[o.length]); return o;
}
export const minGrad = (L, H, s) => { const m = Math.atan((H[0] - H.at(-1)) / s.at(-1)) / GRAD; return Math.min(MIN[L.n] ?? 8, m * .89); };
export const gilt = L => L.n && L.l >= 180 && !L.frei && !ZIEHWEG.test(L.n);
// Große Form: entlang jeder Piste anheben oder abtragen, seitlich weit und weich auslaufend. Läuft auf dem 8-m-Raster
export function gefaelle(w) {
  const D = new Float32Array(NG * NG), Ls = w.linien.filter(gilt).sort((a, b) => a.l - b.l), h = (x, z) => w.h(x, z) + w.spl16(D, NG, klemm((x - G0) / 8 - .5, 1, NG - 3), klemm((z - G0) / 8 - .5, 1, NG - 3));
  for (let lauf = 0; lauf < 4; lauf++) for (const L of Ls) {
    const p = L.p, n = p.length, s = weg(p), H = p.map(q => h(...q)), g = tan(minGrad(L, H, s)), Z = mindestens(H, s, g), d = Z.map((z, i) => z - H[i]); if (Math.max(...d.map(Math.abs)) < .12) continue;
    for (let r = 0; r < 3; r++) for (let i = 1; i < n - 1; i++) d[i] = (d[i - 1] + 2 * d[i] + d[i + 1]) / 4;
    L.breite ??= p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; let m = 4; for (const v of [-1, 1]) { let u = 2; while (u < 32 && w.r(q[0] + e[0] * u * v, q[1] + e[1] * u * v) > 0) u += 2; m = Math.max(m, u); } return m; });
    const N = new Map(); for (let i = 0; i < n; i++) { const aus = klemm(Math.abs(d[i]) * 9, 45, 150), R = L.breite[i] + aus + 12, u = (p[i][0] - G0) / 8 - .5, v = (p[i][1] - G0) / 8 - .5, r = R / 8; for (let b = Math.max(1, Math.ceil(v - r)); b <= Math.min(NG - 2, v + r); b++) for (let a = Math.max(1, Math.ceil(u - r)); a <= Math.min(NG - 2, u + r); a++) { const q = ((a - u) ** 2 + (b - v) ** 2) * 64; if (q > R * R) continue; const k = b * NG + a, g = 1 / (q + 20) ** 2; let m = N.get(k); if (!m) N.set(k, m = [0, 0, 1e9, 0, 0]); m[0] += g; m[1] += g * d[i]; m[3] += g * L.breite[i]; m[4] += g * aus; if (q < m[2]) m[2] = q; } }
    for (const [k, m] of N) { const ab = Math.sqrt(m[2]) - m[3] / m[0] - 5; D[k] += m[1] / m[0] * (1 - glatt(0, m[4] / m[0], ab)); }
  }
  w.formung = D; const F = w.f, k0 = (X0 - G0) / 8, l0 = (Z0 - G0) / 8;
  // Aufs feine Raster übertragen, nur wo sich etwas ändert
  for (let b = 0; b < NZ / 8; b++) for (let a = 0; a < NX / 8; a++) { let v = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) v = Math.max(v, Math.abs(D[(b + l0 + j) * NG + a + k0 + i])); if (v < .01) continue; for (let z = b * 8; z < b * 8 + 8; z++) for (let x = a * 8; x < a * 8 + 8; x++) F[z * NX + x] += w.spl16(D, NG, k0 + (x + .5) / 8 - .5, l0 + (z + .5) / 8 - .5); }
  for (let k = 0; k < D.length; k++) w.grob[k] += D[k];
}
// Kleine Form: aus gleichmäßigem Gefälle werden Stufen, steil und flach im Wechsel. H ist das Längsprofil in der Pistenmitte
export function stufen(w, L, H, nr) {
  return H; /* erfundene Stufen und Kanten: abgeschaltet */ const s = weg(L.p), n = H.length, r = zufall(300 + nr), ms = i => { const a = Math.max(0, i - 9), b = Math.min(n - 1, i + 9); return Math.atan((H[a] - H[b]) / (s[b] - s[a])) / GRAD; }, G = H.map((_, i) => ms(i)), sch = w.schanzen.filter(q => q.n === L.n).map(q => { let b = 1e9, k = 0; L.p.forEach((c, i) => { const d = Math.hypot(c[0] - q.x, c[1] - q.z); if (d < b) { b = d; k = i; } }); return s[k]; });
  // Längstes Stück unter 6 Grad rund um i..j. Wird es durch die Stufe länger als 40 m, fällt sie kleiner aus
  const flach = (o, i, j) => { let m = 0, c = 0; for (let k = Math.max(1, i - 14); k < Math.min(n - 2, j + 14); k++) { if (Math.atan((o[k - 1] - o[k + 2]) / (s[k + 2] - s[k - 1])) / GRAD < 6.2) m = Math.max(m, ++c); else c = 0; } return m * 4; }, setze = (i, bis, f) => { const alt = o.slice(); for (const q of /* oben an der Galtalm kreuzt eine zweite Piste und nimmt schon Gefälle weg */ L.n === "Galtalm" && s[i] < 110 ? [.4, .2, 0] : [1, .8, .6, .4, .2, 0]) { for (let k = i; k < n && s[k] < bis; k++) o[k] = alt[k] + f(k) * q; if (flach(o, i, Math.min(n - 1, s.findIndex(x => x >= bis))) <= 36) return q; } return 0; };
  const o = H.slice(); L.stufe = []; L.kante = []; let a = 22 + r() * 16, gross = a - 60; while (a < s.at(-1) - 70) {
    const i = s.findIndex(q => q >= a), g = G[i];
    // Große Kante: gut 30 m flacher anlaufen, dann rund 8 Grad steiler weiter. Hier hebt man ab, der steile Teil ist die Landung
    if (a - gross > 8 + r() * 44 && g > 6.8 && g < 26 && s.at(-1) - a > 110) {
      const an = misch(30, 24, glatt(12, 22, g)) * (.92 + r() * .16), ab = misch(34, 56, glatt(11, 20, g)) * (.92 + r() * .16), hub0 = tan(g) * an - tan(g - 4.8) * an, e = a + an + ab, j = Math.min(n - 1, s.findIndex(q => q >= e)), mi = Math.round((i + j) / 2), ri = (u, v) => Math.atan2(L.p[v][0] - L.p[u][0], L.p[v][1] - L.p[u][1]), kr = Math.abs(Math.atan2(Math.sin(ri(mi, j) - ri(i, mi)), Math.cos(ri(mi, j) - ri(i, mi))));
      /* Danach darf der Hang nicht gleich flach werden, sonst fliegt man bei Tempo über die Landung hinaus */ let fla = 90; for (let k = i; k < n - 4 && s[k] < a + an + misch(50, 95, glatt(10, 20, g)); k++) if (s[k] > a + an) fla = Math.min(fla, Math.atan((H[k] - H[k + 4]) / (s[k + 4] - s[k])) / GRAD);
      /* folgt bald ein Flachstück, wird die Kante kleiner */ const kl = g - misch(4, 8, glatt(9, 20, g)) - fla, hub = hub0 * misch(1, .66, glatt(0, 4, kl)); if (kl < misch(6, 3, glatt(13, 19, g)) && sch.every(q => e < q - 14 || a > q + 40) && kr < .42 && L.p.slice(i, j).every(q => w.r(...q) > 3)) { if (setze(i, e, k => { const u = s[k] - a; return (u < an ? u / an : 1 - (u - an) / ab) * hub; }) > .3) L.kante.push(Math.round(a + an)); a = gross = e; continue; }
    }
    const p = glatt(8.5, 11.5, g), st = misch(30, 45, p) * (.8 + r() * .45), fl = 20 * (.8 + r() * .4), hub = misch(1.32, 2.0, p) * (.85 + r() * .3), stark = glatt(6.4, 7.6, g) * (1 - glatt(14, 17, g)), e = a + st + fl;
    const frei = sch.every(q => e < q - 16 || a > q + 42); if (stark > .1 && frei) { L.stufe.push(Math.round(a)); /* erst flach, dann über die Kante steil hinunter: Schnitt bleibt gleich */ setze(i, e, k => { const u = s[k] - a, v = u < fl ? u / fl : 1 - (u - fl) / st; return v * hub * stark * glatt(0, 30, s.at(-1) - s[k]); }); a = e; } else a += 12;
  }
  return o;
}
