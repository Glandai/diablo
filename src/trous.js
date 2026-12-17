// Bouche-trou : l'écran de jeu. L'hôte fait tourner les manches (trous/regles.js) et envoie à chacun sa vue ;
// ce fichier dessine la vue reçue et renvoie ce que le joueur écrit, joue ou choisit. Mêmes fonctions exportées que soiree.js.
import { Manches, MIN, LONGUEUR, AECRIRE, POINTS, ajuster, nettoyer, assembler, entre } from './trous/regles.js';
import { ATELIER, ESSAIS, GUIDE } from './trous/textes.js';
import { toile } from './pixel.js';
import * as G from './gonfle.js';

export { MIN, POINTS, ajuster };
const $ = (id) => document.getElementById(id), taille = (e) => [e.clientWidth, e.clientHeight], boite = $('salon'), champ = $('reponse');
let lien = null, moteur = null, battement = 0, prevu = false; // lien : { partie, compo, theatre, annoncer(texte), redessiner() }
let vue = null, sel = null, regarde = null, parole = 0, dit = '', debut = 0, etape = 0, lot = [], rangee = [], appuyee = null, essai = 0;
champ.maxLength = LONGUEUR;
export const enCours = () => !!vue, finie = () => !vue || vue.phase === 'fin';

/* ---------- Hôte ---------- */
export function lancer(l) { arreter(); lien = l; moteur = new Manches(l.partie.joueurs, { compo: l.compo, surChange: diffuser }); battement = setInterval(() => moteur?.tic(), 500); diffuser(); }
// plusieurs changements d'affilée ne font qu'un envoi
function diffuser() { if (prevu) return; prevu = true; queueMicrotask(() => { prevu = false; if (!moteur) return; for (const j of lien.partie.joueurs) { const v = moteur.vue(j.id); if (j.id === 'hote') { recevoir(v); lien.partie.espionner?.(v); } else lien.partie.envoyer(j.id, { t: 'vue', v }); } }); }
export function coupRecu(id, c) { moteur?.coup(id, c); }
export function changement() { moteur?.presents(lien.partie.joueurs); }
export function rejoindre(l) { if (!moteur) lien = l; }
export function arreter() {
  clearInterval(battement); moteur = null; vue = sel = regarde = null; dit = ''; champ.value = ''; champ.blur(); clavier(); if (lien?.theatre.ouvert) lien.theatre.ouvrir(false);
  lot = []; rangee = []; $('lot').replaceChildren(); $('rangee').replaceChildren(); $('trous').hidden = true; boite.classList.remove('sans-scene');
}

/* ---------- Vue ---------- */
const jouer = (c) => { c.k = vue.k; if (moteur) moteur.coup('hote', c); else lien.partie.jouer(c); };
// ecrire : mes trois cartes, au début ; main : je joue une carte ; lire : une carte à la fois ; voter : le lot ; bilan : qui gagne, et les points ; attente : le diable patiente.
const mode = () => { const { phase, demande } = vue; return phase === 'reveler' ? 'lire' : phase === 'resultat' || phase === 'fin' ? 'bilan' : !demande ? 'attente' : phase === 'atelier' ? 'ecrire' : phase === 'jouer' ? 'main' : 'voter'; };
export function recevoir(v) {
  if (!lien || v?.jeu !== 'trous' || !Array.isArray(v.gens) || !Array.isArray(v.cartes) || !Array.isArray(v.main)) return; const neuf = vue?.k !== v.k || vue.ecrites !== v.ecrites, avant = vue && mode(); vue = v;
  if (neuf) { sel = regarde = appuyee = null; champ.value = ''; debut = performance.now(); if (mode() === 'ecrire') essai = v.ecrites; } if (neuf || avant !== mode()) etape = 0; if (mode() !== 'ecrire') champ.blur();
  const s = String(v.texte ?? '').slice(0, 320); if (s !== dit || neuf) { dit = s; parole++; lien.annoncer(s); } disposer();
}
const phrase = (r) => { const [a, s, b] = assembler(vue.phase === 'atelier' ? ESSAIS[essai % ESSAIS.length] : vue.phrase, couper(r)); return `${a}*${s || '_____'}*${b}`; };
const couper = (s) => String(s ?? '').replaceAll('*', '').trim().replace(/\S{17}(?=\S)/gu, '$& '); // un mot sans fin déborderait de la carte
// La carte montrée en grand, remplie ou pas selon le moment.
const montree = () => { const { cartes: C, gagnants } = vue, m = mode(); return m === 'main' ? vue.main.find((c) => c.id === sel) : m === 'lire' ? C[0] : m === 'bilan' ? C.find((c) => (regarde ? c.de === regarde : c.id === gagnants[0])) : C.find((c) => c.id === (vue.vote ?? sel)); };
const contenu = () => (mode() === 'ecrire' ? champ.value : mode() === 'attente' && vue.phase !== 'voter' ? vue.reponse : montree()?.texte ?? '');
const aChoisir = () => mode() === 'main' || mode() === 'voter';
function disposer() {
  const m = mode(), v = vue; $('trous').hidden = false; $('trous').dataset.mode = m; boite.classList.toggle('sans-scene', m !== 'bilan'); if (m !== 'bilan' && lien.theatre.ouvert) lien.theatre.ouvrir(false);
  $('trou-champ').hidden = m !== 'ecrire'; $('lot').hidden = !aChoisir(); $('tribune').hidden = m !== 'attente'; $('rangee').hidden = m !== 'bilan'; $('carte-trou').setAttribute('aria-label', phrase(contenu()).replaceAll('*', ''));
  if (aChoisir() && $('lot').dataset.k !== String(v.k)) { const L = m === 'main' ? v.main : v.cartes;
    $('lot').dataset.k = v.k; $('lot').classList.toggle('large', m !== 'main' && L.length < 5); $('lot').scrollTop = 0;
    lot = L.map((c) => { const b = document.createElement('button'); b.type = 'button'; b.c = c; b.disabled = !!c.mienne; b.setAttribute('aria-label', c.texte + (c.mienne ? ' (ta carte)' : '')); b.append(document.createElement('canvas')); for (const [e, p] of [['pointerdown', c.id], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) b.addEventListener(e, () => { appuyee = p; lien.redessiner(); }); b.addEventListener('click', () => { sel = c.id; disposer(); }); return b; }); $('lot').replaceChildren(...lot);
  }
  for (const b of lot) b.setAttribute('aria-pressed', b.c.id === sel);
  if (m === 'bilan') {
    if (rangee.map((b) => b.dataset.id).join() !== v.gens.map((j) => j.id).join()) { rangee = v.gens.map((j) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = j.id; b.append(document.createElement('canvas')); b.addEventListener('click', () => { regarde = j.id; disposer(); }); return b; }); $('rangee').replaceChildren(...rangee); }
    for (const b of rangee) { const j = v.gens.find((k) => k.id === b.dataset.id); b.disabled = !v.cartes.some((c) => c.de === j.id); b.setAttribute('aria-label', `${j.nom}, ${points(j.points)}. Voir sa carte.`); } ranger();
  }
  lien.redessiner();
}
const points = (n) => `${n} point${n > 1 ? 's' : ''}`;
// Les joueurs se rangent en 3D ; chaque bouton se pose sur le sien.
function ranger() {
  const e = $('rangee'), [l, h] = taille(e); if (!l || !h) return; const a = boite.getBoundingClientRect(), b = e.getBoundingClientRect(), x = b.left - a.left, y = b.top - a.top;
  lien.theatre.aligner(vue.gens, [x, y, x + l, y + h]).forEach((r, i) => { const p = rangee[i]; if (p) Object.assign(p.style, { left: r.x - x + 'px', top: r.y - y + 'px', width: r.l + 'px', height: r.h + 'px', zIndex: 3 - r.q }); });
}
export function pied() {
  if (!vue) return null; const { phase, hote } = vue, m = mode();
  if (m === 'ecrire') return { texte: 'ENVOYER', inactif: !nettoyer(champ.value) }; if (aChoisir()) return { texte: m === 'main' ? 'JOUER' : 'VOTER', inactif: sel === null };
  if (!hote) return null; if (m === 'lire') return { texte: vue.rang < vue.sur ? 'CARTE SUIVANTE' : vue.sur > 1 ? 'PASSER AU VOTE' : 'MANCHE SUIVANTE' }; if (m === 'bilan') return { texte: phase === 'fin' ? 'CHOIX DES JEUX' : 'MANCHE SUIVANTE' }; return null;
}
export function appuyer() { // un double appui ne vaut pas pour l'écran suivant
  const p = pied(), m = vue && mode(); if (!p || p.inactif || performance.now() - debut < 400) return;
  if (m === 'ecrire') { const texte = nettoyer(champ.value); champ.blur(); jouer({ texte, n: vue.ecrites }); } else if (aChoisir()) jouer({ carte: sel }); else if (vue.phase === 'fin') lien.partie.montrer('menu'); else moteur?.suite();
}

/* ---------- Le clavier ---------- */
// Il recouvre le bas de l'écran : la carte, le champ et le bouton se serrent au-dessus.
function clavier() {
  const v = window.visualViewport, H = boite.clientHeight, ici = document.activeElement === champ && v && v.scale < 1.05, bas = ici ? Math.max(0, H - v.height - v.offsetTop) : 0, oui = bas > 90;
  boite.classList.toggle('clavier', oui); boite.style.setProperty('--clavier', (oui ? Math.round(bas) : 0) + 'px'); boite.style.setProperty('--decale', (oui ? Math.round(v.offsetTop) : 0) + 'px'); if (vue) lien.redessiner();
}
for (const e of ['resize', 'scroll']) window.visualViewport?.addEventListener(e, clavier); for (const e of ['focus', 'blur']) champ.addEventListener(e, () => setTimeout(clavier, 0));
champ.addEventListener('input', () => { if (vue) lien.redessiner(); }); $('trou-champ').addEventListener('submit', (e) => { e.preventDefault(); appuyer(); });
$('lot').addEventListener('scroll', () => { if (vue) lien.redessiner(); }, { passive: true }); 
// Toucher la phrase essaie la carte dans une autre, sans fermer le clavier. Sans rien d'écrit, ça l'ouvre.
$('carte-trou').addEventListener('mousedown', (e) => e.preventDefault());
$('carte-trou').addEventListener('click', () => { if (!vue || mode() !== 'ecrire') return; if (nettoyer(champ.value)) { essai++; disposer(); } else champ.focus({ preventScroll: true }); });

/* ---------- Dessin ---------- */
export const estrade = () => (vue && mode() === 'attente' ? { el: $('tribune'), pose: 'reflechit', n: 'trous' + parole, longueur: dit.length } : null);
export const feu = () => !vue || mode() !== 'bilan', vif = () => !!vue && (mode() === 'bilan' ? lien.theatre.bouge : etape < 8);
export function mesurer() { if (vue && mode() === 'bilan') ranger(); }
const TOUR = [-1, -0.6, 0.12, 0.8, 1.05, 0.98], CHUTE = [0.35, 1.08, 0.96];
export function image(t, avancer) {
  if (!vue) return; if (avancer) etape++; const v = vue, m = mode(), c = (e) => toile(e.querySelector('canvas'), ...taille(e)), fige = t === 0, M = montree();
  { const e = $('manche'), [l, h] = taille(e); G.etiquette(c(e), l, h, t, m === 'bilan' ? 'Touche un joueur pour voir sa carte' : (v.phase === 'atelier' ? [m === 'ecrire' ? `Ta carte ${v.ecrites + 1} sur ${AECRIRE}` : 'Les cartes des joueurs', v.prets ? `${v.prets} sur ${v.total} ont fini` : ''] : [`Manche ${v.numero}`, v.phase === 'jouer' ? `En ${v.but} point${v.but > 1 ? 's' : ''}` : '', m === 'lire' ? `Carte ${v.rang} sur ${v.sur}` : v.total > 1 ? `${v.prets} sur ${v.total}` : '']).filter(Boolean).join('   ')); }
  if (m === 'bilan') { const [l, h] = taille(boite), couche = l > h, a = fige ? 9 : (performance.now() - debut) / 1000, e = $('rangee'), A = boite.getBoundingClientRect(), b = e.getBoundingClientRect(), gagnants = v.phase === 'fin' ? [v.champion] : v.cartes.filter((x) => v.gagnants.includes(x.id)).map((x) => x.de);
    lien.theatre.image({ mode: 'pions', montre: null, decor: 'chiottes', jour: false, peur: false, a, t, gens: v.gens, sombre: 0.3, sel: gagnants, fleche: false, vip: gagnants.length === 1 ? gagnants[0] : null, rect: [b.left - A.left, b.top - A.top, b.right - A.left, b.bottom - A.top], couche, fige, cle: v.k });
    for (const p of rangee) { const j = v.gens.find((k) => k.id === p.dataset.id), vu = M && M.de === j.id; G.pion(toile(p.firstElementChild, ...taille(p)), ...taille(p), t, { nom: String(j.nom), g: 31 + rangee.indexOf(p) * 7, choisi: vu, ...(p.clientWidth < 80 ? { marque: String(j.points) } : { sous: points(j.points) }) }); }
  }
  { const e = $('carte-trou'), [l, h] = taille(e), x = c(e), k = fige || m === 'ecrire' ? 1 : m === 'bilan' ? CHUTE[etape - 1] ?? 1 : 1; if (l > 40 && h > 40) { x.translate(l / 2, h / 2); x.scale(k, k); x.translate(-l / 2, -h / 2);
    G.phrase(x, l, h, t, { texte: phrase(contenu()), g: 60 + (v.numero % 5) * 9, tour: m === 'lire' && !fige ? TOUR[etape - 1] ?? 1 : 1, pied: m === 'ecrire' ? 14 : 0 });
    if (m === 'ecrire') { const r = nettoyer(champ.value), q = entre(r) && r.includes(' ') ? 'bon' : r.includes(' ') ? 'faux' : 'vide'; G.plaque(x, GUIDE[q], l / 2, h - 15, 28, l - 30, { fond: q === 'faux' ? G.C.rouge : q === 'bon' ? G.C.jaune : G.C.os, style: q === 'faux' ? 'chute' : 'bouton', g: 6, t }); }
    if (m === 'bilan' && M) G.plaque(x, `${v.gens.find((j) => j.id === M.de)?.nom ?? '?'} : ${M.voix} voix`, l / 2, h - 15, 28, l - 30, { fond: v.gagnants.includes(M.id) ? G.C.jaune : G.C.os, g: 6, t }); } }
  if (m === 'ecrire') { // le champ suit le curseur quand la réponse est longue
    const e = $('trou-champ'), d = [e.clientWidth + 28, e.clientHeight + 28], L = [...champ.value], q = [...champ.value.slice(0, champ.selectionEnd ?? 99)].length, N = 22, i = Math.max(0, Math.min(q - N + 3, L.length - N)); G.champ(toile(e.querySelector('canvas'), ...d), ...d, t, { valeur: L.slice(i, i + N).join(''), invite: ATELIER[v.ecrites].invite, actif: document.activeElement === champ, curseur: q - i });
  }
  { const e = $('lot'), reste = aChoisir() && e.scrollHeight - e.scrollTop - e.clientHeight > 24; $('encore').hidden = !reste; if (reste) { const [l, h] = taille($('encore')); G.plaque(c($('encore')), 'Descends, y en a encore', l / 2, h / 2 + [0, 2, 4, 2][Math.floor(t * 6) % 4] - 2, 26, l - 8, { fond: G.C.rouge, style: 'chute', g: 4, t }); } }
  if (aChoisir()) lot.forEach((b, i) => { const d = taille(b), x = toile(b.firstElementChild, ...d); if (!fige && etape * 3 <= i) return; G.reponse(x, ...d, t, { texte: couper(b.c.texte), g: 80 + i * 7, choisi: b.c.id === sel, mienne: b.c.mienne, appuye: appuyee === b.c.id && !b.disabled }); });
}
