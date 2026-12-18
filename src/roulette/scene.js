// La roulette en 3D : une cave, une table ovale sous une lampe qui pend, les joueurs assis autour.
// Chacun voit la table depuis sa chaise (à la première personne) et tourne la tête en glissant le doigt ; les morts, et l'écran sans siège, voient la table d'en haut.
// Tout se calcule à partir de la vue et du temps : chaque téléphone voit la même mort, au même moment.
import { Vector3, Quaternion, Euler, Matrix4, Group } from 'three';
import { B } from '../club/theatre.js';
import { decor as batir, objet, ambiance, TABLE } from '../club/decors.js';

const { sin, cos, min, max, PI, floor, sqrt, atan2, exp, acos, hypot } = Math;
const hasard = (n) => { const v = sin(n * 12.9898 + 78.233) * 43758.5453; return v - floor(v); };
const borne = (x, a = 0, b = 1) => min(b, max(a, x)), doux = (x) => { const k = borne(x); return k * k * (3 - 2 * k); };
const RX = TABLE.r + 0.28, RZ = TABLE.rz + 0.28, ASSIS = -0.2, PENDU = 3.15, FIL = 1.34, PESANTEUR = 5.2, PENTE = 0.72;
// Le revolver (repère de l'objet) : le bout du canon et la crosse.
const BOUT = new Vector3(0, 0.024, 0.175), CROSSE = new Vector3(0, -0.03, -0.035);
// Sur la tête (repère de l'os de la tête : x vers sa gauche, y en haut, z devant ; 0 au menton) : la tempe, à gauche (+1) ou à droite (-1).
const TEMPE_ = (s) => new Vector3(s * 0.122, 0.16, 0.02);

/* ---------- Les places ---------- */
// Un arc autour de la table. `a` : l'angle autour de la table, PI au fond.
export function places(n) {
  const arc = n < 2 ? 0 : min(4.9, (n - 1) * max(0.44, 0.75 - n * 0.03));
  return Array.from({ length: n }, (_, i) => { const a = PI + arc / 2 - (n < 2 ? arc / 2 : (i * arc) / (n - 1)), x = sin(a) * RX, z = cos(a) * RZ; return { a, x, z, ry: atan2(-x, -z) }; });
}
// Du repère du joueur (x vers sa gauche, z devant lui) au monde, et retour.
const versMonde = (p, [x, y, z]) => new Vector3(p.x + x * cos(p.ry) + z * sin(p.ry), y, p.z - x * sin(p.ry) + z * cos(p.ry));
const versLui = (p, w) => { const dx = w.x - p.x, dz = w.z - p.z; return new Vector3(dx * cos(p.ry) - dz * sin(p.ry), w.y, dx * sin(p.ry) + dz * cos(p.ry)); };

/* ---------- Les poses ---------- */
const TABLE_ = B([0.1, -0.7, 0.7], [-0.2, -0.12, 0.97], -0.05), TIENT = B([0.06, -0.7, 0.71], [-0.25, -0.05, 0.97], -0.05), TEMPE = B([0.95, 0.15, 0.1], [0.1, 0.97, 0.15], 0.2), BALLANT = B([0.25, -0.96, 0.1]), HAUT = B([0.62, 0.74, 0.1], [0.2, 0.97, 0.1], 0.25), PANIQUE = B([0.75, 0.2, 0.35], [-0.75, 0.6, 0.1], 0.15);
const JAMBES = { cuisses: [-1.48, -1.48], genoux: [1.5, 1.5] };
const braque = (p, cible) => { const d = versLui(p, cible), e = new Vector3(d.x + 0.12, cible.y - 0.62, d.z).normalize(); return B([-e.x, e.y, e.z], [-e.x, e.y, e.z], 0.05); };
const regard = (p, cible, pitch = 0.05) => { const d = versLui(p, cible); return [pitch, borne(atan2(d.x, d.z) * 0.8, -0.9, 0.9), 0]; };

/* ---------- Les morts ---------- */
// Une particule part de `o` à la vitesse `v`, à l'instant `t0`, et s'arrête où elle tombe : sur le tapis ou par terre.
const dessus = (x, z) => (x / TABLE.r) ** 2 + (z / TABLE.rz) ** 2 < 1, surface = (x, z) => (dessus(x, z) ? TABLE.h : 0);
function vol(o, v, t0, a, r) {
  const t = a - t0; if (t < 0) return null; const sol = (x, z) => surface(x, z) + r * 0.6;
  const quand = (y0) => (v.y + sqrt(max(0, v.y * v.y + 2 * PESANTEUR * (o.y - y0)))) / PESANTEUR; let T = quand(TABLE.h + r * 0.6), X = o.x + v.x * T, Z = o.z + v.z * T; if (!dessus(X, Z) || o.y < TABLE.h) T = quand(r * 0.6);
  const u = min(t, T); return { x: o.x + v.x * u, y: max(sol(o.x + v.x * u, o.z + v.z * u), o.y + v.y * u - (PESANTEUR * u * u) / 2), z: o.z + v.z * u, pose: t >= T };
}
// Une gerbe de morceaux. `L` : [nom, nombre, taille], `dir` : vers où ça part, `haut` : la poussée vers le haut.
const ECRASE = { goutte: [2.6, 0.35, 2.6], cervelle: [1.3, 0.55, 1.3] };
function gerbe(parts, g, o, dir, t0, a, L, { vite = [1, 2.4], haut = [0.4, 1.7], large = 0.7, tout = false, garde = 99 } = {}) {
  let n = 0; for (const [nom, N, r] of L) for (let i = 0; i < N; i++, n++) {
    const h = (k) => hasard(g + n * 7.31 + k), s = vite[0] + h(1) * (vite[1] - vite[0]), c = new Vector3(-dir.z, 0, dir.x).multiplyScalar((h(2) - 0.5) * large * 2);
    const v = tout ? new Vector3(h(3) - 0.5, h(4) * 0.8, h(5) - 0.5).normalize().multiplyScalar(s) : dir.clone().multiplyScalar(s).add(c).setY(haut[0] + h(3) * (haut[1] - haut[0]));
    const p = vol(o, v, t0 + h(6) * 0.05, a, r); if (!p || (p.pose && a > 6 && i >= garde)) continue;
    const tourne = p.pose ? h(7) * 6 : (a - t0) * 9 * (h(8) - 0.5), k = nom === 'goutte' ? 1.3 : nom === 'dent' || nom === 'oeil' ? 1 : 1.4, e = p.pose && ECRASE[nom];
    parts.push([nom, { x: p.x, y: p.y, z: p.z, rx: e ? 0 : tourne, ry: h(9) * 6, rz: e ? 0 : tourne * 0.7, s: k, ...(e ? { sx: e[0] * k, sy: e[1] * k, sz: e[2] * k } : {}) }]);
  }
}
const CERVELLE = [['cervelle', 14, 0.045], ['os', 8, 0.03], ['goutte', 30, 0.02]];
// Une plaie posée sur la tête : la normale de l'objet (+y) tournée vers `n` ('x', '-x', 'y', 'z', '-z').
const NORMALE = { x: [0, 0, -PI / 2], '-x': [0, 0, PI / 2], y: [0, 0, 0], z: [PI / 2, 0, 0], '-z': [-PI / 2, 0, 0] };
const plaie = (nom, [x, y, z], n, s = 1, plus = {}) => { const [rx, ry, rz] = NORMALE[n]; return [nom, { x, y, z, rx, ry, rz, s, ...plus }]; };
const SIGNE = (s) => (s > 0 ? 'x' : '-x');

// Ce que devient le corps `p` (sa place), `a` secondes après le coup. `H` : sa tête au moment du coup, `dir` : la direction de la balle (au sol).
// Huit façons, la tête toujours là (ou pas loin) : trouée, ouverte, réduite à la mâchoire, enfoncée, en vol, à moitié.
export const FACONS = 8;
function deces(comment, g, p, a, H, dir, voisin) {
  const h = (k) => hasard(g + k * 17.3), lat = versLui(p, new Vector3(p.x + dir.x, 0, p.z + dir.z)).x > 0 ? 1 : -1, E = -lat, X = lat, k = doux((a - 0.08) / 0.45);
  const o = { pose: { ...JAMBES, armes: [TABLE_, BALLANT] }, tete: { s: [1, 1, 1], d: [0, 0, 0] }, plaies: [], filets: [], parts: [], moignon: false, vol: null, calotte: null, mare: null, sang: 0.85, secoue: 0, chaise: 0, recul: 0 };
  const vers = new Vector3(H.x * 0.72, 0, H.z * 0.72); o.mare = { x: vers.x, z: vers.z, r: 0.04 + 0.26 * doux(a / 2.2) };
  const touche = a >= 0.05, sortie = H.clone().addScaledVector(dir, 0.12), pousse = (L, t, d = 1) => L * doux((a - t) / d);
  // ce qui pend des plaies : de la cervelle qui coule, du sang ; `bout` : ce qui pend au bout
  const coule = (nom, at, L, t = 0.1, d = 1.4, bout = null) => { if (a > t) o.filets.push([nom, at, pousse(L, t, d) + 0.004 * sin(a * 3 + at[0] * 40), bout, g + o.filets.length * 3]); };
  if (touche && comment !== 2 && comment !== 4 && comment !== 5) o.plaies.push(plaie('trou', TEMPE_(E).toArray(), SIGNE(E), 1.15));
  if (comment === 0) { // la tempe traversée : ça ressort de l'autre côté, il s'effondre face contre la table
    if (touche) { o.plaies.push(plaie('cratere', TEMPE_(X).multiplyScalar(1.02).toArray(), SIGNE(X), 1.45)); gerbe(o.parts, g, sortie, dir, 0.05, a, [...CERVELLE, ['eclat', 5, 0.03], ['scalp', 3, 0.03]], { garde: 5 }); }
    coule('bave', [X * 0.12, 0.13, 0.03], 0.16 + h(1) * 0.08); coule('filet', [X * 0.118, 0.17, -0.01], 0.22, 0.3, 2); coule('filet', [E * 0.12, 0.15, 0.02], 0.1, 0.2);
    const s = doux((a - 0.7) / 0.6); o.pose = { ...JAMBES, armes: [B([0.2, -0.5, 0.85], [0, -0.3, 0.95]), BALLANT], torse: [0.25 * k + 0.75 * s, 0, 0.35 * k * X * (1 - s)], tete: [0.3 * k + 0.4 * s, 0.2 * X * s, 0.6 * k * X * (1 - s * 0.6)] };
  } else if (comment === 1) { // le haut du crâne saute : la calotte s'envole, la cervelle à l'air coule sur la figure
    if (touche) {
      o.plaies.push(plaie('crane', [0, 0.272, 0], 'y', 1.12)); const v = new Vector3(dir.x * 0.5 + (h(2) - 0.5) * 0.4, 3.1, dir.z * 0.5 + (h(3) - 0.5) * 0.4), q = vol(H.clone().add(new Vector3(0, 0.14, 0)), v, 0.05, a, 0.05); if (q) o.calotte = { ...q, tourne: q.pose ? 4 + h(4) * 2 : (a - 0.05) * 11 };
      gerbe(o.parts, g, H.clone().add(new Vector3(0, 0.16, 0)), dir, 0.05, a, [['cervelle', 16, 0.045], ['os', 8, 0.03], ['goutte', 34, 0.02]], { haut: [2.2, 3.6], vite: [0.2, 0.9], large: 1.2, garde: 5 });
    }
    for (let i = 0; i < 4; i++) coule(i % 2 ? 'bave' : 'filet', [[-0.07, 0.06, 0.07, -0.04][i], 0.27, [0.07, 0.09, 0.06, 0.1][i]], 0.12 + h(5 + i) * 0.14, 0.2 + i * 0.25, 1.8);
    const s = doux((a - 1.1) / 0.8); o.pose = { ...JAMBES, armes: [a < 1.1 ? PANIQUE : BALLANT, BALLANT], torse: [-0.3 * k + 0.9 * s, 0, 0.12 * s * X], tete: [-0.7 * k * (1 - s) + 0.3 * s, 0, 0.1 * X] };
  } else if (comment === 2) { // la tête gonfle comme un ballon, puis pète : il ne reste que la mâchoire
    const b = 0.9; if (a < b) { const f = a / b, e = 1 + 1.5 * f * f + sin(a * 47) * 0.07 * f; o.tete.s = [e, e, e]; o.secoue = f; o.sang = 0.3; o.pose = { ...JAMBES, armes: [PANIQUE, PANIQUE], tete: [sin(a * 31) * 0.1 * f, sin(a * 23) * 0.2 * f, 0] }; }
    else {
      o.tete.s = [1.02, 0.4, 1.02]; o.plaies.push(plaie('crane', [0, 0.122, 0.005], 'y', 1.1, { sx: 1.2, sz: 1.1 })); const q = doux((a - b) / 0.5);
      o.pose = { ...JAMBES, armes: [BALLANT, BALLANT], torse: [-0.55 * q, 0, 0.1 * q], genoux: [1.5 - 0.9 * q * exp(-(a - b) * 2), 1.5 - 1.1 * q * exp(-(a - b) * 2)] };
      gerbe(o.parts, g, H.clone().add(new Vector3(0, 0.06, 0)), dir, b, a, [['eclat', 9, 0.03], ['scalp', 7, 0.035], ['cervelle', 18, 0.045], ['dent', 6, 0.012], ['goutte', 36, 0.02]], { tout: true, vite: [1.2, 2.8], garde: 5 });
      gerbe(o.parts, g + 50, H, dir, b, a, [['oeil', 2, 0.026]], { haut: [2.6, 3.2], vite: [0.3, 0.7] });
      for (let i = 0; i < 5; i++) coule(i % 2 ? 'filet' : 'bave', [cos(i * 1.3) * 0.08, 0.12, sin(i * 1.3) * 0.08], 0.1 + h(9 + i) * 0.16, b + 0.1 + i * 0.12, 1.6);
    }
  } else if (comment === 3) { // un geyser de sang par la tempe, puis il glisse sur la table
    const s = doux((a - 2.2) / 0.7); o.secoue = a < 2.4 ? 1 : 0; o.pose = { ...JAMBES, armes: [B([0.3, -0.6, 0.7]), a < 2.2 ? PANIQUE : BALLANT], torse: [0.08 + 0.7 * s + sin(a * 33) * 0.06 * (1 - s), 0, (0.45 * s + sin(a * 21) * 0.05 * (1 - s)) * X], tete: [0.3 * s, 0, sin(a * 27) * 0.15 * (1 - s)] };
    if (touche) o.plaies.push(plaie('cratere', TEMPE_(X).toArray(), SIGNE(X), 0.9));
    const cote = dir.clone().multiplyScalar(-1), tempe = H.clone().addScaledVector(cote, 0.09).add(new Vector3(0, 0.03, 0));
    for (let i = 0; i < 62; i++) { const b = i * 0.042, h2 = (n) => hasard(g + i * 3.7 + n); const q = vol(tempe, cote.clone().multiplyScalar(0.9 + h2(1) * 0.5).add(new Vector3((h2(2) - 0.5) * 0.3, 2.3 - b * 0.55 + h2(3) * 0.3, (h2(4) - 0.5) * 0.3)), b, a, 0.016); if (q && !(q.pose && a > 6 && i % 4)) o.parts.push(['goutte', { x: q.x, y: q.y, z: q.z, s: 1.4, ...(q.pose ? { sx: 3, sy: 0.4, sz: 3 } : {}) }]); }
    coule('filet', [E * 0.12, 0.15, 0.02], 0.18, 0.4, 2); coule('bave', [X * 0.12, 0.15, 0.02], 0.08, 0.6, 2); o.mare.r = 0.04 + 0.34 * doux(a / 3);
  } else if (comment === 4) { // la figure enfoncée : un cratère à la place du nez, un œil qui pend, les dents qui volent ; il part en arrière
    if (touche) {
      o.tete.s = [1, 1, 0.84]; o.plaies.push(plaie('cratere', [0, 0.13, 0.095], 'z', 2.1), plaie('cratere', [0, 0.16, -0.1], '-z', 1.3)); const avant = versMonde(p, [0, 0, 1]).sub(new Vector3(p.x, 0, p.z)).normalize();
      gerbe(o.parts, g, H.clone().addScaledVector(avant, 0.1), avant, 0.05, a, [['dent', 8, 0.012], ['goutte', 16, 0.02]], { vite: [0.6, 1.6], haut: [0.8, 1.8] }); gerbe(o.parts, g + 9, H.clone().addScaledVector(avant, -0.12), avant.clone().multiplyScalar(-1), 0.05, a, [...CERVELLE, ['eclat', 4, 0.03]], { garde: 5 });
    }
    coule('filet', [0.04, 0.17, 0.1], 0.13, 0.15, 0.8, 'oeil'); coule('bave', [-0.03, 0.12, 0.1], 0.14, 0.3, 1.5); coule('filet', [0, 0.08, 0.1], 0.2, 0.2, 1.8);
    const s = doux((a - 0.05) / 0.5); o.chaise = -0.32 * s; o.recul = 0.06 * s; o.pose = { ...JAMBES, armes: [B([0.7, -0.3, 0.2]), B([0.6, -0.5, -0.2])], torse: [-0.6 * s, 0, 0.05], tete: [-0.85 * s, 0, 0.15 * X * s], cuisses: [-1.48 + 0.4 * s, -1.48 + 0.3 * s], genoux: [1.5 - 0.7 * s, 1.5 - 0.5 * s] };
  } else if (comment === 5) { // le front éclaté : les deux yeux pendent au bout de leurs nerfs, la cervelle glisse sur la figure, il pique du nez sur la table
    const avant = versMonde(p, [0, 0, 1]).sub(new Vector3(p.x, 0, p.z)).normalize(), front = H.clone().addScaledVector(avant, 0.1).add(new Vector3(0, 0.08, 0));
    if (touche) { o.plaies.push(plaie('cratere', [0, 0.18, 0.096], 'z', 2.25, { rx: PI / 2 - 0.3 }), plaie('cratere', [0, 0.19, -0.1], '-z', 1.2)); gerbe(o.parts, g, front, avant, 0.05, a, [['eclat', 6, 0.03], ['cervelle', 8, 0.045], ['goutte', 20, 0.02]], { vite: [0.6, 1.6], haut: [1.2, 2.4], garde: 4 }); gerbe(o.parts, g + 9, H.clone().addScaledVector(avant, -0.12), avant.clone().multiplyScalar(-1), 0.05, a, CERVELLE, { garde: 5 }); }
    for (let i = 0; i < 46 && touche; i++) { const b = 0.08 + i * 0.035, h2 = (n) => hasard(g + i * 4.1 + n), q = vol(front, avant.clone().multiplyScalar(0.5 + h2(1) * 0.4).add(new Vector3((h2(2) - 0.5) * 0.3, 1.9 - b * 0.9, (h2(3) - 0.5) * 0.3)), b, a, 0.016); if (q && !(q.pose && a > 6 && i % 4)) o.parts.push(['goutte', { x: q.x, y: q.y, z: q.z, s: 1.4, ...(q.pose ? { sx: 3, sy: 0.4, sz: 3 } : {}) }]); }
    coule('filet', [0.045, 0.16, 0.1], 0.15, 0.12, 0.6, 'oeil'); coule('filet', [-0.045, 0.16, 0.1], 0.21, 0.25, 0.9, 'oeil'); coule('bave', [0.012, 0.2, 0.11], 0.2, 0.3, 2); coule('bave', [-0.02, 0.24, 0.1], 0.12, 0.6, 2);
    const s = doux((a - 1.6) / 0.8); o.secoue = a < 1.6 ? 0.5 : 0; o.pose = { ...JAMBES, armes: [a < 1.6 ? PANIQUE : BALLANT, a < 1.6 ? PANIQUE : BALLANT], torse: [-0.25 * k * (1 - s) + 0.85 * s, 0, 0.08 * X], tete: [-0.55 * k * (1 - s) + 0.45 * s, 0, 0.1 * X] };
  } else if (comment === 6) { // ça ressort sur le voisin, qui en prend plein la gueule
    const d = voisin ? voisin.clone().sub(H).setY(0).normalize() : dir, sx = voisin ? (versLui(p, voisin).x > 0 ? 1 : -1) : X;
    if (touche) { o.plaies.push(plaie('cratere', TEMPE_(sx).multiplyScalar(1.02).toArray(), SIGNE(sx), 1.6)); gerbe(o.parts, g, H.clone().addScaledVector(d, 0.12), d, 0.05, a, [...CERVELLE, ['eclat', 4, 0.03]], { garde: 4, vite: [1.4, 2.6], haut: [0.2, 0.9], large: 0.4 }); }
    if (voisin) { o.chapeau = voisin; const T = 0.5; for (let i = 0; i < 3; i++) { const q = vol(H, voisin.clone().add(new Vector3(0, 0.12, 0)).sub(H).divideScalar(T).add(new Vector3(0, (PESANTEUR * T) / 2, 0)), 0.06 + i * 0.03, min(a, 0.06 + i * 0.03 + T - 0.01), 0.03); if (q) o.parts.push(['cervelle', { x: q.x, y: q.y, z: q.z, ry: i * 2, s: 1.3 }]); } }
    coule('bave', [sx * 0.12, 0.14, 0.02], 0.2, 0.2, 1.6); coule('filet', [sx * 0.11, 0.1, 0.04], 0.24, 0.1, 2.2);
    o.pose = { ...JAMBES, armes: [B([0.2, -0.5, 0.85], [0, -0.3, 0.95]), BALLANT], torse: [0.95 * k, 0, 0.2 * k * -sx], tete: [0.5 * k, 0, -0.4 * k * sx] };
  } else { // la moitié de la tête partie : on voit dedans, l'œil de l'autre côté s'envole
    if (touche) {
      o.tete.s = [0.55, 1, 1]; o.tete.d = [E * 0.054, 0, 0]; o.plaies.push(plaie('crane', [X * 0.064, 0.15, 0.005], SIGNE(X), 1, { sx: 1.45, sz: 1.08 }));
      gerbe(o.parts, g, sortie, dir, 0.05, a, [['eclat', 8, 0.03], ['scalp', 5, 0.035], ['cervelle', 16, 0.045], ['goutte', 30, 0.02]], { garde: 5, vite: [1.2, 2.6] }); gerbe(o.parts, g + 70, sortie, dir, 0.05, a, [['oeil', 1, 0.026]], { haut: [1.6, 2.2] });
    }
    coule('bave', [X * 0.066, 0.2, 0.04], 0.2, 0.15, 1.4); coule('bave', [X * 0.066, 0.1, -0.03], 0.14, 0.4, 1.6); coule('filet', [X * 0.066, 0.06, 0.06], 0.26, 0.1, 2);
    const s = doux((a - 0.5) / 0.7); o.pose = { ...JAMBES, armes: [B([0.2, -0.5, 0.85], [0, -0.3, 0.95]), B([0.3, -0.6, 0.7])], torse: [0.2 * k + 0.7 * s, 0, 0.3 * X * k * (1 - s)], tete: [0.2 + 0.3 * s, 0, 0.5 * X * k] };
  }
  return o;
}
// Qui reçoit des éclaboussures : les voisins de ceux qui ont explosé de leur côté.
const ARROSE = new Set([0, 2, 6, 7]);

/* ---------- La vue à la première personne ---------- */
// lacet : la tête tournée (vers sa gauche, en radians) ; tangage : levée ou baissée. `libre` : jusqu'à quand le doigt commande ; `vers` : un joueur qu'on a touché.
const R1 = { lacet: 0, tangage: -0.12, libre: 0, vers: null };
export function tourner(dl, dt) { R1.lacet = borne(R1.lacet + dl, -2.1, 2.1); R1.tangage = borne(R1.tangage + dt, -1.15, 0.55); R1.libre = performance.now() + 2600; R1.vers = null; }
export function regarder(id) { R1.vers = id; R1.libre = performance.now() + 2600; }
// À mon tour : je baisse les yeux sur mes mains (le flingue est sur moi), à moi de relever la tête vers quelqu'un.
export function baisser() { R1.lacet = 0; R1.tangage = -0.8; R1.libre = performance.now() + 60000; R1.vers = null; }

/* ---------- L'image ---------- */
let vue = null, avant = '', tetes = new Map(), camera = null; const QY = new Quaternion(), V = new Vector3(), M4 = new Matrix4(), HAUT_ = new Vector3(0, 1, 0);
// Les plaies suivent la tête, sans prendre son échelle : un groupe posé sur le cou, recopié sur la tête à chaque image.
function plaies(fils, L, voir) {
  if (!fils.plaies) { fils.plaies = new Group(); fils.os.head.parent.add(fils.plaies); fils.blessures = new Map(); }
  const G = fils.plaies, h = fils.os.head; G.position.copy(h.position); G.quaternion.copy(h.quaternion); G.visible = voir; const n = new Map();
  for (const [nom, q] of L) { const i = n.get(nom) ?? 0; n.set(nom, i + 1); let P = fils.blessures.get(nom); if (!P) fils.blessures.set(nom, (P = [])); let o = P[i]; if (!o) { o = P[i] = objet(nom); G.add(o); } o.visible = true; o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0); o.scale.set(q.sx ?? q.s ?? 1, q.sy ?? q.s ?? 1, q.sz ?? q.s ?? 1); }
  for (const [nom, P] of fils.blessures) P.forEach((o, i) => { if (i >= (n.get(nom) ?? 0)) o.visible = false; });
}
// Le revolver dans la main droite, pointé sur `cible` (un point du monde). `tempe` : le bout du canon posé sur ce point ; sinon la crosse dans la main.
function revolver(fils, cible, s, tempe) {
  const g = fils.mains?.flingue; if (!g) return; const main = fils.os.handR, m = main.getWorldPosition(new Vector3());
  const d = cible.clone().sub(m).normalize(); M4.lookAt(cible, m, Math.abs(d.y) > 0.95 ? new Vector3(1, 0, 0) : HAUT_); const q = new Quaternion().setFromRotationMatrix(M4);
  const o = tempe ? cible.clone().sub(BOUT.clone().multiplyScalar(s).applyQuaternion(q)) : m.clone().sub(CROSSE.clone().multiplyScalar(s).applyQuaternion(q));
  main.getWorldQuaternion(QY); g.quaternion.copy(QY.invert().multiply(q)); g.position.copy(main.worldToLocal(o)); g.scale.setScalar(s); g.updateMatrixWorld(true);
}
// v : la vue de l'hôte. a : secondes depuis le début du moment. sel : la cible que je vise, si c'est à moi. fp : je regarde depuis ma chaise.
// Rend, pour chaque joueur, où il est à l'écran (sa tête, sa boîte pour le toucher, sa place) ; qui est dans le viseur ; et si la vue est à la première personne.
export function scene(T, v, { rect, t, a, moi, sel, fige, fp = false }) {
  const c = T.c; if (!c.modele) return { sieges: [] }; if (!T.ouvert) T.ouvrir(true); camera = c; const A = ambiance, G = v.gens, P = places(G.length), ici = new Map(G.map((j, i) => [j.id, P[i]]));
  if (!T.lieux.has('tripot')) { const d = batir('tripot'); c.scene.add(d); T.lieux.set('tripot', d); } for (const [k, d] of T.lieux) d.visible = k === 'tripot';
  T.vu = new Set(); T.pris = new Map(); T.n = 0; A.ombres.value.fill(0); A.mares.value.fill(0); A.taches.value.fill(0); A.t.value = t; A.jour.value = 0; A.fete.value = 0; A.basse.value = 0; A.sombre.value = 0; A.contre.value.set(1, 0.78, 0.42);
  const mort = v.phase === 'mort', tir = v.phase === 'tir', clic = v.phase === 'clic', recent = mort ? a : 99, tireur = ici.get(v.tireur);
  // Moi : à la première personne tant que je suis en vie, et pendant ma propre mort.
  const jm = G.find((j) => j.id === moi), pm = jm && ici.get(moi), meurt = !!jm?.mort && mort && v.cible === moi && a < 0.8, premiere = !!(fp && pm && !jm.parti && (!jm.mort || meurt));
  // où je regarde (pour tenir le flingue en bas à droite de ma vue)
  const regardDe = (p) => { const cl = cos(R1.tangage), f = new Vector3(sin(p.ry), 0, cos(p.ry)).multiplyScalar(cos(R1.lacet) * cl).addScaledVector(new Vector3(cos(p.ry), 0, -sin(p.ry)), sin(R1.lacet) * cl).add(new Vector3(0, sin(R1.tangage), 0)).normalize(); return { f, d: f.clone().cross(HAUT_).normalize(), o: versMonde(p, [0, 0.855 + ASSIS, 0.05]) }; };
  const vraies = new Map();
  // La lampe se balance : fort quand ça tire, à peine le reste du temps.
  const choc = mort ? 0.26 * exp(-a / 1.6) * sin(a * 3.1) : clic ? 0.05 * exp(-a / 1.2) * sin(a * 3.6) : 0, angle = sin(t * 0.7) * 0.025 + choc, bx = sin(angle) * FIL;
  T.poser('lampe', { x: 0, y: PENDU, z: 0, rz: angle }); A.lampe.value.set(bx * 1.6, 0, 1.2, 1);
  // Les têtes au repos, pour viser et pour savoir d'où part le sang.
  const teteDe = (j) => { const p = ici.get(j.id); return versMonde(p, [0, 0.83 + ASSIS, 0.02]); };
  const net = fige || v.k + '' !== avant; avant = v.k + '';
  // les voisins de ceux qui ont giclé de leur côté
  const sali = new Set(); G.forEach((j, i) => { if (j.fin && ARROSE.has(j.fin.comment % FACONS) && !(j.id === v.cible && mort && a < 0.1)) for (const n of [i - 1, i + 1]) if (G[n]) sali.add(G[n].id); });
  G.forEach((j, i) => {
    const p = P[i], fils = c.gens.get(j.id) ?? T.fig(j.nom, i); if (!fils) return; fils.teteRepos ??= fils.os.head.position.clone(); const hd = fils.os.head; hd.position.copy(fils.teteRepos); hd.scale.set(1, 1, 1);
    const tient = j.id === v.tireur && !j.mort, vise = tir && j.id === v.cible && v.cible !== v.tireur, f = j.fin, jeune = f && j.id === v.cible && mort ? recent : 99, moiMeme = premiere && j.id === moi;
    let o = { ...JAMBES, armes: [TABLE_, TABLE_], tete: regard(p, tireur ? teteDe({ id: v.tireur }) : new Vector3(0, 0.5, 0)), y: ASSIS }, extra = null, vers = null, tempe = false;
    // chacun respire, et regarde celui qui a le flingue
    o.tete = o.tete.map((x, k) => x + (k === 1 ? sin(t * 0.9 + i * 2) * 0.12 : k === 0 ? sin(t * 1.3 + i) * 0.03 : 0)); o.torse = [sin(t * 1.1 + i) * 0.02, 0, 0];
    if (tient) {
      const s = j.id === moi && v.phase === 'choix' && sel ? sel : tir || (clic && a < 0.8) || (mort && a < 1.6) ? v.cible : null, d = s && ici.get(s);
      if (s === j.id) { o = { ...o, armes: [TABLE_, TEMPE], tete: [0.05, -0.1, -0.12] }; tempe = true; } else if (d && moiMeme) { const { f, d: dr, o: e } = regardDe(p); vers = e.clone().addScaledVector(f, 5); o = { ...o, armes: [TABLE_, braque(p, e.clone().addScaledVector(f, 0.42).addScaledVector(dr, 0.09).add(new Vector3(0, -0.1, 0)))] }; }
      else if (d) { vers = teteDe({ id: s }).add(new Vector3(0, 0.02, 0)); o = { ...o, armes: [TABLE_, braque(p, vers)], tete: regard(p, vers, -0.05) }; } else o = { ...o, armes: [TABLE_, TIENT] };
      if (tir) { o.tete = o.tete.map((x) => x + (hasard(floor(t * 19) + i) - 0.5) * 0.06); o.x = (hasard(floor(t * 19) + 7) - 0.5) * 0.008; }
      if (v.phase === 'fin') { o = { ...o, armes: [HAUT, HAUT], tete: [-0.2, 0, 0], torse: [-0.1, 0, 0] }; tempe = false; vers = null; }
      o.main = 'flingue';
    } else if (vise) o = { ...o, pose: 'panique', armes: [PANIQUE, PANIQUE], tete: [-0.1, sin(t * 11) * 0.35, 0], x: sin(t * 37) * 0.006 };
    if (f) {
      const H = teteDe(j), qui = ici.get(f.par), dir = f.par === j.id || !qui ? versMonde(p, [1, 0, 0]).sub(new Vector3(p.x, 0, p.z)).normalize() : H.clone().sub(teteDe({ id: f.par })).setY(0).normalize();
      const k = [i - 1, i + 1].filter((n) => n >= 0 && n < G.length).sort((x, y) => G[x].mort - G[y].mort)[0], voisin = f.comment % FACONS === 6 && k !== undefined && !G[k].mort ? teteDe(G[k]) : null;
      extra = deces(f.comment % FACONS, f.graine, p, jeune, H, dir, voisin); o = { ...o, ...extra.pose, y: ASSIS + (extra.pose.y ?? 0) }; delete o.main; if (voisin && !(jeune < 0.6)) tetes.set(G[k].id, f.graine);
    }
    if (j.parti && !j.mort) o.gris = 0.6;
    const r = versMonde(p, [o.x ?? 0, 0, -(extra?.recul ?? 0)]);
    T.mettre(fils, { ...o, x: r.x, y: o.y ?? ASSIS, z: r.z, ry: p.ry, gris: j.mort ? 0.3 : o.gris ?? 0, sang: extra ? extra.sang : tetes.has(j.id) || sali.has(j.id) ? 0.5 : 0, vise: !premiere && v.demande && sel === j.id && sel !== moi ? 1 : 0, couronne: v.phase === 'fin' && v.gagnant === j.id && !moiMeme }, net || jeune < 0.1, t);
    T.poser('chaise', { ...versMonde(p, [0, 0, -0.1 - (extra?.recul ?? 0)]), ry: p.ry, rx: extra?.chaise ?? 0 });
    fils.racine.updateMatrixWorld(true);
    if (extra) { // la tête : gonflée, écrasée, à moitié, ou en vol ; le cou à vif
      hd.scale.set(...extra.tete.s); hd.position.add(new Vector3(...extra.tete.d).applyQuaternion(hd.quaternion));
      if (extra.moignon) { if (!fils.moignon) { fils.moignon = objet('moignon'); hd.parent.add(fils.moignon); } fils.moignon.position.copy(fils.teteRepos).multiplyScalar(0.9); fils.moignon.visible = true; } else if (fils.moignon) fils.moignon.visible = false;
      if (extra.vol) { const n = hd.parent; n.updateMatrixWorld(true); hd.position.copy(n.worldToLocal(V.set(extra.vol.x, extra.vol.y - 0.1, extra.vol.z))); n.getWorldQuaternion(QY); hd.quaternion.copy(QY.invert().multiply(new Quaternion().setFromEuler(new Euler(extra.vol.tourne, 0.4, extra.vol.tourne * 0.3)))); }
      for (const [nom, q] of extra.parts) T.poser(nom, q);
      if (extra.calotte) { const q = extra.calotte; T.poser('calotte', { x: q.x, y: q.y + (q.pose ? 0.04 : 0), z: q.z, rx: q.pose ? PI * 0.92 : q.tourne, ry: q.tourne * 0.4, rz: q.pose ? 0.2 : q.tourne * 0.6 }); }
      A.mares.value.set([extra.mare.x, extra.mare.z, extra.mare.r, 0], (f.quand % 8) * 4);
      if (jeune < 0.12 && f.par === j.id) T.poser('eclair', { ...versMonde(p, [-0.16, 0.86 + ASSIS, 0.05]), s: 1.4, rz: t * 9 });
    } else if (fils.moignon) fils.moignon.visible = false;
    { const q = new Vector3(); hd.getWorldPosition(q); vraies.set(j.id, q); }
    if (moiMeme) hd.scale.setScalar(0.001); // à la première personne, ma tête ne me cache pas la vue
    plaies(fils, extra ? extra.plaies : [], !moiMeme); fils.racine.updateMatrixWorld(true);
    // ce qui pend des plaies tombe droit, jusqu'au tapis ; une goutte se détache de temps en temps
    if (extra && !moiMeme) for (const [nom, at, L0, bout, gr] of extra.filets) {
      const w = fils.plaies.localToWorld(V.set(...at)), x = w.x, y = w.y, z = w.z, sol = surface(x, z), L = max(0.002, min(L0, y - sol - 0.01));
      T.poser(nom, { x, y, z, sy: L, rz: sin(t * 2 + gr) * 0.06, rx: cos(t * 1.7 + gr) * 0.05 });
      if (bout) T.poser(bout, { x, y: y - L - 0.02, z, rx: PI / 2 + sin(t * 2.3 + gr) * 0.4, ry: gr, s: 1.1 });
      const tau = (a * 0.9 + hasard(gr) * 3) % 1.1, gy = y - L - (PESANTEUR * tau * tau) / 2; if (L > 0.04 && gy > sol) T.poser('goutte', { x, y: gy, z, s: 0.9, sy: 1.5 });
    }
    if (tetes.has(j.id) && !j.mort) { const q = new Vector3(); hd.getWorldPosition(q); T.poser('cervelle', { x: q.x, y: q.y + 0.3, z: q.z, s: 1.8, ry: tetes.get(j.id) }); }
    // le flingue : sur la tempe, ou pointé sur la tête de l'autre
    if (fils.mains?.flingue?.visible) { if (tempe) revolver(fils, fils.plaies.localToWorld(TEMPE_(-1).multiplyScalar(1.03)), 1.05, true); else if (vers) revolver(fils, vers, 1.25, false); else { const g = fils.mains.flingue; g.position.set(-0.07, -0.02, 0.01); g.rotation.set(0, -PI / 2, PI / 2); g.scale.setScalar(1.25); } }
  });
  // l'éclair au bout du canon, quand on tire sur un autre
  if (mort && a < 0.12 && tireur && v.cible !== v.tireur) { const g = c.gens.get(v.tireur)?.mains?.flingue; if (g?.visible) { g.updateMatrixWorld(true); const m = g.localToWorld(new Vector3(0, 0.03, 0.22)); T.poser('eclair', { x: m.x, y: m.y, z: m.z, s: 1.4, rz: t * 9 }); } }
  // personne ne tient le flingue : il traîne sur le tapis
  if (!G.some((j) => j.id === v.tireur && !j.mort) && tireur) T.poser('flingue', { ...versMonde(tireur, [-0.12, TABLE.h + 0.02, 0.34]), rx: PI / 2, ry: tireur.ry + 0.6, s: 1.2 });
  for (const p of [...c.gens.values(), ...T.figurants.values()]) { p.racine.visible = T.vu.has(p); if (!T.vu.has(p)) p.jamais = true; } for (const [n, L] of T.objets) L.forEach((g, i) => { g.visible = i < (T.pris.get(n) ?? 0); });
  const cam = c.cam, u = c.unite, [x0, y0, x1, y1] = rect; let centre = null;
  if (premiere) { // depuis ma chaise
    cam.fov = c.l > c.h ? 58 : 72; cam.near = 0.03; cam.far = 14; c.u.plans.value.set(0.03, 14);
    const fm = c.gens.get(moi); let oeil, loin;
    if (meurt && fm?.plaies) { // ma tête part : la caméra la suit
      oeil = fm.plaies.localToWorld(new Vector3(0, 0.15, 0.1)); loin = fm.plaies.localToWorld(new Vector3(0, 0.05, 0.7)); cam.up.copy(fm.plaies.localToWorld(new Vector3(0, 1.15, 0.1)).sub(oeil).normalize());
    } else {
      // la tête tourne toute seule vers ce qui se passe, tant que le doigt la laisse
      const lui = (id) => { const q = G.find((j) => j.id === id); return !q ? null : vraies.has(id) ? vraies.get(id).clone().add(new Vector3(0, 0.12, 0)) : teteDe(q); }, auto = performance.now() > R1.libre; if (auto) R1.vers = null;
      const but = R1.vers ? lui(R1.vers) : !auto || v.demande ? null : v.phase === 'fin' ? lui(v.gagnant) : (tir || mort || clic) && v.cible && v.cible !== moi ? lui(v.cible) : v.tireur !== moi ? lui(v.tireur) : null;
      oeil = versMonde(pm, [0, 0.855 + ASSIS + sin(t * 1.3) * 0.003, 0.05]);
      if (but) { const d = versLui({ ...pm, x: oeil.x, z: oeil.z }, but), k = fige ? 1 : 0.3; R1.lacet += (atan2(d.x, d.z) - R1.lacet) * k; R1.tangage += (atan2(but.y - oeil.y, hypot(but.x - oeil.x, but.z - oeil.z)) - 0.1 - R1.tangage) * k; }
      const av = new Vector3(sin(pm.ry), 0, cos(pm.ry)), ga = new Vector3(cos(pm.ry), 0, -sin(pm.ry)), cl = cos(R1.tangage);
      loin = oeil.clone().addScaledVector(av, cos(R1.lacet) * cl).addScaledVector(ga, sin(R1.lacet) * cl).add(new Vector3(0, sin(R1.tangage), 0)); cam.up.set(0, 1, 0);
      if (mort && a < 0.4) { const s = (1 - a / 0.4) * 0.02; oeil.x += (hasard(t * 60) - 0.5) * s; oeil.y += (hasard(t * 60 + 3) - 0.5) * s; }
    }
    cam.aspect = c.l / c.h; cam.position.copy(oeil); cam.lookAt(loin); cam.setViewOffset(c.l / u, c.h / u, 0, (c.h / 2 - (y0 + y1) / 2) / u, c.l / u, c.h / u); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // dans le viseur : la tête la plus proche du centre ; personne si on regarde la table ou ses mains
    if (!meurt && R1.tangage > -0.5) { const d = loin.clone().sub(oeil).normalize(); let mieux = 0.2; for (const j of G) { if (j.id === moi || j.mort || j.parti) continue; const q = teteDe(j).add(new Vector3(0, 0.03, 0)).sub(oeil).normalize(), e = acos(borne(q.dot(d), -1, 1)); if (e < mieux) { mieux = e; centre = j.id; } } }
  } else {
    cam.fov = 22; cam.near = 1; cam.far = 24; c.u.plans.value.set(1, 24); cam.up.set(0, 1, 0);
    // Le cadre : toute la table et les têtes, vus d'un peu haut.
    const e = PENTE, haut = new Vector3(0, cos(e), -sin(e)), pts = [...P.flatMap((p) => [versMonde(p, [0.22, 1.08 + ASSIS, 0]), versMonde(p, [-0.22, 1.08 + ASSIS, 0]), versMonde(p, [0, 1.08 + ASSIS, -0.22]), versMonde(p, [0, 0.62 + ASSIS, -0.3]), versMonde(p, [0, 0.3, 0.32])]), new Vector3(0, TABLE.h - 0.1, TABLE.rz + 0.1), new Vector3(TABLE.r + 0.06, TABLE.h, 0), new Vector3(-TABLE.r - 0.06, TABLE.h, 0), new Vector3(0, PENDU - FIL + 0.12, 0), new Vector3(0.22, PENDU - FIL - 0.02, 0)];
    const X = pts.map((q) => q.x), Y = pts.map((q) => q.dot(haut)), k = min((x1 - x0) / (max(...X) - min(...X) + 0.1), (y1 - y0) / (max(...Y) - min(...Y) + 0.08)), cible2 = { k, cx: (max(...X) + min(...X)) / 2, cy: (max(...Y) + min(...Y)) / 2, ox: c.l / 2 - (x0 + x1) / 2, oy: c.h / 2 - (y0 + y1) / 2 };
    const avantCam = new Vector3(0, -sin(e), -cos(e));
    const viser = (W, sx = 0, sy = 0) => { const d = c.h / W.k / 2 / Math.tan((cam.fov * PI) / 360), mil = new Vector3(W.cx, 0, 0).add(haut.clone().multiplyScalar(W.cy)); cam.aspect = c.l / c.h; cam.position.copy(mil).addScaledVector(avantCam, -d); cam.lookAt(mil); cam.setViewOffset(c.l / u, c.h / u, W.ox / u + sx, W.oy / u + sy, c.l / u, c.h / u); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); };
    // la perspective grossit le bord proche de la table : on mesure le cadre réel une fois, et on corrige
    viser(cible2); { const E = pts.map((q) => { const w = q.clone().project(cam); return [((w.x + 1) / 2) * c.l, ((1 - w.y) / 2) * c.h]; }), bx0 = min(...E.map((q) => q[0])), bx1 = max(...E.map((q) => q[0])), by0 = min(...E.map((q) => q[1])), by1 = max(...E.map((q) => q[1])), f = min((x1 - x0) / (bx1 - bx0), (y1 - y0) / (by1 - by0));
      const px = c.l / 2 - cible2.ox, py = c.h / 2 - cible2.oy; cible2.ox -= (x0 + x1) / 2 - px - f * ((bx0 + bx1) / 2 - px); cible2.oy -= (y0 + y1) / 2 - py - f * ((by0 + by1) / 2 - py); cible2.k *= f; }
    if (!vue || fige) vue = { ...cible2 }; else for (const q in vue) vue[q] += (cible2[q] - vue[q]) * 0.5;
    const secoue = mort && a < 0.4 ? (1 - a / 0.4) * 3 : 0; viser(vue, (hasard(t * 60) - 0.5) * secoue, (hasard(t * 60 + 3) - 0.5) * secoue);
  }
  if (!fige) c.n++; c.rendre();
  // à l'écran : null si c'est derrière nous
  const ecran = (q) => { const w = q.clone().project(cam); return w.z > 1 || w.z < -1 ? null : [((w.x + 1) / 2) * c.l, ((1 - w.y) / 2) * c.h]; };
  const sieges = G.map((j, i) => {
    const p = P[i], h = ecran(versMonde(p, [0, 1.02 + ASSIS, 0])), b = ecran(versMonde(p, [0, 0.5 + ASSIS, 0])), pl = premiere ? ecran(versMonde(p, [0, 1.12 + ASSIS, 0])) : ecran(new Vector3(sin(p.a) * (TABLE.r - 0.1), TABLE.h, cos(p.a) * (TABLE.rz - 0.1)));
    const vu = !!(h && b && pl) && !(premiere && j.id === moi), l = vu ? max(40, (b[1] - h[1]) * 0.75) : 0;
    return { id: j.id, vu, tete: h ?? [-999, -999], boite: vu ? [h[0] - l / 2, h[1], l, b[1] - h[1]] : [-999, -999, 0, 0], place: pl ?? [-999, -999], k: vue?.k ?? 300 };
  });
  return { sieges, centre, premiere };
}
// En quittant : la caméra de la cellule retrouve ses réglages.
export const oublier = () => { vue = null; avant = ''; tetes = new Map(); R1.lacet = 0; R1.tangage = -0.12; R1.libre = 0; R1.vers = null; if (camera) { camera.cam.fov = 22; camera.cam.near = 1; camera.cam.far = 24; camera.cam.up.set(0, 1, 0); camera.cam.updateProjectionMatrix(); camera.u.plans.value.set(1, 24); } };
