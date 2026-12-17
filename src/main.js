import { Diable } from './diable.js';
import { Decor } from './decor.js';
import { NOMS } from './poses.js';
import { REPLIQUES, VANNES, CUL, ACCUEILS, LENTEUR, TRONCHES, CHOIX, SANS_PHOTO, INVITE, CODE, CREATION, RECHERCHE, ECHECS } from './repliques.js';
import { PIXEL, toile } from './pixel.js';
import * as G from './gonfle.js';
import * as studio from './studio.js';
import * as salon from './salon.js';
import { invitation } from './scan.js';
import { BANC, demarrer } from './essai.js';
import { verifier } from './version.js';
import { nettoyer, LONGUEUR } from './reseau.js';

const $ = (id) => document.getElementById(id);
const calme = matchMedia('(prefers-reduced-motion: reduce)');
// Le diable et l'interface vivent en basse cadence au repos. Dès qu'il se passe quelque chose,
// les images s'enchaînent plus vite, et la première est toujours dessinée sur-le-champ.
const REPOS = 1000 / 12, ACTION = 1000 / 19;
const MARGE = 14; // les formes gonflées débordent de leur boîte

const zone = $('diable'), pseudo = $('pseudo'), bouton = $('jouer'), code = $('code');
const ETAPES = { pseudo: $('formulaire'), choix: $('choix'), code: $('saisie') };
let etape = 'pseudo', occupe = false;
// le banc d'essai affiche beaucoup d'écrans à la fois : il se passe des flammes
// Un téléphone qui se met en veille peut reprendre la mémoire graphique : la toile vide se cache, puis revient toute seule.
document.addEventListener('webglcontextlost', (e) => { e.preventDefault(); e.target.style.visibility = 'hidden'; }, true);
document.addEventListener('webglcontextrestored', (e) => { e.target.style.visibility = ''; }, true);
const decor = BANC ? { dimensionner() {}, image() {} } : new Decor($('decor'), PIXEL);
let T = { logo: [0, 0], bulle: [0, 0], champ: [0, 0], jouer: [0, 0], portrait: [0, 0], scene: [0, 0] };
let diable = null, repos = 0, choc = 9, grainChoc = 1, gonfle = 0, elan = 0, appuye = false, tic = 0, parleJusqua = 0;

/* ---------- Répliques ---------- */
const replique = { texte: '', compo: null, vus: 0, age: 0 };
let chute = null, finChute = 0;
// `question` : rempli quand `texte` est la chute d'une blague.
function dire([pose, texte, poseChute, fin, question = '']) {
  chute = fin ? [poseChute, fin, null, null, texte] : null; finChute = question ? performance.now() + 1100 : 0; calmer();
  Object.assign(replique, { texte, question, vus: calme.matches ? 999 : 0, age: 0 });
  composerReplique();
  $('replique').textContent = texte.replaceAll('*', '');
  parleJusqua = performance.now() + Math.min(1700, 500 + texte.length * 22);
  diable?.changer(pose, true); repos = 0;
  pas(performance.now());
}
function composerReplique() { const { texte, question } = replique; replique.compo = question ? G.preparerChute(question, texte, ...T.bulle) : G.preparerBulle(texte, ...T.bulle); }
// On laisse la chute se lire : pendant une seconde, toucher le diable le secoue sans passer à la suite.
function toucher() { if (performance.now() < finChute) diable?.changer(diable.pose, true); else dire(auHasard()); }
let invite = BANC ? '' : invitation();
const bonjour = () => { const L = invite ? INVITE : ACCUEILS; return L[(Math.random() * L.length) | 0]; };
const sacs = []; let tour = 0;
function auHasard() {
  if (chute) return chute; // elle n'arrive jamais toute seule : chacun lit à son rythme
  // On vide le sac avant de répéter une réplique, et on change toujours de position.
  // Une vanne limite, une blague de cul, une insulte, et on recommence.
  const L = [VANNES, CUL, REPLIQUES], k = tour++ % L.length, tout = L[k], sac = (sacs[k] ||= []); if (!sac.length) sac.push(...tout.map((r) => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
  const i = sac.findIndex(([pose]) => pose !== diable?.pose);
  return sac.splice(Math.max(0, i), 1)[0];
}

/* ---------- Le joueur traîne ---------- */
// Douze secondes sans rien faire et le diable s'énerve, puis de pire en pire.
let calmeDepuis = performance.now(), colere = 0, ecranColere = '';
function calmer() { calmeDepuis = performance.now(); }
for (const e of ['pointerdown', 'keydown', 'input']) addEventListener(e, () => { calmer(); salon.calmer(); }, true);
document.addEventListener('visibilitychange', calmer);
setInterval(() => {
  if (document.hidden || studio.ouvert() || salon.ouvert() || occupe) { calmer(); return; }
  const e = etape === 'pseudo' && pseudo.value.trim() ? 'pret' : etape, L = LENTEUR[e]; if (e !== ecranColere) { ecranColere = e; colere = 0; }
  if (chute || performance.now() - calmeDepuis < 12000) return;
  dire(L[colere < L.length ? colere : (Math.random() * L.length) | 0]); colere++;
}, 500);

/* ---------- Mise en page ---------- */
function mesurer() {
  const t = (e, m = 0) => [e.clientWidth + m * 2, e.clientHeight + m * 2];
  T = { logo: t($('logo').parentElement), bulle: t($('bulle')), champ: t(pseudo.parentElement, MARGE), jouer: t(bouton, MARGE), portrait: t($('portrait'), 22), scene: t(zone) };
  const fond = $('decor').parentElement, l = fond.clientWidth, h = fond.clientHeight, p = ETAPES[etape].getBoundingClientRect(), z = zone.getBoundingClientRect();
  decor.dimensionner(l, h, Math.max(0, Math.min(h - p.top - scrollY, h - z.bottom - scrollY + 30)), 0);
  decor.image(tic);
  if (diable && !salon.ouvert()) placer(zone);
  if (replique.texte) composerReplique();
  dessiner(tic); studio.mesurer(); salon.mesurer();
}

function dessiner(t) {
  G.logo(toile($('logo'), ...T.logo), ...T.logo, t);
  if (replique.compo) {
    const [l, h] = T.bulle, x = toile($('bulle-dessin'), l, h + G.DEBORD); x.translate(0, G.DEBORD);
    G.bulle(x, l, h, t, replique.compo, replique.vus, calme.matches ? 1 : (replique.question ? [0.5, 1.16, 0.94, 1.04] : [0.7, 1.1, 0.96, 1.02])[replique.age] ?? 1);
    if (chute && replique.vus >= replique.compo.L.length) G.suite(x, l, h, t, replique.compo);
  }
  if (etape === 'pseudo') { dessinerChamp(t); dessinerVignette(t); dessinerBouton(t); } else dessinerSuite(t);
}
const GROS = { creer: { texte: 'CRÉER' }, rejoindre: { texte: 'REJOINDRE', sombre: true }, entrer: { texte: 'ENTRER' } };
let gros = null;
function dessinerSuite(t) {
  for (const b in GROS) { const e = $(b), d = [e.clientWidth + MARGE * 2, e.clientHeight + MARGE * 2]; if (e.offsetParent) G.bouton(toile(e.firstElementChild, ...d), ...d, t, { ...GROS[b], sombre: GROS[b].sombre || (b === 'entrer' && e.disabled), appuye: gros === b && !e.disabled }); }
  if (etape === 'code') { const e = code.parentElement, d = [e.clientWidth + MARGE * 2, e.clientHeight + MARGE * 2]; G.tuiles(toile($('code-dessin'), ...d), ...d, t, { code: codeLu(), n: LONGUEUR, curseur: document.activeElement === code ? codeLu().length : -1 }); }
  const r = $('retour'); G.retour(toile(r.firstElementChild, r.clientWidth, r.clientHeight), r.clientWidth, r.clientHeight, t, { appuye: gros === 'retour' });
}
let vignetteAppuyee = false;
const dessinerVignette = (t) => G.vignette(toile($('portrait-dessin'), ...T.portrait), ...T.portrait, t, { image: studio.joueur.dessin, appuye: vignetteAppuyee });
const dessinerChamp = (t) => G.champ(toile($('champ-dessin'), ...T.champ), ...T.champ, t, { valeur: pseudo.value, invite: 'Ton pseudo', actif: document.activeElement === pseudo, curseur: [...pseudo.value.slice(0, pseudo.selectionEnd ?? 99)].length });
const dessinerBouton = (t) => G.jouer(toile($('jouer-dessin'), ...T.jouer), ...T.jouer, t, { gonfle, appuye });

/* ---------- Le présentateur ---------- */
async function reveiller() {
  const d = new Diable($('scene'), { unite: PIXEL });
  await d.charger('assets/diable.glb');
  d.surChoc = () => { choc = 0; grainChoc++; };
  diable = d; mesurer(); d.entrer(); pas(performance.now()); ouvrir();
}
reveiller().catch((e) => { console.error(e); const i = new Image(); i.src = 'assets/diable.png'; i.alt = ''; i.className = 'secours'; zone.append(i); });
// On réagit au contact du doigt, pas au relâcher. Le clic ne sert qu'au clavier et aux lecteurs d'écran.
let contact = 0;
zone.addEventListener('pointerdown', (e) => { if (e.button) return; contact = performance.now(); toucher(); });
$('bulle').addEventListener('pointerdown', (e) => { if (!e.button) toucher(); });
zone.addEventListener('click', () => { if (performance.now() - contact > 900) toucher(); });

/* ---------- Photo ---------- */
// Elle est obligatoire : « Jouer » ouvre l'écran photo tant qu'il n'y en a pas, et enchaîne dès qu'elle est gardée.
let tronches = [...TRONCHES], veutJouer = false;
studio.preparer(() => { if (veutJouer) return continuer(); const i = (Math.random() * tronches.length) | 0; dire(tronches.splice(i, 1)[0]); if (!tronches.length) tronches = [...TRONCHES]; },
  () => { $('portrait').setAttribute('aria-label', studio.joueur.dessin ? 'Changer ta photo' : 'Prendre ta photo'); dessinerVignette(tic); if (veutJouer && !studio.joueur.dessin) { veutJouer = false; dire(SANS_PHOTO[(Math.random() * SANS_PHOTO.length) | 0]); } });
for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false]]) $('portrait').addEventListener(e, () => { vignetteAppuyee = v; dessinerVignette(tic); });

/* ---------- Pseudo et bouton ---------- */
pseudo.addEventListener('input', () => { bouton.disabled = !pseudo.value.trim(); pas(performance.now()); });
for (const e of ['focus', 'blur', 'keyup', 'select']) pseudo.addEventListener(e, () => dessinerChamp(tic));
const appui = (v) => () => { appuye = v && !bouton.disabled; dessinerBouton(tic); };
bouton.addEventListener('pointerdown', appui(true));
for (const e of ['pointerup', 'pointerleave', 'pointercancel']) bouton.addEventListener(e, appui(false));
ETAPES.pseudo.addEventListener('submit', (e) => {
  e.preventDefault(); if (!pseudo.value.trim()) return; pseudo.blur(); salon.chauffer().catch(() => {});
  if (studio.joueur.dessin) continuer(); else { veutJouer = true; studio.ouvrir(); }
});
function continuer() { veutJouer = false; const nom = pseudo.value.trim(); if (!nom) return;
  // arrivé par le QR code : on entre tout droit, une seule fois ; si ça rate, le code est déjà écrit
  if (invite) { code.value = invite; invite = ''; aller('code'); entrer(code.value); return; }
  aller('choix'); dire(CHOIX(nom)); }

/* ---------- Créer ou rejoindre ---------- */
function aller(e) { etape = e; gros = null; for (const k in ETAPES) ETAPES[k].hidden = k !== e; $('retour').hidden = e === 'pseudo'; mesurer(); }
function occuper(v) { occupe = v; $('creer').disabled = $('rejoindre').disabled = v; $('entrer').disabled = v || codeLu().length < LONGUEUR; }
async function entrer(c) {
  if (occupe) return; occuper(true); dire(c ? RECHERCHE : CREATION);
  try { await salon.entrer(c, { nom: pseudo.value.trim(), dessin: studio.joueur.dessin }); } catch (e) { if (e.message === 'annule') return; dire(ECHECS[e.message] ?? ECHECS.reseau); }
  occuper(false);
}
salon.preparer((raison) => { if (diable) placer(zone); code.value = ''; occuper(false); aller('choix'); dire(raison ? ECHECS[raison] : CHOIX(pseudo.value.trim())); });
$('creer').addEventListener('click', () => entrer(''));
$('rejoindre').addEventListener('click', () => { aller('code'); occuper(false); dire(CODE); code.focus({ preventScroll: true }); });
$('retour').addEventListener('click', () => { salon.annuler(); occuper(false); if (etape === 'code') { code.blur(); aller('choix'); dire(CHOIX(pseudo.value.trim())); } else { aller('pseudo'); dire(bonjour()); } });
// Réécrire le champ pendant que le clavier compose un mot (Android) le dérègle : « bcdf » devenait « BBCB ».
const codeLu = () => nettoyer(code.value);
code.addEventListener('input', (e) => { if (!e.isComposing && code.value !== codeLu()) code.value = codeLu(); occuper(occupe); dessinerSuite(tic); });
for (const e of ['focus', 'blur']) code.addEventListener(e, () => { if (etape === 'code') dessinerSuite(tic); });
// on écrit toujours à la suite : toucher une case ne déplace pas le curseur
document.addEventListener('selectionchange', () => { const n = code.value.length; if (document.activeElement === code && (code.selectionStart !== n || code.selectionEnd !== n)) code.setSelectionRange(n, n); });
ETAPES.code.addEventListener('submit', (e) => { e.preventDefault(); const c = codeLu(); if (c.length === LONGUEUR) { code.blur(); code.value = c; entrer(c); } });
for (const b of ['creer', 'rejoindre', 'entrer', 'retour']) for (const [e, v] of [['pointerdown', b], ['pointerup', null], ['pointerleave', null], ['pointercancel', null]]) $(b).addEventListener(e, () => { gros = v; if (etape !== 'pseudo') dessinerSuite(tic); });

/* ---------- Pellicule ---------- */
{ // une tuile de grain, sombre et claire, fabriquée une seule fois
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() + Math.random() - 1, s = v > 0; d.data[i] = s ? 255 : 10; d.data[i + 1] = s ? 236 : 4; d.data[i + 2] = s ? 200 : 2; d.data[i + 3] = Math.abs(v) ** 1.5 * (s ? 26 : 58); }
  x.putImageData(d, 0, 0); document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`);
}
let rayure = 0, rayureX = 0;
function poussiere() {
  const cadre = $('poussiere').parentElement, l = cadre.clientWidth, h = cadre.clientHeight, x = toile($('poussiere'), l, h); if (calme.matches) return;
  const A = Math.random; x.lineCap = 'round';
  if (rayure > 0) { rayure--; rayureX += (A() - 0.5) * 3; x.strokeStyle = 'rgba(240,222,182,.16)'; x.lineWidth = 1; x.beginPath(); x.moveTo(rayureX, 0); x.lineTo(rayureX + 2, h); x.stroke(); } else if (A() < 0.02) { rayure = 4 + A() * 8; rayureX = A() * l; }
  if (A() < 0.28) { x.fillStyle = A() < 0.5 ? 'rgba(18,8,6,.7)' : 'rgba(240,222,182,.45)'; const X = A() * l, Y = A() * h; x.beginPath(); x.ellipse(X, Y, 1 + A() * 2, 0.8 + A() * 1.2, A() * 3, 0, 7); x.fill(); }
  if (A() < 0.07) { x.strokeStyle = 'rgba(18,8,6,.6)'; x.lineWidth = 1.2; const X = A() * l, Y = A() * h, r = () => (A() - 0.5) * 46; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + r(), Y + r(), X + r(), Y + r()); x.stroke(); }
}
const ouvrir = () => document.body.classList.add('ouvert');

/* ---------- Boucles ---------- */
let avant = 0, feu = 0, lent = 0;
function boucle(h) {
  requestAnimationFrame(boucle);
  // les flammes tournent à pleine vitesse (ou à 30 images/s si le téléphone peine)
  const ecart = h - feu; if (!calme.matches && salon.flammes() && ecart >= (lent > 40 ? 30 : 14)) { feu = h; lent = Math.max(0, Math.min(60, lent + (ecart > 26 && ecart < 200 ? 1 : -0.5))); decor.image(h / 1000); }
  const agite = salon.vif() || diable?.presse || choc < 4 || replique.vus < (replique.compo?.L.length ?? 0) || (gonfle !== (bouton.disabled ? 0 : 1));
  studio.boucle(h);
  if (h - avant >= (agite ? ACTION : REPOS) - 4) pas(h);
}
// Une image du diable et de l'interface.
// Le diable monte sur la scène du mini-jeu quand c'est lui qui parle, puis revient à l'accueil.
let discours = -1;
function placer(el) {
  const c = $('scene'); if (c.parentElement !== el) el.prepend(c); const l = el.clientWidth, e = el.clientHeight; if (!l || !e || (placer.l === l && placer.e === e && placer.el === el)) return;
  Object.assign(placer, { el, l, e }); diable.dimensionner(l, e); c.style.width = c.width * PIXEL + 'px'; c.style.height = c.height * PIXEL + 'px';
}
function presenter(h) {
  const s = salon.estrade(); if (!s || !diable) return; placer(s.el); if (s.n !== discours) { discours = s.n; diable.changer(s.pose, true); parleJusqua = h + Math.min(2600, 500 + s.longueur * 22); } diable.parle = h < parleJusqua; diable.image();
}
function pas(h) {
  avant = h; tic = calme.matches ? 0 : h / 1000;
  if (salon.ouvert()) { salon.image(tic, calme.matches); presenter(h); poussiere(); return; }
  if (studio.ouvert()) { studio.image(tic); poussiere(); return; } // le diable attend derrière
  // le bouton se gonfle comme un ballon, avec un rebond
  const cible = bouton.disabled ? 0 : 1;
  if (calme.matches) gonfle = cible; else { elan = elan * 0.35 + (cible - gonfle) * 0.8; gonfle += elan; if (Math.abs(elan) < 0.02 && Math.abs(cible - gonfle) < 0.02) { gonfle = cible; elan = 0; } }
  // toute la réplique est là en 5 ou 6 images
  const total = replique.compo?.L.length ?? 0;
  replique.age++; if (replique.vus < total + 9) replique.vus += Math.max(4, Math.ceil(total / 5));
  dessiner(tic); poussiere();
  if (choc < 4) G.eclats(toile($('choc'), ...T.scene), ...T.scene, T.scene[0] / 2, T.scene[1] * 0.45, choc++, grainChoc);
  if (!diable) return;
  diable.parle = h < parleJusqua;
  if (!calme.matches && ++repos > 70) { repos = 0; const p = NOMS.filter((q) => q !== diable.pose); diable.changer(p[(Math.random() * p.length) | 0]); }
  diable.image();
}

// Le pseudo survit à un rechargement, comme la photo.
try { pseudo.value = sessionStorage.getItem('diablo.pseudo') ?? ''; bouton.disabled = !pseudo.value.trim(); } catch { /* stockage bloqué */ }
pseudo.addEventListener('input', () => { try { sessionStorage.setItem('diablo.pseudo', pseudo.value); } catch { /* idem */ } });
// On ne recharge jamais quelqu'un en pleine partie, en pleine photo ou en train d'écrire.
const majour = () => BANC || verifier(() => !salon.ouvert() && !studio.ouvert() && !occupe && document.activeElement !== pseudo && document.activeElement !== code);
majour(); document.addEventListener('visibilitychange', majour); addEventListener('pageshow', majour); setInterval(majour, 60000);

mesurer(); decor.image(1); dire(bonjour());
setTimeout(ouvrir, 900);
new ResizeObserver(mesurer).observe(document.querySelector('.jeu')); addEventListener('resize', mesurer);
requestAnimationFrame(boucle);
if (BANC) demarrer(salon);
