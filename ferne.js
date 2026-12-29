// Die Umgebung in echt: Stubaital mit Dörfern, Serles, Elfer, Habicht bis zur Nordkette. Zwei Ringe um das Spielgelände, gemalt aus Höhe, Luftbild und Waldhöhe
import {textur, klemm, PI, zufall} from "./gl.js";
import {dorfhaus, kirche} from "./modelle.js";
import {hoeher, UE} from "./gelaende.js";
export const NW = 1024, WX = -5632, WZ = -6656, WS = 16, FX = -30208, FZ = -31232, FS = 64;
// Kirchen: Fulpmes, Telfes, Mieders, Neustift [Ost, Süd, Drehung, Höhe]
export const KIRCHEN = [[4113, -977, .2, 1.05], [5189, -2461, .1, 1], [7149, -2313, .3, .95], [1293, 3182, .5, 1.15]];
// Bild und Zahlen laden
export async function ladeUmwelt(w, bild) {
  const [roh, d] = await Promise.all([fetch("daten/umwelt.bin").then(async r => { if (!r.ok) throw new Error("Umgebung " + r.status); return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }), bild("daten/umwelt.webp")]), l = new DataView(roh).getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(roh, 4, l))), m = NW * NW; let o = 4 + l;
  const les = t => { const hi = new Uint8Array(roh, o, m), lo = new Uint8Array(roh, o + m, m), q = new Int32Array(m), g = new Float32Array(m); o += 2 * m; for (let z = 0; z < NW; z++) for (let x = 0; x < NW; x++) { const i = z * NW + x; let v = hi[i] << 8 | lo[i]; if (i && v > 32767) v -= 65536; q[i] = v + (x ? q[i - 1] : z ? q[i - NW] : 0); g[i] = hoeher(q[i] / t); } return g; };
  w.nah = les(k.nah[3]); w.weit = les(k.fern[3]); const U = new DataView(roh, o), n = k.haus, H = w.dorf = []; for (let i = 0; i < n; i++) { const p = i * 4, q = n * 4 + i * 4; H.push([U.getUint16(p, true) / 4 + WX, U.getUint16(p + 2, true) / 4 + WZ, U.getUint8(q) / 4, U.getUint8(q + 1) / 4, U.getUint8(q + 2) / 8, U.getUint8(q + 3) * PI / 180]); }
  const W = w.uWald = new Uint8Array(2048 * 2048), F = w.uFels = new Uint8Array(1024 * 1024 * 2); for (let i = 0; i < W.length; i++) W[i] = d[i * 4]; for (let z = 0; z < 1024; z++) for (let x = 0; x < 1024; x++) { const a = (z * 1024 + x) * 2, b = ((2048 + z) * 2048 + x) * 4; F[a] = d[b]; F[a + 1] = d[b + 4096]; }
}
// Zug entlang der Sonne: weicher Bergschatten für jedes Raster in einem Durchgang
export function schattenzug(g, n, zell, s) {
  const o = new Uint8Array(n * n), H = new Float32Array(n * n), quer = Math.abs(s[0]) < Math.abs(s[2]), a = quer ? s[2] : s[0], b = (quer ? s[0] : s[2]) / Math.abs(a), st = s[1] / Math.abs(a) * zell, S = Math.sign(a), k = 1 / (zell * 1.1 + 4), at = (i, j) => quer ? i * n + j : j * n + i;
  for (let q = 0; q < n; q++) { const i = S > 0 ? n - 1 - q : q, I = i + S; for (let j = 0; j < n; j++) { const c = at(i, j), h = g[c]; let v = h; if (q) { const u = klemm(j + b, 0, n - 1.001), e = Math.floor(u), t = u - e; v = Math.max(h, H[at(I, e)] * (1 - t) + H[at(I, e + 1)] * t - st); } H[c] = v; o[c] = 255 * (1 - klemm((v - h) * k, 0, 1)); } }
  return o;
}
// Normale (rg) und Lage im Gelände (b: Mulden dunkler, Kuppen heller)
export function relief(g, n, zell) {
  const box = (a, r) => { const o = new Float32Array(n * n), t = new Float32Array(n * n), w = 1 / (2 * r + 1); for (const [A, B, p, q] of [[a, t, 1, n], [t, o, n, 1]]) for (let j = 0; j < n; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[j * q + klemm(i, 0, n - 1) * p]; for (let i = 0; i < n; i++) { B[j * q + i * p] = s * w; s += A[j * q + Math.min(n - 1, i + r + 1) * p] - A[j * q + Math.max(0, i - r) * p]; } } return o; }, r1 = Math.max(2, Math.round(70 / zell)), r2 = Math.max(4, Math.round(330 / zell)), A = box(g, r1), B = box(box(g, r2), r2), o = new Uint8Array(n * n * 4);
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { const k = z * n + x, x0 = Math.max(x - 1, 0), x1 = Math.min(x + 1, n - 1), z0 = Math.max(z - 1, 0) * n, z1 = Math.min(z + 1, n - 1) * n, a = (g[z * n + x0] - g[z * n + x1]) / ((x1 - x0) * zell), b = (g[z0 + x] - g[z1 + x]) / ((z1 - z0) / n * zell), l = 127 / Math.hypot(a, b, 1); o[k * 4] = 128 + a * l; o[k * 4 + 1] = 128 + b * l; o[k * 4 + 2] = 255 * klemm(.62 + (g[k] - A[k]) / 60 + (g[k] - B[k]) / 900, 0, 1); o[k * 4 + 3] = 255; }
  return o;
}
// Farbe der Landschaft: Schnee, Wald, gebänderter Kalkfels, geräumte Straßen. n bekommt kleine Formen dazu
export const LAND = `
uniform sampler2D uWald,uFels;
vec3 land(vec2 p,float y,inout vec3 n,float px,float maske,float wa,float mild,out float wald){
  /* Schwellen gelten für das echte Gelände, gezeichnet wird überhöht */ y=1000.+(y-1000.)/${UE};float ny=echtN(n.y);
  vec4 a=texture(uRausch,p/53.),b=texture(uRausch,p.yx/217.+.3),c=texture(uRausch,p/1013.+.6);vec2 u=(p-vec2(${WX}.,${WZ}.))/16384.,e=min(u,1.-u);float w,f,s;
  if(maske>.5&&min(e.x,e.y)>0.){w=texture(uWald,u).r;vec2 q=texture(uFels,u).rg;f=q.r;s=q.g;}
  else{w=(1.-smoothstep(1700.,1960.,y+(b.r-.5)*300.+(c.r-.5)*260.))*smoothstep(.50,.64,ny)*smoothstep(0.,.6,(1.-ny)*9.+(y-800.)/170.+(c.r-.5)*1.8);f=b.r*.5+c.r*.5;s=0.;}
  w=smoothstep(.22,.72,w+(a.r-.5)*.30)*wa;wald=w;float nah=1.-smoothstep(5.,19.,px),st=ny-mild+(b.r-.5)*.16+(a.r-.5)*.12*nah,fe=(1.-smoothstep(.655,.735,st))*(1.-w);
  float ba=y/15.+b.r*2.4+a.r*1.5+c.r*4.,si=mix(.36,smoothstep(.42,.80,abs(fract(ba)-.5)*2.+(st-.60)*1.7),nah);fe*=1.-si*.82;
  vec3 schnee=vec3(.935,.95,.975)*mix(.965,1.,c.r),fc=mix(vec3(.25,.235,.25),vec3(.53,.49,.465),clamp(f*.95+(b.r-.5)*.5-.02,0.,1.));
  vec4 k=texture(uRausch,p/27.+.4);float kr=k.r*.62+a.r*.38;vec3 wc=mix(vec3(.070,.125,.115),vec3(.185,.265,.225),smoothstep(.30,.74,kr));wc=mix(wc,vec3(.66,.73,.80),(smoothstep(.52,.80,kr)*.42+.05)*smoothstep(950.,1750.,y+(b.r-.5)*300.));
  vec3 o=mix(schnee,fc,fe);o=mix(o,vec3(.47,.48,.52),s*.62*(1.-w));o=mix(o,wc,w*.96);
  vec2 dn=(a.gb-.5)*(fe*1.15*nah+.10)+(b.gb-.5)*(fe*.9+.24*(1.-w))+(c.gb-.5)*.16+(k.gb-.5)*w*1.5*(1.-smoothstep(4.,13.,px));n=normalize(vec3(n.x+dn.x,n.y,n.z+dn.y));
  return o;}
`;
export const ringe = GEMEIN => ({
  ring: [`layout(location=0) in vec3 aP;uniform vec4 uK,uRing;uniform mat4 uVP;uniform highp sampler2D uRH;out vec3 vP;
float hh(ivec2 i){return texelFetch(uRH,clamp(i,ivec2(0),ivec2(${NW - 1})),0).r;}
void main(){vec2 p=uK.xy+aP.xy*uK.z,q=clamp((p-uRing.xy)/uRing.z-.5,vec2(0.),vec2(${NW - 2}.99));ivec2 i=ivec2(q);vec2 t=q-vec2(i);float h=mix(mix(hh(i),hh(i+ivec2(1,0)),t.x),mix(hh(i+ivec2(0,1)),hh(i+ivec2(1,1)),t.x),t.y)-aP.z*uK.z*3.-uRing.w;vP=vec3(p.x,h,p.y);gl_Position=uVP*vec4(vP,1.);}`,
  `in vec3 vP;out vec4 o;uniform sampler2D uRN,uRS,uRausch;uniform vec4 uRing,uInnen;${GEMEIN}${LAND}
void main(){vec2 p=vP.xz,i=abs(p-uInnen.xy);if(max(i.x,i.y)<uInnen.z)discard;float px=max(length(dFdx(p)),length(dFdy(p)));vec2 u=(p-uRing.xy)/(uRing.z*${NW}.);vec4 t=texture(uRN,u);vec2 q=(t.rg*255.-128.)/127.;vec3 n=vec3(q.x,sqrt(max(.02,1.-dot(q,q))),q.y);float s=texture(uRS,u).r,w;
  vec3 c=land(p,vP.y,n,px,uInnen.w,1.,uInnen.w>.5?0.:-.05,w);n=normalize(vec3(n.x*1.25,n.y,n.z*1.25));vec3 L=licht(c,n,s,.10)*mix(.74,1.07,t.b);
  o=vec4(dunst(L,vP),1.);}`],
  // Häuser im Tal: ein Modell je Art, gestreckt und gedreht
  dorf: [`layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aI;layout(location=4) in vec4 aJ;uniform mat4 uVP;out vec3 vP,vN;out vec4 vC;
void main(){float c=cos(aJ.z),s=sin(aJ.z);vec3 m=vec3(aJ.x,aI.w,aJ.y),q=aP*m,n=aN.xyz/m;q=vec3(q.x*c-q.z*s,q.y,q.x*s+q.z*c);n=normalize(vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c));vP=aI.xyz+q;vN=n;vC=aC;float t=aJ.w;if(aC.a>.7&&aC.a<.9)vC.rgb*=mix(vec3(1.),t<.33?vec3(1.,.93,.80):t<.66?vec3(.97,.90,.84):vec3(.90,.92,.95),1.);if(aC.a<.6)vC.a=fract(t*17.+aP.x*3.7+aP.y*5.1)<.62?.5:.65;gl_Position=uVP*vec4(vP,1.);}`,
  `in vec3 vP,vN;in vec4 vC;out vec4 o;uniform float uLampe;${GEMEIN}void main(){vec3 n=normalize(vN),c=licht(vC.rgb*.96,n,schatten(vP,n),.12);float fern=smoothstep(500.,2600.,length(vP-uAuge)),na=uLampe*uLampe*uLampe*uLampe;if(vC.a<.6)c=mix(c,vec3(1.25,.86,.42),uLampe);else c+=vec3(.95,.60,.26)*na*fern*step(n.y,.5)*.75;o=vec4(dunst(c,vP),1.);if(vC.a<.6||n.y<.5)o.rgb+=vec3(.50,.31,.12)*na*fern;}`]
});
export class Ferne {
  constructor(b) {
    this.b = b; const gl = b.gl, w = b.welt; this.R = [[w.nah, WX, WZ, WS, [512, 512, 4076, 1], 1.5], [w.weit, FX, FZ, FS, [2560, 1536, 8140, 0], 12]].map(([g, x, z, s, innen, ab]) => ({g, x, z, s, innen, ab, tH: textur(gl, NW, NW, gl.R32F, gl.RED, gl.FLOAT, g, {lin: false}), tN: textur(gl, NW, NW, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, relief(g, NW, s), {mip: true}), grenzen: this.grenzen(g)}));
    this.tW = textur(gl, 2048, 2048, gl.R8, gl.RED, gl.UNSIGNED_BYTE, w.uWald, {mip: true}); this.tF = textur(gl, 1024, 1024, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, w.uFels, {mip: true}); w.uWald = w.uFels = null; this.dorfBauen();
  }
  grenzen(g) { const n0 = NW / 64, L = [[], []]; let lo = new Float32Array(n0 * n0).fill(1e9), hi = new Float32Array(n0 * n0).fill(-1e9); for (let z = 0; z < NW; z++) for (let x = 0; x < NW; x++) { const h = g[z * NW + x]; for (const [a, b] of [[x >> 6, z >> 6], [Math.max(0, x - 1) >> 6, Math.max(0, z - 1) >> 6]]) { const k = b * n0 + a; if (h < lo[k]) lo[k] = h; if (h > hi[k]) hi[k] = h; } } L[0].push(lo); L[1].push(hi); for (let s = n0 / 2; s >= 1; s /= 2) { const a = new Float32Array(s * s), b = new Float32Array(s * s); for (let z = 0; z < s; z++) for (let x = 0; x < s; x++) { const i = z * 4 * s + x * 2, q = [i, i + 1, i + 2 * s, i + 2 * s + 1]; a[z * s + x] = Math.min(...q.map(k => lo[k])); b[z * s + x] = Math.max(...q.map(k => hi[k])); } lo = a; hi = b; L[0].push(a); L[1].push(b); } return L; }
  licht(s) { const gl = this.b.gl; for (const r of this.R) { if (r.tS) gl.deleteTexture(r.tS); r.tS = textur(gl, NW, NW, gl.R8, gl.RED, gl.UNSIGNED_BYTE, schattenzug(r.g, NW, r.s, s)); } }
  kacheln(r, E, auge, fak) { const O = [], n = (s, i, j) => { const g = 64 * r.s << s, q = 16 >> s, x = r.x + i * g, z = r.z + j * g, lo = r.grenzen[0][s][j * q + i] - 40, hi = r.grenzen[1][s][j * q + i] + 20, I = r.innen; if (Math.max(Math.abs(x - I[0]), Math.abs(x + g - I[0])) < I[2] && Math.max(Math.abs(z - I[1]), Math.abs(z + g - I[1])) < I[2]) return; if (!this.b.sicht(E, x, lo, z, x + g, hi, z + g)) return; const dx = Math.max(x - auge[0], 0, auge[0] - x - g), dz = Math.max(z - auge[2], 0, auge[2] - z - g), d = Math.hypot(dx, dz); if (s === 0 || d > g * fak) { O.push([x, z, g / 64, d]); return; } for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) n(s - 1, i * 2 + b, j * 2 + a); }; n(4, 0, 0); return O.sort((a, b) => a[3] - b[3]); }
  zeichne(G, E, auge, karte) { const b = this.b, gl = b.gl; let n = 0; this.R.forEach((r, i) => { const L = this.kacheln(r, E, auge, b.sparen ? .55 : b.grob ? .7 : 1.1); n += L.length; if (L.length) b.boden(b.P.ring.an({...G, uRH: r.tH, uRN: r.tN, uRS: r.tS, uRausch: b.tRa, uWald: this.tW, uFels: this.tF, uRing: [r.x, r.z, r.s, r.ab], uInnen: r.innen, uKarte: 0}), L); }); void karte; void gl; return n; }
  dorfBauen() {
    const b = this.b, gl = b.gl, w = b.welt, r = zufall(9), Z = new Map(), dazu = (art, x, z, y, h, bb, t, dr) => { const k = art + "," + (x >> 10) + "," + (z >> 10); let c = Z.get(k); if (!c) Z.set(k, c = {art, x: (x >> 10) * 1024 + 512, z: (z >> 10) * 1024 + 512, lo: 1e9, hi: -1e9, l: []}); c.l.push([x, y, z, h, bb, t, dr, r()]); c.lo = Math.min(c.lo, y); c.hi = Math.max(c.hi, y + h * 2); };
    for (const [x, z, bb, t, h, dr] of w.dorf) { if (KIRCHEN.some(k => Math.hypot(k[0] - x, k[1] - z) < 24)) continue; dazu(bb * t > 420 ? 1 : 0, x, z, Math.min(w.hoehe(x, z), w.hoehe(x + bb * .3, z), w.hoehe(x - bb * .3, z), w.hoehe(x, z + t * .4)) - .3, h, bb, t, dr); }
    for (const [x, z, dr, g] of KIRCHEN) dazu(2, x, z, w.hoehe(x, z) - .5, g, g, g, dr); w.dorf = null;
    const M = [dorfhaus(0), dorfhaus(1), kirche()].map(m => { const {n, b: d} = m.packen(); return {n, vbo: b.puffer(d)}; }); this.zellen = [...Z.values()].map(c => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const m = M[c.art]; gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); b.puffer(new Float32Array(c.l.flat())); for (const i of [3, 4]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 3) * 16); gl.vertexAttribDivisor(i, 1); } return {...c, l: null, v, n: m.n, zahl: c.l.length}; }); gl.bindVertexArray(null);
  }
  dorfZeichnen(G, E, auge, lampe) { const b = this.b, gl = b.gl, weit = b.sparen ? 4200 : b.grob ? 6500 : 9500; b.P.dorf.an({...G, uLampe: lampe}); gl.disable(gl.CULL_FACE); for (const c of this.zellen) { const d = Math.hypot(c.x - auge[0], c.z - auge[2]); if (d > weit || !b.sicht(E, c.x - 540, c.lo - 4, c.z - 540, c.x + 540, c.hi + 30, c.z + 540)) continue; gl.bindVertexArray(c.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, c.n, c.zahl); } }
}
