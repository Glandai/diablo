// La roulette en 3D : une cave, une table ronde sous une lampe qui pend, les joueurs assis en arc face à nous.
// Tout se calcule à partir de la vue et du temps : chaque téléphone voit la même mort, au même moment.
import { Vector3, Quaternion, Euler } from 'three';
import { B } from '../club/theatre.js';
import { decor as batir, objet, ambiance, TABLE } from '../club/decors.js';

const { sin, cos, abs, min, max, PI, floor, sqrt, atan2, exp } = Math;
const hasard = (n) => { const v = sin(n * 12.9898 + 78.233) * 43758.5453; return v - floor(v); };
const borne = (x, a = 0, b = 1) => min(b, max(a, x)), doux = (x) => { const k = borne(x); return k * k * (3 - 2 * k); };
const RX = TABLE.r + 0.28, RZ = TABLE.rz + 0.28, ASSIS = -0.2, PENDU = 3.15, FIL = 1.34, PESANTEUR = 5.2, PENTE = 0.72;
// Le réglage du flingue dans la main droite (repère de la main).
export const PRISE = { pos: [-0.07, -0.02, 0.01], rot: [0, -PI / 2, PI / 2] };

/* ---------- Les places ---------- */
// Un arc au fond de la table : personne ne nous tourne le dos. `a` : l'angle autour de la table, PI au fond.
export function places(n) {
  const arc = n < 2 ? 0 : min(4.9, (n - 1) * max(0.44, 0.75 - n * 0.03));
  return Array.from({ length: n }, (_, i) => { const a = PI + arc / 2 - (n < 2 ? arc / 2 : (i * arc) / (n - 1)), x = sin(a) * RX, z = cos(a) * RZ; return { a, x, z, ry: atan2(-x, -z) }; });
}
// Du repère du joueur (x vers sa gauche, z devant lui) au monde, et retour.
const versMonde = (p, [x, y, z]) => new Vector3(p.x + x * cos(p.ry) + z * sin(p.ry), y, p.z - x * sin(p.ry) + z * cos(p.ry));
const versLui = (p, w) => { const dx = w.x - p.x, dz = w.z - p.z; return new Vector3(dx * cos(p.ry) - dz * sin(p.ry), w.y, dx * sin(p.ry) + dz * cos(p.ry)); };

/* ---------- Les poses ---------- */
const TABLE_ = B([0.1, -0.7, 0.7], [-0.2, -0.12, 0.97], -0.05), TIENT = B([0.06, -0.7, 0.71], [-0.25, -0.05, 0.97], -0.05), TEMPE = B([0.8, 0.3, 0.25], [-0.6, 0.78, -0.12], 0.2), BALLANT = B([0.25, -0.96, 0.1]), HAUT = B([0.62, 0.74, 0.1], [0.2, 0.97, 0.1], 0.25), PANIQUE = B([0.75, 0.2, 0.35], [-0.75, 0.6, 0.1], 0.15);
const JAMBES = { cuisses: [-1.48, -1.48], genoux: [1.5, 1.5] };
const braque = (p, cible) => { const d = versLui(p, cible), e = new Vector3(d.x + 0.12, cible.y - 0.62, d.z).normalize(); return B([-e.x, e.y, e.z], [-e.x, e.y, e.z], 0.05); };
const regard = (p, cible, pitch = 0.05) => { const d = versLui(p, cible); return [pitch, borne(atan2(d.x, d.z) * 0.8, -0.9, 0.9), 0]; };

/* ---------- Les morts ---------- */
// Une particule part de `o` à la vitesse `v`, à l'instant `t0`, et s'arrête où elle tombe : sur le tapis ou par terre.
function vol(o, v, t0, a, r) {
  const t = a - t0; if (t < 0) return null; const dessus = (x, z) => (x / TABLE.r) ** 2 + (z / TABLE.rz) ** 2 < 1, sol = (x, z) => (dessus(x, z) ? TABLE.h + r * 0.6 : r * 0.6);
  const quand = (y0) => (v.y + sqrt(max(0, v.y * v.y + 2 * PESANTEUR * (o.y - y0)))) / PESANTEUR; let T = quand(TABLE.h + r * 0.6), X = o.x + v.x * T, Z = o.z + v.z * T; if (!dessus(X, Z) || o.y < TABLE.h) T = quand(r * 0.6);
  const u = min(t, T); return { x: o.x + v.x * u, y: max(sol(o.x + v.x * u, o.z + v.z * u), o.y + v.y * u - (PESANTEUR * u * u) / 2), z: o.z + v.z * u, pose: t >= T };
}
// Une gerbe de morceaux. `L` : [nom, nombre, taille], `dir` : vers où ça part, `haut` : la poussée vers le haut.
function gerbe(parts, g, o, dir, t0, a, L, { vite = [1, 2.4], haut = [0.4, 1.7], large = 0.7, tout = false, garde = 99 } = {}) {
  let n = 0; for (const [nom, N, r] of L) for (let i = 0; i < N; i++, n++) {
    const h = (k) => hasard(g + n * 7.31 + k), s = vite[0] + h(1) * (vite[1] - vite[0]), c = new Vector3(-dir.z, 0, dir.x).multiplyScalar((h(2) - 0.5) * large * 2);
    const v = tout ? new Vector3(h(3) - 0.5, h(4) * 0.8, h(5) - 0.5).normalize().multiplyScalar(s) : dir.clone().multiplyScalar(s).add(c).setY(haut[0] + h(3) * (haut[1] - haut[0]));
    const p = vol(o, v, t0 + h(6) * 0.05, a, r); if (!p || (p.pose && a > 6 && i >= garde)) continue;
    const tourne = p.pose ? h(7) * 6 : (a - t0) * 9 * (h(8) - 0.5); const k = nom === 'goutte' ? 1.3 : 1.6; parts.push([nom, { x: p.x, y: p.y, z: p.z, rx: tourne, ry: h(9) * 6, rz: tourne * 0.7, s: k, ...(nom === 'goutte' && p.pose ? { sx: 2.6, sy: 0.35, sz: 2.6 } : {}) }]);
  }
}
const CERVELLE = [['cervelle', 14, 0.045], ['os', 8, 0.03], ['goutte', 30, 0.02]];
// Ce que devient le corps `p` (sa place), `a` secondes après le coup. `H` : sa tête au moment du coup, `dir` : d'où vient la balle.
function deces(comment, g, p, a, H, dir, voisin) {
  const o = { pose: { ...JAMBES, armes: [TABLE_, BALLANT] }, tete: 1, moignon: false, parts: [], mare: null, sang: 0.85, chapeau: null, vol: null, secoue: 0 }, k = doux((a - 0.08) / 0.45), cote = dir.clone().applyAxisAngle(new Vector3(0, 1, 0), 0), lat = versLui(p, new Vector3(p.x + dir.x, 0, p.z + dir.z)).x > 0 ? 1 : -1;
  const vers = new Vector3(H.x * 0.72, 0, H.z * 0.72); o.mare = { x: vers.x, z: vers.z, r: 0.04 + 0.2 * doux(a / 1.6) };
  if (comment === 0 || comment === 4) { // le crâne éclate ; ou sur le voisin, qui en prend plein la gueule
    if (a >= 0.06) { o.tete = 0.001; o.moignon = true; }
    const d = comment === 4 && voisin ? voisin.clone().sub(H).setY(0).normalize() : cote; gerbe(o.parts, g, H, d, 0.06, a, CERVELLE, { garde: 4 });
    if (comment === 4 && voisin) { o.chapeau = voisin; const T = 0.5; for (let i = 0; i < 3; i++) { const q = vol(H, voisin.clone().add(new Vector3(0, 0.12, 0)).sub(H).divideScalar(T).add(new Vector3(0, (PESANTEUR * T) / 2, 0)), 0.06 + i * 0.03, min(a, 0.06 + i * 0.03 + T - 0.01), 0.03); if (q) o.parts.push(['cervelle', { x: q.x, y: q.y, z: q.z, ry: i * 2 }]); } }
    o.pose = { ...JAMBES, armes: [B([0.2, -0.5, 0.85], [0, -0.3, 0.95]), BALLANT], torse: [0.95 * k, 0, 0.2 * k * lat], tete: [0.5 * k, 0, 0] };
  } else if (comment === 1) { // la tête gonfle comme un ballon, puis pète
    const b = 0.9; if (a < b) { const f = a / b; o.tete = 1 + 1.5 * f * f + sin(a * 47) * 0.07 * f; o.secoue = f; o.pose = { ...JAMBES, armes: [PANIQUE, PANIQUE], tete: [sin(a * 31) * 0.1 * f, sin(a * 23) * 0.2 * f, 0] }; }
    else { o.tete = 0.001; o.moignon = true; const q = doux((a - b) / 0.5); o.pose = { ...JAMBES, armes: [BALLANT, BALLANT], torse: [-0.55 * q, 0, 0.1 * q], genoux: [1.5 - 0.9 * q * exp(-(a - b) * 2), 1.5 - 1.1 * q * exp(-(a - b) * 2)] };
      gerbe(o.parts, g, H.clone().add(new Vector3(0, 0.05, 0)), cote, b, a, [['cervelle', 18, 0.045], ['os', 10, 0.03], ['goutte', 34, 0.02]], { tout: true, vite: [1.2, 2.6], garde: 5 }); gerbe(o.parts, g + 50, H, cote, b, a, [['oeil', 2, 0.026]], { haut: [2.6, 3.2], vite: [0.3, 0.7] }); }
  } else if (comment === 2) { // un geyser de sang par la tempe, puis il glisse sur la table
    const s = doux((a - 2.2) / 0.7); o.secoue = a < 2.4 ? 1 : 0; o.pose = { ...JAMBES, armes: [B([0.3, -0.6, 0.7]), a < 2.2 ? PANIQUE : BALLANT], torse: [0.08 + 0.7 * s + sin(a * 33) * 0.06 * (1 - s), 0, (0.45 * s + sin(a * 21) * 0.05 * (1 - s)) * lat], tete: [0.3 * s, 0, sin(a * 27) * 0.15 * (1 - s)] };
    const tempe = H.clone().add(cote.clone().multiplyScalar(0.07)).add(new Vector3(0, 0.03, 0)); for (let i = 0; i < 62; i++) { const b = i * 0.042, h = (k) => hasard(g + i * 3.7 + k); const q = vol(tempe, cote.clone().multiplyScalar(0.9 + h(1) * 0.5).add(new Vector3((h(2) - 0.5) * 0.3, 2.3 - b * 0.55 + h(3) * 0.3, (h(4) - 0.5) * 0.3)), b, a, 0.016); if (q && !(q.pose && a > 6 && i % 4)) o.parts.push(['goutte', { x: q.x, y: q.y, z: q.z, s: 1.4, ...(q.pose ? { sx: 3, sy: 0.4, sz: 3 } : {}) }]); }
    o.mare.r = 0.04 + 0.3 * doux(a / 3);
  } else { // la tête saute comme un bouchon, tape la lampe, retombe sur le tapis ; le cou crache
    const L = new Vector3(H.x * 0.3, 0, H.z * 0.3), vy = 3.4, sol = TABLE.h + 0.1, T = (vy + sqrt(vy * vy + 2 * PESANTEUR * (H.y - sol))) / PESANTEUR, v = new Vector3((L.x - H.x) / T, vy, (L.z - H.z) / T), q = vol(H, v, 0.04, a, 0.1);
    if (q) { const roule = q.pose ? min(a - 0.04 - T, 0.6) : 0, f = q.pose ? 1 - (1 - roule / 0.6) ** 2 : 0; o.vol = { x: q.x + L.x * 0.25 * f, y: q.y, z: q.z + L.z * 0.25 * f, tourne: q.pose ? T * 13 + f * 3 : (a - 0.04) * 13 }; }
    o.moignon = a >= 0.04; const cou = H.clone().add(new Vector3(0, -0.09, 0)); for (let i = 0; i < 40; i++) { const b = 0.04 + i * 0.05, h = (k) => hasard(g + i * 5.3 + k); const w = vol(cou, new Vector3((h(1) - 0.5) * 0.7, 2.2 - b * 0.6 + h(2) * 0.4, (h(3) - 0.5) * 0.7), b, a, 0.016); if (w && !(w.pose && a > 6 && i % 4)) o.parts.push(['goutte', { x: w.x, y: w.y, z: w.z, s: 1.4, ...(w.pose ? { sx: 3, sy: 0.4, sz: 3 } : {}) }]); }
    const s = doux((a - 2.4) / 0.6); o.pose = { ...JAMBES, armes: a < 2.4 ? [PANIQUE, PANIQUE] : [BALLANT, BALLANT], torse: [-0.4 * s, 0, 0.15 * s * lat], tete: [0, 0, 0] }; o.secoue = a < 2.4 ? 0.6 : 0;
  }
  return o;
}

/* ---------- L'image ---------- */
let vue = null, avant = '', tetes = new Map(); const QY = new Quaternion(), V = new Vector3();
// v : la vue de l'hôte. a : secondes depuis le début du moment. sel : la cible que je vise, si c'est à moi.
// Rend, pour chaque joueur, où il est à l'écran : sa tête, sa boîte (pour le toucher) et sa place sur le tapis.
export function scene(T, v, { rect, t, a, moi, sel, fige }) {
  const c = T.c; if (!c.modele) return []; if (!T.ouvert) T.ouvrir(true); const A = ambiance, G = v.gens, P = places(G.length), ici = new Map(G.map((j, i) => [j.id, P[i]]));
  if (!T.lieux.has('tripot')) { const d = batir('tripot'); c.scene.add(d); T.lieux.set('tripot', d); } for (const [k, d] of T.lieux) d.visible = k === 'tripot';
  T.vu = new Set(); T.pris = new Map(); T.n = 0; A.ombres.value.fill(0); A.mares.value.fill(0); A.taches.value.fill(0); A.t.value = t; A.jour.value = 0; A.fete.value = 0; A.basse.value = 0; A.sombre.value = 0; A.contre.value.set(1, 0.78, 0.42);
  const mort = v.phase === 'mort', tir = v.phase === 'tir', clic = v.phase === 'clic', recent = mort ? a : 99, tireur = ici.get(v.tireur), cible = v.cible && ici.get(v.cible);
  // La lampe se balance : fort quand ça tire, à peine le reste du temps.
  const choc = mort ? 0.26 * exp(-a / 1.6) * sin(a * 3.1) : clic ? 0.05 * exp(-a / 1.2) * sin(a * 3.6) : 0, angle = sin(t * 0.7) * 0.025 + choc, bx = sin(angle) * FIL;
  T.poser('lampe', { x: 0, y: PENDU, z: 0, rz: angle }); A.lampe.value.set(bx * 1.6, 0, 1.2, 1);
  // Les têtes au repos, pour viser et pour savoir d'où part le sang.
  const teteDe = (j) => { const p = ici.get(j.id); return versMonde(p, [0, 0.83 + ASSIS, 0.02]); };
  const net = fige || v.k + '' !== avant; avant = v.k + '';
  G.forEach((j, i) => {
    const p = P[i], fils = c.gens.get(j.id) ?? T.fig(j.nom, i); if (!fils) return; fils.teteRepos ??= fils.os.head.position.clone(); fils.os.head.position.copy(fils.teteRepos); fils.os.head.scale.set(1, 1, 1);
    const tient = j.id === v.tireur && !j.mort, vise = tir && j.id === v.cible && v.cible !== v.tireur, f = j.fin, jeune = f && j.id === v.cible && mort ? recent : 99;
    let o = { ...JAMBES, armes: [TABLE_, TABLE_], tete: regard(p, tireur ? teteDe({ id: v.tireur }) : new Vector3(0, 0.5, 0)), y: ASSIS }, extra = null;
    // chacun respire, et regarde celui qui a le flingue
    o.tete = o.tete.map((x, k) => x + (k === 1 ? sin(t * 0.9 + i * 2) * 0.12 : k === 0 ? sin(t * 1.3 + i) * 0.03 : 0)); o.torse = [sin(t * 1.1 + i) * 0.02, 0, 0];
    if (tient) {
      const s = j.id === moi && v.phase === 'choix' && sel ? sel : tir || (clic && a < 0.8) || (mort && a < 1.6) ? v.cible : null, d = s && ici.get(s);
      if (s === j.id) o = { ...o, armes: [TABLE_, TEMPE], tete: [0.05, -0.25, -0.22] }; else if (d) o = { ...o, armes: [TABLE_, braque(p, teteDe({ id: s }))], tete: regard(p, teteDe({ id: s }), -0.05) }; else o = { ...o, armes: [TABLE_, TIENT] };
      if (tir) { o.tete = o.tete.map((x) => x + (hasard(floor(t * 19) + i) - 0.5) * 0.06); o.x = (hasard(floor(t * 19) + 7) - 0.5) * 0.008; }
      if (v.phase === 'fin') o = { ...o, armes: [HAUT, HAUT], tete: [-0.2, 0, 0], torse: [-0.1, 0, 0] };
      o.main = 'flingue';
    } else if (vise) o = { ...o, pose: 'panique', armes: [PANIQUE, PANIQUE], tete: [-0.1, sin(t * 11) * 0.35, 0], x: sin(t * 37) * 0.006 };
    if (f) { const H = teteDe(j), qui = ici.get(f.par), dir = f.par === j.id || !qui ? versMonde(p, [1, 0, 0]).sub(new Vector3(p.x, 0, p.z)).normalize() : H.clone().sub(teteDe({ id: f.par })).setY(0).normalize();
      const k = (i + 1) % G.length === i ? i : [i - 1, i + 1].filter((n) => n >= 0 && n < G.length).sort((x, y) => (G[x].mort - G[y].mort))[0], voisin = f.comment === 4 && k !== undefined && !G[k].mort ? teteDe(G[k]) : null;
      extra = deces(f.comment, f.graine, p, jeune, H, dir, voisin); o = { ...o, ...extra.pose, y: ASSIS + (extra.pose.y ?? 0) }; delete o.main; if (voisin && !(jeune < 0.6)) tetes.set(G[k].id, f.graine);
    }
    if (j.parti && !j.mort) o.gris = 0.6;
    const r = versMonde(p, [o.x ?? 0, 0, 0]); T.mettre(fils, { ...o, x: r.x, y: o.y ?? ASSIS, z: r.z, ry: p.ry, gris: j.mort ? 0.35 : o.gris ?? 0, sang: extra ? extra.sang : tetes.has(j.id) ? 0.55 : 0, vise: (j.id === moi && v.demande && sel === j.id) || (sel === j.id && j.id !== moi && v.demande) ? 1 : 0, couronne: v.phase === 'fin' && v.gagnant === j.id }, net || jeune < 0.1, t);
    T.poser('chaise', { ...versMonde(p, [0, 0, -0.1]), ry: p.ry });
    if (fils.mains?.flingue) { const g = fils.mains.flingue; g.position.set(...PRISE.pos); g.rotation.set(...PRISE.rot); g.scale.setScalar(1.7); }
    fils.racine.updateMatrixWorld(true);
    if (extra) { // la tête : partie, gonflée, ou en vol ; le cou à vif
      fils.os.head.scale.setScalar(extra.tete);
      if (extra.moignon) { if (!fils.moignon) { fils.moignon = objet('moignon'); fils.os.head.parent.add(fils.moignon); } fils.moignon.position.copy(fils.teteRepos).multiplyScalar(0.9); fils.moignon.visible = true; } else if (fils.moignon) fils.moignon.visible = false;
      if (extra.vol) { const n = fils.os.head.parent; n.updateMatrixWorld(true); fils.os.head.position.copy(n.worldToLocal(V.set(extra.vol.x, extra.vol.y - 0.1, extra.vol.z))); n.getWorldQuaternion(QY); fils.os.head.quaternion.copy(QY.invert().multiply(new Quaternion().setFromEuler(new Euler(extra.vol.tourne, 0.4, extra.vol.tourne * 0.3)))); fils.racine.updateMatrixWorld(true); }
      for (const [nom, q] of extra.parts) T.poser(nom, q);
      const m = f.quand % 8; A.mares.value.set([extra.mare.x, extra.mare.z, extra.mare.r, 0], m * 4);
      if (jeune < 0.12 && f.par === j.id) T.poser('eclair', { ...versMonde(p, [-0.2, 0.8 + ASSIS, 0.05]), s: 1.4, rz: t * 9 });
    } else if (fils.moignon) fils.moignon.visible = false;
    if (tetes.has(j.id) && !j.mort) { const h = new Vector3(); fils.os.head.getWorldPosition(h); T.poser('cervelle', { x: h.x, y: h.y + 0.16, z: h.z, s: 1.6, ry: tetes.get(j.id) }); }
  });
  // l'éclair au bout du canon, quand on tire sur un autre
  if (mort && a < 0.12 && tireur && v.cible !== v.tireur) { const g = c.gens.get(v.tireur)?.mains?.flingue; if (g?.visible) { g.updateMatrixWorld(true); const m = g.localToWorld(new Vector3(0, 0.03, 0.22)); T.poser('eclair', { x: m.x, y: m.y, z: m.z, s: 1.4, rz: t * 9 }); } }
  // personne ne tient le flingue : il traîne sur le tapis
  if (!G.some((j) => j.id === v.tireur && !j.mort) && tireur) T.poser('flingue', { ...versMonde(tireur, [-0.12, TABLE.h + 0.02, 0.34]), rx: PI / 2, ry: tireur.ry + 0.6, s: 1.2 });
  for (const p of [...c.gens.values(), ...T.figurants.values()]) { p.racine.visible = T.vu.has(p); if (!T.vu.has(p)) p.jamais = true; } for (const [n, L] of T.objets) L.forEach((g, i) => { g.visible = i < (T.pris.get(n) ?? 0); });
  // Le cadre : toute la table et les têtes, vus d'un peu haut.
  const e = PENTE, haut = new Vector3(0, cos(e), -sin(e)), pts = [...P.flatMap((p) => [versMonde(p, [0.22, 1.08 + ASSIS, 0]), versMonde(p, [-0.22, 1.08 + ASSIS, 0]), versMonde(p, [0, 1.08 + ASSIS, -0.22]), versMonde(p, [0, 0.62 + ASSIS, -0.3]), versMonde(p, [0, 0.3, 0.32])]), new Vector3(0, TABLE.h - 0.1, TABLE.rz + 0.1), new Vector3(TABLE.r + 0.06, TABLE.h, 0), new Vector3(-TABLE.r - 0.06, TABLE.h, 0), new Vector3(0, PENDU - FIL + 0.12, 0), new Vector3(0.22, PENDU - FIL - 0.02, 0)];
  const X = pts.map((q) => q.x), Y = pts.map((q) => q.dot(haut)), [x0, y0, x1, y1] = rect, k = min((x1 - x0) / (max(...X) - min(...X) + 0.1), (y1 - y0) / (max(...Y) - min(...Y) + 0.08)), cible2 = { k, cx: (max(...X) + min(...X)) / 2, cy: (max(...Y) + min(...Y)) / 2, ox: c.l / 2 - (x0 + x1) / 2, oy: c.h / 2 - (y0 + y1) / 2 };
  const cam = c.cam, u = c.unite, avantCam = new Vector3(0, -sin(e), -cos(e));
  const viser = (V, sx = 0, sy = 0) => { const d = c.h / V.k / 2 / Math.tan((cam.fov * PI) / 360), centre = new Vector3(V.cx, 0, 0).add(haut.clone().multiplyScalar(V.cy)); cam.aspect = c.l / c.h; cam.position.copy(centre).addScaledVector(avantCam, -d); cam.up.set(0, 1, 0); cam.lookAt(centre); cam.setViewOffset(c.l / u, c.h / u, V.ox / u + sx, V.oy / u + sy, c.l / u, c.h / u); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); };
  // la perspective grossit le bord proche de la table : on mesure le cadre réel une fois, et on corrige
  viser(cible2); { const E = pts.map((q) => { const w = q.clone().project(cam); return [((w.x + 1) / 2) * c.l, ((1 - w.y) / 2) * c.h]; }), bx0 = min(...E.map((q) => q[0])), bx1 = max(...E.map((q) => q[0])), by0 = min(...E.map((q) => q[1])), by1 = max(...E.map((q) => q[1])), f = min((x1 - x0) / (bx1 - bx0), (y1 - y0) / (by1 - by0));
    const px = c.l / 2 - cible2.ox, py = c.h / 2 - cible2.oy; cible2.ox -= (x0 + x1) / 2 - px - f * ((bx0 + bx1) / 2 - px); cible2.oy -= (y0 + y1) / 2 - py - f * ((by0 + by1) / 2 - py); cible2.k *= f; }
  if (!vue || fige) vue = { ...cible2 }; else for (const q in vue) vue[q] += (cible2[q] - vue[q]) * 0.5;
  const secoue = mort && a < 0.4 ? (1 - a / 0.4) * 3 : 0; viser(vue, (hasard(t * 60) - 0.5) * secoue, (hasard(t * 60 + 3) - 0.5) * secoue);
  if (!fige) c.n++; c.rendre();
  const ecran = (q) => { const w = q.clone().project(cam); return [((w.x + 1) / 2) * c.l, ((1 - w.y) / 2) * c.h]; };
  return G.map((j, i) => { const p = P[i], [hx, hy] = ecran(versMonde(p, [0, 1.02 + ASSIS, 0])), [bx2, by] = ecran(versMonde(p, [0, 0.5 + ASSIS, 0])), [px, py] = ecran(new Vector3(sin(p.a) * (TABLE.r - 0.1), TABLE.h, cos(p.a) * (TABLE.rz - 0.1))), l = 0.36 * vue.k; return { id: j.id, tete: [hx, hy], boite: [hx - l / 2, hy, l, by - hy], place: [px, py], k: vue.k }; });
}
export const oublier = () => { vue = null; avant = ''; tetes = new Map(); };
