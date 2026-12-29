// Flugschreiber: hält immer die letzten 10 Sekunden fest und prüft jedes Bild. Bei einem Fund oder bei "Stelle merken" wird alles gespeichert,
// so lässt sich der Fall am PC mit "Pruefung/nachspielen.cjs" nachfahren. Nichts davon verlässt das Handy, außer man kopiert es selbst
import {FASSUNG} from "./fassung.js";
const $ = q => document.querySelector(q), SP = "schlick-stellen", DAUER = 10, r = (v, n = 1000) => Math.round(v * n) / n;
const uhr = t => new Date(t).toLocaleString("de-AT", {day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"});
const html = t => String(t).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
// Zustand des Fahrers als reine Zahlen, damit man von dort weiterrechnen kann
const LASS = new Set(["w", "sk", "ereignis", "schiene", "rampe", "lift", "gemacht", "vorTrick", "start"]);
export const abzug = f => { const o = {}; for (const k in f) { const v = f[k]; if (LASS.has(k) || typeof v === "function" || v === undefined) continue; try { o[k] = JSON.parse(JSON.stringify(v)); } catch { } } if (f.start) o.start = {p: [...f.start.p], v: f.start.v, y: f.start.y}; return o; };
export class Schreiber {
  constructor(spiel) { this.s = spiel; this.band = []; this.vor = null; this.warte = []; this.blind = this.zu = 0; this.zuletzt = {}; this.funde = 0; this.zeit = 0; }
  lies() { try { return JSON.parse(localStorage.getItem(SP)) ?? []; } catch { return []; } }
  // Reicht der Platz nicht, fallen zuerst alte Aufzeichnungen weg, dann alte Bilder. Eigene Texte bleiben immer
  schreib(L) {
    while (L.filter(a => a.art !== "gemerkt").length > 8) L.splice(L.findIndex(a => a.art !== "gemerkt"), 1);
    for (let i = 0; i < 60; i++) { try { localStorage.setItem(SP, JSON.stringify(L)); return true; } catch { const a = L.find(q => q.band && q.art !== "gemerkt") ?? L.find(q => q.band) ?? L.find(q => q.bild); if (!a) return false; if (a.band) delete a.band; else delete a.bild; } }
    return false;
  }
  // Nach jedem gewollten Ortswechsel (Zurückspulen, Lift, Hinspringen): der Sprung zählt nicht als Fehler
  neu() { this.vor = this.ab = null; this.hin = true; this.blind = this.zu = 0; }
  // Läuft nach jedem Bild während der Fahrt. e: Stöcke, dt: Schrittweite
  takt(dt, e) {
    const s = this.s, f = s.f, B = this.band; this.zeit += dt; if (!this.ab || this.zeit - this.abT > 1) { this.ab = abzug(f); this.abT = this.zeit; }
    B.push({t: this.zeit, dt, e: e ? [+e.l.an, r(e.l.x), r(e.l.y), +e.r.an, r(e.r.x), r(e.r.y), this.stoss ?? 0, +!!e.lauf] : null, p: f.p.map(q => r(q, 100)), v: r(f.tempo, 100), z: s.liftfahrt ? "Lift" : s.rueckweg || s.spult ? "Zurück" : f.sturz ? "Sturz" : f.schiene ? "Schiene" : f.boden ? "Boden" : "Luft", ab: this.abT === this.zeit ? this.ab : undefined, hin: this.hin}); this.hin = false;
    while (B.length && this.zeit - B[0].t > DAUER) B.shift(); this.pruefe(dt);
  }
  // Dieselben Prüfungen wie der Wächter im Prüfstand
  pruefe(dt) {
    const s = this.s, f = s.f, w = s.w, o = f.p, L = s.liftfahrt; if (![...o, ...f.v, f.yaw].every(Number.isFinite)) { this.fund("Position keine Zahl"); return s.rette("Position"); }
    if (this.vor && !f.sturz && !L && !s.rueckweg && !s.spult) { const d = Math.hypot(o[0] - this.vor[0], o[1] - this.vor[1], o[2] - this.vor[2]); if (d > Math.max(2.5, f.tempo * dt * 1.7 + 1)) this.fund("Sprung im Ort", d.toFixed(1) + " m in einem Bild"); } this.vor = L || s.rueckweg || s.spult ? null : o.slice();
    const h = w.h(o[0], o[2]); if (!L && o[1] < h - .8) { this.fund("Figur unter dem Schnee", (h - o[1]).toFixed(1) + " m"); o[1] = h; } if (f.boden && !f.schiene && !L && !s.rueckweg && o[1] > h + 1.5) this.fund("Schwebt, gilt aber als am Boden", (o[1] - h).toFixed(1) + " m");
    if (s.st.n > s.st.max * .9) this.fund("Sammelspeicher fast voll", s.st.n); if (s.kam.u || !s.k) return;
    const a = s.k.auge, z = L?.p ?? (f.sturz ? f.m ?? o : o), c = s.schirm([z[0], z[1] + 1, z[2]]), weg = !(c[3] > 0 && Math.abs(c[0]) < 1 && Math.abs(c[1]) < 1); this.blind = weg ? this.blind + dt : 0;
    if (this.blind > .33) { this.fund("Figur nicht im Bild", `x ${c[0].toFixed(1)} y ${c[1].toFixed(1)}`); if (this.blind > 1.5) { /* Kamera wieder zum Fahrer holen */ this.blind = 0; s.kam.p = z.slice(); s.kam.kv = null; } }
    if (a[1] < w.h(a[0], a[2]) + .2) this.fund("Kamera im Schnee"); let zu = false; for (let u = .1; u < .95 && !zu; u += .1) zu = w.h(a[0] + (z[0] - a[0]) * u, a[2] + (z[2] - a[2]) * u) > a[1] + (z[1] + 1 - a[1]) * u + .3; this.zu = zu ? this.zu + dt : 0; if (this.zu > .33) this.fund("Gelände verdeckt Figur");
  }
  // Ein Fund je Art und Minute reicht
  fund(art, was = "", s = art) { if (this.zeit - (this.zuletzt[s] ?? -99) < 60) return; this.zuletzt[s] = this.zeit; this.funde++; this.warte.push({art, was}); if (!Number.isFinite(this.s.f.p[0] + this.s.f.p[1] + this.s.f.p[2])) this.fertig(); }
  // Direkt nach dem Zeichnen, sonst wäre das Bild schon wieder gelöscht
  nachBild() { if (this.warte.length) this.fertig(); }
  fertig() { const L = this.lies(), b = this.bild(); for (const {art, was} of this.warte.splice(0)) L.push(this.eintrag(art, was, b)); this.schreib(L); }
  absturz(x) { const t = `${x?.message ?? x}`.slice(0, 200), wo = String(x?.stack ?? "").split("\n").slice(0, 3).join(" ").replace(/https?:\/\/[^\s)]*\//g, "").slice(0, 300); this.fund("Fehler im Spiel", t + " | " + wo, t); if (this.warte.length) this.fertig(); }
  // Noch einmal zeichnen und sofort abholen, später ist die Zeichenfläche leer
  bild() { try { this.s.b.zeichne(this.s.k, this.s.st, 0); const c = this.s.b.c, b = 480, h = Math.round(b * c.height / c.width), k = document.createElement("canvas"); k.width = b; k.height = h; k.getContext("2d").drawImage(c, 0, 0, b, h); return k.toDataURL("image/jpeg", .62); } catch { return ""; } }
  piste(p = this.s.f.p) { let b = 60, n = ""; for (const L of this.s.w.linien) if (L.n) for (const q of L.p) { const d = Math.hypot(q[0] - p[0], q[1] - p[2]); if (d < b) { b = d; n = L.n; } } return n || "abseits"; }
  geraet() { const g = this.s.b?.gl, x = g?.getExtension("WEBGL_debug_renderer_info"); return `${navigator.userAgent.replace(/^Mozilla\/5\.0 /, "")} | ${innerWidth}×${innerHeight} @${devicePixelRatio} | ${x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ""}`; }
  eintrag(art, was, bild = this.bild()) {
    const s = this.s, f = s.f, B = this.band, i = Math.max(0, B.findIndex(q => q.ab)), a = B[i], p = f.p.every(Number.isFinite) ? f.p : B.findLast(q => q.p.every(Number.isFinite))?.p ?? [0, 0, 0];
    return {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), zeit: Date.now(), art, was, p: p.map(q => r(q, 10)), piste: this.piste(p), kmh: Math.round((B.at(-1)?.v ?? 0) * 3.6), zustand: B.at(-1)?.z ?? s.zustand, stand: s.alles ? "Alles offen" : "Anfänger", aufgabe: s.lauf?.a.name ?? "", ski: s.fs?.ski?.id, regler: s.opt.regler, fassung: FASSUNG, geraet: this.geraet(), bild, band: a ? {ab: a.ab, von: a.p, B: B.slice(i + 1).map(q => [r(q.dt, 1e5), q.e, q.p, q.v, q.z, ...(q.hin && q.ab ? [q.ab] : [])])} : undefined};
  }
  // Stelle merken: Spiel steht, Bild und Ort sind schon gesichert, dazu ein Satz
  merken() {
    const s = this.s; if (s.zustand !== "fahren") return; const E = this.eintrag("gemerkt", ""), F = $("#merkfeld"); s.zustand = "merken"; s.finger.clear(); s.tasten.clear(); $("#spiel").classList.add("steht");
    F.innerHTML = `<form><img alt="" src="${E.bild}"><div><b>${html(E.piste)}</b><small>${E.kmh} km/h · Ost ${Math.round(E.p[0])}, Süd ${Math.round(E.p[2])}</small><textarea rows="2" maxlength="400" placeholder="Was passt hier nicht?"></textarea><p><button type="submit" class="haupt">Speichern</button><button type="button">Verwerfen</button></p></div></form>`; F.hidden = false;
    const zu = () => { F.hidden = true; F.innerHTML = ""; $("#spiel").classList.remove("steht"); s.zustand = "fahren"; s.vor = performance.now(); };
    F.firstChild.onsubmit = e => { e.preventDefault(); E.was = F.querySelector("textarea").value.trim(); const L = this.lies(); L.push(E); const ok = this.schreib(L); zu(); s.gross(ok ? `Stelle gemerkt<small>${html(E.piste)} · in „Mehr“ zum Kopieren</small>` : "Kein Platz<small>Alte Stellen in „Mehr“ löschen</small>", 2.2); }; F.querySelector("[type=button]").onclick = zu;
  }
  loesche(id) { this.schreib(this.lies().filter(a => a.id !== id)); }
  leeren() { try { localStorage.removeItem(SP); } catch { } }
  // Liste als Text. mit: Aufzeichnung anhängen, eine Zeile je Stelle
  text(mit) { const L = this.lies(); return L.length ? `Schlick-Spiel, ${L.length} ${L.length === 1 ? "Stelle" : "Stellen"}\n` + L.map((a, i) => `\n${i + 1}. ${a.art === "gemerkt" ? a.was || "(ohne Text)" : "Fund: " + a.art + (a.was ? ", " + a.was : "")}\n   ${a.piste} · x ${a.p[0]}, y ${a.p[1]}, z ${a.p[2]} · ${a.kmh} km/h · ${a.zustand}${a.aufgabe ? " · " + a.aufgabe : ""}\n   ${uhr(a.zeit)} · Fassung ${a.fassung} · ${a.stand}\n   ${a.geraet}${mit && a.band ? "\n   AUFZEICHNUNG " + JSON.stringify({ski: a.ski, regler: a.regler, ...a.band}) : ""}`).join("\n") + "\n" : "Keine Stellen gemerkt."; }
  listeHtml() { const L = this.lies().reverse(); return L.length ? `<ul class="stellen">${L.map(a => `<li>${a.bild ? `<img alt="" src="${a.bild}">` : "<i></i>"}<div><b>${a.art === "gemerkt" ? html(a.was || "Ohne Text") : "Fund: " + html(a.art)}</b><small>${html(a.piste)} · ${a.kmh} km/h · x ${Math.round(a.p[0])}, z ${Math.round(a.p[2])}<br>${uhr(a.zeit)} · Fassung ${html(a.fassung)}</small></div><button data-weg="${a.id}" aria-label="Löschen">×</button></li>`).join("")}</ul>` : ""; }
}
export async function kopiere(t) { try { await navigator.clipboard.writeText(t); return true; } catch { try { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;left:-99px;user-select:text;-webkit-user-select:text"; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); const ok = document.execCommand("copy"); a.remove(); return ok; } catch { return false; } } }
