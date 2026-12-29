// Kleine Grafikbasis: Rechnen mit Vektoren und Matrizen, Programme, Netze
export const PI = Math.PI, klemm = (x, a, b) => x < a ? a : x > b ? b : x, misch = (a, b, t) => a + (b - a) * t;
export const glatt = (a, b, x) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wink = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; };
export const zufall = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lang = a => Math.hypot(a[0], a[1], a[2]);
export const norm = a => { const l = lang(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// Matrizen spaltenweise
export const mal = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };
export const perspektive = (fy, as, n, f) => { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
export const ortho = (r, h, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]);
export const blick = (e, z, u = [0, 1, 0]) => { const f = norm(plus(z, e, -1)), s = norm(kreuz(f, u)), v = kreuz(s, f); return new Float32Array([s[0], v[0], -f[0], 0, s[1], v[1], -f[1], 0, s[2], v[2], -f[2], 0, -punkt(s, e), -punkt(v, e), punkt(f, e), 1]); };
// Lage aus drei Achsen (x links, y oben, z vorne) und Ort
export const lage = (x, y, z, p, s = 1) => new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1]);
export const punktM = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
export const richtM = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
// Quaternionen [x,y,z,w]
export const qmal = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qnorm = q => { const l = Math.hypot(...q) || 1; return q.map(x => x / l); }, qum = q => [-q[0], -q[1], -q[2], q[3]];
export const qachse = (a, w) => { const s = Math.sin(w / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(w / 2)]; };
export const qdreh = (q, v) => { const u = [q[0], q[1], q[2]], t = kreuz(u, v).map(x => 2 * x), c = kreuz(u, t); return [v[0] + q[3] * t[0] + c[0], v[1] + q[3] * t[1] + c[1], v[2] + q[3] * t[2] + c[2]]; };
export const qaus = (x, y, z) => { const t = x[0] + y[1] + z[2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; } return qnorm(q); };
// Aufrecht auf Fläche n, vorne in Richtung f
export const achsen = (n, f) => { const x = norm(kreuz(n, f)), z = kreuz(x, n); return [x, n, z]; };

export class Programm {
  constructor(gl, vs, fs, name = "") {
    this.gl = gl; const p = this.p = gl.createProgram(), kopf = "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;precision highp sampler2DShadow;\n";
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, kopf + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(name + ": " + gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    ["aP", "aN", "aC", "aI", "aJ"].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ": " + gl.getProgramInfoLog(p));
    this.u = {}; let e = 0; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; gl.useProgram(p);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace("[0]", ""), o = gl.getUniformLocation(p, a.name), tex = [gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.UNSIGNED_INT_SAMPLER_2D].includes(a.type); if (tex) { gl.uniform1i(o, e); this.u[k] = {o, tex: e++}; } else this.u[k] = {o, t: a.type}; }
  }
  an(werte) { this.gl.useProgram(this.p); return this.setze(werte); }
  setze(werte) {
    const gl = this.gl; for (const k in werte) { const u = this.u[k]; if (!u) continue; const w = werte[k]; if (u.tex !== undefined) { gl.activeTexture(gl.TEXTURE0 + u.tex); gl.bindTexture(gl.TEXTURE_2D, w); continue; }
      switch (u.t) { case gl.FLOAT: gl.uniform1f(u.o, w); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.o, w); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.o, w); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.o, w); break; case gl.INT: case gl.BOOL: gl.uniform1i(u.o, w); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.o, false, w); } }
    return this;
  }
}
export function textur(gl, b, h, innen, format, typ, daten = null, {lin = true, mip = false, wdh = false} = {}) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(b, h))) + 1 : 1, innen, b, h); if (daten) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, b, h, format, typ, daten);
  const f = lin ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : f); const w = wdh ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); if (mip && daten) gl.generateMipmap(gl.TEXTURE_2D); return t;
}

// Eckiges Netz: jede Fläche mit eigener Normale. Ecke = Ort (3 Zahlen), Normale (4 Byte), Farbe (4 Byte)
export class Bau {
  constructor() { this.v = []; this.m = null; this.f = [1, 1, 1, 1]; }
  farbe(h, a = 1) { this.f = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255, a]; return this; }
  dreieck(a, b, c, f = this.f) { if (this.m) { a = punktM(this.m, a); b = punktM(this.m, b); c = punktM(this.m, c); } const n = norm(kreuz(plus(b, a, -1), plus(c, a, -1))); for (const p of [a, b, c]) this.v.push([p, n, f]); return this; }
  viereck(a, b, c, d, f) { return this.dreieck(a, b, c, f).dreieck(a, c, d, f); }
  // Kasten von unten (Breite b, Tiefe t) nach oben verjüngt
  kasten(x, y, z, b, h, t, o = 1, ot = o, dach) { const u = [[-b / 2, -t / 2], [b / 2, -t / 2], [b / 2, t / 2], [-b / 2, t / 2]], U = u.map(p => [x + p[0], y, z + p[1]]), O = u.map(p => [x + p[0] * o, y + h, z + p[1] * ot]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.viereck(U[i], O[i], O[j], U[j]); } return this.viereck(O[0], O[3], O[2], O[1], dach).viereck(U[0], U[1], U[2], U[3]); }
  // Kegelstumpf zwischen zwei Punkten
  rohr(a, b, r0, r1, n = 6, deckel = true) { const d = norm(plus(b, a, -1)), s = norm(kreuz(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), t = kreuz(d, s), R = (p, r, i) => { const w = i / n * 2 * PI; return plus(plus(p, s, Math.cos(w) * r), t, Math.sin(w) * r); }; for (let i = 0; i < n; i++) { const A = R(a, r0, i), B = R(a, r0, i + 1), C = R(b, r1, i + 1), D = R(b, r1, i); if (r1 > .001) this.viereck(A, B, C, D); else this.dreieck(A, B, b); if (deckel && r1 > .001) this.dreieck(b, D, C); if (deckel) this.dreieck(a, B, A); } return this; }
  anhang(o, m) { for (const [p, n, f] of o.v) this.v.push([punktM(m, p), norm(richtM(m, n)), f]); return this; }
  packen() { const n = this.v.length, b = new ArrayBuffer(n * 20), F = new Float32Array(b), I = new Int8Array(b), U = new Uint8Array(b); this.v.forEach(([p, m, f], i) => { F.set(p, i * 5); for (let k = 0; k < 3; k++) I[i * 20 + 12 + k] = Math.round(m[k] * 127); for (let k = 0; k < 4; k++) U[i * 20 + 16 + k] = Math.round(klemm(f[k], 0, 1) * 255); }); return {n, b}; }
}
export function netz(gl, daten, n, dyn) { const o = {vao: gl.createVertexArray(), vbo: gl.createBuffer(), n}; gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER, o.vbo); gl.bufferData(gl.ARRAY_BUFFER, daten, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); ecken(gl); gl.bindVertexArray(null); return o; }
export function ecken(gl) { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); }

// Alles Bewegliche wird im Rechner umgerechnet und als ein Netz gezeichnet
export class Stapel {
  constructor(gl, max = 260000) { this.gl = gl; this.max = max; this.b = new ArrayBuffer(max * 20); this.F = new Float32Array(this.b); this.I = new Int8Array(this.b); this.U = new Uint32Array(this.b); this.netz = netz(gl, this.b, 0, true); this.n = 0; }
  leer() { this.n = 0; }
  // Teil: {n, F, I, U} aus teil(); farben: Ersatz für Farbplätze
  dazu(t, m, farbe) { if (this.n + t.n > this.max) return; let o = this.n * 5; const {F, I, U} = this, m0 = +m[0], m1 = +m[1], m2 = +m[2], m4 = +m[4], m5 = +m[5], m6 = +m[6], m8 = +m[8], m9 = +m[9], m10 = +m[10], m12 = +m[12], m13 = +m[13], m14 = +m[14], TF = t.F, TN = t.N, TU = t.U, s = 127 / (Math.sqrt(m0 * m0 + m1 * m1 + m2 * m2) || 1), s1 = 127 / (Math.sqrt(m4 * m4 + m5 * m5 + m6 * m6) || 1), s2 = 127 / (Math.sqrt(m8 * m8 + m9 * m9 + m10 * m10) || 1), fest = farbe !== undefined && farbe !== null, fa = fest ? farbe : 0;
    for (let i = 0; i < t.n; i++, o += 5) { const k = i * 5, x = TF[k], y = TF[k + 1], z = TF[k + 2], a = TN[i * 3] * s, b = TN[i * 3 + 1] * s1, c = TN[i * 3 + 2] * s2, q = o * 4 + 12; F[o] = m0 * x + m4 * y + m8 * z + m12; F[o + 1] = m1 * x + m5 * y + m9 * z + m13; F[o + 2] = m2 * x + m6 * y + m10 * z + m14; I[q] = m0 * a + m4 * b + m8 * c; I[q + 1] = m1 * a + m5 * b + m9 * c; I[q + 2] = m2 * a + m6 * b + m10 * c; U[o + 4] = fest ? fa : TU[k + 4]; } this.n += t.n; }
  hoch() { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.netz.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(this.b, 0, this.n * 20)); this.netz.n = this.n; }
}
export const teil = bau => { const {n, b} = bau.packen(), N = new Float32Array(n * 3); bau.v.forEach((v, i) => N.set(v[1], i * 3)); return {n, F: new Float32Array(b), U: new Uint32Array(b), N}; };
export const rgb = h => (h >> 16 & 255 | h & 0xff00 | (h & 255) << 16 | 0xff000000) >>> 0;
