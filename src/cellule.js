// Le salon en 3D : un mur de séance d'identification, des gradins, et les joueurs en prisonniers.
import { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, ShaderMaterial, WebGLRenderTarget, DepthTexture, NearestFilter, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, BoxGeometry, CanvasTexture, NoColorSpace, GLSL3, Vector2, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { brut, vertModele, vertPlan, fragTrait, eul, brasVersOs } from './diable.js';
import * as G from './gonfle.js';
import { ambiance } from './club/decors.js';

// [éclairé, ombre] : peau (remplacée), veste, maillot, pantalon, bottes
const ZONES = [['#b9a084', '#6e5646'], ['#e2691d', '#97360f'], ['#eeddb8', '#94705a'], ['#cd5818', '#7d2a0d'], ['#2b1d1a', '#120a09']];
const LARGE = 0.46, MARCHE = 0.56, FOND = 0.5; // place d'un joueur, hauteur et profondeur d'une marche

const fragPrisonnier = /* glsl */ `
precision highp float;
in vec2 vUv; in vec3 vN; in vec3 vRepos; in vec3 vNRepos; in vec3 vVue;
uniform sampler2D zones, tete, nom; uniform vec3 clair[5], ombre[5], peau, poil, lumiere, braise; uniform float gris, sang, vise; uniform vec3 contre;
out vec4 sortie;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
void main(){
  int z = clamp(int(floor(texture(zones, vUv).r * 255.0 / 25.0)), 0, 4);
  float l = dot(normalize(vN), lumiere), x = abs(vRepos.x); bool eclaire = l > (z == 0 ? (x > 0.3 || vRepos.y < 0.55 ? -0.5 : -0.12) : 0.08);
  vec3 c = eclaire ? clair[z] : ombre[z], nuit = vec3(0.60, 0.50, 0.54);
  // La photo : menton, bouche, yeux et sommet du crâne tombent sur ceux du modèle (voir REPERES dans portrait.js).
  float t = (vRepos.y - 0.684) / 0.316, s = t < 0.405 ? t * 1.235 : 0.5 + (t - 0.405) * 0.84;
  vec2 f = vec2(0.5 + vRepos.x / 0.1215 * 0.33, 0.94 - 0.88 * s); vec3 ph = texture(tete, vec2(f.x, 1.0 - f.y)).rgb;
  if (z == 0) {
    vec3 q = peau;
    if (vRepos.y > 0.69 && x < 0.15) {
      float w = (b(vRepos.xy * 90.0 + vRepos.z * 70.0) - 0.5) * 0.02;
      bool oreille = x > 0.119 && vRepos.y < 0.89;
      if (!oreille && (vRepos.y + w > 0.945 || (vRepos.z + w < 0.0 && vRepos.y + w > 0.775))) q = poil;
      float o = length((f - 0.5) / vec2(0.34, 0.44));
      float m = (1.0 - smoothstep(0.86, 0.97, o + w * 2.0)) * smoothstep(0.02, 0.22, vNRepos.z) * step(0.0, vRepos.z);
      q = mix(q, ph, m);
    } else if (x < 0.1 && vRepos.y < 0.69) eclaire = false; // ombre du menton
    c = eclaire ? q : q * nuit;
  }
  if (z == 1) {
    if (x < 0.0021 && vRepos.z > 0.0 && vRepos.y < 0.605) c = vec3(0.07, 0.031, 0.024);
    vec2 e = vec2(vRepos.x / 0.206 + 0.5, (vRepos.y - 0.458) / 0.134); vec4 d = texture(nom, e);
    if (vRepos.z > 0.0 && vNRepos.z > 0.1 && e.x > 0.0 && e.x < 1.0 && e.y > 0.0 && e.y < 1.0) c = mix(c, eclaire ? d.rgb : d.rgb * vec3(0.8, 0.7, 0.7), step(0.5, d.a));
  }
  if (1.0 - max(0.0, dot(normalize(vN), normalize(vVue))) > (z == 0 ? 0.74 : 0.6) && dot(normalize(vN), braise) > 0.35) c = z == 4 ? contre * 0.7 : contre;
  // blessé : du sang partout sauf sur le visage ; mort : il perd ses couleurs ; visé : il s'allume
  if (vRepos.y < 0.69 && b(vRepos.xy * 13.0 + vRepos.z * 9.0 + 3.0) * 0.7 + b(vRepos.xy * 41.0 + 7.0) * 0.3 > 1.0 - sang * 0.62) c = eclaire ? vec3(0.74, 0.05, 0.06) : vec3(0.42, 0.02, 0.04);
  c = mix(c, vec3(dot(c, vec3(0.35, 0.5, 0.15))) * vec3(0.62, 0.66, 0.72), gris); c = mix(c, min(vec3(1.0), c * 1.25 + vec3(0.12, 0.07, 0.0)), vise);
  sortie = vec4(c, float(z + 4) / 16.0);
}`;
const fragDecor = /* glsl */ `
precision highp float; in vec3 vP; in vec3 vN; in vec2 vUv;
uniform sampler2D mur; uniform float genre, milieu; uniform vec4 ombres[12]; out vec4 sortie;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
void main(){
  vec2 p = genre < 0.5 ? vP.xy : abs(vN.y) > 0.5 ? vP.xz : vP.xy + 7.0;
  float lavis = b(p * 3.0) * 0.5 + b(p * 8.0 + 4.0) * 0.3 + b(p * 34.0) * 0.2; vec3 c;
  if (genre < 0.5) { // le mur, éclairé par un projecteur
    c = vec3(0.36, 0.085, 0.07) * (0.72 + 0.5 * lavis); vec4 d = texture(mur, vec2(vP.x / 4.0 + 0.5, vP.y / 4.0)); c = mix(c, d.rgb, d.a * (0.5 + 0.35 * lavis));
    float r = length((vP.xy - vec2(0.0, milieu)) / vec2(1.25, 1.35)) + (lavis - 0.5) * 0.16; c *= r < 0.72 ? 1.25 : r < 0.98 ? 0.92 : 0.5;
  } else if (abs(vN.y) > 0.5) { // dessus : damier
    vec2 q = floor(vP.xz / 0.25 + 100.0 + (b(p * 5.0) - 0.5) * 0.08); c = mod(q.x + q.y, 2.0) < 0.5 ? vec3(0.50, 0.12, 0.09) : vec3(0.17, 0.055, 0.05); c *= 0.75 + 0.5 * lavis;
    for (int i = 0; i < 12; i++) if (abs(vP.y - ombres[i].y) < 0.1 && ombres[i].w > 0.0 && length((vP.xz - ombres[i].xz) / vec2(0.19, 0.12)) + (lavis - 0.5) * 0.2 < ombres[i].w) c *= 0.35;
  } else c = vec3(0.22, 0.06, 0.05) * (0.7 + 0.6 * lavis); // contremarches
  sortie = vec4(c, 0.1);
}`;
const vertDecor = `out vec3 vP; out vec3 vN; out vec2 vUv; void main(){ vUv = uv; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

// Attitudes, au repos. Même vocabulaire que poses.js.
const bras = (s, x, a) => ({ b: [s * x, -0.97, 0.04], a: a || [s * x * 0.5, -0.97, 0.22], m: a || [s * 0.03, -0.98, 0.16], p: [-s, 0, 0], clav: -0.12 });
const ATTITUDES = [
  { tete: [0.02, 0.06, 0.05], L: bras(1, 0.16), R: bras(-1, 0.16) },
  { tete: [0, -0.08, -0.07], L: bras(1, 0.16), R: { b: [-0.72, -0.66, -0.12], a: [0.7, -0.6, 0.4], m: [0.86, -0.3, 0.3], p: [0.3, 0.3, -0.9], clav: -0.05 } },
  { tete: [0.05, 0, 0.08], L: { b: [0.72, -0.66, -0.12], a: [-0.7, -0.6, 0.4], m: [-0.86, -0.3, 0.3], p: [-0.3, 0.3, -0.9], clav: -0.05 }, R: { b: [-0.72, -0.66, -0.12], a: [0.7, -0.6, 0.4], m: [0.86, -0.3, 0.3], p: [0.3, 0.3, -0.9], clav: -0.05 } },
  { tete: [-0.04, 0.1, -0.04], L: bras(1, 0.24), R: bras(-1, 0.12) },
];
const SALUT = { tete: [-0.06, 0, 0.1], L: bras(1, 0.2), R: { b: [-0.86, 0.3, 0.2], a: [-0.3, 0.95, 0.15], m: [-0.1, 1, 0.1], p: [0, 0, 1], clav: 0.2 } };
const poser = (p) => { const o = { head: eul(p.tete), neck: eul(p.tete.map((v) => v * 0.3)) }; brasVersOs('L', p.L, o); brasVersOs('R', p.R, o); return o; };
const COMPILE = ATTITUDES.map(poser), COUCOU = poser(SALUT);
// L'arrivée : il tombe du plafond et s'écrase sur ses pieds. [hauteur, écrasement]
const CHUTE = [[2.2, 1.15], [1.1, 1.2], [0.2, 1.15], [0, 0.72], [0.05, 1.12], [0, 0.95], [0, 1]];

const feuille = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return [c, c.getContext('2d')]; };
const texture = (c, mip = true) => { const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.magFilter = LinearFilter; t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.anisotropy = 4; return t; };
// Le pseudo, peint sur une bande de tissu cousue à la veste.
function etiquette(nom) {
  const [c, x] = feuille(768, 462); x.lineCap = x.lineJoin = 'round';
  x.fillStyle = C2.noir; x.fill(G.cadre(6, 60, 762, 402, 26, 7, 0)); x.fillStyle = C2.os; x.fill(G.cadre(24, 78, 744, 384, 18, 7, 0));
  let T = 250, m = G.mot(nom, 'texte', T); const large = m.l; const k = Math.min(1, 660 / large), ky = Math.max(k, Math.min(1, k * 2.1)); // un long pseudo s'étire en hauteur
  x.translate(384, 231 + T * ky * 0.35); x.scale(k, ky); for (const g of m.L) g.x -= large / 2; G.enchainer(x, m.L); return c;
}
const C2 = G.C;
function anonyme() {
  const [c, x] = feuille(384, 384); x.fillStyle = '#b9a084'; x.fillRect(0, 0, 384, 384);
  const m = G.mot('?', 'texte', 210); for (const g of m.L) { g.x += 192 - m.l / 2; g.y += 285; } G.enchainer(x, m.L); return c;
}
// Teintes moyennes de la photo, pour les oreilles, le cou, les mains et l'arrière du crâne.
function teintes(c) {
  const [p, x] = feuille(24, 24); x.drawImage(c, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data;
  const moyenne = (pts) => { const L = pts.map(([u, v]) => { const i = ((v * 24 | 0) * 24 + (u * 24 | 0)) * 4; return [d[i], d[i + 1], d[i + 2]]; }).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); return new Vector3(...L[L.length >> 1]).divideScalar(255); };
  return { peau: moyenne([[0.34, 0.62], [0.66, 0.62], [0.38, 0.68], [0.62, 0.68], [0.5, 0.4], [0.42, 0.62], [0.58, 0.62]]), poil: moyenne([[0.5, 0.12], [0.4, 0.14], [0.6, 0.14], [0.32, 0.2], [0.68, 0.2]]) };
}

export class Cellule {
  constructor(canvas, unite) {
    this.canvas = canvas; this.unite = unite; this.n = 0; this.gens = new Map();
    this.r = new WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'low-power' }); this.r.setPixelRatio(1);
    this.scene = new Scene(); this.cam = new PerspectiveCamera(22, 1, 1, 24);
    this.a = new WebGLRenderTarget(4, 4, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, depthTexture: new DepthTexture(4, 4) });
    this.u = { image: { value: this.a.texture }, prof: { value: this.a.depthTexture }, taille: { value: new Vector2() }, encre: { value: 0 }, fond: { value: 0.15 }, plans: { value: new Vector2(1, 24) }, trait: { value: brut(G.C.noir) } };
    this.sq = new Scene(); const q = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vertPlan, fragmentShader: fragTrait, uniforms: this.u, depthTest: false, depthWrite: false })); q.frustumCulled = false; this.sq.add(q); this.co = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    // décor
    const [m, x] = feuille(1024, 1024); x.lineCap = x.lineJoin = 'round';
    for (let i = 0; i <= 16; i++) { const y = 1024 - i * 64 - 6; x.strokeStyle = G.C.os; x.globalAlpha = i % 2 ? 0.5 : 1; x.lineWidth = i % 2 ? 2 : 5; x.beginPath(); x.moveTo(0, y + 1); x.bezierCurveTo(340, y - 4, 700, y + 4, 1024, y); x.stroke(); }
    this.um = { mur: { value: texture(m) }, ombres: { value: new Float32Array(48) }, milieu: { value: 0.8 } };
    const mat = (g) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vertDecor, fragmentShader: fragDecor, uniforms: { ...this.um, genre: { value: g } } });
    this.mur = new Mesh(new PlaneGeometry(14, 10), mat(0)); this.mur.position.y = 4; this.scene.add(this.mur);
    const bloc = mat(1); this.marches = [0, 1, 2].map((i) => { const b = new Mesh(new BoxGeometry(14, i ? MARCHE : 1, i ? FOND * (3 - i) + 4 : 12), bloc); this.scene.add(b); return b; });
    this.anonyme = anonyme();
  }
  async charger(url) {
    const g = await new GLTFLoader().loadAsync(url); this.modele = g.scene; let m; g.scene.traverse((o) => { if (o.isSkinnedMesh) m = o; });
    const t = this.zones = m.material.map; t.magFilter = t.minFilter = NearestFilter; t.generateMipmaps = false; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  }
  // Met la scène à jour d'après la liste { id, nom, dessin }.
  peupler(liste, garder = false) {
    if (!garder) for (const [id, p] of this.gens) if (!liste.some((j) => j.id === id)) { this.scene.remove(p.racine); p.mat.dispose(); p.mat.uniforms.tete.value.dispose(); p.mat.uniforms.nom.value.dispose(); this.gens.delete(id); }
    for (const j of liste) if (!this.gens.has(j.id)) this.gens.set(j.id, this.incarner(j));
    this.ordre = liste.map((j) => j.id); if (!garder) this.ranger();
  }
  incarner({ nom, dessin }) {
    const racine = clone(this.modele), os = {}; let mesh; racine.traverse((o) => { if (o.isSkinnedMesh) mesh = o; if (o.isBone) os[o.name] = o; });
    const c = dessin || this.anonyme, tons = dessin ? teintes(c) : { peau: brut('#b9a084'), poil: brut('#b9a084') };
    const mat = mesh.material = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vertModele, fragmentShader: fragPrisonnier, uniforms: {
      zones: { value: this.zones }, tete: { value: texture(c) }, nom: { value: texture(etiquette(nom)) }, peau: { value: tons.peau }, poil: { value: tons.poil }, clair: { value: ZONES.map((z) => brut(z[0])) }, ombre: { value: ZONES.map((z) => brut(z[1])) },
      lumiere: { value: new Vector3(-0.45, 0.4, 0.8).normalize() }, braise: { value: new Vector3(0.9, 0.1, -0.2).normalize() }, gris: { value: 0 }, sang: { value: 0 }, vise: { value: 0 }, contre: ambiance.contre } });
    mesh.frustumCulled = false; this.scene.add(racine); const g = this.numero = (this.numero ?? -1) + 1;
    return { racine, os, mat, base: COMPILE[g % COMPILE.length], g, age: 0, x: null, hanches: os.hips.position.clone(), torse: os.chest.position.clone() };
  }
  // Choisit le nombre de rangs qui laisse les joueurs les plus grands possibles.
  // (`joue` : le théâtre du club occupe la scène, la cellule ne touche à rien.)
  ranger() {
    const n = this.ordre?.length; if (!n || !this.l || this.joue) return; let mieux = null; const utile = this.h - this.haut - this.bas;
    for (let r = 1; r <= 3; r++) { const col = Math.ceil(n / r), k = Math.min(this.l / (Math.max(col, 1.6) * LARGE + 0.06), utile / (1.12 + (r - 1) * MARCHE)); if (!mieux || k > mieux.k * 1.02) mieux = { r, col, k }; }
    const { r, col, k } = mieux; this.rangs = r;
    this.ordre.forEach((id, i) => { const rang = Math.floor(i / col), la = Math.min(col, n - rang * col), p = this.gens.get(id); p.cx = ((i % col) - (la - 1) / 2) * LARGE; p.cy = rang * MARCHE; p.cz = -rang * FOND; if (p.x === null) { p.x = p.cx; p.y = p.cy; p.z = p.cz; } });
    this.marches.forEach((b, i) => { b.visible = i < r; b.position.set(0, i ? MARCHE * (i - 0.5) : -0.5, i ? -FOND * (i - 0.5) - (FOND * (3 - i) + 4) / 2 : 0); });
    this.mur.position.z = -FOND * (r - 0.5) - 0.12;
    const hauteur = this.h / k, dist = hauteur / 2 / Math.tan((this.cam.fov * Math.PI) / 360) + 0.15, bas = -0.06 - this.bas / k, c = bas + hauteur / 2;
    this.um.milieu.value = 0.6 + (r - 1) * MARCHE * 0.6; this.cible = { c, dist };
    if (!this.vue) this.vue = { ...this.cible };
  }
  // `haut` et `bas` : ce que l'interface recouvre, en pixels CSS.
  dimensionner(l, h, haut, bas) {
    Object.assign(this, { l, h, haut, bas }); const w = Math.max(8, Math.round(l / this.unite)), e = Math.max(8, Math.round(h / this.unite));
    this.r.setSize(w, e, false); this.canvas.style.width = l + 'px'; this.canvas.style.height = h + 'px'; this.a.setSize(w, e); this.u.taille.value.set(w, e); this.cam.aspect = w / e; this.vue = null; this.ranger();
  }
  image(fige = false) {
    if (!this.vue) return; const n = fige ? 0 : ++this.n, O = this.um.ombres.value; O.fill(0); let i = 0;
    for (const p of this.gens.values()) {
      if (fige) p.age = 99; const a = p.age++, [dy, s] = CHUTE[a] || [0, 1], salue = !fige && a >= CHUTE.length && a < CHUTE.length + 14, P = salue ? COUCOU : p.base, m = n + p.g * 5;
      for (const q of ['x', 'y', 'z']) p[q] += (p['c' + q] - p[q]) * (fige ? 1 : 0.55);
      p.racine.position.set(p.x, p.y + dy, p.z); p.racine.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
      for (const k in P) p.os[k]?.quaternion.copy(P[k]);
      p.os.head.quaternion.multiply(eul([0, [0, 0, 0.05, 0.08, 0.05, 0, -0.05, -0.07][(m >> 3) % 8], [0, 0.02, 0.04, 0.02][(m >> 2) % 4]]));
      const penche = [0, 0.018, 0.03, 0.018, 0, -0.018, -0.03, -0.018][(m >> 2) % 8]; p.os.hips.quaternion.copy(eul([0, 0, penche])); p.os.spine.quaternion.copy(eul([0, 0, -penche * 1.5]));
      p.os.thighL.quaternion.copy(eul([0, 0, -penche])); p.os.thighR.quaternion.copy(eul([0, 0, -penche]));
      p.os.chest.position.y = p.torse.y + [0, 1, 2, 2, 1, 0][(m >> 1) % 6] * 0.0028;
      if (salue) p.os.foreR.quaternion.multiply(eul([0, 0, [0.3, 0, -0.3, 0][(a >> 1) % 4]]));
      if (i < 8) O.set([p.x, p.y, p.z + 0.02, Math.max(0.3, 1 - dy * 0.4)], i++ * 4);
    }
    const v = this.vue; v.c += (this.cible.c - v.c) * (fige ? 1 : 0.5); v.dist += (this.cible.dist - v.dist) * (fige ? 1 : 0.5);
    this.cam.clearViewOffset(); this.cam.position.set(0, v.c + 0.35, v.dist); this.cam.lookAt(0, v.c, 0); this.cam.updateProjectionMatrix();
    this.rendre();
  }
  rendre() {
    this.u.encre.value = (this.n >> 1) % 5;
    this.r.setRenderTarget(this.a); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.r.render(this.sq, this.co);
  }
}
