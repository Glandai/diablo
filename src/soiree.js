// Le club : l'écran de jeu du loup-garou. L'hôte fait tourner les règles (club/regles.js) et envoie à chacun sa vue ;
// ce fichier dessine la vue reçue et renvoie les choix du joueur.
import { Soiree, MIN, ajuster, plafond } from './club/regles.js';
import { ROLES } from './club/roles.js';
import { TOUR, VUE } from './club/textes.js';
import { toile } from './pixel.js';
import * as G from './gonfle.js';

export { MIN, ajuster, plafond };
const $ = (id) => document.getElementById(id), taille = (e) => [e.clientWidth, e.clientHeight];
const TITRE = 1900; // ms : l'annonce du rôle qui joue, avant la question
let lien = null, moteur = null, battement = 0, prevu = false; // lien : { partie, compo, theatre, annoncer(texte), redessiner() }
let vue = null, sel = [], question = '', recu = 0, dit = '', parole = 0, retournee = false, pivot = 0, pressee = null, pions = [], boutons = [], debut = 0, titre = 0, reveil = 0;
export const enCours = () => !!vue, finie = () => !vue || vue.phase === 'fin';

/* ---------- Hôte ---------- */
export function lancer(l) {
  arreter(); lien = l; const p = l.partie; moteur = new Soiree(p.joueurs, { compo: l.compo, surChange: diffuser }); battement = setInterval(() => moteur?.tic(), 500); diffuser();
}
// plusieurs changements d'affilée ne font qu'un envoi
function diffuser() { if (prevu) return; prevu = true; queueMicrotask(() => { prevu = false; if (!moteur) return; for (const j of lien.partie.joueurs) { const v = moteur.vue(j.id); if (j.id === 'hote') { recevoir(v); lien.partie.espionner?.(v); } else lien.partie.envoyer(j.id, { t: 'vue', v }); } }); }
export function coupRecu(id, c) { moteur?.coup(id, c); }
export function changement() { if (moteur) { moteur.presents(lien.partie.joueurs.map((j) => j.id)); diffuser(); } }
export function arreter() { clearInterval(battement); clearTimeout(reveil); moteur = null; vue = null; dit = question = ''; sel = []; retournee = false; titre = 0; fermerTiroir(); if (lien?.theatre.ouvert) lien.theatre.ouvrir(false); pions = []; $('pions').replaceChildren(); $('soiree').hidden = true; }
export function rejoindre(l) { if (!moteur) lien = l; }

/* ---------- Vue ---------- */
const jouer = (ok, s = sel) => { const c = { k: vue.k, sel: s, ok }; if (moteur) moteur.coup('hote', c); else lien.partie.jouer(c); };
export function recevoir(v) {
  if (!lien || !Array.isArray(v?.gens)) return; const q = v.q, cle = v.k + '|' + (q?.type ?? '') + '|' + (q && !q.fait ? q.texte : '');
  if (vue?.k !== v.k) { retournee = false; pivot = 0; debut = performance.now(); titre = v.phase === 'tour' && TOUR[v.role] ? debut + TITRE : 0; clearTimeout(reveil); if (titre) reveil = setTimeout(() => { if (vue) { parler(); disposer(); } }, TITRE + 20); }
  if (cle !== question) { question = cle; sel = [...(q?.sel ?? [])]; pressee = null; } vue = v; recu = performance.now(); parler(); disposer();
}
const annonce = () => performance.now() < titre;
function parler() {
  const v = vue, m = v.moi; let s = v.texte ?? v.q?.texte ?? "T'arrives trop *tard*. Le club est plein. Regarde, et ferme ta gueule."; if (annonce()) s = TOUR[v.role];
  if (v.q?.fiche && !v.q.fait && retournee) s = m?.complices?.length ? `Avec toi : ${m.complices.map((n) => `*${String(n).replaceAll('*', '').replaceAll(' ', '* *')}*`).join(', ')}. Les autres le savent pas.` : VUE[v.gens.length % VUE.length];
  s = String(s).slice(0, 320); if (s === dit) return; dit = s; parole++; lien.annoncer(s);
}
const mode = () => {
  const { q, phase, votes, acte } = vue; if (q?.fiche && !q.fait) return 'fiche'; if (annonce()) return 'titre'; if (acte) return 'acte'; if (phase === 'debat' || phase === 'fin' || votes || (q?.type === 'pion' && !q.fait)) return 'pions'; return 'estrade';
};
function disposer() {
  const v = vue, m = mode(), q = v.q, actif = q && !q.fait && m !== 'titre'; $('soiree').hidden = false;
  $('pions').hidden = m !== 'pions'; $('estrade').hidden = m !== 'estrade'; $('fiche').hidden = m !== 'fiche'; $('options').hidden = !(m === 'estrade' && q?.type === 'option' && !q.fait); $('ma-carte').hidden = !v.moi || v.tour < 1 || v.phase === 'fin'; if ($('ma-carte').hidden) fermerTiroir();
  $('sens').hidden = !(actif && (q.type === 'pion' || q.type === 'option') && (v.phase === 'tour' || q.vrai)); $('soiree').classList.toggle('choix', !$('options').hidden); $('soiree').classList.toggle('pied', !!pied());
  if (m === 'pions' && pions.map((b) => b.dataset.id).join() !== v.gens.map((j) => j.id).join()) {
    pions = v.gens.map((j) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = j.id; b.append(document.createElement('canvas')); b.addEventListener('pointerdown', () => choisir(j.id)); b.addEventListener('click', (e) => { if (!e.detail) choisir(j.id); }); return b; }); $('pions').replaceChildren(...pions);
  }
  // On ne grise jamais ceux qu'on n'a pas le droit de toucher : vu de loin, tous les écrans doivent se ressembler.
  if (m === 'pions') { const libre = q?.type === 'pion' && !q.fait; for (const b of pions) { const j = v.gens.find((k) => k.id === b.dataset.id); b.disabled = !libre || (j.mort && !q.cibles.includes(j.id)); b.setAttribute('aria-pressed', sel.includes(j.id)); b.setAttribute('aria-label', j.nom + (j.mort ? ', éliminé' : '') + (j.role ? ', ' + ROLES[j.role]?.nom : '')); } ranger(); }
  if (!$('options').hidden && $('options').dataset.cle !== question) {
    $('options').dataset.cle = question; boutons = (q.options ?? []).slice(0, 3).map((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gros'; b.disabled = !!o.inactif; b.o = o; b.setAttribute('aria-label', o.texte); b.append(document.createElement('canvas')); for (const [e, p] of [['pointerdown', o.id], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) b.addEventListener(e, () => { pressee = p; lien.redessiner(); }); b.addEventListener('click', () => jouer(true, [o.id])); return b; }); $('options').replaceChildren(...boutons);
  }
  lien.redessiner();
}
// Les joueurs se rangent en 3D ; chaque bouton se pose exactement sur le sien.
function ranger() {
  const e = $('pions'), [l, h] = taille(e); if (!l || !h || !vue) return; const a = $('salon').getBoundingClientRect(), b = e.getBoundingClientRect(), x = b.left - a.left, y = b.top - a.top;
  lien.theatre.aligner(vue.gens, [x, y, x + l, y + h]).forEach((r, i) => { const p = pions[i]; if (p) Object.assign(p.style, { left: r.x - x + 'px', top: r.y - y + 'px', width: r.l + 'px', height: r.h + 'px', zIndex: 3 - r.q }); });
}
function choisir(id) {
  const q = vue?.q; if (q?.type !== 'pion' || q.fait) return; if (!q.cibles.includes(id)) { dit = ''; return lien.annoncer(vue.gens.find((j) => j.id === id)?.mort ? "Ça, c'est déjà *mort*." : 'Pas *possible*. Touche une autre gueule.'); }
  sel = sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id].slice(-(q.nb ?? 1)); if (q.marques) jouer(false); disposer();
}
export function pied() {
  if (!vue || annonce() || tiroir) return null; const { q, phase, hote } = vue;
  if (phase === 'recit') return hote ? { texte: 'LA SUITE' } : null; if (phase === 'debat') return hote ? { texte: 'ON VOTE' } : null; if (phase === 'fin') return hote ? { texte: 'REJOUER' } : null;
  if (!q || q.fait) return null; if (q.type === 'pion') return { texte: 'VALIDER', inactif: sel.length !== (q.nb ?? 1) }; if (q.type === 'ok') return { texte: String(q.bouton ?? 'OK'), inactif: q.fiche && !retournee }; return null;
}
export function appuyer() { const p = pied(); if (!p || p.inactif) return; const { phase } = vue; if (phase === 'recit' || phase === 'debat') moteur?.suite(); else if (phase === 'fin') lancer(lien); else jouer(true); }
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
const PIVOT = [0.12, 0.6, 1.07, 0.97], OMBRE = { pions: 0.42, fiche: 0.5, titre: 0, estrade: 0.2, acte: 0 };
const moment = (v) => (v.phase === 'fin' || !v.tour ? '' : `${/^(tour|secret)$/.test(v.phase) || v.acte?.nom === 'arrivee' ? 'Soir' : 'Matin'} ${v.tour}`);
// La scène 3D, et par-dessus, en 2D, les noms et la carte du mort.
function jouerScene(v, m, t, a) {
  const [l, h] = taille($('soiree')), couche = l > h, b = $('annonce'), haut = couche ? 46 : b.offsetTop + b.offsetHeight - 12, bas = h - (pied() ? 122 : 54), rect = couche ? [l * 0.46, haut, l, h - (pied() ? 106 : 34)] : [0, haut, l, bas], T = lien.theatre, acte = m === 'titre' ? { nom: v.role } : m === 'acte' ? v.acte : null, x = toile($('theatre'), l, h);
  T.image({ mode: acte ? 'acte' : m === 'pions' ? 'pions' : 'vide', acte, decor: v.decor, jour: /^(election|debat|vote|heritier|videur|fin)$/.test(v.phase) || !!v.votes, a, t, gens: v.gens, sombre: OMBRE[m], sel: v.q?.type === 'pion' ? sel : [], vip: v.vip, rect, couche, fige: t === 0, cle: v.k + m });
  if (m !== 'acte') return; const cx = (rect[0] + rect[2]) / 2, k = T.visee.k; if (t === 0) a = 9;
  if (acte.nom === 'yeux') for (const s of [-1, 1]) { x.save(); x.translate(cx + s * Math.min((rect[2] - rect[0]) / 4 - 2, k * 0.42) - 90, rect[3] - 6); G.sens(x, 180, 40, t, s < 0); x.restore(); }
  const V = v.gens.find((g) => g.id === acte.qui); if (V) G.plaque(x, String(V.nom), cx, rect[3] + 12, 27, l * 0.6, { g: 5, t });
  const r = ROLES[acte.role]; if (r && a > 2.4) { const w = Math.min(130, (couche ? l * 0.5 : l) * 0.32), o = t === 0 ? 1 : [0.15, 0.6, 1.08, 0.97][Math.floor((a - 2.4) * 12)] ?? 1; x.save(); x.translate(l - w - 10, couche ? 64 : haut + 8); G.carte(x, w, w * 1.42, t, { jeu: r, g: 71, tour: o, penche: 0.06 }); x.restore(); }
}
export const vif = () => !!vue && !!lien?.theatre.bouge;
export function image(t, avancer) {
  heure = t; if (!vue) return; const v = vue, q = v.q, m = mode(), c = (e) => toile(e.querySelector('canvas'), ...taille(e)), maintenant = performance.now();
  jouerScene(v, m, t, (maintenant - debut) / 1000);
  if (tiroir) return tiroir.calme && peindreTiroir();
  { const e = $('minuteur'), [l, h] = taille(e), x = c(e), s = v.reste == null ? null : Math.max(0, Math.ceil((v.reste - (maintenant - recu)) / 1000)), T = [moment(v)]; if (s !== null && m !== 'titre') T.push(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); if (q?.total && v.phase !== 'recit' && m !== 'titre') T.push(`${q.prets} sur ${q.total}`); G.etiquette(x, l, h, t, T.filter(Boolean).join('   '), s !== null && s <= 10); }
  if (!$('ma-carte').hidden) { const x = toile($('ma-carte').firstElementChild, 64, 76), b = [0, 0, 2, 0][Math.floor(t * 2) % 4]; x.save(); x.translate(2, -26 + b); G.carte(x, 60, 86, t, { tour: -1, g: 12 }); x.restore(); for (const [g, a] of [[9, G.C.noir], [4.5, G.C.os]]) { x.strokeStyle = a; x.lineWidth = g; x.beginPath(); x.moveTo(24, 62 + b); x.lineTo(32, 69 + b); x.lineTo(40, 62 + b); x.stroke(); } }
  if (!$('sens').hidden) { const e = $('sens'); G.sens(c(e), ...taille(e), t, !!q.vrai); }
  if (m === 'pions') for (const b of pions) {
    const j = v.gens.find((k) => k.id === b.dataset.id); if (!j) continue; const pris = sel.includes(j.id) && q?.type === 'pion', vote = v.votes?.vers?.[j.id];
G.pion(toile(b.firstElementChild, ...taille(b)), ...taille(b), t, { nom: String(j.nom), g: 31 + pions.indexOf(b) * 7, choisi: pris || j.gagne, mort: j.mort, marque: v.votes?.compte?.[j.id] ?? q?.marques?.[j.id] ?? 0, sous: j.role ? ROLES[j.role]?.nom : vote ? '> ' + vote : '' });
  }
  if (!$('options').hidden) for (const b of boutons) { const d = [b.clientWidth + 28, b.clientHeight + 28]; G.bouton(toile(b.firstElementChild, ...d), ...d, t, { texte: String(b.o.texte).toUpperCase(), sombre: b.o.sombre, appuye: pressee === b.o.id && !b.disabled }); }
  if (m === 'fiche') {
    const e = $('fiche'), [l, h] = taille(e), w = Math.min(l, h / 1.42), k = w * 1.42, x = toile(e.firstElementChild, l, h), r = ROLES[v.moi?.role], a = t === 0 ? 1 : PIVOT[pivot] ?? 1; if (avancer) pivot++;
    x.translate((l - w) / 2, Math.max(0, (h - k) / 2)); if (r) G.carte(x, w, k, t, { jeu: r, g: 70, tour: retournee ? a : -a, penche: -0.02 });
  }
}
