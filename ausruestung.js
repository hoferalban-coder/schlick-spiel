// Ski mit eigenen Fahreigenschaften, Kleidung, Aufträge und Kuhglocken. ab = so viele Sterne nötig, auftrag = Lohn für diesen Auftrag
// w: Faktoren zum Grundfahrgefühl. takt über 1 = kurzer Schwungtakt, wendig = wie schnell die Kante greift, verzeih = Landetoleranz, wechsel = fährt nach einer Rückwärtslandung rückwärts weiter
export const SKI = [
  {id: "tal", n: "Talboden", t: "Gutmütig. Dreht leicht und verzeiht viel, wird aber früher langsam.", ab: 0, f: [0x17202f, 0xf2c230], form: "leicht", w: {lenk: 1.05, eng: .95, halt: .95, tempo: .94, schub: 1.05, sprung: .95, verzeih: 1.2}},
  {id: "kurz", n: "Kurzschwung", t: "Slalomski. Schnelle kurze Schwünge, beißt sofort, unruhig bei hohem Tempo.", ab: 6, f: [0xf3f1ea, 0xd8303a], form: "slalom", w: {lenk: 1.22, eng: 1.35, halt: 1.3, tempo: .95, schub: 1.15, takt: 1.35, wendig: 1.3, verzeih: .95, pulver: .7, unruhe: 1}},
  {id: "riese", n: "Zwischenzeit", t: "Riesentorlauf. Runde schnelle Bögen, holt am meisten Tempo aus dem Schwung.", ab: 20, f: [0xff7a1e, 0x14213d], form: "riese", w: {lenk: .92, eng: 1.1, halt: 1.25, tempo: 1.06, schub: 1.1, takt: .95, pulver: .75}},
  {id: "gaudi", n: "Gaudi Twin", t: "Vorne und hinten aufgebogen. Verspielt, springt höher, fährt auch rückwärts weiter.", auftrag: "back", f: [0x8a3fc4, 0x54e0c0], form: "twin", w: {lenk: 1.04, halt: .88, tempo: .97, schub: .95, takt: 1.05, wendig: 1.1, dreh: 1.18, sprung: 1.22, flug: 1.06, verzeih: 1.05, wechsel: 1}},
  {id: "fall", n: "Falllinie", t: "Abfahrtsski. Lang und ruhig, höchstes Tempo, sehr träge.", auftrag: "t100", f: [0xd8262f, 0xf7f4ec], form: "abfahrt", w: {lenk: .78, eng: .85, halt: 1.2, tempo: 1.18, schub: .75, takt: .7, wendig: .75, dreh: .85, pulver: .55, verzeih: .9}},
  {id: "pulver", n: "Pulverzirbe", t: "Breit. Schwimmt im Tiefschnee, große weiche Bögen, dämpft Landungen.", auftrag: "klippe", f: [0x1f6b52, 0xf0dcae], form: "breit", w: {lenk: .92, halt: .95, tempo: 1.02, schub: .9, takt: .85, wendig: .88, pulver: 2.4, sprung: 1.06, flug: 1.05, verzeih: 1.15}},
  {id: "carbon", n: "Schwarzer Grat", t: "Kann alles gut, nichts am besten.", ab: 45, f: [0x101216, 0x2fb8ff], form: "alles", w: {tempo: 1.07, lenk: 1.1, eng: 1.15, halt: 1.15, schub: 1.05, wendig: 1.1, dreh: 1.08, sprung: 1.08, pulver: 1.4}},
  {id: "glocke", n: "Goldene Glocke", t: "Nur für alle, die jede Glocke gefunden haben.", auftrag: "g12", f: [0xe0a820, 0x4a2c12], form: "alles", w: {tempo: 1.1, lenk: 1.1, eng: 1.2, halt: 1.18, schub: 1.08, sprung: 1.18, dreh: 1.14, flug: 1.04, pulver: 1.9}}
];
export const KLEID = [
  {id: "morgen", n: "Morgenrunde", ab: 0, k: {j: 0xe8542a, j2: 0x1c2a4a, h: 0x223355, helm: 0xf6f3ea, helm2: 0xe8542a, s: 0x2f6fb0, s2: 0x24558a, tuch: 0xf2c230}},
  {id: "zirbe", n: "Zirbe", ab: 3, k: {j: 0x2f7a58, j2: 0xe9dcc0, h: 0x4a3b30, helm: 0x274c3c, helm2: 0xe9dcc0, s: 0x8a5a34, s2: 0x6c4527, tuch: 0xe0903a, glas: 0xf2c230}},
  {id: "eis", n: "Gletschereis", ab: 10, k: {j: 0xf4f7fb, j2: 0x5fc4e8, h: 0x2b6f98, helm: 0x5fc4e8, helm2: 0xf4f7fb, s: 0x1c3f5c, s2: 0x2b6f98, tuch: 0x1c3f5c, glas: 0x9b5cff}},
  {id: "wirt", n: "Hüttenwirt", auftrag: "stempel", k: {j: 0xc62f36, j2: 0xf5efe2, h: 0x5b4632, helm: 0x3e3028, helm2: 0xc62f36, s: 0x7a5a3a, s2: 0x5b4632, tuch: 0xf5efe2, glas: 0x54c08a}},
  {id: "retro", n: "Neon 88", ab: 22, k: {j: 0xff3f8e, j2: 0x35e0d0, h: 0x5a2fc0, helm: 0xffe13a, helm2: 0xff3f8e, s: 0x35e0d0, s2: 0xffe13a, tuch: 0xffe13a, glas: 0xff3f8e}},
  {id: "bully", n: "Pistenbully", auftrag: "heli", k: {j: 0xd62a1e, j2: 0x20242c, h: 0x20242c, helm: 0xd62a1e, helm2: 0x20242c, s: 0xffc21e, s2: 0x20242c, tuch: 0x20242c, glas: 0xffc21e}},
  {id: "nacht", n: "Nachtschicht", ab: 60, k: {j: 0x15181f, j2: 0x2fb8ff, h: 0x15181f, helm: 0x15181f, helm2: 0x2fb8ff, s: 0x262b36, s2: 0x2fb8ff, tuch: 0x2fb8ff, glas: 0x2fb8ff}},
  {id: "gold", n: "Goldjunge", auftrag: "gold8", k: {j: 0xe8b52c, j2: 0xfff2c8, h: 0x6a4410, helm: 0xe8b52c, helm2: 0x6a4410, s: 0x6a4410, s2: 0xe8b52c, tuch: 0xfff2c8, glas: 0xffd960}}
];
const heil = f => (a, d) => a === "land" ? f(d) : 0;
// Drei Aufträge sind immer offen. z liefert, um wie viel ein Ereignis zählt. hoechst = der beste Wert zählt, nicht die Summe
export const AUFTRAG = [
  {id: "t60", t: "Fahr 60 km/h", n: 60, hoechst: true, z: (a, d) => a === "tempo" ? d : 0},
  {id: "s360", t: "Lande einen 360", n: 1, z: heil(d => Math.abs(d.sp) >= 360 ? 1 : 0)},
  {id: "klaps", t: "Klatsch 2 Skifahrer ab", tipp: "Nah vorbeifahren und eine Seite doppelt tippen", n: 2, z: a => a === "klaps" ? 1 : 0},
  {id: "back", t: "Lande einen Backflip", tipp: "In der Luft beide Stöcke zurückziehen", n: 1, z: heil(d => d.fl < 0 ? 1 : 0)},
  {id: "zaun", t: "Rutsch 15 m auf einem Zaun", tipp: "Vom flachen Ende auf den Holzzaun fahren", n: 15, z: heil(d => d.zaun ? d.gleit : 0)},
  {id: "g2", t: "Finde 2 Kuhglocken", tipp: "Sie leuchten golden neben den Pisten", n: 2, stand: s => s.fs.glocken.size, z: a => a === "glocke" ? 1 : 0},
  {id: "w25", t: "Spring 25 m weit", n: 25, hoechst: true, z: heil(d => d.weit)},
  {id: "front", t: "Lande einen Frontflip", tipp: "In der Luft beide Stöcke nach vorne", n: 1, z: heil(d => d.fl > 0 ? 1 : 0)},
  {id: "stempel", t: "Hol 3 Hüttenstempel", n: 3, stand: s => s.fs.stempel.size, z: a => a === "stempel" ? 1 : 0},
  {id: "t100", t: "Fahr 100 km/h", n: 100, hoechst: true, z: (a, d) => a === "tempo" ? d : 0},
  {id: "klippe", t: "Spring 25 m in die Tiefe", tipp: "Die Klippensprünge stehen auf der Karte", n: 25, hoechst: true, z: heil(d => d.fall)},
  {id: "rodeo", t: "Lande einen Rodeo oder Flatspin", tipp: "In der Luft: einer zur Seite, der andere zurück. Oder einer hoch, einer runter", n: 1, z: heil(d => d.fl < 0 && d.schief ? 1 : 0)},
  {id: "heli", t: "Flieg zum Heliskiing", n: 1, z: a => a === "heli" ? 1 : 0},
  {id: "drei", t: "Drei Tricks in einem Sprung", tipp: "Zum Beispiel Backflip, Spin und Grab", n: 3, hoechst: true, z: heil(d => d.arten)},
  {id: "g6", t: "Finde 6 Kuhglocken", n: 6, stand: s => s.fs.glocken.size, z: a => a === "glocke" ? 1 : 0},
  {id: "p20", t: "Sammle 20.000 Trickpunkte", n: 20000, z: heil(d => d.name ? d.punkte : 0)},
  {id: "doppel", t: "Lande einen Doppelsalto", n: 1, z: heil(d => Math.abs(d.fl) >= 2 ? 1 : 0)},
  {id: "gold8", t: "Hol 8-mal Gold", n: 8, stand: s => s.fs.aufgaben.filter(a => s.fs.von(a) === 3).length, z: () => 0},
  {id: "t120", t: "Fahr 120 km/h", n: 120, hoechst: true, z: (a, d) => a === "tempo" ? d : 0},
  {id: "g12", t: "Finde alle Kuhglocken", n: 12, stand: s => s.fs.glocken.size, z: a => a === "glocke" ? 1 : 0}
];
export const GLOCKE = [[-72, -248], [526, -3], [-282, 574], [2847, -1003], [339, 379], [2227, -838], [-304, 404], [497, -733], [-13, 81], [-177, 1188], [1048, -528], [-757, 1000]];
export const lohn = id => SKI.find(x => x.auftrag === id) ?? KLEID.find(x => x.auftrag === id);
