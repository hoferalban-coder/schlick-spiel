// Regler für Fahrgefühl und Kamera. R enthält die aktuellen Werte, mit den Standardwerten fährt sich das Spiel wie ohne Regler.
// [Schlüssel, Name, kleinster, größter, Standard, Schritt, links, rechts, Einheit]
export const LISTE = {
  Fahrgefühl: [
    ["tempo", "Tempo", .8, 1.3, 1, .05, "gemütlich", "schnell"],
    ["lenk", "Wendigkeit", .8, 1.3, 1, .05, "große Bögen", "enge Bögen"],
    ["schub", "Schub aus Schwüngen", .8, 1.3, 1, .05, "schwach", "stark"],
    ["brems", "Bremsen", .8, 1.3, 1, .05, "schwach", "stark"]
  ],
  Fein: [
    ["eng", "Lenkung bei hohem Tempo", .5, 2.5, 1, .05, "träge", "wendig"],
    ["direkt", "Reaktion der Lenkung", .3, 2.5, 1, .05, "weich", "sofort"],
    ["halt", "Kantengriff", .3, 2, 1, .05, "rutschig", "wie auf Schienen"],
    ["sprung", "Absprung", .5, 2.2, 1, .05, "niedrig", "hoch"],
    ["flug", "Schweben in der Luft", .7, 1.8, 1, .02, "schwer", "leicht"],
    ["dreh", "Drehtempo bei Tricks", .6, 1.7, 1, .02, "langsam", "schnell"]
  ],
  Kamera: [
    ["weit", "Abstand", .5, 2.2, 1, .02, "nah", "weit weg"],
    ["hoehe", "Blickwinkel", -20, 15, 0, 1, "flacher", "mehr von oben", "°"],
    ["zoom", "Bildausschnitt", .7, 1.4, 1, .02, "eng", "weitwinkel"],
    ["platz", "Fahrer im Bild (Blick von vorne)", -10, 30, 0, 1, "weiter oben", "weiter unten", " %"],
    ["folge", "Mitdrehen", 0, 3, 1, .05, "ruhig", "folgt sofort"],
    ["zurueck", "Abstand bei hohem Tempo", 0, 2.5, 1, .05, "bleibt gleich", "fährt zurück"],
    ["unscharf", "Unschärfe am Rand", 0, 1.05, 0, .05, "alles scharf", "Miniatur"]
  ]
};
const ALLE = Object.values(LISTE).flat();
export const R = Object.fromEntries(ALLE.map(a => [a[0], a[4]]));
const text = (a, v) => a[8] ? (v > 0 ? "+" : "") + Math.round(v) + a[8] : Math.round(v * 100) + " %";
export class Regler {
  // alt: gespeicherte Werte, merke(werte): speichern, zu(): Schließen gedrückt
  constructor(el, alt, merke, zu) {
    this.el = el; this.merke = merke; this.zu = zu; this.wert = Object.fromEntries(ALLE.map(a => { const v = alt?.[a[0]]; return [a[0], Number.isFinite(v) ? Math.min(a[3], Math.max(a[2], v)) : a[4]]; })); this.reiter = "Fahrgefühl"; this.vergleich = false; this.anwenden();
    el.addEventListener("input", e => { const a = ALLE.find(q => q[0] === e.target.dataset.r); if (!a) return; this.wert[a[0]] = +e.target.value; this.anwenden(); this.zeile(a); this.merke(this.wert); });
    // Fokus abgeben, damit Pfeile und Leertaste wieder den Fahrer steuern
    el.addEventListener("change", e => e.target.blur());
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; b.blur(); const {t, n, a} = b.dataset; if (t) { this.reiter = t; this.male(); } else if (n) { const q = ALLE.find(x => x[0] === n); this.wert[n] = q[4]; this.anwenden(); this.merke(this.wert); el.querySelector(`[data-r="${n}"]`).value = q[4]; this.zeile(q); } else if (a === "zu") this.zu(); else if (a === "vergleich") { this.vergleich = !this.vergleich; this.anwenden(); this.male(); } else if (a === "alle") { for (const q of LISTE[this.reiter]) this.wert[q[0]] = q[4]; this.anwenden(); this.merke(this.wert); this.male(); } else if (a === "kopie") this.kopie(b); });
  }
  anwenden() { for (const a of ALLE) R[a[0]] = this.vergleich ? a[4] : this.wert[a[0]]; }
  zeile(a) { const z = this.el.querySelector(`[data-z="${a[0]}"]`), v = this.wert[a[0]]; z.querySelector("output").textContent = text(a, v); z.classList.toggle("neu", Math.abs(v - a[4]) > 1e-6); }
  male() {
    this.el.innerHTML = `<div class="kopf">${Object.keys(LISTE).map(t => `<button data-t="${t}" class="${t === this.reiter ? "an" : ""}">${t}</button>`).join("")}<button data-a="zu" class="fertig">Fertig</button></div><div class="liste">${LISTE[this.reiter].map(a => `<div class="r" data-z="${a[0]}"><label><span>${a[1]}</span><output></output><input type="range" data-r="${a[0]}" min="${a[2]}" max="${a[3]}" step="${a[5]}" value="${this.wert[a[0]]}"${this.vergleich ? " disabled" : ""}></label><small><span>${a[6]}</span><button data-n="${a[0]}"${this.vergleich ? " disabled" : ""}>Standard</button><span>${a[7]}</span></small></div>`).join("")}</div><div class="fuss"><button data-a="vergleich" class="${this.vergleich ? "an" : ""}">${this.vergleich ? "Zurück zu meinen Werten" : "Standard testen"}</button>${this.vergleich ? "" : `<button data-a="alle">Zurücksetzen</button><button data-a="kopie">Werte kopieren</button>`}</div>`;
    LISTE[this.reiter].forEach(a => this.zeile(a));
  }
  auf() { this.male(); this.el.hidden = false; }
  weg() { this.el.hidden = true; if (this.vergleich) { this.vergleich = false; this.anwenden(); } }
  async kopie(b) { const t = Object.entries(LISTE).map(([n, l]) => n + ": " + l.map(a => `${a[1]} ${text(a, this.wert[a[0]])}`).join(", ")).join("\n"); let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; } b.textContent = ok ? "Kopiert" : "Ging nicht"; setTimeout(() => { if (b.isConnected) b.textContent = "Werte kopieren"; }, 1500); }
}
