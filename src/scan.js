// Rejoindre en scannant : le QR code ouvre le jeu avec le code de la partie déjà rempli (?code=ABCD).
import qrcode from 'qrcode-generator';
import { nettoyer, LONGUEUR } from './reseau.js';
import { toile } from './pixel.js';
import * as G from './gonfle.js';

const $ = (id) => document.getElementById(id), boite = $('scan'), bouton = $('montrer-scan');
let grille = null, code = '', appuye = false;
export const lien = (c) => new URL('./?code=' + c, location.href).href;
// Le code apporté par l'adresse, s'il est complet.
export const invitation = () => { const c = nettoyer(new URLSearchParams(location.search).get('code') ?? ''); return c.length === LONGUEUR ? c : ''; };

export const ouvert = () => !boite.hidden;
export function preparer(c) { if (c === code) return; code = c; const q = qrcode(0, 'M'); q.addData(lien(c)); q.make(); grille = q; } // 0 : la plus petite taille qui suffit
export function ouvrir() { if (!grille) return; boite.hidden = false; boite.focus({ preventScroll: true }); redessiner(); }
export function fermer() { if (!ouvert()) return; boite.hidden = true; bouton.focus({ preventScroll: true }); }
let redessiner = () => {};
export function brancher(f) { redessiner = f; }
bouton.addEventListener('click', ouvrir); boite.addEventListener('click', fermer);
for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false]]) bouton.addEventListener(e, () => { appuye = v; redessiner(); });
addEventListener('keydown', (e) => { if (ouvert() && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); fermer(); } });

export function image(t, joueurs) {
  if (bouton.offsetParent) G.qrBouton(toile(bouton.firstElementChild, bouton.clientWidth, bouton.clientHeight), bouton.clientWidth, bouton.clientHeight, t, { appuye });
  if (!ouvert() || !grille) return;
  const l = boite.clientWidth, h = boite.clientHeight, x = toile(boite.firstElementChild, l, h), couche = l > h, n = grille.getModuleCount();
  // des cases de taille entière et quatre cases de marge : l'appareil photo lit mieux. Le QR ne tremble pas.
  const k = Math.max(2, Math.floor(Math.min(couche ? l * 0.5 : l - 34, couche ? h - 30 : h - 290, 380) / (n + 8))), c = k * (n + 8), X = Math.round(couche ? l * 0.27 - c / 2 : (l - c) / 2), Y = Math.round((h - c) / 2 + (couche ? 0 : -4));
  x.fillStyle = 'rgba(14,6,12,.9)'; x.fillRect(0, 0, l, h); G.panneau(x, X - 6, Y - 6, X + c + 6, Y + c + 6, t); x.fillStyle = '#fff8e6'; x.fillRect(X, Y, c, c); x.fillStyle = '#120806';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (grille.isDark(i, j)) x.fillRect(X + (j + 4) * k, Y + (i + 4) * k, k, k);
  const cx = couche ? l * 0.74 : l / 2, L = couche ? l * 0.44 : l - 30, haut = couche ? h * 0.26 : Y / 2 + 6, bas = couche ? h * 0.56 : Y + c + 50;
  G.plaque(x, 'Scanne pour entrer', cx, haut, 46, L, { fond: G.C.rouge, style: 'chute', g: 8, t }); G.ecrire(x, "Avec l'appareil photo du téléphone", cx, haut + 46, 18, L, 'chute');
  G.plaque(x, [...code].join(' '), cx, bas, 44, L, { g: 12, t }); G.ecrire(x, `${joueurs} dans la cellule. Touche pour fermer.`, cx, bas + 46, 18, L, 'chute');
}
