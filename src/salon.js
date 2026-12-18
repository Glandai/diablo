// La cellule : connexion, liste des joueurs, et l'interface posée sur la 3D.
import { Partie, LONGUEUR } from './reseau.js';
import { Cellule } from './cellule.js';
import { Theatre } from './club/theatre.js';
import { JEUX, jeu } from './jeux.js';
import * as soiree from './soiree.js';
import * as trous from './trous.js';
import * as roulette from './roulette.js';
import { ROLES, ORDRE } from './club/roles.js';
import { CELLULE, JEU } from './repliques.js';
import { COTE } from './portrait.js';
import * as scan from './scan.js';
import { PIXEL, toile } from './pixel.js';
import * as G from './gonfle.js';

const $ = (id) => document.getElementById(id), boite = $('salon');
let partie = null, cellule = null, theatre = null, presents = [], chargement = null, dessins = new Map(), avant = [], compo = null, phrase = '', vus = 0, age = 0, appuye = false, essai = 0, veille = null, auDepart = () => {}, tic = 0;
let Connexion = Partie; export const brancher = (C) => { Connexion = C; }; // le banc d'essai remplace le réseau
export const ouvert = () => !boite.hidden;
export const enMenu = () => ouvert() && ecran.nom !== 'cellule';
export const flammes = () => !ouvert() || (enMenu() && (ecran.nom !== 'jeu' || !!jouant().feu?.())); // en jeu, le décor du club les cache
// chaque jeu a son écran, avec les mêmes fonctions
const ECRANS = { club: soiree, trous, roulette }, jouant = () => ECRANS[ecran.jeu?.id] ?? soiree, arreterJeux = () => { for (const k in ECRANS) ECRANS[k].arreter(); };
let ecran = { nom: 'cellule', jeu: null }, vueRecue = null, etape = 0, actionAppuyee = false, carteAppuyee = null;
scan.brancher(() => { if (ouvert()) interfaces(tic); });
export const preparer = (depart) => { auDepart = depart; };

// Le modèle se charge dès qu'on s'approche, pour que l'entrée soit immédiate.
export function chauffer() {
  return (chargement ??= (async () => { const c = new Cellule($('cellule'), PIXEL); await c.charger('assets/prisonnier.glb'); cellule = c; theatre = new Theatre(c); })().catch((e) => { chargement = null; throw e; }));
}
// Seule la version dessinée du visage part vers les autres téléphones.
function tete(dessin) { if (!dessin) return null; const c = document.createElement('canvas'); c.width = c.height = 320; c.getContext('2d').drawImage(dessin, 0, 0, 320, 320); return c.toDataURL('image/jpeg', 0.82); }
const decoder = (src) => new Promise((r) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = COTE; c.getContext('2d').drawImage(i, 0, 0, COTE, COTE); r(c); }; i.onerror = () => r(null); i.src = src; });

// Crée (code vide) ou rejoint une partie. Rejette avec la raison de l'échec.
export async function entrer(code, { nom, dessin }) {
  const n = ++essai; partie?.finir(); const p = new Connexion({ surListe: (l) => { if (p === partie) actualiser(l); }, surEcran: (e) => { if (p !== partie) return; vueRecue = null; if (ouvert()) montrer(e); }, surVue: (v) => { if (p !== partie) return; vueRecue = v; if (ouvert() && ecran.nom === 'jeu') jouant().recevoir(v); }, surAttente: (v) => { if (p === partie && ouvert()) annoncer(v ? CELLULE.coupe : CELLULE.retrouve); }, surCoup: (id, c) => { if (p === partie) jouant().coupRecu(id, c); }, surFin: (r) => { if (p === partie) fermer(r); } }); partie = p; vueRecue = null; avant = []; dessins = new Map();
  try { await Promise.all([chauffer(), code ? p.rejoindre(code, { nom, tete: tete(dessin) }) : p.creer({ nom, tete: tete(dessin) })]); } catch (e) { if (!/^(inconnu|plein|bloque|reseau)$/.test(e.message)) console.error(e); p.finir(); if (n !== essai) throw new Error('annule'); partie = null; throw new Error(['inconnu', 'plein', 'bloque'].includes(e.message) ? e.message : 'reseau'); }
  if (n !== essai) { p.finir(); throw new Error('annule'); }
  boite.hidden = false; document.querySelector('.jeu').inert = true; scan.preparer(p.code); $('affiche-texte').textContent = 'Code de la partie : ' + [...p.code].join(' '); boite.classList.toggle('hote', p.hote); ecran = { nom: 'cellule', jeu: null }; cellule.peupler([]); disposer(); await actualiser(p.joueurs); if (p !== partie) return; if (p.ecran.nom !== 'cellule') montrer(p.ecran); if (ecran.nom === 'jeu' && vueRecue) jouant().recevoir(vueRecue); // arrivé en pleine partie : la vue est venue pendant le chargement
  garderEveille(); $('quitter').focus({ preventScroll: true });
}
export function annuler() { essai++; partie?.finir(); partie = null; }
async function actualiser(liste) {
  const p = partie;
  // deux mises à jour peuvent se croiser : chacune attend le même décodage
  const prets = new Map(); await Promise.all(liste.map(async (j) => { if (!dessins.has(j.id)) dessins.set(j.id, j.tete ? decoder(j.tete) : null); prets.set(j.id, await dessins.get(j.id)); }));
  if (p !== partie || !ouvert()) return; const L = p.joueurs.filter((j) => prets.has(j.id)); // la liste a pu changer pendant le décodage
  const venus = L.filter((j) => !avant.some((k) => k.id === j.id)), partis = avant.filter((j) => !L.some((k) => k.id === j.id));
  if (!jouant().enCours()) for (const id of dessins.keys()) if (!L.some((j) => j.id === id)) dessins.delete(id); // pendant un jeu, on garde la tête des absents
  jouant().changement();
  const premier = !avant.length; avant = [...L]; presents = L.map((j) => ({ id: j.id, nom: j.nom, dessin: prets.get(j.id) })); cellule.peupler(presents, ecran.nom === 'jeu');
  $('joueurs').replaceChildren(...L.map((j) => Object.assign(document.createElement('li'), { textContent: j.nom })));
  if (enMenu()) return; // le menu garde la parole
  if (premier) annoncer(p.hote ? CELLULE.seul : CELLULE.bienvenue(L.find((j) => j.id === p.moi)?.nom ?? '')); else if (venus.length) annoncer(CELLULE.entre(venus.at(-1).nom)); else if (partis.length) annoncer(CELLULE.sort(partis.at(-1).nom));
}
// Même règle que sur l'accueil : si rien ne bouge, il s'énerve (un peu plus tard, on discute en soirée).
let calmeDepuis = 0, colere = 0;
export function calmer() { calmeDepuis = performance.now(); }
setInterval(() => {
  if (!ouvert() || document.hidden || ecran.nom === 'carte' || ecran.nom === 'jeu' || !avant.length) { calmer(); colere = 0; return; } if (performance.now() - calmeDepuis < 20000) return;
  const hote = partie.joueurs.find((j) => j.id === 'hote')?.nom ?? '', L = !partie.hote ? CELLULE.lentInvite(hote) : ecran.nom === 'menu' ? CELLULE.lentMenu : avant.length < 2 ? CELLULE.lentSeul : CELLULE.lentHote; annoncer(L[colere++ % L.length]);
}, 1000);
const lignes = () => (ecran.nom === 'jeu' || reglage() ? 5 : 3);
function annoncer(s) { calmer(); phrase = s; vus = age = 0; compo = G.preparerBulle(s, $('annonce').clientWidth, $('annonce').clientHeight, lignes()); $('annonce-texte').textContent = s.replaceAll('*', ''); }
export function fermer(raison) { essai++; scan.fermer(); const p = partie; partie = null; p?.finir(); arreterJeux(); presents = []; boite.hidden = true; ecran = { nom: 'cellule', jeu: null }; document.querySelector('.jeu').inert = false; cellule?.peupler([]); veille?.release().catch(() => {}); veille = null; auDepart(raison); }

// L'écran reste allumé : s'il s'éteint, le téléphone coupe la liaison.
async function garderEveille() { try { veille = await navigator.wakeLock?.request('screen'); } catch { /* batterie faible ou navigateur ancien */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && ouvert()) garderEveille(); });
addEventListener('pagehide', () => partie?.finir());
for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false]]) $('quitter').addEventListener(e, () => { appuye = v; if (ouvert()) interfaces(tic); });
// La croix de l'hôte ramène tout le monde un écran en arrière ; celle d'un invité quitte la partie.
// En plein jeu, il faut la toucher deux fois.
let sur = 0;
$('quitter').addEventListener('click', () => {
  if (ecran.nom === 'jeu' && !jouant().finie() && performance.now() - sur > 4000) { sur = performance.now(); annoncer(partie.hote ? JEU.arreter : JEU.partir); return; } sur = 0;
  if (partie?.hote && enMenu()) partie.montrer(ecran.nom === 'menu' ? 'cellule' : 'menu'); else fermer();
});

/* ---------- Les mini-jeux ---------- */
const gardees = {}; // les réglages de chaque jeu restent d'une partie à l'autre
const cartes = JEUX.map((j, i) => {
  const e = document.createElement('button'); e.type = 'button'; e.append(document.createElement('canvas')); e.setAttribute('aria-label', `${j.nom}. ${j.regle.replaceAll('*', '')}`); $('cartes').append(e);
  for (const [q, v] of [['pointerdown', i], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) e.addEventListener(q, () => { carteAppuyee = v; if (enMenu()) interfaces(tic); });
  e.addEventListener('click', () => partie?.montrer('carte', j.id, gardees[j.id] ?? null)); return e;
});
for (const [q, v] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false]]) $('action').addEventListener(q, () => { actionAppuyee = v; if (ouvert()) interfaces(tic); });
// Le choix des cartes : tout le monde voit le tableau, seul l'hôte y touche.
const reglage = () => ecran.nom === 'carte' && ecran.jeu.id === 'club', cartesChoisies = () => soiree.ajuster(ecran.compo, partie?.joueurs.length ?? 0), places = () => Math.max(soiree.MIN, partie.joueurs.length);
const choix = ORDRE.map((r) => { const e = document.createElement('button'); e.type = 'button'; e.append(document.createElement('canvas')); $('reglage').append(e); for (const [q, v] of [['pointerdown', r], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) e.addEventListener(q, () => { carteAppuyee = v; if (enMenu()) interfaces(tic); }); e.addEventListener('click', () => basculer(r)); return e; });
function basculer(r) {
  if (!partie?.hote || !reglage()) return; const c = cartesChoisies(), n = places(); if (r === 'fetard') return annoncer(JEU.fetards);
  if (r === 'vip') c.vip = !c.vip; else if (r === 'agresseur') { c.agresseurs = (c.agresseurs % soiree.plafond(n)) + 1; c.cartes = c.cartes.slice(0, n - c.agresseurs); } else if (c.cartes.includes(r)) c.cartes = c.cartes.filter((k) => k !== r); else if (c.cartes.length + c.agresseurs >= n) return annoncer(JEU.complet); else c.cartes = [...c.cartes, r];
  gardees.club = c; partie.montrer('carte', 'club', c);
}
function dessinerReglage(t) {
  const c = cartesChoisies(), n = places(), f = n - c.agresseurs - c.cartes.length; ORDRE.forEach((r, i) => { const e = choix[i], d = taille(e), nombre = r === 'agresseur' ? c.agresseurs : r === 'fetard' ? f : 0, actif = r === 'vip' ? c.vip : r === 'agresseur' || (r === 'fetard' ? f > 0 : c.cartes.includes(r)); G.choix(toile(e.firstElementChild, ...d), ...d, t, { role: ROLES[r], g: 200 + i * 5, actif, nombre, appuye: partie?.hote && carteAppuyee === r }); e.setAttribute('aria-pressed', actif); const s = `${ROLES[r].nom}, ${ROLES[r].vrai}. ${ROLES[r].court}${nombre ? ` ${nombre} dans la partie.` : ''}`; if (e.ariaLabel !== s) e.ariaLabel = s; });
}
// Bouche-trou : en combien de points. Tout le monde voit le compteur, seul l'hôte y touche.
const aPoints = () => ecran.nom === 'carte' && ecran.jeu.id === 'trous', but = () => trous.ajuster(ecran.compo).points; let signe = null;
for (const [id, d] of [['moins', -1], ['plus', 1]]) { const e = $(id); for (const [q, v] of [['pointerdown', id], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) e.addEventListener(q, () => { signe = v; if (enMenu()) interfaces(tic); }); e.addEventListener('click', () => { if (!partie?.hote || !aPoints()) return; gardees.trous = trous.ajuster({ points: but() + d }); partie.montrer('carte', 'trous', gardees.trous); }); }
function dessinerPoints(t) {
  const n = but(), e = $('total'), d = taille(e), s = `${n} point${n > 1 ? 's' : ''} pour gagner`, x = toile(e.firstElementChild, ...d); if ($('total-texte').textContent !== s) $('total-texte').textContent = s; G.ecrire(x, String(n), d[0] / 2, d[1] * 0.56, 52, d[0], 'chuteFort'); G.ecrire(x, s.slice(String(n).length + 1), d[0] / 2, d[1] - 8, 21, d[0] - 4, 'chute');
  if (partie?.hote) for (const [id, c, bout] of [['moins', '-', trous.POINTS.min], ['plus', '+', trous.POINTS.max]]) { const b = $(id), q = [b.clientWidth + 28, b.clientHeight + 28]; b.disabled = n === bout; G.bouton(toile(b.firstElementChild, ...q), ...q, t, { texte: c, sombre: true, appuye: signe === id && !b.disabled }); }
}
export const vif = () => ouvert() && ecran.nom === 'jeu' && jouant().vif();
const contexte = () => ({ partie, theatre, compo: jouant().ajuster(ecran.compo, partie.joueurs.length), annoncer, redessiner: () => { if (ouvert()) interfaces(tic); } });
$('action').addEventListener('click', () => {
  if (ecran.nom === 'jeu') return jouant().appuyer(); if (ecran.nom !== 'carte') return partie?.montrer('menu');
  const J = jouant(), n = J.MIN - partie.joueurs.length; if (n > 0) return annoncer(JEU.manque(n, J.MIN)); const c = contexte(), id = ecran.jeu.id; partie.montrer('jeu', id); J.lancer(c);
});
function montrer({ nom, jeu: id, compo: choisie }) {
  const j = jeu(id), n = (nom === 'carte' || nom === 'jeu') && j ? nom : nom === 'menu' ? 'menu' : 'cellule'; if (n === ecran.nom && j === ecran.jeu) { ecran.compo = choisie; return interfaces(tic); }
  if (n !== 'cellule') scan.fermer(); if (n !== 'jeu') { arreterJeux(); if (ecran.nom === 'jeu') cellule.peupler(presents); } ecran = { nom: n, jeu: n === 'menu' || n === 'cellule' ? null : j, compo: choisie }; disposer(); if (n === 'jeu') { if (!partie.hote) jouant().rejoindre(contexte()); return annoncer(JEU.ouverture[j.id]); }
  annoncer(n === 'carte' ? j.regle + (reglage() && partie.hote ? JEU.touche : '') : n === 'menu' ? (partie.hote ? CELLULE.menu : CELLULE.attente(partie.joueurs.find((k) => k.id === 'hote')?.nom ?? '')) : CELLULE.retour); interfaces(tic);
}
function disposer() {
  etape = 0; carteAppuyee = null; actionAppuyee = false; for (const k of ['menu', 'carte', 'jeu']) boite.classList.toggle(k === 'jeu' ? 'jeu-ouvert' : k, ecran.nom === k);
  $('cartes').hidden = ecran.nom !== 'menu'; $('elue').hidden = ecran.nom !== 'carte' || reglage(); $('reglage').hidden = !reglage(); boite.classList.toggle('reglages', reglage()); $('points').hidden = !aPoints(); $('moins').hidden = $('plus').hidden = !partie?.hote; boite.classList.toggle('a-points', aPoints()); for (const c of choix) c.disabled = !partie?.hote; $('action').hidden = !partie?.hote || ecran.nom === 'menu'; for (const c of cartes) c.disabled = !partie?.hote;
  $('quitter').setAttribute('aria-label', partie?.hote && enMenu() ? 'Revenir en arrière' : 'Quitter la partie'); mesurer();
}
const PIVOT = [-1, -0.5, 0.15, 0.8, 1.06, 0.97];
function dessinerMenu(t) {
  const fige = t === 0;
  if (ecran.nom === 'menu') cartes.forEach((e, i) => { // elles sont distribuées une à une
    const d = taille(e), a = fige ? 99 : etape - i, x = toile(e.firstElementChild, ...d); if (a > 0) { if (a < 3) x.translate(0, [0, d[1] * 0.35, -6][a]); G.carte(x, ...d, t, { jeu: JEUX[i], g: 70 + i * 9, appuye: carteAppuyee === i, penche: [-0.02, 0.018, 0.015, -0.02][i % 4] }); }
  });
  if (reglage()) return dessinerReglage(t); if (aPoints()) dessinerPoints(t);
  if (ecran.nom === 'carte') { const e = $('elue'), [l, h] = taille(e), w = Math.min(l, h * 0.76), k = w * 1.3, x = toile(e.firstElementChild, l, h); x.translate((l - w) / 2, Math.max(0, (h - k) / 2)); G.carte(x, w, k, t, { jeu: ecran.jeu, g: 70, tour: fige ? 1 : PIVOT[etape - 1] ?? 1, penche: -0.02 }); }
}

const taille = (e) => [e.clientWidth, e.clientHeight];
export function mesurer() {
  if (!ouvert()) return; const l = boite.clientWidth, h = boite.clientHeight, couche = h <= 500 && l >= 560, a = $('affiche').getBoundingClientRect(), b = $('annonce').getBoundingClientRect();
  if (!enMenu() || ecran.nom === 'jeu') cellule.dimensionner(l, h, couche ? 14 : a.bottom + 6, couche ? 14 : h - b.top - 16);
  jouant().mesurer(); if (phrase) compo = G.preparerBulle(phrase, ...taille($('annonce')), lignes()); interfaces(tic);
}
function interfaces(t, avancer = false) {
  const c = (e) => toile(e.querySelector('canvas'), ...taille(e));
  dessinerMenu(t);
  const b = ecran.nom === 'jeu' ? jouant().pied() : !partie?.hote || ecran.nom === 'menu' ? null : ecran.nom === 'cellule' ? { texte: 'LES JEUX' } : { texte: 'LANCER' };
  $('action').hidden = !b; if (b) { $('action').disabled = !!b.inactif; if ($('action').ariaLabel !== b.texte) $('action').ariaLabel = b.texte; } if (ecran.nom === 'jeu') jouant().image(t, avancer);
  if (b) { const e = $('action'), d = [e.clientWidth + 28, e.clientHeight + 28]; G.bouton(toile(e.firstElementChild, ...d), ...d, t, { ...b, appuye: actionAppuyee && !b.inactif }); }
  if (!enMenu()) G.tuiles(c($('affiche')), ...taille($('affiche')), t, { code: partie?.code ?? '', n: LONGUEUR });
  scan.image(t, presents.length);
  G.croix(c($('quitter')), ...taille($('quitter')), t, { appuye });
  if (compo) { age++; vus += Math.max(4, Math.ceil(compo.L.length / 5)); G.bulle(c($('annonce')), ...taille($('annonce')), t, compo, vus, [0.7, 1.1, 0.96, 1.02][age - 1] ?? 1, true); }
}
export const estrade = () => (ouvert() && ecran.nom === 'jeu' ? jouant().estrade() : null);
export function image(t, fige) { tic = t; etape++; interfaces(t, true); if (!enMenu()) cellule.image(fige); }
