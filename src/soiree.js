// La boîte : l'écran de jeu du loup-garou. L'hôte fait tourner les règles (boite/regles.js) et envoie à chacun sa vue ;
// ce fichier dessine la vue reçue et renvoie les choix du joueur.
import { Soiree, MIN } from './boite/regles.js';
import { ROLES } from './boite/roles.js';
import { toile } from './pixel.js';
import * as G from './gonfle.js';

export { MIN };
const $ = (id) => document.getElementById(id), taille = (e) => [e.clientWidth, e.clientHeight];
let lien = null, moteur = null, battement = 0, prevu = false; // lien : { partie, tete(id), annoncer(texte) }
let vue = null, sel = [], question = '', recu = 0, dit = '', parole = 0, fiche = false, retournee = false, pivot = 0, pressee = null, pions = [], boutons = [];
export const enCours = () => !!vue, finie = () => !vue || vue.phase === 'fin';

/* ---------- Hôte ---------- */
export function lancer(l) {
  arreter(); lien = l; const p = l.partie; moteur = new Soiree(p.joueurs, { surChange: diffuser }); battement = setInterval(() => moteur?.tic(), 500); diffuser();
}
// plusieurs changements d'affilée ne font qu'un envoi
function diffuser() { if (prevu) return; prevu = true; queueMicrotask(() => { prevu = false; if (!moteur) return; for (const j of lien.partie.joueurs) { const v = moteur.vue(j.id); if (j.id === 'hote') recevoir(v); else lien.partie.envoyer(j.id, { t: 'vue', v }); } }); }
export function coupRecu(id, c) { moteur?.coup(id, c); }
export function changement() { if (moteur) { moteur.presents(lien.partie.joueurs.map((j) => j.id)); diffuser(); } }
export function arreter() { clearInterval(battement); moteur = null; vue = null; dit = question = ''; sel = []; fiche = retournee = false; $('soiree').hidden = true; $('salon').classList.remove('nuit'); }
export function rejoindre(l) { if (!moteur) lien = l; }

/* ---------- Vue ---------- */
const jouer = (ok, s = sel) => { const c = { k: vue.k, sel: s, ok }; if (moteur) moteur.coup('hote', c); else lien.partie.jouer(c); };
export function recevoir(v) {
  if (!lien || !Array.isArray(v?.gens)) return; const q = v.q, cle = v.k + '|' + (q?.type ?? '') + '|' + (q && !q.fait ? q.texte : '');
  if (vue?.k !== v.k) { retournee = false; pivot = 0; }
  if (cle !== question) { question = cle; sel = [...(q?.sel ?? [])]; pressee = null; } vue = v; recu = performance.now(); if (fiche) return disposer(); parler(); disposer();
}
function texteVue() { const v = vue; return String(v.texte ?? v.q?.texte ?? "T'arrives trop *tard*. La boîte est pleine. Regarde, bois, et ferme ta gueule.").slice(0, 320); }
function texteFiche() {
  const m = vue.moi, r = ROLES[m?.role]; if (!r) return "T'es *personne*. T'es arrivé après."; const C = m.complices ?? [], N = (m.notes ?? []).slice(-3);
  return [r.pouvoir, C.length ? `Avec toi : ${C.map((n) => n.replaceAll('*', '')).join(', ')}.` : '', ...N.map((n) => n.replaceAll('*', ''))].filter(Boolean).join(' ').slice(0, 320);
}
function parler() { const s = fiche || (vue.q?.fiche && !vue.q.fait && retournee) ? texteFiche() : texteVue(); if (s === dit) return; dit = s; parole++; lien.annoncer(s); }
const mode = () => {
  const { q, phase, votes } = vue; if (fiche || (q?.fiche && !q.fait)) return 'fiche'; if (phase === 'debat' || phase === 'fin' || votes || (q?.type === 'pion' && !q.fait)) return 'pions'; return 'estrade';
};
function disposer() {
  const v = vue, m = mode(), q = v.q; $('soiree').hidden = false; $('salon').classList.toggle('nuit', /^(nuit|bar|debut)$/.test(v.phase));
  $('pions').hidden = m !== 'pions'; $('estrade').hidden = m !== 'estrade'; $('fiche').hidden = m !== 'fiche'; $('options').hidden = !(m === 'estrade' && q?.type === 'option' && !q.fait); $('polaroid').hidden = !v.pion || m !== 'estrade'; $('ma-carte').hidden = !v.moi || !!q?.fiche && !q.fait || v.phase === 'fin';
  $('soiree').classList.toggle('choix', !$('options').hidden); $('soiree').classList.toggle('pied', !!pied());
  if (m === 'pions' && pions.map((b) => b.dataset.id).join() !== v.gens.map((j) => j.id).join()) {
    pions = v.gens.map((j) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = j.id; b.append(document.createElement('canvas')); b.addEventListener('pointerdown', () => choisir(j.id)); b.addEventListener('click', (e) => { if (!e.detail) choisir(j.id); }); return b; }); $('pions').replaceChildren(...pions);
  }
  if (m === 'pions') { const C = q && !q.fait ? q.cibles ?? [] : []; for (const b of pions) { const j = v.gens.find((k) => k.id === b.dataset.id); b.disabled = !C.includes(j.id); b.setAttribute('aria-pressed', sel.includes(j.id)); b.setAttribute('aria-label', j.nom + (j.mort ? ', éliminé' : '') + (j.role ? ', ' + ROLES[j.role]?.nom : '')); } ranger(); }
  if (!$('options').hidden) {
    const cle = question; if ($('options').dataset.cle !== cle) { $('options').dataset.cle = cle; boutons = (q.options ?? []).slice(0, 3).map((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gros'; b.o = o; b.setAttribute('aria-label', o.texte); b.append(document.createElement('canvas')); for (const [e, p] of [['pointerdown', o.id], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) b.addEventListener(e, () => { pressee = p; lien.redessiner(); }); b.addEventListener('click', () => jouer(true, [o.id])); return b; }); $('options').replaceChildren(...boutons); }
  }
  lien.redessiner();
}
// Les visages remplissent la place : on garde le nombre de colonnes qui les fait les plus gros.
function ranger() {
  const [l, h] = taille($('pions')), n = pions.length; if (!l || !n) return; let mieux = [0, 1];
  for (let c = 2; c <= 7; c++) { const a = l / c, b = h / Math.ceil(n / c), s = Math.min(a, b * 0.82, 170); if (s > mieux[0] + 1) mieux = [s, c]; }
  const [s, c] = mieux; $('pions').style.gridTemplateColumns = `repeat(${c}, ${Math.floor(s)}px)`; $('pions').style.gridAutoRows = `${Math.floor(s / 0.82)}px`;
}
function choisir(id) {
  const q = vue?.q; if (q?.type !== 'pion' || q.fait || !q.cibles.includes(id)) return; sel = sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id].slice(-(q.nb ?? 1));
  if (q.marques) jouer(false); disposer();
}
/* ---------- Le bouton du bas et la carte ---------- */
export function pied() {
  if (!vue || fiche) return null; const { q, phase, hote } = vue;
  if (phase === 'recit') return hote ? { texte: 'LA SUITE' } : null; if (phase === 'debat') return hote ? { texte: 'ON VOTE' } : null; if (phase === 'fin') return hote ? { texte: 'REJOUER' } : null;
  if (!q || q.fait) return null; if (q.type === 'pion') return { texte: 'VALIDER', inactif: sel.length !== (q.nb ?? 1) }; if (q.type === 'ok') return { texte: String(q.bouton ?? 'OK'), inactif: q.fiche && !retournee }; return null;
}
export function appuyer() { const p = pied(); if (!p || p.inactif) return; const { phase } = vue; if (phase === 'recit' || phase === 'debat') moteur?.suite(); else if (phase === 'fin') lancer(lien); else jouer(true); }
function regarder(v) { if (!vue || fiche === v || (v && $('ma-carte').hidden)) return; fiche = v; pivot = 0; parler(); disposer(); }
// On garde le doigt dessus pour voir sa carte : dès qu'on lâche, elle se cache.
$('ma-carte').addEventListener('pointerdown', (e) => { e.preventDefault(); $('ma-carte').setPointerCapture?.(e.pointerId); regarder(true); });
for (const e of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup']) $('ma-carte').addEventListener(e, () => regarder(false));
$('ma-carte').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); regarder(true); } });
$('ma-carte').addEventListener('contextmenu', (e) => e.preventDefault());
$('fiche').addEventListener('pointerdown', () => { if (!vue?.q?.fiche || vue.q.fait) return; retournee = !retournee; pivot = 0; parler(); disposer(); });
$('fiche').addEventListener('click', (e) => { if (!e.detail && vue?.q?.fiche) { retournee = !retournee; pivot = 0; parler(); disposer(); } });

/* ---------- Dessin ---------- */
export const estrade = () => (vue && mode() === 'estrade' ? { el: $('estrade'), pose: vue.pose ?? (vue.q?.fait ? 'hanches' : 'pointe'), n: parole, longueur: dit.length } : null);
export function mesurer() { if (vue && mode() === 'pions') ranger(); }
const PIVOT = [0.12, 0.6, 1.07, 0.97];
export function image(t, avancer) {
  if (!vue) return; const v = vue, q = v.q, m = mode(), c = (e) => toile(e.querySelector('canvas'), ...taille(e));
  { const e = $('minuteur'), [l, h] = taille(e), x = c(e), s = v.reste == null ? null : Math.max(0, Math.ceil((v.reste - (performance.now() - recu)) / 1000)), T = []; if (s !== null) T.push(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); if (q?.total && v.phase !== 'recit') T.push(`${q.prets} sur ${q.total}`); if (v.phase === 'recit' && v.tour) T.push(`Nuit ${v.tour}`); G.etiquette(x, l, h, t, T.join('   '), s !== null && s <= 10); }
  if (!$('ma-carte').hidden) { const e = $('ma-carte'); G.carte(toile(e.firstElementChild, 64, 76), 64, 76, t, { tour: -1, g: 12, appuye: fiche, penche: -0.06 }); }
  if (m === 'pions') for (const b of pions) {
    const j = v.gens.find((k) => k.id === b.dataset.id); if (!j) continue; const pris = sel.includes(j.id) && q?.type === 'pion', vote = v.votes?.vers?.[j.id];
    G.jeton(toile(b.firstElementChild, ...taille(b)), ...taille(b), t, { image: lien.tete(j.id), nom: String(j.nom), g: 31 + pions.indexOf(b) * 7, choisi: pris || j.gagne, mort: j.mort, absent: j.parti, pale: q?.type === 'pion' && !q.fait && b.disabled, vip: v.vip === j.id, marque: v.votes?.compte?.[j.id] ?? q?.marques?.[j.id] ?? 0, sous: j.role ? ROLES[j.role]?.nom : vote ? '> ' + vote : '' });
  }
  if (!$('polaroid').hidden) { const e = $('polaroid'), j = v.gens.find((k) => k.id === v.pion); if (j) G.jeton(c(e), ...taille(e), t, { image: lien.tete(j.id), nom: String(j.nom), g: 31, mort: j.mort, vip: v.vip === j.id, sous: j.role ? ROLES[j.role]?.nom : '', penche: -0.07 }); }
  if (!$('options').hidden) for (const b of boutons) { const d = [b.clientWidth + 28, b.clientHeight + 28]; G.bouton(toile(b.firstElementChild, ...d), ...d, t, { texte: String(b.o.texte).toUpperCase(), sombre: b.o.sombre, appuye: pressee === b.o.id }); }
  if (m === 'fiche') {
    const e = $('fiche'), [l, h] = taille(e), w = Math.min(l, h * 0.76), k = w * 1.3, x = toile(e.firstElementChild, l, h), r = ROLES[v.moi?.role], vu = fiche || retournee, a = t === 0 ? 1 : PIVOT[pivot] ?? 1; if (avancer) pivot++;
    x.translate((l - w) / 2, Math.max(0, (h - k) / 2)); if (r) G.carte(x, w, k, t, { jeu: { ...r, pret: true }, g: 70, tour: vu ? a : -a, penche: -0.02 });
  }
}
