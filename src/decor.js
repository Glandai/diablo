// Le décor : un damier rouge à l'aquarelle, des flammes encrées sur deux plans, braises et coulures.
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform vec2 taille; uniform float t, px, base, dessus;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return b(p) * 0.55 + b(p * 2.1 + 7.3) * 0.29 + b(p * 4.3 + 3.1) * 0.16; }

// Une nappe de flammes. Renvoie > 0 à l'intérieur, et plus on est au cœur plus c'est grand.
float feu(vec2 q, float haut, float ech, float vit, float g){
  q.x += (fbm(vec2(q.x * ech * 0.7 + g, q.y * ech * 0.9 - t * vit)) - 0.5) * 0.34 * smoothstep(0.0, 0.3, q.y);
  float langue = b(vec2(q.x * ech + g * 3.0, t * 0.35 + g)) * 0.75 + b(vec2(q.x * ech * 2.3 - g, q.y * 1.6 - t * vit * 0.8)) * 0.5;
  return haut * (0.28 + langue) - q.y;
}
void main(){
  vec2 c = gl_FragCoord.xy * px;                 // px CSS, origine en bas
  vec2 e = taille;
  float y = e.y - c.y;                           // depuis le haut
  // damier peint à la main : bords qui ondulent, pigment plus dense au contour des cases
  vec2 m = c + (vec2(fbm(c / 38.0), fbm(c / 38.0 + 19.0)) - 0.5) * 11.0;
  vec2 k = vec2(m.x - e.x * 0.5, e.y - m.y) / 78.0, fk = abs(fract(k) - 0.5);
  float dam = mod(floor(k.x) + floor(k.y), 2.0), bd = (0.5 - max(fk.x, fk.y)) * 78.0;
  vec3 col = mix(vec3(0.205, 0.048, 0.050), vec3(0.455, 0.092, 0.074), dam);
  col *= 1.0 - 0.42 * exp(-bd * 0.55) + 0.10 * smoothstep(3.0, 12.0, bd);

  // lavis : taches de pigment, avec le liseré sombre que laisse l'eau en séchant
  float w = fbm(c / 88.0 + fbm(c / 34.0) * 0.9), lis = abs(fract(w * 3.4) - 0.5);
  col *= 0.70 + 0.62 * smoothstep(0.25, 0.72, w);
  col *= 1.0 - 0.24 * smoothstep(0.075, 0.0, lis);
  float papier = b(c / 1.7) * 0.6 + b(c / 4.6) * 0.4;

  // lueur du brasier : un dégradé d'aquarelle, pas des paliers
  vec2 o = vec2((c.x - e.x * 0.5) / 290.0, (c.y - base - 70.0) / 390.0);
  float lu = exp(-dot(o, o) * 1.5) * (0.95 + 0.05 * b(vec2(t * 2.2, 1.0))) + (w - 0.5) * 0.26;
  lu = clamp(lu, 0.0, 1.0);
  col = col * (0.40 + 0.62 * lu) + vec3(0.13, 0.045, 0.010) * lu * lu;

  // flammes à l'encre et à l'aquarelle
  vec2 q = vec2((c.x - e.x * 0.5) / 400.0, (c.y - base) / 400.0);
  float bords = smoothstep(0.10, 0.52, abs(q.x)), plume = 0.5 + 1.0 * b(c / 26.0 - vec2(0.0, t * 1.4)), eau = fbm(c / 30.0 - vec2(0.0, t * 1.1)) - 0.5;
  float f1 = feu(q + vec2(0.13, 0.0), 0.40 + 0.36 * bords, 5.5, 0.95, 2.0);
  if (f1 > 0.0) {
    float v = f1 + eau * 0.10;
    col = mix(vec3(0.25, 0.035, 0.040), vec3(0.52, 0.085, 0.055), smoothstep(0.02, 0.30, v));
    col *= 1.0 - 0.22 * smoothstep(0.018, 0.0, abs(v - 0.13));
    if (f1 < 0.014 * plume) col = vec3(0.070, 0.028, 0.024);
  }
  float f2 = feu(q, 0.21 + 0.25 * bords, 8.0, 1.3, 5.0);
  if (f2 > 0.0) {
    float v = f2 + eau * 0.07;
    col = mix(vec3(0.70, 0.135, 0.060), vec3(0.87, 0.335, 0.085), smoothstep(0.05, 0.13, v));
    col = mix(col, vec3(0.90, 0.540, 0.170), smoothstep(0.18, 0.30, v));
    col *= 1.0 - 0.20 * smoothstep(0.012, 0.0, abs(v - 0.095)) - 0.16 * smoothstep(0.012, 0.0, abs(v - 0.21));
    if (f2 < 0.015 * plume) col = vec3(0.070, 0.028, 0.024);
  }
  // sous le pupitre, le feu couve : noir et rouge, pour que les boutons ressortent
  float bas = smoothstep(0.03, -0.15, q.y + (fbm(vec2(q.x * 6.0, t * 0.3)) - 0.5) * 0.12);
  col = mix(col, vec3(0.085, 0.032, 0.028), bas * 0.95);
  col *= 0.87 + 0.26 * papier;

  // braises
  for (int i = 0; i < 16; i++) {
    float n = float(i), v = 0.05 + 0.07 * h(vec2(n, 2.0)), a = fract(t * v + h(vec2(n, 5.0)));
    vec2 p = vec2(e.x * h(vec2(n, floor(t * v + h(vec2(n, 5.0))) + 9.0)) + sin(t * 1.3 + n * 2.0) * 12.0, base + a * (e.y - base) * 0.95);
    float r = (1.0 - a) * (1.4 + 2.2 * h(vec2(n, 8.0)));
    vec2 d = abs(c - p); if (max(d.x, d.y) < r || d.x + d.y < r * 1.35) col = a < 0.45 ? vec3(0.96, 0.70, 0.30) : vec3(0.86, 0.30, 0.10);
  }

  // coulures noires en haut
  float col1 = c.x / 25.0, id = floor(col1), fx = fract(col1) - 0.5;
  float lg = dessus + 16.0 + 64.0 * pow(h(vec2(id, 3.0)), 2.2) + 7.0 * b(vec2(c.x / 30.0, 2.0));
  float lar = 0.20 + 0.16 * h(vec2(id, 7.0));
  float raccord = dessus + 14.0 + 9.0 * b(vec2(c.x / 34.0, 4.0)) + 16.0 * exp(-pow(abs(abs(fx) - 0.5) * 5.0, 2.0)) * 0.3;
  float dedans = y < raccord ? 1.0 : 0.0;
  float dx = abs(fx) * 25.0, rr = lar * 25.0;
  if (y < lg && dx < rr) dedans = 1.0;
  if (length(vec2(dx, y - lg)) < rr) dedans = 1.0;
  if (dedans > 0.5) col = vec3(0.070, 0.028, 0.024) * (0.85 + 0.3 * papier);
  else if (length(vec2(dx, y - lg)) < rr + 2.0 || (y < lg && dx < rr + 2.0) || y < raccord + 2.0) col *= 0.45;

  // assombrit les bords
  vec2 u = c / e - 0.5; col *= 1.0 - 0.55 * smoothstep(0.30, 0.78, length(u * vec2(0.9, 1.0)));
  gl_FragColor = vec4(col, 1.0);
}`;

export class Decor {
  constructor(canvas, pixel) {
    this.canvas = canvas; this.pixel = pixel;
    const g = this.g = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (g) this.armer(); canvas.addEventListener('webglcontextrestored', () => this.armer());
  }
  // à refaire quand le téléphone a repris la mémoire graphique (mise en veille)
  armer() {
    const { g } = this, pr = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(pr, o); }
    g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(pr, 'p'), 2, g.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['taille', 't', 'px', 'base', 'dessus'].map((n) => [n, g.getUniformLocation(pr, n)]));
  }
  // base : hauteur (depuis le bas) d'où partent les flammes ; dessus : marge haute
  dimensionner(l, h, base, dessus = 0) {
    const w = Math.ceil(l / this.pixel), e = Math.ceil(h / this.pixel);
    if (this.canvas.width !== w || this.canvas.height !== e) { this.canvas.width = w; this.canvas.height = e; this.canvas.style.width = w * this.pixel + 'px'; this.canvas.style.height = e * this.pixel + 'px'; }
    Object.assign(this, { l: w * this.pixel, h: e * this.pixel, base, dessus });
  }
  image(t) {
    const { g, u } = this; if (!g || g.isContextLost()) return;
    g.viewport(0, 0, this.canvas.width, this.canvas.height);
    g.uniform2f(u.taille, this.l, this.h); g.uniform1f(u.t, t); g.uniform1f(u.px, this.pixel); g.uniform1f(u.base, this.base); g.uniform1f(u.dessus, this.dessus);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
