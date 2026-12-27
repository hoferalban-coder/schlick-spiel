// Aufgaben auf den echten Pisten der Schlick
import {Bau, klemm, misch, PI} from "./gl.js";
import * as M from "./modelle.js";
const NAME = {slalom: "Slalom", abfahrt: "Abfahrt", trick: "Trick", weit: "Weitsprung", punkte: "Trickpunkte", tempo: "Tempomessung"};
const LISTE = [
  ["kj", "slalom", "Kreuzjoch-Slalom", "Kreuzjoch-Schlick", .02, .42], ["hl", "slalom", "Hohes Laub", "Hohes Laub", .05, .5, 4.4], ["zi", "abfahrt", "Zirmach-Abfahrt", "Zirmach", .02, .97, 41],
  ["bu", "slalom", "Burgstall", "Burgstall", .05, .46, 3.4], ["ga", "abfahrt", "Galtalm-Abfahrt", "Galtalm", .02, .97, 92], ["mj", "trick", "Mitterjoch-Kicker", "Mitterjoch", .578, .578, 1400],
  ["pk", "punkte", "Stubai Park", "Mitterjoch", .17, .93, 4500], ["wb", "punkte", "Schlicker Wellenbahn", "Schlicker Wellenbahn", .12, .95, 3500], ["zk", "weit", "Zirmach-Weitsprung", "Zirmach", .34, .34, 54], ["gk", "trick", "Galtalm-Kicker", "Galtalm", .55, .55, 3000],
  ["zh", "tempo", "Zirmach-Hang", "Zirmach-Hang", .05, .8, 112], ["wx", "abfahrt", "Waxeck", "Waxeck", .02, .96, 104], ["bw", "punkte", "Badewanne", "Badewanne", .04, .95, 5000], ["wf", "abfahrt", "Wasserfall", "Wasserfall", .02, .96, 64]
];
export function aufgabenBauen(w) {
  return LISTE.map(([id, art, name, piste, a, b, z]) => {
    const L = w.linie(piste); if (!L) return null; const p = L.p, n = p.length, at = i => p[klemm(Math.round(i), 0, n - 1)], ri = i => { const u = at(i - 2), v = at(i + 2), l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; };
    let von = a * n, bis = b * n; const sprung = art === "trick" || art === "weit"; if (sprung) { von = Math.max(1, a * n - 24); bis = Math.min(n - 3, a * n + 26); }
    const s = at(von), sr = ri(von), A = {id, art, name, piste, sorte: NAME[art], p, von, bis, start: s, yaw: Math.atan2(sr[0], sr[1]), tore: [], l: (bis - von) * 4};
    const tor = (i, seit, breit) => { const c = at(i), d = ri(i), q = [d[1], -d[0]]; let m = seit; for (let k = 0; k < 8 && Math.abs(m) > .5 && w.r(c[0] + q[0] * m, c[1] + q[1] * m) < breit / 2; k++) m *= .75; A.tore.push({x: c[0] + q[0] * m, z: c[1] + q[1] * m, dx: d[0], dz: d[1], b: breit / 2}); };
    if (art === "slalom") { const ab = 8; for (let i = von + 7, k = 0; i < bis - 3; i += ab, k++) tor(i, (k % 2 ? 1 : -1) * (z ?? 3.8), 6.4); tor(bis, 0, 11); }
    if (art === "abfahrt" || art === "punkte") { for (let i = von + 25; i < bis - 12; i += 25) tor(i, 0, art === "punkte" ? 24 : 13); tor(bis, 0, 16); } if (art === "tempo" || sprung) tor(bis, 0, 60);
    A.ziele = art === "slalom" ? ({kj: [34, 40, 49], hl: [23, 28, 35], bu: [22, 26, 32]})[id] : art === "abfahrt" ? [z, z * 1.15, z * 1.4].map(Math.round) : art === "tempo" ? [z, z - 10, z - 22] : [z, z * .65, z * .35].map(Math.round); A.klein = art === "slalom" || art === "abfahrt"; A.einheit = A.klein ? "s" : art === "weit" ? "m" : art === "tempo" ? "km/h" : "P";
    A.text = {slalom: "Fahr durch alle Tore. Jedes verpasste kostet 3 Sekunden.", abfahrt: "So schnell wie möglich durch die breiten Tore ins Ziel.", trick: "Zeig über den Kicker einen Trick mit möglichst vielen Punkten.", weit: "Spring über den Kicker so weit wie möglich.", punkte: "Sammle mit Sprüngen, Tricks und Slides möglichst viele Punkte.", tempo: "Erreiche auf diesem Hang ein möglichst hohes Tempo."}[art]; return A;
  }).filter(Boolean);
}
export const medaille = (A, v) => { const k = A.ziele.findIndex(z => A.klein ? v <= z : v >= z); return k < 0 ? null : ["gold", "silber", "bronze"][k]; };
// Tore und gestrichelte Linien als Netz
export function torNetz(w, A) {
  const b = new Bau(), st = (x, z, f, h = 2.2) => { const y = w.h(x, z); b.farbe(f).rohr([x, y - .4, z], [x, y + h, z], .07, .06, 5); };
  A.tore.forEach((t, k) => { const q = [t.dz, -t.dx], ziel = k === A.tore.length - 1, f = ziel ? 0x2c2f36 : k % 2 ? 0x2d55c8 : 0xd43a30; if (t.b > 20) return; for (const e of [-1, 1]) { const x = t.x + q[0] * e * t.b, z = t.z + q[1] * e * t.b, y = w.h(x, z); st(x, z, f, ziel ? 4 : 2.2); if (!ziel) { const X = x + q[0] * e * 1.3, Z = z + q[1] * e * 1.3; st(X, Z, f); const y2 = w.h(X, Z); b.farbe(f).viereck([x, y + 1.1, z], [X, y2 + 1.1, Z], [X, y2 + 2.1, Z], [x, y + 2.1, z]).viereck([X, y2 + 1.1, Z], [x, y + 1.1, z], [x, y + 2.1, z], [X, y2 + 2.1, Z]); } } if (ziel) { const n = 12; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const P = (u, v) => { const a = misch(-t.b, t.b, u); return [t.x + q[0] * a, w.h(t.x, t.z) + 3 + v, t.z + q[1] * a]; }; b.farbe((i + j) % 2 ? 0xffffff : 0x22252c); const a = P(i / n, j * .5), c = P((i + 1) / n, j * .5), d = P((i + 1) / n, j * .5 + .5), e = P(i / n, j * .5 + .5); b.viereck(a, c, d, e).viereck(c, a, e, d); } } });
  // blaue Striche am Schnee
  if (A.art === "abfahrt" || A.art === "punkte" || A.art === "slalom") { const br = A.art === "slalom" ? 11 : A.art === "punkte" ? 12 : 7.5; for (let i = Math.round(A.von); i < A.bis - 1; i++) { const u = A.p[i], v = A.p[i + 1]; if (!v) break; const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, q = [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; for (const e of [-br, br]) { const P = (t, s) => { const x = misch(u[0], v[0], t) + q[0] * (e + s), z = misch(u[1], v[1], t) + q[1] * (e + s); return [x, w.hz(x, z) + .07, z]; }; b.farbe(0x2f7be0).viereck(P(.1, -.11), P(.6, -.11), P(.6, .11), P(.1, .11)); } } }
  void M; void PI; return b;
}
