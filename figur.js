// Skifahrer: runde Körperteile, die je nach Haltung zusammengesetzt werden. fein für den eigenen Fahrer, grob für alle anderen
import {Bau, teil, PI, klemm, plus, norm, kreuz, lang} from "./gl.js";
// Rundkörper aus Ringen [y, breite, tiefe, x, z, eckig]. eckig 2 = Ellipse, größer = kantiger. Die Normalen laufen weich über die Fläche
export function rund(b, R, n, zu = true) {
  const P = R.map(([y, B, T, x = 0, z = 0, e = 2.3]) => Array.from({length: n}, (_, j) => { const w = (j + .5) / n * 2 * PI, c = Math.cos(w), s = Math.sin(w), k = Math.pow(Math.abs(c) ** e + Math.abs(s) ** e, -1 / e); return [x + c * k * B / 2, y, z + s * k * T / 2]; })), m = P.length;
  const N = P.map((r, i) => r.map((p, j) => { const u = plus(P[Math.min(m - 1, i + 1)][j], P[Math.max(0, i - 1)][j], -1), v = plus(r[(j + 1) % n], r[(j + n - 1) % n], -1); return norm(kreuz(u, v)); }));
  const V = (i, j) => b.v.push([P[i][j], N[i][j], b.f]); for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; V(i, j); V(i + 1, j); V(i + 1, k); V(i, j); V(i + 1, k); V(i, k); }
  if (zu) for (const [i, y] of [[0, -1], [m - 1, 1]]) { const c = [R[i][3] ?? 0, R[i][0], R[i][4] ?? 0], q = [0, y, 0]; for (let j = 0; j < n; j++) { const k = (j + 1) % n, A = [P[i][j], norm(plus(N[i][j], q)), b.f], B = [P[i][k], norm(plus(N[i][k], q)), b.f], C = [c, q, b.f]; y > 0 ? b.v.push(C, B, A) : b.v.push(C, A, B); } } return b;
}
// Gewölbtes Band vor dem Gesicht (Brille) oder rundherum (Brillenband)
function band(b, r0, r1, y0, y1, w0, w1, n, z0 = 0) { const P = (w, r, y) => [Math.sin(w) * r, y, z0 + Math.cos(w) * r * 1.06], q = w => norm([Math.sin(w), .12, Math.cos(w)]); for (let i = 0; i < n; i++) { const a = w0 + (w1 - w0) * i / n, c = w0 + (w1 - w0) * (i + 1) / n, A = [P(a, r0, y0), q(a), b.f], B = [P(c, r0, y0), q(c), b.f], C = [P(c, r1, y1), q(c), b.f], D = [P(a, r1, y1), q(a), b.f]; b.v.push(A, B, C, A, C, D); } return b; }
// Skiformen nach echten Maßen. l Länge, m Mitte, s Schaufel, e Ende (Breiten), h und a Höhe und Länge der Spitze, eh und ea am Ende, v = Bindung sitzt so weit hinten, platte = Rennplatte
export const FORMEN = {
  leicht: {l: 1.62, m: .076, s: .122, e: .104, h: .12, a: .2, eh: .03, ea: .07, v: .46, muster: "streif"},
  slalom: {l: 1.65, m: .066, s: .124, e: .106, h: .09, a: .14, eh: .02, ea: .05, v: .46, muster: "spitzen", platte: 1},
  riese: {l: 1.85, m: .068, s: .106, e: .09, h: .1, a: .17, eh: .02, ea: .05, v: .46, muster: "schraeg", platte: 1},
  abfahrt: {l: 2.15, m: .07, s: .098, e: .086, h: .11, a: .22, eh: .02, ea: .05, v: .45, muster: "spitzen", platte: 1},
  twin: {l: 1.78, m: .09, s: .124, e: .12, h: .16, a: .27, eh: .15, ea: .25, v: .5, muster: "schraeg"},
  breit: {l: 1.86, m: .108, s: .14, e: .128, h: .2, a: .42, eh: .06, ea: .18, v: .44, muster: "halb"},
  alles: {l: 1.76, m: .082, s: .126, e: .11, h: .13, a: .22, eh: .05, ea: .1, v: .46, muster: "streif"}
};
// Etwas breiter als echt, damit man die Form auch von weit oben erkennt
function skiForm(b, F, muster) {
  const z0 = -F.l * F.v, z1 = F.l + z0, d = .02, B = z => { const u = z > 0 ? z / (z1 - F.a * .8) : z / (z0 + F.ea * .8), r = z > 0 ? F.s : F.e, rand = z > 0 ? (z1 - z) / (F.a * .8) : (z - z0) / (F.ea * .8); return (F.m + (r - F.m) * Math.min(1, u * u)) * 1.14 / 2 * (rand < 1 ? Math.max(.24, Math.sqrt(1 - (1 - rand) ** 2)) : 1); }, Y = z => (z > z1 - F.a ? F.h * ((z - z1 + F.a) / F.a) ** 2 : 0) + (z < z0 + F.ea ? F.eh * ((z0 + F.ea - z) / F.ea) ** 2 : 0);
  // Fläche oben zwischen zwei Längen, u von -1 (links) bis 1 (rechts), schr verschiebt die rechte Kante nach vorne
  const oben = (a, c, u, v, o, n = 1, schr = 0) => { for (let i = 0; i < n; i++) { const P = (z, k) => { const q = klemm(z + (k + 1) / 2 * schr, z0, z1); return [B(q) * k, Y(q) + d + o, q]; }, p = a + (c - a) * i / n, q = a + (c - a) * (i + 1) / n; b.viereck(P(p, u), P(q, u), P(q, v), P(p, v)); } };
  if (muster) { if (F.muster === "streif") oben(z0 + .06, z1 - .1, -.36, .36, .003, 14); else if (F.muster === "halb") { oben(z0 + .02, z1 - .03, 0, .9, .003, 18); } else if (F.muster === "spitzen") { oben(z1 - .5, z1 - .02, -.94, .94, .003, 10); oben(z0 + .01, z0 + .34, -.94, .94, .003, 5); oben(z0 + .34, z1 - .5, -.14, .14, .003, 8); } else for (const [a, w] of [[.3, .2], [.54, .06], [-.42, .12], [-.62, .06]]) oben(a * F.l / 1.8, (a + w) * F.l / 1.8, -.94, .94, .003, 3, .13); return; }
  const Z = []; for (let i = 0; i <= 26; i++) { const t = i / 26; Z.push(z0 + F.l * (.5 - .5 * Math.cos(t * PI))); } const f = b.f; for (let i = 0; i < 26; i++) { const p = Z[i], q = Z[i + 1], u = B(p), v = B(q), y = Y(p), w = Y(q); oben(p, q, -1, 1, 0); b.farbe(0x3c3f46).viereck([u, y, p], [v, w, q], [-v, w, q], [-u, y, p]); b.farbe(0xb4b8c0).viereck([u, y + d, p], [v, w + d, q], [v, w, q], [u, y, p]).viereck([-u, y, p], [-v, w, q], [-v, w + d, q], [-u, y + d, p]); b.f = f; }
  if (F.platte) { b.farbe(0x9aa0aa).kasten(0, d - .002, 0, .066, .016, .6); b.f = f; }
}
// Einfacher Ski für die anderen Fahrer. mitte: nur der Farbstreifen in der Mitte
function skiBau(b, mitte) { const L = [[-.86, .088, .03], [-.8, .104, .004], [-.4, .088, 0], [0, .08, 0], [.45, .092, 0], [.72, .116, .008], [.82, .112, .04], [.9, .08, .095], [.94, .03, .13]], d = .022, k = mitte ? .42 : 1, o = mitte ? .003 : 0; for (let i = 0; i < L.length - 1; i++) { const [z, B, y] = L[i], [Z, C, Y] = L[i + 1], u = B * k / 2, v = C * k / 2; b.viereck([-u, y + d + o, z], [-v, Y + d + o, Z], [v, Y + d + o, Z], [u, y + d + o, z]); if (mitte) continue; b.viereck([u, y, z], [v, Y, Z], [-v, Y, Z], [-u, y, z]).viereck([u, y + d, z], [v, Y + d, Z], [v, Y, Z], [u, y, z]).viereck([-u, y, z], [-v, Y, Z], [-v, Y + d, Z], [-u, y + d, z]); } }
const bau = f => { const b = new Bau(); f(b); return teil(b); };
export const fahrerTeile = (fein = true) => { const n = fein ? 12 : 6, D = 0x2a2d34; return {fein,
  ski: bau(b => skiBau(b, false)), streif: bau(b => skiBau(b, true)),
  formen: fein && Object.fromEntries(Object.entries(FORMEN).map(([k, F]) => [k, {ski: bau(b => skiForm(b, F, false)), streif: bau(b => skiForm(b, F, true))}])),
  bindung: bau(b => b.farbe(D).kasten(0, .02, .16, .07, .045, .1, .8).kasten(0, .02, -.17, .07, .06, .12, .8)),
  sohle: bau(b => b.farbe(0x15171b).kasten(0, 0, .01, .1, .035, .33)),
  schuh: bau(b => { rund(b, [[.03, .112, .31, 0, .015, 3.5], [.085, .118, .29, 0, .01, 3], [.13, .11, .2, 0, -.03, 2.6], [.17, .115, .165, 0, -.04], [.27, .135, .17, 0, -.015], [.33, .145, .175, 0, .005]], n); }),
  schnalle: bau(b => { for (const [y, z] of [[.1, .1], [.2, .055], [.27, .075]]) b.kasten(.0, y, z, .135, .022, .02); }),
  schenkel: bau(b => rund(b, [[-.1, .55, .55], [.02, .94, .92], [.3, 1.02, 1.04], [.7, .94, 1], [.95, .82, .9], [1.07, .5, .55]], n)),
  wade: bau(b => rund(b, [[-.1, 1.22, 1.3], [.0, 1.24, 1.3], [.25, 1.08, 1.16], [.65, 1.04, 1.12], [.95, .98, 1.02], [1.1, .55, .6]], n)),
  oberarm: bau(b => rund(b, [[-.16, .5, .5], [-.04, 1.0, .98], [.2, 1.06, 1.04], [.7, .94, .94], [.97, .86, .88], [1.08, .5, .5]], n)),
  unterarm: bau(b => rund(b, [[-.1, .55, .55], [.0, 1, 1], [.4, 1, 1], [.78, .9, .9], [.84, 1.02, 1.02], [.97, .98, .98]], n)),
  becken: bau(b => rund(b, [[-.17, .2, .16], [-.12, .3, .225], [-.02, .335, .25], [.08, .31, .235]], n)),
  rumpf: bau(b => rund(b, [[-.13, .335, .262], [-.115, .356, .28], [-.03, .345, .268], [.1, .32, .24], [.25, .36, .25, 0, .005], [.38, .405, .255, 0, .005], [.46, .4, .235], [.515, .3, .2], [.545, .19, .17, 0, .005], [.6, .175, .168, 0, .012], [.605, .14, .13, 0, .012]], n)),
  koller: bau(b => rund(b, [[.285, .384, .263, 0, .005], [.38, .415, .265, 0, .005], [.46, .409, .245], [.515, .31, .21], [.54, .2, .18]], n, false)),
  kapuze: bau(b => rund(b, [[.44, .13, .06, 0, -.12], [.49, .24, .12, 0, -.11], [.545, .25, .12, 0, -.09], [.59, .19, .08, 0, -.075]], n)),
  sack: bau(b => { rund(b, [[.03, .2, .1, 0, -.16, 3], [.07, .27, .155, 0, -.185, 3], [.24, .285, .175, 0, -.195, 3], [.4, .26, .15, 0, -.18, 3], [.46, .2, .1, 0, -.155, 3]], n); }),
  tasche: bau(b => { rund(b, [[.09, .17, .06, 0, -.27, 3], [.12, .2, .075, 0, -.275, 3], [.22, .19, .07, 0, -.275, 3], [.25, .16, .05, 0, -.265, 3]], n); }),
  gurt: bau(b => { for (const e of [-1, 1]) b.kasten(e * .115, .12, .125, .035, .33, .02, 1, 1); b.kasten(0, .3, .14, .22, .022, .015); }),
  helm: bau(b => { rund(b, [[-.03, .205, .2, 0, -.045], [.02, .25, .262, 0, -.02], [.08, .272, .298, 0, -.005], [.15, .268, .292, 0, -.005], [.205, .222, .246, 0, -.008], [.24, .145, .165, 0, -.012], [.255, .05, .06, 0, -.012]], n + 2); if (fein) for (const e of [-1, 1]) rund(b, [[-.075, .03, .07, e * .108, -.01], [-.04, .05, .115, e * .115, -.005], [.03, .04, .12, e * .12, -.005]], 8); }),
  schirm: bau(b => band(b, .143, .16, .098, .083, -1.1, 1.1, n, -.005).kasten(0, .175, -.02, .035, .07, .2, .6, .8)),
  kopf: bau(b => { rund(b, [[-.115, .09, .1, 0, .015], [-.09, .14, .15, 0, .02], [-.04, .182, .2, 0, .012], [.02, .2, .222, 0, .005], [.08, .2, .22, 0, 0]], n); if (fein) rund(b, [[-.035, .035, .035, 0, .12], [-.01, .036, .045, 0, .117], [.03, .02, .02, 0, .11]], 6); }),
  tuch: bau(b => rund(b, [[-.17, .165, .165, 0, .005], [-.12, .165, .18, 0, .012], [-.075, .175, .205, 0, .016]], n)),
  glas: bau(b => band(b, .132, .134, -.002, .082, -.98, .98, fein ? 14 : 6, -.006)), rahmen: bau(b => { band(b, .126, .13, -.016, .096, -1.12, 1.12, fein ? 14 : 6, -.007); band(b, .139, .1385, .026, .058, 1.1, 2 * PI - 1.1, n, -.012); }),
  hand: bau(b => { rund(b, [[-.055, .06, .07], [-.03, .088, .1], [.03, .092, .105], [.06, .085, .09]], n); if (fein) rund(b, [[-.02, .03, .03, 0, .05], [.01, .042, .042, 0, .062], [.04, .03, .03, 0, .05]], 6); }),
  griff: bau(b => b.farbe(0x15171b).rohr([0, .1, 0], [0, -.07, 0], .019, .015, 6)), stock: bau(b => { b.rohr([0, -.05, 0], [0, -1.02, 0], .0115, .007, 6); b.farbe(0x15171b).rohr([0, -.945, 0], [0, -.96, 0], .03, .055, 8); })
}; };

// Haltung → Teile. m0 = Lage am Fuß, H = Haltung, K = Farben
export function zeichneFahrer(st, T, m0, H, K, stoecke = true) {
  const s = m0, W = p => [s[0] * p[0] + s[4] * p[1] + s[8] * p[2] + s[12], s[1] * p[0] + s[5] * p[1] + s[9] * p[2] + s[13], s[2] * p[0] + s[6] * p[1] + s[10] * p[2] + s[14]], ax = lang([s[0], s[1], s[2]]), vor = norm([s[8], s[9], s[10]]);
  const strecke = (t, a, b, d0, c, hilf = vor) => { const A = W(a), y = plus(W(b), A, -1), l = lang(y) || .001, yn = y.map(q => q / l), x = norm(kreuz(yn, hilf)), z = kreuz(x, yn), k = d0 * ax; st.dazu(t, new Float32Array([x[0] * k, x[1] * k, x[2] * k, 0, y[0], y[1], y[2], 0, z[0] * k, z[1] * k, z[2] * k, 0, A[0], A[1], A[2], 1]), c); };
  const setz = (t, p, x, y, z, c, g = 1) => { const O = W(p), X = q => [s[0] * q[0] + s[4] * q[1] + s[8] * q[2], s[1] * q[0] + s[5] * q[1] + s[9] * q[2], s[2] * q[0] + s[6] * q[1] + s[10] * q[2]], a = X(x), b = X(y), d = X(z); st.dazu(t, new Float32Array([a[0] * g, a[1] * g, a[2] * g, 0, b[0] * g, b[1] * g, b[2] * g, 0, d[0] * g, d[1] * g, d[2] * g, 0, O[0], O[1], O[2], 1]), c); };
  // H: tief 0..1, neig (Kurvenlage, + links), quer (Ski gegen Körper), pflug, spreiz, heben, arm (Stockeinsatz -1..1), schritt, sitz, griff + gk (Grab und wie weit er sitzt), rad (rudernde Arme beim Sturz)
  // Kurventechnik wie im Lehrbuch: Hüfte zur Kurvenmitte, beide Ski gleich aufgekantet, Außenbein lang, Oberkörper aufrecht und talwärts gedreht, Hände vorne
  const F = T.fein, tief = H.tief, pf = H.pflug ?? 0, sitz = H.sitz ?? 0, gk = H.gk ?? 0, griff = gk > .02 ? H.griff : "", hy = .985 - tief * .45 - pf * .07, neig = H.neig, kant = H.kant ?? neig, hx = Math.sin(neig * .82) * hy * .80, hoehe = Math.cos(neig * .74) * hy, hz = -.03 - tief * .17, huefte = [hx, hoehe, hz], sq = Math.sin(H.quer ?? 0), cq = Math.cos(H.quer ?? 0), spr = H.spreiz ?? 0, weit = .125 + .075 * Math.abs(neig) + (H.schere ?? 0) * .1 + pf * .17 + spr * .40, Fu = {};
  for (const e of [1, -1]) {
    const vz = (H.schritt ?? 0) * e * .22 + Math.abs(neig) * .1 * (e * neig > 0 ? 1 : -1) - pf * .12 , hub = Math.max(0, kant * e) * .07 + Math.max(0, (H.schritt ?? 0) * e) * .10 + (H.heben ?? 0) * .3 + gk * .34, fx = e * weit * cq + vz * sq, fz = -e * weit * sq + vz * cq + sitz * .35, auf = -klemm(kant * .92, -.95, .95) - e * pf * .2, wq = (H.quer ?? 0) + (H.schere ?? 0) * -e * .35 - e * pf * .38 - (griff === "Japan" ? e * gk * .42 : 0), zx = Math.sin(wq), zz = Math.cos(wq), kipp = spr * .10 + (H.spitze ?? 0), z = norm([zx * Math.cos(kipp), Math.sin(kipp), zz * Math.cos(kipp)]), y0 = norm([-Math.sin(-auf) * zz, Math.cos(auf), Math.sin(-auf) * zx]), x = norm(kreuz(y0, z)), y = kreuz(z, x), fuss = [fx, hub + (griff === "Japan" && e > 0 ? gk * .07 : 0), fz], stand = plus(fuss, y, .028); Fu[e] = [fuss, x, y, z];
    const S = T.formen?.[K.form] ?? T; setz(S.ski, fuss, x, y, z, K.ski); if (K.ski2) setz(S.streif, fuss, x, y, z, K.ski2); if (F) { setz(T.bindung, fuss, x, y, z); setz(T.sohle, stand, x, y, z); setz(T.schnalle, stand, x, y, z, K.schnalle ?? 0xffc9ced6); } setz(T.schuh, stand, x, y, z, K.schuh);
    // Schaft leicht nach vorne, darüber Wade, Knie und Oberschenkel
    const kn = plus(plus(fuss, y, .3), z, .0), hf = plus(huefte, [e * .088, -.03, 0]), d = plus(hf, kn, -1), l = lang(d), o = .43, vorn = norm(plus([0, .25, 1], x, -neig * .4 + e * .12)), q = Math.sqrt(Math.max(0, o * o - Math.min(l * .5, o) ** 2)), kniep = plus(plus(kn, d, .47), vorn, q * .9 + .035); strecke(T.wade, kn, kniep, .128, K.hose); strecke(T.schenkel, hf, kniep, .166, K.hose);
  }
  const bv = .17 + tief * .80 - sitz * .3, bs = -neig * .30 + (griff === "Safety" ? .34 : griff === "Japan" ? .12 : 0) * gk, oy = norm([Math.sin(bs), Math.cos(bs) * Math.cos(bv), Math.sin(bv)]), dr = (H.blickx ?? 0) - neig * .42, oz0 = [dr, -Math.sin(bv) * .9, Math.cos(bv)], ox = norm(kreuz(oy, oz0)), oz = kreuz(ox, oy), O = (a, b, c) => [0, 1, 2].map(i => huefte[i] + ox[i] * a + oy[i] * b + oz[i] * c), R = O(0, .06, 0);
  setz(T.becken, huefte, ox, oy, oz, K.hose); setz(T.rumpf, R, ox, oy, oz, K.jacke); if (K.jacke2) setz(T.koller, R, ox, oy, oz, K.jacke2); if (F) setz(T.kapuze, R, ox, oy, oz, K.jacke2 ?? K.jacke); if (K.sack) { setz(T.sack, R, ox, oy, oz, K.sack); if (F) { setz(T.tasche, R, ox, oy, oz, K.sack2 ?? K.sack); setz(T.gurt, R, ox, oy, oz, 0xff2f2a28); } }
  const kz = norm([dr * .5 + neig * .25, -.10 - tief * .10, 1]), ky = norm(plus([-neig * .12, 1, 0], oy, .35)), kx = norm(kreuz(ky, kz)), kz2 = kreuz(kx, ky), kopf = O(0, .765, .035), kg = .9; setz(T.kopf, kopf, kx, ky, kz2, K.haut ?? 0xff8fb4e2, kg); setz(T.tuch, kopf, kx, ky, kz2, K.tuch ?? K.jacke2 ?? K.jacke, kg); setz(T.helm, kopf, kx, ky, kz2, K.helm, kg); if (F) setz(T.schirm, kopf, kx, ky, kz2, K.helm2 ?? K.helm, kg); setz(T.rahmen, kopf, kx, ky, kz2, K.brille, kg); setz(T.glas, kopf, kx, ky, kz2, K.glas ?? 0xff2a7be0, kg);
  for (const e of [1, -1]) {
    const sch = O(e * .195, .505, 0), am = (H.arm ?? 0) * e, packt = griff && (griff === "Safety" ? 1 : -1) === e ? gk : 0, frei = griff && !packt ? gk : 0, off = Math.max(H.armweit ?? 0, frei * .95), eng = klemm((tief - .5) / .35, 0, 1) * (1 - off) * (1 - gk) * (H.hocke ?? 1), rad = H.rad ? Math.sin(H.rad + e * 1.3) : 0; let hand = O(e * (.32 + off * .42 - eng * .17), .17 + Math.max(0, am) * .16 + off * .34 + eng * .12 + rad * .3, .42 + am * .15 - off * .34 + eng * .1 + rad * .15); if (packt) { const [f, x, y, z] = Fu[griff === "Japan" ? 1 : e], ziel = plus(plus(plus(f, x, griff === "Japan" ? -.03 : e * .07), y, .07), z, griff === "Japan" ? .26 : .08); hand = [0, 1, 2].map(i => hand[i] + (ziel[i] - hand[i]) * gk); } if (H.hoch) hand = O(e * .24, 1.02, .06); const d = plus(hand, sch, -1), l = lang(d); if (l > .6) hand = plus(sch, d, .6 / l); const el = plus(plus(sch, plus(hand, sch, -1), .5), norm([e * .6, -.7, -.35]), Math.sqrt(Math.max(.002, .098 - Math.min(l, .6) ** 2 / 4))), un = norm(plus(hand, el, -1)), hy2 = un.map(q => q), hx2 = norm(kreuz(hy2, [0, .2, 1])), hz2 = kreuz(hx2, hy2);
    strecke(T.oberarm, sch, el, .132, K.jacke); strecke(T.unterarm, el, hand, .108, K.jacke); setz(T.hand, plus(hand, un, .045), hx2, hy2, hz2, K.hand ?? 0xff2a2624);
    if (stoecke) { const ein = Math.max(0, am), r = norm([e * (.16 + off * .5), -1 + eng * .72, -.75 + ein * 1.05 - tief * .7 - eng * .8]), y = r.map(q => -q), x = norm(kreuz(y, [0, 0, 1])), z = kreuz(x, y), g = plus(hand, un, .05); if (F) setz(T.griff, g, x, y, z); setz(T.stock, g, x, y, z, K.stock ?? 0xff30343a); }
  }
}
