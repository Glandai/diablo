// La troupe : les modèles 3D des joueurs, posés dans les décors du club. Aucune histoire ici :
// soit tout le monde est rangé face à nous pour qu'on choisisse, soit on montre celui dont on parle.
import { Vector3 } from 'three';
import { eul, brasVersOs } from '../diable.js';
import { decor as batir, objet, ambiance } from './decors.js';

const { sin, cos, abs, PI, floor } = Math, hasard = (n) => { const v = sin(n * 12.9898) * 43758.5453; return v - floor(v); };

/* ---------- Les poses ---------- */
// Un bras : direction du haut, puis de l'avant-bras, vues depuis le torse (x vers son côté, y en haut, z devant).
const B = (b, a = b, clav = 0, m = a) => ({ b, a, m, clav });
const bras = (s, { b, a, m, clav }) => { const r = ([x, y, z]) => [s * x, y, z + 1e-3]; return { b: r(b), a: r(a), m: r(m), p: abs(m[0]) > 0.75 ? [0, -1, 0.2] : [-s, 0.05, 0.1], clav }; };
const bas = B([0.16, -0.97, 0.04], [0.08, -0.97, 0.22], -0.12), hanche = B([0.72, -0.66, -0.12], [-0.7, -0.6, 0.4], -0.05, [-0.86, -0.3, 0.3]), haut = B([0.62, 0.74, 0.1], [0.2, 0.97, 0.1], 0.25), garde = B([0.35, -0.75, 0.5], [-0.45, 0.75, 0.5]);
const boire = B([0.2, -0.3, 0.8], [-0.55, 0.8, -0.05], 0.1), tendre = B([0.45, -0.7, 0.5], [0.3, 0.35, 0.85]), ballant = B([0.35, -0.9, 0.3]), large = B([0.8, 0.35, 0.3], [0.2, 0.9, 0.35], 0.15), ecran = B([0.25, -0.9, 0.35], [-0.4, 0.05, 0.9]), poing = B([0.35, 0.85, 0.2], [-0.05, 0.9, 0.35], 0.25), tempe = B([0.75, 0.2, 0.35], [-0.75, 0.6, 0.1], 0.15);
const POSES = {
  droit: [bas, bas], une: [bas, hanche], deux: [hanche, hanche], haut: [haut, haut], ballant: [ballant, ballant], panique: [tempe, tempe], garde: [garde, garde],
  trinque: [bas, tendre], boire: [bas, boire], telephone: [bas, ecran], filme: [bas, large], poing: [bas, poing], salut: [large, bas],
  danse0: [haut, large], danse1: [large, haut], danse2: [B([0.8, -0.2, 0.4], [-0.5, 0.5, 0.7]), B([0.8, -0.5, 0], [0.3, -0.8, 0.5])], danse3: [B([0.8, -0.5, 0], [0.3, -0.8, 0.5]), B([0.8, -0.2, 0.4], [-0.5, 0.5, 0.7])],
};
const pretes = new Map();
// pose : le nom, la tête, le torse penché (avant, tour, côté), les cuisses et les genoux.
// `armes` : [gauche, droit], des bras faits sur mesure (B), quand aucune pose nommée ne va.
function squelette({ pose = 'droit', armes = null, tete = [0, 0, 0], torse = [0, 0, 0], cuisses = [0, 0], genoux = [0, 0], ecart = 0 }) {
  let A; if (armes) { A = {}; brasVersOs('L', bras(1, armes[0]), A); brasVersOs('R', bras(-1, armes[1]), A); } else { if (!pretes.has(pose)) { const o = {}, [L, R] = POSES[pose]; brasVersOs('L', bras(1, L), o); brasVersOs('R', bras(-1, R), o); pretes.set(pose, o); } A = pretes.get(pose); }
  const t = torse.map((v) => v / 2);
  return { ...A, hips: eul(), spine: eul(t), chest: eul(t), neck: eul(tete.map((v) => v * 0.35)), head: eul(tete.map((v) => v * 0.75)), thighL: eul([cuisses[0], 0, ecart]), thighR: eul([cuisses[1], 0, -ecart]), shinL: eul([genoux[0], 0, 0]), shinR: eul([genoux[1], 0, 0]) };
}

/* ---------- Ce qu'ils font ---------- */
const danse = (t, i) => { const b = t * 5.2 + i * 1.7, s = sin(b); return { pose: i % 2 ? (s > 0 ? 'danse0' : 'danse1') : s > 0 ? 'danse2' : 'danse3', torse: [0.06, s * 0.22, s * 0.16], tete: [0.12 * sin(b * 2), 0, -s * 0.2], y: abs(cos(b)) * 0.06, cuisses: [s > 0 ? -0.5 : 0, s > 0 ? 0 : -0.5], genoux: [s > 0 ? 0.8 : 0, s > 0 ? 0 : 0.8], ry: sin(b / 2) * 0.35 }; };
const pogo = (t) => { const b = abs(sin(t * 5.4)); return { pose: 'poing', y: b * 0.07, torse: [0.1 - b * 0.08, 0, 0], tete: [0.25 - b * 0.35, 0, 0], cuisses: [-0.12 * (1 - b), -0.12 * (1 - b)], genoux: [0.25 * (1 - b), 0.25 * (1 - b)] }; };
// Au repos : chacun bat la mesure, et change d'occupation toutes les quatre secondes.
function traine(t, i) {
  const q = t / 4 + i * 0.37, n = floor(q), f = q - n, k = floor(hasard(n * 3.1 + i * 7.7) * 9), s = sin(t * 5.2 + i * 2), base = { torse: [0.02 * abs(s), 0, sin(t * 1.8 + i) * 0.04], tete: [0.07 * abs(s), sin(t * 0.7 + i * 2) * 0.14, 0], y: abs(s) * 0.008 };
  if (!t) return { pose: ['droit', 'une', 'deux'][i % 3] };
  if (k === 0) return { ...base, pose: f > 0.25 && f < 0.6 ? 'boire' : 'trinque', tete: f > 0.25 && f < 0.6 ? [-0.35, 0, 0] : base.tete, main: 'gobelet' };
  if (k === 1) return { ...base, pose: 'telephone', tete: [0.32, 0.12, 0], main: 'telephone' };
  if (k === 2) return { ...base, pose: 'filme', tete: [-0.05, -0.25, 0.08], torse: [0, sin(t * 1.5) * 0.12, 0], main: 'telephone' };
  if (k === 3) return pogo(t + i); if (k === 4) { const d = danse(t, i); return { ...d, ry: 0, y: d.y * 0.5, torse: d.torse.map((v) => v * 0.6) }; }
  if (k === 5) return { ...base, pose: 'une', tete: [0.02, f < 0.5 ? 0.6 : -0.6, 0] }; // il surveille ses voisins
  return { ...base, pose: ['droit', 'une', 'deux', 'droit'][(n + i) % 4] };
}
// On l'a choisi pour lui casser la gueule : il comprend.
const panique = (t) => ({ pose: 'panique', torse: [-0.08, sin(t * 24) * 0.05, 0], tete: [-0.1, sin(t * 11) * 0.35, 0], x: sin(t * 37) * 0.006, cuisses: [-0.12, -0.12], genoux: [0.3 + sin(t * 26) * 0.06, 0.3 - sin(t * 26) * 0.06], y: -0.012 });
const creve = (t, i = 0) => ({ pose: 'ballant', torse: [0.12, 0, 0.05 + sin(t * 0.9 + i) * 0.02], tete: [0.22, 0, 0.2], genoux: [0.12, 0.2], cuisses: [-0.06, -0.1] });

/* ---------- La troupe ---------- */
const LARGE = 0.46, MARCHE = 0.56, FOND = 0.46, BRAISE = [1, 0.62, 0.25], NEONS = [[1, 0.16, 0.42], [0.62, 0.92, 0.16], [0.5, 0.22, 1], [0.12, 0.8, 0.78]];
export { B, squelette };
export class Theatre {
  constructor(cellule) { this.c = cellule; this.lieux = new Map(); this.figurants = new Map(); this.objets = new Map(); this.places = new Map(); this.visee = null; this.vue = null; this.cle = ''; this.ombre = 0; }
  ouvrir(oui) { const c = this.c; c.joue = oui; c.mur.visible = !oui; for (const m of c.marches) if (oui) m.visible = false; for (const p of c.gens.values()) { p.racine.visible = !oui; p.racine.rotation.set(0, 0, 0); p.x = null; p.age = 99; const u = p.mat.uniforms; u.gris.value = u.sang.value = u.vise.value = 0; for (const a of [p.couronne, ...Object.values(p.mains ?? {})]) if (a) a.visible = false; for (const k of ['shinL', 'shinR', 'spine', 'chest', 'thighL', 'thighR', 'hips']) p.os[k].quaternion.identity(); p.os.hips.position.copy(p.hanches); p.os.head.scale.set(1, 1, 1); if (p.teteRepos) p.os.head.position.copy(p.teteRepos); if (p.moignon) p.moignon.visible = false; if (p.plaies) p.plaies.visible = false; } if (!oui) { ambiance.contre.value.set(...BRAISE); for (const d of this.lieux.values()) d.visible = false; for (const f of this.figurants.values()) f.racine.visible = false; for (const L of this.objets.values()) for (const g of L) g.visible = false; this.vue = null; this.cle = ''; c.ranger(); } else for (const m of c.marches) m.visible = false; this.ouvert = oui; }
  fig(nom, i) { const k = nom + i; let f = this.figurants.get(k); if (!f) { f = this.c.incarner({ nom: nom || '?', dessin: null }); f.racine.rotation.order = 'ZXY'; this.figurants.set(k, f); } return f; }
  // Le cadre : un rectangle de l'écran (px) où doit tenir une boîte (unités) posée au sol.
  viser([x0, y0, x1, y1], l, h, plongee = 0.6, bas = -0.08) { const c = this.c, k = Math.min((x1 - x0) / l, (y1 - y0) / h), cy = bas + (y1 - y0) / k / 2; this.visee = { k, cy: Math.min(cy, bas + h / 2 + 0.25 * ((y1 - y0) / k - h)), ox: c.l / 2 - (x0 + x1) / 2, oy: c.h / 2 - (y0 + y1) / 2, haut: plongee }; if (!this.vue) this.vue = { ...this.visee }; }
  cadrer(v, dx = 0, dy = 0) { const { c } = this, cam = c.cam, d = c.h / v.k / 2 / Math.tan((cam.fov * PI) / 360), u = c.unite; cam.aspect = c.l / c.h; cam.position.set(0, v.cy + v.haut, d); cam.lookAt(0, v.cy, 0); cam.setViewOffset(c.l / u, c.h / u, v.ox / u + dx, v.oy / u + dy, c.l / u, c.h / u); cam.updateMatrixWorld(); }
  // Range les joueurs comme dans la cellule et rend, pour chacun, sa place à l'écran.
  aligner(gens, rect) {
    const n = gens.length, [x0, y0, x1, y1] = rect; let m = null; for (let r = 1; r <= 3; r++) { const col = Math.ceil(n / r), k = Math.min((x1 - x0) / (Math.max(col, 1.6) * LARGE + 0.04), (y1 - y0) / (1.2 + (r - 1) * MARCHE)); if (!m || k > m.k * 1.02) m = { r, col, k }; }
    const { r, col } = m; this.rangs = r; this.places.clear(); gens.forEach((g, i) => { const q = floor(i / col), la = Math.min(col, n - q * col); this.places.set(g.id, { x: ((i % col) - (la - 1) / 2) * LARGE, y: q * MARCHE, z: 0.2 - q * FOND, q }); });
    this.viser(rect, Math.max(col, 1.6) * LARGE + 0.04, 1.2 + (r - 1) * MARCHE, 0.35, -0.04); this.cadrer(this.visee); const c = this.c, P = (x, y, z) => { const v = new Vector3(x, y, z).project(c.cam); return [((v.x + 1) / 2) * c.l, ((1 - v.y) / 2) * c.h]; };
    return gens.map((g) => { const p = this.places.get(g.id), [a, b] = P(p.x - LARGE / 2, p.y + 1.03, p.z), [d, e] = P(p.x + LARGE / 2, p.y + (p.q ? 0.42 : 0.1), p.z); return { x: a, y: b, l: d - a, h: e - b, q: p.q }; });
  }
  // v : { mode: 'montre' | 'pions' | 'vide', montre: { ids, role, mort, attaque, vip }, decor, jour, peur, a, t, gens, sombre, sel, vip, rect, couche, fige }
  image(v) {
    const c = this.c; if (!c.modele) return; if (!this.ouvert) this.ouvrir(true); const { t, fige, montre: M } = v, lieu = v.decor, a = fige ? 9 : v.a, n = M ? M.ids.length + (M.role ? 1 : 0) : 0;
    if (!this.lieux.has(lieu)) { const d = batir(lieu); c.scene.add(d); this.lieux.set(lieu, d); } for (const [k, d] of this.lieux) d.visible = k === lieu;
    if (v.mode !== 'pions') this.viser(v.rect, M ? n * 0.5 : 1.5, M ? (M.vip ? 1.34 : M.attaque ? 0.72 : 1.14) : 1.7, M ? 0.3 : 0.6, M?.attaque ? 0.36 : -0.05); // attaqué : en buste, pour reconnaître sa tête
    const cle = v.cle + v.mode, coupe = cle !== this.cle; this.cle = cle; if (fige || (coupe && v.mode !== 'pions')) this.vue = { ...this.visee };
    this.vu = new Set(); this.pris = new Map(); this.n = 0; const A = ambiance, club = lieu === 'club', basse = (t * 2.15) % 1; A.ombres.value.fill(0); A.mares.value.fill(0); A.taches.value.fill(0); A.t.value = t; A.jour.value = v.jour ? 1 : 0; A.fete.value = club && !fige ? 1 : 0; A.basse.value = fige ? 0.5 : (1 - basse) ** 2; A.contre.value.set(...(club && !fige ? NEONS[floor(t * 2) % 4] : BRAISE));
    this.ombre += (v.sombre - this.ombre) * (fige || coupe ? 1 : 0.4); A.sombre.value = this.ombre; const net = coupe || fige; this.postes = [];
    if (club) this.fete(v, t);
    if (M) { // celui dont on parle, et la place de sa carte à côté
      const place = (v.rect[2] - v.rect[0]) / n, k = this.visee.k, sol = Math.min(v.rect[3], (v.rect[1] + v.rect[3]) / 2 + this.visee.cy * k + 4), o = Math.min(1, a * 3), s = o * o * (3 - 2 * o);
      M.ids.forEach((id, i) => {
        const X = (place / k) * (i - (n - 1) / 2), y = M.vip ? 0.16 : 0, sang = M.mort ? 0.84 : M.attaque ? 0.62 : 0; this.postes.push({ id, x: v.rect[0] + place * (i + 0.5), sol, tete: sol - k * 1.02 }); if (M.vip) this.poser('caisse', { x: X, y: 0.08, sx: 0.6, sy: 0.16, sz: 0.4 });
        const p = M.shot ? { ...creve(t), pose: t % 3 < 1.3 ? 'trinque' : t % 3 < 2 ? 'boire' : 'ballant', tete: t % 3 >= 1.3 && t % 3 < 2 ? [-0.4, 0, 0] : [0.1, 0, 0.16], main: 'shot' } : M.mort ? creve(t) : M.attaque ? { ...panique(t), tete: [0, 0, 0.14] } : M.vip ? { ...pogo(t), pose: 'haut' } : traine(t, i);
        this.mettre(id ?? this.fig('?', i), { ...p, x: X + (p.x ?? 0), y: y + (p.y ?? 0), sang, couronne: M.vip || (!!id && v.vip === id) }, net, t);
        if (sang) { A.mares.value.set([X + 0.02, 0.12, (M.mort ? 0.42 : 0.24) * s, 0], i * 4); if (i < 3) { A.taches.value.set([X * 1.5 - 0.16, 1.02, 0.34 * s, 0.5 * s], i * 8); if (M.mort) A.taches.value.set([X * 1.5 + 0.3, 0.66, 0.2 * s, 0.3 * s], i * 8 + 4); } }
      });
    }
    if (v.mode === 'pions') {
      for (let i = 1; i < this.rangs; i++) this.poser('caisse', { y: (MARCHE * i) / 2, z: 0.2 - FOND * i, sx: 12, sy: MARCHE * i, sz: FOND * 0.98 });
      const S = v.sel.length === 1 ? this.places.get(v.sel[0]) : null;
      v.gens.forEach((g, i) => {
        const p = this.places.get(g.id); if (!p) return; const s = v.sel.includes(g.id), mou = g.mort ? creve(t, i) : g.gagne ? { ...danse(t, i), ry: 0 } : s ? (v.peur ? panique(t) : { ...pogo(t), pose: 'haut' }) : traine(t, i); if (S && !s && !g.mort && !g.gagne) mou.tete = [0.04, Math.max(-0.75, Math.min(0.75, (S.x - p.x) * 1.4)), 0]; // les autres se tournent vers lui
        this.mettre(g.id, { ...mou, x: p.x + (mou.x ?? 0), y: p.y + (mou.y ?? 0), z: p.z, gris: g.mort ? 1 : g.parti ? 0.6 : 0, sang: g.mort ? 0.8 : 0, vise: s ? 1 : 0, couronne: v.vip === g.id }, net, t); if (s && v.fleche !== false) this.poser('fleche', { x: p.x, y: p.y + (v.vip === g.id ? 1.2 : 1.06) + abs(sin(t * 6)) * 0.07, z: p.z + 0.02, s: 0.62 });
      });
    }
    for (const p of [...c.gens.values(), ...this.figurants.values()]) { p.racine.visible = this.vu.has(p); if (!this.vu.has(p)) p.jamais = true; } for (const [n, L] of this.objets) L.forEach((g, i) => { g.visible = i < (this.pris.get(n) ?? 0); });
    const w = this.vue, z = this.visee; for (const k in z) w[k] += (z[k] - w[k]) * 0.5; this.cadrer(w); if (!fige) c.n++; c.rendre(); this.bouge = a < 1.2 || abs(w.k - z.k) > 1;
  }
  // Le club vit tout seul : la boule, les lasers, et la foule qui saute dans le noir quand la piste est libre.
  fete(v, t) {
    this.poser('facettes', { x: 0, y: 1.86, z: -1.7, s: 0.8, ry: t * 0.8 }); for (let i = 0; i < 6; i++) this.poser(['laser', 'laserR', 'laserV'][i % 3], { x: (i - 2.5) * 0.5, y: 2.5, z: -1.45 - (i % 2) * 0.3, rz: sin(t * 0.9 + i * 1.3) * 0.75, sy: t && hasard(floor(t * 2.15) + i * 9) > 0.35 ? 1 : 1e-3 });
    if (v.mode === 'pions') return; for (let i = 0; i < 13; i++) { const s = abs(sin(t * 6.75 + (i % 3) * 0.25)); this.poser('fan' + (i % 3), { x: (i - 6) * 0.29 + hasard(i) * 0.1, y: s * 0.07 - 0.04, z: -1.2 - (i % 2) * 0.3, ry: sin(t * 2 + i) * 0.3, rz: sin(t * 3.4 + i * 2) * 0.07, s: 0.78 + hasard(i + 40) * 0.14 }); }
  }
  poser(nom, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s }) { const i = this.pris.get(nom) ?? 0; this.pris.set(nom, i + 1); let L = this.objets.get(nom); if (!L) this.objets.set(nom, (L = [])); let g = L[i]; if (!g) { g = L[i] = objet(nom); this.c.scene.add(g); } g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.set(sx || 1e-3, sy || 1e-3, sz || 1e-3); }
  tenir(p, nom) { p.mains ??= {}; for (const k in p.mains) p.mains[k].visible = k === nom; if (!nom || p.mains[nom]) return; const g = objet(nom); g.rotation.x = PI / 2; g.position.set(-0.05, -0.03, 0); p.os.handR.add(g); p.mains[nom] = g; }
  mettre(qui, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, gris = 0, sang = 0, vise = 0, couronne, main = null, ...pose }, net, t) {
    const p = typeof qui === 'string' ? this.c.gens.get(qui) : qui; if (!p) return; this.vu.add(p); const R = p.racine, S = squelette(pose), k = net || p.jamais ? 1 : 0.55; p.jamais = false;
    for (const b in S) if (p.os[b]) { if (k === 1) p.os[b].quaternion.copy(S[b]); else p.os[b].quaternion.slerp(S[b], k); } p.os.chest.position.y = p.torse.y + [0, 1, 2, 2, 1, 0][floor(t * 6 + p.g) % 6] * 0.0028;
    R.rotation.order = 'ZXY'; R.rotation.set(rx, ry, rz); R.position.set(x, y, z);
    const u = p.mat.uniforms; u.gris.value = gris; u.sang.value = sang; u.vise.value = vise; this.tenir(p, main);
    if (couronne && !p.couronne) { p.couronne = objet('couronne'); p.couronne.position.set(0, 0.255, 0); p.os.head.add(p.couronne); } if (p.couronne) p.couronne.visible = !!couronne;
    const pied = y > 0.3 && this.rangs > 1 && this.places.get(qui)?.y ? this.places.get(qui).y : 0, d = y - pied; if (this.n < 16) ambiance.ombres.value.set([x, pied, z + 0.02, Math.max(0.2, 1 - d * 0.35)], this.n++ * 4);
  }
}
