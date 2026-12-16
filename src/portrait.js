// Redessine une photo à l'encre et à l'aquarelle, dans la palette du jeu.
// Tout se passe sur le téléphone : l'image n'est envoyée nulle part.
export const COTE = 384;
// Ovale où se place la tête (fractions du carré). Le visage est donc toujours au même endroit.
// Les yeux tombent au milieu de l'ovale ; cellule.js s'en sert pour les poser sur ceux du prisonnier.
export const OVALE = { x: 0.5, y: 0.5, rx: 0.34, ry: 0.44 };

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
varying vec2 v; uniform sampler2D im; uniform float px, gain; uniform vec4 ovale;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 lire(vec2 p){ return texture2D(im, p).rgb; }
// Aplats : autour du point, les quarts les plus unis pèsent le plus (filtre de Kuwahara adouci).
void quart(vec2 p, vec2 s, inout vec3 somme, inout float poids){
  vec3 m = vec3(0.0), q = vec3(0.0);
  for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = lire(p + vec2(float(i), float(j)) * s * 1.5 * px); m += c; q += c * c; }
  m /= 16.0; q = q / 16.0 - m * m; float e = 1.0 / (0.004 + q.r + q.g + q.b); e *= e; e *= e; somme += m * e; poids += e;
}
float anneau(vec2 p, float r){ float s = 0.0; for (int i = 0; i < 10; i++) { float a = float(i) * 0.62832; s += lum(lire(p + vec2(cos(a), sin(a)) * r * px)); } return s / 10.0; }
vec3 rampe(float k){
  vec3 c = mix(vec3(0.085, 0.036, 0.031), vec3(0.265, 0.115, 0.088), smoothstep(0.0, 0.28, k));
  c = mix(c, vec3(0.540, 0.330, 0.240), smoothstep(0.24, 0.50, k));
  c = mix(c, vec3(0.830, 0.640, 0.480), smoothstep(0.46, 0.72, k));
  return mix(c, vec3(0.970, 0.895, 0.740), smoothstep(0.70, 0.96, k));
}
void main(){
  vec2 c = v / px;                                                    // en pixels
  vec2 p = v + (vec2(b(c / 14.0), b(c / 14.0 + 31.0)) - 0.5) * 2.6 * px; // la main tremble un peu
  vec3 u = vec3(0.0); float w = 0.0;
  quart(p, vec2(1, 1), u, w); quart(p, vec2(-1, 1), u, w); quart(p, vec2(1, -1), u, w); quart(p, vec2(-1, -1), u, w); u /= w;
  float l = clamp(pow(lum(u) * gain, 0.92), 0.0, 1.0);

  // cinq valeurs, au bord un peu irrégulier
  float n = l * 5.0 + (b(c / 11.0) - 0.5) * 0.22, k = (floor(n) + smoothstep(0.40, 0.60, fract(n))) / 5.0;
  vec3 teinte = clamp(u / max(lum(u), 0.05), 0.0, 2.2);
  vec3 col = rampe(k) * mix(vec3(1.0), teinte, 0.50);

  // hors de la tête, le décor vire au rouge sombre
  float o = length((v - ovale.xy) / ovale.zw) + (b(c / 20.0) - 0.5) * 0.10, hors = smoothstep(1.0, 1.035, o);
  col = mix(col, mix(vec3(0.120, 0.034, 0.032), vec3(0.500, 0.105, 0.075), k), hors * 0.92);

  // encre : là où l'image est plus sombre que son voisinage
  float g = (anneau(p, 1.2) - (anneau(p, 4.0) + anneau(p, 6.5)) * 0.5) * gain;
  float trait = 1.0 - smoothstep(-0.095, -0.050, g + (b(c / 9.0) - 0.5) * 0.030);
  col = mix(col, vec3(0.070, 0.031, 0.024), trait * (1.0 - hors * 0.55));

  // lavis et papier
  col *= 0.90 + 0.20 * (b(c / 34.0) * 0.6 + b(c / 1.6) * 0.4);
  gl_FragColor = vec4(col, 1.0);
}`;

export class Portrait {
  constructor() {
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = COTE;
    this.brut = document.createElement('canvas'); this.brut.width = this.brut.height = COTE; this.x = this.brut.getContext('2d');
    this.petit = document.createElement('canvas'); this.petit.width = this.petit.height = 8; this.y = this.petit.getContext('2d', { willReadFrequently: true });
    this.gain = 0; this.n = 0;
    const g = this.g = this.canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!g) { this.canvas = this.brut; return; } // sans WebGL : la photo telle quelle
    const pr = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(pr, o); }
    g.bindAttribLocation(pr, 0, 'p'); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    for (const [a, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, v);
    g.uniform1f(g.getUniformLocation(pr, 'px'), 1 / COTE); g.uniform4f(g.getUniformLocation(pr, 'ovale'), OVALE.x, 1 - OVALE.y, OVALE.rx, OVALE.ry); this.uGain = g.getUniformLocation(pr, 'gain');
  }
  // Recadre la source (vidéo ou image) en carré, puis la redessine. `haut` : 0 garde le haut, 0.5 le milieu.
  peindre(source, { miroir = false, haut = 0.5, zoom = 1, dx = 0, dy = 0, pose = false } = {}) {
    const l = source.videoWidth || source.naturalWidth || source.width, h = source.videoHeight || source.naturalHeight || source.height, c = Math.min(l, h) / zoom, { x, g } = this; if (!c) return this.canvas;
    x.fillStyle = '#2a1512'; x.fillRect(0, 0, COTE, COTE); x.save(); x.imageSmoothingQuality = 'high'; if (miroir) { x.translate(COTE, 0); x.scale(-1, 1); }
    const e = COTE / c; x.drawImage(source, ((c - l) / 2 + dx * c) * e, ((c - h) * haut + dy * c) * e, l * e, h * e); x.restore();
    if (!g) return this.canvas;
    // exposition : on vise la même lumière sur le visage, quelle que soit la pièce ou la peau
    if (pose || this.n++ % 6 === 0) {
      this.y.drawImage(this.brut, COTE * 0.28, COTE * 0.2, COTE * 0.44, COTE * 0.6, 0, 0, 8, 8); const d = this.y.getImageData(0, 0, 8, 8).data; let s = 0;
      for (let i = 0; i < d.length; i += 4) s += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      const vise = Math.max(0.75, Math.min(2.4, 0.54 / Math.max(0.05, s / 64 / 255))); this.gain = pose || !this.gain ? vise : this.gain + (vise - this.gain) * 0.4;
    }
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, this.brut); g.uniform1f(this.uGain, this.gain); g.viewport(0, 0, COTE, COTE); g.drawArrays(g.TRIANGLES, 0, 3);
    return this.canvas;
  }
  liberer() { this.g?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
