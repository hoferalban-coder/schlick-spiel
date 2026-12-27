// Netz zuerst, ohne Empfang die zuletzt geladene Fassung. Der Name muss mit "schlick-" beginnen: Die Wetter-App liegt auf derselben Adresse und räumt nur ihre eigenen Lager auf.
const LAGER = "schlick-5";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("schlick-") && x !== LAGER).map(x => caches.delete(x)))).then(() => self.clients.claim()).then(async () => {
  const c = await caches.open(LAGER), h = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) h.push(`daten/h${j}${i}.webp`);
  await Promise.allSettled(["./", "stil.css", "symbol.svg", "spiel.js", "gl.js", "welt.js", "bild.js", "ferne.js", "fahrer.js", "modelle.js", "aufgaben.js", "ton.js", "regler.js", "winter.js", "fortschritt.js", "figur.js", "ausruestung.js", "mission.js", "menue.js", "daten/schlick.bin", "daten/umwelt.bin", "daten/umwelt.webp", "daten/schlick-piste.webp", "daten/schlick-piste.json", "daten/schlick-wege.json", ...h].map(u => c.add(u)));
})));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(a => { if (a.ok) { const k = a.clone(); caches.open(LAGER).then(c => c.put(e.request, k)); } return a; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(a => a || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
