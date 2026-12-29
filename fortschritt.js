// Fortschritt: Sterne aus Aufgaben und Hüttenstempeln, freie Lifte und Aufgaben, Geist der Bestfahrt
import {medaille, altStufe, NEUER_WEG} from "./aufgaben.js";
import {X0, Z0} from "./welt.js";
import {SKI, KLEID, AUFTRAG, GLOCKE, lohn} from "./ausruestung.js";
// Zwei Spielstände: "Anfänger" mit Sternen und "Alles offen" zum Ausprobieren. Die Adresse mit ?stand=alles geht vor, sonst gilt die Wahl aus den Einstellungen
export const ALLES = (() => { const s = new URLSearchParams(globalThis.location?.search ?? "").get("stand"); if (s) return s === "alles"; try { return localStorage.getItem("schlick-stand") === "alles"; } catch { return false; } })();
export const standWaehlen = s => { try { localStorage.setItem("schlick-stand", s); } catch { } location.replace(location.pathname + (s === "alles" ? "?stand=alles" : "")); };
const STUFE = {bronze: 1, silber: 2, gold: 3}, GEIST = "schlick-geist-" + (ALLES ? "alles-" : "");
// Ab so vielen Sternen offen. Was hier fehlt, ist von Anfang an offen
const AUFGABE = {hl: 1, bw: 2, pk: 3, k1: 3, zh: 4, zr: 4, zk: 5, tp: 6, gs: 7, bu: 8, h2: 9, wb: 10, dw: 11, k2: 12, ga: 13, gk: 14, ld: 15, h1: 18, wf: 20, wx: 22, k3: 25, h3: 30, k4: 36};
const LIFT = [["Ron", 2], ["Schanzlin", 3], ["Schlickerboden", 5], ["Galtberg", 8]];
export const sternBild = (n, von = 3) => `<b class="st">${"★".repeat(n)}<u>${"★".repeat(von - n)}</u></b>`;
export class Fortschritt {
  // Entdeckte Karte: 320 x 256 Felder zu 16 m, im Spielstand als Bits
  aufdecken(x, z, r = 48) { const a = (x + 1024) / 16, b = (z + 2304) / 16, q = r / 16; let neu = false; for (let j = Math.max(0, Math.ceil(b - q - .5)); j <= Math.min(255, b + q - .5); j++) for (let i = Math.max(0, Math.ceil(a - q - .5)); i <= Math.min(319, a + q - .5); i++) if (Math.hypot(i + .5 - a, j + .5 - b) <= q && !this.ent[j * 320 + i]) { this.ent[j * 320 + i] = 255; neu = true; } return neu; }
  entText() { const b = new Uint8Array(10240); this.ent.forEach((v, i) => { if (v) b[i >> 3] |= 1 << (i & 7); }); let s = ""; for (const x of b) s += String.fromCharCode(x); return btoa(s); }
  entLesen(t) { const e = new Uint8Array(320 * 256); try { const s = atob(t ?? ""); for (let i = 0; i < s.length * 8 && i < e.length; i++) if (s.charCodeAt(i >> 3) >> (i & 7) & 1) e[i] = 255; } catch { } return e; }
  constructor(spiel, alt = {}) { this.ent = this.entLesen(alt.ent); this.s = spiel; this.geschafft = alt.geschafft; this.stempel = new Set(alt.stempel ?? []); this.zwischen = alt.zwischen ?? {}; this.glocken = new Set(alt.glocken ?? []); this.erledigt = new Set(alt.erledigt ?? []); this.zaehler = alt.zaehler ?? {}; this.ski = SKI.find(x => x.id === alt.ski) ?? SKI[0]; this.kleid = KLEID.find(x => x.id === alt.kleid) ?? KLEID[0]; }
  aufbauen(w, aufgaben) {
    this.aufgaben = aufgaben; this.lifte = w.lifte; for (const a of aufgaben) a.ab = AUFGABE[a.id] ?? 0; for (const l of w.lifte) l.ab = LIFT.find(([n]) => l.name.includes(n))?.[1] ?? 0;
    this.altEnt = !this.ent.some(Boolean); const neuWeg = [];
    // Spielstand aus Fassung 6: Medaillen merken, bevor die neuen Ziele gelten
    if (!this.geschafft) { this.geschafft = {}; for (const a of aufgaben) { const b = this.s.best[a.id]; if (b === undefined) continue; const k = altStufe(a, b); if (k) this.geschafft[a.id] = k; if (NEUER_WEG.includes(a.id)) { neuWeg.push(a); delete this.zwischen[a.id]; try { localStorage.removeItem(GEIST + a.id); } catch { } } } }
    // Stempel gibt es an Hütten, die man auf der Piste erreicht
    this.huetten = (w.wege.huette ?? []).filter(h => { for (let r = 0; r <= 60; r += 4) for (let i = 0; i < 24; i++) if (w.r(h.p[0] + Math.cos(i * .262) * r, h.p[1] + Math.sin(i * .262) * r) > 1) { h.weit = r; return true; } return false; });
    // Aussichtspunkte an den Bergstationen: Kameraflug beim ersten Besuch
    for (const [n, l] of [["Kreuzjoch", "Panorama"], ["Sennjoch", "Sennjoch"], ["Galtberg", "Galtberg"]]) { const q = w.lifte.find(x => x.name.includes(l))?.q.at(-1); if (q) this.huetten.push({n: "Aussicht " + n, ort: n, a: "Aussichtspunkt", h: Math.round(w.h(q.x, q.z)), p: [q.x, q.z], weit: 34, blick: true}); }
    // Alter Spielstand ohne Karte: geholte Stempel und geschaffte Strecken gelten als entdeckt
    if (this.altEnt) { for (const h of this.huetten) if (this.stempel.has(h.n)) this.aufdecken(h.p[0], h.p[1]); for (const a of aufgaben) if (this.s.best[a.id] !== undefined) for (let i = Math.max(1, Math.round(a.von)); i <= Math.min(a.p.length - 1, Math.round(a.bis)); i++) { const u = a.p[i - 1], v = a.p[i], n = Math.ceil(Math.hypot(v[0] - u[0], v[1] - u[1]) / 12) || 1; for (let k = 0; k <= n; k++) this.aufdecken(u[0] + (v[0] - u[0]) * k / n, u[1] + (v[1] - u[1]) * k / n); } }
    for (const a of neuWeg) delete this.s.best[a.id];
    this.ent0 = this.ent.slice();
  }
  // Anteil der Pistenfelder, die schon hell sind
  entdeckt() { if (!this.feld) { this.feld = []; for (let i = 0; i < this.ent.length; i++) if (this.s.w.r(X0 + 8 + i % 320 * 16, Z0 + 8 + (i / 320 | 0) * 16) > 0) this.feld.push(i); } let n = 0; for (const i of this.feld) if (this.ent[i]) n++; return Math.floor(n / this.feld.length * 100); }
  daten() { return {stempel: [...this.stempel], zwischen: this.zwischen, glocken: [...this.glocken], erledigt: [...this.erledigt], zaehler: this.zaehler, ski: this.ski.id, kleid: this.kleid.id, ent: this.entText(), geschafft: this.geschafft ?? {}}; }
  von(a) { const b = this.s.best[a.id]; return Math.max(this.geschafft?.[a.id] ?? 0, b === undefined ? 0 : STUFE[medaille(a, b)] ?? 0); }
  get sterne() { return this.aufgaben.reduce((n, a) => n + this.von(a), 0) + this.huetten.filter(h => this.stempel.has(h.n)).length + this.erledigt.size; }
  get alle() { return this.aufgaben.length * 3 + this.huetten.length + AUFTRAG.length; }
  offen(x) { return !!this.s.opt.offen || this.sterne >= x.ab || this.s.best[x.id] !== undefined || !!this.geschafft?.[x.id]; }
  hat(g) { return !!this.s.opt.offen || (g.auftrag ? this.erledigt.has(g.auftrag) : this.sterne >= g.ab); }
  woher(g) { return g.auftrag ? "Auftrag: " + AUFTRAG.find(a => a.id === g.auftrag).t : `ab ${g.ab} ★`; }
  // Aufträge: die ersten drei offenen laufen, spätere zählen bei Glocken, Stempeln und Punkten schon mit
  get aktiv() { return AUFTRAG.filter(a => !this.erledigt.has(a.id)).slice(0, 3); }
  stand(a) { return a.stand ? a.stand(this.s) : this.zaehler[a.id] ?? 0; }
  ereignis(art, d) { const fertig = [], an = this.aktiv; let neu = false; for (const a of AUFTRAG) { if (this.erledigt.has(a.id)) continue; const z = a.z(art, d); if (z) { const v = a.hoechst ? Math.max(this.zaehler[a.id] ?? 0, z) : (this.zaehler[a.id] ?? 0) + z; if (an.includes(a) || !a.hoechst && a.n > 1) { this.zaehler[a.id] = Math.round(v * 10) / 10; neu = true; } } if (an.includes(a) && this.stand(a) >= a.n) { this.erledigt.add(a.id); fertig.push({a, lohn: lohn(a.id)}); } } return {fertig, neu}; }
  glocke(p) { for (let i = 0; i < GLOCKE.length; i++) if (!this.glocken.has(i) && Math.hypot(GLOCKE[i][0] - p[0], GLOCKE[i][1] - p[2]) < 3.2) { this.glocken.add(i); return i; } return -1; }
  // Was ist zwischen zwei Sternzahlen neu dazugekommen?
  neu(alt, jetzt) { const f = x => x.ab > alt && x.ab <= jetzt; return this.s.opt.offen ? [] : [...this.aufgaben.filter(f).map(a => ({a, text: "Neue Aufgabe: " + a.name})), ...this.lifte.filter(f).map(l => ({l, text: "Neuer Lift: " + l.name})), ...[...SKI.map(g => [g, "Neuer Ski: "]), ...KLEID.map(g => [g, "Neues Gewand: "])].filter(([g]) => !g.auftrag && f(g)).map(([g, t]) => ({g, text: t + g.n}))]; }
  naechstes() { const n = this.sterne, o = [...this.aufgaben, ...this.lifte].filter(x => x.ab > n).sort((a, b) => a.ab - b.ab)[0]; return o && !this.s.opt.offen ? {fehlt: o.ab - n, name: o.name} : null; }
  // Steht der Fahrer bei einer Hütte ohne Stempel?
  pruefe(p) { for (const h of this.huetten) if (!this.stempel.has(h.n) && Math.hypot(h.p[0] - p[0], h.p[1] - p[2]) < h.weit + 16) { this.stempel.add(h.n); return h; } return null; }
  geist(a) { try { return JSON.parse(localStorage.getItem(GEIST + a.id)); } catch { return null; } }
  geistMerken(a, d) { try { localStorage.setItem(GEIST + a.id, JSON.stringify(d)); } catch { } }
}
