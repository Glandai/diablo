// L'écran photo : la caméra redessinée en direct, la prise, puis garder ou refaire.
// La photo reste dans l'onglet (sessionStorage) et disparaît avec lui. Seul le dessin est montré aux autres joueurs (salon.js).
import { Portrait, COTE, OVALE } from './portrait.js';
import { toile } from './pixel.js';
import { STUDIO } from './repliques.js';
import * as G from './gonfle.js';

const CLE = 'diablo.photo', MARGE = 14;
const $ = (id) => document.getElementById(id);
const boite = $('studio'), video = $('video'), fichier = $('fichier');
const BOUTONS = { refaire: { texte: 'REFAIRE', sombre: true }, garder: { texte: 'GARDER' }, declencher: { texte: 'SOURIS !' }, choisir: { texte: 'MES PHOTOS' } };
const MONTRE = { attente: ['choisir'], direct: ['declencher'], pris: ['refaire', 'garder'], refus: ['choisir'], absente: ['choisir'] };

// La photo du joueur. `brut` : le carré d'origine, visage dans l'ovale OVALE (pour la suite du jeu). `dessin` : la version encrée.
export const joueur = { brut: null, dessin: null };
const copie = (c) => { const o = document.createElement('canvas'); o.width = o.height = COTE; o.getContext('2d').drawImage(c, 0, 0); return o; };

let etat = 'ferme', portrait = null, flux = null, essai = 0, flash = 0, cliche = null, cale = { zoom: 1, dx: 0, dy: 0 }, compo = null, vus = 0, age = 0, appuye = null, depuis = 0, tic = 0, vue = 0, dUnFichier = false, auGarde = () => {}, aLaFermeture = () => {};
export const ouvert = () => etat !== 'ferme';

function passer(e) {
  etat = e; appuye = null;
  for (const b in BOUTONS) $(b).hidden = !MONTRE[e].includes(b);
  compo = G.preparerBulle(STUDIO[e], $('consigne').clientWidth, $('consigne').clientHeight); vus = age = 0; $('consigne-texte').textContent = STUDIO[e].replaceAll('*', '');
  image(); viser(); (boite.querySelector('.commandes button:not([hidden])') || $('fermer')).focus({ preventScroll: true });
  depuis = performance.now();
}
async function demarrer() {
  const n = ++essai; dUnFichier = false; passer('attente');
  try {
    const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } } });
    if (n !== essai) { f.getTracks().forEach((p) => p.stop()); return; } // refermé entre-temps
    flux = f; video.srcObject = f; await video.play(); if (n === essai) passer('direct');
  } catch (e) { if (n === essai) { couper(); passer(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'refus' : 'absente'); } }
}
function couper() { flux?.getTracks().forEach((p) => p.stop()); flux = null; video.srcObject = null; }
function montrer() {
  portrait ??= new Portrait(); boite.hidden = false; document.querySelector('.jeu').inert = true;
}
export function ouvrir() {
  const r = $('portrait').getBoundingClientRect(); boite.style.setProperty('--x', r.left + r.width / 2 + 'px'); boite.style.setProperty('--y', r.top + r.height / 2 + 'px');
  // Sans caméra accessible (certaines applis, page non sécurisée) : le téléphone propose lui-même photo ou galerie.
  if (!navigator.mediaDevices?.getUserMedia) { fichier.click(); return; }
  montrer(); demarrer();
}
function fermer() {
  essai++; couper(); etat = 'ferme'; boite.hidden = true; portrait?.liberer(); portrait = null; cliche = null; document.querySelector('.jeu').inert = false; $('portrait').focus({ preventScroll: true }); aLaFermeture();
}
function declencher() {
  if (!video.videoWidth) return;
  // on garde l'image entière, pour pouvoir la recadrer ensuite
  const c = document.createElement('canvas'), k = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight)); c.width = video.videoWidth * k; c.height = video.videoHeight * k;
  const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(video, 0, 0, c.width, c.height); saisir(c, 0.5);
}
function saisir(c, haut) { cliche = c; cale = { zoom: 1, dx: 0, dy: 0, haut }; portrait.peindre(c, { ...cale, pose: true }); flash = 1; passer('pris'); }
// Un doigt déplace la photo sous le cadre, deux doigts l'agrandissent (la molette aussi).
{
  const doigts = new Map(), v = $('viseur'), recaler = (zoom, dx, dy) => { const k = Math.max(0.5, Math.min(5, zoom)), m = 0.5 * Math.max(1, k); cale = { ...cale, zoom: k, dx: Math.max(-m, Math.min(m, dx)), dy: Math.max(-m, Math.min(m, dy)) }; portrait.peindre(cliche, { ...cale, pose: true }); viser(); };
  const mesure = () => { const p = [...doigts.values()], x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length; return { x, y, e: p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0 }; };
  v.addEventListener('pointerdown', (e) => { if (etat !== 'pris') return; v.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); });
  v.addEventListener('pointermove', (e) => {
    if (etat !== 'pris' || !doigts.has(e.pointerId)) return; const a = mesure(); doigts.set(e.pointerId, [e.clientX, e.clientY]); const b = mesure(), c = v.clientWidth - 52, k = a.e && b.e ? b.e / a.e : 1;
    const r = v.getBoundingClientRect(), px = (a.x - r.left - r.width / 2) / c, py = (a.y - r.top - r.height / 2) / c; // on agrandit autour des doigts
    recaler(cale.zoom * k, (cale.dx - px) * k + px + (b.x - a.x) / c, (cale.dy - py) * k + py + (b.y - a.y) / c);
  });
  for (const q of ['pointerup', 'pointercancel']) v.addEventListener(q, (e) => doigts.delete(e.pointerId));
  v.addEventListener('wheel', (e) => { if (etat !== 'pris') return; e.preventDefault(); const k = Math.exp(-e.deltaY / 400); recaler(cale.zoom * k, cale.dx * k, cale.dy * k); }, { passive: false });
}
function garder() {
  joueur.brut = copie(portrait.brut); joueur.dessin = copie(portrait.canvas);
  try { sessionStorage.setItem(CLE, joueur.brut.toDataURL('image/jpeg', 0.88)); } catch { /* navigation privée : la photo reste au moins en mémoire */ }
  fermer(); auGarde();
}
const COMMANDES = { refaire: () => (dUnFichier ? fichier.click() : flux ? passer('direct') : demarrer()), garder, declencher, choisir: () => fichier.click(), fermer };
for (const b in COMMANDES) {
  const e = $(b), presse = (v) => () => { appuye = v ? b : null; if (ouvert()) image(); };
  e.addEventListener('pointerdown', presse(true)); for (const q of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(q, presse(false));
  // un double appui ne doit pas valider la photo qu'on vient de prendre
  e.addEventListener('click', () => { if (b === 'fermer' || performance.now() - depuis > 450) COMMANDES[b](); });
}
fichier.addEventListener('change', () => {
  const f = fichier.files[0]; fichier.value = ''; if (!f) return;
  const i = new Image(), u = URL.createObjectURL(f);
  i.onload = () => { if (!ouvert()) montrer(); essai++; couper(); dUnFichier = true; saisir(i, i.naturalHeight > i.naturalWidth ? 0.3 : 0.5); URL.revokeObjectURL(u); };
  i.onerror = () => URL.revokeObjectURL(u); i.src = u;
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert()) fermer(); });
// L'appli passe en arrière-plan : on lâche la caméra, on la reprend au retour.
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (flux) { couper(); if (etat === 'direct') etat = 'pause'; } } else if (etat === 'pause') demarrer(); });

/* ---------- Dessin ---------- */
const taille = (e, m = 0) => [e.clientWidth + m * 2, e.clientHeight + m * 2];
// La bulle et les boutons, à la cadence du reste de l'interface.
export function image(t = tic) {
  tic = t; if (!ouvert()) return;
  if (compo) { age++; vus += Math.max(4, Math.ceil(compo.L.length / 5)); const d = taille($('consigne')); G.bulle(toile($('consigne-dessin'), ...d), ...d, t, compo, vus, [0.7, 1.1, 0.96, 1.02][age - 1] ?? 1, true); }
  for (const b in BOUTONS) { const e = $(b); if (e.hidden) continue; const d = taille(e, MARGE); G.bouton(toile(e.firstElementChild, ...d), ...d, t, { ...BOUTONS[b], appuye: appuye === b }); }
  const d = taille($('fermer')); G.croix(toile($('fermer').firstElementChild, ...d), ...d, t, { appuye: appuye === 'fermer' });
}
// Le viseur suit la caméra, une trentaine de fois par seconde.
function viser() {
  const d = taille($('viseur')); let im = null;
  if (etat === 'direct' && video.videoWidth) im = portrait.peindre(video, { miroir: true }); else if (etat === 'pris' || etat === 'pause') im = portrait.canvas;
  G.viseur(toile($('viseur-dessin'), ...d), ...d, tic, { image: im, flash, guide: etat === 'direct' || etat === 'pris' ? OVALE : null }); flash = flash > 0.2 ? flash * 0.55 : 0;
}
export function boucle(h) { if (ouvert() && h - vue > 30) { vue = h; viser(); } }
export function mesurer() { if (!ouvert()) return; compo = compo && G.preparerBulle(STUDIO[etat] ?? STUDIO.direct, ...taille($('consigne'))); image(); viser(); }

export function preparer(garde, fermeture) {
  auGarde = garde; aLaFermeture = fermeture; $('portrait').addEventListener('click', ouvrir);
  // Page rechargée pendant la partie : on retrouve la photo.
  let d = null; try { d = sessionStorage.getItem(CLE); } catch { /* stockage bloqué */ } if (!d) return;
  const i = new Image(); i.onload = () => { const p = new Portrait(); p.peindre(i, { pose: true }); joueur.brut = copie(p.brut); joueur.dessin = copie(p.canvas); p.liberer(); fermeture(); }; i.src = d;
}
