// Fortschritt: Sterne aus Aufgaben und Hüttenstempeln, freie Lifte und Aufgaben, Geist der Bestfahrt
import {medaille} from "./aufgaben.js";
const STUFE = {bronze: 1, silber: 2, gold: 3}, GEIST = "schlick-geist-";
// Ab so vielen Sternen offen. Was hier fehlt, ist von Anfang an offen
const AUFGABE = {hl: 1, bw: 2, pk: 3, zh: 4, zk: 5, bu: 7, wb: 8, ga: 10, gk: 12, wf: 14, wx: 16};
const LIFT = [["Ron", 2], ["Schanzlin", 3], ["Schlickerboden", 5], ["Galtberg", 8]];
export const sternBild = (n, von = 3) => `<b class="st">${"★".repeat(n)}<u>${"★".repeat(von - n)}</u></b>`;
export class Fortschritt {
  constructor(spiel, alt = {}) { this.s = spiel; this.stempel = new Set(alt.stempel ?? []); this.zwischen = alt.zwischen ?? {}; }
  aufbauen(w, aufgaben) {
    this.aufgaben = aufgaben; this.lifte = w.lifte; for (const a of aufgaben) a.ab = AUFGABE[a.id] ?? 0; for (const l of w.lifte) l.ab = LIFT.find(([n]) => l.name.includes(n))?.[1] ?? 0;
    // Stempel gibt es an Hütten, die man auf der Piste erreicht
    this.huetten = (w.wege.huette ?? []).filter(h => { for (let r = 0; r <= 60; r += 4) for (let i = 0; i < 24; i++) if (w.r(h.p[0] + Math.cos(i * .262) * r, h.p[1] + Math.sin(i * .262) * r) > 1) { h.weit = r; return true; } return false; });
    // Aussichtspunkte an den Bergstationen: Kameraflug beim ersten Besuch
    for (const [n, l] of [["Kreuzjoch", "Panorama"], ["Sennjoch", "Sennjoch"], ["Galtberg", "Galtberg"]]) { const q = w.lifte.find(x => x.name.includes(l))?.q.at(-1); if (q) this.huetten.push({n: "Aussicht " + n, ort: n, a: "Aussichtspunkt", h: Math.round(w.h(q.x, q.z)), p: [q.x, q.z], weit: 34, blick: true}); }
  }
  daten() { return {stempel: [...this.stempel], zwischen: this.zwischen}; }
  von(a) { const b = this.s.best[a.id]; return b === undefined ? 0 : STUFE[medaille(a, b)] ?? 0; }
  get sterne() { return this.aufgaben.reduce((n, a) => n + this.von(a), 0) + this.huetten.filter(h => this.stempel.has(h.n)).length; }
  get alle() { return this.aufgaben.length * 3 + this.huetten.length; }
  offen(x) { return !!this.s.opt.offen || this.sterne >= x.ab; }
  // Was ist zwischen zwei Sternzahlen neu dazugekommen?
  neu(alt, jetzt) { const f = x => x.ab > alt && x.ab <= jetzt; return this.s.opt.offen ? [] : [...this.aufgaben.filter(f).map(a => ({a, text: "Neue Aufgabe: " + a.name})), ...this.lifte.filter(f).map(l => ({l, text: "Neuer Lift: " + l.name}))]; }
  naechstes() { const n = this.sterne, o = [...this.aufgaben, ...this.lifte].filter(x => x.ab > n).sort((a, b) => a.ab - b.ab)[0]; return o && !this.s.opt.offen ? {fehlt: o.ab - n, name: o.name} : null; }
  // Steht der Fahrer bei einer Hütte ohne Stempel?
  pruefe(p) { for (const h of this.huetten) if (!this.stempel.has(h.n) && Math.hypot(h.p[0] - p[0], h.p[1] - p[2]) < h.weit + 16) { this.stempel.add(h.n); return h; } return null; }
  geist(a) { try { return JSON.parse(localStorage.getItem(GEIST + a.id)); } catch { return null; } }
  geistMerken(a, d) { try { localStorage.setItem(GEIST + a.id, JSON.stringify(d)); } catch { } }
}
