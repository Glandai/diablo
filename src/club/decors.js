// Les décors du club et les accessoires, modelés en 3D avec des formes simples et peints par un seul shader.
import { ShaderMaterial, Mesh, Group, BufferAttribute, BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, LatheGeometry, TorusGeometry, TubeGeometry, ExtrudeGeometry, IcosahedronGeometry, ConeGeometry, Shape, CatmullRomCurve3, LineCurve3, CurvePath, Matrix4, Euler, Quaternion, Vector2, Vector3, DoubleSide, GLSL3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LETTRES } from '../alphabet.js';
import { brut } from '../diable.js';

// Les matières. Au-dessus de 100 : le fond, que le trait d'encre ne cerne pas.
const UNI = 0, BRIQUE = 1, PISTE = 2, NEON = 3, CARREAU = 4, GRILLE = 5, PLANCHE = 6, ECRAN = 7, FACETTE = 8, BITUME = 9, DAMIER = 10, CIEL = 11, FOND = 100;
const vert = /* glsl */ `in vec3 clair, ombre; in float genre; out vec3 vP; out vec3 vN; out vec3 vL; out vec3 vC; out vec3 vO; out vec2 vUv; flat out float vG; out vec3 vVue;
void main(){ vUv = uv; vL = position; vC = clair; vO = ombre; vG = genre; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vVue = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const frag = /* glsl */ `precision highp float; in vec3 vP; in vec3 vN; in vec3 vL; in vec3 vC; in vec3 vO; in vec2 vUv; flat in float vG; in vec3 vVue;
uniform float t, jour, sombre, fete; uniform vec4 ombres[16]; uniform float trace; out vec4 sortie;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
vec3 teinte(float k){ k = fract(k); return k < 0.25 ? vec3(0.93, 0.24, 0.16) : k < 0.5 ? vec3(0.95, 0.68, 0.16) : k < 0.75 ? vec3(0.72, 0.18, 0.46) : vec3(0.22, 0.50, 0.46); }
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; bool plan = vG > 99.0; int g = int(vG + 0.5) - (plan ? 100 : 0);
  vec2 p = abs(n.y) > 0.6 ? vL.xz : abs(n.x) > 0.6 ? vL.zy : vL.xy; float l = dot(n, normalize(vec3(-0.45, 0.55, 0.72))), lavis = b(p * 3.0) * 0.5 + b(p * 9.0 + 4.0) * 0.3 + b(p * 34.0) * 0.2;
  vec3 c = l > 0.12 || plan ? vC : vO; float force = 0.0;
  if (g == 1) { vec2 q = p / vec2(0.34, 0.145); q.x += mod(floor(q.y), 2.0) * 0.5; vec2 f = fract(q + (b(p * 7.0) - 0.5) * 0.12); c = f.x < 0.055 || f.y < 0.11 ? vO : mix(vC, vO, step(0.8, h(floor(q))) * 0.4); }
  if (g == 2) { vec2 q = floor(p / 0.44 + 50.0); float k = h(q + floor(t * 2.0) * 0.37); vec2 f = fract(p / 0.44); c = mod(q.x + q.y, 2.0) < 0.5 ? vC : vO; if (k > 0.62 && fete > 0.5) c = teinte(k * 9.0) * 0.82; if (f.x < 0.04 || f.y < 0.04) c = vec3(0.09, 0.035, 0.045); }
  if (g == 3) { force = mod(floor(t * 12.0), 41.0) < 2.0 ? 0.45 : 1.0; c = vC * force; }
  if (g == 4) { vec2 f = fract(p / 0.17 + (b(p * 5.0) - 0.5) * 0.06); c = f.x < 0.07 || f.y < 0.07 ? vO : mix(c, vO, step(0.86, h(floor(p / 0.17))) * 0.35); }
  if (g == 5) { vec2 f = fract(p / 0.034); if (f.x < 0.4 && f.y < 0.4) c = vO * 0.6; }
  if (g == 6) { float y = p.y / 0.16, r = b(vec2(p.x * 2.0 + floor(y) * 7.0, p.y * 46.0)); c = fract(y) < 0.07 ? vO * 0.6 : mix(c, vO, step(0.62, r) * 0.45); }
  if (g == 7) { float o = vC.r * 40.0, s = h(floor(vUv * vec2(46.0, 34.0)) + floor(t * 9.0) + o); c = vec3(0.16, 0.30, 0.25) * (0.7 + 0.5 * s); vec2 q = vUv - vec2(0.5 + 0.28 * sin(t * 0.8 + o), 0.40); if (length((q - vec2(0.0, 0.14)) * vec2(1.3, 1.0)) < 0.1 || (abs(q.x) < 0.1 && q.y < 0.06)) c = vec3(0.62, 0.78, 0.58); if (fract(vUv.y * 9.0 - t * 0.5) < 0.12) c *= 1.3; }
  if (g == 8) { vec2 q = floor(vUv * vec2(22.0, 13.0)); float k = h(q + floor(t * 4.0) * 0.13); c = k > 0.86 ? vec3(1.0, 0.95, 0.82) : k > 0.5 ? vC : k > 0.25 ? mix(vC, vO, 0.5) : vO; vec2 f = fract(vUv * vec2(22.0, 13.0)); if (f.x < 0.1 || f.y < 0.1) c = vO * 0.5; }
  if (g == 9) { c = mix(vC, vO, step(0.55, lavis)); if (h(floor(p * 60.0)) > 0.97) c *= 1.25; }
  if (g == 10) { vec2 q = floor(p / 0.36 + 60.0 + (b(p * 5.0) - 0.5) * 0.08); c = mod(q.x + q.y, 2.0) < 0.5 ? vC : vO; }
  if (g == 11) { float y = vP.y * 0.22 + (lavis - 0.5) * 0.12; c = jour > 0.5 ? (y < 0.35 ? vec3(0.93, 0.56, 0.20) : y < 0.6 ? vec3(0.80, 0.30, 0.15) : vec3(0.47, 0.13, 0.15)) : (y < 0.4 ? vec3(0.20, 0.08, 0.13) : vec3(0.10, 0.05, 0.10)); if (jour < 0.5 && h(floor(vP.xy * 14.0)) > 0.986) c = vec3(0.94, 0.87, 0.71); }
  if (plan && g != 3 && g != 11) c *= 0.72 + 0.55 * lavis;
  if (plan && fete > 0.5 && g != 3) { // les projecteurs de la piste
    if (abs(n.y) < 0.5) for (int i = 0; i < 3; i++) { float s = float(i) - 1.0, a = sin(t * 0.9 + s * 2.1) * 0.5; vec2 q = vP.xy - vec2(s * 1.1, 3.4); if (abs(q.x / max(0.1, -q.y) - a) < 0.10 && q.y < 0.0) c = mix(c, teinte(float(i) * 0.3 + 0.05), 0.38); }
    else for (int i = 0; i < 3; i++) { float s = float(i); vec2 q = vP.xz - vec2(sin(t * 0.8 + s * 2.1) * 0.9, cos(t * 0.6 + s * 1.7) * 0.5); if (length(q) + (lavis - 0.5) * 0.1 < 0.3) c = mix(c, teinte(s * 0.3 + 0.05), 0.5); }
  }
  if (n.y > 0.6 && trace > 0.5) for (int i = 0; i < 16; i++) if (ombres[i].w > 0.0 && abs(vP.y - ombres[i].y) < 0.12 && length((vP.xz - ombres[i].xz) / vec2(0.22, 0.14)) + (lavis - 0.5) * 0.2 < ombres[i].w) c *= 0.34;
  if (!plan && g != 3 && g != 7 && 1.0 - max(0.0, dot(n, normalize(vVue))) > 0.62 && n.x > 0.35) c = mix(c, vec3(1.0, 0.62, 0.25), 0.75);
  if (jour > 0.5 && g != 3 && g != 11) c *= vec3(1.22, 1.04, 0.86);
  if (trace > 0.5 && (g != 3)) c *= 1.0 - sombre;
  sortie = vec4(c, plan ? 0.1 : 0.2 + 0.05 * floor(fract(vG * 0.37 + vC.r * 3.0 + vC.g * 5.0) * 8.0));
}`;
const lum = { t: { value: 0 }, jour: { value: 0 }, sombre: { value: 0 }, fete: { value: 1 }, ombres: { value: new Float32Array(64) } };
export const ambiance = lum;
const matiere = (trace) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vert, fragmentShader: frag, side: DoubleSide, uniforms: { ...lum, trace: { value: trace } } });
let SOL, PIECE;

/* ---------- Pétrir ---------- */
const V = (x, y) => new Vector2(x, y), fonce = (c, k = 0.5) => { const v = brut(c).multiplyScalar(k); return '#' + [v.x, v.y, v.z].map((n) => Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16).padStart(2, '0')).join(''); };
// Une pièce : [géométrie, couleur, matière, position, rotation, couleur d'ombre]
function fondre(P, decor = false) {
  const L = P.map(([geo, clair, genre = UNI, pos = [0, 0, 0], rot = [0, 0, 0], ombre]) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), n = g.attributes.position.count, a = brut(clair), o = brut(ombre ?? fonce(clair)), A = new Float32Array(n * 3), O = new Float32Array(n * 3), K = new Float32Array(n).fill(genre);
    for (let i = 0; i < n; i++) { A.set([a.x, a.y, a.z], i * 3); O.set([o.x, o.y, o.z], i * 3); } for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(k)) g.deleteAttribute(k);
    g.setAttribute('clair', new BufferAttribute(A, 3)); g.setAttribute('ombre', new BufferAttribute(O, 3)); g.setAttribute('genre', new BufferAttribute(K, 1));
    return g.applyMatrix4(new Matrix4().compose(new Vector3(...pos), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(1, 1, 1)));
  });
  const m = new Mesh(mergeGeometries(L), decor ? (SOL ??= matiere(1)) : (PIECE ??= matiere(0))); m.frustumCulled = false; return m;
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
const DECORS = {
  club() {
    const P = [...salle('#5c1a24', BRIQUE, '#2e0b14', '#54202a', PISTE, '#2a1018'), ...enseigne('LE CLUB', 0.27, '#ff5a3c', [0, 1.9, MUR + 0.12], 0.55)];
    P.push([boite(5.4, 0.3, 0.9), '#6b2a20', PLANCHE, [0, 0.15, MUR + 0.46]], [boite(5.4, 0.035, 0.03), '#ffb63c', NEON, [0, 0.29, MUR + 0.93]]);
    P.push([boite(1.0, 0.42, 0.34), '#2f2230', UNI, [0, 0.51, MUR + 0.6]], [boite(0.86, 0.04, 0.03), '#ff5a3c', NEON, [0, 0.62, MUR + 0.79]], [boite(0.86, 0.04, 0.03), '#ffb63c', NEON, [0, 0.5, MUR + 0.79]], ...[-0.26, 0.26].map((x) => [tube(0.15, 0.15, 0.03, 20), '#120c10', UNI, [x, 0.74, MUR + 0.58]]), ...[-0.26, 0.26].map((x) => [tube(0.05, 0.05, 0.04, 12), '#cf2a1e', UNI, [x, 0.745, MUR + 0.58]]));
    for (const s of [-1, 1]) P.push(...baffle(s * 0.86, 0.3, MUR + 0.5), ...baffle(s * 0.86, 1.02, MUR + 0.48, 0.86), ...baffle(s * 2.1, 0, MUR + 1.1, 1.3), ...[0, 1, 2].map((i) => [tube(0.05, 0.09, 0.16, 12), '#453440', UNI, [s * (0.5 + i * 0.75), 2.62, -1.5], [0.5, 0, s * 0.3]]));
    P.push([boite(7, 0.05, 0.05), '#453440', UNI, [0, 2.72, -1.5]]); return P;
  },
  bar() {
    const P = [...salle('#47231a', PLANCHE, '#24100c', '#5a2018', DAMIER, '#230f10'), ...enseigne('BAR', 0.3, '#ffb63c', [0, 1.82, MUR + 0.14], 0.6)], q = hasard(91), T = ['#cf2a1e', '#eeaa24', '#4d7a6c', '#8a3a5c', '#e2691d', '#f0deb6'];
    for (const y of [0.98, 1.36]) { P.push([boite(4.6, 0.035, 0.2), '#8a4a24', UNI, [0, y, MUR + 0.14]]); for (let x = -2.2; x < 2.2; x += 0.115) P.push([...bouteille(T[(q() * 6) | 0], 0.8 + q() * 0.55), UNI, [x, y + 0.018, MUR + 0.14]]); }
    P.push([boite(4.8, 0.66, 0.4), '#7a3520', PLANCHE, [0, 0.33, -1.62]], [boite(5, 0.06, 0.52), '#d18a35', UNI, [0, 0.69, -1.62]], [tube(0.02, 0.02, 4.8, 8), '#eeaa24', UNI, [0, 0.16, -1.36], [0, 0, Math.PI / 2]]);
    for (const x of [-1.9, -0.78, 0.78, 1.9]) P.push([tube(0.15, 0.13, 0.07), '#cf2a1e', UNI, [x, 0.46, -1.14]], [tube(0.02, 0.02, 0.44, 8), '#c9a877', UNI, [x, 0.22, -1.14]], [tube(0.12, 0.14, 0.03), '#c9a877', UNI, [x, 0.015, -1.14]], [new ConeGeometry(0.17, 0.16, 14, 1, true), '#2f4f46', UNI, [x, 2.0, -1.5]], [boule(0.05), '#ffd27a', NEON, [x, 1.93, -1.5]], [tube(0.008, 0.008, 1, 5), '#1a0f0e', UNI, [x, 2.55, -1.5]]);
    return P;
  },
  chiottes() {
    const P = [...salle('#7f8f6c', CARREAU, '#4a5a44', '#59624e', CARREAU, '#333c30')];
    for (let i = -3; i <= 3; i++) { const x = i * 0.82, ouvert = i === 0; P.push([boite(0.07, 1.55, 0.7), '#a34a2a', UNI, [x - 0.41, 0.9, MUR + 0.35]]); if (!ouvert) P.push([boite(0.72, 1.28, 0.04), '#cf6a2c', UNI, [x, 0.82, MUR + 0.68]], [boule(0.03), '#eeaa24', UNI, [x + 0.28, 0.8, MUR + 0.72]]); else P.push([boite(0.72, 1.28, 0.04), '#cf6a2c', UNI, [x - 0.36, 0.82, MUR + 1.0], [0, 1.45, 0]], ...trone([x + 0.02, 0, MUR + 0.42])); P.push([boite(0.82, 0.07, 0.06), '#7a3520', UNI, [x, 1.65, MUR + 0.69]]); }
    P.push([boite(1.5, 0.05, 0.09), '#e9ffd8', NEON, [0, 2.15, MUR + 0.2]], ...enseigne('WC', 0.24, '#c8ff9a', [0, 1.8, MUR + 0.1], 0.6)); return P;
  },
  cameras() {
    const P = [...salle('#4a4650', BRIQUE, '#2b2832', '#3d3338', DAMIER, '#262026')];
    for (let j = 0; j < 2; j++) for (let i = -3; i <= 3; i++) { const x = i * 0.62, y = 1.02 + j * 0.52; P.push([boite(0.56, 0.46, 0.34), '#57505c', UNI, [x, y, MUR + 0.2]], [plan(0.46, 0.34), '#' + (40 + ((i + 4) * 23 + j * 57) % 190).toString(16).padStart(2, '0') + '8060', ECRAN, [x, y + 0.01, MUR + 0.375]]); }
    P.push([boite(4.4, 0.06, 0.6), '#8a4a24', UNI, [0, 0.62, MUR + 0.6]], [boite(4.2, 0.6, 0.4), '#5a2d1c', PLANCHE, [0, 0.3, MUR + 0.55]], [boite(0.46, 0.03, 0.16), '#c9a877', GRILLE, [-0.2, 0.665, MUR + 0.74]], [tube(0.05, 0.045, 0.1, 12), '#cf2a1e', UNI, [0.42, 0.7, MUR + 0.74]], ...enseigne('SECU', 0.2, '#ffb63c', [0, 1.92, MUR + 0.1], 0.6)); return P;
  },
  rue() {
    const P = [[plan(22, 9), '#1a0c16', FOND + CIEL, [0, 4.5, MUR - 1.6]], [plan(18, 14), '#4d3d40', FOND + BITUME, [0, 0, MUR + 7], [-Math.PI / 2, 0, 0], '#352a2f']];
    for (const [x, l, h] of [[-3.6, 1.6, 2.6], [-2.1, 1.1, 2.1], [2.3, 1.2, 2.4], [3.7, 1.5, 1.9]]) { P.push([boite(l, h, 0.5), '#3a1c22', BRIQUE, [x, h / 2, MUR - 0.6]]); for (let y = 0.6; y < h - 0.3; y += 0.5) for (const d of [-0.28, 0.28]) P.push([boite(0.2, 0.26, 0.04), y * 7 + d > 6.6 ? '#ffcf6a' : '#1a0d12', y * 7 + d > 6.6 ? NEON : UNI, [x + d, y, MUR - 0.34]]); }
    P.push([boite(2.5, 2.05, 0.5), '#8a2c22', BRIQUE, [0, 1.02, MUR], [0, 0, 0], '#4a1216'], [boite(2.62, 0.1, 0.62), '#c9a877', UNI, [0, 2.08, MUR]], [boite(0.74, 1.12, 0.06), '#1d1014', UNI, [0, 0.56, MUR + 0.26]], ...[-0.18, 0.18].map((x) => [boite(0.33, 1.04, 0.04), '#e2691d', PLANCHE, [x, 0.53, MUR + 0.3]]), [boite(1.1, 0.06, 0.42), '#cf2a1e', UNI, [0, 1.2, MUR + 0.45]], ...enseigne('LE CLUB', 0.26, '#ff5a3c', [0, 1.5, MUR + 0.34], 0.55));
    P.push([boite(0.8, 0.012, 2.1), '#b02318', FOND, [0, 0.008, MUR + 1.3], [0, 0, 0], '#7c1216']); for (const s of [-1, 1]) { for (const z of [0.5, 1.15]) P.push([tube(0.022, 0.022, 0.5, 8), '#eeaa24', UNI, [s * 0.5, 0.25, MUR + z]], [boule(0.042), '#eeaa24', UNI, [s * 0.5, 0.52, MUR + z]], [tube(0.09, 0.1, 0.03), '#eeaa24', UNI, [s * 0.5, 0.015, MUR + z]]); P.push([new TorusGeometry(0.36, 0.025, 6, 12, Math.PI * 0.62), '#cf2a1e', UNI, [s * 0.5, 0.74, MUR + 0.825], [0, Math.PI / 2, Math.PI * 1.19]]); }
    P.push([tube(0.03, 0.045, 2.5, 8), '#2c2228', UNI, [-1.75, 1.25, MUR + 0.9]], [boule(0.14), '#ffd27a', NEON, [-1.75, 2.55, MUR + 0.9]], ...poubelle([1.75, 0, MUR + 0.9])); return P;
  },
};
const trone = ([x, y, z]) => [[tour([[0, 0], [0.1, 0], [0.085, 0.1], [0.12, 0.2], [0.17, 0.29], [0.175, 0.32], [0.13, 0.32], [0.1, 0.24], [0, 0.2]], 18), '#f0e6cf', UNI, [x, y, z], [0, 0, 0], '#a8927a'], [tube(0.125, 0.1, 0.02, 18), '#5f9a94', UNI, [x, y + 0.265, z]], [boite(0.32, 0.3, 0.12), '#f0e6cf', UNI, [x, y + 0.5, z - 0.2], [0, 0, 0], '#a8927a'], [boite(0.34, 0.03, 0.14), '#cf2a1e', UNI, [x, y + 0.66, z - 0.2]]];
const poubelle = ([x, y, z]) => [[boite(0.86, 0.56, 0.03), '#4d7a5c', UNI, [x, y + 0.36, z + 0.25]], [boite(0.86, 0.56, 0.03), '#3d624a', UNI, [x, y + 0.36, z - 0.25]], [boite(0.03, 0.56, 0.5), '#4d7a5c', UNI, [x - 0.43, y + 0.36, z]], [boite(0.03, 0.56, 0.5), '#4d7a5c', UNI, [x + 0.43, y + 0.36, z]], [boite(0.84, 0.03, 0.5), '#2c4636', UNI, [x, y + 0.1, z]], [boite(0.92, 0.06, 0.05), '#6a9a78', UNI, [x, y + 0.63, z + 0.27]], ...[-0.34, 0.34].map((d) => [tube(0.05, 0.05, 0.05, 10), '#1d1618', UNI, [x + d, y + 0.05, z + 0.22], [0, 0, Math.PI / 2]])];

/* ---------- Les accessoires ---------- */
const etoile = (r, n, k, e) => extrude(Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + Math.PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), e);
const coeur = (k, e) => { const s = new Shape(); s.moveTo(0, -0.5 * k); s.bezierCurveTo(-0.75 * k, 0, -0.5 * k, 0.6 * k, 0, 0.25 * k); s.bezierCurveTo(0.5 * k, 0.6 * k, 0.75 * k, 0, 0, -0.5 * k); const g = new ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); g.translate(0, 0, -e / 2); return g; };
const OBJETS = {
  // ceux qu'on tient : la main serre l'origine, l'objet monte le long de y
  tabouret: () => [[tube(0.17, 0.16, 0.07, 16), '#cf2a1e', UNI, [0, 0.36, 0]], ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, c]) => [tube(0.018, 0.018, 0.48, 7), '#c9a877', UNI, [a * 0.1, 0.1, c * 0.1], [c * -0.14, 0, a * 0.14]]), [new TorusGeometry(0.135, 0.014, 6, 16), '#c9a877', UNI, [0, 0, 0], [Math.PI / 2, 0, 0]]],
  extincteur: () => [[tour([[0, -0.1], [0.085, -0.09], [0.09, 0.22], [0.06, 0.29], [0.03, 0.3], [0, 0.3]], 16), '#cf2a1e'], [boite(0.14, 0.03, 0.04), '#241a1c', UNI, [0.04, 0.34, 0]], [tube(0.02, 0.02, 0.06, 8), '#c9a877', UNI, [0, 0.31, 0]], [new TorusGeometry(0.1, 0.014, 6, 12, 2.6), '#241a1c', UNI, [-0.04, 0.22, 0], [0, 0, 0.9]], [tube(0.092, 0.092, 0.09, 16), '#f0deb6', UNI, [0, 0.08, 0]]],
  seau: () => [[tube(0.15, 0.11, 0.24, 18, true), '#c9c0ae', UNI, [0, 0.2, 0]], [tube(0.11, 0.11, 0.02, 18), '#8f8676', UNI, [0, 0.09, 0]], [new TorusGeometry(0.15, 0.014, 6, 20), '#f0e6cf', UNI, [0, 0.32, 0], [Math.PI / 2, 0, 0]]],
  bouteille: () => [[...bouteille('#4d7a3c', 1.9), UNI, [0, 0.3, 0], [Math.PI, 0, 0]], [tube(0.038, 0.038, 0.08, 10), '#eeaa24', UNI, [0, 0.21, 0]]],
  verre: () => [[tour([[0, 0], [0.045, 0], [0.065, 0.17], [0.058, 0.17], [0.045, 0.03], [0, 0.03]], 12), '#f0deb6', UNI, [0, -0.04, 0]], [tube(0.062, 0.055, 0.1, 12), '#86c23a', NEON, [0, 0.05, 0]]],
  shaker: () => [[tour([[0, -0.1], [0.05, -0.1], [0.065, 0.06], [0.05, 0.1], [0.03, 0.15], [0, 0.16]], 14), '#d8cdb8']],
  epee: () => [[boite(0.06, 0.5, 0.02), '#c9985a', UNI, [0, 0.36, 0]], [boite(0.2, 0.04, 0.035), '#8a4a24', UNI, [0, 0.1, 0]], [new ConeGeometry(0.04, 0.08, 4), '#c9985a', UNI, [0, 0.65, 0]], [tube(0.018, 0.018, 0.18, 7), '#3a2016']],
  bouclier: () => [[tube(0.2, 0.2, 0.025, 20), '#c9985a', UNI, [0, 0, 0], [Math.PI / 2, 0, 0]], [etoile(0.12, 5, 0.45, 0.02), '#cf2a1e', UNI, [0, 0, 0.022]]],
  // ceux qui ont leur vie
  boule: () => [[new SphereGeometry(0.34, 26, 16), '#d8cdb8', FACETTE, [0, 0.34, 0], [0, 0, 0], '#5a4a5c'], [tube(0.05, 0.05, 0.07, 10), '#241a1c', UNI, [0, 0.7, 0]], [tube(0.008, 0.008, 4, 5), '#241a1c', UNI, [0, 2.7, 0]]],
  enceinte: () => baffle(0, 0, 0, 1.15), trone: () => trone([0, 0, 0]), benne: () => poubelle([0, 0, 0]),
  marches: () => [0, 1, 2, 3, 4].map((i) => [boite(0.36, 0.2 * (i + 1), 0.9), i % 2 ? '#8a3a26' : '#a34a2a', PLANCHE, [-0.3 - i * 0.32, 0.1 * (i + 1), 0]]),
  comptoir: () => [[boite(1.5, 0.46, 0.3), '#7a3520', PLANCHE, [0, 0.23, 0]], [boite(1.62, 0.05, 0.4), '#d18a35', UNI, [0, 0.48, 0]], ...[-0.55, -0.42, 0.5].map((x, i) => [...bouteille(['#4d7a6c', '#cf2a1e', '#eeaa24'][i], 1.15), UNI, [x, 0.5, 0.02]])],
  platines: () => [[boite(1.1, 0.4, 0.34), '#3a2a3a', UNI, [0, 0.2, 0]], [boite(1.16, 0.05, 0.42), '#57444f', UNI, [0, 0.42, 0]], [boite(0.98, 0.04, 0.02), '#ff5a3c', NEON, [0, 0.28, 0.18]], [boite(0.98, 0.04, 0.02), '#ffb63c', NEON, [0, 0.16, 0.18]], ...[-0.32, 0.32].flatMap((x) => [[tube(0.16, 0.16, 0.03, 22), '#140c10', UNI, [x, 0.46, 0.02]], [tube(0.05, 0.05, 0.035, 12), '#cf2a1e', UNI, [x, 0.465, 0.02]]])],
  caisse: () => [[boite(1, 1, 1), '#6b2a20', PLANCHE]],
  couronne: () => [[tube(0.115, 0.105, 0.07, 16, true), '#eeaa24', UNI, [0, 0.035, 0]], ...Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [new ConeGeometry(0.042, 0.09, 4), '#eeaa24', UNI, [Math.cos(a) * 0.1, 0.105, Math.sin(a) * 0.1]]; }), ...Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [boule(0.017), '#cf2a1e', UNI, [Math.cos(a) * 0.1, 0.155, Math.sin(a) * 0.1]]; })],
  casque: () => [[new TorusGeometry(0.15, 0.018, 8, 16, Math.PI), '#241a22', UNI, [0, 0.03, 0]], ...[-1, 1].map((s) => [tube(0.055, 0.055, 0.05, 14), '#cf2a1e', UNI, [s * 0.15, 0, 0], [0, 0, Math.PI / 2]])],
  fleche: () => [[extrude([[0, 0], [0.13, 0.15], [0.055, 0.15], [0.055, 0.3], [-0.055, 0.3], [-0.055, 0.15], [-0.13, 0.15]], 0.07), '#ffc02e', NEON]],
  coeur: () => [[coeur(0.36, 0.08), '#cf2a1e']], etoile: () => [[etoile(0.05, 5, 0.45, 0.025), '#ffc02e', NEON]], paf: () => [[etoile(0.34, 11, 0.6, 0.03), '#ffc02e', NEON], [etoile(0.2, 9, 0.6, 0.06), '#fff3d4', NEON]],
  goutte: () => [[new IcosahedronGeometry(0.022, 1), '#9fd0d8', NEON]], confetti: () => [[plan(0.05, 0.035), '#ffc02e', NEON]], confettiR: () => [[plan(0.05, 0.035), '#ee3a26', NEON]], confettiV: () => [[plan(0.05, 0.035), '#63b0a0', NEON]], dent: () => [[boite(0.03, 0.045, 0.025), '#fff3d4', NEON]], poussiere: () => [[new IcosahedronGeometry(0.07, 1), '#c9a877', UNI]],
};
const faits = new Map();
export const decor = (nom) => fondre(DECORS[nom](), true);
export function objet(nom) { if (!faits.has(nom)) faits.set(nom, fondre(OBJETS[nom]())); const o = faits.get(nom), g = new Group(); g.add(new Mesh(o.geometry, o.material)); g.children[0].frustumCulled = false; return g; }
