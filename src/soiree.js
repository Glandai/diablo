// Le club : l'écran de jeu du loup-garou. L'hôte fait tourner les règles (club/regles.js) et envoie à chacun sa vue ;
// ce fichier dessine la vue reçue et renvoie les choix du joueur.
import { Soiree, MIN, ajuster, plafond } from './club/regles.js';
import { ROLES } from './club/roles.js';
import { VUE } from './club/textes.js';
import { toile } from './pixel.js';
import * as G from './gonfle.js';

export { MIN, ajuster, plafond };
const $ = (id) => document.getElementById(id), taille = (e) => [e.clientWidth, e.clientHeight];
let lien = null, moteur = null, battement = 0, prevu = false; // lien : { partie, compo, theatre, annoncer(texte), redessiner() }
let vue = null, sel = [], question = '', dit = '', parole = 0, retournee = false, pivot = 0, pressee = null, pions = [], boutons = [], debut = 0;
export const enCours = () => !!vue, finie = () => !vue || vue.phase === 'fin';

/* ---------- Hôte ---------- */
export function lancer(l) {
  arreter(); lien = l; const p = l.partie; moteur = new Soiree(p.joueurs, { compo: l.compo, surChange: diffuser }); battement = setInterval(() => moteur?.tic(), 500); diffuser();
}
// plusieurs changements d'affilée ne font qu'un envoi
function diffuser() { if (prevu) return; prevu = true; queueMicrotask(() => { prevu = false; if (!moteur) return; for (const j of lien.partie.joueurs) { const v = moteur.vue(j.id); if (j.id === 'hote') { recevoir(v); lien.partie.espionner?.(v); } else lien.partie.envoyer(j.id, { t: 'vue', v }); } }); }
export function coupRecu(id, c) { moteur?.coup(id, c); }
export function changement() { if (moteur) { moteur.presents(lien.partie.joueurs.map((j) => j.id)); diffuser(); } }
export function arreter() { clearInterval(battement); moteur = null; vue = null; dit = question = ''; sel = []; retournee = false; fermerTiroir(); if (lien?.theatre.ouvert) lien.theatre.ouvrir(false); pions = []; $('pions').replaceChildren(); $('soiree').hidden = true; }
export function rejoindre(l) { if (!moteur) lien = l; }

/* ---------- Vue ---------- */
const jouer = (ok, s = sel) => { const c = { k: vue.k, sel: s, ok }; if (moteur) moteur.coup('hote', c); else lien.partie.jouer(c); };
export function recevoir(v) {
  if (!lien || !Array.isArray(v?.gens)) return; const q = v.q, cle = v.k + '|' + (q?.type ?? '') + '|' + (q && !q.fait ? q.texte : '');
  if (vue?.k !== v.k) { retournee = false; pivot = 0; }
  if (cle !== question) { question = cle; sel = [...(q?.sel ?? [])]; pressee = null; debut = performance.now(); } vue = v; parler(); disposer();
}
function parler() {
  const v = vue, m = v.moi; let s = v.texte ?? v.q?.texte ?? "T'arrives trop *tard*. Regarde par le trou de la serrure, comme d'habitude.";
  if (v.q?.fiche && !v.q.fait && retournee) s = m?.complices?.length ? `Avec toi : ${m.complices.map((n) => `*${String(n).replaceAll('*', '').replaceAll(' ', '* *')}*`).join(', ')}. Les autres savent *rien*.` : VUE;
  s = String(s).slice(0, 320); if (s === dit) return; dit = s; parole++; lien.annoncer(s);
}
// fiche : ma carte au début ; montre : quelqu'un, et sa carte ; pions : tout le monde, à toucher ; estrade : le diable parle.
const mode = () => { const { q, phase, votes, montre } = vue; if (q?.fiche && !q.fait) return 'fiche'; if (montre) return 'montre'; if (phase === 'debat' || phase === 'fin' || votes || (q?.type === 'pion' && !q.fait)) return 'pions'; return 'estrade'; };
const presents = () => (vue.q?.seuls ? vue.gens.filter((j) => vue.q.seuls.includes(j.id)) : vue.gens);
function disposer() {
  const v = vue, m = mode(), q = v.q, L = presents(), actif = q && !q.fait; $('soiree').hidden = false;
  $('pions').hidden = m !== 'pions'; $('estrade').hidden = m !== 'estrade'; $('fiche').hidden = m !== 'fiche'; $('options').hidden = !(actif && q.type === 'option'); $('ma-carte').hidden = !v.moi || v.tour < 1 || v.phase === 'fin'; if ($('ma-carte').hidden) fermerTiroir();
  $('sens').hidden = !(actif && (q.type === 'pion' || q.type === 'option') && v.phase === 'tour'); $('soiree').classList.toggle('choix', !$('options').hidden); $('soiree').classList.toggle('pied', !!pied());
  if (m === 'pions' && pions.map((b) => b.dataset.id).join() !== L.map((j) => j.id).join()) {
    pions = L.map((j) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = j.id; b.append(document.createElement('canvas')); b.addEventListener('pointerdown', () => choisir(j.id)); b.addEventListener('click', (e) => { if (!e.detail) choisir(j.id); }); return b; }); $('pions').replaceChildren(...pions);
  }
  // On ne grise jamais ceux qu'on n'a pas le droit de toucher : vu de loin, tous les écrans doivent se ressembler.
  if (m === 'pions') { const libre = q?.type === 'pion' && !q.fait; for (const b of pions) { const j = v.gens.find((k) => k.id === b.dataset.id); b.disabled = !libre || (j.mort && !q.cibles.includes(j.id)); b.setAttribute('aria-pressed', sel.includes(j.id)); b.setAttribute('aria-label', j.nom + (j.mort ? ', éliminé' : '') + (j.role ? ', ' + ROLES[j.role]?.nom : '')); } ranger(); }
  if (!$('options').hidden && $('options').dataset.cle !== question) {
    $('options').dataset.cle = question; boutons = (q.options ?? []).slice(0, 3).map((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gros'; b.disabled = !!o.inactif; b.o = o; b.setAttribute('aria-label', o.texte); b.append(document.createElement('canvas')); for (const [e, p] of [['pointerdown', o.id], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) b.addEventListener(e, () => { pressee = p; lien.redessiner(); }); b.addEventListener('click', () => { if (performance.now() - debut > 500) jouer(true, [o.id]); }); return b; }); $('options').replaceChildren(...boutons);
  }
  lien.redessiner();
}
// Les joueurs se rangent en 3D ; chaque bouton se pose exactement sur le sien.
function ranger() {
  const e = $('pions'), [l, h] = taille(e); if (!l || !h || !vue) return; const a = $('salon').getBoundingClientRect(), b = e.getBoundingClientRect(), x = b.left - a.left, y = b.top - a.top;
  lien.theatre.aligner(presents(), [x, y, x + l, y + h]).forEach((r, i) => { const p = pions[i]; if (p) Object.assign(p.style, { left: r.x - x + 'px', top: r.y - y + 'px', width: r.l + 'px', height: r.h + 'px', zIndex: 3 - r.q }); });
}
function choisir(id) {
  const q = vue?.q; if (q?.type !== 'pion' || q.fait) return; if (!q.cibles.includes(id)) { dit = ''; return lien.annoncer(vue.gens.find((j) => j.id === id)?.mort ? "Déjà *mort*. Laisse refroidir." : "Pas *possible*. Choisis quelqu'un d'autre."); }
  sel = sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id].slice(-(q.nb ?? 1)); if (q.marques) jouer(false); disposer();
}
export function pied() {
  if (!vue || tiroir) return null; const { q, phase, hote } = vue;
  if (phase === 'recit') return hote ? { texte: 'LA SUITE' } : null; if (phase === 'debat') return hote ? { texte: 'ON VOTE' } : null; if (phase === 'fin') return hote ? { texte: 'CHOIX DES JEUX' } : null;
  if (!q || q.fait) return null; if (q.type === 'pion' && q.blanc && !sel.length) return { texte: 'VOTE BLANC', sombre: true }; if (q.type === 'pion') return { texte: 'VALIDER', inactif: sel.length !== (q.nb ?? 1) }; if (q.type === 'ok') return { texte: String(q.bouton ?? 'OK'), inactif: q.fiche && !retournee }; return null;
}
export function appuyer() { const p = pied(); if (!p || p.inactif || performance.now() - debut < 500) return; const { phase } = vue; // un double appui ne répond pas à la question suivante
  if (phase === 'recit' || phase === 'debat') moteur?.suite(); else if (phase === 'fin') lien.partie.montrer('menu'); else jouer(true); }
const retourner = () => { if (!vue?.q?.fiche || vue.q.fait) return; retournee = !retournee; pivot = 0; parler(); disposer(); };
$('fiche').addEventListener('pointerdown', retourner); $('fiche').addEventListener('click', (e) => { if (!e.detail) retourner(); });

/* ---------- Revoir sa carte ---------- */
// Un tiroir en haut de l'écran : on touche, il prévient, on tire la carte vers le bas, on la repousse vers le haut.
// `pos` : 0 rangée, APERCU le dos dépasse, 1 descendue (elle se retourne en chemin).
const APERCU = 0.24; let tiroir = null;
function ouvrirTiroir() { if (!vue?.moi || tiroir) return; tiroir = { pos: 0, cible: APERCU, doigt: null }; $('tiroir').hidden = false; $('ma-carte').setAttribute('aria-expanded', 'true'); $('tiroir').focus({ preventScroll: true }); glisser(); lien.redessiner(); }
function fermerTiroir() { if (!tiroir) return; tiroir = null; $('tiroir').hidden = true; $('ma-carte').setAttribute('aria-expanded', 'false'); lien?.redessiner(); }
function glisser() { // la carte rejoint sa place, image par image, sans traîner
  const d = tiroir; if (!d) return; if (!d.doigt) { d.pos += (d.cible - d.pos) * 0.34; if (Math.abs(d.cible - d.pos) < 0.012) d.pos = d.cible; if (!d.cible && d.pos < 0.03) return fermerTiroir(); } peindreTiroir(); if (d.doigt || d.pos !== d.cible) requestAnimationFrame(glisser); else d.calme = true;
}
const viser = (c) => { const d = tiroir; if (!d) return; d.cible = c; d.doigt = null; if (d.calme) { d.calme = false; requestAnimationFrame(glisser); } $('tiroir').setAttribute('aria-label', c === 1 ? lecture() : 'Planque ton écran. Touche pour descendre ta carte.'); };
const lecture = () => { const r = ROLES[vue?.moi?.role]; return r ? `${r.nom}, ${r.vrai}. ${r.court} ${notes().join(' ')} Touche pour la ranger.` : ''; };
const notes = () => { const m = vue?.moi, C = m?.complices ?? []; return [...(C.length ? [`Avec toi : ${C.join(', ')}`] : []), ...(m?.notes ?? []).slice(-4)].map((n) => String(n).replaceAll('*', '')); };
$('ma-carte').addEventListener('click', ouvrirTiroir);
$('tiroir').addEventListener('pointerdown', (e) => { const d = tiroir; if (!d) return; e.preventDefault(); $('tiroir').setPointerCapture?.(e.pointerId); d.doigt = { y: e.clientY, pos: d.pos, bouge: 0 }; if (d.calme) { d.calme = false; requestAnimationFrame(glisser); } });
$('tiroir').addEventListener('pointermove', (e) => { const f = tiroir?.doigt; if (!f) return; const dy = e.clientY - f.y; f.bouge = Math.max(f.bouge, Math.abs(dy)); tiroir.pos = Math.max(0, Math.min(1.04, f.pos + dy / (innerHeight * 0.5))); });
for (const n of ['pointerup', 'pointercancel']) $('tiroir').addEventListener(n, () => { const d = tiroir, f = d?.doigt; if (!f) return; const ouvert = f.pos > 0.6; viser(f.bouge < 8 ? (ouvert ? 0 : 1) : ouvert ? (d.pos < 0.86 ? 0 : 1) : d.pos > f.pos + 0.12 ? 1 : d.pos < f.pos - 0.05 ? 0 : APERCU); });
$('tiroir').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viser(tiroir?.cible === 1 ? 0 : 1); } else if (e.key === 'Escape') viser(0); });
$('tiroir').addEventListener('contextmenu', (e) => e.preventDefault());
let heure = 0;
function peindreTiroir() {
  const d = tiroir, r = ROLES[vue?.moi?.role]; if (!d || !r) return; const e = $('tiroir'), [l, h] = taille(e), x = toile(e.firstElementChild, l, h), couche = l > h, N = notes(), p = d.pos, w = Math.min(l * 0.72, 300, (h - (couche ? 24 : 120 + N.length * 30)) / 1.42), c = w * 1.42, t = heure;
  x.fillStyle = `rgba(14,6,12,${Math.min(0.86, 0.62 + p * 0.24)})`; x.fillRect(0, 0, l, h); const haut = couche ? 10 : 34, y = -c * 0.84 * (1 - p) + haut * p, k = Math.max(-1, Math.min(1, ((p - 0.45) / 0.22) * 2 - 1)), X = couche && N.length ? l * 0.32 : l / 2;
  if (p < 0.5) { const Y = Math.max(h * 0.56, y + c + 60), b = [0, 4, 9, 4][Math.floor(t * 8) % 4]; x.globalAlpha = Math.max(0, 1 - Math.max(0, p - APERCU) * 5); G.plaque(x, 'Planque ton écran !', l / 2, Y, 46, l - 30, { fond: G.C.rouge, style: 'chute', g: 8, t }); G.ecrire(x, 'Puis tire la carte vers le bas', l / 2, Y + 60, 20, l - 40, 'chute'); for (const [g, a] of [[13, G.C.noir], [6, G.C.os]]) { x.strokeStyle = a; x.lineWidth = g; x.beginPath(); x.moveTo(l / 2 - 14, y + c + 14 + b); x.lineTo(l / 2, y + c + 27 + b); x.lineTo(l / 2 + 14, y + c + 14 + b); x.stroke(); } x.globalAlpha = 1; }
  x.save(); x.translate(X - w / 2, y); G.carte(x, w, c, t, { jeu: r, g: 70, tour: k, penche: (1 - p) * 0.03 }); x.restore();
  if (p > 0.8) { x.globalAlpha = (p - 0.8) / 0.2; N.forEach((n, i) => G.plaque(x, n, couche ? l * 0.72 : l / 2, (couche ? h / 2 - N.length * 16 : y + c + 22) + i * 32, 25, couche ? l * 0.5 : l - 20, { g: 20 + i, t })); if (!couche) G.ecrire(x, 'Repousse-la vers le haut', l / 2, h - 22, 18, l - 40, 'chute'); x.globalAlpha = 1; }
}

/* ---------- Dessin ---------- */
export const estrade = () => (vue && !tiroir && mode() === 'estrade' ? { el: $('estrade'), pose: vue.pose ?? (vue.q?.fait ? 'hanches' : 'pointe'), n: parole, longueur: dit.length } : null);
export function mesurer() { if (vue && mode() === 'pions') ranger(); if (tiroir) peindreTiroir(); }
const PIVOT = [0.12, 0.6, 1.07, 0.97], OMBRE = { pions: 0.36, fiche: 0.5, estrade: 0.15, montre: 0.2 };
const moment = (v) => (v.phase === 'fin' || !v.tour ? '' : `${/^(tour|secret)$/.test(v.phase) ? 'Soir' : 'Matin'} ${v.tour}`);
// La scène 3D et, par-dessus, en 2D : les noms, la carte, le shot à boire.
function jouerScene(v, m, t, a) {
  const [l, h] = taille($('soiree')), couche = l > h, b = $('annonce'), M = m === 'montre' ? v.montre : null, choix = !$('options').hidden, aGauche = couche && choix, haut = couche && !aGauche ? 46 : Math.max(b.offsetTop + b.offsetHeight - 8, $('sens').hidden ? 0 : $('sens').offsetTop + 34), pieds = choix && !couche ? $('options').offsetHeight + 20 : pied() ? 96 : 26, bas = h - pieds - (M ? 34 + (M.attaque ? 28 : 0) + (M.shot ? 54 : 0) : 8);
  const rect = aGauche ? [0, haut, l * 0.46, bas] : couche ? [l * 0.46, haut, l, bas] : [0, haut, l, bas], T = lien.theatre, x = toile($('theatre'), l, h);
  T.image({ mode: m === 'montre' || m === 'pions' ? m : 'vide', montre: M, decor: v.decor, jour: /^(election|debat|vote|egalite|heritier|videur|fin)$/.test(v.phase) || !!v.votes, peur: /^(vote|videur)$/.test(v.phase) || /^(agresseur|barman)$/.test(v.role), a, t, gens: m === 'pions' ? presents() : v.gens, sombre: OMBRE[m], sel: v.q?.type === 'pion' ? sel : [], vip: v.vip, rect, couche, fige: t === 0, cle: v.k + m + (v.q?.texte ?? '') });
  if (!M) return; const L = T.postes, place = (rect[2] - rect[0]) / (L.length + (M.role ? 1 : 0));
  for (const { id, x: X, tete, sol } of L) { const j = v.gens.find((g) => g.id === id); G.plaque(x, j ? String(j.nom) + (M.role && M.mort ? ' était' : '') : '???', X, sol + 14, 30, place - 8, { fond: M.mort ? '#9a8f84' : G.C.os, g: 5, t }); if (M.voix?.[id]) G.plaque(x, `${M.voix[id]} voix`, X + place * 0.24, tete - 10, 26, place * 0.5, { fond: G.C.rouge, style: 'chute', g: 9, t }); }
  const cx = (rect[0] + rect[2]) / 2, r = ROLES[M.role], e = t === 0 ? 9 : Math.floor(a * 12);
  if (M.attaque) G.plaque(x, "s'est fait attaquer", cx, L[0].sol + 43, 27, place - 20, { fond: G.C.rouge, style: 'chute', g: 6, t });
  if (r && e > 1) { const H = rect[3] + 28 - rect[1], w = Math.min(place - 14, H / 1.42, 250); x.save(); x.translate(rect[2] - place / 2 - w / 2 - (place - w) * 0.12, rect[1] + (H - w * 1.42) / 2); G.carte(x, w, w * 1.42, t, { jeu: r, g: 71, tour: PIVOT[e - 2] ?? 1, penche: 0.03 }); x.restore(); }
  if (M.shot && e > 5) { const k = [1.5, 0.9, 1.08][e - 6] ?? 1 + [0, 0.02, 0.04, 0.02][Math.floor(t * 6) % 4], j = v.gens.find((g) => g.id === M.ids[0]); x.save(); x.translate(cx, rect[3] + 62); x.scale(k, k); G.shot(x, M.ids[0] === v.moi?.id ? 'Bois un shot !' : `${j?.nom ?? ''} boit un shot`, 46, l - 24, t); x.restore(); }
}
export const vif = () => !!vue && !!lien?.theatre.bouge;
export function image(t, avancer) {
  heure = t; if (!vue) return; const v = vue, q = v.q, m = mode(), c = (e) => toile(e.querySelector('canvas'), ...taille(e)), maintenant = performance.now();
  jouerScene(v, m, t, (maintenant - debut) / 1000);
  if (tiroir) return tiroir.calme && peindreTiroir();
  { const e = $('minuteur'), [l, h] = taille(e); G.etiquette(c(e), l, h, t, [moment(v), ROLES[v.role]?.nom, q?.total > 1 && v.phase !== 'recit' ? `${q.prets} sur ${q.total}` : ''].filter(Boolean).join('   ')); }
  if (!$('ma-carte').hidden) { const x = toile($('ma-carte').firstElementChild, 64, 76), b = [0, 0, 2, 0][Math.floor(t * 2) % 4]; x.save(); x.translate(2, -26 + b); G.carte(x, 60, 86, t, { tour: -1, g: 12 }); x.restore(); for (const [g, a] of [[9, G.C.noir], [4.5, G.C.os]]) { x.strokeStyle = a; x.lineWidth = g; x.beginPath(); x.moveTo(24, 62 + b); x.lineTo(32, 69 + b); x.lineTo(40, 62 + b); x.stroke(); } }
  if (!$('sens').hidden) { const e = $('sens'); G.sens(c(e), ...taille(e), t, !!q.vrai); }
  if (m === 'pions') for (const b of pions) {
    const j = v.gens.find((k) => k.id === b.dataset.id); if (!j) continue; const pris = sel.includes(j.id) && q?.type === 'pion';
    G.pion(toile(b.firstElementChild, ...taille(b)), ...taille(b), t, { nom: String(j.nom), g: 31 + pions.indexOf(b) * 7, choisi: pris || j.gagne, mort: j.mort, marque: v.votes?.[j.id] ?? q?.marques?.[j.id] ?? 0, sous: j.role ? ROLES[j.role]?.nom : '' });
  }
  if (!$('options').hidden) for (const b of boutons) { const d = [b.clientWidth + 28, b.clientHeight + 28]; G.bouton(toile(b.firstElementChild, ...d), ...d, t, { texte: String(b.o.texte).toUpperCase(), sombre: b.o.sombre, appuye: pressee === b.o.id && !b.disabled }); }
  if (m === 'fiche') {
    const e = $('fiche'), [l, h] = taille(e), w = Math.min(l, h / 1.42), k = w * 1.42, x = toile(e.firstElementChild, l, h), r = ROLES[v.moi?.role], a = t === 0 ? 1 : PIVOT[pivot] ?? 1; if (avancer) pivot++;
    x.translate((l - w) / 2, Math.max(0, (h - k) / 2)); if (r) G.carte(x, w, k, t, { jeu: r, g: 70, tour: retournee ? a : -a, penche: -0.02 });
  }
}
