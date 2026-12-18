// La roulette russe : l'écran de jeu. L'hôte fait tourner la partie (roulette/regles.js) et envoie à chacun sa vue ;
// ce fichier dessine la table en 3D (roulette/scene.js) et, par-dessus, les noms, le barillet et le bouton. Mêmes fonctions exportées que soiree.js.
import { Roulette, MIN, ajuster, DUREE } from './roulette/regles.js';
import { scene, oublier, tourner, regarder, baisser } from './roulette/scene.js';
import { toile } from './pixel.js';
import * as G from './gonfle.js';

export { MIN, ajuster };
const $ = (id) => document.getElementById(id), taille = (e) => [e.clientWidth, e.clientHeight], boite = $('salon');
let lien = null, moteur = null, battement = 0, prevu = false; // lien : { partie, compo, theatre, annoncer(texte), redessiner() }
let vue = null, recu = 0, sel = null, dit = '', debut = 0, cibles = [], sieges = [], vibre = '', premiere = false, centre = null;
export const enCours = () => !!vue, finie = () => !vue || vue.phase === 'fin';

/* ---------- Hôte ---------- */
export function lancer(l) { arreter(); lien = l; moteur = new Roulette(l.partie.joueurs, { surChange: diffuser }); battement = setInterval(() => moteur?.tic(), 100); diffuser(); }
// plusieurs changements d'affilée ne font qu'un envoi
function diffuser() { if (prevu) return; prevu = true; queueMicrotask(() => { prevu = false; if (!moteur) return; for (const j of lien.partie.joueurs) { const v = moteur.vue(j.id); if (j.id === 'hote') { recevoir(v); lien.partie.espionner?.(v); } else lien.partie.envoyer(j.id, { t: 'vue', v }); } }); }
export function coupRecu(id, c) { moteur?.coup(id, c); }
export function changement() { moteur?.presents(lien.partie.joueurs.map((j) => j.id)); }
export function rejoindre(l) { if (!moteur) lien = l; }
export function arreter() { clearInterval(battement); moteur = null; vue = sel = null; dit = ''; cibles = []; sieges = []; $('cibles').replaceChildren(); $('roulette').hidden = true; if (lien?.theatre.ouvert) lien.theatre.ouvrir(false); oublier(); }

/* ---------- Vue ---------- */
export function recevoir(v) {
  if (!lien || v?.jeu !== 'roulette' || !Array.isArray(v.gens)) return; const neuf = vue?.k !== v.k, avant = vue?.phase; vue = v;
  if (neuf) { recu = performance.now() - Math.max(0, Math.min(3000, +v.depuis || 0)); if (v.phase !== avant || v.phase === 'choix') debut = performance.now(); if (v.demande) { sel = v.moi; baisser(); } else sel = null; }
  const s = String(v.texte ?? '').slice(0, 320); if (s !== dit) { dit = s; lien.annoncer(s); }
  // le téléphone tremble au coup de feu, fort chez le mort
  if (v.phase === 'mort' && vibre !== v.k + v.cible) { vibre = v.k + v.cible; navigator.vibrate?.(v.cible === v.moi ? [400, 80, 400] : 150); }
  disposer();
}
const age = () => (performance.now() - recu) / 1000, nom = (id) => String(vue.gens.find((j) => j.id === id)?.nom ?? '?');
function disposer() {
  const v = vue; $('roulette').hidden = false; boite.classList.remove('sans-scene'); const choisir = v.demande && !v.puni, L = premiere ? v.gens.filter((j) => !j.mort && !j.parti && j.id !== v.moi) : choisir ? v.gens.filter((j) => !j.mort && !j.parti) : [];
  $('cibles').hidden = !L.length; $('regard').hidden = !premiere; if (cibles.map((b) => b.dataset.id).join() !== L.map((j) => j.id).join()) {
    // toucher quelqu'un : on tourne la tête vers lui (et, à mon tour, je le vise)
    cibles = L.map((j) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = j.id; b.addEventListener('click', () => { if (premiere) regarder(j.id); else if (vue?.demande && !vue.puni) sel = j.id; disposer(); }); return b; }); $('cibles').replaceChildren(...cibles);
  }
  for (const b of cibles) { b.setAttribute('aria-pressed', b.dataset.id === sel); b.setAttribute('aria-label', b.dataset.id === v.moi ? 'Toi' : nom(b.dataset.id)); }
  ranger(); lien.redessiner();
}
// Les boutons invisibles se posent sur les joueurs, en 3D.
function ranger() { const A = boite.getBoundingClientRect(), B = $('cibles').getBoundingClientRect(); for (const b of cibles) { const s = sieges.find((q) => q.id === b.dataset.id); if (s) Object.assign(b.style, { display: s.vu ? '' : 'none', left: s.boite[0] - (B.left - A.left) + 'px', top: s.boite[1] - (B.top - A.top) + 'px', width: s.boite[2] + 'px', height: s.boite[3] + 'px' }); } }
// Glisser le doigt : tourner la tête (la scène suit le doigt).
{ let x = null, y = 0, id = null; const e = $('regard');
  e.addEventListener('pointerdown', (q) => { x = q.clientX; y = q.clientY; id = q.pointerId; try { e.setPointerCapture(id); } catch { /* pas grave */ } });
  e.addEventListener('pointermove', (q) => { if (x === null || q.pointerId !== id) return; const k = 3.2 / Math.max(320, Math.min(boite.clientWidth, boite.clientHeight * 0.8)); tourner((q.clientX - x) * k, (q.clientY - y) * k); x = q.clientX; y = q.clientY; lien?.redessiner(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, () => { x = null; }); }
const vivants = () => vue.gens.filter((j) => !j.mort && !j.parti).length;
export function pied() {
  if (!vue) return null; const { phase, hote, demande, shot } = vue;
  if (demande) return { texte: sel === vue.moi ? 'TIRER SUR MOI' : 'TIRER' }; if (!hote) return null;
  if (phase === 'mort' && shot) return { texte: vivants() < 2 ? 'LE GAGNANT' : 'ON RECHARGE' }; if (phase === 'fin') return { texte: 'CHOIX DES JEUX' }; return null;
}
export function appuyer() { // un double appui ne vaut pas pour l'écran suivant
  const p = pied(); if (!p || p.inactif || performance.now() - debut < 500) return; const v = vue;
  if (v.demande) { const c = { k: v.k, cible: sel ?? v.moi }; if (moteur) moteur.coup('hote', c); else lien.partie.jouer(c); } else if (v.phase === 'fin') lien.partie.montrer('menu'); else moteur?.suite();
}

/* ---------- Dessin ---------- */
export const estrade = () => null, feu = () => false;
export const vif = () => !!vue; // la lampe se balance toujours
export function mesurer() { if (vue) ranger(); }
// Le barillet : six chambres, celles déjà tirées sont vides.
function barillet(x, cx, cy, R, coups, n, t) {
  const r = R * 0.27; x.lineJoin = 'round'; x.fillStyle = '#57565e'; x.strokeStyle = G.C.noir; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.fill(); x.fillStyle = '#3b3a42'; x.beginPath(); x.arc(cx, cy, R * 0.22, 0, 7); x.fill(); x.lineWidth = 3; x.stroke();
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI * 2, X = cx + Math.cos(a) * R * 0.62, Y = cy + Math.sin(a) * R * 0.62, fait = i < coups; x.fillStyle = fait ? '#120806' : i === coups ? G.C.jaune : '#a88a52'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.lineWidth = 3; x.stroke();
    if (fait) { x.strokeStyle = G.C.rouge; x.lineWidth = 3; x.beginPath(); x.moveTo(X - r * 0.5, Y - r * 0.5); x.lineTo(X + r * 0.5, Y + r * 0.5); x.moveTo(X + r * 0.5, Y - r * 0.5); x.lineTo(X - r * 0.5, Y + r * 0.5); x.stroke(); x.strokeStyle = G.C.noir; } }
}
// Du sang qui coule sur l'écran de celui qui vient de mourir.
function coulures(x, l, h, a, g) {
  const q = G.hasard(g); x.fillStyle = '#b0101a'; x.strokeStyle = G.C.noir; x.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const X = q() * l, w = 18 + q() * 34, L = Math.min(h * 0.75, (40 + q() * 120) * Math.min(1, a * 1.4) + a * (20 + q() * 60)); const p = new Path2D(); p.moveTo(X - w, -10); p.lineTo(X + w, -10); p.lineTo(X + w * 0.35, L - w * 0.3); p.arc(X, L - w * 0.3, w * 0.35, 0, Math.PI); p.closePath(); x.stroke(p); x.fill(p); }
  for (let i = 0; i < 6; i++) { const X = q() * l, Y = q() * h * 0.6, r = 10 + q() * 26; x.beginPath(); x.arc(X, Y, r * Math.min(1, a * 4), 0, 7); x.stroke(); x.fill(); }
}
export function image(t) {
  if (!vue) return; const v = vue, [l, h] = taille(boite), couche = l > h, b = $('annonce'), a = age(), fige = t === 0, x = toile($('tapis'), l, h), bas = h - (pied() ? 112 : 30) - 74, haut = couche ? 46 : b.offsetTop + b.offsetHeight - 10;
  const rect = couche ? [l * 0.46, 46, l - 8, h - (pied() ? (v.demande ? 142 : 96) : 20)] : [6, haut, l - 6, bas];
  const r = scene(lien.theatre, v, { rect, t, a, moi: v.moi, sel: v.demande ? sel : null, fige, fp: true }); sieges = r.sieges; centre = r.centre ?? null;
  if (r.premiere !== premiere) { premiere = !!r.premiere; disposer(); } if (premiere && v.demande && !v.puni) sel = centre ?? v.moi; if (cibles.length) ranger();
  // les petits cartons sur le tapis (ou, à la première personne, au-dessus des têtes), écartés pour ne pas se chevaucher
  const pl = sieges.map((s, i) => { const j = v.gens[i], m = j.id === v.moi ? 'Toi' : String(j.nom); return { x: s.place[0], y: s.place[1], w: Math.max(56, Math.min(130, m.length * 13 + 26)), vu: s.place[0] > -900 && !(premiere && j.id === v.moi) }; });
  for (let n = 0; n < 12; n++) for (let i = 0; i < pl.length; i++) for (let k = i + 1; k < pl.length; k++) { const A = pl[i], B = pl[k], dx = B.x - A.x, dy = B.y - A.y, ox = (A.w + B.w) / 2 + 4 - Math.abs(dx), oy = 28 - Math.abs(dy); if (ox > 0 && oy > 0) { if (oy < ox) { const e = (dy < 0 ? -oy : oy) / 2; A.y -= e; B.y += e; } else { const e = (dx < 0 ? -ox : ox) / 2; A.x -= e; B.x += e; } } }
  sieges.forEach((s, i) => { const j = v.gens[i], tient = j.id === v.tireur && !j.mort; if (pl[i].vu) G.plaque(x, j.id === v.moi ? 'Toi' : String(j.nom), pl[i].x, pl[i].y, 22, pl[i].w, { fond: j.mort ? '#8d847a' : tient ? G.C.jaune : G.C.os, style: j.mort ? 'invite' : 'bouton', g: 40 + i * 3, t }); });
  const S = (id) => sieges.find((s) => s.id === id), c = S(v.cible), k = fige ? 9 : Math.floor(a * 12);
  // le viseur, à mon tour : rouge sur quelqu'un
  if (premiere && v.demande) { const X = l / 2, Y = (rect[1] + rect[3]) / 2, on = sel !== v.moi, R = on ? 22 : 16; x.save(); x.lineCap = 'round'; for (const [w, col] of [[9, G.C.noir], [4, on ? G.C.rouge : G.C.os]]) { x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.arc(X, Y, R, 0, 7); for (const [u, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(X + u * (R - 7), Y + q * (R - 7)); x.lineTo(X + u * (R + 9), Y + q * (R + 9)); } x.stroke(); } x.restore(); }
  if (v.phase === 'mort' && c && a < 1.4) { const e = [0.4, 1.5, 1.2, 1.05][k] ?? 1, ici = c.tete[0] > 0 && c.tete[0] < l && c.tete[1] > 0 && c.tete[1] < h && !(premiere && v.cible === v.moi); x.save(); x.translate(ici ? Math.min(l - 95, Math.max(95, c.tete[0])) : l / 2, ici ? Math.max(rect[1] + 60, c.tete[1] - 10) : (rect[1] + rect[3]) / 2); x.scale(e, e); x.rotate(-0.12); G.eclats(x, 160, 160, 0, 0, Math.min(2, k), 7); G.ecrire(x, 'PAN', 0, 18, 54, 200, 'chuteFort'); x.restore(); }
  if (v.phase === 'clic' && c && a < 1.2) G.plaque(x, 'clic.', c.tete[0] > 0 && c.tete[0] < l && !(premiere && v.cible === v.moi) ? Math.min(l - 70, Math.max(70, c.tete[0])) : l / 2, c.tete[0] > 0 && c.tete[0] < l && !(premiere && v.cible === v.moi) ? c.tete[1] - 18 : (rect[1] + rect[3]) / 2 + 60, 30, 120, { fond: G.C.os, style: 'chute', g: 9, t });
  if (v.phase === 'mort' && v.shot && c) { const e = [1.5, 0.9, 1.08][Math.floor((a - DUREE.mort / 1000) * 12)] ?? 1; x.save(); x.translate(l / 2, rect[3] + 40); x.scale(e, e); G.shot(x, v.cible === v.moi ? 'Bois ton shot !' : `${nom(v.cible)} boit un shot`, 48, l - 30, t); x.restore(); }
  else if (v.phase !== 'fin') { // le barillet, et ce qu'on risque au prochain coup
    const R = 30, cx = couche ? l * 0.23 : l / 2 - 70, cy = couche ? h - 60 : rect[3] + 40, n = v.chambres - v.coups;
    x.save(); x.fillStyle = 'rgba(8,5,6,.72)'; x.beginPath(); x.roundRect(cx - R - 8, cy - R - 6, R * 2 + 200, R * 2 + 12, R + 6); x.fill(); x.restore(); barillet(x, cx, cy, R, v.coups, v.chambres, t);
    G.ecrire(x, n <= 1 ? 'Le prochain coup tue' : `1 chance sur ${n} d'y passer`, cx + R + 92, cy + 7, 22, 180, n <= 2 ? 'chuteFort' : 'chute');
  }
  if (v.demande) G.plaque(x, v.puni ? `Puni : ${v.puni === 2 ? 'deux coups' : 'encore un'} sur toi` : premiere ? (sel === v.moi ? 'Sur toi. Relève la tête pour viser quelqu\'un' : `Tu vises ${nom(sel)}. Baisse les yeux pour toi`) : sel === v.moi ? 'Sur toi. Touche quelqu\'un pour le viser' : `Tu vises ${nom(sel)}`, l / 2, (couche ? h - 120 : rect[3] + 2), 28, l - 24, { fond: sel === v.moi ? G.C.os : G.C.rouge, style: sel === v.moi ? 'bouton' : 'chute', g: 12, t });
  if (v.phase === 'mort' && v.cible === v.moi) coulures(x, l, h, a, 17);
}
