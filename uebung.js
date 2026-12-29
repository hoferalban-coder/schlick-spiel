// Erste Übungen beim Losfahren: Schwung holen, dann Springen. Die Anzeige folgt dem Takt des Spielers und nicht umgekehrt. Wird an die Spielklasse gehängt
const $ = q => document.querySelector(q);
const UEBUNG = [
  {id: "ue-schwung", n: 10, t: "Schwung holen", u: "Links und rechts im Wechsel halten, je etwa eine Sekunde", takt: .95},
  {id: "ue-sprung", n: 3, t: "Springen", u: "Beide Stöcke halten, dann loslassen", takt: .6}
];
export const Uebung = {
  uebungTakt(dt) {
    const frei = !this.probe && !this.lauf && !this.mission && !this.liftfahrt && this.hT > .7; let u = this.ub;
    if (!u) { const x = UEBUNG.find(x => !this.gezeigt.has(x.id)); if (!x || !frei) return; u = this.ub = {x, z: 0, s: "l", t: 0, warte: 0}; this.uebungMalen(); }
    if (u.warte > 0 && (u.warte -= dt) <= 0) { this.gezeigt.add(u.x.id); this.merke(); this.hT = 9; this.ub = null; this.uebungWeg(); return; }
    if (this.ubAn !== frei) { this.ubAn = frei; $("#uebung").hidden = !frei; if (!frei) return this.uebungZeig("", 0); } if (!frei || u.warte > 0) return;
    const h = this.gehalten, sprung = u.x.id === "ue-sprung";
    if (sprung) { u.t = h === "b" ? Math.min(u.x.takt, u.t + dt) : Math.max(0, u.t - dt * 4); return this.uebungZeig("b", this.f.boden ? u.t / u.x.takt : 0); }
    // Wer schon drüben ist, bekommt dort den Ring. Sonst wechselt die Anzeige nach einer Sekunde
    if (h === "l" || h === "r") { if (h !== u.s && u.vor !== h) { u.s = h; u.t = 0; } if (h === u.s) u.t += dt; u.vor = h; }
    if (u.t > u.x.takt) { u.s = u.s === "l" ? "r" : "l"; u.t = 0; } this.uebungZeig(u.s, u.t / u.x.takt);
  },
  uebungZeig(s, v) { for (const k of ["l", "r"]) { const e = this["el" + k] ??= $(k === "l" ? "#links" : "#rechts"), an = s === k || s === "b"; if (e._z !== an) e.classList.toggle("zeig", e._z = an); if (an) e.style.setProperty("--v", v.toFixed(3)); } },
  uebungWeg() { $("#uebung").hidden = true; this.ubAn = false; this.uebungZeig("", 0); },
  uebungMalen() { const u = this.ub; $("#uebung").innerHTML = `<b>${u.x.t}</b><span>${u.x.u}</span><p>${Array.from({length: u.x.n}, (_, i) => `<i class="${i < u.z ? "an" : ""}"></i>`).join("")}</p>`; },
  // Ereignisse vom Fahrer: gute Schwünge und selbst abgesprungene Sprünge zählen
  uebungEreignis(m) {
    const u = this.ub; if (m.art === "ab") this.ubSprung = m.sprung; if (!u || u.warte > 0 || !this.ubAn) return; const s = u.x.id === "ue-sprung"; if (s ? !(m.art === "land" && this.ubSprung) : !(m.art === "kante" && m.gut > .25)) return; u.z++; this.uebungMalen(); if (u.z < u.x.n) return;
    u.warte = 1.4; this.uebungZeig("", 0); $("#uebung").innerHTML = `<b>${s ? "Sitzt" : "Guter Takt"}</b><span>${s ? "Die Spur gehört dir" : "Schwünge machen schneller, bis etwa 90 km/h"}</span><p>${"<i class=\"an\"></i>".repeat(u.x.n)}</p>`; this.ton.folge([72, 76, 79], .08, .12);
  }
};
