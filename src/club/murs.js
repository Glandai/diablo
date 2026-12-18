// La crasse des murs : tags, affiches arrachées, autocollants, coulures, traces de doigts.
// Peinte une fois par lieu sur une toile, puis collée sur le mur par le shader (1 unité = 240 px, de x = -3,2 à 3,2, y = 0 à 3,2).
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace } from 'three';
import { LETTRES } from '../alphabet.js';

const U = 240, L = 1536, H = 768, X = (x) => L / 2 + x * U, Y = (y) => H - y * U, { PI, sin, cos, max } = Math;
const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const VERT = '#a6e22e', ROSE = '#ff2f7d', UV = '#8b46ff', CYAN = '#2fd0c8', OS = '#e8dcc0', ROUGE = '#c8201a', JAUNE = '#f2b01e', NOIR = '#0a0608';
const large = (mot) => [...mot].reduce((s, c) => s + (LETTRES[c]?.l ?? 3) + 1.5, -1.5);

// Un tag à la bombe ou au marqueur, qui coule. (x, y) : le centre, en unités du décor ; h : la hauteur des lettres.
function tag(c, q, mot, x, y, h, couleur, { gras = 0.13, angle = 0, coule = 0, bord = null } = {}) {
  const k = (h * U) / 7, l = large(mot); c.save(); c.translate(X(x), Y(y)); c.rotate(angle); c.scale(k, k); c.translate(-l / 2, -3.5); c.lineCap = c.lineJoin = 'round'; let px = 0; const P = new Path2D(), gouttes = [];
  for (const ch of mot) { const g = LETTRES[ch]; if (g) { const dy = (q() - 0.5) * 0.9, r = (q() - 0.5) * 0.12; for (const t of g.t) t.forEach(([a, b], i) => { const u = a + px + (b - 3.5) * r, v = b + dy; if (i) P.lineTo(u, v); else P.moveTo(u, v); if (q() < coule && b > 2) gouttes.push([u, v, 1 + q() * 5]); }); } px += (g?.l ?? 3) + 1.5; }
  const e = gras * 7; if (bord) { c.strokeStyle = bord; c.lineWidth = e * 2.1; c.stroke(P); } c.strokeStyle = c.fillStyle = couleur; c.lineWidth = e; c.stroke(P);
  for (const [u, v, d] of gouttes) { c.lineWidth = e * 0.4; c.beginPath(); c.moveTo(u, v); c.lineTo(u, v + d); c.stroke(); c.beginPath(); c.arc(u, v + d, e * 0.3, 0, 7); c.fill(); } c.restore();
}
// Une affiche de soirée, à moitié arrachée.
function affiche(c, q, x, y, w, h, fond, encre, mots, dessin, arrache = 0.25) {
  c.save(); c.translate(X(x), Y(y)); c.rotate((q() - 0.5) * 0.14); const W = w * U, Z = h * U; c.beginPath(); c.moveTo(-W / 2, -Z / 2); c.lineTo(W / 2, -Z / 2); const n = 9; for (let i = 0; i <= n; i++) c.lineTo(W / 2 - (i / n) * W, Z / 2 - q() * Z * arrache); c.closePath();
  c.fillStyle = '#cfc3a6'; c.save(); c.translate(3, 4); c.fill(); c.restore(); c.fillStyle = fond; c.fill(); c.clip(); dessin?.(c, W, Z, encre); c.restore();
  mots.forEach(([m, dy, t, k]) => tag(c, q, m, x, y + dy * h, t, k ?? encre, { gras: 0.17, angle: (q() - 0.5) * 0.05 }));
  c.save(); c.translate(X(x), Y(y)); c.strokeStyle = 'rgba(10,6,8,.35)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const u = (q() - 0.5) * W; c.beginPath(); c.moveTo(u, -Z / 2); c.lineTo(u + (q() - 0.5) * 30, Z / 4); c.stroke(); } c.restore();
}
const SOLEIL = (c, W, Z, e) => { c.fillStyle = e; c.globalAlpha = 0.35; for (let i = 0; i < 9; i++) { const a = (i * PI) / 4.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * W, sin(a) * W); c.lineTo(cos(a + 0.3) * W, sin(a + 0.3) * W); c.fill(); } c.globalAlpha = 1; };
const SMILEY = (c, W, Z, e) => { const r = W * 0.33; c.lineWidth = r * 0.14; c.fillStyle = c.strokeStyle = e; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); for (const s of [-1, 1]) { c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(s * r * 0.5, -r * 0.45); c.lineTo(s * r * 0.2, -r * 0.1); c.moveTo(s * r * 0.2, -r * 0.45); c.lineTo(s * r * 0.5, -r * 0.1); c.stroke(); } c.beginPath(); c.arc(0, r * 0.1, r * 0.55, 0.2, PI - 0.2); c.stroke(); };
const CRANE = (c, W, Z, e) => { const r = W * 0.28; c.fillStyle = e; c.beginPath(); c.arc(0, -r * 0.2, r, 0, 7); c.fill(); c.fillRect(-r * 0.55, r * 0.4, r * 1.1, r * 0.75); c.fillStyle = NOIR; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.4, -r * 0.15, r * 0.27, 0, 7); c.fill(); } for (let i = -1; i < 2; i++) c.fillRect(i * r * 0.35 - 2, r * 0.75, 4, r * 0.4); };
const collants = (c, q, x, y, n, d) => { for (let i = 0; i < n; i++) { const w = 14 + q() * 26, h = 12 + q() * 18; c.save(); c.translate(X(x + (q() - 0.5) * d), Y(y + (q() - 0.5) * d * 0.7)); c.rotate((q() - 0.5) * 1.1); c.fillStyle = [VERT, ROSE, OS, JAUNE, CYAN, ROUGE, UV][(q() * 7) | 0]; if (q() < 0.4) { c.beginPath(); c.arc(0, 0, w / 2, 0, 7); c.fill(); } else c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = NOIR; c.fillRect(-w * 0.3, -2, w * 0.6, 3); c.fillRect(-w * 0.2, 3, w * 0.4, 2); c.restore(); } };
const doigts = (c, q, x, y, k, coul, long = 1) => { c.save(); c.translate(X(x), Y(y)); c.rotate((q() - 0.5) * 0.5); c.fillStyle = c.strokeStyle = coul; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, 17 * k, 19 * k, 0, 0, 7); c.fill(); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 10 * k; c.lineWidth = 7.5 * k; c.beginPath(); c.moveTo(u, -14 * k); c.lineTo(u * 1.25, -38 * k + Math.abs(i - 1.5) * 5 * k); c.stroke(); c.lineWidth = 5 * k; c.beginPath(); c.moveTo(u, 10 * k); c.lineTo(u + (q() - 0.5) * 5, (40 + q() * 70) * k * long); c.stroke(); } c.lineWidth = 8 * k; c.beginPath(); c.moveTo(13 * k, 2); c.lineTo(31 * k, -14 * k); c.stroke(); c.restore(); };
const coulure = (c, q, x, y, n, l, coul) => { c.strokeStyle = coul; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = X(x + (q() - 0.5) * l); c.lineWidth = 2 + q() * 5; c.beginPath(); c.moveTo(u, Y(y)); c.lineTo(u + (q() - 0.5) * 4, Y(y) + 30 + q() * 190); c.stroke(); } };
const bite = (c, x, y, k, a, coul) => { c.save(); c.translate(X(x), Y(y)); c.rotate(a); c.strokeStyle = coul; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.arc(-12 * k, 0, 12 * k, 0.3, 5.2); c.moveTo(24 * k, 0); c.arc(12 * k, 0, 12 * k, -2.1, 2.9); c.moveTo(-9 * k, -8 * k); c.lineTo(-8 * k, -48 * k); c.arc(0, -50 * k, 9 * k, PI, 0); c.lineTo(9 * k, -8 * k); c.moveTo(0, -60 * k); c.lineTo(0, -53 * k); c.stroke(); c.restore(); };
const fleche = (c, x, y, k, a, coul) => { c.save(); c.translate(X(x), Y(y)); c.rotate(a); c.strokeStyle = coul; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-40 * k, 0); c.lineTo(40 * k, 2); c.lineTo(18 * k, -18 * k); c.moveTo(40 * k, 2); c.lineTo(17 * k, 20 * k); c.stroke(); c.restore(); };

const LIEUX = {
  club(c, q) {
    for (let i = 0; i < 26; i++) tag(c, q, ['NIQUE', 'TG', 'XXX', '666', 'BOOM', 'BOF', 'NOPE', 'LOL', 'MERCI', 'RATÉ'][(q() * 10) | 0], (q() - 0.5) * 6.2, 0.3 + q() * 2.5, 0.07 + q() * 0.13, ['#2c2030', '#3a2233', '#26323a', '#33301f'][(q() * 4) | 0], { angle: (q() - 0.5) * 0.7 });
    affiche(c, q, -1.28, 1.36, 0.46, 0.66, VERT, NOIR, [['RAVE', 0.36, 0.1], ['JUSQU\'AU', -0.26, 0.05], ['COMA', -0.36, 0.07]], SMILEY); affiche(c, q, 1.3, 1.22, 0.44, 0.62, ROSE, NOIR, [['SOIRÉE', 0.36, 0.07], ['MOUSSE', -0.28, 0.07], ['(LA TOUX)', -0.38, 0.045]], CRANE); affiche(c, q, -1.9, 1.0, 0.5, 0.6, JAUNE, NOIR, [['PERDU', 0.34, 0.1], ['DIGNITÉ', -0.24, 0.06], ['VERS 3H', -0.35, 0.05]], SOLEIL, 0.4); affiche(c, q, 2.0, 1.35, 0.5, 0.7, OS, ROUGE, [['DJ PAPA', 0.36, 0.07], ['ANNULÉ', -0.3, 0.09]], SOLEIL, 0.3); affiche(c, q, 2.65, 0.95, 0.42, 0.5, CYAN, NOIR, [['VIDE', 0.2, 0.1], ['GRENIER', 0, 0.06], ['TECHNO', -0.2, 0.07]], null, 0.5);
    tag(c, q, 'DORMIR C\'EST TRICHER', -2.1, 1.78, 0.14, VERT, { coule: 0.06, angle: -0.05 }); tag(c, q, 'BAISSE', 1.0, 0.95, 0.15, OS, { angle: 0.08, coule: 0.06 }); tag(c, q, 'TON TEL', 1.02, 0.76, 0.12, OS, { angle: 0.05, coule: 0.08 }); tag(c, q, 'PERSONNE', -1.02, 0.95, 0.12, ROSE, { coule: 0.1, angle: -0.07 }); tag(c, q, 'DANSE', -1.0, 0.79, 0.14, ROSE, { coule: 0.12, angle: -0.04 }); tag(c, q, 'BIEN', -1.03, 0.61, 0.13, ROSE, { coule: 0.12 }); tag(c, q, 'CHIOTTES', 2.3, 0.62, 0.13, JAUNE); fleche(c, 2.9, 0.62, 0.7, 0, JAUNE);
    collants(c, q, 0.95, 0.5, 14, 0.6); collants(c, q, -1.5, 0.45, 16, 0.9); collants(c, q, 2.5, 1.7, 12, 0.8); doigts(c, q, 0.72, 1.15, 1, '#7a1210'); doigts(c, q, -0.66, 0.62, 0.9, '#7a1210', 1.5); coulure(c, q, 0, 2.6, 34, 6.2, 'rgba(6,4,8,.8)');
  },
  bar(c, q) {
    const T = (x, y, w, h) => { c.fillStyle = '#16100f'; c.fillRect(X(x - w / 2), Y(y + h / 2), w * U, h * U); c.strokeStyle = '#5a3a20'; c.lineWidth = 9; c.strokeRect(X(x - w / 2), Y(y + h / 2), w * U, h * U); };
    T(-1.5, 2.05, 1.0, 0.72); tag(c, q, 'SHOT 8€', -1.5, 2.28, 0.1, OS); tag(c, q, 'EAU 9€', -1.5, 2.12, 0.1, OS); tag(c, q, 'AMOUR ÉPUISÉ', -1.5, 1.96, 0.085, ROSE); tag(c, q, 'CÂLIN 22€', -1.5, 1.82, 0.055, OS); T(1.6, 2.05, 1.1, 0.6); tag(c, q, 'INTERDITS DE BAR', 1.6, 2.24, 0.08, ROUGE); for (let i = 0; i < 5; i++) { c.fillStyle = OS; c.fillRect(X(1.16 + i * 0.22) - 18, Y(2.08), 36, 44); c.fillStyle = ['#8a5a40', '#c79a70', '#4a3020'][i % 3]; c.beginPath(); c.arc(X(1.16 + i * 0.22), Y(2.0), 12, 0, 7); c.fill(); }
    tag(c, q, 'ICI ON FAIT PAS CRÉDIT', 0, 0.82, 0.07, '#57403a'); tag(c, q, 'NI CONFIANCE', 0.3, 0.72, 0.06, '#57403a'); collants(c, q, -0.9, 0.82, 16, 0.6); collants(c, q, 1.1, 0.85, 14, 0.7); coulure(c, q, 0, 2.7, 30, 6.2, 'rgba(6,4,8,.75)'); doigts(c, q, 2.5, 1.5, 0.9, '#5e130f');
  },
  chiottes(c, q) {
    tag(c, q, 'J\'AI PLEURÉ ICI', -0.02, 1.36, 0.07, '#1c1820'); tag(c, q, 'MOI AUSSI', 0.1, 1.25, 0.06, ROUGE); tag(c, q, 'PAREIL', -0.12, 1.15, 0.055, '#24408a'); tag(c, q, 'APPELEZ PAS', 0.02, 1.02, 0.055, '#1c1820'); tag(c, q, 'DIEU T\'A VU', 1.1, 1.82, 0.14, ROSE, { coule: 0.1, angle: 0.04 }); tag(c, q, 'ET IL A RI', 1.15, 1.63, 0.09, ROSE, { angle: 0.04 }); tag(c, q, 'LAVE TES MAINS', -1.3, 1.83, 0.1, VERT, { coule: 0.06 }); tag(c, q, 'GROS PORC', -1.25, 1.69, 0.1, VERT, { coule: 0.12 }); bite(c, 0.72, 1.78, 0.9, 0.3, '#1c1820'); bite(c, -0.66, 1.9, 0.7, -0.5, ROUGE); bite(c, 2.2, 1.8, 1.2, 0.1, '#1c1820');
    tag(c, q, 'LA CHASSE FUIT. MON PÈRE AUSSI', 2.2, 2.05, 0.08, '#1c1820'); collants(c, q, 0, 0.7, 10, 0.5); doigts(c, q, 0.22, 0.85, 0.9, '#8a1612', 1.8); doigts(c, q, -0.24, 0.6, 0.8, '#5a3a16', 1.6); coulure(c, q, 0, 2.5, 44, 6.2, 'rgba(74,58,22,.55)'); coulure(c, q, 0, 2.2, 26, 6.2, 'rgba(24,26,14,.6)');
  },
  cameras(c, q) {
    c.fillStyle = OS; c.fillRect(X(-1.1), Y(2.3), 190, 120); tag(c, q, '0 JOUR', -0.7, 2.17, 0.12, ROUGE); tag(c, q, 'SANS MORT', -0.7, 1.98, 0.08, NOIR); for (let i = 0; i < 18; i++) { c.save(); c.translate(X((q() - 0.5) * 4), Y(0.8 + q() * 1.5)); c.rotate((q() - 0.5) * 0.4); c.fillStyle = [JAUNE, ROSE, VERT][(q() * 3) | 0]; c.fillRect(-22, -22, 44, 44); c.fillStyle = NOIR; for (let j = 0; j < 3; j++) c.fillRect(-15, -12 + j * 10, 18 + q() * 12, 3); c.restore(); }
    affiche(c, q, 1.0, 2.15, 0.4, 0.5, '#c98a5a', NOIR, [['CALENDRIER', 0.38, 0.045], ['DES VIGILES', -0.36, 0.045]], SMILEY, 0.05); tag(c, q, 'NE PAS DORMIR', 1.9, 2.1, 0.1, VERT); tag(c, q, '(BON, UN PEU)', 1.95, 1.95, 0.07, VERT); coulure(c, q, 0, 2.7, 30, 6.2, 'rgba(6,4,8,.7)');
  },
  rue(c, q) {
    for (let i = 0; i < 34; i++) tag(c, q, ['RATS', 'BOF', 'NIQUE', 'ZOB', 'OUPS', '4H12', 'TAXI ?', 'ADIEU', 'KEBAB'][(q() * 9) | 0], (q() - 0.5) * 6.2, 0.2 + q() * 2.2, 0.08 + q() * 0.16, ['#4a3040', '#3a4436', '#5a3022', '#2d3a4a'][(q() * 4) | 0], { angle: (q() - 0.5) * 0.5 });
    tag(c, q, 'RENTRE', -0.92, 1.12, 0.2, VERT, { bord: NOIR, coule: 0.06, angle: -0.06 }); tag(c, q, 'CHEZ TOI', -0.92, 0.88, 0.16, VERT, { bord: NOIR, coule: 0.08, angle: -0.04 }); tag(c, q, 'TA MÈRE', 0.95, 1.1, 0.17, ROSE, { bord: NOIR, coule: 0.06, angle: 0.06 }); tag(c, q, 'S\'INQUIÈTE', 0.95, 0.9, 0.12, ROSE, { bord: NOIR, coule: 0.08, angle: 0.05 }); affiche(c, q, -1.7, 1.2, 0.5, 0.7, OS, NOIR, [['PERDU', 0.36, 0.1, ROUGE], ['MES CLÉS', -0.22, 0.06], ['ET KARINE', -0.34, 0.06]], CRANE); affiche(c, q, 1.75, 1.25, 0.5, 0.65, VERT, NOIR, [['VOYANTE', 0.36, 0.07], ['T\'ES FOUTU', -0.3, 0.06]], SOLEIL, 0.4);
    coulure(c, q, 0, 2.5, 36, 6.2, 'rgba(8,6,8,.7)'); coulure(c, q, 0.75, 0.42, 7, 0.4, 'rgba(160,130,40,.5)'); doigts(c, q, 0.52, 0.8, 0.9, '#7a1210', 1.4); collants(c, q, 0.6, 0.45, 10, 0.4);
  },
  tripot(c, q) { // la cave : des comptes de morts à la craie, des impacts, des mains en sang
    for (let i = 0; i < 18; i++) tag(c, q, ['RIP', 'PAN', '1/6', 'PAS MOI', 'MAMAN', 'ADIEU', 'CLIC', 'LÂCHE'][(q() * 8) | 0], (q() - 0.5) * 6.2, 0.3 + q() * 2.3, 0.07 + q() * 0.12, ['#2a1e1c', '#3a2420', '#26201a'][(q() * 3) | 0], { angle: (q() - 0.5) * 0.6 });
    const compte = (x, y, n) => { c.strokeStyle = OS; c.lineCap = 'round'; c.lineWidth = 6; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, u = X(x) + g * 70 + k * 12; c.beginPath(); if (k < 4) { c.moveTo(u, Y(y)); c.lineTo(u + (q() - 0.5) * 4, Y(y) + 50); } else { c.moveTo(u - 54, Y(y) + 8); c.lineTo(u + 4, Y(y) + 42); } c.stroke(); } };
    compte(-2.2, 1.9, 17); compte(1.3, 1.6, 9); tag(c, q, 'ICI ON JOUE', -1.6, 2.2, 0.13, OS, { coule: 0.05 }); tag(c, q, 'UNE FOIS', 1.7, 1.95, 0.12, ROUGE, { coule: 0.12 });
    for (let i = 0; i < 14; i++) { const u = X((q() - 0.5) * 5), v = Y(0.6 + q() * 1.8); c.fillStyle = NOIR; c.beginPath(); c.arc(u, v, 6 + q() * 4, 0, 7); c.fill(); c.strokeStyle = '#4a3830'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { const a = q() * 6.3; c.beginPath(); c.moveTo(u, v); c.lineTo(u + cos(a) * 20, v + sin(a) * 20); c.stroke(); } }
    doigts(c, q, -0.7, 1.0, 1.1, '#6e0e0c', 1.6); doigts(c, q, 0.9, 0.8, 1, '#6e0e0c', 1.8); doigts(c, q, 2.4, 1.2, 0.9, '#5a0c0a', 1.2); coulure(c, q, 0, 2.7, 40, 6.2, 'rgba(6,4,6,.8)');
  },
};
export function crasse(nom) {
  const t = document.createElement('canvas'); t.width = L; t.height = H; const c = t.getContext('2d'); LIEUX[nom](c, hasard(nom.length * 97 + nom.charCodeAt(0)));
  // l'usure : des éclats de peinture partis
  const q = hasard(5); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { c.globalAlpha = 0.25 + q() * 0.7; c.beginPath(); c.ellipse(q() * L, q() * H, 1 + q() * 5, 1 + q() * 3, q() * 3, 0, 7); c.fill(); }
  const x = new CanvasTexture(t); x.colorSpace = NoColorSpace; x.magFilter = LinearFilter; x.minFilter = LinearMipmapLinearFilter; x.anisotropy = 4; return x;
}
