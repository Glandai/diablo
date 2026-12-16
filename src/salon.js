// La cellule : connexion, liste des joueurs, et l'interface posée sur la 3D.
import { Partie, LONGUEUR } from './reseau.js';
import { Cellule } from './cellule.js';
import { CELLULE } from './repliques.js';
import { COTE } from './portrait.js';
import { PIXEL, toile } from './pixel.js';
import * as G from './gonfle.js';

const $ = (id) => document.getElementById(id), boite = $('salon');
let partie = null, cellule = null, chargement = null, dessins = new Map(), avant = [], compo = null, phrase = '', vus = 0, age = 0, appuye = false, essai = 0, veille = null, auDepart = () => {}, tic = 0;
export const ouvert = () => !boite.hidden;
export const preparer = (depart) => { auDepart = depart; };

// Le modèle se charge dès qu'on s'approche, pour que l'entrée soit immédiate.
export function chauffer() {
  return (chargement ??= (async () => { const c = new Cellule($('cellule'), PIXEL); await c.charger('assets/prisonnier.glb'); cellule = c; })().catch((e) => { chargement = null; throw e; }));
}
// Seule la version dessinée du visage part vers les autres téléphones.
function tete(dessin) { if (!dessin) return null; const c = document.createElement('canvas'); c.width = c.height = 320; c.getContext('2d').drawImage(dessin, 0, 0, 320, 320); return c.toDataURL('image/jpeg', 0.82); }
const decoder = (src) => new Promise((r) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = COTE; c.getContext('2d').drawImage(i, 0, 0, COTE, COTE); r(c); }; i.onerror = () => r(null); i.src = src; });

// Crée (code vide) ou rejoint une partie. Rejette avec la raison de l'échec.
export async function entrer(code, { nom, dessin }) {
  const n = ++essai; partie?.finir(); const p = new Partie({ surListe: (l) => { if (p === partie) actualiser(l); }, surFin: (r) => { if (p === partie) fermer(r); } }); partie = p; avant = []; dessins = new Map();
  try { await Promise.all([chauffer(), code ? p.rejoindre(code, { nom, tete: tete(dessin) }) : p.creer({ nom, tete: tete(dessin) })]); } catch (e) { if (!/^(inconnu|plein|bloque|reseau)$/.test(e.message)) console.error(e); p.finir(); if (n !== essai) throw new Error('annule'); partie = null; throw new Error(['inconnu', 'plein', 'bloque'].includes(e.message) ? e.message : 'reseau'); }
  if (n !== essai) { p.finir(); throw new Error('annule'); }
  boite.hidden = false; document.querySelector('.jeu').inert = true; $('affiche-texte').textContent = 'Code de la partie : ' + [...p.code].join(' '); cellule.peupler([]); mesurer(); await actualiser(p.joueurs); garderEveille(); $('quitter').focus({ preventScroll: true });
}
export function annuler() { essai++; partie?.finir(); partie = null; }
async function actualiser(liste) {
  const p = partie;
  // deux mises à jour peuvent se croiser : chacune attend le même décodage
  const prets = new Map(); await Promise.all(liste.map(async (j) => { if (!dessins.has(j.id)) dessins.set(j.id, j.tete ? decoder(j.tete) : null); prets.set(j.id, await dessins.get(j.id)); }));
  if (p !== partie || !ouvert()) return; const L = p.joueurs.filter((j) => prets.has(j.id)); // la liste a pu changer pendant le décodage
  const venus = L.filter((j) => !avant.some((k) => k.id === j.id)), partis = avant.filter((j) => !L.some((k) => k.id === j.id));
  for (const j of partis) dessins.delete(j.id);
  const premier = !avant.length; avant = [...L]; cellule.peupler(L.map((j) => ({ id: j.id, nom: j.nom, dessin: prets.get(j.id) })));
  $('joueurs').replaceChildren(...L.map((j) => Object.assign(document.createElement('li'), { textContent: j.nom })));
  if (premier) annoncer(p.hote ? CELLULE.seul : CELLULE.bienvenue(L.find((j) => j.id === p.moi)?.nom ?? '')); else if (venus.length) annoncer(CELLULE.entre(venus.at(-1).nom)); else if (partis.length) annoncer(CELLULE.sort(partis.at(-1).nom));
}
function annoncer(s) { phrase = s; vus = age = 0; compo = G.preparerBulle(s, $('annonce').clientWidth, $('annonce').clientHeight); $('annonce-texte').textContent = s.replaceAll('*', ''); }
export function fermer(raison) { essai++; const p = partie; partie = null; p?.finir(); boite.hidden = true; document.querySelector('.jeu').inert = false; cellule?.peupler([]); veille?.release().catch(() => {}); veille = null; auDepart(raison); }

// L'écran reste allumé : s'il s'éteint, le téléphone coupe la liaison.
async function garderEveille() { try { veille = await navigator.wakeLock?.request('screen'); } catch { /* batterie faible ou navigateur ancien */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && ouvert()) garderEveille(); });
addEventListener('pagehide', () => partie?.finir());
for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false]]) $('quitter').addEventListener(e, () => { appuye = v; if (ouvert()) interfaces(tic); });
$('quitter').addEventListener('click', () => fermer());

const taille = (e) => [e.clientWidth, e.clientHeight];
export function mesurer() {
  if (!ouvert()) return; const l = boite.clientWidth, h = boite.clientHeight, couche = h <= 500 && l >= 560, a = $('affiche').getBoundingClientRect(), b = $('annonce').getBoundingClientRect();
  cellule.dimensionner(l, h, couche ? 14 : a.bottom + 6, couche ? 14 : h - b.top - 16);
  if (phrase) compo = G.preparerBulle(phrase, ...taille($('annonce'))); interfaces(tic);
}
function interfaces(t) {
  const c = (e) => toile(e.querySelector('canvas'), ...taille(e));
  G.tuiles(c($('affiche')), ...taille($('affiche')), t, { code: partie?.code ?? '', n: LONGUEUR });
  G.croix(c($('quitter')), ...taille($('quitter')), t, { appuye });
  if (compo) { age++; vus += Math.max(4, Math.ceil(compo.L.length / 5)); G.bulle(c($('annonce')), ...taille($('annonce')), t, compo, vus, [0.7, 1.1, 0.96, 1.02][age - 1] ?? 1, true); }
}
export function image(t, fige) { tic = t; interfaces(t); cellule.image(fige); }
