// Les décors du club et les accessoires, modelés en 3D avec des formes simples et peints par un seul shader.
import { ShaderMaterial, Mesh, Group, BufferAttribute, BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, LatheGeometry, TorusGeometry, TubeGeometry, ExtrudeGeometry, IcosahedronGeometry, ConeGeometry, Shape, CatmullRomCurve3, LineCurve3, CurvePath, Matrix4, Euler, Quaternion, Vector2, Vector3, Vector4, DoubleSide, GLSL3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LETTRES } from '../alphabet.js';
import { brut } from '../diable.js';
import { crasse } from './murs.js';

// Les matières. Au-dessus de 100 : le fond, que le trait d'encre ne cerne pas.
const UNI = 0, NEON = 3, CARREAU = 4, GRILLE = 5, PLANCHE = 6, ECRAN = 7, FACETTE = 8, BITUME = 9, DAMIER = 10, CRASSE = 12, BETON = 13, LEDS = 14, CAISSON = 15, FOND = 100;
const vert = /* glsl */ `in vec3 clair, ombre; in float genre; out vec3 vP; out vec3 vN; out vec3 vL; out vec3 vC; out vec3 vO; out vec2 vUv; flat out float vG; out vec3 vVue;
void main(){ mat4 M = modelMatrix; vUv = uv; vL = position; vC = clair; vO = ombre; vG = genre; vN = mat3(M) * normal; vec4 w = M * vec4(position, 1.0); vP = w.xyz; vVue = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const frag = /* glsl */ `precision highp float; in vec3 vP; in vec3 vN; in vec3 vL; in vec3 vC; in vec3 vO; in vec2 vUv; flat in float vG; in vec3 vVue;
uniform float t, jour, sombre, fete, basse; uniform vec4 ombres[16], mares[8], taches[8], lampe; uniform float trace; uniform sampler2D mur; out vec4 sortie;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
// les couleurs de la nuit : rose, vert acide, ultraviolet, cyan
vec3 teinte(float k){ k = fract(k); return k < 0.25 ? vec3(1.0, 0.16, 0.42) : k < 0.5 ? vec3(0.62, 0.92, 0.16) : k < 0.75 ? vec3(0.50, 0.22, 1.0) : vec3(0.12, 0.80, 0.78); }
// le mur de LED derrière les platines
vec3 leds(vec2 u){
  vec2 g = vec2(54.0, 26.0), q = (floor(u * g) + 0.5) / g, f = fract(u * g) - 0.5, c = (q - 0.5) * vec2(2.1, 1.0); float m = mod(floor(t / 3.5), 4.0), k = 0.0, n = floor(t / 3.5) * 0.31;
  if (m < 0.5) { float x = floor(q.x * 18.0), a = 0.18 + 0.72 * abs(sin(x * 1.7 + t * 5.0)) * (0.45 + 0.55 * basse); k = step(q.y, a); n += q.y * 0.5; }
  else if (m < 1.5) { float r = length(c), a = atan(c.y, c.x); k = step(0.5, fract(r * 4.0 - t * 1.3 + a / 6.2832)); n += r * 0.4; }
  else if (m < 2.5) { float r = length(c); k = step(r, 0.42 + 0.04 * basse); vec2 e = vec2(abs(c.x) - 0.15, c.y - 0.11); if (min(abs(e.x - e.y), abs(e.x + e.y)) < 0.03 && length(e) < 0.11) k = 0.0; if (abs(length(c - vec2(0.0, -0.02)) - 0.25) < 0.03 && c.y < -0.08) k = 0.0; n = 0.3; }
  else { k = step(0.5, fract((c.y + abs(c.x) * 0.8) * 3.0 - t * 1.6)); n += 0.2; }
  return (k > 0.5 ? teinte(n) * (0.8 + 0.3 * basse) : vec3(0.05, 0.03, 0.07)) * step(length(f), 0.46);
}
// une éclaboussure : des pointes, des gouttes autour, et des coulures vers le bas
float tache(vec2 q, float r, float l, float i){
  float a = atan(q.y, q.x), d = length(q), R = r * (0.42 + 0.8 * pow(b(vec2(a * 3.4 + i * 7.0, i * 3.1)), 1.7)); if (d < R) return 1.0;
  vec2 c = floor(q / 0.07), o = (c + 0.5 + (vec2(h(c + i), h(c.yx + i * 2.0)) - 0.5) * 0.6) * 0.07; if (d < r * 1.7 && h(c + i * 5.0) > 0.72 && length(q - o) < 0.026 * (1.7 - d / r)) return 1.0;
  float x = q.x / 0.05, k = h(vec2(floor(x), i * 3.0)); if (q.y < 0.0 && abs(q.x) < r * 0.6 && k > 0.45 && abs(fract(x) - 0.5) < 0.24 && -q.y < r * 0.4 + l * (k - 0.35) * 1.5) return 1.0; return 0.0;
}
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; bool plan = vG > 99.0; int g = int(vG + 0.5) - (plan ? 100 : 0);
  vec2 p = abs(n.y) > 0.6 ? vL.xz : abs(n.x) > 0.6 ? vL.zy : vL.xy; float l = dot(n, normalize(vec3(-0.45, 0.55, 0.72))), lavis = b(p * 3.0) * 0.5 + b(p * 9.0 + 4.0) * 0.3 + b(p * 34.0) * 0.2; bool lumineux = g == 3 || g == 7 || g == 14;
  vec3 c = l > 0.12 || plan ? vC : vO; float force = 0.0;
  if (g == 12) { vec2 q = p / vec2(0.34, 0.145); q.x += mod(floor(q.y), 2.0) * 0.5; vec2 f = fract(q + (b(p * 7.0) - 0.5) * 0.12); c = f.x < 0.055 || f.y < 0.11 ? vO : mix(vC, vO, step(0.8, h(floor(q))) * 0.4); if (h(floor(q) + 3.0) > 0.965) c = vO * 0.5; }
  if (g == 4) { vec2 f = fract(p / 0.17 + (b(p * 5.0) - 0.5) * 0.06); float k = h(floor(p / 0.17)); c = f.x < 0.07 || f.y < 0.07 ? vO : mix(c, vO, step(0.86, k) * 0.35); if (k > 0.94) c = vO * 0.6; }
  if (plan && n.z > 0.6 && (g == 12 || g == 4 || g == 6)) { // la crasse peinte
    vec2 u = vec2(vP.x / 6.4 + 0.5, vP.y / 3.2); if (u.x > 0.0 && u.x < 1.0 && u.y < 1.0) { vec4 d = texture(mur, u); c = mix(c, d.rgb * (0.72 + 0.4 * lavis), d.a * (g == 6 ? 0.8 : 0.92)); }
    c *= 1.0 - 0.5 * smoothstep(0.52, 0.8, b(vec2(p.x * 8.0, p.y * 0.6))) ; c *= mix(0.4, 1.0, smoothstep(0.0, 0.55, vP.y + (lavis - 0.5) * 0.5));
  }
  if (g == 3) { force = mod(floor(t * 12.0 + vC.g * 30.0), 41.0) < 2.0 ? 0.35 : 1.0; c = vC * force; }
  if (g == 5) { vec2 f = fract(p / 0.034); if (f.x < 0.4 && f.y < 0.4) c = vO * 0.6; }
  if (g == 6) { float y = p.y / 0.16, r = b(vec2(p.x * 2.0 + floor(y) * 7.0, p.y * 46.0)); if (!plan) c = fract(y) < 0.07 ? vO * 0.6 : mix(c, vO, step(0.62, r) * 0.45); else c *= fract(y) < 0.07 ? 0.5 : 1.0 - 0.3 * step(0.62, r); }
  if (g == 7) { float o = vC.r * 40.0, s = h(floor(vUv * vec2(46.0, 34.0)) + floor(t * 9.0) + o); c = vec3(0.16, 0.30, 0.25) * (0.7 + 0.5 * s); vec2 q = vUv - vec2(0.5 + 0.28 * sin(t * 0.8 + o), 0.40); if (length((q - vec2(0.0, 0.14)) * vec2(1.3, 1.0)) < 0.1 || (abs(q.x) < 0.1 && q.y < 0.06)) c = vec3(0.62, 0.78, 0.58); if (fract(vUv.y * 9.0 - t * 0.5) < 0.12) c *= 1.3; if (h(vec2(floor(t * 0.7), o)) > 0.86) c = vec3(0.7) * s; }
  if (g == 8) { vec2 q = floor(vUv * vec2(22.0, 13.0)); float k = h(q + floor(t * 4.0) * 0.13); c = k > 0.86 ? vec3(1.0, 0.95, 0.82) : k > 0.5 ? vC : k > 0.25 ? mix(vC, vO, 0.5) : vO; vec2 f = fract(vUv * vec2(22.0, 13.0)); if (f.x < 0.1 || f.y < 0.1) c = vO * 0.5; }
  if (g == 9 || g == 13) { // bitume et béton : des flaques, des traces, des trucs collés
    c = mix(vC, vO, step(0.55, lavis)); if (h(floor(p * 60.0)) > 0.97) c *= 1.3; vec2 q = floor(p / 0.21); vec2 o = (q + 0.5 + (vec2(h(q), h(q.yx + 4.0)) - 0.5) * 0.7) * 0.21; if (h(q + 9.0) > 0.72 && length((p - o) * vec2(1.0, 1.3)) < 0.018 + 0.016 * h(q + 2.0)) c = h(q + 5.0) > 0.5 ? vO * 0.55 : vC * 1.5;
    float fl = b(p * 1.25 + 3.0) + (lavis - 0.5) * 0.22; if (fl > 0.66) { c = vO * 0.42; float s = b(vec2(vP.x * 5.0 + sin(t * 1.3 + vP.z * 6.0) * 0.25, vP.z * 1.1)); if (s > 0.52 && jour < 0.5) c = mix(c, teinte(floor(vP.x * 1.2 + 4.0) * 0.25 + 0.05), 0.62); if (jour > 0.5 && s > 0.55) c = vec3(0.62, 0.40, 0.26); } else if (fl > 0.63) c *= 0.6;
  }
  if (g == 10) { vec2 q = floor(p / 0.36 + 60.0 + (b(p * 5.0) - 0.5) * 0.08); c = mod(q.x + q.y, 2.0) < 0.5 ? vC : vO; c *= 1.0 - 0.5 * step(0.64, b(p * 2.1 + 8.0)); }
  if (g == 14) c = leds(vUv);
  if (g == 15) { float u = fract(vP.x / 0.62); c = vL.y > 0.44 || u < 0.035 ? vC * 2.6 : mix(vC, vO, step(0.6, lavis)); if (vL.y < 0.44 && vL.y > 0.3 && abs(u - 0.5) < 0.07) c = vC * 2.0; if (h(floor(vP.xy * 9.0)) > 0.93 && u > 0.1) c = teinte(h(floor(vP.xy * 9.0) + 1.0)) * 0.55; }
  if (plan && !lumineux) c *= 0.72 + 0.55 * lavis;
  if (plan && fete > 0.5 && !lumineux) { // les projecteurs et la fumée
    if (abs(n.y) < 0.5) { for (int i = 0; i < 4; i++) { float s = float(i) - 1.5, a = sin(t * 1.1 + s * 2.1) * 0.6; vec2 q = vP.xy - vec2(s * 0.8, 3.0); if (abs(q.x / max(0.1, -q.y) - a) < 0.07 && q.y < 0.0) c += teinte(float(i) * 0.25 + 0.05) * 0.22 * (0.4 + 0.6 * basse); }
      float f = b(vP.xy * vec2(1.1, 1.9) + vec2(t * 0.16, t * 0.05)) * 0.65 + b(vP.xy * 3.4 - vec2(t * 0.22, 0.0)) * 0.35 - vP.y * 0.22; f = f > 0.56 ? 0.30 : f > 0.44 ? 0.16 : f > 0.34 ? 0.06 : 0.0; c = mix(c, teinte(floor(t * 0.4) * 0.25 + 0.05) * 0.75 + 0.1, f); }
    else { for (int i = 0; i < 4; i++) { float s = float(i); vec2 q = vP.xz - vec2(sin(t * 0.9 + s * 1.9) * 1.0, cos(t * 0.7 + s * 1.7) * 0.6); if (length(q) + (lavis - 0.5) * 0.1 < 0.26) c = mix(c, teinte(s * 0.25 + 0.05), 0.42 * (0.5 + 0.5 * basse)); } c = mix(c, teinte(floor(t * 0.4) * 0.25 + 0.05) * 0.5, smoothstep(-1.1, -2.4, vP.z) * 0.22); }
  }
  if (n.y > 0.6 && trace > 0.5) for (int i = 0; i < 16; i++) if (ombres[i].w > 0.0 && abs(vP.y - ombres[i].y) < 0.12 && length((vP.xz - ombres[i].xz) / vec2(0.22, 0.14)) + (lavis - 0.5) * 0.2 < ombres[i].w) c *= 0.34;
  if (!plan && !lumineux && 1.0 - max(0.0, dot(n, normalize(vVue))) > 0.62 && n.x > 0.35) c = mix(c, fete > 0.5 ? teinte(floor(t * 2.0) * 0.25 + 0.05) : vec3(1.0, 0.62, 0.25), 0.75);
  if (jour > 0.5 && g != 3) c *= vec3(1.18, 1.0, 0.84);
  if (trace > 0.5) {
    vec3 s = vec3(0.70, 0.045, 0.06), so = vec3(0.40, 0.015, 0.04);
    if (n.y > 0.6 && vP.y < 0.5) for (int i = 0; i < 8; i++) if (mares[i].z > 0.0) { vec2 q = vP.xz - mares[i].xy; float a = atan(q.y, q.x), d = length(q * vec2(1.0, 1.35)) * (0.82 + 0.5 * b(vec2(a * 2.2 + 9.0, float(i) * 3.0 + mares[i].x))); vec3 S = mares[i].w > 0.5 ? vec3(0.52, 0.66, 0.14) : s, O = mares[i].w > 0.5 ? vec3(0.27, 0.36, 0.08) : so; if (d < mares[i].z) c = d > mares[i].z - 0.035 ? O : b(vP.xz * vec2(7.0, 13.0) + float(i)) > 0.74 ? S * 1.1 + 0.28 : S; }
    if (n.z > 0.6) for (int i = 0; i < 8; i++) if (taches[i].z > 0.0 && tache(vP.xy - taches[i].xy, taches[i].z, taches[i].w, float(i) + 1.0) > 0.5) c = lavis > 0.56 ? so : s;
  }
  if (lampe.w > 0.5 && !lumineux) { // une lampe qui pend au-dessus de la table : un rond de lumière, le reste dans le noir
    float d = length(vP.xz - lampe.xy) / lampe.z + (lavis - 0.5) * 0.14 + (abs(n.y) < 0.5 ? max(0.0, vP.y - 0.5) * 0.5 : 0.0); c *= d < 1.0 ? 1.12 : d < 1.25 ? 0.66 : d < 1.7 ? 0.36 : 0.2; }
  if (trace > 0.5 && g != 3) c *= 1.0 - sombre;
  sortie = vec4(c, plan ? 0.1 : 0.2 + 0.05 * floor(fract(vG * 0.37 + vC.r * 3.0 + vC.g * 5.0) * 8.0));
}`;
const lum = { t: { value: 0 }, jour: { value: 0 }, sombre: { value: 0 }, fete: { value: 1 }, basse: { value: 0 }, contre: { value: new Vector3(1, 0.62, 0.25) }, lampe: { value: new Vector4(0, 0, 1, 0) }, ombres: { value: new Float32Array(64) }, mares: { value: new Float32Array(32) }, taches: { value: new Float32Array(32) } };
export const ambiance = lum;
const matiere = (trace, mur = null) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vert, fragmentShader: frag, side: DoubleSide, uniforms: { ...lum, trace: { value: trace }, mur: { value: mur } } });
let PIECE;

/* ---------- Pétrir ---------- */
const V = (x, y) => new Vector2(x, y), fonce = (c, k = 0.5) => { const v = brut(c).multiplyScalar(k); return '#' + [v.x, v.y, v.z].map((n) => Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16).padStart(2, '0')).join(''); };
// Une pièce : [géométrie, couleur, matière, position, rotation, couleur d'ombre]
function fondre(P, matiereDecor = null) {
  const L = P.map(([geo, clair, genre = UNI, pos = [0, 0, 0], rot = [0, 0, 0], ombre]) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), n = g.attributes.position.count, a = brut(clair), o = brut(ombre ?? fonce(clair)), A = new Float32Array(n * 3), O = new Float32Array(n * 3), K = new Float32Array(n).fill(genre);
    for (let i = 0; i < n; i++) { A.set([a.x, a.y, a.z], i * 3); O.set([o.x, o.y, o.z], i * 3); } for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(k)) g.deleteAttribute(k);
    g.setAttribute('clair', new BufferAttribute(A, 3)); g.setAttribute('ombre', new BufferAttribute(O, 3)); g.setAttribute('genre', new BufferAttribute(K, 1));
    return g.applyMatrix4(new Matrix4().compose(new Vector3(...pos), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(1, 1, 1)));
  });
  const m = new Mesh(mergeGeometries(L), matiereDecor ?? (PIECE ??= matiere(0))); m.frustumCulled = false; return m;
}
const boite = (l, h, p) => new BoxGeometry(l, h, p), tube = (a, b, h, s = 16, ouvert = false) => new CylinderGeometry(a, b, h, s, 1, ouvert), boule = (r) => new SphereGeometry(r, 16, 12), plan = (l, h) => new PlaneGeometry(l, h), tour = (pts, s = 14) => new LatheGeometry(pts.map(([x, y]) => V(x, y)), s);
const extrude = (pts, e) => { const s = new Shape(pts.map(([x, y]) => V(x, y))), g = new ExtrudeGeometry(s, { depth: e, bevelEnabled: false }); g.translate(0, 0, -e / 2); return g; };
// Des lettres en tube de néon, d'après l'alphabet tracé à la main.
function enseigne(mot, H, couleur, pos, gras = 0.5) {
  const k = H / 7, P = []; let l = 0; const lettres = [...mot].map((c) => { const g = LETTRES[c] ?? { l: 3, t: [] }, x = l; l += g.l + 1.6; return [g, x]; }); l -= 1.6;
  for (const [g, x] of lettres) for (const t of g.t) { const pts = t.map(([a, b]) => new Vector3((a + x - l / 2) * k, (7 - b) * k, 0)).filter((p, i, L) => !i || p.distanceTo(L[i - 1]) > 1e-4); if (pts.length < 2) continue; const c = new CurvePath(); for (let i = 1; i < pts.length; i++) c.add(new LineCurve3(pts[i - 1], pts[i])); const arrondi = pts.length > 2 && pts.length > 4 ? new CatmullRomCurve3(pts, false, 'catmullrom', 0.35) : c; P.push([new TubeGeometry(arrondi, pts.length * 5, gras * k, 6, false), couleur, NEON, pos]); for (const p of [pts[0], pts.at(-1)]) P.push([new SphereGeometry(gras * k, 6, 5), couleur, NEON, [p.x + pos[0], p.y + pos[1], pos[2]]]); }
  return P;
}
const hasard = (g) => () => ((g = (g * 16807) % 2147483647) / 2147483647);
const bouteille = (c, h = 1) => [tour([[0, 0], [0.034, 0.002], [0.036, 0.11 * h], [0.013, 0.15 * h], [0.013, 0.2 * h], [0, 0.2 * h]], 10), c];
const baffle = (x, y, z, k = 1) => [[boite(0.46 * k, 0.72 * k, 0.36 * k), '#3a2a34', UNI, [x, y + 0.36 * k, z]], [tube(0.16 * k, 0.16 * k, 0.03, 20), '#6b5560', GRILLE, [x, y + 0.24 * k, z + 0.185 * k], [Math.PI / 2, 0, 0]], [tube(0.09 * k, 0.09 * k, 0.03, 16), '#6b5560', GRILLE, [x, y + 0.56 * k, z + 0.185 * k], [Math.PI / 2, 0, 0]], [boule(0.05 * k), '#a98a5a', UNI, [x, y + 0.24 * k, z + 0.18 * k]]];

/* ---------- Les décors ---------- */
// Une personne mesure 1. Le mur du fond est à z = -2,4 ; sur un téléphone debout, on voit de x = -1 à x = 1.
const MUR = -2.4, salle = (mur, g, oMur, sol, gs, oSol) => [[plan(16, 7), mur, FOND + g, [0, 3.5, MUR], [0, 0, 0], oMur], [plan(16, 14), sol, FOND + gs, [0, 0, MUR + 7], [-Math.PI / 2, 0, 0], oSol]];
const tuyau = (pts, r, c) => [new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', 0.12), pts.length * 8, r, 7, false), c];
const cable = (a, b, creux, c = '#0c080c') => tuyau([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - creux, (a[2] + b[2]) / 2], b], 0.014, c);
const gobelet = (x, z, c = '#c8201a', couche = 0, y = 0) => [[tube(0.035, 0.026, 0.085, 10, true), c, UNI, [x, y + (couche ? 0.034 : 0.043), z], [couche ? Math.PI / 2 : 0, 0, couche]], [tube(0.03, 0.03, 0.006, 10), '#e8dcc0', UNI, [x, y + (couche ? 0.034 : 0.07), z], [couche ? Math.PI / 2 : 0, 0, couche]]];
// Ce qui traîne par terre au bout de trois heures de fête.
const ordures = (g, n, l = 2.6) => { const q = hasard(g), P = []; for (let i = 0; i < n; i++) { const x = (q() - 0.5) * 2 * l, z = -1.35 + q() * 2.3, k = q(), a = q() * 6; if (Math.abs(x) < 0.5 && z > -0.5) continue; if (k < 0.34) P.push(...gobelet(x, z, ['#c8201a', '#e8dcc0', '#8b46ff'][(q() * 3) | 0], q() < 0.7 ? a : 0)); else if (k < 0.52) P.push([...bouteille(['#3c6a3a', '#7a4a1c', '#2f5f66'][(q() * 3) | 0], 1.1), UNI, [x, 0.036, z], [Math.PI / 2, 0, a]]); else if (k < 0.78) P.push([tube(0.006, 0.006, 0.05, 5), '#e8dcc0', UNI, [x, 0.008, z], [Math.PI / 2, 0, a]], [tube(0.0065, 0.0065, 0.016, 5), '#c9762c', UNI, [x + 0.03 * Math.sin(a), 0.008, z - 0.03 * Math.cos(a)], [Math.PI / 2, 0, a]]); else if (k < 0.9) P.push([tube(0.011, 0.011, 0.16, 6), ['#a6e22e', '#ff2f7d', '#2fd0c8'][(q() * 3) | 0], NEON, [x, 0.014, z], [Math.PI / 2, 0, a]]); else P.push([new TorusGeometry(0.06, 0.016, 5, 12), '#e6a0b4', UNI, [x, 0.016, z], [Math.PI / 2, 0, a]]); } return P; };
const DECORS = {
  club() {
    const P = salle('#17111a', CRASSE, '#08060a', '#1b151c', BETON, '#0c090e'), T = '#3a3340', N = '#141016';
    // la scène, le mur de LED, les platines
    P.push([boite(5.4, 0.3, 0.9), '#1d161f', CAISSON, [0, 0.15, MUR + 0.46]], [boite(5.4, 0.03, 0.03), '#ff2f7d', NEON, [0, 0.285, MUR + 0.93]], [plan(1.62, 0.84), '#ff2f7d', FOND + LEDS, [0, 1.3, MUR + 0.1]], ...[[0, 0.86, 1.7, 0.05], [0, 1.74, 1.7, 0.05]].map(([x, y, l, h]) => [boite(l, h, 0.1), T, UNI, [x, y, MUR + 0.1]]), ...[-0.83, 0.83].map((x) => [boite(0.05, 0.92, 0.1), T, UNI, [x, 1.3, MUR + 0.1]]));
    P.push([boite(1.1, 0.4, 0.34), '#221a26', CAISSON, [0, 0.5, MUR + 0.62]], [boite(1.0, 0.03, 0.02), '#a6e22e', NEON, [0, 0.42, MUR + 0.8]], ...[-0.3, 0.3].flatMap((x) => [[tube(0.16, 0.16, 0.03, 20), '#0c080c', UNI, [x, 0.72, MUR + 0.6]], [tube(0.05, 0.05, 0.04, 12), '#c8201a', UNI, [x, 0.725, MUR + 0.6]]]), ...gobelet(0.02, MUR + 0.66, '#c8201a', 0, 0.7), ...enseigne('LE CLUB', 0.22, '#ff2f5a', [0, 1.95, MUR + 0.14], 0.5));
    // des murs d'enceintes
    for (const s of [-1, 1]) P.push(...baffle(s * 1.13, 0.3, MUR + 0.5, 1.05), ...baffle(s * 1.13, 1.06, MUR + 0.48, 0.9), ...baffle(s * 1.66, 0.3, MUR + 0.4, 1.1), ...baffle(s * 1.66, 1.1, MUR + 0.38, 1.0), ...baffle(s * 2.3, 0, MUR + 1.0, 1.35), ...baffle(s * 2.32, 0.97, MUR + 0.95, 1.1), [boite(0.2, 0.2, 0.02), '#e8dcc0', UNI, [s * 2.3, 0.2, MUR + 1.26], [0, 0, 0.2]]);
    // au plafond : le pont de lumière, les tuyaux, les câbles qui pendent
    for (const y of [2.5, 2.66]) P.push([boite(7, 0.025, 0.025), T, UNI, [0, y, -1.5]]); for (let x = -3.2; x < 3.2; x += 0.2) P.push([boite(0.02, 0.22, 0.02), T, UNI, [x, 2.58, -1.5], [0, 0, (Math.round(x * 5) % 2 ? 1 : -1) * 0.8]]);
    for (const x of [-1.5, -0.5, 0.5, 1.5]) P.push([boite(0.1, 0.14, 0.1), N, UNI, [x, 2.4, -1.5]], [tube(0.07, 0.05, 0.14, 10), N, UNI, [x, 2.28, -1.46], [0.4, 0, x * 0.3]], [tube(0.055, 0.055, 0.02, 10), ['#ff2f7d', '#a6e22e', '#8b46ff', '#2fd0c8'][Math.round(x + 1.5)], NEON, [x + x * 0.02, 2.21, -1.43], [0.4, 0, x * 0.3]]);
    P.push(tuyau([[-3.4, 2.2, MUR + 0.1], [-1.1, 2.22, MUR + 0.1], [-1.02, 2.1, MUR + 0.1], [-1.0, 0.3, MUR + 0.1]], 0.035, '#4a3a34'), tuyau([[3.4, 2.32, MUR + 0.1], [1.05, 2.3, MUR + 0.1], [0.97, 2.15, MUR + 0.1], [0.95, 0.3, MUR + 0.1]], 0.028, '#3c4440'), cable([-1.5, 2.35, -1.5], [-0.5, 2.35, -1.5], 0.16), cable([-0.5, 2.35, -1.5], [0.5, 2.35, -1.5], 0.24), cable([0.5, 2.35, -1.5], [1.5, 2.35, -1.5], 0.13), cable([0.6, 0.5, MUR + 0.8], [1.2, 0.35, MUR + 0.9], 0.1));
    return [...P, ...ordures(17, 46)];
  },
  bar() {
    const P = [...salle('#1c1316', PLANCHE, '#0b0709', '#26161c', DAMIER, '#0e090c'), ...enseigne('BAR', 0.28, '#ff2f7d', [0, 1.86, MUR + 0.14], 0.6)], q = hasard(91), T = ['#c8201a', '#f2b01e', '#2f8a80', '#8b46ff', '#d9601d', '#e8dcc0', '#6f9a22'];
    for (const y of [0.98, 1.36]) { P.push([boite(4.6, 0.03, 0.2), '#4a2c20', UNI, [0, y, MUR + 0.14]], [boite(4.6, 0.014, 0.014), '#8b46ff', NEON, [0, y - 0.02, MUR + 0.25]]); for (let x = -2.2; x < 2.2; x += 0.115) { const k = q(); if (k < 0.12) continue; P.push([...bouteille(T[(q() * 7) | 0], 0.8 + q() * 0.55), UNI, k < 0.2 ? [x, y + 0.05, MUR + 0.14] : [x, y + 0.018, MUR + 0.14], k < 0.2 ? [0, 0, 1.5] : [0, 0, (q() - 0.5) * 0.12]]); } }
    P.push([boite(4.8, 0.66, 0.4), '#2a1a1c', CAISSON, [0, 0.33, -1.62]], [boite(5, 0.06, 0.52), '#6a3a22', UNI, [0, 0.69, -1.62]], [tube(0.02, 0.02, 4.8, 8), '#8a6a2c', UNI, [0, 0.16, -1.36], [0, 0, Math.PI / 2]], ...gobelet(-0.42, -1.5, '#c8201a', 0, 0.72), ...gobelet(0.36, -1.46, '#8b46ff', 1.2, 0.72), [...bouteille('#3c6a3a', 1.1), UNI, [0.62, 0.72, -1.55]], [boite(0.2, 0.012, 0.1), '#e8dcc0', UNI, [-0.95, 0.726, -1.5], [0, 0.4, 0]]);
    for (const x of [-1.9, -0.78, 0.78, 1.9]) { const penche = x === 0.78 ? 0.16 : 0; P.push([tube(0.15, 0.13, 0.07), '#7c1216', UNI, [x, 0.46, -1.14], [0, 0, penche]], [tube(0.02, 0.02, 0.44, 8), '#8f8676', UNI, [x, 0.22, -1.14], [0, 0, penche * 0.6]], [tube(0.12, 0.14, 0.03), '#8f8676', UNI, [x, 0.015, -1.14]], [new ConeGeometry(0.17, 0.16, 14, 1, true), '#1c2a28', UNI, [x, 2.0, -1.5]], [boule(0.05), x === 1.9 ? '#3a2a20' : '#ffb23c', x === 1.9 ? UNI : NEON, [x, 1.93, -1.5]], [tube(0.008, 0.008, 1, 5), '#0c080a', UNI, [x, 2.55, -1.5]]); }
    return [...P, ...ordures(23, 34)];
  },
  chiottes() {
    const P = salle('#59634a', CARREAU, '#2c3426', '#3a4032', CARREAU, '#1d211a');
    for (let i = -3; i <= 3; i++) { const x = i * 0.82, ouvert = i === 0, casse = i === 1 ? 0.07 : 0; P.push([boite(0.07, 1.55, 0.7), '#3a2420', UNI, [x - 0.41, 0.9, MUR + 0.35]]); if (!ouvert) P.push([boite(0.72, 1.28, 0.04), i % 2 ? '#6a3322' : '#4c2c28', UNI, [x, 0.82 - casse, MUR + 0.68], [0, 0, casse]], [boule(0.03), '#8a6a2c', UNI, [x + 0.28, 0.8, MUR + 0.72]], [boite(0.16, 0.09, 0.01), ['#a6e22e', '#ff2f7d', '#e8dcc0'][(i + 3) % 3], UNI, [x - 0.1, 1.05, MUR + 0.705], [0, 0, i * 0.2]], [boite(0.1, 0.12, 0.01), ['#f2b01e', '#2fd0c8'][(i + 4) % 2], UNI, [x + 0.12, 0.66, MUR + 0.705], [0, 0, -i * 0.3]]); else P.push([boite(0.72, 1.28, 0.04), '#6a3322', UNI, [x - 0.36, 0.82, MUR + 1.0], [0, 1.45, 0]], ...trone([x + 0.02, 0, MUR + 0.42])); P.push([boite(0.82, 0.07, 0.06), '#2a1a18', UNI, [x, 1.65, MUR + 0.69]]); }
    P.push([boite(1.5, 0.05, 0.09), '#d8ffc0', NEON, [0.1, 2.12, MUR + 0.2], [0, 0, -0.1]], cable([0.8, 2.6, MUR + 0.2], [0.82, 2.06, MUR + 0.2], 0), ...enseigne('WC', 0.22, '#a6e22e', [0, 1.84, MUR + 0.1], 0.6), tuyau([[-3.4, 2.4, MUR + 0.12], [-0.5, 2.38, MUR + 0.12], [-0.42, 2.28, MUR + 0.12], [-0.42, 1.7, MUR + 0.12]], 0.04, '#5c4a34'), tuyau([[3.4, 2.5, MUR + 0.1], [0.4, 2.48, MUR + 0.1]], 0.03, '#4a5248'));
    const q = hasard(7); for (let i = 0; i < 14; i++) { const x = (q() - 0.5) * 2.4, z = -1.2 + q() * 1.9; if (Math.abs(x) < 0.45) continue; P.push(q() < 0.4 ? [tube(0.05, 0.05, 0.1, 12), '#e8dcc0', UNI, [x, 0.05, z], [Math.PI / 2, 0, q() * 5]] : [boite(0.11, 0.008, 0.1), '#d8ceb4', UNI, [x, 0.006, z], [0, q() * 5, 0]]); }
    return [...P, ...ordures(31, 16)];
  },
  cameras() {
    const P = salle('#211d26', CRASSE, '#100d13', '#1e181c', BETON, '#0f0c0f');
    for (let j = 0; j < 2; j++) for (let i = -3; i <= 3; i++) { const x = i * 0.62, y = 1.02 + j * 0.52; P.push([boite(0.56, 0.46, 0.34), '#332c36', UNI, [x, y, MUR + 0.2], [0, 0, ((i * 5 + j * 3) % 4 - 1.5) * 0.015]], [plan(0.46, 0.34), '#' + (40 + ((i + 4) * 23 + j * 57) % 190).toString(16).padStart(2, '0') + '8060', ECRAN, [x, y + 0.01, MUR + 0.375]]); if (i < 3) P.push(cable([x, y - 0.2, MUR + 0.4], [x + 0.62, y - 0.2, MUR + 0.4], 0.1)); }
    P.push([boite(4.4, 0.06, 0.6), '#4a2c20', UNI, [0, 0.62, MUR + 0.6]], [boite(4.2, 0.6, 0.4), '#2a1c1e', CAISSON, [0, 0.3, MUR + 0.55]], [boite(0.46, 0.03, 0.16), '#8f8676', GRILLE, [-0.2, 0.665, MUR + 0.74]], [tube(0.05, 0.045, 0.1, 12), '#c8201a', UNI, [0.42, 0.7, MUR + 0.74]], ...[0, 1, 2].map((i) => [boite(0.36, 0.035, 0.36), '#b98a52', UNI, [0.86 + i * 0.015, 0.67 + i * 0.036, MUR + 0.66], [0, i * 0.2, 0]]), [tube(0.06, 0.05, 0.02, 12), '#8f8676', UNI, [-0.72, 0.66, MUR + 0.74]], ...gobelet(-0.92, MUR + 0.7, '#e8dcc0', 0, 0.65), [boule(0.04), '#ff2a1e', NEON, [1.2, 1.9, MUR + 0.14]], ...enseigne('SECU', 0.18, '#ff2f5a', [0, 1.9, MUR + 0.1], 0.6)); return [...P, ...ordures(41, 18)];
  },
  // La roulette : une table ronde au tapis vert, dans une cave. La lampe est un accessoire : elle se balance.
  tripot() {
    const P = salle('#160e0e', CRASSE, '#070405', '#1c1310', PLANCHE, '#0b0706'), { r, rz, h } = TABLE, k = rz / r;
    P.push([tube(r, r, 0.04, 48).scale(1, 1, k), '#2f6a3a', UNI, [0, h - 0.02, 0], [0, 0, 0], '#173a20'], [tube(r + 0.05, r + 0.05, 0.05, 48, true).scale(1, 1, (rz + 0.05) / (r + 0.05)), '#4a2414', UNI, [0, h - 0.025, 0]], [new TorusGeometry(r + 0.03, 0.03, 6, 48).scale(1, (rz + 0.03) / (r + 0.03), 1), '#5c2c16', UNI, [0, h, 0], [Math.PI / 2, 0, 0]], ...[-0.4, 0.4].flatMap((z) => [[tube(0.06, 0.09, h - 0.04, 12), '#24140e', UNI, [0, (h - 0.04) / 2, z]], [tube(0.22, 0.26, 0.04, 20), '#24140e', UNI, [0, 0.02, z]]]));
    const q = hasard(53); for (let i = 0; i < 9; i++) P.push([...bouteille(['#3c6a3a', '#7a4a1c', '#2f5f66', '#5a1c1c'][(q() * 4) | 0], 0.9 + q() * 0.5), UNI, [-1.9 + q() * 3.8, 0, -2.2 + q() * 0.3], [0, 0, q() < 0.25 ? Math.PI / 2 : 0]]);
    P.push([boite(1.2, 0.8, 0.5), '#2a1a14', CAISSON, [-1.7, 0.4, -2.05]], [boite(0.9, 1.3, 0.5), '#2a1a14', CAISSON, [1.8, 0.65, -2.05]]);
    return [...P, ...ordures(41, 18)];
  },
  rue() {
    const P = salle('#221820', CRASSE, '#0d080c', '#2c2428', BITUME, '#1a1519'); P.push([boite(5, 0.03, 0.5), '#3a3340', GRILLE, [0, 2.46, MUR + 0.3]], ...[-1.1, 1.1].map((x) => [boite(0.03, 0.5, 0.03), '#3a3340', UNI, [x, 2.7, MUR + 0.5]]));
    P.push([plan(1.5, 2.0), '#150f14', FOND + CRASSE, [0, 1.0, MUR + 0.02], [0, 0, 0], '#080608'], [boite(1.66, 0.1, 0.3), '#3a3038', UNI, [0, 2.04, MUR + 0.1]], [boite(0.78, 1.16, 0.06), '#0c080a', UNI, [0, 0.58, MUR + 0.06]], ...[-0.18, 0.18].map((x) => [boite(0.34, 1.08, 0.04), '#5c1a1e', GRILLE, [x, 0.55, MUR + 0.1]]), ...[-0.05, 0.05].map((x) => [boite(0.02, 0.2, 0.04), '#c9a877', UNI, [x, 0.55, MUR + 0.14]]), [boite(1.0, 0.05, 0.4), '#7c1216', UNI, [0, 1.22, MUR + 0.24], [0.1, 0, 0.03]], ...enseigne('LE CLUB', 0.24, '#ff2f5a', [0, 1.5, MUR + 0.16], 0.55), [tube(0.05, 0.07, 0.07, 10), '#1c171c', UNI, [0.6, 1.3, MUR + 0.12]]);
    for (const s of [-1, 1]) for (const z of [0.55, 1.2]) P.push([tube(0.022, 0.022, 0.5, 8), '#8a6a2c', UNI, [s * 0.56, 0.25, MUR + z], [0, 0, s > 0 && z > 1 ? 0.3 : 0]], [boule(0.04), '#c99a34', UNI, [s * 0.56 - (s > 0 && z > 1 ? 0.07 : 0), 0.5, MUR + z]], [tube(0.09, 0.1, 0.03), '#8a6a2c', UNI, [s * 0.56, 0.015, MUR + z]]);
    const sac = (x, z, k) => [[new IcosahedronGeometry(0.2 * k, 1), '#17131a', UNI, [x, 0.15 * k, z], [0.3, x, 0]], [new ConeGeometry(0.06 * k, 0.12 * k, 7), '#17131a', UNI, [x, 0.37 * k, z]]];
    P.push([tube(0.03, 0.045, 2.5, 8), '#1c171c', UNI, [-1.6, 1.25, MUR + 0.7]], [boule(0.13), '#ffb84a', NEON, [-1.6, 2.52, MUR + 0.7]], ...poubelle([1.6, 0, MUR + 0.8]), ...sac(0.98, MUR + 0.55, 1), ...sac(1.16, MUR + 0.9, 0.8), ...sac(-1.02, MUR + 0.5, 1.1), ...sac(-1.28, MUR + 0.86, 0.9), ...sac(-0.84, MUR + 0.82, 0.65), [boite(0.3, 0.24, 0.26), '#8a6238', UNI, [1.3, 0.12, MUR + 1.3], [0, 0.5, 0]], [plan(0.42, 0.22), '#8a6238', UNI, [-1.3, 0.006, MUR + 1.5], [-Math.PI / 2, 0, 0.4]]); return [...P, ...ordures(53, 30)];
  },
};
export const TABLE = { r: 0.52, rz: 0.8, h: 0.42 }; // une table ovale, plus profonde que large : elle remplit un téléphone debout
const trone = ([x, y, z]) => [[tour([[0, 0], [0.1, 0], [0.085, 0.1], [0.12, 0.2], [0.17, 0.29], [0.175, 0.32], [0.13, 0.32], [0.1, 0.24], [0, 0.2]], 18), '#d9cda8', UNI, [x, y, z], [0, 0, 0], '#8a7a54'], [tube(0.125, 0.1, 0.02, 18), '#7a7a2c', UNI, [x, y + 0.265, z]], [boite(0.32, 0.3, 0.12), '#d9cda8', UNI, [x, y + 0.5, z - 0.2], [0, 0, 0], '#8a7a54'], [boite(0.34, 0.03, 0.14), '#7c1216', UNI, [x, y + 0.66, z - 0.2], [0, 0, 0.08]]];
const poubelle = ([x, y, z]) => [[boite(0.86, 0.56, 0.03), '#2f4c3a', UNI, [x, y + 0.36, z + 0.25]], [boite(0.86, 0.56, 0.03), '#26402f', UNI, [x, y + 0.36, z - 0.25]], [boite(0.03, 0.56, 0.5), '#2f4c3a', UNI, [x - 0.43, y + 0.36, z]], [boite(0.03, 0.56, 0.5), '#2f4c3a', UNI, [x + 0.43, y + 0.36, z]], [boite(0.84, 0.03, 0.5), '#1c2c22', UNI, [x, y + 0.1, z]], [boite(0.92, 0.06, 0.05), '#4c7058', UNI, [x, y + 0.63, z + 0.27]], [boite(0.26, 0.2, 0.01), '#a6e22e', UNI, [x - 0.18, y + 0.36, z + 0.27], [0, 0, 0.1]], [boite(0.16, 0.12, 0.01), '#ff2f7d', UNI, [x + 0.22, y + 0.28, z + 0.27], [0, 0, -0.2]], ...[-0.34, 0.34].map((d) => [tube(0.05, 0.05, 0.05, 10), '#120e12', UNI, [x + d, y + 0.05, z + 0.22], [0, 0, Math.PI / 2]])];

/* ---------- Les accessoires ---------- */
const coeur = (k, e) => { const s = new Shape(); s.moveTo(0, -0.5 * k); s.bezierCurveTo(-0.75 * k, 0, -0.5 * k, 0.6 * k, 0, 0.25 * k); s.bezierCurveTo(0.5 * k, 0.6 * k, 0.75 * k, 0, 0, -0.5 * k); const g = new ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); g.translate(0, 0, -e / 2); return g; };
const fan = (G, D) => { const c = '#1a131d', o = '#0c080e', bras = (L, s) => [new TubeGeometry(new CatmullRomCurve3(L.map(([x, y], i) => new Vector3(x, y, i * 0.03))), 10, 0.035, 6, false), c, UNI, [0, 0, 0], [0, 0, 0], o]; return [[tube(0.13, 0.1, 0.36, 10), c, UNI, [0, 0.48, 0], [0, 0, 0], o], [boule(0.115), c, UNI, [0, 0.82, 0], [0, 0, 0], o], ...[-0.055, 0.055].map((x) => [tube(0.05, 0.04, 0.34, 8), c, UNI, [x, 0.16, 0], [0, 0, 0], o]), bras(G), bras(D)]; };
const OBJETS = {
  // La roulette
  flingue: () => { const A = '#3b3a42', O = '#17161b', B = '#6a3a1c'; return [[tube(0.011, 0.011, 0.15, 10), A, UNI, [0, 0.024, 0.1], [Math.PI / 2, 0, 0], O], [tube(0.026, 0.026, 0.05, 8), '#57565e', UNI, [0, 0.016, 0.012], [Math.PI / 2, 0, 0], O], [boite(0.026, 0.034, 0.07), A, UNI, [0, 0.016, -0.005], [0, 0, 0], O], [boite(0.028, 0.085, 0.036), B, UNI, [0, -0.028, -0.04], [-0.35, 0, 0], '#3a1c0c'], [new TorusGeometry(0.017, 0.004, 5, 10), A, UNI, [0, -0.006, 0.012], [0, Math.PI / 2, 0], O], [boite(0.008, 0.014, 0.008), A, UNI, [0, 0.042, -0.028], [0, 0, 0], O], [boite(0.006, 0.012, 0.006), A, UNI, [0, 0.038, 0.17]]]; },
  chaise: () => { const C = '#3c2216', O = '#1a0c08'; return [[boite(0.3, 0.03, 0.28), C, UNI, [0, 0.27, 0], [0, 0, 0], O], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [boite(0.025, 0.27, 0.025), C, UNI, [a * 0.13, 0.135, b * 0.12], [0, 0, 0], O]), ...[-1, 1].map((a) => [boite(0.025, 0.38, 0.025), C, UNI, [a * 0.13, 0.46, -0.125], [0.08, 0, 0], O]), [boite(0.29, 0.07, 0.02), C, UNI, [0, 0.6, -0.14], [0.08, 0, 0], O]]; },
  lampe: () => [[tube(0.006, 0.006, 1.2, 5), '#0c080a', UNI, [0, -0.6, 0]], [tube(0.03, 0.03, 0.05, 8), '#1c2a22', UNI, [0, -1.22, 0]], [new ConeGeometry(0.22, 0.15, 18, 1, true), '#2e4a36', UNI, [0, -1.3, 0], [Math.PI, 0, 0], '#121e16'], [boule(0.055), '#fff3c8', NEON, [0, -1.34, 0]]],
  cervelle: () => [[new IcosahedronGeometry(0.03, 1), '#ec92a2', UNI, [0, 0, 0], [0, 0, 0], '#a0465a'], [new IcosahedronGeometry(0.02, 1), '#e47e92', UNI, [0.02, 0.012, 0.006], [0, 0, 0], '#a0465a']],
  os: () => [[boite(0.045, 0.012, 0.032), '#ecdfc0', UNI, [0, 0, 0], [0, 0, 0], '#a8946c']],
  goutte: () => [[boule(0.016), '#d0101c', UNI, [0, 0, 0], [0, 0, 0], '#7a0610']],
  oeil: () => [[boule(0.026), '#f6f0e2', UNI, [0, 0, 0], [0, 0, 0], '#b8ae9c'], [boule(0.011), '#4a8a3a', UNI, [0, 0, 0.02]], [boule(0.006), '#0c0808', UNI, [0, 0, 0.028]], [tuyau([[0, 0, -0.02], [0.01, -0.02, -0.05], [-0.01, -0.04, -0.07]], 0.006, '#b0101a')[0], '#b0101a']],
  // Les plaies, posées sur la tête (le dessus regarde +y) : un trou d'entrée, un cratère de sortie, un crâne ouvert.
  trou: () => [[tube(0.026, 0.032, 0.012, 10), '#7a0812', UNI, [0, 0, 0], [0, 0, 0], '#3a0206'], [tube(0.014, 0.014, 0.014, 8), '#0a0306', UNI, [0, 0.001, 0]]],
  cratere: () => [[tube(0.05, 0.06, 0.016, 10), '#a00a14', UNI, [0, 0, 0], [0, 0, 0], '#4a0208'], [new IcosahedronGeometry(0.026, 0), '#ec92a2', UNI, [0.01, 0.01, 0], [0, 0, 0], '#a0465a'], [new IcosahedronGeometry(0.019, 0), '#e47e92', UNI, [-0.02, 0.008, 0.014], [0, 0, 0], '#a0465a'], [new IcosahedronGeometry(0.014, 0), '#d0101c', UNI, [0.004, 0.012, -0.022], [0, 0, 0], '#7a0610'], ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3; return [new ConeGeometry(0.009, 0.03 + (i % 3) * 0.012, 4), '#ecdfc0', UNI, [Math.cos(a) * 0.052, 0.01, Math.sin(a) * 0.052], [0, -a, -0.75], '#a8946c']; })],
  crane: () => [[tube(0.1, 0.106, 0.02, 14), '#a00a14', UNI, [0, -0.004, 0], [0, 0, 0], '#4a0208'], [new SphereGeometry(0.084, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), '#ec92a2', UNI, [0, -0.006, 0], [0, 0, 0], '#a0465a'], ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return [new IcosahedronGeometry(0.024, 0), i % 2 ? '#e47e92' : '#f0a0ae', UNI, [Math.cos(a) * 0.045, 0.03, Math.sin(a) * 0.045], [i, i * 2, 0], '#a0465a']; }), [new IcosahedronGeometry(0.02, 0), '#c80c18', UNI, [0.02, 0.04, -0.01], [0, 0, 0], '#6a0410'], ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [new ConeGeometry(0.012, 0.04 + (i % 4) * 0.014, 4), '#ecdfc0', UNI, [Math.cos(a) * 0.1, 0.008, Math.sin(a) * 0.1], [0, -a, -0.35 - (i % 3) * 0.2], '#a8946c']; })],
  calotte: () => [[new SphereGeometry(0.118, 12, 6, 0, Math.PI * 2, 0, 0.95), '#2a1a14', UNI, [0, -0.07, 0], [0, 0, 0], '#120a08'], [tube(0.093, 0.093, 0.01, 12), '#a00a14', UNI, [0, 0.0, 0], [Math.PI, 0, 0], '#4a0208'], [new IcosahedronGeometry(0.03, 0), '#ec92a2', UNI, [0.02, -0.01, 0], [0, 0, 0], '#a0465a']],
  filet: () => [[tube(0.006, 0.004, 1, 6), '#b0101a', UNI, [0, -0.5, 0], [0, 0, 0], '#5a040a']],
  bave: () => [[tube(0.011, 0.006, 1, 6), '#e47e92', UNI, [0, -0.5, 0], [0, 0, 0], '#a0465a']],
  eclat: () => [[new IcosahedronGeometry(0.03, 0).scale(1, 0.35, 0.8), '#ecdfc0', UNI, [0, 0, 0], [0, 0, 0], '#a8946c'], [new IcosahedronGeometry(0.024, 0).scale(1, 0.3, 0.7), '#b0101a', UNI, [0, -0.006, 0], [0, 0, 0], '#5a040a']],
  scalp: () => [[new IcosahedronGeometry(0.036, 0).scale(1, 0.32, 0.8), '#2a1a14', UNI, [0, 0, 0], [0, 0, 0], '#120a08'], [new IcosahedronGeometry(0.03, 0).scale(1, 0.26, 0.7), '#9a0a12', UNI, [0, -0.007, 0], [0, 0, 0], '#4a0208']],
  dent: () => [[boite(0.012, 0.016, 0.01), '#f4ecd8', UNI, [0, 0, 0], [0, 0, 0], '#b8ae9c']],
  moignon: () => [[tube(0.05, 0.05, 0.03, 12), '#9a0a12', UNI, [0, 0, 0], [0, 0, 0], '#5a040a'], [tube(0.016, 0.016, 0.034, 8), '#ecdfc0', UNI]],
  eclair: () => [[extrude([[0, 0.09], [0.022, 0.026], [0.08, 0.03], [0.032, -0.008], [0.05, -0.07], [0, -0.03], [-0.05, -0.07], [-0.032, -0.008], [-0.08, 0.03], [-0.022, 0.026]], 0.01), '#ffd23a', NEON]],
  shot: () => [[tour([[0, 0], [0.03, 0], [0.042, 0.1], [0.034, 0.1], [0.026, 0.02], [0, 0.02]], 12), '#e8dcc0'], [tube(0.034, 0.027, 0.06, 12), '#eeaa24', UNI, [0, 0.052, 0]]],
  telephone: () => [[boite(0.02, 0.19, 0.11), '#ff2f7d', UNI, [0, 0.05, 0]], [boite(0.004, 0.17, 0.09), '#d8f4ff', NEON, [0.011, 0.05, 0]], [boite(0.004, 0.03, 0.03), '#141016', UNI, [-0.011, 0.11, 0.025]]],
  gobelet: () => gobelet(0, 0),
  rat: () => [[new SphereGeometry(0.06, 12, 9), '#4a3c40', UNI, [0, 0.05, 0]], [new SphereGeometry(0.05, 10, 8), '#4a3c40', UNI, [0.05, 0.045, 0]], [new ConeGeometry(0.034, 0.08, 8), '#5c4c50', UNI, [0.115, 0.045, 0], [0, 0, -Math.PI / 2]], [boule(0.011), '#e6a0a0', UNI, [0.158, 0.045, 0]], ...[-1, 1].flatMap((s) => [[new SphereGeometry(0.02, 8, 6), '#c98a8a', UNI, [0.065, 0.095, s * 0.03]], [boule(0.008), '#ff2a1e', NEON, [0.115, 0.062, s * 0.022]]]), [new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.05, 0.03, 0), new Vector3(-0.12, 0.02, 0.03), new Vector3(-0.18, 0.04, -0.02), new Vector3(-0.23, 0.07, 0)]), 14, 0.008, 5, false), '#c98a8a']],
  laser: () => [[boite(0.012, 5, 0.012), '#a6e22e', FOND + NEON, [0, -2.5, 0]]],
  laserR: () => [[boite(0.012, 5, 0.012), '#ff2f7d', FOND + NEON, [0, -2.5, 0]]],
  laserV: () => [[boite(0.012, 5, 0.012), '#8b46ff', FOND + NEON, [0, -2.5, 0]]],
  fan0: () => fan([[-0.14, 0.62], [-0.2, 0.86], [-0.1, 1.06]], [[0.14, 0.62], [0.24, 0.82], [0.2, 1.04]]),
  fan1: () => fan([[-0.14, 0.62], [-0.26, 0.5], [-0.2, 0.34]], [[0.14, 0.62], [0.2, 0.88], [0.1, 1.1]]),
  fan2: () => fan([[-0.14, 0.62], [-0.24, 0.78], [-0.06, 0.94]], [[0.14, 0.62], [0.26, 0.76], [0.08, 0.95]]),
  facettes: () => [[new SphereGeometry(0.34, 26, 16), '#d8cdb8', FACETTE, [0, 0.34, 0], [0, 0, 0], '#5a4a5c'], [tube(0.05, 0.05, 0.07, 10), '#241a1c', UNI, [0, 0.7, 0]], [tube(0.008, 0.008, 4, 5), '#241a1c', UNI, [0, 2.7, 0]]],
  caisse: () => [[boite(1, 1, 1), '#251d28', CAISSON, [0, 0, 0], [0, 0, 0], '#151017']],
  couronne: () => [[tube(0.115, 0.105, 0.07, 16, true), '#eeaa24', UNI, [0, 0.035, 0]], ...Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [new ConeGeometry(0.042, 0.09, 4), '#eeaa24', UNI, [Math.cos(a) * 0.1, 0.105, Math.sin(a) * 0.1]]; }), ...Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [boule(0.017), '#cf2a1e', UNI, [Math.cos(a) * 0.1, 0.155, Math.sin(a) * 0.1]]; })],
  fleche: () => [[extrude([[0, 0], [0.13, 0.15], [0.055, 0.15], [0.055, 0.3], [-0.055, 0.3], [-0.055, 0.15], [-0.13, 0.15]], 0.07), '#ffc02e', NEON]],
  coeur: () => [[coeur(0.36, 0.08), '#cf2a1e']],
  confetti: () => [[plan(0.05, 0.035), '#ffc02e', NEON]],
  confettiR: () => [[plan(0.05, 0.035), '#ee3a26', NEON]],
  confettiV: () => [[plan(0.05, 0.035), '#63b0a0', NEON]],
};
const faits = new Map();
export const decor = (nom) => fondre(DECORS[nom](), matiere(1, crasse(nom)));
export function objet(nom) { if (!faits.has(nom)) faits.set(nom, fondre(OBJETS[nom]())); const o = faits.get(nom), g = new Group(); g.add(new Mesh(o.geometry, o.material)); g.children[0].frustumCulled = false; return g; }
