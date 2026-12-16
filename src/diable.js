import {
  WebGLRenderer, Scene, PerspectiveCamera, ShaderMaterial, WebGLRenderTarget, NearestFilter, DepthTexture, Mesh,
  PlaneGeometry, LatheGeometry, SphereGeometry, Group, OrthographicCamera, LinearFilter, LinearMipmapLinearFilter, DataTexture, Vector2, Vector3, Color, Quaternion, Euler, Matrix4, NoColorSpace, GLSL3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { POSES, TRANSITION } from './poses.js';
import { visage, VISAGE } from './visage.js';

// Zones du modèle : [éclairé, ombre]
const ZONES = [
  ['#cb2f20', '#741318'], // peau
  ['#2a0d0e', '#150607'], // cheveux
  ['#221b1c', '#0f0a0a'], // costume
  ['#eeddb8', '#94705a'], // chemise
  ['#a30d1b', '#570611'], // cravate
  ['#5f1a1c', '#2b090f'], // cornes
  ['#b81c1a', '#640b15'], // queue
  ['#3a2e2c', '#1d1514'], // revers
  ['#151010', '#0a0606'], // chaussures
  ['#f3e6c6', '#b8956c'], // gants
];
const TRAIT = new Color('#120806');
export const brut = (h) => { const n = parseInt(h.slice(1), 16); return new Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

export const vertModele = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
out vec2 vUv; out vec3 vN; out vec3 vRepos; out vec3 vNRepos; out vec3 vVue;
void main(){
  vUv = uv; vRepos = position; vNRepos = normal;
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vN = mat3(modelMatrix) * objectNormal;
  vVue = cameraPosition - (modelMatrix * vec4(transformed, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
}`;
const fragModele = /* glsl */ `
precision highp float;
in vec2 vUv; in vec3 vN; in vec3 vRepos; in vec3 vNRepos;
uniform sampler2D zones, visage; uniform vec3 clair[10], ombre[10], lumiere, braise; in vec3 vVue; uniform vec4 cadre;
out vec4 sortie;
void main(){
  int z = int(floor(texture(zones, vUv).r * 255.0 / 25.0));
  z = clamp(z, 0, 8);
  float px = abs(vRepos.x); bool gant = z == 0 && px > 0.346; if (gant) z = 9;
  float l = dot(normalize(vN), lumiere);
  float seuil = z == 2 || z == 7 ? 0.22 : z == 9 ? -0.12 : 0.08;
  bool eclaire = l > seuil;
  if (z == 0 && vRepos.y < 0.672 && vRepos.y > 0.62 && vRepos.z < 0.13) eclaire = false; // ombre portée du menton
  vec3 c = eclaire ? clair[z] : ombre[z];
  if (z == 1 && l > 0.80) c = vec3(0.36, 0.06, 0.10); // reflet des cheveux
  // lu hors du test : sinon la carte graphique se trompe de finesse au bord du dessin
  vec2 f = vec2((vRepos.x - cadre.x) / cadre.z, (cadre.y - vRepos.y) / cadre.w); vec4 d = texture(visage, f);
  if (z == 0 && vNRepos.z > 0.12 && vRepos.z > (vRepos.y < 0.676 ? 0.135 : 0.1)) {
    if (f.x > 0.0 && f.x < 1.0 && f.y > 0.0 && f.y < 1.0) { c = mix(c, eclaire ? d.rgb : d.rgb * vec3(0.72, 0.62, 0.66), d.a); }
  }
  // contre-jour des flammes
  vec3 n = normalize(vN), v = normalize(vVue);
  float bord = 1.0 - max(0.0, dot(n, v));
  if (bord > (z == 0 ? 0.70 : 0.54) && dot(n, braise) > (z == 0 ? 0.42 : 0.30)) c = z == 2 || z == 7 || z == 8 || z == 1 ? vec3(0.78, 0.16, 0.07) : vec3(1.0, 0.47, 0.13);
  if (gant) {
    // ourlet du poignet, puis les trois coutures sur le dos de la main
    if (px < 0.3505 || (px > 0.359 && px < 0.3615)) c = vec3(0.07, 0.03, 0.025);
    float q = (vRepos.z - 0.058) / 0.0155, k = abs(q - floor(q + 0.5)) * 0.0155;
    if (vNRepos.y > 0.35 && px > 0.374 && px < 0.403 && abs(q) < 1.4 && k < 0.0019) c = vec3(0.07, 0.03, 0.025);
  }
  sortie = vec4(c, gant ? 0.7 : float(z + 1) / 16.0);
}`;
const fragObjet = /* glsl */ `
precision highp float;
in vec2 vUv; in vec3 vN; in vec3 vVue;
uniform vec3 clair, ombre, lumiere, braise; uniform float grille, eclat;
out vec4 sortie;
void main(){
  vec3 n = normalize(vN); float l = dot(n, lumiere);
  vec3 c = l > 0.12 ? clair : ombre;
  if (grille > 0.0) { vec2 g = fract(vUv * vec2(20.0, 12.0)); if (g.x < 0.3 || g.y < 0.3) c *= 0.5; }
  if (l > eclat) c = vec3(1.0, 0.95, 0.85);
  if (1.0 - max(0.0, dot(n, normalize(vVue))) > 0.5 && dot(n, braise) > 0.3) c = vec3(1.0, 0.47, 0.13);
  sortie = vec4(c, 0.9);
}`;
export const vertPlan = /* glsl */ `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// Traînée : les pixels vides recopient le personnage, ligne par ligne, avec une longueur au hasard.
const fragTrainee = /* glsl */ `
precision highp float; in vec2 vUv; uniform sampler2D image; uniform sampler2D prof; uniform vec2 taille; uniform float trainee, graine; out vec4 sortie;
float h(float x){ return fract(sin(x * 91.7 + graine) * 4375.5); }
void main(){
  ivec2 p = ivec2(vUv * taille);
  vec4 c = texelFetch(image, p, 0);
  if (c.a == 0.0 && trainee != 0.0) {
    float bande = floor(float(p.y) / 4.0);
    int n = int(abs(trainee) * (0.25 + 0.75 * h(bande)));
    int s = trainee > 0.0 ? 1 : -1;
    for (int k = 1; k <= 40; k++) { if (k > n) break; vec4 q = texelFetch(image, clamp(p + ivec2(k * s, 0), ivec2(0), ivec2(taille) - 1), 0); if (q.a > 0.0) { c = q; break; } }
  }
  sortie = c;
}`;
export const fragTrait = /* glsl */ `
precision highp float; in vec2 vUv; uniform sampler2D image, prof; uniform vec2 taille, plans; uniform vec3 trait; uniform float encre, fond; out vec4 sortie;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * plans.x * plans.y / (plans.y + plans.x - z * (plans.y - plans.x)); }
void main(){
  ivec2 p = ivec2(vUv * taille), m = ivec2(taille) - 1;
  vec4 c = texelFetch(image, p, 0);
  float d = lin(texelFetch(prof, p, 0).r);
  bool bord = false;
  // trait de plume : pleins et déliés, qui bougent un peu d'un dessin à l'autre
  float gras = 2.0 + 13.0 * smoothstep(0.25, 0.8, b(vec2(p) / 26.0 + encre * 7.3));
  for (int j = -3; j <= 3; j++) for (int i = -3; i <= 3; i++) {
    int r2 = i * i + j * j; if (r2 == 0 || float(r2) > gras) continue;
    ivec2 q = clamp(p + ivec2(i, j), ivec2(0), m);
    vec4 v = texelFetch(image, q, 0);
    if (c.a <= fond) { if (v.a > fond) bord = true; }
    else if (r2 <= 2 && v.a > 0.0 && d - lin(texelFetch(prof, q, 0).r) > 0.03) bord = true;
  }
  if (!bord && c.a > 0.66 && c.a < 0.74) for (int k = 0; k < 4; k++) {
    // plis entre les doigts des gants : un creux de profondeur
    ivec2 e = k == 0 ? ivec2(2, 0) : k == 1 ? ivec2(0, 2) : k == 2 ? ivec2(2, 2) : ivec2(2, -2);
    if (2.0 * d - lin(texelFetch(prof, clamp(p + e, ivec2(0), m), 0).r) - lin(texelFetch(prof, clamp(p - e, ivec2(0), m), 0).r) > 0.006) bord = true;
  }
  sortie = bord ? vec4(trait, 1.0) : c.a > 0.0 ? vec4(c.rgb, 1.0) : vec4(0.0);
}`;

const Q = () => new Quaternion(), V = (a) => new Vector3(...a).normalize();
export const eul = (a = [0, 0, 0]) => Q().setFromEuler(new Euler(a[0], a[1], a[2], 'YXZ'));
const glisse = (a, b, t) => {
  // slerp qui accepte t < 0 et t > 1, pour l'élan et le dépassement
  const d = a.clone().invert().multiply(b); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w);
  const ang = 2 * Math.acos(Math.min(1, d.w)), s = Math.sqrt(1 - d.w * d.w);
  if (s < 1e-4) return a.clone();
  return a.clone().multiply(Q().setFromAxisAngle(new Vector3(d.x / s, d.y / s, d.z / s), ang * t));
};

export function brasVersOs(c, d, out) {
  const s = c === 'L' ? 1 : -1, repos = new Vector3(s, 0, 0);
  const clav = eul([0, 0, s * (d.clav || 0)]);
  const b = V(d.b), a = V(d.a), m = V(d.m);
  const qb = Q().setFromUnitVectors(repos, b);
  const qa = Q().setFromUnitVectors(b, a).multiply(qb);
  // main : direction + paume (au repos, paume vers le bas)
  const pn = new Vector3(...d.p); pn.addScaledVector(m, -pn.dot(m)).normalize();
  const base = (x, y) => new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y));
  const qm = Q().setFromRotationMatrix(base(m, pn).multiply(base(repos, new Vector3(0, -1, 0)).invert()));
  out['clav' + c] = clav; out['arm' + c] = clav.clone().invert().multiply(qb);
  out['fore' + c] = qb.clone().invert().multiply(qa); out['hand' + c] = qa.clone().invert().multiply(qm);
  const plie = -s * (d.doigts ? 1 : 0), poing = d.doigts === 2 ? -s * 1.6 : 0;
  out['doigts' + c] = eul([0, 0, plie * 1.7]); out['bouts' + c] = eul([0, 0, plie * 1.4]); out['index' + c] = eul([0, 0, poing]);
}
const COMPILE = {};
for (const [k, p] of Object.entries(POSES)) {
  const o = { hips: eul(p.hips), spine: eul(p.spine), chest: eul(p.chest), neck: eul(p.head.map((v) => v * 0.35)), head: eul(p.head.map((v) => v * 0.75)) };
  o.thighL = o.hips.clone().invert(); o.thighR = o.hips.clone().invert();
  brasVersOs('L', p.L, o); brasVersOs('R', p.R, o);
  COMPILE[k] = o;
}

export class Diable {
  constructor(canvas, { unite = 2, cadrage = {} } = {}) {
    this.canvas = canvas; this.unite = unite; this.cadrage = { bas: 0.28, haut: 1.15, ...cadrage };
    this.r = new WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    this.r.setPixelRatio(1); this.r.setClearColor(0, 0); this.r.autoClear = true;
    this.scene = new Scene(); this.cam = new PerspectiveCamera(20, 1, 0.5, 12);
    this.n = 0; this.pose = 'accueil'; this.avant = 'accueil'; this.etape = -1; this.sens = 1; this.parle = false; this.cligne = 0;
    this.surChoc = null; this.entree = -1;
    this.tv = new DataTexture(new Uint8Array(VISAGE.w * VISAGE.h * 4), VISAGE.w, VISAGE.h);
    this.tv.magFilter = LinearFilter; this.tv.minFilter = LinearMipmapLinearFilter; this.tv.generateMipmaps = true; this.tv.premultiplyAlpha = false; this.tv.colorSpace = NoColorSpace;
    const opt = { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false };
    this.a = new WebGLRenderTarget(4, 4, { ...opt, depthTexture: new DepthTexture(4, 4) }); this.b = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false });
    this.taille = new Vector2();
    const u = { image: { value: null }, prof: { value: null }, taille: { value: this.taille }, trainee: { value: 0 }, graine: { value: 0 }, encre: { value: 0 }, fond: { value: 0 }, plans: { value: new Vector2(this.cam.near, this.cam.far) }, trait: { value: brut('#' + TRAIT.getHexString()) } };
    this.u = u;
    const plan = (f) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vertPlan, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    this.mt = plan(fragTrainee); this.mo = plan(fragTrait);
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.mt); this.quad.frustumCulled = false; this.sq = new Scene(); this.sq.add(this.quad); this.co = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  async charger(url) {
    const g = await new GLTFLoader().loadAsync(url);
    g.scene.traverse((o) => { if (o.isSkinnedMesh) this.mesh = o; });
    const t = this.mesh.material.map; t.magFilter = t.minFilter = NearestFilter; t.generateMipmaps = false; t.colorSpace = NoColorSpace; t.needsUpdate = true;
    this.mesh.material = new ShaderMaterial({
      glslVersion: GLSL3, vertexShader: vertModele, fragmentShader: fragModele,
      uniforms: { zones: { value: t }, visage: { value: this.tv }, clair: { value: ZONES.map((z) => brut(z[0])) }, ombre: { value: ZONES.map((z) => brut(z[1])) },
        lumiere: { value: new Vector3(-0.55, 0.28, 0.72).normalize() }, braise: { value: new Vector3(0.85, -0.25, -0.25).normalize() }, cadre: { value: [VISAGE.x0, VISAGE.y1, VISAGE.w * VISAGE.texel, VISAGE.h * VISAGE.texel] } },
    });
    this.mesh.frustumCulled = false;
    this.os = {}; for (const b of this.mesh.skeleton.bones) { this.os[b.name] = b; b.userData.p = b.position.clone(); }
    this.racine = g.scene; this.scene.add(g.scene); this.os.handL.add(this.micro());
  }
  // Micro de présentateur : manche, bague et boule grillagée, tenu dans le poing.
  micro() {
    const lum = this.mesh.material.uniforms, g = new Group();
    const piece = (geo, clair, ombre, grille = 0) => g.add(new Mesh(geo, new ShaderMaterial({ glslVersion: GLSL3, fragmentShader: fragObjet, vertexShader: `out vec2 vUv; out vec3 vN; out vec3 vVue; void main(){ vUv = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vVue = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      uniforms: { clair: { value: brut(clair) }, ombre: { value: brut(ombre) }, lumiere: lum.lumiere, braise: lum.braise, grille: { value: grille }, eclat: { value: grille ? 0.9 : 0.955 } } })));
    const tour = (pts) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 20);
    piece(tour([[0, -0.085], [0.0115, -0.083], [0.0125, -0.04], [0.0165, 0.05], [0.0165, 0.055]]), '#2a232c', '#0d0a0f');
    piece(tour([[0.0165, 0.05], [0.0235, 0.058], [0.0235, 0.067], [0.018, 0.072]]), '#f2a413', '#8a4a08');
    const boule = new SphereGeometry(0.032, 22, 16); boule.translate(0, 0.096, 0); piece(boule, '#c9bba6', '#6a5a5c', 1);
    for (const m of g.children) m.frustumCulled = false;
    g.rotation.x = Math.PI / 2; g.position.set(0.046, -0.029, 0.004); // l'axe du micro sort du côté du pouce
    return g;
  }
  dimensionner(l, h) {
    const w = Math.max(8, Math.floor(l / this.unite)), e = Math.max(8, Math.floor(h / this.unite));
    this.r.setSize(w, e, false); this.a.setSize(w, e); this.b.setSize(w, e); this.taille.set(w, e);
    // Le cadre s'élargit si besoin pour que les bras ouverts tiennent dans l'écran.
    const { haut } = this.cadrage, bas = Math.min(this.cadrage.bas, haut - (0.8 * e) / w), c = (bas + haut) / 2, d = (haut - bas) / 2 / Math.tan((this.cam.fov * Math.PI) / 360);
    this.cam.aspect = w / e; this.cam.position.set(0, c + 0.05, d + 0.1); this.cam.lookAt(0, c, 0.08); this.cam.updateProjectionMatrix();
  }
  changer(nom, vif = false) {
    if (nom === this.pose && this.etape < 0) return;
    this.avant = this.pose; this.pose = nom; this.etape = vif ? 1 : 0; this.sens = -this.sens;
  }
  entrer() { this.entree = 0; }
  get presse() { return this.etape >= 0 || this.entree >= 0; }
  // Une image de l'animation (appelée ~10 fois par seconde).
  image() {
    this.n++; const n = this.n; let f = { t: 1, s: 1 };
    if (this.etape >= 0) { f = TRANSITION[this.etape]; if (f.choc) this.surChoc?.(); if (++this.etape >= TRANSITION.length) this.etape = -1; }
    const montre = f.t < 0.4 ? this.avant : this.pose, P = POSES[montre];
    const A = COMPILE[this.avant], B = COMPILE[this.pose], O = this.os;
    const I = this.etape < 0 ? P.boucle(n) : {};
    for (const k in B) O[k].quaternion.copy(f.t === 1 ? B[k] : glisse(A[k], B[k], f.t));
    const plus = (k, e) => O[k].quaternion.multiply(eul(e));
    if (I.hips) { plus('hips', I.hips); plus('spine', I.hips.map((v) => -v * 1.4)); }
    if (I.head) plus('head', I.head);
    if (I.brasR) plus('armR', I.brasR);
    const souffle = [0, 1, 2, 2, 1, 0][(n >> 1) % 6] * 0.0035;
    O.chest.position.copy(O.chest.userData.p); O.chest.position.y += souffle;
    O.hips.position.copy(O.hips.userData.p); O.hips.position.y += I.y || 0;
    if (this.parle) plus('head', [[0.05, -0.02, 0.03, -0.04][n % 4], 0, 0]);
    // queue : dressée sur le côté, elle ondule
    O.tail0.quaternion.copy(eul([0.2, -0.8, 0.8])); O.tail0.scale.setScalar(1.25);
    for (let k = 1; k < 6; k++) O['tail' + k].quaternion.copy(eul([0, 0, 0.2 + Math.sin(n * 0.45 - k * 0.9) * 0.14]));
    for (const c of ['L', 'R']) O['hand' + c].scale.setScalar(P[c].taille || 1.15);
    O.head.scale.setScalar(0.96);
    if (this.entree >= 0) {
      // il surgit de derrière le pupitre
      const E = [[-0.95, 1], [-0.5, 1.15], [0.07, 1.12], [0, 0.9], [0, 1.03], [0, 1]][this.entree++];
      if (E) { this.racine.position.y = E[0]; f = { ...f, s: E[1] }; if (this.entree === 3) this.surChoc?.(); } else this.entree = -1;
    }
    const large = 1 / Math.sqrt(f.s); this.racine.scale.set(large, f.s, large);
    this.racine.rotation.y = (f.tour || 0) * this.sens;
    // visage
    if (this.cligne > 0) this.cligne--; else if (n % 37 === 0 || n % 91 === 0) this.cligne = 1;
    const v = { ...P.visage, cligne: this.cligne > 0 || (f.trainee > 10) };
    if (this.parle) v.bouche = ['grande', 'petite', 'rictus', 'moue', 'petite'][(n * 3) % 5];
    const im = visage(v); if (im !== this.im) { this.im = im; this.tv.image.data = new Uint8Array(im.data.buffer); this.tv.needsUpdate = true; }
    this.rendre(((f.trainee || 0) * this.sens * 2) / this.unite);
  }
  rendre(trainee) {
    const { r, u } = this;
    r.setRenderTarget(this.a); r.render(this.scene, this.cam);
    u.trainee.value = trainee; u.graine.value = this.n; u.encre.value = (this.n >> 1) % 5; u.image.value = this.a.texture; u.prof.value = this.a.depthTexture;
    this.quad.material = this.mt; r.setRenderTarget(this.b); u.prof.value = null; r.render(this.sq, this.co);
    u.image.value = this.b.texture; u.prof.value = this.a.depthTexture; this.quad.material = this.mo; r.setRenderTarget(null); r.render(this.sq, this.co);
  }
}
